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
const dialogInventoryParent = '1e353802915ceb03d7c075c788fef0015bc5e6fc';
export const dialogCloseInventoryCommit = 'e7b6696e8dc79df68561699e942cd045ff2d701f';
const dialogInventory = {path, sha256: '9fdba3fce059dee93afe655c14f43c2d21add9965777adf2186f897c3bb6b802', bytes: 122189};
const dialogSpec = {
  path: 'projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts',
  sha256: 'd061329c48e4ca089fadb060d60d3e780f28a5c4ec6008ab818ccfd2168f9eb7', bytes: 100736,
};
const dialogSpecCommit = '028e2e0476d38b714d5b12fd691bc195aa41476d';
const selectModalInventoryParent = 'df7fe3b9688f15b1f78ae2d62ceb70e6d2a76f4e';
export const selectModalInventoryCommit = '4600e516b1882807797f5dba7e28475b60fea0e2';
const selectModalInventory = {
  path, sha256: 'c7a24bddfbee40f56ee78d4580c17da7021b2d8ad171c968a32ea3b6424f1b39', bytes: 122726,
};
const selectModalSpec = {
  path: 'projects/ngx-material-legacy/legacy-select/select.spec.ts',
  sha256: '0b6aa6dcfccce4a7ad3e995c9920ddeae6c940441a8be4a8a9c735e1227abd03', bytes: 240235,
};
const selectModalSpecCommits = [
  selectModalInventoryParent, '45becbfb70ec9b599f8d2fd7e63fd25c87cec678',
];
const fullMatrixPath = 'compatibility/rc/matrices/full-verify.json';
const matrixBefore = {path: fullMatrixPath, sha256: '373500cac166c054945916e6639f861c61d94f74670b73a0e23cdba082d50131', bytes: 635900};
const matrixAfter = {path: fullMatrixPath, sha256: 'b35dc45c2535295b9827cae441821e1821dd41e61ff7ee635364d1322e47a277', bytes: 636014};
export const labelInputMatrixCommit = '4efbac88bb9f64fed6e77878d8258e18c34e1f50';
export const labelInputCaseId = 'historical-legacy-artifact/original-and-shared-cases/src/material/legacy-input/input.spec.ts#119';
export const lazyMenuTimingCommit = 'e0105ebbbad1aac51dffc5cea264afc4bce972df';
const lazyMenuTimingParent = 'dd76d9bfb55a6e1d11f26742352ffdcb32b55e3e';
const lazyMenuInventory = {
  path, sha256: '623bd862352642a9d7a4e775155312cb09a995634972d65943ffbd0f8b455b45', bytes: 123263,
};
const lazyMenuSpec = {
  path: 'projects/ngx-material-legacy/legacy-menu/menu.spec.ts',
  sha256: 'b12a87f367e3140224e73d459f43bf1d0d5f4664a6dda44e6f7fef0b5d1985f8', bytes: 145680,
};
export const lazyMenuMatrix = Object.freeze({
  path: fullMatrixPath, sha256: 'b4fcc2328a540c246af995e77ce435abf9ce87460e34587a2f0df721d9bfdd7f', bytes: 636126,
});
export const lazyMenuCaseId = 'historical-legacy-artifact/original-and-shared-cases/src/material/legacy-menu/menu.spec.ts#160';
export const pseudoCheckboxInventoryCommit = 'f1ae3e6a50ea1e1bd8d275640374928e11a79b8c';
const pseudoCheckboxInventoryParent = '394f8408f8304751f5f797e7e799550955597c60';
const pseudoCheckboxInventory = {
  path, sha256: '197777129cc3d7574e3b8950a140f880786dca252bcd44cdb0acfce9b84a3ce0', bytes: 123861,
};
const optionSpec = {
  path: 'projects/ngx-material-legacy/legacy-core/option/option.spec.ts',
  sha256: '8fbb9c6a6554ca3f23b041494d32562a2d2516c1c45f22c67f549a25bdbe1426', bytes: 14509,
};
export const lifecycleSpecInventoryCommit = '3b5181d9dfeed26fd6c89494351d33e6d718aaf3';
const lifecycleSpecInventoryParent = 'db6ffafa2d6b2da5a770154bf99309e041ede4f7';
const lifecycleSpecInventory = {
  path, sha256: '48284e28f0251c9583e0c4bf97f722d7b3b7962b672f011a77ff3b1a18bd704f', bytes: 125655,
};
// Each row names the commit that last bound the spec, then every later commit to it, oldest first.
const lifecycleSpecs = [
  {base: 'c18c436700bfb6ec95b09aa4a27f6c4e0f7e3e6b',
    commits: ['275afd171500a40212be1dedf7a2b9bb22230fec', 'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0'],
    ref: {path: 'projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts',
      sha256: '90104ff737c23fe6f7e134984b6bbe7592a9eb0c08eaae84670faf12c99712b8', bytes: 171032}},
  {base: lazyMenuTimingCommit, commits: ['a8f6c6b080bf79974a00b2320d059882349ff83c'],
    ref: {path: lazyMenuSpec.path,
      sha256: '8470b5925bc198bc27bd158bb04cdb2303c6377e59f9e19c208f85389cca6172', bytes: 147054}},
  {base: 'fdb32c2dd48e489c1cfeec297cb791a87169069a', commits: ['edbb6d0caa48c78f8c9b3cb0b438dd9e4d7543f4'],
    ref: {path: 'projects/ngx-material-legacy/legacy-tabs/tab-group.spec.ts',
      sha256: 'ecad39430a3b09fb4eff16dc708c29dac36368daddc4815c095703d9959eb2bd', bytes: 52028}},
];

