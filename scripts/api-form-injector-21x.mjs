/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync, realpathSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {compilerConstructorContract} from './api-compiler-constructor-contract.mjs';
import {exactApiPackage} from './api-exact-package.mjs';
import {menuDeclarationClosure, menuHarnessClosureFingerprint} from './api-menu-harness-contract.mjs';

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('..', import.meta.url));
const hash = value => createHash('sha256').update(value).digest('hex');
const readEvidence = () => {
  const raw = readFileSync(join(root, 'compatibility/rc/api/form-field-injector-21x.json'));
  assert.equal(hash(raw), '170a7be96c0237bd3a186c671aecdecf09effbbff363a787edcd06e2099af8e9');
  return JSON.parse(raw);
};
export const FORM_INJECTOR_21X = 'legacy-form-field/primary/MatLegacyFormField';
const family = 'ngx-compat-material-legacy-legacy-form-field';
const originalArity = 7;
const oldSignature = 'public constructor(ElementRef,ChangeDetectorRef,Directionality,MatLegacyFormFieldDefaultOptions,Platform,NgZone,string)';
const newSignature = 'public constructor(ElementRef,ChangeDetectorRef,Directionality,MatLegacyFormFieldDefaultOptions,Platform,NgZone,string,Injector?)';
const flags = ['optional', 'self', 'skipSelf', 'host'];
const sourcePath = 'legacy-form-field/form-field.ts';
const fixtureText = [
  "import {MatLegacyFormField} from './ngx-compat-material-legacy-legacy-form-field';",
  "import {Injector} from '@angular/core';",
  'type A = ConstructorParameters<typeof MatLegacyFormField>;',
  'declare const a:A[0], b:A[1], c:A[2], d:A[3], e:A[4], f:A[5], g:A[6], injector:Injector;',
  'new MatLegacyFormField(a,b,c,d,e,f,g);',
  'new MatLegacyFormField(a,b,c,d,e,f,g,injector);',
  'class Derived extends MatLegacyFormField { constructor() { super(a,b,c,d,e,f,g); } }',
  '// @ts-expect-error wrong eighth argument must be rejected',
  "new MatLegacyFormField(a,b,c,d,e,f,g,'wrong');",
  'void Derived;',
].join('\n');

function exactRole(symbol, context) {
  if (symbol?.symbol_id !== FORM_INJECTOR_21X || !context?.tarball || !context.packageRoot || !context.referenceRoot) return null;
  const evidence = readEvidence();
  assert.equal(evidence.line, '21.x');
  if (hash(readFileSync(context.tarball)) !== evidence.artifact) return null;
  assert.equal(process.versions.node, '24.21.0');
  assert.equal(hash(JSON.stringify(symbol.shape)), evidence.shape);
  assert.ok(exactApiPackage(context, evidence.artifact), 'form-field packed image changed');
  for (const [path, digest] of Object.entries(evidence.tagged)) {
    assert.equal(hash(readFileSync(join(context.referenceRoot, path))), digest);
  }
  const bundle = join(context.packageRoot, 'fesm2022', family + '.mjs');
  const source = readFileSync(bundle, 'utf8'), mapBytes = readFileSync(bundle + '.map');
  assert.equal(hash(source), evidence.bundle);
  assert.equal(hash(mapBytes), evidence.sourceMap);
  const map = JSON.parse(mapBytes);
  const sources = map.sources.flatMap((path, index) => path.endsWith('/' + sourcePath) ? [index] : []);
  assert.equal(sources.length, 1);
  assert.equal(hash(map.sourcesContent[sources[0]]), evidence.owned);
  assert.equal(hash(readFileSync(join(root, 'projects/ngx-material-legacy', sourcePath))), evidence.owned);
  return {evidence, source};
}

