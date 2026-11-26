/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash, randomBytes} from 'node:crypto';
import {lstatSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {verifyArchive} from './overlay-inherited-archive.mjs';
import {readEvidenceMember, validatePackedConsumerRun} from './upstream-packed-run-evidence.mjs';
import {
  SORT_FOCUSED_DISABLE_SUBJECT,
  sortFocusedDisableReleaseException,
} from './sort-focused-disable-release-exception.mjs';

const reviewPath = 'compatibility/f10/disposition-ledger/evidence/main-sort-focused-disable-rc0-v1.json';
const reviewDigest = '6af9a42a14c128c38ae0072ba4ae1390ce3023fb00e1e2291257dbbb46e8c078';
const producer = 'scripts/sort-focused-disable-native-run.mjs';
const fixture = 'testing/sort-focused-disable/consumer.mjs';
const execution = 'live-packed-native-sort-focused-disable';
const originalPatch = 'd39a7f575fe4b7bd5a6d59278dc372751c32b047699b3e66becdce81088ead62';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const safeId = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,191}$/;
const stagedNames = ['style.css', 'index-zoneful.html', 'index-zoneless.html', 'probe-zoneful.js', 'probe-zoneless.js'];

export function sortFocusedDisableRequirements(sha, line) {
  return sha === SORT_FOCUSED_DISABLE_SUBJECT && line === 'main';
}

function checked(root, member) {
  const bytes = readEvidenceMember(root, member.path);
  assert.equal(bytes.length, member.bytes, 'wrong Sort member length: ' + member.path);
  assert.equal(hash(bytes), member.sha256, 'wrong Sort member digest: ' + member.path);
  return bytes;
}

function sourceReview(root) {
  const raw = readEvidenceMember(root, reviewPath);
  assert.equal(hash(raw), reviewDigest, 'Sort review changed');
  const review = JSON.parse(raw);
  assert.equal(review.line, 'main');
  assert.equal(review.sha, SORT_FOCUSED_DISABLE_SUBJECT);
  assert.equal(hash(review.diff), originalPatch);
  for (const member of review.reviewed_sources) checked(root, member);
  return review;
}

function libraryFile(runDir, library) {
  const run = JSON.parse(readEvidenceMember(runDir, 'run.json'));
  const matches = run.artifacts.filter(member => member.id === 'library');
  assert.equal(matches.length, 1, 'missing unique Sort library artifact');
  const artifact = matches[0];
  assert.deepEqual({sha256: artifact.sha256, bytes: artifact.bytes}, library);
  checked(runDir, artifact);
  return join(runDir, artifact.path);
}

function inspectObservation({root, runDir, prefix, library, binding, nonce, observed, archive}) {
  const profile = selectInheritedNativeProfile(root);
  assert.equal(observed.nonce, nonce);
  assert.equal(observed.artifactSha, library.sha256);
  assert.equal(observed.version, '22.1.7');
  assert.equal(observed.profile, profile.id);
  assert.equal(observed.browser, profile.browser_product);
  assert.equal(observed.fixtureSha256, hash(readEvidenceMember(root, fixture)));
  assert.match(observed.stage, /^sort-focused-disable-[A-Za-z0-9]{6}$/);
  assert.equal(observed.stagedInputs.length, stagedNames.length);
  const directory = observed.stagedInputs[0].path.split('/')[1];
  assert.match(directory, /^dist-[A-Za-z0-9]{6}$/);
  const expected = stagedNames.map(name => [observed.stage, directory, name].join('/'));
  assert.deepEqual(observed.stagedInputs.map(member => member.path), expected);
  assert.deepEqual(observed.stagedInputs[0].sha256, observed.cssSha256);
  assert.deepEqual(observed.stagedInputs[3].sha256, observed.bundles.zoneful);
  assert.deepEqual(observed.stagedInputs[4].sha256, observed.bundles.zoneless);
  assert.notEqual(observed.bundles.zoneful, observed.bundles.zoneless);
  const validatedFiles = observed.stagedInputs.map(member => ({...member, path: prefix + member.path}));
  for (const member of validatedFiles) checked(runDir, member);
  verifyArchive(profile.python, archive, join(runDir, prefix, observed.stage));
  profile.check();

  const exception = sortFocusedDisableReleaseException({
    root, binding, sha: SORT_FOCUSED_DISABLE_SUBJECT, archiveSha: library.sha256, observation: observed,
  });
  return {
    contracts: [{sha: SORT_FOCUSED_DISABLE_SUBJECT, passed: exception !== null, release_exception: exception}],
    validated_run_files: validatedFiles,
  };
}

