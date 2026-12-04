/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import {createHash, randomBytes} from 'node:crypto';
import {readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {verifyArchive} from './overlay-inherited-archive.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {retainedCurrentContextIdentity} from './retained-current-context-identity.mjs';
import {readEvidenceMember, validatePackedConsumerRun} from './upstream-packed-run-evidence.mjs';
import {
  COLLECTIONS_SUBJECTS, collectionsCases, collectionsFaultControls,
} from '../testing/peer-collections/contracts.mjs';

const self = 'scripts/upstream-peer-collections-evidence.mjs';
const loadedSource = readFileSync(new URL(import.meta.url));
const producer = 'scripts/peer-collections-native-run.mjs';
const consumer = 'testing/peer-collections/consumer.ts';
const reviewPath = 'compatibility/f10/disposition-ledger/evidence/main-peer-collections-current-v1.json';
const reviewDigest = 'eee07fcdf80106288e6d71923ec6e08154d02a7ac1b08547b28f73738b5fed3d';
const selectPath = 'projects/ngx-material-legacy/legacy-select/internal/select-base.ts';
const selectModalReview = {
  path: 'compatibility/rc/qualification/select-modal-ownership-source-roles-v1.json',
  sha256: 'efdfd9a4d5a52f11c9959702bfd8448a595f01e7a6053c4d623e11ec310f1eed',
  bytes: 3013,
};
const producerCleanup = {
  commit: '892fec580d9c3d17bc87d6adb89a3f6722f06353',
  path: producer,
  sha256: 'bb2aeecb15384b234b64bca5528006d142c608fb0fc2dbfec3a0e1554c6b2071',
  bytes: 10291,
};
const proofKind = 'main-peer-collections-native';
const execution = 'live-packed-native-peer-collections';
const outputPrefix = 'peer-collections-live-';
const subjects = Object.values(COLLECTIONS_SUBJECTS);
const modes = ['zoneful', 'zoneless'];
const digestPattern = /^[a-f0-9]{64}$/;
const noncePattern = /^[a-f0-9]{32}$/;
const hash = data => createHash('sha256').update(data).digest('hex');
const archiveFiles = ['legacy-chips', 'legacy-form-field', 'legacy-list', 'legacy-radio', 'legacy-select']
  .map(name => 'package/fesm2022/ngx-compat-material-legacy-' + name + '.mjs');
const outputs = new Map();

export function peerCollectionsRequirements(sha, line) {
  return line === 'main' && subjects.includes(sha);
}

function exact(root, {path, sha256, bytes}) {
  assert.match(sha256, digestPattern);
  const raw = readEvidenceMember(root, path);
  assert.equal(raw.length, bytes, path);
  assert.equal(hash(raw), sha256, path);
  return raw;
}

function assertSourceReview(root) {
  assert.ok(readEvidenceMember(root, self).equals(loadedSource), 'loaded collections checker changed');
  const raw = readEvidenceMember(root, reviewPath);
  assert.equal(hash(raw), reviewDigest, 'collections source review changed');
  const review = JSON.parse(raw);
  assert.equal(review.line, 'main');
  assert.equal(review.source_scope_only, true);
  assert.deepEqual(review.reviews.map(row => row.sha), subjects);
  const modal = JSON.parse(exact(root, selectModalReview));
  assert.equal(modal.line, 'main');
  assert.equal(modal.source_review_only, true);
  assert.equal(modal.release_admission_granted, false);
  assert.deepEqual(modal.source_before, review.reviewed_sources.find(member => member.path === selectPath));
  assert.equal(modal.source_after.path, selectPath);
  const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {
    cwd: root,
    env: {PATH: process.env.PATH, LANG: 'C', LC_ALL: 'C', GIT_NO_LAZY_FETCH: '1',
      GIT_NO_REPLACE_OBJECTS: '1', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
      GIT_TERMINAL_PROMPT: '0'},
  });
  const oldSelect = git('show', review.source_checkpoint + ':' + selectPath);
  assert.equal(oldSelect.length, modal.source_before.bytes);
  assert.equal(hash(oldSelect), modal.source_before.sha256);
  assert.deepEqual(git('show', modal.source_commit + '^:' + selectPath), oldSelect);
  assert.deepEqual(git('log', '--format=%H', review.source_checkpoint + '..HEAD', '--', selectPath)
    .toString().trim().split('\n'), [modal.source_commit]);
  assert.deepEqual(exact(root, modal.source_after), git('show', modal.source_commit + ':' + selectPath));
  for (const member of review.reviewed_sources) {
    if (member.path === selectPath) continue;
    if (member.path === producer) {
      const {commit} = producerCleanup;
      const previous = git('show', commit + '^:' + producer);
      assert.equal(previous.length, member.bytes);
      assert.equal(hash(previous), member.sha256);
      git('merge-base', '--is-ancestor', commit, 'HEAD');
      assert.deepEqual(exact(root, producerCleanup), git('show', commit + ':' + producer));
      continue;
    }
    if (member.path === 'pnpm-lock.yaml') {
      const current = readEvidenceMember(root, member.path);
      if (current.length === member.bytes && hash(current) === member.sha256) continue;
      const source = retainedCurrentContextIdentity({root});
      const selected = source.resolveReference(member);
      assert.equal(selected?.kind, 'current', member.path);
      assert.deepEqual(exact(root, selected.reference), current);
      continue;
    }
    exact(root, member);
  }
  return review;
}

