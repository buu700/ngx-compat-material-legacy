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

const inputPath = 'projects/ngx-material-legacy/legacy-input/input.spec.ts';
const inputReceipt = {
  path: 'compatibility/rc/current-main-form-field-label-lifetime-input-spec-v1.json',
  sha256: 'c109930be64d3122fe5b653828871f11263355d0ec55ce7b607d21d6a23edf96', bytes: 748,
};
const inputInventoryParent = '4e51c0a74bb90da4e71e7964476ac9c88599c77b';
export const labelInputInventoryCommit = '5c463f947662d438a70eddb67537b808bfdf6c29';
const inputInventory = {path, sha256: 'f3c069619441c3f5a230c3f3279500aed06863fd0df4e6ee5ec32b0d33ed206e', bytes: 121630};
const fullMatrixPath = 'compatibility/rc/matrices/full-verify.json';
const matrixBefore = {path: fullMatrixPath, sha256: '373500cac166c054945916e6639f861c61d94f74670b73a0e23cdba082d50131', bytes: 635900};
const matrixAfter = {path: fullMatrixPath, sha256: 'b35dc45c2535295b9827cae441821e1821dd41e61ff7ee635364d1322e47a277', bytes: 636014};
export const labelInputMatrixCommit = '4efbac88bb9f64fed6e77878d8258e18c34e1f50';
export const labelInputCaseId = 'historical-legacy-artifact/original-and-shared-cases/src/material/legacy-input/input.spec.ts#119';

function match(bytes, ref) {
  assert.equal(hash(bytes), ref.sha256, ref.path);
  assert.equal(bytes.length, ref.bytes, ref.path);
}

export function currentLabelInputSource({physical, git}) {
  const raw = physical(inputReceipt.path);
  match(raw, inputReceipt);
  const {before, after, before_commit, after_commit, commits,
    schema_version, line, role, source_only} = JSON.parse(raw);
  assert.equal(schema_version, 1);
  assert.equal(line, 'main');
  assert.equal(role, 'current Form Field label lifetime Input source');
  assert.equal(source_only, true);
  assert.equal(before.path, inputPath);
  assert.equal(after.path, inputPath);
  assert.deepEqual(git(['log', '--format=%H', '--reverse', before_commit + '..HEAD', '--', inputPath])
    .toString().trim().split('\n'), commits);
  assert.equal(commits.at(-1), after_commit);
  const previousBytes = git(['show', before_commit + ':' + inputPath]);
  const currentBytes = git(['show', after_commit + ':' + inputPath]);
  match(previousBytes, before);
  match(currentBytes, after);
  assert.ok(physical(inputPath).equals(currentBytes));
  return {before, after, previousBytes, currentBytes, receipt: {...inputReceipt}};
}

export function currentLabelInputMatrix({physical, git}) {
  assert.equal(git(['rev-list', '--parents', '-n', '1', labelInputMatrixCommit]).toString().trim(),
    labelInputMatrixCommit + ' ' + labelInputInventoryCommit);
  assert.equal(git(['log', '--format=%H', labelInputInventoryCommit + '..HEAD', '--', fullMatrixPath])
    .toString().trim(), labelInputMatrixCommit);
  const previousBytes = git(['show', labelInputInventoryCommit + ':' + fullMatrixPath]);
  const currentBytes = git(['show', labelInputMatrixCommit + ':' + fullMatrixPath]);
  match(previousBytes, matrixBefore);
  match(currentBytes, matrixAfter);
  assert.ok(physical(fullMatrixPath).equals(currentBytes));
  const previous = JSON.parse(previousBytes), current = JSON.parse(currentBytes);
  const ids = value => value.checks.find(check => check.check_id === 'historical-legacy-artifact')
    .acceptance.cases_by_line.main['original-and-shared-cases'];
  const currentIds = ids(current);
  const insert = currentIds.indexOf(labelInputCaseId);
  assert.ok(insert > 0);
  assert.ok(currentIds[insert - 1].endsWith('/legacy-input/input.spec.ts#118'));
  currentIds.splice(insert, 1);
  assert.deepEqual(current, previous);
  return {before: {...matrixBefore}, after: {...matrixAfter}, previousBytes, currentBytes};
}

export function currentHistoricalSpecInventory({physical, git, tooltipRef}) {
  assert.ok(physical(helperPath).equals(image));
  assert.deepEqual(tooltipRef, before);
  const commit = historicalSpecInventoryCommit;
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  assert.deepEqual(git(['log', '--format=%H', parent + '..HEAD', '--', path]).toString().trim().split('\n'),
    [labelInputInventoryCommit, commit]);
  const previousBytes = git(['show', parent + ':' + path]), currentBytes = git(['show', commit + ':' + path]);
  for (const [bytes, ref] of [[previousBytes, before], [currentBytes, after]]) {
    assert.equal(hash(bytes), ref.sha256, path);
    assert.equal(bytes.length, ref.bytes, path);
  }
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
  const input = currentLabelInputSource({physical, git});
  assert.equal(git(['rev-list', '--parents', '-n', '1', labelInputInventoryCommit]).toString().trim(),
    labelInputInventoryCommit + ' ' + inputInventoryParent);
  assert.ok(git(['show', inputInventoryParent + ':' + path]).equals(currentBytes));
  const liveBytes = git(['show', labelInputInventoryCommit + ':' + path]);
  match(liveBytes, inputInventory);
  assert.ok(physical(path).equals(liveBytes));
  const oldInventory = JSON.parse(currentBytes), liveInventory = JSON.parse(liveBytes);
  const oldRow = oldInventory.rows.find(row => row.candidate === inputPath);
  const liveRow = liveInventory.rows.find(row => row.candidate === inputPath);
  assert.equal(oldRow.candidate_sha256, input.before.sha256);
  assert.equal(liveRow.candidate_sha256, input.after.sha256);
  assert.equal(liveRow.execution.bound_to_current_head, false);
  assert.equal(liveRow.execution.receipt, null);
  const saved = liveRow.prior_candidate_snapshots.pop();
  assert.equal(saved.candidate_sha256, oldRow.candidate_sha256);
  assert.equal(saved.adaptation, oldRow.adaptation);
  assert.deepEqual(saved.execution, oldRow.execution);
  assert.equal(saved.current_source_binding, false);
  assert.ok(saved.reason);
  liveRow.candidate_sha256 = oldRow.candidate_sha256;
  assert.deepEqual(liveInventory, oldInventory);
  return {before: {...before}, after: {...inputInventory}, previousBytes, currentBytes: liveBytes,
    intermediate: {ref: {...after}, bytes: currentBytes}, sources: [...sources, input.after],
    helper: {path: helperPath, sha256: hash(image), bytes: image.length}};
}
