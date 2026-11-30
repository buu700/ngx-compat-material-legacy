/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash, randomBytes} from 'node:crypto';
import {readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {verifyArchive} from './overlay-inherited-archive.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {readEvidenceMember, validatePackedConsumerRun} from './upstream-packed-run-evidence.mjs';
import {verifyOverlayStructure} from '../testing/overlay-inherited/structure-assertions.mjs';

const self = 'scripts/upstream-overlay-structure-evidence.mjs';
const selfBytes = readFileSync(new URL(import.meta.url));
const producer = 'scripts/overlay-structure-native-run.mjs';
const fixture = relative(
  fileURLToPath(new URL('../', import.meta.url)),
  fileURLToPath(new URL('../testing/overlay-inherited/structure-consumer.mjs', import.meta.url)),
);
const reviewPath = 'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v7.json';
const reviewDigest = '4d40368b9346a80e4a65c4d56052d78d657e8d29b7ad15a75eda6d9d52e878b6';
const graphDigest = 'f92452edc52b2f000780e96898d3e99d89a1181be685dadc894a204a9c9f7b38';
const pageDigest = '6b28e27b8d874503c16d143e9c21a212da5cf5a979551ffee2a17a9c918452cd';
const toolchain = 'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json';
const styleProfile = 'linux-x64-nix-node24.22.3-chromium151';
const kind = 'main-overlay-structural-native';
export const overlayStructureExecution = 'live-packed-native-overlay-structure';
export const overlayStructureShas = Object.freeze([
  '560878a231373dca51ecac07f913503ee3e860aa',
  '91a0cf9b02ba34d3775ba7ec73a88a1a1624cc7f',
  'e4a1f54d80f8cf2ea05cd7153b798eb5e6c2bd03',
  'bd522451c1827e56a3f11e1c544a9e4ad85b7253',
  '2297547355419ca04c4c090102ebff0f9d3db51d',
  'df5180434327dd7a0b468f9eab467600e2222cac',
  '93bdd110363e8f004fbf095f459374627837f19c',
  'a3b985fd85cb25c594871a2a579673a7b00c3128',
  '1fb58e94615143f9e6758f79d51c9a8dcb9d7726',
  'd5e734437b78f050e00e80d90c5bd71f35cda6af',
  '59812dffb9f50abb2fd4dc5248212ccd99dc9204',
  '8e1890ba3e09f36b79295ed80c577be70acc400c',
  'c63d7353b0cc4d328fabd358e1f2568fc7c34486',
  '02542de3b8798bd91a5eb5ae7b353df6849ba9d3',
  '8f60b62c9482c1e0044a0da57edf31bf29609e6c',
  '82cd076bfb3084e258f8e20af6cac570349822ce',
  '1dd643e20880a5116809416b5d3efa942ed11dc6',
  '136841e7a834147df2235d72ba701d61aa6d0233',
]);
const digests = [
  '7c0986b1f1eabfb339e4d5e3f8bd03cff53f16946be1eb31a529f54b1972e9c1',
  'd0a4c6831356724564f1a7d492e14b5d47d79740aeea82ea8ab6f5fbc4f3ee0f',
  '74f6ea0c5e2397cc7f5fa5855c82434557c105740e847db0860d476faee15899',
  '508e3a3f402b1c1b6d4d2f45e67758d42e6ae13ffb4e4c241f8884a813bd7ad6',
  '77865b653e186c549c455eea2fcecab7b07b90dda13955628046bba09f83b9ac',
  '09fd9143755bf3798ab0526350df28ed00cf57e23a94f90908a55d2cfc7719d8',
  '08144627623bc021c7e37d30ff2070cbf5e57a4a34178e2a6471f91ca1044468',
  'ba234f68f3668ad0865db3955ec317f43f46ab2a766a7b2826bb4606173740c9',
  'e17e7f56be15db1b8a17c3b6930e9b37f0444633467431c2ca6edaeaee078971',
  'd837c31bb37a9a0914d6d7c48adb6ef5cd6c9b31398888612f62fb5e24ed4c32',
  '2206cfae752a6109eb0d7b1e6a8e76be78ec5c5d6e4ef7143ee3c3dc126b2d6b',
  'cb203482d90a67f4b7cbcbafcdd5f415b3218e49b8192095eca996bebaf25275',
  'e91e016a3a9284e8a5285dc5f8cd2358f603e04cb6f4d8205e0736bd0a277044',
  'db4df66b9190108d98a140f5d7e5bb430e13cff24ebec7923398ff6f77fe5d10',
  '2426413de52db23ad8795c4df5164434c0e8954af1db927db729daf752418f3e',
  'c8275bb6ce9c1fa76d900a8cc0eb9254849cb0b1f1159279aa192f11943ed9b8',
  '99d8bba5069897ea6249364e256a0243dc491bfcac642a149b68a4ccc338e37b',
  'b758defe9d2470d74a6df8f5da36de4e7f9c67382befdf1241c52b23d3e90085',
];
const packedInputs = [
  'package/fesm2022/ngx-compat-material-legacy-legacy-core.mjs',
  'package/fesm2022/ngx-compat-material-legacy-legacy-form-field.mjs',
  'package/fesm2022/ngx-compat-material-legacy-legacy-select.mjs',
];
const hash = value => createHash('sha256').update(value).digest('hex');
const isDigest = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const cache = new Map();

export function overlayStructureRequirements(sha, line) {
  const index = overlayStructureShas.indexOf(sha);
  return line === 'main' && index >= 0 ? {sha, kind, patch: digests[index]} : null;
}

function sourceReview(root) {
  assert.ok(readEvidenceMember(root, self).equals(selfBytes));
  const raw = readEvidenceMember(root, reviewPath);
  assert.equal(hash(raw), reviewDigest, 'overlay structure review changed');
  const review = JSON.parse(raw);
  assert.equal(review.line, 'main');
  assert.deepEqual(review.reviews.map(row => row.sha), overlayStructureShas);
  for (const member of review.reviewed_sources) {
    const bytes = readEvidenceMember(root, member.path);
    assert.equal(bytes.length, member.bytes);
    assert.equal(hash(bytes), member.sha256, 'overlay structure review source changed ' + member.path);
  }
  return review;
}

function assertReview(entry, proof, line, review) {
  const subject = overlayStructureRequirements(entry.sha, line);
  assert.ok(subject);
  const expected = review.reviews.find(row => row.sha === entry.sha);
  assert.equal(entry.final_disposition, 'inherited');
  assert.equal(entry.evidence_report, reviewPath);
  assert.equal(entry.reason, expected.decision);
  assert.equal(entry.diff_sha256, subject.patch);
  assert.equal(hash(expected.diff), subject.patch);
  assert.deepEqual(entry.files, expected.upstream_files.map(file => file.path));
  assert.deepEqual(proof, expected.individual_proof);
}

function readLibrary(runDir, library) {
  const run = JSON.parse(readEvidenceMember(runDir, 'run.json'));
  const artifacts = run.artifacts.filter(item => item.id === 'library');
  assert.equal(artifacts.length, 1);
  const artifact = artifacts[0];
  assert.equal(artifact.sha256, library.sha256);
  assert.equal(artifact.bytes, library.bytes);
  const raw = readEvidenceMember(runDir, artifact.path);
  assert.equal(raw.length, library.bytes);
  assert.equal(hash(raw), library.sha256);
  return join(runDir, artifact.path);
}

function inspectObservation({root, runDir, prefix, archive, library, nonce, observation, review}) {
  assert.equal(observation.schema_version, 1);
  assert.equal(observation.kind, 'overlay-structure-live-native');
  assert.equal(observation.nonce, nonce);
  assert.equal(observation.artifact_sha256, library.sha256);
  assert.equal(observation.html_sha256, pageDigest);
  assert.match(observation.stage, /^overlay-structure-[a-zA-Z0-9]{6}$/);
  const peer = review.installed_peer;
  assert.equal(observation.peers[peer.package + '/' + peer.path], peer.sha256);
  const profile = selectInheritedNativeProfile(root);
  assert.equal(profile.id, styleProfile);
  assert.equal(observation.profile, profile.id);
  assert.equal(observation.browser, profile.browser_product);
  const approved = readEvidenceMember(root, toolchain);
  assert.equal(hash(approved), observation.toolchain_sha256);
  assert.deepEqual(captureToolchain(root), JSON.parse(approved).identity);

  const contracts = verifyOverlayStructure(observation.observations, nonce);
  assert.deepEqual(observation.contracts, contracts);
  const members = new Map();
  for (const row of observation.bundle_inputs) {
    assert.deepEqual(Object.keys(row), ['path', 'sha256']);
    assert.ok(isDigest(row.sha256) && !members.has(row.path), 'invalid overlay bundle input');
    members.set(row.path, row.sha256);
  }
  const installed = observation.bundle_inputs.filter(item => item.path.startsWith('node_modules/'));
  assert.equal(hash(JSON.stringify(installed)), graphDigest);
  for (const {path, sha256} of installed) {
    assert.equal(hash(readEvidenceMember(root, path)), sha256, 'overlay bundle peer changed ' + path);
    members.delete(path);
  }
  assert.deepEqual([...members.keys()].sort(), ['consumer.mjs', ...packedInputs].sort());
  const reviewedFixture = review.reviewed_sources.find(member => member.path === fixture);
  assert.equal(observation.fixture_sha256, reviewedFixture.sha256);
  assert.equal(members.get('consumer.mjs'), reviewedFixture.sha256);
  members.set('dist/app.js', observation.bundle_sha256);
  members.set('dist/index.html', observation.html_sha256);
  const stage = prefix + observation.stage;
  const validated = [...members].map(([path, sha256]) => {
    const location = stage + '/' + path;
    const bytes = readEvidenceMember(runDir, location);
    assert.equal(hash(bytes), sha256, 'overlay structure run file changed ' + path);
    return {path: location, sha256, bytes: bytes.length};
  });
  verifyArchive(profile.python, archive, join(runDir, stage));
  for (const item of validated) assert.equal(hash(readEvidenceMember(runDir, item.path)), item.sha256);
  for (const {path, sha256} of installed) assert.equal(hash(readEvidenceMember(root, path)), sha256);
  profile.check();
  sourceReview(root);
  return {contracts, validated_run_files: validated};
}

export function validateOverlayStructureInherited({root, entry, proof, request, line}) {
  try {
    const review = sourceReview(root);
    assertReview(entry, proof, line, review);
    if (request?.line !== 'main') throw new Error('waiting for the current main coordinator');
    const runtime = validatePackedConsumerRun({root, request});
    assert.ok(runtime.ok, 'packed run rejected: ' + runtime.detail);
    const library = runtime.library;
    const cacheKey = JSON.stringify([root, request.runDir, request.runId, request.invocation, library.sha256]);
    let live = cache.get(cacheKey);
    if (!live) {
      const archive = readLibrary(request.runDir, library);
      const nonce = randomBytes(16).toString('hex');
      const child = spawnSync(process.execPath, [
        join(root, producer), archive, library.sha256, request.outputDir, nonce,
      ], {cwd: root, encoding: 'utf8', timeout: 180000, maxBuffer: 4 * 1024 * 1024});
      assert.ok(child.status === 0 && !child.error && !child.signal,
        'overlay structure producer failed: ' + String(child.error?.message ?? child.stderr).slice(-1500));
      const observation = JSON.parse(child.stdout);
      const prefix = 'evidence/upstream-audit-disposition/' + request.invocation + '/';
      const {contracts} = inspectObservation({root, runDir: request.runDir, prefix, archive, library, nonce, observation, review});
      const output = 'overlay-structure-live-' + nonce + '.json';
      const bytes = Buffer.from(JSON.stringify({
        ...observation, run_id: request.runId, invocation_id: request.invocation, binding: request.binding,
      }) + '\n');
      writeFileSync(join(request.outputDir, output), bytes, {flag: 'wx'});
      live = {output, path: prefix + output, sha256: hash(bytes), bytes: bytes.length, nonce, contracts,
        run_id: request.runId, invocation_id: request.invocation, library};
      cache.set(cacheKey, live);
    }
    assert.equal(hash(readEvidenceMember(request.runDir, live.path)), live.sha256);
    assert.ok(live.contracts.some(row => row.sha === entry.sha && row.baseline && !row.faultAccepted));
    return {ok: true, execution: overlayStructureExecution, ...live};
  } catch (error) {
    return {ok: false, detail: error.message};
  }
}

export function overlayStructureOutputs(rows, runId, invocation) {
  const selected = rows.filter(row => row.execution === overlayStructureExecution && row.ok);
  const outputs = new Map();
  for (const row of selected) {
    assert.equal(row.run_id, runId);
    assert.equal(row.invocation_id, invocation);
    assert.match(row.nonce, /^[a-f0-9]{32}$/);
    assert.equal(row.path, 'evidence/upstream-audit-disposition/' + invocation + '/overlay-structure-live-' + row.nonce + '.json');
    const record = {path: row.path, sha256: row.sha256, bytes: row.bytes};
    if (outputs.has(row.path)) assert.deepEqual(outputs.get(row.path), record);
    outputs.set(row.path, record);
  }
  return [...outputs.values()];
}

export function revalidateOverlayStructure({root, runDir, record, binding, runId, invocation, library}) {
  const prefix = 'evidence/upstream-audit-disposition/' + invocation + '/';
  assert.equal(binding.source_line, 'main');
  assert.equal(binding.run_id, runId);
  assert.ok(record.path.startsWith(prefix));
  assert.match(record.path.slice(prefix.length), /^overlay-structure-live-[a-f0-9]{32}\.json$/);
  const raw = readEvidenceMember(runDir, record.path);
  assert.equal(raw.length, record.bytes);
  assert.equal(hash(raw), record.sha256);
  const observation = JSON.parse(raw);
  assert.equal(observation.invocation_id, invocation);
  assert.equal(observation.run_id, runId);
  assert.deepEqual(observation.binding, binding);
  assert.equal(record.path, prefix + 'overlay-structure-live-' + observation.nonce + '.json');
  const review = sourceReview(root);
  const archive = readLibrary(runDir, library);
  const result = inspectObservation({
    root, runDir, prefix, archive, library, nonce: observation.nonce, observation, review,
  });
  readLibrary(runDir, library);
  assert.equal(hash(readEvidenceMember(runDir, record.path)), record.sha256);
  return {ok: true, record, ...result};
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(revalidateOverlayStructure(JSON.parse(readFileSync(0, 'utf8')))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
