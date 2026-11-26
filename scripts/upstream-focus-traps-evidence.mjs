/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash, randomBytes} from 'node:crypto';
import {existsSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {verifyArchive} from './overlay-inherited-archive.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {readEvidenceMember, validatePackedConsumerRun} from './upstream-packed-run-evidence.mjs';
import {verifyFocusTrapReadiness, verifyFocusTrapControls} from '../testing/focus-traps/assertions.mjs';

const self = 'scripts/upstream-focus-traps-evidence.mjs';
const loadedSource = readFileSync(new URL(import.meta.url));
const producer = 'scripts/focus-traps-native-run.mjs';
const fixture = relative(
  fileURLToPath(new URL('../', import.meta.url)),
  fileURLToPath(new URL('../testing/focus-traps/consumer.mjs', import.meta.url)),
);
const sourceReview = 'compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v3.json';
const reviewDigest = '4ab326a8ebe9528a8f9486eff240e80663b01f58cc36a0a556b4c96965718a1b';
const graphDigest = 'c791c87f2b1c3fed838fc97e6a75c58d59ef084fe56d92ec28062eff0f220f47';
const pageDigest = '6b28e27b8d874503c16d143e9c21a212da5cf5a979551ffee2a17a9c918452cd';
const toolchain = 'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json';
const profileId = 'linux-x64-nix-node24.22.3-chromium151';
const prefix = 'focus-traps-live-';
const execution = 'live-packed-native-focus-traps';
const proofKind = 'main-focus-traps-native';
const shaToContract = new Map([
  ['70d416fe3f04c0088419d64c8f4d7465f80be281', 'public-api-without-deprecation'],
  ['02c668cdb196bec0a1ce09e0ab817fd371a4fb8b', 'current-dialog-focus-ownership'],
  ['c40cb8003d6ad41178e5290e4c2bc86ab47e832d', 'current-focus-trap-and-dialog-scheduling'],
  ['e7312037f75dad5482b06868542ec2a715c116fc', 'material-dialog-focus-with-motion-disabled'],
  ['5f7680f76f0c6c5d81f4159fb1d103e8801f2b94', 'focus-trap-render-and-inert-lifecycle'],
  ['d2253b9768e3d6c6e4bf2a1890dc43d6a8fff3d5', 'directive-boolean-input-transforms'],
  ['f3e6276c969f33e527b616ef8bf7b0404685721d', 'empty-trap-root-fallback'],
]);
const packedInputs = ['legacy-core', 'legacy-dialog', 'legacy-radio'].map(
  name => 'package/fesm2022/ngx-compat-material-legacy-' + name + '.mjs',
);
const hash = value => createHash('sha256').update(value).digest('hex');
const cache = new Map();
const digestPattern = /^[a-f0-9]{64}$/;
const noncePattern = /^[a-f0-9]{32}$/;

export function focusTrapsRequirements(sha, line) {
  return line === 'main' ? shaToContract.get(sha) : undefined;
}

function readSourceReview(root) {
  assert.ok(readEvidenceMember(root, self).equals(loadedSource));
  const raw = readEvidenceMember(root, sourceReview);
  assert.equal(hash(raw), reviewDigest, 'Focus trap source review changed');
  const review = JSON.parse(raw);
  assert.equal(review.line, 'main');
  assert.deepEqual(review.reviews.map(row => row.sha), [...shaToContract.keys()]);
  for (const ref of review.reviewed_sources) {
    const bytes = readEvidenceMember(root, ref.path);
    assert.equal(bytes.length, ref.bytes);
    assert.equal(hash(bytes), ref.sha256, 'Focus trap source changed ' + ref.path);
  }
  return review;
}

function checkLedgerRow(entry, proof, line, review) {
  const contract = focusTrapsRequirements(entry.sha, line);
  const expected = review.reviews.find(row => row.sha === entry.sha);
  assert.ok(contract && expected);
  assert.equal(entry.final_disposition, 'inherited');
  assert.equal(entry.evidence_report, sourceReview);
  assert.equal(entry.reason, expected.decision);
  assert.equal(entry.diff_sha256, hash(expected.diff));
  assert.equal(entry.diff_sha256, expected.diff_sha256);
  assert.deepEqual(entry.files, expected.upstream_files.map(file => file.path));
  assert.deepEqual(proof, expected.individual_proof);
  assert.equal(proof.proof_kind, proofKind);
  assert.equal(proof.reachable_behavior.id, 'focus-traps-native/' + contract);
}

function readLibrary(runDir, library) {
  const run = JSON.parse(readEvidenceMember(runDir, 'run.json'));
  const artifacts = run.artifacts.filter(item => item.id === 'library');
  assert.equal(artifacts.length, 1);
  const [artifact] = artifacts;
  assert.equal(artifact.sha256, library.sha256);
  assert.equal(artifact.bytes, library.bytes);
  const raw = readEvidenceMember(runDir, artifact.path);
  assert.equal(raw.length, library.bytes);
  assert.equal(hash(raw), library.sha256);
  return join(runDir, artifact.path);
}

function inspect({root, runDir, directory, archive, library, nonce, observation, review}) {
  assert.equal(observation.schema_version, 1);
  assert.equal(observation.kind, 'focus-traps-live-native');
  assert.equal(observation.nonce, nonce);
  assert.equal(observation.artifact_sha256, library.sha256);
  assert.equal(observation.html_sha256, pageDigest);
  assert.match(observation.stage, /^focus-traps-[a-zA-Z0-9]{6}$/);
  assert.deepEqual(observation.types, review.asserted_types);
  const profile = selectInheritedNativeProfile(root);
  assert.equal(profile.id, profileId);
  assert.equal(observation.profile, profile.id);
  assert.equal(observation.browser, profile.browser_product);
  const tool = readEvidenceMember(root, toolchain);
  assert.equal(hash(tool), observation.toolchain_sha256);
  assert.deepEqual(captureToolchain(root), JSON.parse(tool).identity);

  const verified = verifyFocusTrapReadiness(observation.observations, nonce);
  const controls = verifyFocusTrapControls(observation.observations, nonce);
  assert.deepEqual(observation.contracts, verified);
  assert.deepEqual(observation.controls, controls);
  const contracts = [...shaToContract].map(([sha, contract]) => ({sha, contract, passed: true}));

  const members = new Map();
  for (const row of observation.bundle_inputs) {
    assert.deepEqual(Object.keys(row), ['path', 'sha256']);
    assert.ok(digestPattern.test(row.sha256) && !members.has(row.path), 'invalid Focus trap bundle input');
    members.set(row.path, row.sha256);
  }
  const installed = observation.bundle_inputs.filter(row => row.path.startsWith('node_modules/'));
  assert.equal(hash(JSON.stringify(installed)), graphDigest);
  for (const {individual_proof: {installed_member: member}} of review.reviews) {
    const suffix = '/' + member.package + '/' + member.path;
    assert.ok(installed.some(row => row.path.endsWith(suffix) && row.sha256 === member.sha256));
  }
  for (const ref of observation.types.files) {
    const raw = readEvidenceMember(root, ref.path);
    assert.equal(hash(raw), ref.sha256, 'Focus trap declaration changed ' + ref.path);
    assert.equal(raw.length, ref.bytes);
  }
  for (const {path, sha256} of installed) {
    assert.equal(hash(readEvidenceMember(root, path)), sha256, 'Focus trap bundle input changed ' + path);
    members.delete(path);
  }
  assert.deepEqual([...members.keys()].sort(), ['consumer.mjs', ...packedInputs].sort());
  const fixtureRef = review.reviewed_sources.find(row => row.path === fixture);
  assert.equal(observation.fixture_sha256, fixtureRef.sha256);
  assert.equal(members.get('consumer.mjs'), fixtureRef.sha256);
  members.set('dist/app.js', observation.bundle_sha256);
  members.set('dist/index.html', observation.html_sha256);

  const stage = directory + observation.stage;
  const validated_run_files = [...members].map(([path, sha256]) => {
    const location = stage + '/' + path;
    const bytes = readEvidenceMember(runDir, location);
    assert.equal(hash(bytes), sha256, 'Focus trap staged input changed ' + path);
    return {path: location, sha256, bytes: bytes.length};
  });
  verifyArchive(profile.python, archive, join(runDir, stage));
  for (const item of validated_run_files) assert.equal(hash(readEvidenceMember(runDir, item.path)), item.sha256);
  for (const {path, sha256} of installed) assert.equal(hash(readEvidenceMember(root, path)), sha256);
  for (const ref of observation.types.files) {
    assert.equal(hash(readEvidenceMember(root, ref.path)), ref.sha256);
  }
  profile.check();
  readSourceReview(root);
  return {contracts, validated_run_files};
}

const runDirectory = invocation => 'evidence/upstream-audit-disposition/' + invocation + '/';

export function validateFocusTrapsInherited({root, entry, proof, request, line}) {
  try {
    const review = readSourceReview(root);
    checkLedgerRow(entry, proof, line, review);
    assert.equal(request?.line, 'main', 'waiting for the current main coordinator');
    const packed = validatePackedConsumerRun({root, request});
    assert.ok(packed.ok, 'packed run rejected: ' + packed.detail);
    const library = packed.library;
    const cacheKey = JSON.stringify([root, request.runDir, request.runId, request.invocation, library.sha256]);
    let live = cache.get(cacheKey);
    if (!live) {
      const archive = readLibrary(request.runDir, library);
      const nonce = randomBytes(16).toString('hex');
      const child = spawnSync(process.execPath, [
        join(root, producer), archive, library.sha256, request.outputDir, nonce,
      ], {cwd: root, encoding: 'utf8', timeout: 180000, maxBuffer: 4 * 1024 * 1024});
      assert.ok(child.status === 0 && !child.error && !child.signal,
        'Focus trap producer failed: ' + String(child.error?.message ?? child.stderr).slice(-1500));
      const observation = JSON.parse(child.stdout);
      const directory = runDirectory(request.invocation);
      const {contracts} = inspect({root, runDir: request.runDir, directory, archive, library, nonce, observation, review});
      const output = prefix + nonce + '.json';
      const bytes = Buffer.from(JSON.stringify({
        ...observation, run_id: request.runId, invocation_id: request.invocation, binding: request.binding,
      }) + '\n');
      writeFileSync(join(request.outputDir, output), bytes, {flag: 'wx'});
      live = {output, path: directory + output, sha256: hash(bytes), bytes: bytes.length, nonce, contracts,
        run_id: request.runId, invocation_id: request.invocation, library};
      cache.set(cacheKey, live);
    }
    assert.equal(hash(readEvidenceMember(request.runDir, live.path)), live.sha256);
    assert.ok(live.contracts.some(row => row.sha === entry.sha && row.passed));
    return {ok: true, execution, ...live};
  } catch (error) {
    return {ok: false, detail: error.message};
  }
}

export function focusTrapsOutputs(rows, runId, invocation) {
  const outputs = new Map();
  for (const row of rows.filter(row => row.execution === execution && row.ok)) {
    assert.equal(row.run_id, runId);
    assert.equal(row.invocation_id, invocation);
    assert.match(row.nonce, noncePattern);
    assert.equal(row.path, runDirectory(invocation) + prefix + row.nonce + '.json');
    const record = {path: row.path, sha256: row.sha256, bytes: row.bytes};
    if (outputs.has(row.path)) assert.deepEqual(outputs.get(row.path), record);
    outputs.set(row.path, record);
  }
  return [...outputs.values()];
}

export function revalidateFocusTraps({root, runDir, record, binding, runId, invocation, library}) {
  const directory = runDirectory(invocation);
  assert.equal(binding.source_line, 'main');
  assert.equal(binding.run_id, runId);
  assert.ok(record.path.startsWith(directory));
  const raw = readEvidenceMember(runDir, record.path);
  assert.equal(raw.length, record.bytes);
  assert.equal(hash(raw), record.sha256);
  const observation = JSON.parse(raw);
  assert.equal(observation.invocation_id, invocation);
  assert.equal(observation.run_id, runId);
  assert.deepEqual(observation.binding, binding);
  assert.match(observation.nonce, noncePattern);
  assert.equal(record.path, directory + prefix + observation.nonce + '.json');
  const review = readSourceReview(root);
  const archive = readLibrary(runDir, library);
  const result = inspect({
    root, runDir, directory, archive, library, nonce: observation.nonce, observation, review,
  });
  readLibrary(runDir, library);
  assert.equal(hash(readEvidenceMember(runDir, record.path)), record.sha256);
  return {ok: true, record, ...result};
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(revalidateFocusTraps(JSON.parse(readFileSync(0, 'utf8')))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
