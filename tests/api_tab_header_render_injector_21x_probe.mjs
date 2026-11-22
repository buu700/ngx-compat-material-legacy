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
import {tabHeaderRenderInjectorProfile} from '../scripts/api-tab-header-render-injector-21x.mjs';
import {extractLibraryPackage} from '../scripts/resolve-run-library.mjs';

const [archive, reference] = process.argv.slice(2);
assert.ok(archive && reference);
const tarball = resolve(archive), referenceRoot = resolve(reference);
const {packageRoot, extractRoot} = extractLibraryPackage(tarball, {parentDir: 'artifacts/local/tab-header-injector-controls'});
const context = {tarball, packageRoot, referenceRoot};
try {
  const {symbols} = deriveSurface(referenceRoot);
  const records = JSON.parse(readFileSync('compatibility/rc/api/di-differences.json')).differences;
  const factories = await observeRuntimeDi(packageRoot, symbols, [], undefined, context);
  const rows = factories.filter(row => tabHeaderRenderInjectorProfile(row.symbol, context));
  assert.equal(rows.length, 5);
  let controls = 0;
  for (const row of rows) {
    const current = settleDi(row, records, context);
    assert.deepEqual(current.problems, []);
    assert.equal(current.runtime_requests.length, 7);
    assert.equal(current.factory_tab_header_injector_context.field_initialization_verified, true);
    for (const change of [
      target => delete target.factory_tab_header_injector_context,
      target => target.factory_tab_header_injector_context.constructor_inputs++,
      target => target.factory_tab_header_injector_context.child_scope_distinct = false,
      target => target.factory_tab_header_injector_context.original_manual_constructor_preserved = false,
      target => target.factory_tab_header_injector_context.field_sha256 = '0'.repeat(64),
    ]) {
      const invalid = structuredClone(row);
      change(invalid);
      assert.equal(settleDi(invalid, records, context).result, 'fail');
      controls++;
    }
    assert.equal(settleDi(row, records).result, 'fail');
    controls++;
  }

  const core = await import('@angular/core');
  const {MatLegacyTabHeader: Type} = await loadRuntimeModule(packageRoot, 'legacy-tabs', 'primary');
  const symbol = symbols.find(row => row.symbol_id === 'legacy-tabs/primary/MatLegacyTabHeader');
  const wrongField = Receiver => Type.ɵfac(class extends Receiver {
    constructor(...inputs) {
      super(...inputs);
      this._renderInjector = null;
    }
  });
  const duplicateRequest = Receiver => {
    core.inject(core.Injector);
    return Type.ɵfac(Receiver);
  };
  for (const [constructorFactory, message] of [[wrongField, /different element/], [duplicateRequest, /strictly equal/]]) {
    const invalid = await observePublicNodeFactory(Type, core, packageRoot, symbol, symbols,
      spec => import(spec), {artifactContext: context, constructorFactory});
    assert.equal(invalid.outcome, 'threw');
    assert.match(invalid.error, message);
    controls++;
  }
  console.log(JSON.stringify({qualified_factories: rows.length, original_inputs_each: 7,
    separate_field_injector_each: true, negative_controls: controls}));
} finally {
  rmSync(extractRoot, {recursive: true});
}