function checkLedgerRow(entry, proof, line, review) {
  assert.ok(peerCollectionsRequirements(entry.sha, line));
  assert.equal(entry.final_disposition, 'inherited');
  assert.equal(entry.evidence_report, reviewPath);
  const expected = review.reviews.find(row => row.sha === entry.sha);
  assert.equal(entry.reason, expected.decision);
  assert.equal(entry.diff_sha256, hash(expected.diff));
  assert.equal(entry.diff_sha256, expected.diff_sha256);
  assert.deepEqual(entry.files, expected.upstream_files);
  assert.deepEqual(proof, expected.individual_proof);
  assert.equal(proof.proof_kind, proofKind);
}

function libraryArchive(runDir, library) {
  const manifest = JSON.parse(readEvidenceMember(runDir, 'run.json'));
  const records = manifest.artifacts.filter(item => item.id === 'library');
  assert.equal(records.length, 1);
  const [record] = records;
  assert.deepEqual({sha256: record.sha256, bytes: record.bytes}, library);
  exact(runDir, record);
  return join(runDir, record.path);
}

function runDirectory(invocation) {
  assert.match(invocation, /^[A-Za-z0-9][A-Za-z0-9_-]{0,191}$/);
  return 'evidence/upstream-audit-disposition/' + invocation + '/';
}

