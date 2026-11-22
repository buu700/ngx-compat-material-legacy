/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {appendFileSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {compareSignatures, deriveSurface, packedShape, readDts} from '../scripts/api-surface.mjs';
import {ownedTokenDeclarationProof, settleOwnedTokenDeclaration} from '../scripts/api-owned-token-declarations-21x.mjs';
import {extractLibraryPackage} from '../scripts/resolve-run-library.mjs';

const [tarballArg, referenceArg] = process.argv.slice(2);
assert.ok(tarballArg && referenceArg, 'Supply the packed archive and tagged Material source root');
const tarball = resolve(tarballArg), referenceRoot = resolve(referenceArg);
const {packageRoot, extractRoot} = extractLibraryPackage(tarball, {parentDir: 'artifacts/local/owned-token-controls'});
const context = {tarball, packageRoot, referenceRoot};

try {
  const surface = deriveSurface(referenceRoot), declarations = readDts(packageRoot);
  const members = [
    ['select', 'MAT_LEGACY_SELECT_SCROLL_STRATEGY', 'MAT_SELECT_SCROLL_STRATEGY'],
    ['tabs', 'MAT_LEGACY_TAB', 'MAT_TAB'],
  ];
  let controls = 0;
  for (const [family, name, peerName] of members) {
    const moduleName = 'ngx-compat-material-legacy-legacy-' + family;
    const id = 'legacy-' + family + '/primary/' + name;
    const symbol = surface.symbols.find(row => row.symbol_id === id);
    const file = declarations.get(moduleName + '.d.ts');
    assert.ok(symbol && file && ownedTokenDeclarationProof(symbol, file, context));
    const before = compareSignatures(symbol, packedShape(file, symbol.name), []);
    assert.equal(before.blocking.length, 2);
    const after = settleOwnedTokenDeclaration(symbol, file, before, context);
    assert.deepEqual(after.blocking, []);
    assert.equal(after.rows.filter(row => row.status === 'intentional-legacy-difference' && row.proof).length, 2);
    const third = {...before, rows: [...before.rows, {status: 'mismatch', historical: 'unqualified extra', owned: null}]};
    assert.equal(settleOwnedTokenDeclaration(symbol, file, third, context), third);
    for (const args of [
      [symbol, file, undefined],
      [{...symbol, symbol_id: 'foreign'}, file, context],
      [{...symbol, shape: {}}, file, context],
      [symbol, {...file, text: file.text + '\n'}, context],
      [symbol, file, {...context, referenceRoot: packageRoot}],
      [symbol, file, {...context, tarball: join(packageRoot, 'package.json')}],
    ]) {
      assert.equal(ownedTokenDeclarationProof(...args), null);
      controls++;
    }
    const sibling = join(packageRoot, 'README.md'), original = readFileSync(sibling);
    try {
      appendFileSync(sibling, '\nUnreviewed archive drift\n');
      assert.equal(ownedTokenDeclarationProof(symbol, file, context), null);
      controls++;
    } finally {
      writeFileSync(sibling, original);
    }

    const bundle = join(packageRoot, 'fesm2022', moduleName + '.mjs');
    const require = createRequire(bundle);
    const importPeer = spec => import(pathToFileURL(require.resolve(spec)).href);
    await importPeer('@angular/compiler');
    const {Injector} = await importPeer('@angular/core');
    const owned = await import(pathToFileURL(bundle).href);
    const legacy = owned[name], modern = (await importPeer('@angular/material/' + family))[peerName];
    assert.ok(legacy && modern);
    assert.notEqual(legacy, modern);

    if (family === 'select') {
      const {Overlay} = await importPeer('@angular/cdk/overlay');
      const provider = owned.MAT_LEGACY_SELECT_SCROLL_STRATEGY_PROVIDER;
      assert.equal(provider.provide, legacy);
      assert.equal(provider.useFactory, owned.MAT_LEGACY_SELECT_SCROLL_STRATEGY_PROVIDER_FACTORY);
      assert.deepEqual(provider.deps, [Overlay]);
      assert.ok(owned.MatLegacySelectModule.decorators.flatMap(item => item.args ?? [])
        .flatMap(metadata => metadata.providers ?? []).includes(provider));
      const tokens = Object.getPrototypeOf(owned.MatLegacySelect).ctorParameters()[11].decorators.map(item => item.args?.[0]);
      assert.ok(tokens.includes(legacy) && !tokens.includes(modern));
      const strategy = {name: 'explicit reposition result'};
      const decoy = () => ({name: 'modern token decoy'}), override = () => strategy;
      const providers = [{provide: Overlay, useValue: {scrollStrategies: {reposition: () => strategy}}},
        provider, {provide: modern, useValue: decoy}];
      const parent = Injector.create({providers});
      const consumer = Injector.create({providers: [...providers, {provide: legacy, useValue: override}]});
      try {
        assert.equal(parent.get(legacy)(), strategy);
        assert.equal(consumer.get(legacy), override);
        assert.equal(consumer.get(legacy)(), strategy);
        assert.equal(consumer.get(modern), decoy);
      } finally {
        consumer.destroy();
        parent.destroy();
      }
    } else {
      const {MatLegacyTab} = owned;
      assert.equal(legacy.toString(), 'InjectionToken MAT_TAB');
      assert.equal(modern.toString(), legacy.toString());
      const providers = MatLegacyTab.decorators.flatMap(item => item.args ?? [])
        .flatMap(metadata => metadata.providers ?? []);
      assert.equal(providers.length, 1);
      const [provider] = providers;
      assert.equal(provider.provide, legacy);
      assert.equal(provider.useExisting, MatLegacyTab);
      const instance = {name: 'explicit tab owner'};
      const owner = {provide: MatLegacyTab, useValue: instance};
      const consumer = Injector.create({providers: [owner, provider]});
      const wrong = Injector.create({providers: [owner, {...provider, provide: modern}]});
      try {
        assert.equal(consumer.get(legacy), instance);
        assert.equal(consumer.get(modern, null), null);
        assert.equal(wrong.get(legacy, null), null);
        assert.equal(wrong.get(modern), instance);
      } finally {
        wrong.destroy();
        consumer.destroy();
      }
    }
  }
  console.log(JSON.stringify({qualified_tokens: members.length, negative_controls: controls,
    strict_declarations: true, actual_packed_provider_metadata: true, angular_injector: true}));
} finally {
  rmSync(extractRoot, {recursive: true});
}