function match(bytes, ref) {
  assert.equal(hash(bytes), ref.sha256, ref.path);
  assert.equal(bytes.length, ref.bytes, ref.path);
}

function currentLazyMenuSource({physical, git}, previousBytes, after) {
  assert.equal(git(['rev-list', '--parents', '-n', '1', lazyMenuTimingCommit]).toString().trim(),
    lazyMenuTimingCommit + ' ' + lazyMenuTimingParent);
  assert.ok(git(['show', lazyMenuTimingParent + ':' + after.path]).equals(previousBytes));
  const actual = git(['show', lazyMenuTimingCommit + ':' + after.path]);
  match(actual, after);
  // The inventory and the Menu spec have later committed versions, checked by currentLifecycleSpecInventory.
  if (after.path !== path && after.path !== lazyMenuSpec.path && after.path !== fullMatrixPath) {
    assert.ok(physical(after.path).equals(actual));
  }
  return actual;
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

const lifecycleMatrixCommit = '4c2b2e4c554e889115aa0b1decf7e1607f6c7218';
export const lifecycleMatrix = Object.freeze({"path": "compatibility/rc/matrices/full-verify.json", "sha256": "b762a03ea2269c515a42907df01eeb3edaaef459878309c9863d1a04af335827", "bytes": 638038});

export function currentLabelInputMatrix({physical, git}) {
  assert.equal(git(['rev-list', '--parents', '-n', '1', labelInputMatrixCommit]).toString().trim(),
    labelInputMatrixCommit + ' ' + labelInputInventoryCommit);
  assert.equal(git(['log', '--format=%H', labelInputInventoryCommit + '..HEAD', '--', fullMatrixPath])
    .toString().trim(), lifecycleMatrixCommit + '\n' + lazyMenuTimingCommit + '\n' + labelInputMatrixCommit);
  const previousBytes = git(['show', labelInputInventoryCommit + ':' + fullMatrixPath]);
  const currentBytes = git(['show', labelInputMatrixCommit + ':' + fullMatrixPath]);
  match(previousBytes, matrixBefore);
  match(currentBytes, matrixAfter);
  const previous = JSON.parse(previousBytes), current = JSON.parse(currentBytes);
  const ids = value => value.checks.find(check => check.check_id === 'historical-legacy-artifact')
    .acceptance.cases_by_line.main['original-and-shared-cases'];
  const currentIds = ids(current);
  const insert = currentIds.indexOf(labelInputCaseId);
  assert.ok(insert > 0);
  assert.ok(currentIds[insert - 1].endsWith('/legacy-input/input.spec.ts#118'));
  currentIds.splice(insert, 1);
  assert.deepEqual(current, previous);
  const revisedBytes = currentLazyMenuSource({physical, git}, currentBytes, lazyMenuMatrix);
  const revised = JSON.parse(revisedBytes);
  const revisedIds = ids(revised);
  const menu = revisedIds.indexOf(lazyMenuCaseId);
  assert.ok(menu > 0);
  assert.ok(revisedIds[menu - 1].endsWith('/legacy-menu/menu.spec.ts#159'));
  revisedIds.splice(menu, 1);
  assert.deepEqual(revised, JSON.parse(currentBytes));
  assert.ok(git(['show', lifecycleMatrixCommit + '^:' + fullMatrixPath]).equals(revisedBytes));
  const latest = git(['show', lifecycleMatrixCommit + ':' + fullMatrixPath]);
  match(latest, lifecycleMatrix);
  assert.ok(physical(fullMatrixPath).equals(latest));
  const restored = JSON.parse(latest), prior = JSON.parse(revisedBytes);
  const cases = ids(restored), retained = new Set(ids(prior));
  assert.equal(cases.length, retained.size + 16);
  assert.equal(new Set(cases).size, cases.length);
  cases.splice(0, cases.length, ...cases.filter(id => retained.has(id)));
  assert.deepEqual(restored, prior);
  return {before: {...matrixBefore}, after: {...lifecycleMatrix}, previousBytes, currentBytes: latest,
    menuIntermediate: {ref: {...lazyMenuMatrix}, bytes: revisedBytes},
    labelIntermediate: {ref: {...matrixAfter}, bytes: currentBytes}};
}

export function currentHistoricalSpecInventory({physical, git, tooltipRef}) {
  assert.ok(physical(helperPath).equals(image));
  assert.deepEqual(tooltipRef, before);
  const commit = historicalSpecInventoryCommit;
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  assert.deepEqual(git(['log', '--format=%H', parent + '..HEAD', '--', path]).toString().trim().split('\n'),
    [lifecycleSpecInventoryCommit, pseudoCheckboxInventoryCommit, lazyMenuTimingCommit, selectModalInventoryCommit, dialogCloseInventoryCommit, labelInputInventoryCommit, commit]);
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
    // Later committed versions of these specs are compared with the working files below.
    if (row.candidate !== selectModalSpec.path && !lifecycleSpecs.some(({ref}) => ref.path === row.candidate)) {
      assert.ok(physical(row.candidate).equals(source));
    }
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

  const dialogBytes = currentDialogInventory({physical, git, inputBytes: liveBytes});
  const selectBytes = currentSelectModalInventory({physical, git, dialogBytes});
  const menuBytes = currentLazyMenuInventory({physical, git, selectBytes});
  const motionBytes = currentPseudoCheckboxInventory({physical, git}, menuBytes);
  const lifecycleSources = currentLifecycleTestSources({physical, git});
  const finalBytes = currentLifecycleSpecInventory({physical, git}, motionBytes, lifecycleSources);
  const currentSources = [...sources, input.after, dialogSpec, lazyMenuSpec, optionSpec].map(ref =>
    ({...(lifecycleSources.find(row => row.ref.path === ref.path)?.ref ??
      (ref.path === selectModalSpec.path ? selectModalSpec : ref))}));
  for (const {ref} of lifecycleSources) {
    if (!currentSources.some(source => source.path === ref.path)) currentSources.push({...ref});
  }
  return {before: {...before}, after: {...lifecycleSpecInventory}, previousBytes, currentBytes: finalBytes,
    intermediate: {ref: {...after}, bytes: currentBytes},
    inputIntermediate: {ref: {...inputInventory}, bytes: liveBytes},
    selectIntermediate: {ref: {...selectModalInventory}, bytes: selectBytes},
    menuIntermediate: {ref: {...lazyMenuInventory}, bytes: menuBytes},
    motionIntermediate: {ref: {...pseudoCheckboxInventory}, bytes: motionBytes},
    sources: currentSources,
    helper: {path: helperPath, sha256: hash(image), bytes: image.length}};
}

function currentDialogInventory({physical, git, inputBytes}) {
  const commit = dialogCloseInventoryCommit;
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(),
    commit + ' ' + dialogInventoryParent);
  assert.ok(git(['show', dialogInventoryParent + ':' + path]).equals(inputBytes));
  const currentBytes = git(['show', commit + ':' + path]);
  match(currentBytes, dialogInventory);
  assert.equal(git(['log', '--format=%H', dialogSpecCommit + '^..HEAD', '--', dialogSpec.path])
    .toString().trim(), dialogSpecCommit);
  const specBytes = git(['show', dialogSpecCommit + ':' + dialogSpec.path]);
  const priorSpec = git(['show', dialogSpecCommit + '^:' + dialogSpec.path]);
  match(specBytes, dialogSpec);
  assert.ok(physical(dialogSpec.path).equals(specBytes));

  const previous = JSON.parse(inputBytes), current = JSON.parse(currentBytes);
  const prior = previous.rows.find(row => row.candidate === dialogSpec.path);
  const row = current.rows.find(row => row.candidate === dialogSpec.path);
  assert.equal(prior.candidate_sha256, hash(priorSpec));
  assert.equal(row.candidate_sha256, dialogSpec.sha256);
  assert.equal(row.execution.bound_to_current_head, false);
  assert.equal(row.execution.receipt, null);
  const snapshot = row.prior_candidate_snapshots.pop();
  assert.equal(snapshot.candidate_sha256, prior.candidate_sha256);
  assert.equal(snapshot.adaptation, prior.adaptation);
  assert.deepEqual(snapshot.execution, prior.execution);
  assert.equal(snapshot.current_source_binding, false);
  assert.ok(snapshot.reason);
  row.candidate_sha256 = prior.candidate_sha256;
  assert.deepEqual(current, previous);
  return currentBytes;
}

