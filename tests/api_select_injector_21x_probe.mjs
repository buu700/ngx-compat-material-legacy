/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {readFileSync, rmSync} from 'node:fs';
import {resolve} from 'node:path';
import {settleDi} from '../scripts/api-completeness.mjs';
import {loadRuntimeModule, observePublicNodeFactory, observeRuntimeDi} from '../scripts/api-di-observe.mjs';
import {deriveSurface} from '../scripts/api-surface.mjs';
import {SELECT_INJECTOR_21X} from '../scripts/api-select-injector-21x.mjs';
import {extractLibraryPackage} from '../scripts/resolve-run-library.mjs';

const [archive, reference] = process.argv.slice(2);
assert.ok(archive && reference);
const tarball = resolve(archive), referenceRoot = resolve(reference);
const {packageRoot, extractRoot} = extractLibraryPackage(tarball, {parentDir: 'artifacts/local/select-injector-controls'});
const context = {tarball, packageRoot, referenceRoot};
try {
  const {symbols} = deriveSurface(referenceRoot);
  const symbol = symbols.find(item => item.symbol_id === SELECT_INJECTOR_21X);
  const records = JSON.parse(readFileSync('compatibility/rc/api/di-differences.json')).differences;
  const raw = (await observeRuntimeDi(packageRoot, symbols, [], undefined, context)).find(row => row.symbol.symbol_id === SELECT_INJECTOR_21X);
  const result = settleDi(raw, records, context);
  assert.deepEqual(result.problems, []);
  assert.equal(result.result, 'pass');
  assert.equal(result.runtime_requests.length, 13);
  assert.equal(result.factory_compiler_observation.parameters.length, 15);
  assert.equal(result.factory_constructor_evidence.length, 14);
  assert.ok(result.factory_constructor_evidence.some(item => item.attribute !== null));
  let controls = 0;
  for (const mutate of [
    row => delete row.factory_select_injector_context,
    row => row.factory_select_injector_context.extra.self = true,
    row => row.factory_select_injector_context.child_scope_distinct = false,
    row => row.factory_select_injector_context.original_manual_constructor_preserved = false,
    row => row.factory_compiler_observation.parameters.at(-1).token_expression = '@angular/core#ElementRef',
    row => row.factory_compiler_observation.parameters.pop(),
    row => row.factory_constructor_evidence.pop(),
  ]) {
    const invalid = structuredClone(raw);
    mutate(invalid);
    assert.equal(settleDi(invalid, records, context).result, 'fail');
    controls++;
  }
  assert.equal(settleDi(raw, records).result, 'fail');
  controls++;

  const core = await import('@angular/core');
  const {MatLegacySelect: Type} = await loadRuntimeModule(packageRoot, 'legacy-select', 'primary');
  const descriptor = Object.getOwnPropertyDescriptor(Type, 'ɵfac'), actual = Type.ɵfac;
  Object.defineProperty(Type, 'ɵfac', {configurable: true, value: Receiver => actual(class extends Receiver {
    constructor(...inputs) {
      super(...inputs);
      this._injector = undefined;
    }
  })});
  try {
    const failed = await observePublicNodeFactory(Type, core, packageRoot, symbol, symbols,
      spec => import(spec), {artifactContext: context});
    assert.equal(failed.outcome, 'threw');
    assert.match(failed.error, /did not retain the injected node provider/);
    controls++;
  } finally {
    if (descriptor) Object.defineProperty(Type, 'ɵfac', descriptor);
    else delete Type.ɵfac;
  }
  console.log(JSON.stringify({historical_compiler_slots: result.factory_constructor_evidence.length,
    historical_di_requests: result.runtime_requests.length, added_node_injector: true, negative_controls: controls}));
} finally {
  rmSync(extractRoot, {recursive: true});
}
