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

/** Authenticate the three later changes to source already covered by the CLI review. */
export function eligibleDependencyCheckerSource({git,blob,previous,commits}) {
 assert.equal(commits.length,3,'unexpected eligible dependency checker history');
 const [prove,freeze,select] = commits;
 const parents = commits.map(commit => {
  const row = git('rev-list','--parents','-n','1',commit).split(' ');
  assert.equal(row.length,2);
  assert.equal(row[0],commit);
  return row[1];
 });
 const [proofParent,freezeParent,selectParent] = parents;
 const shapes = [[`M\t${checkerPath}`,...native.map(([,path])=>`A\t${path}`)],
  [`M\t${checkerPath}`,...profiles.map(path=>`D\t${path}`)],[`M\t${checkerPath}`,`M\t${replay}`]];
 for (const [i,shape] of shapes.entries()) {
  assert.deepEqual(git('diff','--name-status','--no-renames',parents[i],commits[i]).split('\n').sort(),shape.sort());
 }
 assert.ok(git('ls-tree',proofParent,'--',routeFrame),'eligible dependency context must precede the native proof');
 const images = commits.map(commit=>blob(commit,checkerPath));
 for (const [i,body] of [previous,...images.slice(0,2)].entries()) {
  assert.ok(blob(parents[i],checkerPath).equals(body),'discontinuous dependency checker source');
 }
 assert.ok(Buffer.from(repairPins(previous.toString(),prove,blob)).equals(images[0]));
 assert.ok(Buffer.from(profilePin(images[0].toString(),digest(blob(freezeParent,profile)),unsealed)).equals(images[1]));
 const selected = blob(selectParent,profile);
 assert.ok(Buffer.from(profilePin(images[1].toString(),unsealed,digest(selected))).equals(images[2]));
 const marker = '<!-- npm-current-profile-checker-self-pin-v2 -->\n```json\n';
 const sections = blob(select,replay).toString().split(marker);
 assert.equal(sections.length,2);
 const declaration = JSON.parse(sections[1].split('\n```\n<!-- /npm-current-profile-checker-self-pin-v2 -->',1)[0]);
 assert.equal(declaration.schema_version,2);
 assert.equal(declaration.line,'main');
 assert.equal(declaration.brace_manifest,null);
 assert.deepEqual(declaration.profile,{...reference(profile,selected),commit:selectParent});
 assert.deepEqual(declaration.checker_body,{commit:freeze,sha256:digest(images[1]),bytes:images[1].length});
 const frame = JSON.parse(blob(selectParent,registry)).current_frame;
 assert.equal(frame.commit,freeze,'current replay names a different checker source');
 return {images,parents};
}
