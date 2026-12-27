/**
 * @license
 * Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Bind the exact approved product and test transitions to the physical checkout. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {
  currentHistoricalSpecInventory, dialogCloseInventoryCommit, historicalSpecInventoryCommit,
  labelInputInventoryCommit, lifecycleSpecInventoryCommit, pseudoCheckboxInventoryCommit, lazyMenuTimingCommit,
  selectModalInventoryCommit,
} from './current-historical-spec-inventory.mjs';

const sourcePath = 'scripts/tooltip-material16-routing-epoch.mjs';
const image = readFileSync(fileURLToPath(import.meta.url));
const productCommit = 'ed48418972dced0093db69615bce795257d6b5c7';
const packet = {path: 'compatibility/rc/tooltip-material16-product-source-v1.json',
  sha256: '3b97f7086ae56fd67909a4261fa301ec8310f5e4160db862fcf9fa3ae701ce45', bytes: 2854};
const basePath = 'projects/ngx-material-legacy/legacy-tooltip/';
const paths = [basePath + 'internal/tooltip-base.ts', basePath + 'tooltip.spec.ts'];
const hash = raw => createHash('sha256').update(raw).digest('hex');
const exact = (raw, ref) => {
  assert.equal(hash(raw), ref.sha256, ref.path);
  assert.equal(raw.length, ref.bytes, ref.path);
};

export function mainTooltipRoutingSource(root) {
  const env = {PATH: process.env.PATH, LC_ALL: 'C', GIT_NO_LAZY_FETCH: '1',
    GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0', GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_SYSTEM: '/dev/null'};
  const git = (...args) => execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0',
    '-c', 'maintenance.auto=0', ...args], {cwd: root, env, maxBuffer: 4 * 1024 * 1024});
  try {
    git('merge-base', '--is-ancestor', productCommit, 'HEAD');
  } catch (error) {
    if (error.status === 1) return null;
    throw error;
  }

  const physical = path => readEvidenceMember(root, path);
  const raw = physical(packet.path);
  exact(raw, packet);
  const data = JSON.parse(raw);
  assert.equal(data.schema_version, 1);
  assert.equal(data.line, 'main');
  assert.equal(data.role, 'current-tooltip-material16-routing-source-transition');
  assert.equal(data.product_commit, productCommit);
  assert.equal(data.css_or_public_api_changed, false);
  assert.equal(data.runtime_or_release_gate_inherited, false);
  assert.equal(data.g11_claim, 'not-passed');
  assert.deepEqual(data.product_changes.map(row => row.path), paths);
  assert.equal(data.inventory_change.path, 'testing/legacy-runner/historical-inventory.json');
  const currentInventory = currentHistoricalSpecInventory({physical, git: args => git(...args),
    tooltipRef: data.inventory_change.after});
  assert.deepEqual(git('diff', '--name-only', data.product_base, productCommit, '--', 'projects')
    .toString().trim().split('\n'), paths);
  const transitions = [...data.product_changes, data.inventory_change];
  for (const row of transitions) {
    assert.equal(row.before.path, row.path);
    assert.equal(row.after.path, row.path);
    assert.equal(git('rev-list', '--parents', '-n', '1', row.source_commit).toString().trim(),
      row.source_commit + ' ' + row.source_parent);
    const history = row === data.inventory_change
      ? [lifecycleSpecInventoryCommit, pseudoCheckboxInventoryCommit, lazyMenuTimingCommit, selectModalInventoryCommit, dialogCloseInventoryCommit, labelInputInventoryCommit,
         historicalSpecInventoryCommit, row.source_commit]
      : [row.source_commit];
    assert.deepEqual(git('log', '--format=%H', row.source_parent + '..HEAD', '--', row.path).toString().trim().split('\n'),
      history);
    exact(git('show', row.source_parent + ':' + row.path), row.before);
    exact(git('show', row.source_commit + ':' + row.path), row.after);
    assert.equal(hash(git('diff', '--full-index', '--no-ext-diff', '--no-textconv',
      row.source_parent, row.source_commit, '--', row.path)), row.patch_sha256);
  }

  const {commit, ...proof} = data.source_observations;
  assert.equal(commit, data.inventory_change.source_parent);
  exact(git('show', commit + ':' + proof.path), proof);
  const refs = [{path: sourcePath, sha256: hash(image), bytes: image.length}, packet,
    proof, ...data.product_changes.map(row => row.after), currentInventory.helper, currentInventory.after,
    ...currentInventory.sources];
  const assertCurrent = () => {
    assert.ok(physical(sourcePath).equals(image));
    for (const ref of refs) exact(physical(ref.path), ref);
  };
  assertCurrent();
  return {transitions: structuredClone(transitions), refs: structuredClone(refs), assertCurrent, currentInventory};
}
