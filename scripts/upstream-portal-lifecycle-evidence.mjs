/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import {createHash, randomBytes} from 'node:crypto';
import {existsSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {verifyArchive} from './overlay-inherited-archive.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {readEvidenceMember, validatePackedConsumerRun} from './upstream-packed-run-evidence.mjs';
import {verifyPortalLifecycle} from '../testing/portal-inherited/lifecycle-assertions.mjs';

const self = 'scripts/upstream-portal-lifecycle-evidence.mjs';
const loadedSource = readFileSync(new URL(import.meta.url));
const producer = 'scripts/portal-lifecycle-native-run.mjs';
const fixture = relative(
  fileURLToPath(new URL('../', import.meta.url)),
  fileURLToPath(new URL('../testing/portal-inherited/lifecycle-consumer.mjs', import.meta.url)),
);
const sourceReview = 'compatibility/f10/disposition-ledger/evidence/main-portal-lifecycle-current-v1.json';
const reviewDigest = 'e54cf6f0af8ae5ef18dc59c9d0cf9569c1adc3e4e979bcddd52fcdb330a1656d';
const graphDigest = 'df1db6cf106e022b8cb5f65816d0e02e05f08dd127e5c50c45427b5b5716b773';
const pageDigest = '6b28e27b8d874503c16d143e9c21a212da5cf5a979551ffee2a17a9c918452cd';
const toolchain = 'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json';
const profileId = 'linux-x64-nix-node24.22.3-chromium151';
const prefix = 'portal-lifecycle-live-';
const execution = 'live-packed-native-portal-lifecycle';
const proofKind = 'main-portal-lifecycle-native';
const shaToContract = new Map([
  ['acc24ee97543f55acd0756414ae7b3f31006355f', 'standaloneTemplate'],
  ['873eb01e018018f19434a4187a6b2a871272d09a', 'createAndDetach'],
  ['d0d5de489750f396c63a92402623cf3b7abea523', 'environmentHierarchy'],
  ['83df4cb991ab6945de04fb046dac8089f935a843', 'cleanInitialState'],
  ['b09504802e3fa27793ff2ef86d7e62fe22b67c7c', 'componentBindings'],
  ['24115c02189ca0b1b3f09a909b8962d330f55f91', 'componentDirectives'],
]);
const packedInputs = ['legacy-button', 'legacy-core', 'legacy-dialog', 'legacy-snack-bar'].map(
  name => 'package/fesm2022/ngx-compat-material-legacy-' + name + '.mjs',
);
const hash = value => createHash('sha256').update(value).digest('hex');
const cache = new Map();
const digestPattern = /^[a-f0-9]{64}$/;
const noncePattern = /^[a-f0-9]{32}$/;
const dialogFocusChange = {
  path: 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts',
  parent: '92fcad17289cf49156ed0dcad7b90f973a83dc2b',
  commit: 'e66e6ea437df774b07051f6636155e41fdea8679',
  sha256: '9108cc71d86cbcf207886d99259dbc4ac8c7766d02305d19641da3f52a9f4bd8',
  bytes: 22147,
};

export function portalLifecycleRequirements(sha, line) {
  return line === 'main' ? shaToContract.get(sha) : undefined;
}

function readSourceReview(root) {
  assert.ok(readEvidenceMember(root, self).equals(loadedSource));
  const raw = readEvidenceMember(root, sourceReview);
  assert.equal(hash(raw), reviewDigest, 'Portal source review changed');
  const review = JSON.parse(raw);
  assert.equal(review.line, 'main');
  assert.deepEqual(review.reviews.map(row => row.sha), [...shaToContract.keys()]);
  for (const ref of review.reviewed_sources) {
    const bytes = readEvidenceMember(root, ref.path);
    let expected = ref;
    if (ref.path === dialogFocusChange.path) {
      // The Dialog change updates focus-trap creation. The native fixture
      // continues to exercise opening and closing the packed Dialog.
      const {parent, commit, path} = dialogFocusChange;
      const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {
        cwd: root,
        env: {PATH: process.env.PATH, LC_ALL: 'C', GIT_CONFIG_GLOBAL: '/dev/null',
          GIT_CONFIG_SYSTEM: '/dev/null', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0'},
      });
      assert.equal(git('rev-list', '--parents', '-n', '1', commit).toString().trim(), commit+' '+parent);
      git('merge-base', '--is-ancestor', commit, 'HEAD');
      assert.equal(git('log', '--format=%H', parent+'..HEAD', '--', path).toString().trim(), commit);
      const reviewed = git('show', parent+':'+path);
      assert.equal(reviewed.length, ref.bytes);
      assert.equal(hash(reviewed), ref.sha256);
      assert.ok(bytes.equals(git('show', commit+':'+path)));
      expected = dialogFocusChange;
    }
    assert.equal(bytes.length, expected.bytes);
    assert.equal(hash(bytes), expected.sha256, 'Portal source changed ' + ref.path);
  }
  return review;
}

function checkLedgerRow(entry, proof, line, review) {
  const contract = portalLifecycleRequirements(entry.sha, line);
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
  assert.equal(proof.reachable_behavior.id, 'portal-lifecycle-native/' + contract);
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
  assert.equal(observation.kind, 'portal-lifecycle-live-native');
  assert.equal(observation.nonce, nonce);
  assert.equal(observation.artifact_sha256, library.sha256);
  assert.equal(observation.html_sha256, pageDigest);
  assert.match(observation.stage, /^portal-lifecycle-[a-zA-Z0-9]{6}$/);
  assert.equal(observation.peer_sha256, review.installed_peer.sha256);
  const profile = selectInheritedNativeProfile(root);
  assert.equal(profile.id, profileId);
  assert.equal(observation.profile, profile.id);
  assert.equal(observation.browser, profile.browser_product);
  const tool = readEvidenceMember(root, toolchain);
  assert.equal(hash(tool), observation.toolchain_sha256);
  assert.deepEqual(captureToolchain(root), JSON.parse(tool).identity);

  const cases = verifyPortalLifecycle(observation.observations, nonce);
  assert.deepEqual(observation.contracts, cases);
  const baselines = cases.filter(row => row.fault === null);
  const contracts = [...shaToContract].map(([sha, contract]) => ({
    sha, contract, passed: baselines.every(row => row.contracts[contract] === true),
  }));
  assert.ok(baselines.every(row => row.contracts.packedDialog === true));
  assert.ok(contracts.every(row => row.passed));

  const members = new Map();
  for (const row of observation.bundle_inputs) {
    assert.deepEqual(Object.keys(row), ['path', 'sha256']);
    assert.ok(digestPattern.test(row.sha256) && !members.has(row.path), 'invalid Portal bundle input');
    members.set(row.path, row.sha256);
  }
  const installed = observation.bundle_inputs.filter(row => row.path.startsWith('node_modules/'));
  assert.equal(hash(JSON.stringify(installed)), graphDigest);
  for (const {path, sha256} of installed) {
    assert.equal(hash(readEvidenceMember(root, path)), sha256, 'Portal bundle input changed ' + path);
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
    assert.equal(hash(bytes), sha256, 'Portal staged input changed ' + path);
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

export function validatePortalLifecycleInherited({root, entry, proof, request, line}) {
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
        'Portal producer failed: ' + String(child.error?.message ?? child.stderr).slice(-1500));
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

export function portalLifecycleOutputs(rows, runId, invocation) {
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

export function revalidatePortalLifecycle({root, runDir, record, binding, runId, invocation, library}) {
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
    console.log(JSON.stringify(revalidatePortalLifecycle(JSON.parse(readFileSync(0, 'utf8')))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
