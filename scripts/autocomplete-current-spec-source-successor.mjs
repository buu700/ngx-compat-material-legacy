/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Exact later spec images; the earlier additive packet remains historical. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {currentLifecycleTestSources} from './current-historical-spec-inventory.mjs';
const SELF='scripts/autocomplete-current-spec-source-successor.mjs',image=readFileSync(fileURLToPath(import.meta.url));
const LIFECYCLE_HELPER='scripts/current-historical-spec-inventory.mjs';
const helperImage=readFileSync(fileURLToPath(new URL('./current-historical-spec-inventory.mjs',import.meta.url)));
// Exact later spec commits, oldest first, after the no-op animation test change.
const LIFECYCLE_COMMITS=['275afd171500a40212be1dedf7a2b9bb22230fec','b187dacc86a45e18ce1cf69bcd3452e2694ef6e0'];
const PACKET={path:'compatibility/rc/main-autocomplete-current-spec-source-successor-v1.json',sha256:'507db85b892cb051ebbaee3214a48b275bae5be1a03234f53692966f47b1607d',bytes:4231};
const MOTION_PACKET={path:'compatibility/rc/current-inventory-late-support-source-v1.json',
 sha256:'cf19e719030b095b1c4a932ae6f158f7ff9afdb9f6c1ebb88c88562fff12e296',bytes:4879};
const NOOP_PACKET = {path: 'compatibility/rc/main-autocomplete-noop-test-source-v1.json',
 sha256: '0d4427b863595f505d7cdaf8fc7a6fe1fa648eb7f3df2e98dacd332e8d0f437a', bytes: 1238};
const MOTION_COMMIT='ceb5ab6ff0b910436768384a622299f4b01d2da3';
const path='projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts',hash=b=>createHash('sha256').update(b).digest('hex');
const commits=['a712a8abc59fce79f5fc935fff98bf0b04d0cbfc','b6ef5d7d94a7a7a2b3d65beb8115ffd2e1223e5c','45bbb3016f631296c08cf0eaa5f54a0e61455cf1','c051c2d66d97969d9ecd31e01c4103a10e1f4bb3'];

export function verifyAutocompleteNoopTestSource({physical, git, expected}) {
 const check = (bytes, ref) => assert.deepEqual({sha256: hash(bytes), bytes: bytes.length},
  {sha256: ref.sha256, bytes: ref.bytes});
 const raw = physical(NOOP_PACKET.path);
 check(raw, NOOP_PACKET);
 const proof = JSON.parse(raw);
 assert.equal(proof.schema_version, 1);
 assert.equal(proof.role, 'main-autocomplete-owned-noop-test-source');
 assert.equal(proof.line, 'main');
 assert.equal(proof.source_only, true);
 assert.equal(proof.g11_claim, 'not-passed');
 assert.deepEqual(proof.prior, MOTION_PACKET);
 assert.deepEqual(proof.before, expected);
 assert.equal(proof.after.path, path);
 assert.equal(git(['rev-list', '--parents', '-n', '1', proof.commit]).toString().trim(),
  proof.commit + ' ' + proof.parent);
 git(['merge-base', '--is-ancestor', proof.commit, 'HEAD']);
 const before = git(['show', proof.parent + ':' + path]), after = git(['show', proof.commit + ':' + path]);
 check(before, proof.before);
 check(after, proof.after);
 const edits = [
  {before: "import {NoopAnimationsModule} from '@angular/platform-browser/animations';\n", after: ''},
  {before: 'imports: [CommonModule, MatLegacyAutocompleteModule, NoopAnimationsModule],',
   after: 'imports: [CommonModule, MatLegacyAutocompleteModule],'},
 ];
 assert.deepEqual(proof.edits, edits.map(edit => ({offset: before.indexOf(edit.before), ...edit})));
 let replay = before.toString();
 for (const edit of edits) {
  assert.equal(replay.split(edit.before).length, 2);
  replay = replay.replace(edit.before, edit.after);
 }
 assert.ok(after.equals(Buffer.from(replay)));
 // The spec has later committed versions. The lifecycle reader checks each one and the working file.
 assert.ok(physical(LIFECYCLE_HELPER).equals(helperImage));
 const matches = currentLifecycleTestSources({physical, git}).filter(row => row.ref.path === path);
 assert.equal(matches.length, 1);
 const [{beforeSpec, afterSpec, ref: current}] = matches;
 assert.ok(beforeSpec.equals(after));
 assert.deepEqual(git(['log', '--format=%H', '--reverse', proof.commit + '..HEAD', '--', path])
  .toString().trim().split('\n'), LIFECYCLE_COMMITS);
 // commit, after and bytes keep the no-op test identity; current names the working file.
 return {commit: proof.commit, after: proof.after, bytes: after, receipt: {...NOOP_PACKET},
  laterCommits: [...LIFECYCLE_COMMITS], current, currentBytes: afterSpec,
  helper: {path: LIFECYCLE_HELPER, sha256: hash(helperImage), bytes: helperImage.length}};
}

