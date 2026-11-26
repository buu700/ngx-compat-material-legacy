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
import {readEvidenceMember, validatePackedConsumerRun} from './upstream-packed-run-evidence.mjs';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {verifyArchive} from './overlay-inherited-archive.mjs';
import {evaluatePeerStyleModes} from '../testing/peer-interactive-styles/contracts.mjs';

const hash = raw => createHash('sha256').update(raw).digest('hex');
const json = (directory, path) => JSON.parse(readEvidenceMember(directory, path));
const digest = /^[a-f0-9]{64}$/;
const noncePattern = /^[a-f0-9]{32}$/;
const invocationPattern = /^[A-Za-z0-9][A-Za-z0-9_-]{0,191}$/;
const producer = 'scripts/peer-interactive-style-native-run.mjs';
const image = readFileSync(fileURLToPath(import.meta.url));
const self = 'scripts/upstream-peer-interactive-style-evidence.mjs';
const reviewPath = 'compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v3.json';
const reviewDigest = '1acf96822256a2dd3651d1cb575f169821fab5d225076c6a5f67ae06f2b5a290';
const proofKind = 'main-peer-interactive-styles-native';
const execution = 'live-packed-native-peer-interactive-styles';
const fileName = nonce => 'peer-interactive-styles-live-' + nonce + '.json';
const runDirectory = invocation => 'evidence/upstream-audit-disposition/' + invocation + '/';
const casesBySha = new Map([
  ['737c69fce7c362a4e49fb7f7869ed7237f4f8a35','radio-label-pointer'],
  ['4ff346bbb56bb8f6b117c9d03b6f80eac32bc2f8','radio-hidden-label'],
  ['d81320fadf92e5f865a851e6325cf94040b45197','radio-decorative-cursor'],
  ['204788b9458a24145cce55cc3744b0bc793fbb0f','switch-empty-label'],
  ['bee55117c674ac1ab3ec44acc624e92d1f960e14','switch-empty-label-scope'],
  ['0669de57f2eb0b80b418545ab5a8d9725c1c8f51','outline-reset'],
  ['a31f6eeaab3e0f952b76c7f1efa1a11ef2eb39ed','radio-touch-size'],
  ['fe865b12ce52f3469e7749b81dc3fc2a3206d3dc','switch-touch-size'],
  ['4f96ef3e64fd4d420bcfc2c5e4841b53fa299a76','switch-touch-density'],
  ['14d896a9366bca6df253af2aade8de4c09f98ba7','sort-strong-focus-borders'],
  ['663d8160eea50cf7c90207cc2611bbc2bac5813e','number-input-native-wheel'],
]);
const stageFiles = ['consumer.ts','theme.scss','build.json',
  ...['zoneless','zoneful'].flatMap(mode=>['app.js','legacy.css','peer.css','index.html'].map(file=>mode+'/'+file))];
const results = new Map();

export function peerInteractiveStyleRequirements(sha, line) {
  return line === 'main' ? casesBySha.get(sha) : undefined;
}

function readReview(root) {
  assert.ok(readEvidenceMember(root,self).equals(image),'Loaded interactive style validator changed');
  const raw = readEvidenceMember(root,reviewPath);
  assert.equal(hash(raw),reviewDigest,'Interactive style review changed');
  const review = JSON.parse(raw);
  assert.equal(review.line,'main');
  assert.deepEqual(review.reviews.map(row=>row.sha),[...casesBySha.keys()]);
  for (const ref of review.reviewed_sources) {
    const bytes = readEvidenceMember(root,ref.path);
    assert.equal(bytes.length,ref.bytes);
    assert.equal(hash(bytes),ref.sha256,'Interactive style source changed ' + ref.path);
  }
  return review;
}

function libraryPath(runDir, library) {
  const run = json(runDir,'run.json');
  const [artifact, ...extra] = run.artifacts.filter(item=>item.id==='library');
  assert.equal(extra.length,0);
  assert.equal(artifact.sha256,library.sha256);
  assert.equal(artifact.bytes,library.bytes);
  const raw = readEvidenceMember(runDir,artifact.path);
  assert.equal(raw.length,library.bytes);
  assert.equal(hash(raw),library.sha256);
  return join(runDir,artifact.path);
}

