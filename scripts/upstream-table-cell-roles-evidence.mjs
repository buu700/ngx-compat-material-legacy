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
import {verifyTableCellRoles, verifyTableCellRoleControls} from '../testing/table-cell-roles/assertions.mjs';

const self = 'scripts/upstream-table-cell-roles-evidence.mjs';
const loadedSource = readFileSync(new URL(import.meta.url));
const producer = 'scripts/table-cell-roles-native-run.mjs';
const fixture = relative(
  fileURLToPath(new URL('../', import.meta.url)),
  fileURLToPath(new URL('../testing/table-cell-roles/consumer.mjs', import.meta.url)),
);
const sourceReview = 'compatibility/f10/disposition-ledger/evidence/main-table-cell-roles-current-v1.json';
const reviewDigest = 'b97e32e5fd3df4c0f56c957cd247bbb1b070e99aa7625ec80e75fb78a85267ad';
const graphDigest = '2cda78f158810523cca2137ceba1162aa88ac92a65e7e405b9113f3af1d9a33e';
const pageDigest = '6b28e27b8d874503c16d143e9c21a212da5cf5a979551ffee2a17a9c918452cd';
const toolchain = 'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json';
const profileId = 'linux-x64-nix-node24.22.3-chromium151';
const prefix = 'table-cell-roles-live-';
const execution = 'live-packed-native-table-cell-roles';
const proofKind = 'main-table-cell-roles-native';
const shaToContract = new Map([
  ['46eb9321cc522aaf55c9473ed5eed8af2548abb6', 'new-cell-role-lookup'],
  ['80fdf19c5a46ee82f869ab429ef2b42d2fd34d6f', 'explicit-cell-roles'],
]);
const packedInputs = ['legacy-core', 'legacy-table'].map(
  name => 'package/fesm2022/ngx-compat-material-legacy-' + name + '.mjs',
);
const hash = value => createHash('sha256').update(value).digest('hex');
const cache = new Map();
const digestPattern = /^[a-f0-9]{64}$/;
const noncePattern = /^[a-f0-9]{32}$/;

export function tableCellRolesRequirements(sha, line) {
  return line === 'main' ? shaToContract.get(sha) : undefined;
}

function readSourceReview(root) {
  assert.ok(readEvidenceMember(root, self).equals(loadedSource));
  const raw = readEvidenceMember(root, sourceReview);
  assert.equal(hash(raw), reviewDigest, 'Table cell role source review changed');
  const review = JSON.parse(raw);
  assert.equal(review.line, 'main');
  assert.deepEqual(review.reviews.map(row => row.sha), [...shaToContract.keys()]);
  for (const ref of review.reviewed_sources) {
    const bytes = readEvidenceMember(root, ref.path);
    assert.equal(bytes.length, ref.bytes);
    assert.equal(hash(bytes), ref.sha256, 'Table cell role source changed ' + ref.path);
  }
  return review;
}

function checkLedgerRow(entry, proof, line, review) {
  const contract = tableCellRolesRequirements(entry.sha, line);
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
  assert.equal(proof.reachable_behavior.id, 'table-cell-roles-native/' + contract);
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
  assert.equal(observation.kind, 'table-cell-roles-live-native');
  assert.equal(observation.nonce, nonce);
  assert.equal(observation.artifact_sha256, library.sha256);
  assert.equal(observation.html_sha256, pageDigest);
  assert.match(observation.stage, /^table-cell-roles-[a-zA-Z0-9]{6}$/);
  assert.equal(observation.peer_sha256, review.installed_peer.sha256);
  const profile = selectInheritedNativeProfile(root);
  assert.equal(profile.id, profileId);
  assert.equal(observation.profile, profile.id);
  assert.equal(observation.browser, profile.browser_product);
  const tool = readEvidenceMember(root, toolchain);
  assert.equal(hash(tool), observation.toolchain_sha256);
  assert.deepEqual(captureToolchain(root), JSON.parse(tool).identity);

  const verified = verifyTableCellRoles(observation.observations, nonce);
  const controls = verifyTableCellRoleControls(observation.observations, nonce);
  assert.deepEqual(observation.contracts, verified);
  assert.deepEqual(observation.controls, controls);
  const contracts = [...shaToContract].map(([sha, contract]) => ({sha, contract, passed: true}));

  const members = new Map();
  for (const row of observation.bundle_inputs) {
    assert.deepEqual(Object.keys(row), ['path', 'sha256']);
    assert.ok(digestPattern.test(row.sha256) && !members.has(row.path), 'invalid Table cell role bundle input');
    members.set(row.path, row.sha256);
  }
  const installed = observation.bundle_inputs.filter(row => row.path.startsWith('node_modules/'));
  assert.equal(hash(JSON.stringify(installed)), graphDigest);
  for (const {path, sha256} of installed) {
    assert.equal(hash(readEvidenceMember(root, path)), sha256, 'Table cell role bundle input changed ' + path);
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
    assert.equal(hash(bytes), sha256, 'Table cell role staged input changed ' + path);
    return {path: location, sha256, bytes: bytes.length};
  });
  verifyArchive(profile.python, archive, join(runDir, stage));
  for (const item of validated_run_files) assert.equal(hash(readEvidenceMember(runDir, item.path)), item.sha256);
  for (const {path, sha256} of installed) assert.equal(hash(readEvidenceMember(root, path)), sha256);
  profile.check();
  readSourceReview(root);
  return {contracts, validated_run_files};
}

const runDirectory = invocation => 'evidence/upstream-audit-disposition/' + invocation + '/';

export function validateTableCellRolesInherited({root, entry, proof, request, line}) {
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
        'Table cell role producer failed: ' + String(child.error?.message ?? child.stderr).slice(-1500));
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

export function tableCellRolesOutputs(rows, runId, invocation) {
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

export function revalidateTableCellRoles({root, runDir, record, binding, runId, invocation, library}) {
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
    console.log(JSON.stringify(revalidateTableCellRoles(JSON.parse(readFileSync(0, 'utf8')))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
