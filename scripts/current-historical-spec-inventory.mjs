/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const helperPath = 'scripts/current-historical-spec-inventory.mjs';
const image = readFileSync(fileURLToPath(import.meta.url));
const path = 'testing/legacy-runner/historical-inventory.json';
const parent = 'd699763812243a06c6bf8eaade81d84afbc8e81d';
export const historicalSpecInventoryCommit = '9e6737eaae71496f88fb1f9b8f8067ff6c826b7a';
const before = {path, sha256: '8b4b25c9b7d5372a4fb3dee98662de9dab3d8c468187725fa64d060b70955c04', bytes: 120007};
const after = {path, sha256: '2d769fc9e41f390e3ec1eeee83a16b4d04faca4222e4d8b901640a798783b8c0', bytes: 121089};
const sourceCommits = new Map([
  ['projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts', 'c18c436700bfb6ec95b09aa4a27f6c4e0f7e3e6b'],
  ['projects/ngx-material-legacy/legacy-select/select.spec.ts', 'bb12252e5cecfabe00ad4a293a3730a5d1085717'],
]);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

export function currentHistoricalSpecInventory({physical, git, tooltipRef}) {
  assert.ok(physical(helperPath).equals(image));
  assert.deepEqual(tooltipRef, before);
  const commit = historicalSpecInventoryCommit;
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  assert.equal(git(['log', '--format=%H', parent + '..HEAD', '--', path]).toString().trim(), commit);
  const previousBytes = git(['show', parent + ':' + path]), currentBytes = git(['show', commit + ':' + path]);
  for (const [bytes, ref] of [[previousBytes, before], [currentBytes, after]]) {
    assert.equal(hash(bytes), ref.sha256, path);
    assert.equal(bytes.length, ref.bytes, path);
  }
  assert.ok(physical(path).equals(currentBytes));
  const previous = JSON.parse(previousBytes), current = JSON.parse(currentBytes);
  assert.equal(previous.rows.length, 57);
  assert.deepEqual(current.rows.map(row => row.candidate), previous.rows.map(row => row.candidate));
  const sources = [];
  for (const [index, row] of current.rows.entries()) {
    const prior = previous.rows[index];
    if (JSON.stringify(row) === JSON.stringify(prior)) continue;
    const sourceCommit = sourceCommits.get(row.candidate);
    assert.ok(sourceCommit, row.candidate);
    assert.equal(git(['log', '-1', '--format=%H', parent, '--', row.candidate]).toString().trim(), sourceCommit);
    const source = git(['show', sourceCommit + ':' + row.candidate]);
    assert.equal(hash(source), row.candidate_sha256, row.candidate);
    assert.ok(physical(row.candidate).equals(source));
    sources.push({path: row.candidate, sha256: row.candidate_sha256, bytes: source.length});
    const saved = row.prior_candidate_snapshots.pop();
    assert.equal(saved.candidate_sha256, prior.candidate_sha256);
    assert.equal(saved.adaptation, prior.adaptation);
    assert.deepEqual(saved.execution, prior.execution);
    assert.equal(saved.current_source_binding, false);
    assert.ok(saved.reason);
    row.candidate_sha256 = prior.candidate_sha256;
  }
  assert.deepEqual(sources.map(ref => ref.path), [...sourceCommits.keys()]);
  assert.deepEqual(current, previous);
  return {before: {...before}, after: {...after}, previousBytes, currentBytes, sources,
    helper: {path: helperPath, sha256: hash(image), bytes: image.length}};
}
