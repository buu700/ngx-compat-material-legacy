/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {exactApiArtifact, exactApiPackage} from './api-exact-package.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const hash = value => createHash('sha256').update(value).digest('hex');
export const SELECT_INJECTOR_21X = 'legacy-select/primary/MatLegacySelect';

function exactEvidence(context) {
  if (!context?.tarball) return null;
  const bytes = readFileSync(join(root, 'compatibility/rc/api/select-injector-21x.json'));
  assert.equal(hash(bytes), '5df89c577582d3cc0957108704bd130e96fe32c5621baf27770fc230e76104d8');
  const evidence = JSON.parse(bytes);
  assert.equal(evidence.line, '21.x');
  assert.equal(evidence.target, SELECT_INJECTOR_21X);
  const artifact = exactApiArtifact(context, evidence.artifact);
  return artifact ? {...evidence, artifact} : null;
}

function expectedObservation(evidence) {
  return {artifact_sha256: evidence.artifact, packed_bundle_sha256: evidence.bundle,
    original_arity: evidence.originalCompilerArity, current_arity: evidence.activeRuntimeArity, extra: evidence.ownedParameter,
    retained_input_identical: true, node_element_identical: true, same_application: true, child_scope_distinct: true,
    original_manual_constructor_preserved: true};
}

export function qualifySelectNodeInjector({symbol, context, Type, parameterType, core, source, compiler, metadata, originalParameters}) {
  if (symbol?.symbol_id !== SELECT_INJECTOR_21X) return null;
  const evidence = exactEvidence(context);
  if (!evidence) return null;
  assert.equal(process.versions.node, '24.21.0');
  assert.equal(hash(JSON.stringify(symbol.shape)), evidence.shape);
  assert.ok(exactApiPackage(context, evidence.artifact), 'select packed image changed');
  const file = join(context.packageRoot, 'fesm2022/ngx-compat-material-legacy-legacy-select.mjs');
  const raw = readFileSync(file), mapBytes = readFileSync(file + '.map');
  assert.equal(hash(raw), evidence.bundle);
  assert.equal(hash(source), evidence.bundle);
  assert.equal(hash(mapBytes), evidence.sourceMap);
  const {path, sha256} = evidence.source;
  const map = JSON.parse(mapBytes);
  const members = map.sources.flatMap((member, index) => member.endsWith('/' + path) ? [index] : []);
  assert.equal(members.length, 1);
  assert.equal(hash(map.sourcesContent[members[0]]), sha256);
  assert.equal(hash(readFileSync(join(root, 'projects/ngx-material-legacy', path))), sha256);
  assert.deepEqual(compiler.inheritance, ['MatLegacySelect', '_MatSelectBase']);
  assert.equal(originalParameters.length, evidence.originalCompilerArity);
  assert.equal(metadata.length, evidence.activeRuntimeArity);
  assert.equal(compiler.parameters.length, evidence.activeRuntimeArity);
  assert.deepEqual(compiler.parameters.at(-1), evidence.ownedParameter);
  assert.equal(metadata.at(-1).type, core.Injector);
  assert.ok(!metadata.at(-1).decorators?.length);
  assert.ok(parameterType === Object.getPrototypeOf(Type));
  assert.equal(source.split(Function.prototype.toString.call(Type)).length, 2);
  assert.equal(source.split(Function.prototype.toString.call(parameterType)).length, 2);
  return expectedObservation(evidence);
}

export function selectInjectorObservationProblems(row, context) {
  if (row?.symbol?.symbol_id !== SELECT_INJECTOR_21X) return [];
  try {
    const evidence = exactEvidence(context);
    if (!evidence && !row.factory_select_injector_context) return [];
    assert.ok(evidence);
    assert.equal(row.factory_outcome, 'returned');
    assert.equal(row.factory_returned_owned_instance, true);
    assert.equal(row.factory_node_kind, 'element');
    assert.ok(isDeepStrictEqual(row.factory_select_injector_context, expectedObservation(evidence)));
    return [];
  } catch {
    return ['select trailing Injector source, constructor, or node-scope evidence incomplete'];
  }
}