function observationRecord({root, runDir, directory, archive, library, nonce, observed, review}) {
  assert.equal(observed.schema_version, 1);
  assert.equal(observed.kind, 'peer-collections-live-native');
  assert.equal(observed.nonce, nonce);
  assert.equal(observed.artifact_sha256, library.sha256);
  assert.match(observed.stage, /^peer-collections-[a-zA-Z0-9]{6}$/);
  assert.deepEqual(observed.peer_members, review.installed_peer.members);
  const profile = selectInheritedNativeProfile(root);
  assert.equal(observed.profile, profile.id);
  const source = review.reviewed_sources.find(row => row.path === consumer);
  assert.equal(observed.consumer_sha256, source.sha256);
  const toolchain = review.reviewed_sources.find(ref => ref.path === observed.toolchain_path);
  assert.ok(toolchain && review.toolchain_profiles[profile.id] === toolchain.path);
  assert.equal(observed.toolchain_sha256, toolchain.sha256);
  assert.deepEqual(captureToolchain(root), JSON.parse(exact(root, toolchain)).identity);
  const modules = realpathSync(join(root, 'node_modules'));
  const cdk = realpathSync(join(modules, '@angular/cdk'));
  for (const [path, digest] of Object.entries(observed.peer_members)) {
    assert.equal(hash(readEvidenceMember(cdk, path)), digest, path);
  }

  const stage = directory + observed.stage;
  const staged = new Map();
  function record(path, expected) {
    const location = stage + '/' + path;
    const raw = readEvidenceMember(runDir, location);
    const sha256 = hash(raw);
    if (expected !== undefined) assert.equal(sha256, expected, 'collections staged file ' + path);
    staged.set(path, {path: location, sha256, bytes: raw.length});
    return raw;
  }
  const compiledModes = Object.keys(observed.modes).sort();
  assert.deepEqual(compiledModes, modes);
  const graphFiles = new Set();
  for (const mode of modes) {
    const result = observed.modes[mode];
    assert.equal(result.browser, profile.browser_product);
    const data = result.observation;
    assert.equal(data.nonce, nonce);
    assert.equal(data.mode, mode);
    assert.equal(data.zoneActive, mode === 'zoneful');
    assert.equal(data.error, undefined);
    const cases = collectionsCases(data);
    assert.deepEqual(cases, result.cases);
    assert.ok(Object.values(cases).every(Boolean));
    const controls = collectionsFaultControls(data);
    assert.deepEqual(controls, result.controls);
    assert.ok(controls.every(control => control.rejected));

    const graph = observed.bundle_graph[mode];
    assert.ok(Array.isArray(graph) && new Set(graph).size === graph.length);
    const installed = graph.filter(path => path.startsWith('node_modules/'));
    const installedIdentity = installed.map(path => [path, observed.bundle_inputs[path]]);
    assert.equal(hash(JSON.stringify(installedIdentity)), review.installed_graphs[mode]);
    assert.equal(installed.some(path => path.includes('/node_modules/zone.js/')), mode === 'zoneful');
    const output = mode === 'zoneful' ? 'out/zoneful.js' : 'out/main.js';
    assert.ok(graph.includes(output) && graph.includes('out/main.js'));
    assert.ok(archiveFiles.every(path => graph.includes(path)));
    for (const path of graph) graphFiles.add(path);
    for (const extension of ['js', 'html']) {
      const digest = result[extension === 'js' ? 'bundle_sha256' : 'html_sha256'];
      assert.match(digest, digestPattern);
      record('dist/' + mode + '.' + extension, digest);
    }
  }
  assert.deepEqual(Object.keys(observed.bundle_inputs).sort(), [...graphFiles].sort());
  for (const [path, digest] of Object.entries(observed.bundle_inputs)) {
    assert.match(digest, digestPattern);
    if (path.startsWith('node_modules/')) {
      assert.equal(hash(readEvidenceMember(modules, path.slice('node_modules/'.length))), digest, path);
    } else if (archiveFiles.includes(path) || path.startsWith('out/')) {
      record(path, digest);
    } else {
      assert.ok(path.startsWith('package/'), 'unexpected collections bundle input ' + path);
      assert.equal(hash(readEvidenceMember(runDir, stage + '/' + path)), digest, path);
    }
  }
  assert.deepEqual(Object.keys(observed.build_inputs).sort(), ['src/main.ts', 'src/zoneful.ts', 'tsconfig.json']);
  assert.equal(observed.build_inputs['src/main.ts'], source.sha256);
  for (const [path, digest] of Object.entries(observed.build_inputs)) record(path, digest);
  const packageInfo = JSON.parse(record('package/package.json'));
  assert.equal(packageInfo.name, '@ngx-compat/material-legacy');
  assert.match(packageInfo.version, /^22\./);
  assert.equal(observed.extracted_paths, review.library_archive_members);
  verifyArchive(profile.python, archive, join(runDir, stage));
  assertSourceReview(root);
  profile.check();
  for (const file of staged.values()) exact(runDir, file);

  return {
    contracts: subjects.map(sha => ({sha, passed: modes.every(mode => observed.modes[mode].cases[sha])})),
    validated_run_files: [...staged.values()],
  };
}

