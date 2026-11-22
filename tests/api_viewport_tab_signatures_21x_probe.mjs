/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {appendFileSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {compareSignatures, deriveSurface, loadDifferences, packedShape, readDts} from '../scripts/api-surface.mjs';
import {prepareViewportTabSignatures} from '../scripts/api-viewport-tab-signatures-21x.mjs';
import {extractLibraryPackage} from '../scripts/resolve-run-library.mjs';

const [archive, reference] = process.argv.slice(2);
assert.ok(archive && reference);
const tarball = resolve(archive), referenceRoot = resolve(reference);
const {packageRoot, extractRoot} = extractLibraryPackage(tarball, {parentDir: 'artifacts/local/viewport-tab-controls'});
const context = {tarball, packageRoot, referenceRoot};
try {
  const evidence = JSON.parse(readFileSync('compatibility/rc/api/viewport-tab-signatures-21x.json'));
  const surface = deriveSurface(referenceRoot), declarations = readDts(packageRoot), differences = loadDifferences();
  const settle = prepareViewportTabSignatures(surface, declarations, context);
  let controls = 0;
  for (const expected of evidence.symbols) {
    const symbol = surface.symbols.find(row => row.symbol_id === expected.id);
    const file = declarations.get('ngx-compat-material-legacy-' + symbol.family + '.d.ts');
    const original = compareSignatures(symbol, packedShape(file, symbol.name), differences);
    assert.deepEqual(original.blocking, expected.blocking);
    const after = settle(symbol, file, original);
    assert.deepEqual(after.blocking, []);
    assert.ok(after.rows.some(row => row.proof?.typescript === evidence.compiler));

    const changed = {...original, blocking: [...original.blocking, 'foreign']};
    assert.equal(settle(symbol, file, changed), changed);
    assert.equal(settle({...symbol, shape: {}}, file, original), original);
    assert.equal(settle(symbol, {...file, text: file.text}, original), original);
    controls += 3;
  }
  const selected = surface.symbols.find(row => row.symbol_id === evidence.symbols[0].id);
  const filename = 'ngx-compat-material-legacy-' + selected.family + '.d.ts';
  const file = declarations.get(filename), signature = compareSignatures(selected, packedShape(file, selected.name), differences);
  const inactive = prepareViewportTabSignatures(surface, declarations, {...context, referenceRoot: packageRoot});
  assert.equal(inactive(selected, file, signature), signature);
  controls++;
  const sibling = join(packageRoot, 'README.md'), original = readFileSync(sibling);
  try {
    appendFileSync(sibling, '\nUnreviewed package mutation\n');
    const unreadable = prepareViewportTabSignatures(surface, declarations, context);
    assert.equal(unreadable(selected, file, signature), signature);
    controls++;
  } finally {
    writeFileSync(sibling, original);
  }
  console.log(JSON.stringify({qualified_symbols: evidence.symbols.length, strict_source_closure: evidence.closure.sources,
    invalid_type_controls: 7, evidence_controls: controls}));
} finally {
  rmSync(extractRoot, {recursive: true});
}
