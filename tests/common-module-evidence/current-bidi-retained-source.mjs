/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {authoredUseReviewEvidencePhysical} from '../../scripts/authored-use-inventory.mjs';
import {reviewBidiModuleUses} from '../../scripts/bidi-module-use-review.mjs';
import {readEvidenceMember} from '../../scripts/upstream-packed-run-evidence.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const prefix = 'projects/ngx-material-legacy/';
const priorSource = '0c25c56282d805aaed351b94a9729303462bfb2a';
const retainedFiles = ['legacy-core/internal/common-module.ts',
  'legacy-core/pseudo-checkbox/pseudo-checkbox-module.ts'];
const bidiUse = row => row.module === '@angular/cdk/bidi' && row.symbol === 'BidiModule';

export function reviewCurrentRetainedBidiSources() {
  const physical = path => readEvidenceMember(root, path).toString('utf8');
  const manifest = JSON.parse(physical(prefix + 'package.json'));
  assert.match(manifest.version, /^22\./);
  assert.equal(manifest.peerDependencies['@angular/cdk'], '^22.1.7');
  const seed = JSON.parse(physical('compatibility/f10/authored-dependency-inventory-seed.json'));
  const uses = seed.symbol_uses.filter(bidiUse);
  assert.equal(uses.length, 25);
  assert.deepEqual(uses.filter(row => retainedFiles.includes(row.file)).map(row => row.file), retainedFiles);

  const {inventory, review_evidence: evidence} = authoredUseReviewEvidencePhysical();
  assert.equal(inventory.complete, true);
  for (const row of evidence.insufficient_uses.filter(bidiUse)) {
    assert.ok(retainedFiles.includes(row.file), 'missing physical Bidi retirement for ' + row.file);
  }

  // Read the retired callers from the authenticated historical cut for the AST comparison.
  const historical = new Map();
  const env = {PATH: process.env.PATH, GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1',
    GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_TERMINAL_PROMPT: '0'};
  for (const use of uses.filter(row => !retainedFiles.includes(row.file))) {
    const path = prefix + use.file;
    historical.set(path, execFileSync('git', ['--no-replace-objects', 'show', `${priorSource}:${path}`],
      {cwd: root, env, encoding: 'utf8'}));
  }
  assert.equal(historical.size, 23);
  const readSource = path => historical.get(path) ?? physical(path);
  const review = reviewBidiModuleUses({root, readSource});
  assert.equal(review.cases.length, 25);

  const commonPath = prefix + retainedFiles[0];
  const pseudoPath = prefix + retainedFiles[1];
  const source = physical(commonPath);
  const pseudo = physical(pseudoPath);
  const commonNegatives = [
    source.replace("from '@angular/cdk/bidi'", "from '@angular/cdk/private'"),
    source.replace('import {BidiModule}', 'import type {BidiModule}'),
    source.replace('exports: [BidiModule]', 'exports: []'),
    source.replace('imports: [BidiModule, A11yModule]', 'imports: [A11yModule]'),
    source + '\nconst unexpected = BidiModule;\n',
    source + '\nfunction shadow(BidiModule: any) {return BidiModule;}\n',
  ];
  const pseudoNegatives = [
    pseudo.replace('imports: [MatLegacyPseudoCheckbox, BidiModule]', 'imports: [MatLegacyPseudoCheckbox]'),
    pseudo.replace('exports: [MatLegacyPseudoCheckbox, BidiModule]', 'exports: [MatLegacyPseudoCheckbox]'),
  ];
  const sourceNegatives = [
    ...commonNegatives.map(text => ({path: commonPath, text})),
    ...pseudoNegatives.map(text => ({path: pseudoPath, text})),
  ];
  for (const {path: target, text} of sourceNegatives) {
    assert.notEqual(text, physical(target));
    assert.throws(() => reviewBidiModuleUses({root,
      readSource: path => path === target ? text : readSource(path)}));
  }
  return {review, sourceNegatives};
}