function inspect({root, runDir, directory, archive, library, nonce, observation, binding, review}) {
  const profile = selectInheritedNativeProfile(root);
  assert.equal(observation.schema_version,1);
  assert.equal(observation.kind,'peer-interactive-styles-native');
  assert.equal(observation.source_commit,binding.source_commit);
  assert.equal(observation.source_tree,binding.source_tree);
  assert.equal(observation.nonce,nonce);
  assert.equal(observation.artifact_sha256,library.sha256);
  assert.equal(observation.native_profile,profile.id);
  for (const name of ['core','cdk','material']) assert.equal(observation.versions[name],'22.1.7');
  assert.match(observation.stage,/^peer-interactive-styles-[A-Za-z0-9]{6}$/);
  const stage = directory + observation.stage + '/';
  assert.deepEqual(observation.stageInputs.map(ref=>ref.path),stageFiles);
  const stagedBytes = new Map();
  const validated_run_files = observation.stageInputs.map(ref=>{
    const path = stage + ref.path;
    const bytes = readEvidenceMember(runDir,path);
    assert.equal(bytes.length,ref.bytes);
    assert.equal(hash(bytes),ref.sha256,'Changed interactive style input ' + ref.path);
    stagedBytes.set(ref.path,bytes);
    return {path,sha256:ref.sha256,bytes:ref.bytes};
  });
  const {build, sassInputs, peerCss} = JSON.parse(stagedBytes.get('build.json'));
  assert.equal(build.module_loader,'linked-consumer-browser-iife');
  assert.equal(build.input_paths_confined,true);
  const seenBundlePaths = new Set(build.inputs.map(row=>row.path));
  assert.equal(seenBundlePaths.size,build.inputs.length);
  const scope = review.peer_files;
  const material = realpathSync(join(root,'node_modules/@angular/material'));
  assert.equal(json(material,'package.json').version,'22.1.7');
  const verifyDependency = item => {
    assert.match(item.sha256,digest);
    if (item.path.startsWith('node_modules/@angular/material/')) {
      assert.equal(hash(readEvidenceMember(material,item.path.slice('node_modules/@angular/material/'.length))),item.sha256);
    }
    if (item.path.startsWith('node_modules/@ngx-compat/material-legacy/')) {
      const file = stage+'package/'+item.path.slice('node_modules/@ngx-compat/material-legacy/'.length);
      assert.equal(hash(readEvidenceMember(runDir,file)),item.sha256);
    }
  };
  for (const input of [...build.inputs,...sassInputs,peerCss]) verifyDependency(input);
  const focusMixin = review.packed_focus_mixin;
  assert.ok(sassInputs.some(item =>
    item.path === 'node_modules/@ngx-compat/material-legacy/' + focusMixin.path &&
    item.sha256 === focusMixin.sha256), 'The compiled fixture did not use the packed focus mixin');
  for (const item of scope) {
    const prefix = 'node_modules/@angular/material/';
    assert.equal(hash(readEvidenceMember(material,item.path)),item.sha256);
    assert.ok(build.inputs.some(row=>row.path===prefix+item.path && row.sha256===item.sha256));
  }
  for (const mode of ['zoneless','zoneful']) {
    assert.equal(hash(stagedBytes.get(mode+'/app.js')),build.bundle_sha256);
    assert.equal(hash(stagedBytes.get(mode+'/peer.css')),peerCss.sha256);
    assert.ok(stagedBytes.get(mode+'/legacy.css').equals(stagedBytes.get('zoneless/legacy.css')));
    assert.ok(stagedBytes.get(mode+'/index.html').includes(`data-mode="${mode}"`));
  }
  assert.ok(observation.observations.every(row=>row.browser===profile.browser_product));
  const outcomes = evaluatePeerStyleModes(observation.observations);
  assert.deepEqual(observation.cases,outcomes);
  const contracts = [...casesBySha].map(([sha, contract])=>({
    sha, contract, passed:Object.values(outcomes[contract]).every(row=>row.baseline===true&&row.negative===true),
  }));
  verifyArchive(profile.python,archive,join(runDir,stage));
  profile.check();
  readReview(root);
  return {contracts,validated_run_files};
}