export function autocompleteCurrentSpecSourceSuccessor({root,read,line}){
 assert.equal(line,'main');assert.equal(typeof read,'function');
 const physical=p=>readEvidenceMember(root,p),env={PATH:process.env.PATH,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};
 const git=args=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,maxBuffer:1024*1024});
 const check=(bytes,ref)=>{assert.equal(hash(bytes),ref.sha256);assert.equal(bytes.length,ref.bytes);};
 assert.ok(physical(SELF).equals(image));const packetRaw=physical(PACKET.path);check(packetRaw,PACKET);const packet=JSON.parse(packetRaw);
 assert.equal(packet.schema_version,1);assert.equal(packet.role,'main-autocomplete-current-spec-source-successor');assert.equal(packet.line,line);assert.equal(packet.path,path);assert.equal(packet.base_head,'a796c018da3023e916b37088917f6adca56fbc9d');
 assert.equal(packet.historical_packet_rewritten,false);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.actual_native_or_packed_execution_qualified,false);assert.equal(packet.g11_claim,'not-passed');
 assert.deepEqual(packet.steps.map(s=>s.commit),commits);git(['merge-base','--is-ancestor',packet.base_head,'HEAD']);
 let expected=packet.before,prior=null;
 assert.deepEqual(expected,{path,sha256:'2610d311569c9a6fdb063dc0652b423414622cf1370b2434f13ba86070293236',bytes:152212});
 for(const step of packet.steps){
  assert.equal(git(['rev-list','--parents','-n','1',step.commit]).toString().trim(),step.commit+' '+step.parent);
  git(['merge-base','--is-ancestor',step.commit,packet.base_head]);
  assert.deepEqual(step.before,expected);assert.equal(step.before.path,path);assert.equal(step.after.path,path);
  const before=git(['show',step.parent+':'+path]),after=git(['show',step.commit+':'+path]);check(before,step.before);check(after,step.after);if(prior)assert.ok(prior.equals(before));
  assert.equal(hash(git(['diff','--full-index','--no-ext-diff','--no-textconv',step.parent,step.commit,'--',path])),step.patch_sha256);
  expected=step.after;prior=after;
 }
 assert.deepEqual(expected,packet.after);
 assert.equal(expected.sha256,'b831b4d3ac6f17f0a9de9d0cd5594f6154ab5fe2b479e9a3b5289dbc1aeed1b6');
 const motionRaw=physical(MOTION_PACKET.path);
 check(motionRaw,MOTION_PACKET);
 const motion=JSON.parse(motionRaw);
 assert.equal(motion.schema_version,1);
 assert.equal(motion.role,'current-inventory-late-support-source-successor');
 assert.equal(motion.source_only,true);
 assert.equal(motion.historical_programs_executed,false);
 assert.equal(motion.artifact_or_audit_admission_granted,false);
 assert.equal(motion.g11_claim,'not-passed');
 const matches=motion.transitions.filter(step=>step.path===path);
 assert.equal(matches.length,1);
 const step=matches[0];
 assert.equal(step.source_commit,MOTION_COMMIT);
 assert.equal(step.after.path,path);
 assert.deepEqual(step.before,expected);
 assert.equal(git(['rev-list','--parents','-n','1',MOTION_COMMIT]).toString().trim(),
  MOTION_COMMIT+' '+step.source_parent);
 const before=git(['show',step.source_parent+':'+path]);
 const after=git(['show',MOTION_COMMIT+':'+path]);
 assert.ok(before.equals(prior));
 const providerLine='      providers: [LEGACY_NOOP_ANIMATIONS],\n';
 const marker=Buffer.from("describe('autocomplete content-query lifecycle', () => {\n  beforeEach(async () => {\n    await TestBed.configureTestingModule({\n      imports: [CommonModule, MatLegacyAutocompleteModule, NoopAnimationsModule],\n");
 const start=before.indexOf(marker);
 assert.ok(start>=0);
 assert.equal(before.indexOf(marker,start+1),-1);
 const offset=start+marker.length;
 assert.deepEqual(step.edits,[{offset,before:'',after:providerLine}]);
 assert.ok(Buffer.concat([before.subarray(0,offset),Buffer.from(providerLine),before.subarray(offset)]).equals(after));
 check(after,step.after);
 const noop = verifyAutocompleteNoopTestSource({physical, git, expected: step.after});
 assert.deepEqual(git(['log','--format=%H','--reverse',packet.base_head+'..HEAD','--',path]).toString().trim().split('\n'),
  [MOTION_COMMIT, noop.commit, ...noop.laterCommits]);
 const bound=[{path:SELF,sha256:hash(image),bytes:image.length},{...PACKET},{...MOTION_PACKET},noop.receipt,noop.helper,noop.current];
 const assertCurrent=()=>{assert.ok(physical(SELF).equals(image));for(const ref of bound){const before=physical(ref.path),provided=read(ref.path);assert.ok(Buffer.isBuffer(provided)&&before.equals(provided),'nonphysical current autocomplete source');check(before,ref);assert.ok(before.equals(physical(ref.path)));}
  for(const ref of bound)check(physical(ref.path),ref);
  assert.ok(physical(SELF).equals(image));};
 assertCurrent();return {before:{...packet.before},motion_before:{...expected},motion_after:{...step.after},
  noop_after:{...noop.after},after:{...noop.current},bound:structuredClone(bound),assertCurrent};
}
