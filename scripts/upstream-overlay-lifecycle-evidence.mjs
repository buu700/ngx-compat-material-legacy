/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash, randomBytes} from 'node:crypto';
import {existsSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {verifyArchive} from './overlay-inherited-archive.mjs';
import {readEvidenceMember, validatePackedConsumerRun} from './upstream-packed-run-evidence.mjs';
import {overlayLifecycleContracts, verifyOverlayLifecycle} from '../testing/overlay-inherited/lifecycle-assertions.mjs';

const selfPath = 'scripts/upstream-overlay-lifecycle-evidence.mjs';
const selfBytes = readFileSync(new URL(import.meta.url));
const producer = 'scripts/overlay-lifecycle-native-run.mjs';
const fixture = 'testing/overlay-inherited/lifecycle-consumer.mjs';
const reviewPath = 'compatibility/f10/disposition-ledger/evidence/main-overlay-lifecycle-current-v2.json';
const reviewDigest = '5d7d6bbc271d3f993dd9d3d917d475cd38e523893d75202999b56126081a2b83';
const graphDigest = 'f92452edc52b2f000780e96898d3e99d89a1181be685dadc894a204a9c9f7b38';
const pageDigest = '90616d3cbef67ea9200e124ac3355fa0c0f166f0d8cc9f2fa646889de7c3dfe5';
const kind = 'main-overlay-lifecycle-native';
const profileId = 'linux-x64-nix-node24.22.3-chromium151';
const subjectCases = new Map([
  ['643484111146cdbc5dec10605e944d189300281e', 'backdrop-lifetime'],
  ['f9973ee231166e02bb176f5c6172f1d4a1e0bfef', 'pane-lifetime'],
  ['3a62ab11fe6e97931ec4d758b03cb660ffdd4fc5', 'render-cleanup'],
  ['33b6fc1c850ea892278309999ea1d2b4c62ba7a0', 'outside-pointer-origin'],
  ['b513b50bb44fc17d28e9d022f9eba609d5e4b509', 'position-output-zone'],
  ['5a6b94db577ba2580c18d43e6a3a8cf2a894a3a1', 'imperative-attachment'],
  ['af71c3114a48d83d336df12f7750ed07cae0c3a6', 'overlay-identity'],
  ['67a5031db78e1e6e6e683b864a49e47c38ab81bd', 'popover-without-body'],
  ['7ec1e48ccc40b4075d607f8b0e54fc31a27bd601', 'deferred-positioning'],
  ['108cce33bfb331fcdce18527480b3a89f5f81a28', 'effect-attachment-empty-detach'],
  ['1ffe70646eb585e3f0ce0b69919db25b9f2e85eb', 'per-overlay-animations'],
]);
const packedInputs = [
  'package/fesm2022/ngx-compat-material-legacy-legacy-core.mjs',
  'package/fesm2022/ngx-compat-material-legacy-legacy-form-field.mjs',
  'package/fesm2022/ngx-compat-material-legacy-legacy-select.mjs',
];
const stageFiles = ['consumer.mjs', 'dist/index.html', 'dist/app.js', 'bundle-inputs.json'];
const hash = value => createHash('sha256').update(value).digest('hex');
const digestPattern = /^[a-f0-9]{64}$/;
const noncePattern = /^[a-f0-9]{32}$/;
const cache = new Map();

export const overlayLifecycleExecution = 'live-packed-native-overlay-lifecycle';
export const overlayLifecycleShas = Object.freeze([...subjectCases.keys()]);

export function overlayLifecycleRequirements(sha, line) {
  const id = subjectCases.get(sha);
  return line === 'main' && id ? {sha, kind, id} : null;
}

function checkedMember(root, record) {
  const bytes = readEvidenceMember(root, record.path);
  assert.equal(bytes.length, record.bytes, 'changed byte count for ' + record.path);
  assert.equal(hash(bytes), record.sha256, 'changed bytes for ' + record.path);
  return bytes;
}

function sourceReview(root) {
  assert.ok(readEvidenceMember(root, selfPath).equals(selfBytes));
  const bytes = readEvidenceMember(root, reviewPath);
  assert.equal(hash(bytes), reviewDigest);
  const review = JSON.parse(bytes);
  assert.equal(review.schema_version, 1);
  assert.equal(review.line, 'main');
  assert.equal(review.role, 'main current per-SHA Overlay lifecycle review');
  assert.equal(review.release_admission, false);
  assert.deepEqual(review.reviews.map(row => [row.sha, row.case]), [...subjectCases]);
  for (const record of review.reviewed_sources) checkedMember(root, record);
  const peer = realpathSync(join(root, 'node_modules/@angular/cdk'));
  assert.equal(JSON.parse(readEvidenceMember(peer, 'package.json')).version, review.installed_peer.version);
  assert.equal(hash(readEvidenceMember(peer, review.installed_peer.path)), review.installed_peer.sha256);
  return review;
}

function assertReview(entry, proof, line, review) {
  assert.ok(overlayLifecycleRequirements(entry.sha, line));
  const expected = review.reviews.find(row => row.sha === entry.sha);
  assert.equal(entry.final_disposition, 'inherited');
  assert.equal(entry.evidence_report, reviewPath);
  assert.equal(entry.reason, expected.decision);
  assert.equal(entry.diff_sha256, expected.diff_sha256);
  assert.equal(hash(expected.diff), expected.diff_sha256);
  assert.deepEqual(entry.files, expected.upstream_files);
  assert.deepEqual(proof, expected.individual_proof);
}

function libraryPath(runDir, library) {
  const run = JSON.parse(readEvidenceMember(runDir, 'run.json'));
  const entries = run.artifacts.filter(item => item.id === 'library');
  assert.equal(entries.length, 1);
  const [artifact] = entries;
  assert.equal(artifact.sha256, library.sha256);
  assert.equal(artifact.bytes, library.bytes);
  checkedMember(runDir, artifact);
  return join(runDir, artifact.path);
}

function evidencePrefix(invocation) {
  assert.match(invocation, /^[a-zA-Z0-9_-]{16,128}$/);
  return 'evidence/upstream-audit-disposition/' + invocation + '/';
}

function inspectObservation({root, runDir, prefix, archive, library, nonce, observation, review}) {
  assert.equal(observation.schema_version, 1);
  assert.equal(observation.kind, 'overlay-lifecycle-live-native');
  assert.match(nonce, noncePattern);
  assert.equal(observation.nonce, nonce);
  assert.equal(observation.artifact_sha256, library.sha256);
  assert.ok(Number.isSafeInteger(observation.artifact_members) && observation.artifact_members > 0);
  assert.match(observation.stage, /^overlay-lifecycle-[a-zA-Z0-9]{6}$/);
  const profile = selectInheritedNativeProfile(root);
  assert.equal(profile.id, profileId);
  assert.equal(observation.profile, profile.id);
  assert.equal(observation.browser, profile.browser_product);
  profile.check();

  const results = verifyOverlayLifecycle(observation.observations);
  assert.deepEqual(results.map(row => row.id), overlayLifecycleContracts);
  assert.deepEqual(results, observation.contracts);
  for (const [index, row] of observation.observations.entries()) {
    assert.equal(row.id, nonce + '-' + index);
  }
  const stage = prefix + observation.stage + '/';
  assert.deepEqual(observation.staged_files.map(record => record.path), stageFiles);
  const validated = observation.staged_files.map(record => ({...record, path: stage + record.path}));
  const staged = new Map(observation.staged_files.map((record, index) => [
    record.path, checkedMember(runDir, validated[index]),
  ]));
  const reviewedFixture = review.reviewed_sources.find(record => record.path === fixture);
  assert.equal(hash(staged.get('consumer.mjs')), reviewedFixture.sha256);
  assert.equal(hash(staged.get('dist/index.html')), pageDigest);
  const graph = JSON.parse(staged.get('bundle-inputs.json'));
  const peerInputs = graph.filter(row => row.path.startsWith('node_modules/'));
  assert.equal(hash(JSON.stringify(peerInputs)), graphDigest);
  const stagedInputs = graph.filter(row => !row.path.startsWith('node_modules/'));
  assert.deepEqual(stagedInputs.map(row => row.path), ['consumer.mjs', ...packedInputs]);
  assert.equal(new Set(graph.map(row => row.path)).size, graph.length);
  for (const {path, sha256} of graph) {
    assert.match(sha256, digestPattern);
    const raw = path.startsWith('node_modules/')
      ? readEvidenceMember(root, path)
      : readEvidenceMember(runDir, stage + path);
    assert.equal(hash(raw), sha256, 'changed overlay bundle input ' + path);
    if (path.startsWith('package/')) validated.push({path: stage + path, sha256, bytes: raw.length});
  }

  verifyArchive(profile.python, archive, join(runDir, stage));
  for (const record of validated) checkedMember(runDir, record);
  for (const row of peerInputs) assert.equal(hash(readEvidenceMember(root, row.path)), row.sha256);
  profile.check();
  sourceReview(root);

  const passed = new Set(results.filter(result => result.passed).map(result => result.id));
  const contracts = [...subjectCases].map(([sha, id]) => ({sha, id, passed: passed.has(id)}));
  return {contracts, validated_run_files: validated};
}

export function validateOverlayLifecycleInherited({root, entry, proof, request, line}) {
  try {
    const review = sourceReview(root);
    assertReview(entry, proof, line, review);
    if (request?.line !== 'main') throw new Error('waiting for the current main coordinator');
    const runtime = validatePackedConsumerRun({root, request});
    assert.ok(runtime.ok, 'packed run rejected: ' + runtime.detail);
    const {library} = runtime;
    const prefix = evidencePrefix(request.invocation);
    assert.equal(resolve(request.outputDir), resolve(request.runDir, prefix));
    const key = JSON.stringify([root, request.runDir, request.runId, request.invocation, library.sha256]);
    let live = cache.get(key);
    if (!live) {
      const archive = libraryPath(request.runDir, library);
      const nonce = randomBytes(16).toString('hex');
      const child = spawnSync(process.execPath, [join(root, producer), archive, library.sha256, request.outputDir, nonce],
        {cwd: root, encoding: 'utf8', timeout: 180000, maxBuffer: 4 * 1024 * 1024});
      assert.ok(child.status === 0 && !child.error && !child.signal,
        'overlay lifecycle producer failed: ' + String(child.error?.message ?? child.stderr).slice(-1500));
      const observation = JSON.parse(child.stdout);
      const {contracts} = inspectObservation({root, runDir: request.runDir, prefix, archive, library, nonce, observation, review});
      const output = 'overlay-lifecycle-live-' + nonce + '.json';
      const bytes = Buffer.from(JSON.stringify({
        ...observation, run_id: request.runId, invocation_id: request.invocation, binding: request.binding,
      }) + '\n');
      writeFileSync(join(request.outputDir, output), bytes, {flag: 'wx'});
      live = {output, path: prefix + output, sha256: hash(bytes), bytes: bytes.length, nonce, contracts,
        run_id: request.runId, invocation_id: request.invocation, library};
      cache.set(key, live);
    }
    checkedMember(request.runDir, live);
    assert.ok(live.contracts.some(row => row.sha === entry.sha && row.passed));
    return {ok: true, execution: overlayLifecycleExecution, ...live};
  } catch (error) {
    return {ok: false, detail: error.message};
  }
}

export function overlayLifecycleOutputs(rows, runId, invocation) {
  const prefix = evidencePrefix(invocation);
  const outputs = new Map();
  for (const row of rows.filter(row => row.execution === overlayLifecycleExecution && row.ok)) {
    assert.equal(row.run_id, runId);
    assert.equal(row.invocation_id, invocation);
    assert.match(row.nonce, noncePattern);
    assert.equal(row.path, prefix + 'overlay-lifecycle-live-' + row.nonce + '.json');
    const record = {path: row.path, sha256: row.sha256, bytes: row.bytes};
    if (outputs.has(row.path)) assert.deepEqual(outputs.get(row.path), record);
    outputs.set(row.path, record);
  }
  return [...outputs.values()];
}

export function revalidateOverlayLifecycle({root, runDir, record, binding, runId, invocation, library}) {
  const prefix = evidencePrefix(invocation);
  assert.equal(binding.source_line, 'main');
  assert.equal(binding.run_id, runId);
  assert.ok(record.path.startsWith(prefix));
  assert.match(record.path.slice(prefix.length), /^overlay-lifecycle-live-[a-f0-9]{32}\.json$/);
  const observation = JSON.parse(checkedMember(runDir, record));
  assert.equal(observation.invocation_id, invocation);
  assert.equal(observation.run_id, runId);
  assert.deepEqual(observation.binding, binding);
  assert.equal(record.path, prefix + 'overlay-lifecycle-live-' + observation.nonce + '.json');
  const review = sourceReview(root);
  const archive = libraryPath(runDir, library);
  const result = inspectObservation({
    root, runDir, prefix, archive, library, nonce: observation.nonce, observation, review,
  });
  libraryPath(runDir, library);
  checkedMember(runDir, record);
  return {ok: true, record, ...result};
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(revalidateOverlayLifecycle(JSON.parse(readFileSync(0, 'utf8')))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
