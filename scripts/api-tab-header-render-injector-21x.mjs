/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {compilerConstructorContract} from './api-compiler-constructor-contract.mjs';
import {lifecycleTabStack, lifecycleApiEvidence, exactApiArtifact, exactApiPackage} from './api-exact-package.mjs';
import {verifyTrailingInjectorScope} from './api-trailing-node-injector.mjs';

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('..', import.meta.url));
const hash = value => createHash('sha256').update(value).digest('hex');
const flags = ['optional', 'self', 'skipSelf', 'host'];
const names = new Set(['MatLegacyPaginatedTabHeader', 'MatLegacyTabHeader', 'MatLegacyTabNav',
  '_MatLegacyTabHeaderBase', '_MatLegacyTabNavBase']);

function applicable(symbol) {
  return names.has(symbol?.name) && symbol.symbol_id === 'legacy-tabs/primary/' + symbol.name;
}

export function tabHeaderRenderInjectorProfile(symbol, context) {
  if (!applicable(symbol) || !context?.tarball) return null;
  const raw = readFileSync(join(root, 'compatibility/rc/api/tab-header-render-injector-21x.json'));
  assert.equal(hash(raw), 'e3a338d76eb04768f6384a921f09526410986db1e3d541466eb9dcfe0620c208', 'changed tab header render Injector evidence');
  const evidence = JSON.parse(raw);
  assert.equal(evidence.line, '21.x');
  const artifact = exactApiArtifact(context, evidence.artifact);
  if (!artifact) return null;
  const row = evidence.rows.find(item => item.id === symbol.symbol_id);
  assert.ok(row && hash(JSON.stringify(symbol.shape)) === row.shape, 'changed original tab header factory shape');
  return {evidence: {...lifecycleApiEvidence(artifact, 'tabs', evidence), artifact}, row};
}

function currentObservation({evidence, row}) {
  return {symbol_id: row.id, artifact_sha256: evidence.artifact, packed_bundle_sha256: evidence.bundle,
    constructor_inputs: row.inputArity, retained_requests: row.inputArity,
    helper_sha256: evidence.helper, field_sha256: evidence.field,
    field_initialization_verified: true, node_element_identical: true, same_application: true,
    child_scope_distinct: true, original_manual_constructor_preserved: true};
}

export function partitionTabHeaderRenderInjector({profile, Type, core, fixture, captured, requests, context}) {
  const {evidence, row} = profile;
  assert.equal(process.versions.node, '24.21.0');
  assert.ok(exactApiPackage(context, evidence.artifact), 'tab header packed image changed');
  const file = join(context.packageRoot, 'fesm2022/ngx-compat-material-legacy-legacy-tabs.mjs');
  const bundle = readFileSync(file, 'utf8'), mapBytes = readFileSync(file + '.map');
  assert.equal(hash(bundle), evidence.bundle);
  assert.equal(hash(mapBytes), evidence.sourceMap);
  const map = JSON.parse(mapBytes);
  for (const [path, digest] of Object.entries(evidence.subjects)) {
    const indices = map.sources.flatMap((member, index) => member.endsWith('/' + path) ? [index] : []);
    assert.equal(indices.length, 1, path);
    assert.equal(hash(map.sourcesContent[indices[0]]), digest, path);
    assert.equal(hash(readFileSync(join(root, 'projects/ngx-material-legacy', path))), digest, path);
  }
  assert.equal(Type.name, row.type);
  assert.equal(hash(Function.prototype.toString.call(Type)), row.typeText);
  const ts = require('typescript'), source = ts.createSourceFile(file, bundle, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  assert.equal(source.parseDiagnostics.length, 0);
  const helper = source.statements.find(item => ts.isFunctionDeclaration(item) && item.name?.text === 'tabHeaderRenderInjector');
  const base = source.statements.find(item => ts.isClassDeclaration(item) && item.name?.text === 'MatPaginatedTabHeader');
  const field = base?.members.find(item => ts.isPropertyDeclaration(item) && item.name.getText(source) === '_renderInjector');
  assert.ok(helper && field);
  assert.equal(hash(helper.getText(source)), evidence.helper);
  assert.equal(hash(field.getText(source)), evidence.field);
  assert.equal(compilerConstructorContract(bundle, Type.name, {resolveInherited: true}).parameters.length, row.inputArity);
  assert.equal(Type.ctorParameters().length, row.inputArity);
  assert.equal(captured.constructor_calls, 1);
  assert.equal(captured.inputs.length, row.inputArity);
  assert.equal(requests.length, row.inputArity + 1);
  const request = requests[row.inputArity];
  assert.equal(request?.token, core.Injector);
  assert.equal(requests.filter(item => item.token === core.Injector).length, 1);
  assert.ok(!request.unresolved && flags.every(flag => !request[flag]));
  const uri = pathToFileURL(file).href;
  const packedFrames = String(request.stack).split('\n').filter(line => line.includes(uri))
    .map(line => line.replace(uri, 'file://<packed tabs>'));
  assert.deepEqual(packedFrames.slice(0, row.injectorStack.length), lifecycleTabStack(evidence.artifact, row.injectorStack));
  const injector = captured.value._renderInjector, node = fixture.element;
  assert.ok(injector && injector.get(core.ElementRef).nativeElement === node.element.nativeElement,
    'tab header render Injector belongs to a different element');
  assert.ok(injector.get(core.ApplicationRef) === node.injector.get(core.ApplicationRef),
    'tab header render Injector belongs to a different application');
  verifyTrailingInjectorScope(injector, fixture);
  const manual = new Type(...captured.inputs);
  try {
    assert.ok(manual._renderInjector === null, 'manual tab header unexpectedly acquired an Injector');
  } finally {
    manual.ngOnDestroy();
  }
  return {requests: requests.slice(0, row.inputArity), observation: currentObservation(profile)};
}

export function tabHeaderRenderInjectorObservationProblems(row, context) {
  if (!applicable(row?.symbol)) return [];
  try {
    const profile = tabHeaderRenderInjectorProfile(row.symbol, context);
    if (!profile && !row.factory_tab_header_injector_context) return [];
    assert.ok(profile);
    assert.equal(row.factory_outcome, 'returned');
    assert.equal(row.factory_returned_owned_instance, true);
    assert.equal(row.factory_node_kind, 'element');
    assert.ok(isDeepStrictEqual(row.factory_tab_header_injector_context, currentObservation(profile)));
    return [];
  } catch {
    return ['tab header render Injector source, field initialization, or node-scope evidence incomplete'];
  }
}
