/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT-style license in LICENSE.
 */
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash, randomBytes} from 'node:crypto';
import {readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {verifyArchive} from './overlay-inherited-archive.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {readEvidenceMember, validatePackedConsumerRun} from './upstream-packed-run-evidence.mjs';
import {
  inputIdentitySubject, signalAccessorSubject, verifyInputObservations,
} from '../testing/input-inherited/assertions.mjs';

const thisFile = 'scripts/upstream-input-inherited-evidence.mjs';
const loadedSource = readFileSync(new URL(import.meta.url));
const reviewPath = 'compatibility/f10/disposition-ledger/evidence/main-input-inherited-current-v1.json';
const reviewDigest = 'bc12352301df7db4f26304b27295f41d05929e24cc84b0cba40b9252bb9a4625';
const producer = 'scripts/input-inherited-native-run.mjs';
const fixture = 'testing/input-inherited/consumer.mjs';
const toolchainPath = 'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json';
const profileId = 'linux-x64-nix-node24.22.3-chromium151';
const sourceKind = 'main-input-inherited-native';
const execution = 'live-packed-native-input-inherited';
const subjects = [signalAccessorSubject, inputIdentitySubject];
const cache = new Map();
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

export function inputInheritedRequirements(sha, line) {
  return line === 'main' && subjects.includes(sha);
}

function readSourceReview(root) {
  assert.ok(readEvidenceMember(root,thisFile).equals(loadedSource), 'Input validator source changed');
  const bytes = readEvidenceMember(root,reviewPath);
  assert.equal(hash(bytes),reviewDigest,'Input source review changed');
  const review = JSON.parse(bytes);
  assert.equal(review.line,'main');
  assert.deepEqual(review.reviews.map(row => row.sha),subjects);
  for (const member of review.reviewed_sources) {
    const physical = readEvidenceMember(root,member.path);
    assert.equal(physical.length,member.bytes);
    assert.equal(hash(physical),member.sha256,'Input reviewed source changed ' + member.path);
  }
  return review;
}

function readLibrary(runDir, library) {
  const run = JSON.parse(readEvidenceMember(runDir,'run.json'));
  const [artifact,...others] = run.artifacts.filter(item => item.id === 'library');
  assert.ok(artifact && !others.length);
  assert.equal(artifact.sha256,library.sha256);
  assert.equal(artifact.bytes,library.bytes);
  const bytes = readEvidenceMember(runDir,artifact.path);
  assert.equal(bytes.length,library.bytes);
  assert.equal(hash(bytes),library.sha256);
  return join(runDir,artifact.path);
}

function inspection({root, runDir, prefix, archive, library, nonce, observation, review}) {
  assert.equal(observation.schema_version,1);
  assert.equal(observation.kind,'input-inherited-live-native');
  assert.equal(observation.nonce,nonce);
  assert.equal(observation.artifact_sha256,library.sha256);
  assert.equal(observation.html_sha256,review.page_sha256);
  assert.match(observation.stage,/^input-inherited-[A-Za-z0-9]{6}$/);
  const profile = selectInheritedNativeProfile(root);
  assert.equal(profile.id,profileId);
  assert.equal(observation.profile,profile.id);
  assert.equal(observation.browser,profile.browser_product);
  const toolchain = readEvidenceMember(root,toolchainPath);
  assert.equal(hash(toolchain),observation.toolchain_sha256);
  assert.deepEqual(captureToolchain(root),JSON.parse(toolchain).identity);
  const contracts = verifyInputObservations(observation.observations,nonce);
  assert.deepEqual(observation.contracts,contracts);

  const installed = observation.bundle_inputs.filter(row => row.path.startsWith('node_modules/'));
  assert.equal(hash(JSON.stringify(installed)),review.installed_graph_sha256);
  const peer = review.installed_peer;
  assert.ok(installed.some(row => row.path.endsWith('/' + peer.package + '/' + peer.path) &&
    row.sha256 === peer.sha256));
  for (const row of installed) assert.equal(hash(readEvidenceMember(root,row.path)),row.sha256);
  const staged = observation.bundle_inputs.filter(row => !row.path.startsWith('node_modules/'));
  assert.deepEqual(staged.map(row => row.path),review.staged_bundle_inputs);
  const fixtureRef = review.reviewed_sources.find(row => row.path === fixture);
  assert.equal(observation.fixture_sha256,fixtureRef.sha256);
  assert.equal(staged.find(row => row.path === 'consumer.mjs').sha256,fixtureRef.sha256);
  const stage = prefix + observation.stage;
  const validated_run_files = [...staged,
    {path:'dist/app.js', sha256:observation.bundle_sha256},
    {path:'dist/index.html', sha256:observation.html_sha256},
  ].map(row => {
    const path = stage + '/' + row.path;
    const bytes = readEvidenceMember(runDir,path);
    assert.equal(hash(bytes),row.sha256,'Input staged file changed ' + path);
    return {path,sha256:row.sha256,bytes:bytes.length};
  });
  verifyArchive(profile.python,archive,join(runDir,stage));
  for (const row of validated_run_files) assert.equal(hash(readEvidenceMember(runDir,row.path)),row.sha256);
  for (const row of installed) assert.equal(hash(readEvidenceMember(root,row.path)),row.sha256);
  profile.check();
  readSourceReview(root);
  return {contracts,validated_run_files};
}

function outputPrefix(invocation) {
  assert.match(invocation,/^[A-Za-z0-9][A-Za-z0-9_-]{0,191}$/);
  return 'evidence/upstream-audit-disposition/' + invocation + '/';
}

export function validateInputInherited({root, entry, proof, request, line}) {
  try {
    assert.ok(inputInheritedRequirements(entry.sha,line) && request?.line === 'main');
    const review = readSourceReview(root);
    const expected = review.reviews.find(row => row.sha === entry.sha);
    assert.equal(entry.evidence_report,reviewPath);
    assert.equal(entry.final_disposition,'inherited');
    assert.equal(entry.reason,expected.decision);
    assert.equal(entry.diff_sha256,hash(expected.diff));
    assert.deepEqual(entry.files,expected.complete_original_paths);
    assert.equal(proof.proof_kind,sourceKind);
    assert.deepEqual(proof,expected.individual_proof);

    const runtime = validatePackedConsumerRun({root,request});
    assert.ok(runtime.ok,'packed Input run rejected: ' + runtime.detail);
    const {library} = runtime;
    const {runDir,runId,invocation,binding} = request;
    const prefix = outputPrefix(invocation);
    const outputDir = join(runDir,prefix.slice(0,-1));
    assert.equal(realpathSync(request.outputDir),outputDir);
    const key = JSON.stringify([root,runDir,runId,invocation,binding,library]);
    let live = cache.get(key);
    if (!live) {
      const archive = readLibrary(runDir,library);
      const nonce = randomBytes(16).toString('hex');
      const child = spawnSync(process.execPath,[join(root,producer),archive,library.sha256,outputDir,nonce],
        {cwd:root,encoding:'utf8',timeout:180000,maxBuffer:4*1024*1024});
      assert.ok(child.status === 0 && !child.error && !child.signal,
        'Input producer failed: ' + String(child.error?.message ?? child.stderr).slice(-1500));
      const observation = JSON.parse(child.stdout);
      const {contracts} = inspection({root,runDir,prefix,archive,library,nonce,observation,review});
      const result = Buffer.from(JSON.stringify({
        ...observation,run_id:runId,invocation_id:invocation,binding,
      }) + '\n');
      const output = 'input-inherited-live-' + nonce + '.json';
      writeFileSync(join(outputDir,output),result,{flag:'wx'});
      live = {output,path:prefix+output,sha256:hash(result),bytes:result.length,nonce,contracts,
        run_id:runId,invocation_id:invocation,library};
      cache.set(key,live);
    }
    const bytes = readEvidenceMember(runDir,live.path);
    assert.equal(bytes.length,live.bytes);
    assert.equal(hash(bytes),live.sha256);
    assert.ok(live.contracts.some(row => row.sha === entry.sha && row.passed));
    return {ok:true,execution,...live};
  } catch (error) {
    return {ok:false,detail:error.message};
  }
}

export function inputInheritedOutputs(rows, runId, invocation) {
  const prefix = outputPrefix(invocation);
  const outputs = new Map();
  for (const row of rows.filter(value => value.execution === execution && value.ok)) {
    assert.equal(row.run_id,runId);
    assert.equal(row.invocation_id,invocation);
    assert.match(row.nonce,/^[a-f0-9]{32}$/);
    assert.equal(row.path,prefix + 'input-inherited-live-' + row.nonce + '.json');
    const record = {path:row.path,sha256:row.sha256,bytes:row.bytes};
    if (outputs.has(row.path)) assert.deepEqual(outputs.get(row.path),record);
    outputs.set(row.path,record);
  }
  return [...outputs.values()];
}

export function revalidateInputInherited({root,runDir,record,binding,runId,invocation,library}) {
  assert.equal(binding.source_line,'main');
  assert.equal(binding.run_id,runId);
  const prefix = outputPrefix(invocation);
  assert.ok(record.path.startsWith(prefix));
  assert.match(record.path.slice(prefix.length),/^input-inherited-live-[a-f0-9]{32}\.json$/);
  const bytes = readEvidenceMember(runDir,record.path);
  assert.equal(bytes.length,record.bytes);
  assert.equal(hash(bytes),record.sha256);
  const observation = JSON.parse(bytes);
  assert.equal(observation.run_id,runId);
  assert.equal(observation.invocation_id,invocation);
  assert.deepEqual(observation.binding,binding);
  const nonce = observation.nonce;
  assert.equal(record.path,prefix+'input-inherited-live-'+nonce+'.json');
  const archive = readLibrary(runDir,library);
  const review = readSourceReview(root);
  const result = inspection({root,runDir,prefix,archive,library,nonce,observation,review});
  readLibrary(runDir,library);
  assert.equal(hash(readEvidenceMember(runDir,record.path)),record.sha256);
  return {ok:true,record,...result};
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(revalidateInputInherited(JSON.parse(readFileSync(0,'utf8')))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
