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
import {compareSignatures, deriveSurface, loadDifferences, packedShape, readDts} from '../scripts/api-surface.mjs';
import {FORM_INJECTOR_21X, settleFormInjectorSignature} from '../scripts/api-form-injector-21x.mjs';
import {extractLibraryPackage} from '../scripts/resolve-run-library.mjs';

const [archive, reference] = process.argv.slice(2);
assert.ok(archive && reference);
const tarball = resolve(archive), referenceRoot = resolve(reference);
const {packageRoot, extractRoot} = extractLibraryPackage(tarball, {parentDir: 'artifacts/local/form-injector-controls'});
const context = {tarball, packageRoot, referenceRoot};
try {
  const {symbols} = deriveSurface(referenceRoot), symbol = symbols.find(item => item.symbol_id === FORM_INJECTOR_21X);
  const file = readDts(packageRoot).get('ngx-compat-material-legacy-legacy-form-field.d.ts');
  const signature = compareSignatures(symbol, packedShape(file, symbol.name), loadDifferences());
  assert.equal(signature.blocking.length, 2);
  const qualified = settleFormInjectorSignature(symbol, file, signature, context);
  assert.deepEqual(qualified.blocking, []);
  assert.equal(qualified.rows.at(-1).status, 'intentional-legacy-difference');
  let controls = 0;
  for (const args of [
    [symbol, file, signature, {}],
    [symbol, {...file, text: file.text + '\n'}, signature, context],
    [symbol, file, {...signature, rows: []}, context],
    [symbol, file, signature, {...context, referenceRoot: packageRoot}],
  ]) {
    assert.equal(settleFormInjectorSignature(...args), args[2]);
    controls++;
  }

  const records = JSON.parse(readFileSync('compatibility/rc/api/di-differences.json')).differences;
  const raw = (await observeRuntimeDi(packageRoot, symbols, [], undefined, context)).find(item => item.symbol.symbol_id === FORM_INJECTOR_21X);
  const result = settleDi(raw, records, context);
  assert.deepEqual(result.problems, []);
  assert.equal(result.result, 'pass');
  assert.equal(result.runtime_requests.length, 7);
  for (const mutate of [
    value => delete value.factory_form_injector_context,
    value => value.factory_form_injector_context.current_arity--,
    value => value.factory_form_injector_context.extra.optional = true,
    value => value.factory_form_injector_context.child_scope_distinct = false,
    value => value.factory_form_injector_context.original_manual_constructor_preserved = false,
  ]) {
    const invalid = structuredClone(raw);
    mutate(invalid);
    assert.equal(settleDi(invalid, records, context).result, 'fail');
    controls++;
  }

  const core = await import('@angular/core');
  const {MatLegacyFormField: Type} = await loadRuntimeModule(packageRoot, 'legacy-form-field', 'primary');
  const wrongStoredInput = Receiver => Type.ɵfac(class extends Receiver {
    constructor(...inputs) {
      super(...inputs);
      this._injector = undefined;
    }
  });
  const duplicateRequest = Receiver => {
    core.inject(core.Injector);
    return Type.ɵfac(Receiver);
  };
  for (const constructorFactory of [wrongStoredInput, duplicateRequest]) {
    const failed = await observePublicNodeFactory(Type, core, packageRoot, symbol, symbols,
      spec => import(spec), {artifactContext: context, constructorFactory});
    assert.equal(failed.outcome, 'threw');
    assert.ok(!failed.formInjectorContext);
    controls++;
  }
  console.log(JSON.stringify({old_constructor_inputs: result.runtime_requests.length, new_node_injector: true,
    original_consumer_and_subclass: true, negative_controls: controls}));
} finally {
  rmSync(extractRoot, {recursive: true});
}
