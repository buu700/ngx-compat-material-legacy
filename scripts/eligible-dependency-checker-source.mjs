/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const checkerPath = 'scripts/check-dependency-eligibility.py';
const routeFrame = 'compatibility/rc/main-current-maintained-evidence-source-v25.json';
const profile = 'compatibility/rc/parent-private-npm-current-profile-inputs-v3.json';
const profiles = [profile,
 'compatibility/rc/parent-private-npm-current-profile-review-v3.json',
 'compatibility/rc/parent-main-private-npm-current-source-semantic-review-v3.json',
 'compatibility/rc/parent-main-private-npm-current-support-retirements-v3.json'];
const replay = 'compatibility/rc/historical-source-replay.md';
const registry = 'compatibility/rc/historical-source-replay-inputs.json';
const unsealed = 'f528c30e6ac85b5e0284b4386ea752fcf1ca67ef27c09f3dd918a42b4328be0b';
const native = [
 ['MAIN_NATIVE_PNPM_12_21_PROOF','compatibility/rc/tool-advisory-triage/main-pnpm-12.21.0-release-graph-v3.json'],
 ['MAIN_NATIVE_PNPM_CURVE25519_PROOF','compatibility/rc/tool-advisory-triage/main-pnpm-12.21.0-curve25519-dalek-v3.json'],
];
const callerReviewCommit = '15f50ff1dbf85a2facb64c1357c177adf0ba532e';
const callerReviewPath = 'compatibility/rc/tool-advisory-triage/main-npm-11.21.2-private-glob-review-v7.json';
const karmaPatchCommit = '4aa39f760b8cc704c2e2a71752bbf1c24a6cb6ba';
const karmaBindingCommit = 'a11316aea9918f7d343299a13147f6d3327b013a';
const karmaSourceParent = '7e9bd2dfcfcd5ede566826e2f30058bf15470a70';
const karmaPatch = 'patches/karma@6.4.4.patch';
const chainman = 'chainman.toml';
const karmaDependencyDigests = {
 'pnpm-lock.yaml':'6053cee23c7d294c6790e03635c9b7551471aa107f416f99d244986058906b51',
 'pnpm-workspace.yaml':'f76f3a7ccc1d4b5a0b78e63171cb87980f15c77bf8c9bacc71aeefd695523e5e',
};

const digest = raw => createHash('sha256').update(raw).digest('hex');
const reference = (path,raw) => ({path,sha256:digest(raw),bytes:raw.length});

function replace(source, pattern, canonical) {
 const occurrences = [...source.matchAll(pattern)];
 assert.equal(occurrences.length,1,'dependency checker pin is missing or ambiguous');
 const [match] = occurrences;
 return source.slice(0,match.index) + canonical(match) + source.slice(match.index+match[0].length);
}

function profilePin(source, before, after) {
 return replace(source,/^NPM_CURRENT_PRIVATE_PROFILE_SHA256 = "([a-f0-9]{64})"$/gm,match => {
  assert.equal(match[1],before,'unexpected private npm profile pin predecessor');
  return `NPM_CURRENT_PRIVATE_PROFILE_SHA256 = "${after}"`;
 });
}

function repairPins(source, commit, blob) {
 for (const [name,path] of native) {
  const proof = reference(path,blob(commit,path));
  const pattern = new RegExp(`^${name} = \\{\\n    "path": "([^"\\n]+)",\\n    "sha256": "[a-f0-9]{64}",\\n    "bytes": [1-9][0-9]*,\\n\\}$`,'gm');
  source = replace(source,pattern,match => {
   assert.equal(match[1],path.replace(/-v3\.json$/,'-v2.json'),'unexpected native proof predecessor');
   return `${name} = {\n    "path": "${path}",\n    "sha256": "${proof.sha256}",\n    "bytes": ${proof.bytes},\n}`;
  });
 }
 return source;
}

function checkProfileSelection({blob,freeze,select,selectParent,frozen,selected}) {
 const selectedProfile = blob(selectParent,profile);
 assert.ok(Buffer.from(profilePin(frozen.toString(),unsealed,digest(selectedProfile))).equals(selected));
 const marker = '<!-- npm-current-profile-checker-self-pin-v2 -->\n```json\n';
 const sections = blob(select,replay).toString().split(marker);
 assert.equal(sections.length,2);
 const declaration = JSON.parse(sections[1].split('\n```\n<!-- /npm-current-profile-checker-self-pin-v2 -->',1)[0]);
 assert.equal(declaration.schema_version,2);
 assert.equal(declaration.line,'main');
 assert.equal(declaration.brace_manifest,null);
 assert.deepEqual(declaration.profile,{...reference(profile,selectedProfile),commit:selectParent});
 assert.deepEqual(declaration.checker_body,{commit:freeze,sha256:digest(frozen),bytes:frozen.length});
 const frame = JSON.parse(blob(selectParent,registry)).current_frame;
 assert.equal(frame.commit,freeze,'current replay names a different checker source');
}

function karmaPatchReference(blob,commit) {
 const patch=reference(karmaPatch,blob(commit,karmaPatch));
 assert.equal(patch.sha256,'bfa5bcc80aa2826581b36527f492e897bf7cf635719024df75e861d6e57fd35b');
 return patch;
}