export function validateSortFocusedDisable({root, entry, proof, request, line}) {
  try {
    assert.ok(sortFocusedDisableRequirements(entry.sha, line));
    const review = sourceReview(root);
    assert.equal(entry.evidence_report, reviewPath);
    assert.equal(entry.final_disposition, 'inherited');
    assert.equal(entry.diff_sha256, originalPatch);
    assert.equal(entry.reason, review.decision);
    assert.deepEqual(entry.files, ['src/material/sort/sort-header.ts']);
    assert.deepEqual(proof, review.individual_proof);
    assert.deepEqual(entry.release_exception, review.individual_proof.release_exception);
    const packed = validatePackedConsumerRun({root, request});
    assert.ok(packed.ok, packed.detail);
    const {binding, runId, invocation, runDir, outputDir} = request;
    assert.match(invocation, safeId);
    const prefix = 'evidence/upstream-audit-disposition/' + invocation + '/';
    const expected = resolve(runDir, prefix);
    assert.equal(resolve(outputDir), expected);
    assert.equal(realpathSync(expected), expected);
    assert.ok(lstatSync(expected).isDirectory());
    const archive = libraryFile(runDir, packed.library);
    const profile = selectInheritedNativeProfile(root);
    const nonce = randomBytes(16).toString('hex');
    const child = spawnSync(process.execPath, [join(root, producer), archive, packed.library.sha256, expected, nonce], {
      cwd: root,
      env: {PATH: process.env.PATH, HOME: process.env.HOME, CHROME_BIN: profile.browser, LANG: 'C.UTF-8'},
      timeout: 300000,
      encoding: 'utf8',
      maxBuffer: 4 * 1024 * 1024,
    });
    assert.equal(child.status, 0, 'Sort browser producer failed: ' + String(child.error?.message || child.stderr || child.signal).slice(-1000));
    const observed = JSON.parse(child.stdout);
    const {contracts} = inspectObservation({root, runDir, prefix, library: packed.library, binding, nonce, observed, archive});
    sourceReview(root);
    libraryFile(runDir, packed.library);
    const output = 'sort-focused-disable-live-' + nonce + '.json';
    const bytes = Buffer.from(JSON.stringify({run_id: runId, invocation_id: invocation, binding, nonce, observed}) + '\n');
    writeFileSync(join(expected, output), bytes, {flag: 'wx'});
    return {
      ok: contracts[0].passed, execution, nonce, output,
      sha256: hash(bytes), bytes: bytes.length, run_id: runId, invocation_id: invocation,
      library: packed.library, contracts,
      detail: contracts[0].passed
        ? 'The original Zone.js assertion failed. The scoped exception and both focus-transfer controls were verified.'
        : 'Sort observations differ from the approved exception.',
    };
  } catch (error) {
    return {ok: false, detail: error.message};
  }
}

export function sortFocusedDisableOutputRecords(rows, runId, invocation) {
  const selected = rows.filter(row => row.execution === execution);
  assert.ok(selected.length <= 1, 'duplicate Sort outputs');
  return selected.map(row => {
    assert.equal(row.run_id, runId);
    assert.equal(row.invocation_id, invocation);
    assert.match(row.nonce, /^[a-f0-9]{32}$/);
    assert.equal(row.output, 'sort-focused-disable-live-' + row.nonce + '.json');
    return {path: 'evidence/upstream-audit-disposition/' + invocation + '/' + row.output,
      sha256: row.sha256, bytes: row.bytes};
  });
}

export function revalidateSortFocusedDisable({root, runDir, record, binding, runId, invocation, library}) {
  assert.equal(binding.source_line, 'main');
  assert.equal(binding.run_id, runId);
  assert.match(invocation, safeId);
  const prefix = 'evidence/upstream-audit-disposition/' + invocation + '/';
  const body = JSON.parse(checked(runDir, record));
  assert.match(body.nonce, /^[a-f0-9]{32}$/);
  assert.equal(record.path, prefix + 'sort-focused-disable-live-' + body.nonce + '.json');
  assert.equal(body.run_id, runId);
  assert.equal(body.invocation_id, invocation);
  assert.deepEqual(body.binding, binding);
  sourceReview(root);
  const archive = libraryFile(runDir, library);
  const result = inspectObservation({root, runDir, prefix, library, binding, nonce: body.nonce, observed: body.observed, archive});
  sourceReview(root);
  libraryFile(runDir, library);
  checked(runDir, record);
  return {ok: true, record, ...result};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const request = JSON.parse(readFileSync(0, 'utf8'));
    console.log(JSON.stringify(revalidateSortFocusedDisable(request)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