function currentSelectModalInventory({physical, git, dialogBytes}) {
  const commit = selectModalInventoryCommit;
  const {before: priorSpec, ref: {path: specPath}} = currentSelectModalTestSource({physical, git});
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(),
    commit + ' ' + selectModalInventoryParent);
  assert.ok(git(['show', selectModalInventoryParent + ':' + path]).equals(dialogBytes));
  const currentBytes = git(['show', commit + ':' + path]);
  match(currentBytes, selectModalInventory);

  const previous = JSON.parse(dialogBytes);
  const current = JSON.parse(currentBytes);
  const prior = previous.rows.find(row => row.candidate === specPath);
  const row = current.rows.find(row => row.candidate === specPath);
  assert.equal(prior.candidate_sha256, hash(priorSpec));
  assert.equal(row.candidate_sha256, selectModalSpec.sha256);
  assert.equal(row.execution.bound_to_current_head, false);
  assert.equal(row.execution.receipt, null);
  const saved = row.prior_candidate_snapshots.pop();
  assert.equal(saved.candidate_sha256, prior.candidate_sha256);
  assert.equal(saved.adaptation, prior.adaptation);
  assert.deepEqual(saved.execution, prior.execution);
  assert.equal(saved.current_source_binding, false);
  assert.ok(saved.reason);
  row.candidate_sha256 = prior.candidate_sha256;
  assert.deepEqual(current, previous);
  return currentBytes;
}