export function validatePeerInteractiveStyleInherited({root, entry, proof, request, line}) {
  try {
    const contract = peerInteractiveStyleRequirements(entry?.sha,line);
    const review = readReview(root);
    const expected = review.reviews.find(row=>row.sha===entry.sha);
    assert.ok(contract&&expected);
    assert.equal(entry.final_disposition,'inherited');
    assert.equal(entry.evidence_report,reviewPath);
    assert.equal(entry.reason,expected.decision);
    assert.deepEqual(entry.files,expected.files);
    assert.equal(entry.diff_sha256,expected.diff_sha256);
    assert.equal(hash(expected.diff),expected.diff_sha256);
    assert.deepEqual(proof,expected.individual_proof);
    assert.equal(proof.proof_kind,proofKind);
    assert.equal(proof.reachable_behavior.id,'peer-interactive-styles/'+contract);
    assert.equal(request?.line,'main','waiting for current main coordinator');
    assert.match(request.invocation,invocationPattern);
    const directory = runDirectory(request.invocation);
    const runDir = resolve(request.runDir);
    assert.equal(realpathSync(runDir),runDir);
    assert.equal(resolve(request.outputDir),resolve(runDir,directory));
    const packed = validatePackedConsumerRun({root,request});
    assert.ok(packed.ok,'Packed consumer rejected: '+packed.detail);
    const library = packed.library;
    const key = JSON.stringify([root,runDir,request.runId,request.invocation,request.binding,library]);
    let live = results.get(key);
    if (!live) {
      const archive = libraryPath(runDir,library);
      const nonce = randomBytes(16).toString('hex');
      const child = spawnSync(process.execPath,[join(root,producer),archive,library.sha256,request.outputDir,nonce],
        {cwd:root,encoding:'utf8',timeout:720000,maxBuffer:4*1024*1024});
      assert.ok(child.status===0&&!child.error&&!child.signal,
        'Interactive style producer failed: '+String(child.error?.message ?? child.stderr).slice(-1500));
      const observation = JSON.parse(child.stdout);
      const {contracts} = inspect({root,runDir,directory,archive,library,nonce,observation,binding:request.binding,review});
      const output = fileName(nonce);
      const bytes = Buffer.from(JSON.stringify({...observation,run_id:request.runId,
        invocation_id:request.invocation,binding:request.binding})+'\n');
      writeFileSync(join(request.outputDir,output),bytes,{flag:'wx'});
      live = {output,path:directory+output,sha256:hash(bytes),bytes:bytes.length,nonce,contracts,
        run_id:request.runId,invocation_id:request.invocation,library};
      results.set(key,live);
    }
    assert.equal(hash(readEvidenceMember(runDir,live.path)),live.sha256);
    const result = live.contracts.find(row=>row.sha===entry.sha);
    return {ok:result.passed,execution,...live};
  } catch (error) {
    return {ok:false,detail:error.message};
  }
}

export function peerInteractiveStyleOutputs(rows, runId, invocation) {
  const outputs = new Map();
  for (const row of rows.filter(item=>item.execution===execution)) {
    assert.equal(row.run_id,runId);
    assert.equal(row.invocation_id,invocation);
    assert.match(row.nonce,noncePattern);
    assert.equal(row.path,runDirectory(invocation)+fileName(row.nonce));
    const record = {path:row.path,sha256:row.sha256,bytes:row.bytes};
    if (outputs.has(row.path)) assert.deepEqual(outputs.get(row.path),record);
    outputs.set(row.path,record);
  }
  return [...outputs.values()];
}

export function revalidatePeerInteractiveStyles({root,runDir,record,binding,runId,invocation,library}) {
  assert.equal(binding.source_line,'main');
  assert.equal(binding.run_id,runId);
  assert.match(invocation,invocationPattern);
  const directory = runDirectory(invocation);
  const bytes = readEvidenceMember(runDir,record.path);
  assert.equal(bytes.length,record.bytes);
  assert.equal(hash(bytes),record.sha256);
  const observation = JSON.parse(bytes);
  assert.equal(observation.invocation_id,invocation);
  assert.equal(observation.run_id,runId);
  assert.deepEqual(observation.binding,binding);
  assert.match(observation.nonce,noncePattern);
  assert.equal(record.path,directory+fileName(observation.nonce));
  const archive = libraryPath(runDir,library);
  const result = inspect({root,runDir,directory,archive,library,nonce:observation.nonce,observation,binding,
    review:readReview(root)});
  assert.equal(hash(readEvidenceMember(runDir,record.path)),record.sha256);
  return {ok:true,record,...result};
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(revalidatePeerInteractiveStyles(JSON.parse(readFileSync(0,'utf8')))));
  } catch (error) {
    console.error(error.message);
    process.exitCode=1;
  }
}
