/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {readFileSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {settleDi} from '../scripts/api-completeness.mjs';
import {loadRuntimeModule, observePublicNodeFactory, observeRuntimeDi} from '../scripts/api-di-observe.mjs';
import {prepareDialogSignatures, readDialogApiEvidence} from '../scripts/api-dialog-signatures-21x.mjs';
import {ownedDialogFocusObservationProblems} from '../scripts/api-owned-dialog-focus-context.mjs';
import {compareSignatures, deriveSurface, loadDifferences, packedShape, readDts} from '../scripts/api-surface.mjs';
import {extractLibraryPackage} from '../scripts/resolve-run-library.mjs';

const [archive, reference] = process.argv.slice(2);
assert.ok(archive && reference);
const tarball = resolve(archive), referenceRoot = resolve(reference);
const {packageRoot, extractRoot} = extractLibraryPackage(tarball, {parentDir: 'artifacts/local/dialog-api-controls'});
const context = {tarball, packageRoot, referenceRoot};
try {
  const evidence = readDialogApiEvidence(), surface = deriveSurface(referenceRoot);
  const declarations = readDts(packageRoot), differences = loadDifferences();
  const file = declarations.get('ngx-compat-material-legacy-legacy-dialog.d.ts');
  const settle = prepareDialogSignatures(surface, declarations, context);
  const inactive = prepareDialogSignatures(surface, declarations, {...context, referenceRoot: packageRoot});
  let signatureControls = 0;
  for (const expected of evidence.symbols) {
    const symbol = surface.symbols.find(row => row.symbol_id === expected.id);
    const original = compareSignatures(symbol, packedShape(file, symbol.name), differences);
    assert.deepEqual(original.blocking, expected.blocking);
    const current = settle(symbol, file, original);
    assert.deepEqual(current.blocking, []);
    assert.equal(current.rows.filter(row => row.proof?.typescript === evidence.compiler).length,
      symbol.name === 'MatLegacyDialogConfig' ? 1 : 4);

    const changed = {...original, blocking: [...original.blocking, 'foreign']};
    assert.equal(settle(symbol, file, changed), changed);
    assert.equal(settle({...symbol, shape: {}}, file, original), original);
    assert.equal(settle(symbol, {...file}, original), original);
    assert.equal(inactive(symbol, file, original), original);
    signatureControls += 4;
  }

  const records = JSON.parse(readFileSync('compatibility/rc/api/di-differences.json')).differences;
  const owners = surface.symbols.filter(row => row.family === 'legacy-dialog');
  const observations = await observeRuntimeDi(packageRoot, owners, records, undefined, context);
  const originalSymbols = owners.filter(row => Object.hasOwn(evidence.factories, row.symbol_id));
  const core = await import('@angular/core');
  const owned = await loadRuntimeModule(packageRoot, 'legacy-dialog', 'primary');
  let factoryControls = 0;
  for (const symbol of originalSymbols) {
    const row = observations.find(record => record.symbol === symbol);
    assert.deepEqual(settleDi(row, records, context).problems, []);
    const arity = symbol.shape.originalFactoryContext.factory_parameters.length;
    const focus = row.factory_owned_dialog_focus_context;
    assert.equal(focus.classified_requests, 6);
    assert.equal(focus.total_requests - focus.retained_requests, 6);
    assert.equal(focus.packed_focus.constructor_inputs, arity);
    assert.deepEqual(ownedDialogFocusObservationProblems(row, context), []);
    assert.ok(ownedDialogFocusObservationProblems(row).length);
    factoryControls++;

    for (const change of [
      proof => proof.packed_focus.constructor_inputs++,
      proof => proof.packed_focus.render_node_scope_verified = false,
      proof => proof.packed_focus.application_ref_verified = false,
      proof => proof.packed_focus.original_manual_constructor_preserved = false,
      proof => proof.source.owner_text_sha256 = '0'.repeat(64),
      proof => proof.borrowed_context_alive_after_owned_teardown = false,
      proof => proof.requests.reverse(),
      ...Array.from({length: 6}, (_, index) => proof => proof.requests[index].optional = false),
    ]) {
      const invalid = structuredClone(row);
      change(invalid.factory_owned_dialog_focus_context);
      assert.ok(ownedDialogFocusObservationProblems(invalid, context).length);
      factoryControls++;
    }

    const Type = owned[symbol.name];
    const direct = await observePublicNodeFactory(Type, core, packageRoot, symbol, owners,
      spec => import(spec), {artifactContext: context});
    assert.equal(direct.outcome, 'returned');
    const differentApplication = Receiver => Type.ɵfac(class extends Receiver {
      constructor(...inputs) {
        super(...inputs);
        this._legacyApplicationRef = null;
      }
    });
    const additionalRequest = Receiver => {
      core.inject(core.ApplicationRef);
      return Type.ɵfac(Receiver);
    };
    const alteredApp = await observePublicNodeFactory(Type, core, packageRoot, symbol, owners,
      spec => import(spec), {artifactContext: context, constructorFactory: differentApplication});
    assert.equal(alteredApp.outcome, 'threw');
    assert.match(alteredApp.error, /different application/);
    const alteredRequests = await observePublicNodeFactory(Type, core, packageRoot, symbol, owners,
      spec => import(spec), {artifactContext: context, constructorFactory: additionalRequest});
    assert.equal(alteredRequests.outcome, 'returned');
    assert.equal(alteredRequests.requests.length, direct.requests.length + 1);
    assert.equal(alteredRequests.requests[0].token, core.ApplicationRef);
    factoryControls += 2;
  }
  assert.equal(originalSymbols.length, 2);

  const sibling = join(packageRoot, 'README.md'), original = readFileSync(sibling);
  try {
    writeFileSync(sibling, Buffer.concat([original, Buffer.from('\nUnreviewed package mutation\n')]));
    const unreadable = prepareDialogSignatures(surface, declarations, context);
    const symbol = surface.symbols.find(row => row.symbol_id === evidence.symbols[0].id);
    const before = compareSignatures(symbol, packedShape(file, symbol.name), differences);
    assert.equal(unreadable(symbol, file, before), before);
    signatureControls++;
  } finally {
    writeFileSync(sibling, original);
  }
  console.log(JSON.stringify({qualified_signatures: evidence.symbols.length, qualified_factories: originalSymbols.length,
    strict_source_closure: evidence.closure.sources, signature_controls: signatureControls, factory_controls: factoryControls}));
} finally {
  rmSync(extractRoot, {recursive: true});
}