export function karmaDependencySource({git,blob,path,previous,commit}) {
 assert.equal(commit,karmaPatchCommit);
 assert.deepEqual(git('rev-list','--parents','-n','1',commit).split(' '),[commit,karmaSourceParent]);
 assert.deepEqual(git('diff','--name-only','--no-renames',karmaSourceParent,commit).split('\n'),
  [karmaPatch,...Object.keys(karmaDependencyDigests)]);
 assert.ok(blob(karmaSourceParent,path).equals(previous));
 const current=blob(commit,path);
 assert.ok(Object.hasOwn(karmaDependencyDigests,path));
 assert.equal(digest(current),karmaDependencyDigests[path]);
 return {current,patch:karmaPatchReference(blob,commit)};
}

export function karmaPatchBindingSource({git,blob,previous,commit}) {
 assert.equal(commit,karmaBindingCommit);
 assert.deepEqual(git('rev-list','--parents','-n','1',commit).split(' '),[commit,karmaPatchCommit]);
 assert.deepEqual(git('diff','--name-only','--no-renames',karmaPatchCommit,commit).split('\n'),[chainman,checkerPath]);
 assert.ok(blob(karmaPatchCommit,chainman).equals(previous));
 const setup=Buffer.from(replace(previous.toString(),/^  "pnpm-workspace\.yaml",$/gm,
  match=>`${match[0]}\n  "${karmaPatch}",`));
 assert.ok(blob(commit,chainman).equals(setup));
 return {setup,patch:karmaPatchReference(blob,commit)};
}

/** Authenticate exact checker pin changes against their committed source. */
export function eligibleDependencyCheckerSource({git,blob,previous,commits}) {
 assert.ok([3,4,6,7].includes(commits.length),'unexpected eligible dependency checker history');
 const [prove,freeze,select,callerReview,nextFreeze,nextSelect,karmaBinding] = commits;
 const parents = commits.map(commit => {
  const row = git('rev-list','--parents','-n','1',commit).split(' ');
  assert.equal(row.length,2);
  assert.equal(row[0],commit);
  return row[1];
 });
 const [proofParent,freezeParent,selectParent,callerParent,nextFreezeParent,nextSelectParent] = parents;
 const shapes = [[`M\t${checkerPath}`,...native.map(([,path])=>`A\t${path}`)],
  [`M\t${checkerPath}`,...profiles.map(path=>`D\t${path}`)],[`M\t${checkerPath}`,`M\t${replay}`]];
 if (callerReview) {
  assert.equal(callerReview,callerReviewCommit);
  shapes.push([`M\t${checkerPath}`,`A\t${callerReviewPath}`]);
 }
 if (nextFreeze) shapes.push(shapes[1],shapes[2]);
 if (karmaBinding) {
  assert.equal(karmaBinding,karmaBindingCommit);
  shapes.push([`M\t${chainman}`,`M\t${checkerPath}`]);
 }
 for (const [i,shape] of shapes.entries()) {
  assert.deepEqual(git('diff','--name-status','--no-renames',parents[i],commits[i]).split('\n').sort(),shape.sort());
 }
 assert.ok(git('ls-tree',proofParent,'--',routeFrame),'eligible dependency context must precede the native proof');
 const images = commits.map(commit=>blob(commit,checkerPath));
 for (const [i,body] of [previous,...images.slice(0,-1)].entries()) {
  assert.ok(blob(parents[i],checkerPath).equals(body),'discontinuous dependency checker source');
 }
 assert.ok(Buffer.from(repairPins(previous.toString(),prove,blob)).equals(images[0]));
 assert.ok(Buffer.from(profilePin(images[0].toString(),digest(blob(freezeParent,profile)),unsealed)).equals(images[1]));
 checkProfileSelection({blob,freeze,select,selectParent,frozen:images[1],selected:images[2]});
 let callerProof;
 if (callerReview) {
  assert.equal(callerParent,select);
  callerProof = reference(callerReviewPath,blob(callerReview,callerReviewPath));
  const oldProof = reference(callerReviewPath.replace('-v7.json','-v6.json'),
   blob(callerParent,callerReviewPath.replace('-v7.json','-v6.json')));
  const pin = ref => `MAIN_PRIVATE_NPM_GLOB_PROOF = {\n    "path": "${ref.path}",\n    "sha256": "${ref.sha256}",\n    "bytes": ${ref.bytes},\n}`;
  const pattern = /^MAIN_PRIVATE_NPM_GLOB_PROOF = \{\n    "path": "[^"\n]+",\n    "sha256": "[a-f0-9]{64}",\n    "bytes": [1-9][0-9]*,\n\}$/gm;
  const rebound = replace(images[2].toString(),pattern,match=>{
   assert.equal(match[0],pin(oldProof));
   return pin(callerProof);
  });
  assert.ok(Buffer.from(rebound).equals(images[3]));
 }
 if (nextFreeze) {
  assert.ok(Buffer.from(profilePin(images[3].toString(),digest(blob(nextFreezeParent,profile)),unsealed)).equals(images[4]));
  checkProfileSelection({blob,freeze:nextFreeze,select:nextSelect,selectParent:nextSelectParent,
   frozen:images[4],selected:images[5]});
 }
 if (karmaBinding) {
  karmaPatchBindingSource({git,blob,previous:blob(karmaPatchCommit,chainman),commit:karmaBinding});
  const checker=replace(images[5].toString(),/^        paths\.add\("testing\/legacy-runner\/karma\.conf\.cjs"\)$/gm,
   ()=>`        paths.update({"testing/legacy-runner/karma.conf.cjs", "${karmaPatch}"})`);
  assert.ok(Buffer.from(checker).equals(images[6]));
 }
 return {images,parents,callerProof};
}
