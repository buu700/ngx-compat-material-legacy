/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Source-only controls for the eight theme successors and the Menu template, in a copied fixture. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {basename, join, resolve} from 'node:path';
import {createCurrentSassSource} from '../scripts/current-sass-source.mjs';
import {createStepperCurrentPeerSourceV4 as createV6} from '../scripts/stepper-current-peer-source-v6.mjs';
import {createStepperCurrentPeerSourceV4 as createV7} from '../scripts/stepper-current-peer-source-v7.mjs';

const root = resolve(process.argv[2]), {base, paths} = JSON.parse(process.argv[3]);
assert.ok(basename(root).startsWith('ngx-current-sass-source-test-'));
const reference = (path, raw) => ({path, sha256: createHash('sha256').update(raw).digest('hex'), bytes: raw.length});
const old = path => execFileSync('git', ['--no-replace-objects', 'show', base + ':' + path], {cwd: root});
const source = createCurrentSassSource({root}), stepper = createV7({root});
const inherited = stepper.continuation;
inherited.theme_transitions[0].current.sha256 = '0'.repeat(64);
for (const path of paths) {
  const file = join(root, path), saved = readFileSync(file), before = old(path);
  const current = reference(path, saved), prior = reference(path, before);
  assert.notEqual(prior.sha256, current.sha256);
  assert.deepEqual(source.qualify(prior), current);
  assert.deepEqual(source.qualify(current), current);
  assert.equal(source.assertHistoricalSource(path, before).current_sha256, current.sha256);
  assert.throws(() => source.assertHistoricalSource(path, saved));
  assert.throws(() => source.qualify({...prior, bytes: prior.bytes + 1}));
  assert.throws(() => source.qualify({...prior, sha256: '0'.repeat(64)}), /unknown owned source hash/);
  for (const changed of [before, Buffer.concat([saved, Buffer.from('\n')])]) {
    try {
      writeFileSync(file, changed);
      assert.throws(() => createV7({root}), /changed Stepper source/);
      assert.throws(() => createCurrentSassSource({root}), /changed Stepper source/);
      assert.throws(() => stepper.assertCurrent(), /changed Stepper source/);
      assert.throws(() => source.assertCurrent());
    } finally {writeFileSync(file, saved);}
  }
}
stepper.assertCurrent(); source.assertCurrent();
assert.throws(() => createV6({root}), /changed Stepper source .*_fab-theme\.scss/);
console.log(JSON.stringify({transitions: source.transitions, resource_transitions: source.resource_transitions,
  source_sets: source.source_sets, continuation: createV7({root}).continuation}));