export function validatePeerCollectionsInherited({root, entry, proof, request, line}) {
  try {
    const review = assertSourceReview(root);
    checkLedgerRow(entry, proof, line, review);
    assert.equal(request?.line, 'main', 'waiting for the current main coordinator');
    const packed = validatePackedConsumerRun({root, request});
    assert.ok(packed.ok, 'packed run rejected: ' + packed.detail);
    const {library} = packed;
    const directory = runDirectory(request.invocation);
    const outputDir = resolve(request.runDir, directory);
    assert.equal(resolve(request.outputDir), outputDir);
    assert.equal(realpathSync(outputDir), outputDir);
    const key = JSON.stringify([root, request.runDir, request.runId, request.invocation, library.sha256]);
    let live = outputs.get(key);
    if (!live) {
      const archive = libraryArchive(request.runDir, library);
      const nonce = randomBytes(16).toString('hex');
      const child = spawnSync(process.execPath, [join(root, producer), archive, library.sha256, outputDir, nonce], {
        cwd: root, encoding: 'utf8', timeout: 240000, maxBuffer: 4 * 1024 * 1024,
      });
      assert.ok(child.status === 0 && !child.error && !child.signal,
        'collections producer failed: ' + String(child.error?.message ?? child.stderr).slice(-3000));
      const observed = JSON.parse(child.stdout);
      const {contracts} = observationRecord({
        root, runDir: request.runDir, directory, archive, library, nonce, observed, review,
      });
      const output = outputPrefix + nonce + '.json';
      const bytes = Buffer.from(JSON.stringify({
        ...observed, run_id: request.runId, invocation_id: request.invocation, binding: request.binding,
      }) + '\n');
      writeFileSync(join(outputDir, output), bytes, {flag: 'wx'});
      live = {output, path: directory + output, sha256: hash(bytes), bytes: bytes.length, nonce, contracts,
        run_id: request.runId, invocation_id: request.invocation, library};
      outputs.set(key, live);
    }
    exact(request.runDir, live);
    assert.ok(live.contracts.some(row => row.sha === entry.sha && row.passed));
    return {ok: true, execution, ...live};
  } catch (error) {
    return {ok: false, detail: error.message};
  }
}

export function peerCollectionsOutputs(rows, runId, invocation) {
  const found = new Map();
  const directory = runDirectory(invocation);
  for (const row of rows.filter(row => row.execution === execution && row.ok)) {
    assert.equal(row.run_id, runId);
    assert.equal(row.invocation_id, invocation);
    assert.match(row.nonce, noncePattern);
    assert.equal(row.path, directory + outputPrefix + row.nonce + '.json');
    const record = {path: row.path, sha256: row.sha256, bytes: row.bytes};
    if (found.has(row.path)) assert.deepEqual(found.get(row.path), record);
    found.set(row.path, record);
  }
  return [...found.values()];
}

export function revalidatePeerCollections({root, runDir, record, binding, runId, invocation, library}) {
  const directory = runDirectory(invocation);
  assert.equal(binding.source_line, 'main');
  assert.equal(binding.run_id, runId);
  const observed = JSON.parse(exact(runDir, record));
  const {nonce} = observed;
  assert.match(nonce, noncePattern);
  assert.equal(record.path, directory + outputPrefix + nonce + '.json');
  assert.equal(observed.run_id, runId);
  assert.equal(observed.invocation_id, invocation);
  assert.deepEqual(observed.binding, binding);
  const review = assertSourceReview(root);
  const archive = libraryArchive(runDir, library);
  return {ok: true, record, ...observationRecord({root, runDir, directory, archive, library, nonce, observed, review})};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const input = JSON.parse(readFileSync(0, 'utf8'));
    console.log(JSON.stringify(revalidatePeerCollections(input)));
  } catch (error) {
    console.error(error.stack);
    process.exitCode = 1;
  }
}