function currentLazyMenuInventory({physical, git, selectBytes}) {
  const currentBytes = currentLazyMenuSource({physical, git}, selectBytes, lazyMenuInventory);
  const priorSpec = git(['show', lazyMenuTimingParent + ':' + lazyMenuSpec.path]);
  currentLazyMenuSource({physical, git}, priorSpec, lazyMenuSpec);
  assert.deepEqual(git(['log', '--format=%H', lazyMenuTimingParent + '..HEAD', '--', lazyMenuSpec.path])
    .toString().trim().split('\n'), [...lifecycleSpecs[1].commits, lazyMenuTimingCommit]);
  const previous = JSON.parse(selectBytes), current = JSON.parse(currentBytes);
  const prior = previous.rows.find(row => row.candidate === lazyMenuSpec.path);
  const row = current.rows.find(row => row.candidate === lazyMenuSpec.path);
  assert.equal(prior.candidate_sha256, hash(priorSpec));
  assert.equal(row.candidate_sha256, lazyMenuSpec.sha256);
  assert.equal(row.execution.bound_to_current_head, false);
  assert.equal(row.execution.receipt, null);
  const saved = row.prior_candidate_snapshots.pop();
  assert.equal(saved.candidate_sha256, prior.candidate_sha256);
  assert.equal(saved.adaptation, prior.adaptation);
  assert.deepEqual(saved.execution, prior.execution);
  assert.equal(saved.current_source_binding, false);
  assert.ok(saved.reason);
  row.candidate_sha256 = prior.candidate_sha256;
  assert.deepEqual(current, previous);
  return currentBytes;
}

export function currentSelectModalTestSource({physical, git}) {
  const specPath = selectModalSpec.path;
  const originalCommit = sourceCommits.get(specPath);
  assert.deepEqual(git(['log', '--format=%H', originalCommit + '..HEAD', '--', specPath])
    .toString().trim().split('\n'), selectModalSpecCommits);
  const before = git(['show', originalCommit + ':' + specPath]);
  const current = git(['show', selectModalInventoryParent + ':' + specPath]);
  match(current, selectModalSpec);
  assert.ok(physical(specPath).equals(current));
  return {before, current, ref: {...selectModalSpec}};
}