export function settleFormInjectorSignature(symbol, file, signature, context) {
  if (symbol?.symbol_id !== FORM_INJECTOR_21X || !file || signature.blocking.length !== 2) return signature;
  try {
    const role = exactRole(symbol, context);
    if (!role) return signature;
    const {evidence} = role, ts = require('typescript');
    assert.equal(ts.version, evidence.compiler);
    assert.equal(hash(JSON.stringify(signature)), evidence.signature);
    assert.equal(hash(file.text), evidence.declaration);
    assert.equal(realpathSync(file.fileName), realpathSync(join(context.packageRoot, 'types', family + '.d.ts')));
    const fixture = join(dirname(file.fileName), '__form_constructor_contract__.ts');
    const options = {strict: true, skipLibCheck: false, noEmit: true, module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022};
    const host = ts.createCompilerHost(options), getSource = host.getSourceFile.bind(host);
    host.getSourceFile = (path, ...args) => path === fixture ?
      ts.createSourceFile(path, fixtureText, ts.ScriptTarget.Latest, true) : getSource(path, ...args);
    const program = ts.createProgram([file.fileName, fixture], options, host);
    assert.equal(ts.getPreEmitDiagnostics(program).length, 0);
    const closure = menuDeclarationClosure({getSourceFiles: () => program.getSourceFiles().filter(source => source.fileName !== fixture)});
    assert.equal(closure.length, evidence.strictClosure.files);
    assert.equal(menuHarnessClosureFingerprint(closure), evidence.strictClosure.sha256);
    return {...signature, blocking: [], rows: signature.rows.filter(row => row.status !== 'mismatch').concat({
      status: 'intentional-legacy-difference', historical: oldSignature, owned: newSignature,
      rationale: 'Strict TypeScript 5.9 consumers can still call the historical seven-argument constructor or subclass it. The eighth argument accepts the public Injector.',
      proof: {artifact_sha256: evidence.artifact, closure_sha256: evidence.strictClosure.sha256, typescript: ts.version},
    })};
  } catch {
    return signature;
  }
}

function expectedObservation(evidence) {
  return {artifact_sha256: evidence.artifact, packed_bundle_sha256: evidence.bundle,
    original_arity: originalArity, current_arity: originalArity + 1, extra: evidence.qualifiedExtra,
    retained_input_identical: true, node_element_identical: true, same_application: true, child_scope_distinct: true,
    original_manual_constructor_preserved: true};
}

export function partitionFormInjector({symbol, Type, core, fixture, captured, requests, context}) {
  const role = exactRole(symbol, context);
  if (!role) return null;
  const {evidence, source} = role;
  const compiled = compilerConstructorContract(source, Type.name), metadata = Type.ctorParameters();
  const text = Function.prototype.toString.call(Type);
  assert.equal(source.split(text).length, 2, 'actual form constructor differs from packed code');
  assert.equal(metadata.length, originalArity + 1);
  assert.equal(compiled.parameters.length, originalArity + 1);
  assert.deepEqual(compiled.parameters.at(-1), evidence.qualifiedExtra);
  assert.equal(metadata.at(-1).type, core.Injector);
  assert.ok(!metadata.at(-1).decorators?.length);
  assert.equal(captured.constructor_calls, 1);
  assert.equal(captured.inputs.length, originalArity + 1);
  const input = captured.inputs[originalArity], node = fixture.element;
  assert.ok(captured.value._injector === input, 'form field did not retain the injected node provider');
  assert.ok(input.get(core.ElementRef).nativeElement === node.element.nativeElement, 'form field Injector resolved a different element');
  assert.ok(input.get(core.ApplicationRef) === node.injector.get(core.ApplicationRef), 'form field Injector resolved a different application');
  assert.ok(input.get(fixture.scopeToken) === fixture.childValue, 'form field Injector resolved the wrong scope');
  assert.ok(node.injector.get(fixture.scopeToken) === fixture.childValue, 'form field fixture child scope differs');
  assert.ok(fixture.parentNode.injector.get(fixture.scopeToken) === fixture.parentValue, 'form field fixture parent scope differs');
  assert.ok(fixture.childValue !== fixture.parentValue, 'form field fixture scopes must be distinct');
  const request = requests[originalArity];
  assert.equal(request?.token, core.Injector);
  assert.equal(requests.filter(item => item.token === core.Injector).length, 1);
  assert.ok(!request.unresolved && flags.every(flag => !request[flag]));
  const originalInputs = captured.inputs.slice(0, originalArity);
  const manual = new Type(...originalInputs);
  try {
    assert.ok(manual._injector === undefined, 'historical manual form-field constructor acquired a node injector');
  } finally {
    manual.ngOnDestroy();
  }
  return {requests: requests.filter(item => item !== request),
    originalCapture: {...captured, inputs: originalInputs}, observation: expectedObservation(evidence)};
}

export function formInjectorObservationProblems(row, context) {
  if (row?.symbol?.symbol_id !== FORM_INJECTOR_21X || !context?.tarball) return [];
  try {
    const evidence = readEvidence();
    if (hash(readFileSync(context.tarball)) !== evidence.artifact) return [];
    assert.equal(row.factory_outcome, 'returned');
    assert.equal(row.factory_returned_owned_instance, true);
    assert.equal(row.factory_node_kind, 'element');
    assert.ok(isDeepStrictEqual(row.factory_form_injector_context, expectedObservation(evidence)));
    return [];
  } catch {
    return ['form-field trailing Injector source, constructor, or node-scope evidence incomplete'];
  }
}
