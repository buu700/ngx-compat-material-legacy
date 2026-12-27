/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Source-only check of the committed inventory sequence. It grants no execution or admission claim. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {currentHistoricalSpecInventory, lifecycleSpecInventoryCommit, pseudoCheckboxInventoryCommit}
  from '../scripts/current-historical-spec-inventory.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const inventoryPath = 'testing/legacy-runner/historical-inventory.json';
const packet = JSON.parse(readFileSync(resolve(root, 'compatibility/rc/tooltip-material16-product-source-v1.json')));
const tooltipRef = packet.inventory_change.after;
const env = {PATH: process.env.PATH, LC_ALL: 'C', GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1',
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null'};
const cache = new Map();
const git = args => {
  const key = args.join('\0');
  if (!cache.has(key)) {
    cache.set(key, execFileSync('git', ['--no-replace-objects', ...args], {cwd: root, env, maxBuffer: 1 << 24}));
  }
  return cache.get(key);
};
const physical = path => readFileSync(resolve(root, path));
const run = (overrides = {}) => currentHistoricalSpecInventory({physical, git, tooltipRef, ...overrides});
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

const lifecyclePaths = [
  'projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts',
  'projects/ngx-material-legacy/legacy-menu/menu.spec.ts',
  'projects/ngx-material-legacy/legacy-tabs/tab-group.spec.ts',
];
const result = run();
assert.ok(result.currentBytes.equals(physical(inventoryPath)));
assert.deepEqual(result.after, {path: inventoryPath, sha256: hash(result.currentBytes), bytes: result.currentBytes.length});
assert.deepEqual(result.before, tooltipRef);
assert.ok(result.motionIntermediate.bytes.equals(git(['show', pseudoCheckboxInventoryCommit + ':' + inventoryPath])));
assert.equal(result.motionIntermediate.ref.sha256, hash(result.motionIntermediate.bytes));

const inventory = JSON.parse(result.currentBytes), prior = JSON.parse(result.motionIntermediate.bytes);
assert.deepEqual(inventory.rows.filter((row, index) => JSON.stringify(row) !== JSON.stringify(prior.rows[index]))
  .map(row => row.candidate), lifecyclePaths);
assert.equal(new Set(result.sources.map(ref => ref.path)).size, result.sources.length);
for (const path of lifecyclePaths) assert.ok(result.sources.some(ref => ref.path === path), path);
for (const ref of result.sources) {
  const row = inventory.rows.find(row => row.candidate === ref.path);
  assert.deepEqual(ref, {path: ref.path, sha256: hash(physical(ref.path)), bytes: physical(ref.path).length});
  assert.equal(row.candidate_sha256, ref.sha256);
  assert.equal(row.execution.bound_to_current_head, false);
  assert.equal(row.execution.receipt, null);
}

let rejected = 0;
const rejects = (label, overrides) => {
  assert.throws(() => run(overrides), {code: 'ERR_ASSERTION'}, label);
  rejected++;
};
// Every working file in the result must still match its committed version.
for (const path of [inventoryPath, ...result.sources.map(ref => ref.path)]) {
  rejects('changed ' + path, {physical: name =>
    name === path ? Buffer.concat([physical(name), Buffer.from('\n')]) : physical(name)});
}
// Commits after the recorded ones, or missing from them, must be registered first.
for (const path of [inventoryPath, ...lifecyclePaths]) {
  const isHistory = args => args[0] === 'log' && args.at(-1) === path && !args.includes('-1');
  rejects('later commit to ' + path, {git: args => {
    const bytes = git(args), extra = Buffer.from('0'.repeat(40) + '\n');
    if (!isHistory(args)) return bytes;
    return Buffer.concat(args.includes('--reverse') ? [bytes, extra] : [extra, bytes]);
  }});
  rejects('missing commit to ' + path, {git: args => {
    const lines = git(args).toString().trim().split('\n');
    if (!isHistory(args)) return git(args);
    return Buffer.from((args.includes('--reverse') ? lines.slice(0, -1) : lines.slice(1)).join('\n') + '\n');
  }});
}
rejects('changed committed inventory', {git: args =>
  args[0] === 'show' && args[1] === lifecycleSpecInventoryCommit + ':' + inventoryPath
    ? result.motionIntermediate.bytes : git(args)});
rejects('changed inventory parent', {git: args =>
  args[0] === 'rev-list' && args.at(-1) === lifecycleSpecInventoryCommit
    ? Buffer.from(lifecycleSpecInventoryCommit + ' ' + '0'.repeat(40) + '\n') : git(args)});
console.log(JSON.stringify({result: 'pass', rejected, after: result.after, sources: result.sources}));