export function currentOptionMotionTestSource({physical, git}) {
  const commit = pseudoCheckboxInventoryCommit, parent = pseudoCheckboxInventoryParent;
  const beforeSpec = git(['show', parent + ':' + optionSpec.path]);
  const afterSpec = git(['show', commit + ':' + optionSpec.path]);
  match(afterSpec, optionSpec);
  assert.ok(physical(optionSpec.path).equals(afterSpec));
  assert.equal(git(['log', '--format=%H', parent + '..HEAD', '--', optionSpec.path]).toString().trim(), commit);
  return {beforeSpec, afterSpec, ref: {...optionSpec}};
}

function currentPseudoCheckboxInventory({physical, git}, predecessorBytes) {
  const commit = pseudoCheckboxInventoryCommit, parent = pseudoCheckboxInventoryParent;
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  assert.ok(git(['show', parent + ':' + path]).equals(predecessorBytes));
  const inventoryBytes = git(['show', commit + ':' + path]);
  match(inventoryBytes, pseudoCheckboxInventory);

  const {beforeSpec} = currentOptionMotionTestSource({physical, git});

  const predecessor = JSON.parse(predecessorBytes), current = JSON.parse(inventoryBytes);
  const index = predecessor.rows.findIndex(row => row.candidate === optionSpec.path);
  assert.ok(index >= 0);
  const oldRow = predecessor.rows[index], row = current.rows[index];
  assert.equal(oldRow.candidate_sha256, hash(beforeSpec));
  assert.equal(row.candidate_sha256, optionSpec.sha256);
  const saved = row.prior_candidate_snapshots.pop();
  assert.equal(saved.candidate_sha256, oldRow.candidate_sha256);
  assert.equal(saved.adaptation, oldRow.adaptation);
  assert.deepEqual(saved.execution, oldRow.execution);
  assert.equal(saved.current_source_binding, false);
  assert.ok(saved.reason);
  row.candidate_sha256 = oldRow.candidate_sha256;
  assert.deepEqual(current, predecessor);
  return inventoryBytes;
}

export function currentLifecycleTestSources({physical, git}) {
  return lifecycleSpecs.map(({base, commits, ref}) => {
    assert.deepEqual(git(['log', '--format=%H', '--reverse', base + '..HEAD', '--', ref.path])
      .toString().trim().split('\n'), commits);
    const beforeSpec = git(['show', base + ':' + ref.path]);
    const afterSpec = git(['show', commits.at(-1) + ':' + ref.path]);
    match(afterSpec, ref);
    assert.ok(physical(ref.path).equals(afterSpec));
    return {beforeSpec, afterSpec, ref: {...ref}};
  });
}

function currentLifecycleSpecInventory({physical, git}, predecessorBytes, specs) {
  const commit = lifecycleSpecInventoryCommit, parent = lifecycleSpecInventoryParent;
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  assert.ok(git(['show', parent + ':' + path]).equals(predecessorBytes));
  const inventoryBytes = git(['show', commit + ':' + path]);
  match(inventoryBytes, lifecycleSpecInventory);
  assert.ok(physical(path).equals(inventoryBytes));

  const predecessor = JSON.parse(predecessorBytes), current = JSON.parse(inventoryBytes);
  for (const {beforeSpec, afterSpec, ref} of specs) {
    assert.ok(git(['show', commit + ':' + ref.path]).equals(afterSpec));
    const oldRow = predecessor.rows.find(row => row.candidate === ref.path);
    const row = current.rows.find(row => row.candidate === ref.path);
    assert.equal(oldRow.candidate_sha256, hash(beforeSpec));
    assert.equal(row.candidate_sha256, ref.sha256);
    assert.equal(row.execution.bound_to_current_head, false);
    assert.equal(row.execution.receipt, null);
    const saved = row.prior_candidate_snapshots.pop();
    assert.equal(saved.candidate_sha256, oldRow.candidate_sha256);
    assert.equal(saved.adaptation, oldRow.adaptation);
    assert.deepEqual(saved.execution, oldRow.execution);
    assert.equal(saved.current_source_binding, false);
    assert.ok(saved.reason);
    row.candidate_sha256 = oldRow.candidate_sha256;
  }
  assert.deepEqual(current, predecessor);
  return inventoryBytes;
}
