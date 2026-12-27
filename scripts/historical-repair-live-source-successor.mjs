/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Exact live source successors; no product, audit, or release qualification. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual,types} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {currentAuthoredTabSourceSuccessor} from './current-authored-tab-source-successor.mjs';
import {currentInventorySourceSubject} from './current-inventory-source-subject.mjs';
import {lazyMenuSourcePacket, lazyMenuSourceTransition} from './main-lazy-menu-historical-source.mjs';
import {retainedLandscapeProgramSource} from './retained-landscape-program-source.mjs';
const SELF='scripts/historical-repair-live-source-successor.mjs',image=readFileSync(fileURLToPath(import.meta.url));
const landscapeJudgment='scripts/autocomplete-landscape-source-judgment.mjs';
const refs=[{path:'compatibility/rc/historical-repair-live-signature-v1.json',sha256:'d27970b1fd18bd836dc9dcb0e0382fbc7fde0f568ab3f1738049364925519efa',bytes:8907},{path:'compatibility/rc/historical-repair-live-tab-v1.json',sha256:'0bc2de86807a4a84e2309e89bd8e9bac2111586fe2ddb8bc6780fa77c4c45a72',bytes:3444},{path:'compatibility/rc/historical-repair-live-form-v1.json',sha256:'5a3b9139f2916d38c8bce7d3305c284abd501df137ddec7c2d469d78ce17c268',bytes:4563},{path:'compatibility/rc/historical-repair-live-authored-v1.json',sha256:'e0b1e0c866e73f4f4c9913a9bfe6c464570fa3e59baa4de64b6bb8d2f0bd6dfe',bytes:1350},{path:'compatibility/rc/historical-repair-live-support-v1.json',sha256:'56143085774346f181a39979548a161cf5a046df09a8ad293d4ef4d90349f70c',bytes:10894}];
const authoredEpochRef={path:'compatibility/rc/historical-repair-current-authored-epoch-v2.json',sha256:'e2eac35640d71702061190150125e0ec149d02c88ea520e23dba37813e568f31',bytes:10342};
const retainedProductRef={path:'compatibility/rc/historical-repair-retained-product-signature-source-v1.json',
 sha256:'e0b7230ccafbfee08a2be0f913235a599abea253794f19aa1ef620cdf9ab85ed',bytes:4948};
const retainedCallerRef={path:'compatibility/rc/historical-repair-retained-caller-sources-v1.json',
 sha256:'2d0f9c08cc429816a7356cdd91d4c21276da5a258da4371e623114b9f8fbc3a8',bytes:36997};
const liveA11yRef = {path: 'compatibility/rc/historical-repair-a11y-caller-current-source-v2.json',
 sha256: '7675ce46ebe31b21b363e57435c8fe17f34848acc914220d8f8cfded9ebdbc53', bytes: 3271};
const formFieldA11yRef = {path: 'compatibility/rc/historical-repair-a11y-caller-current-source-v3.json',
 sha256: 'd3d82a9c974b2760084c2e1ae51b0332dd28ee4a4153d9723ce013d962fe2a5f', bytes: 3277};
const hash=b=>createHash('sha256').update(b).digest('hex'),same=(a,b)=>Buffer.isBuffer(b)&&a.equals(b),exact=(b,r)=>{assert.equal(hash(b),r.sha256,r.path);assert.equal(b.length,r.bytes,r.path);};
function replay(before,edits){let at=0,parts=[];assert.ok(Array.isArray(edits));for(const e of edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=at&&typeof e.before==='string'&&typeof e.after==='string'&&e.before!==e.after);const old=Buffer.from(e.before);assert.ok(same(before.subarray(e.offset,e.offset+old.length),old));parts.push(before.subarray(at,e.offset),Buffer.from(e.after));at=e.offset+old.length;}return Buffer.concat([...parts,before.subarray(at)]);}
// Compare the registered historical support bytes while the caller independently
// binds and sweeps the continued physical image.
export function assertHistoricalLiveSupportComparison(prior,ref,comparison){
 assert.ok(Buffer.isBuffer(prior));assert.equal(typeof comparison,'function');assert.ok(same(prior,comparison(ref)),'historical live support comparison mismatch');
}
// The live owner also retains its pre-tab identity; the tab owner authenticates
// every later identity and owns its callback and reentry guards.
export function qualifyHistoricalLiveAuthored(ref,authoredTab,oldest,sweep){
 const original=Object.getOwnPropertyDescriptors(ref);
 let result;
 if(ref.sha256===oldest.sha256){assert.equal(ref.path,oldest.path);if(Object.hasOwn(ref,'bytes'))assert.equal(ref.bytes,oldest.bytes);const current=authoredTab.qualify(authoredTab.before);result={path:current.path,sha256:current.sha256,...(Object.hasOwn(ref,'bytes')?{bytes:current.bytes}:{})};}
 else result=authoredTab.qualify(ref);
 assert.ok(result);sweep();assert.deepEqual(Object.getOwnPropertyDescriptors(ref),original,'historical live authored reference changed');return result;
}
/** Bind the single producer change that recorded the pseudo-checkbox motion source successor. */
const motionPacket=Object.freeze({path:'compatibility/rc/a11y-caller-current-source-continuation-main-v5.json',
   sha256:'c638899b112ab4d2da5756ca87f8383671ce00e9377ad41fee3c3fd1131c2beb',bytes:1686});
// Only the owned mode lookup became conditional. The MediaMatcher import,
// query, fallback and their position after Material's configuration are fixed.
export function checkMotionProviderEdits(archived,current) {
 let text=archived.toString('utf8');
 for(const [old,next] of [
  ['function getLegacyAnimationsState()', 'function getLegacyAnimationsState(includeModeToken = true)'],
  ['if (inject(LEGACY_ANIMATION_MODE,', 'if (includeModeToken && inject(LEGACY_ANIMATION_MODE,'],
  ['function legacyAnimationsDisabled()', 'function legacyAnimationsDisabled(includeModeToken = true)'],
  ['return getLegacyAnimationsState() !==', 'return getLegacyAnimationsState(includeModeToken) !=='],
 ]) {
  assert.equal(text.split(old).length,2);
  text=text.replace(old,next);
 }
 assert.ok(same(Buffer.from(text),current),'unexpected legacy motion edit');
}
export function currentMotionProvider({git,physical,commit,archived}) {
 const raw=physical(motionPacket.path);
 exact(raw,motionPacket);
 const {transitions,source_commit}=JSON.parse(raw);
 const {before,after,commits}=transitions[0];
 assert.deepEqual(before,archived);
 assert.equal(after.path,before.path);
 assert.equal(commits.at(-1),source_commit);
 const original=git(['show',commit+':'+before.path]);
 exact(original,before);
 assert.deepEqual(git(['log','--format=%H','--reverse',commit+'..HEAD','--',before.path])
  .toString().trim().split('\n'),commits);
 exact(git(['show',source_commit+':'+after.path]),after);
 const current=physical(after.path);
 exact(current,after);
 checkMotionProviderEdits(original,current);
 return after;
}
export function historicalLiveA11yMotion({git, physical, previous}) {
 const programs = [
  ['scripts/a11y-caller-contracts.mjs', '070651afd4318c1c62ba8a0123df34f242e719b3747b8d431193f44b121b090a', 18994,
   '4f5cb73a5b318d43f5bab0283f7f80b8e08759894778cde51b54ad7823c22582'],
  ['scripts/a11y-caller-reviews.mjs', '70625bcd1495ba836c487d5fb97ea1d98f7d2342993cbc13b57c0e5e6d81f3ea', 5895,
   'c2fabea6ffad3106a6a38787a08e50f5fc9a3b08ef7b931819f209f7b073e0a6'],
  ['scripts/a11y-caller-runtime-evidence.mjs', '3ed8e567e81a2cf411f5c3017f386fa36162202480f1d3378b231667ccd7335e', 8947,
   '768934ee659dce4474d020ef70dc12d7be69126c4e0f8429647f140c28e66f19'],
  ['scripts/a11y-caller-type-evidence.mjs', '2e70d8bc89ed56dda8d11393542f2c494a4a4c9f386bfb05182cc4b514eb9e75', 7948,
   '5f615272cac6ca0682a6c1dfc9b6e374224b99e76368c157ed46734997037031'],
 ];
 const support = [
  motionPacket,
  {path:'compatibility/rc/a11y-caller-current-source-review-main-v5.json',
   sha256:'ce10bf276bc1732d5e473693ae16bad34f50b01091141c99327a50417ddd80f4',bytes:285546},
  {path:'compatibility/rc/a11y-caller-public-types-current-main-v5.json',
   sha256:'6d5bdcdc5c862010247370f6d7121653ad0886f65384c6b4e2512d66eb58eaab',bytes:143164},
  {path:'compatibility/rc/a11y-caller-runtime-current-main-v5.json',
   sha256:'0fc549e864430e487c96b6f1af281344bff4660808563a85bf08899c3123a4f8',bytes:127152},
 ];
 assert.deepEqual([...previous.keys()].sort(), programs.map(([path]) => path));
 const commits = new Set();
 const after = new Map(programs.map(([path, sha256, bytes, patch]) => {
  const prior = previous.get(path), ref = {path, sha256, bytes};
  const commit = git(['log','--format=%H',prior.commit+'..HEAD','--',path]).toString().trim();
  assert.match(commit,/^[0-9a-f]{40}$/,'expected one committed a11y motion transition for ' + path);
  const [saved, parent, ...others] = git(['rev-list','--parents','-n','1',commit]).toString().trim().split(' ');
  assert.equal(saved, commit);
  assert.match(parent,/^[0-9a-f]{40}$/);
  assert.deepEqual(others, []);
  exact(git(['show',parent+':'+path]), prior);
  exact(git(['show',commit+':'+path]), ref);
  assert.equal(hash(git(['diff','--binary','--full-index','--no-ext-diff','--no-textconv',parent,commit,'--',path])), patch);
  exact(physical(path), ref);
  commits.add(commit);
  return [path, ref];
 }));
 assert.equal(commits.size, 1);
 const [commit] = commits;
 for (const ref of support) {
  exact(git(['show',commit+':'+ref.path]), ref);
  exact(physical(ref.path), ref);
 }
 return {commit, after, support};
}
export function historicalRepairLiveSourceSuccessor({root}){
 const physical=p=>readEvidenceMember(root,p),bound=new Map(),authoredTab=currentAuthoredTabSourceSuccessor({root}),sourceRouting=currentInventorySourceSubject({root});
 const landscape=retainedLandscapeProgramSource({root});
 const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
 const git=args=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,maxBuffer:8*1024*1024});
 const continuationRef={path:'compatibility/rc/historical-repair-live-physical-continuation-v1.json',sha256:'d7fdc4bfb4b5c3495b489244fc053d9b1de724a50602ec543d084418e033c2c4',bytes:15237},continuationRaw=physical(continuationRef.path);exact(continuationRaw,continuationRef);const continuation=JSON.parse(continuationRaw);
 assert.equal(continuation.schema_version,1);assert.equal(continuation.role,'finite-historical-repair-live-physical-continuation');assert.equal(continuation.source_only,true);assert.equal(continuation.historical_programs_executed,false);assert.equal(continuation.artifact_or_audit_admission_granted,false);assert.equal(continuation.g11_claim,'not-passed');
 const expected=[['projects/ngx-material-legacy/legacy-tabs/internal/tab-nav-bar-base.ts',['89c5be9ff19f10760112dedf15b11273dcdb3f33','ceb5ab6ff0b910436768384a622299f4b01d2da3']],['projects/ngx-material-legacy/legacy-form-field/form-field.ts',['7e9ecb0a8fe31d44c1f37b8a509fc58c6ab705ad','ceb5ab6ff0b910436768384a622299f4b01d2da3']],['tests/form-field-subscript-motion/manual-probe.mjs',['7e9ecb0a8fe31d44c1f37b8a509fc58c6ab705ad']],['scripts/authored-additional-use-baseline.mjs',['5d366f7a97e96dffa390d3b4da102e7d113066bf']],['scripts/form-field-retired-use.mjs',['5d366f7a97e96dffa390d3b4da102e7d113066bf']],['compatibility/rc/api/export-name-allowlist.json',['ceb5ab6ff0b910436768384a622299f4b01d2da3']]];
 assert.deepEqual(continuation.groups.map(g=>[g.path,g.steps.map(s=>s.commit)]),expected);
 const fieldChecksRef = {path: 'compatibility/rc/historical-repair-live-form-field-checks-source-v1.json',
  sha256: '2a56f2981451c185c561bd769e1d9ba93b59afa0aab4551ee1ff69d494e46aab', bytes: 6522};
 const fieldChecksRaw = physical(fieldChecksRef.path);
 exact(fieldChecksRaw, fieldChecksRef);
 const fieldChecks = JSON.parse(fieldChecksRaw);
 assert.equal(fieldChecks.schema_version, 1);
 assert.equal(fieldChecks.role, 'historical-repair-live-form-field-checks-source-successor');
 for (const [key, value] of Object.entries({source_only: true, historical_programs_executed: false,
  historical_packets_rewritten: false, artifact_or_audit_admission_granted: false, g11_claim: 'not-passed'})) {
  assert.equal(fieldChecks[key], value);
 }
 assert.deepEqual(fieldChecks.previous, continuationRef);
 assert.deepEqual(fieldChecks.steps.map(step => step.path),
  ['scripts/authored-additional-use-baseline.mjs', 'scripts/form-field-retired-use.mjs']);
 const checksByPath = new Map();
 for (const step of fieldChecks.steps) {
  assert.equal(step.parent, 'd288fd592757b921a467f39417fc4eda80c857a7');
  assert.equal(step.commit, '067a4c5abca84d845bcc02f2485fdf5f5107511d');
  const group = continuation.groups.find(group => group.path === step.path);
  assert.deepEqual(step.before, group.steps.at(-1).after);
  checksByPath.set(step.path, step);
 }
 const peerStateRef={path:'compatibility/rc/current-main-form-field-peer-state-source-v1.json',
  sha256:'eb60d2315581378f403773c217e85139f6b021424a67d3623bbb63cec8a3125b',bytes:6316};
 const retiredFieldRef={path:'compatibility/rc/historical-repair-current-form-field-retirement-v1.json',
  sha256:'c41d1f46a47ae7522f3c27ef1d6d9523bde8126b903a7f3d7677aa49e7805ed3',bytes:3551};
 const packet=ref=>{const raw=physical(ref.path);exact(raw,ref);return JSON.parse(raw);};
 const peerState=packet(peerStateRef),retiredField=packet(retiredFieldRef);
 assert.equal(peerState.role,'finite-current-main-form-field-peer-state-source');
 assert.equal(retiredField.role,'main-historical-repair-current-form-field-retirement');
 for (const scope of [peerState,retiredField]) {
  assert.equal(scope.schema_version,1);
  assert.equal(scope.line,'main');
  assert.equal(scope.source_only,true);
  assert.equal(scope.historical_programs_executed,false);
 }
 assert.equal(peerState.release_admission_granted,false);
 assert.equal(retiredField.artifact_or_audit_admission_granted,false);
 const [field,fieldTemplate]=peerState.transitions;
 assert.deepEqual(peerState.transitions.map(row=>row.path),[
  'projects/ngx-material-legacy/legacy-form-field/form-field.ts',
  'projects/ngx-material-legacy/legacy-form-field/form-field.html']);
 const identity=({path,sha256,bytes})=>({path,sha256,bytes});
 const fieldStep={path:field.path,parent:peerState.parent,commit:peerState.commit,
  before:identity(field.before),after:identity(field.after),edits:field.edits};
 const labelRef = {path: 'compatibility/rc/current-main-form-field-label-lifetime-source-v1.json',
  sha256: '41bfe05abd0b264d32c95c667bb039413804227e3a9e3e48c83633df90e2910c', bytes: 1723};
 const label = packet(labelRef);
 assert.equal(label.schema_version, 1);
 assert.equal(label.line, 'main');
 assert.equal(label.source_only, true);
 assert.deepEqual(label.previous, peerStateRef);
 const labelFieldStep = {path: field.path, parent: label.parent, commit: label.commit,
  before: identity(label.transition.before), after: identity(label.transition.after), edits: label.transition.edits};
 assert.deepEqual(labelFieldStep.before, fieldStep.after);
 const controlFieldStep = {path: field.path, parent: '656409dc465f24ab15d09149ddf6480b78b25254',
  commit: '21fc54a5bad48d416edd8bfbbae4f1c92088ee77', before: labelFieldStep.after,
  after: {path: field.path, sha256: 'baf35eff18c74ab8e66b5ee19ef446394b24093d248db5888d042e8ce4dc6687', bytes: 30233},
  edits: [{offset: 15877, before: '',
   after: '      // The OnPush template also reads the label identity and empty state from the control.\n' +
    '      this._changeDetectorRef.markForCheck();\n'}]};
 const labelRetiredRef = {path: 'compatibility/rc/historical-repair-form-field-label-lifetime-retirement-source-v1.json', sha256: '2cf100015b49a1698a274aa5ea7e1b577aa8206baf733c6d75058c2281032e3b', bytes: 1752};
 const labelRetired = packet(labelRetiredRef);
 assert.equal(labelRetired.schema_version, 1);
 assert.equal(labelRetired.line, 'main');
 assert.equal(labelRetired.role, 'historical Form Field retirement source after projected-label repair');
 assert.equal(labelRetired.source_only, true);
 const labelRetiredStep = labelRetired.step;
 const retiredPath='scripts/form-field-retired-use.mjs';
 assert.deepEqual(retiredField.steps.map(step=>step.path),[retiredPath,retiredPath]);
 assert.equal(labelRetiredStep.path, retiredPath);
 assert.deepEqual(labelRetiredStep.before, retiredField.steps.at(-1).after);
 const retirementSteps = [...retiredField.steps, labelRetiredStep];
 for (const {path,parent,commits} of [
  {path:field.path,parent:fieldStep.parent,commits:[fieldStep.commit,labelFieldStep.commit,controlFieldStep.commit]},
  {path:retiredPath,parent:retiredField.steps[0].parent,commits:retirementSteps.map(step=>step.commit)},
 ]) assert.deepEqual(git(['log','--format=%H','--reverse',parent+'..HEAD','--',path]).toString().trim().split('\n'),commits);
 const templateBefore=git(['show',peerState.parent+':'+fieldTemplate.path]);
 const templateAfter=git(['show',peerState.commit+':'+fieldTemplate.path]);
 exact(templateBefore,fieldTemplate.before);
 exact(templateAfter,fieldTemplate.after);
 assert.ok(same(replay(templateBefore,fieldTemplate.edits),templateAfter));
 assert.ok(same(physical(fieldTemplate.path),templateAfter));
 const currentGroups = continuation.groups.map(group => {
  const step = checksByPath.get(group.path);
  const steps = [...group.steps];
  const retirement = authoredTab.retirementCheckTransition;
  if (step) steps.push(step);
  if (step && retirement.path === group.path) {
   assert.deepEqual(retirement.before, step.after);
   const inertBaseline=authoredTab.inertBaselineTransition;
   assert.deepEqual(inertBaseline.before,retirement.after);
   steps.push(retirement,inertBaseline);
  }
  if (group.path===field.path) steps.push(fieldStep,labelFieldStep,controlFieldStep);
  if (group.path===retiredPath) steps.push(...retirementSteps);
  return {...group, steps};
 });
 const histories = new Map();
 for (const group of currentGroups){let previous,previousCommit;const images=new Map();for(const step of group.steps){assert.equal(step.path,group.path);assert.equal(step.before.path,group.path);assert.equal(step.after.path,group.path);assert.equal(git(['rev-list','--parents','-n','1',step.commit]).toString().trim(),step.commit+' '+step.parent);if(previousCommit)git(['merge-base','--is-ancestor',previousCommit,step.parent]);git(['merge-base','--is-ancestor',step.commit,'HEAD']);const before=git(['show',step.parent+':'+step.path]),after=git(['show',step.commit+':'+step.path]);exact(before,step.before);exact(after,step.after);if(previous)assert.ok(same(before,previous));assert.ok(same(replay(before,step.edits),after));images.set(step.before.sha256,before);images.set(step.after.sha256,after);previous=after;previousCommit=step.commit;}assert.ok(same(physical(group.path),previous));histories.set(group.path,{group,images});}
 const project=ref=>{const history=histories.get(ref.path);if(!history)return null;const step=history.group.steps.find(s=>s.before.sha256===ref.sha256||s.after.sha256===ref.sha256);assert.ok(step,'unknown live continuation source');const known=step.before.sha256===ref.sha256?step.before:step.after;assert.deepEqual(ref,known);return history.group.steps.at(-1).after;};
 const comparison=ref=>{const history=histories.get(ref.path);if(!history)return physical(ref.path);project(ref);return Buffer.from(history.images.get(ref.sha256));};
 const add=historical=>{const ref=authoredTab.qualify(historical)??project(historical)??historical;const prior=bound.get(ref.path);if(prior){assert.deepEqual(prior,ref);return;}const bytes=physical(ref.path);exact(bytes,ref);bound.set(ref.path,{...ref});};
 add({path:SELF,sha256:hash(image),bytes:image.length});for(const r of refs)add(r);add(authoredEpochRef);add(continuationRef);add(fieldChecksRef);for(const ref of [...authoredTab.bound,...sourceRouting.bound,...landscape.bound])add(ref);
 add(peerStateRef);
 add(retiredFieldRef);
 add(labelRef);
 add(labelRetiredRef);
 add(identity(fieldTemplate.after));
 const [signature,tab,form,authored,support]=refs.map(r=>JSON.parse(physical(r.path)));
 assert.equal(signature.role,'current-tool-signature-differences-live-source-successor');assert.equal(tab.role,'current-tool-tab-nav-live-source-successor');assert.equal(form.role,'current-tool-matrix-reviewed-live-product-source-successor');assert.equal(authored.role,'historical-repair-live-authored-use-source-successor');assert.equal(support.role,'historical-repair-live-support-source-successor');for(const p of [signature,tab,form,authored,support]){assert.equal(p.schema_version,1);assert.equal(p.source_only,true);assert.equal(p.historical_programs_executed,false);assert.equal(p.artifact_or_audit_admission_granted,false);}
 assert.deepEqual(signature.steps.map(s=>s.source_commit),['87ba1a73bfb5fad632b7232a7ed0e98f2ad7ad14','66875e0e810e0b2b7173c05fe4597a1809e57374']);assert.equal(tab.source_parent,'66875e0e810e0b2b7173c05fe4597a1809e57374');assert.equal(tab.source_commit,'35807fe63d87c22bd18d04ac406cb457d9058645');assert.equal(form.form_field.parent,'d0b99b5b6975859ca4eff8aa55dd97e4dfeb4749');assert.equal(form.form_field.commit,'a798ff9c58cdd539f115eda00b7cdd898d035353');assert.equal(authored.source_parent,'4c29be143432bcb5b2ca99d4f83ca6ff162b4554');assert.equal(authored.source_commit,'547abe83d86c4682a173a6e01d2c783b6bb1d855');
 assert.equal(signature.steps.length,2);assert.deepEqual(signature.steps[0].after,signature.steps[1].before);assert.equal(tab.support.length,4);assert.equal(form.support.length,9);assert.equal(new Set(form.support.map(x=>x.path)).size,9);
 for(const r of [signature.steps[0].receipt,signature.steps[1].receipt,tab.receipt,form.receipt,...tab.support,...form.support,signature.steps[1].after,authored.after,...support.transitions.filter(x=>x.path!=='scripts/authored-additional-use-baseline.mjs').map(x=>x.steps.at(-1).after)])add(r);
 const transition=(parent,commit,before,after,edits)=>{assert.equal(before.path,after.path);assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);git(['merge-base','--is-ancestor',commit,'HEAD']);const old=git(['show',parent+':'+before.path]),next=git(['show',commit+':'+after.path]);exact(old,before);exact(next,after);assert.ok(same(replay(old,edits),next));return {old,next};};
 const sig=signature.steps.map(s=>transition(s.source_parent,s.source_commit,s.before,s.after,s.edits));assert.ok(same(sig[0].next,sig[1].old));assert.ok(same(sig[1].next,physical(signature.steps[1].after.path)));
 add(retainedProductRef);
 const retainedProduct = JSON.parse(physical(retainedProductRef.path));
 assert.equal(retainedProduct.schema_version, 1);
 assert.equal(retainedProduct.role, 'current-historical-retained-constructor-and-signature-source');
 assert.equal(retainedProduct.source_only, true);
 assert.equal(retainedProduct.historical_execution_reattributed, false);
 assert.equal(retainedProduct.g11_claim, 'not-passed');
 const productPaths = [
  'projects/ngx-material-legacy/legacy-snack-bar/internal/snack-bar-base.ts',
  'projects/ngx-material-legacy/legacy-tabs/ink-bar.ts',
 ];
 assert.deepEqual(retainedProduct.product_transitions.map(step => step.path), productPaths);
 assert.deepEqual(retainedProduct.product_transitions.map(step => step.commit), [
  'd7d9eb02c1eabae1b14ad1e7ce331c58ee333286', 'ceb5ab6ff0b910436768384a622299f4b01d2da3']);
 assert.deepEqual(retainedProduct.product_transitions.map(step => step.edits.length), [1, 3]);
 const retainedProductTransitions = retainedProduct.product_transitions.map(step => {
  const {path, parent, commit, before, after, edits} = step;
  assert.equal(before.path, path);
  assert.equal(after.path, path);
  assert.equal(git(['log', '--format=%H', parent + '..HEAD', '--', path]).toString().trim(), commit);
  const {next} = transition(parent, commit, before, after, edits);
  assert.ok(same(physical(path), next));
  add(after);
  return {before, after, accepted:[before, after]};
 });
 const motionProvider = retainedProduct.ink_bar_motion_provider;
 assert.equal(motionProvider.path, 'projects/ngx-material-legacy/legacy-core/internal/legacy-animations.ts');
 const liveMotionProvider=currentMotionProvider({git,physical,commit:retainedProduct.product_transitions[1].commit,archived:motionProvider});
 add(liveMotionProvider);
 const earlySignature = retainedProduct.earlier_signature;
 assert.equal(earlySignature.commit, '68606c1ee64a6f529ef71b4576cc13c7863dbc85');
 assert.deepEqual(earlySignature.after, signature.steps[0].before);
 const signatureEdge = transition(earlySignature.parent, earlySignature.commit, earlySignature.before,
  earlySignature.after, earlySignature.edits);
 assert.ok(same(signatureEdge.next, sig[0].old));
 const oldSignatures = JSON.parse(signatureEdge.old), nextSignatures = JSON.parse(signatureEdge.next);
 const {added_signature: addedSignature} = earlySignature;
 assert.ok(addedSignature.startsWith('legacy-table/primary/'));
 const previousDifferences = nextSignatures.differences.filter(row => row.symbol_id !== addedSignature);
 assert.equal(nextSignatures.differences.length, previousDifferences.length + 1);
 assert.deepEqual({...nextSignatures, differences: previousDifferences}, oldSignatures);
 add(retainedCallerRef);
 const callers = JSON.parse(physical(retainedCallerRef.path));
 assert.equal(callers.schema_version, 1);
 assert.equal(callers.role, 'main-current-historical-repair-caller-source-bindings');
 assert.equal(callers.source_only, true);
 assert.equal(callers.historical_execution_reattributed, false);
 assert.equal(callers.g11_claim, 'not-passed');
 const callerPaths = [
  'compatibility/f10/authored-use-reviews/layout-service-callers.json',
  'compatibility/f10/authored-use-reviews/portal-caller-roles.json',
  'compatibility/rc/layout-service-caller-roles-prior.json.gz',
  'compatibility/rc/portal-caller-roles-prior.json.gz',
  'scripts/a11y-caller-contracts.mjs', 'scripts/a11y-caller-reviews.mjs',
  'scripts/a11y-caller-runtime-evidence.mjs', 'scripts/a11y-caller-type-evidence.mjs',
  'scripts/layout-service-caller-roles.mjs', 'scripts/portal-caller-roles.mjs', 'tests/test_menu_focus_runtime.py',
 ];
 assert.deepEqual(callers.steps.map(step => step.path), callerPaths);
 add(liveA11yRef);
 const liveA11y = JSON.parse(physical(liveA11yRef.path));
 assert.equal(liveA11y.schema_version, 1);
 assert.equal(liveA11y.role, 'main-current-accessibility-caller-source-continuation');
 assert.deepEqual(liveA11y.predecessor, retainedCallerRef);
 assert.equal(liveA11y.source_only, true);
 assert.equal(liveA11y.historical_execution_reattributed, false);
 assert.equal(liveA11y.g11_claim, 'not-passed');
 assert.equal(liveA11y.parent, 'fe19811e9caf0979d30ee440d84a8bcaa06de1bb');
 assert.equal(liveA11y.commit, 'e96ea4c762a7e5ae01817b5e07e84ee8302a98c6');
 assert.equal(git(['rev-list', '--parents', '-n', '1', liveA11y.commit]).toString().trim(),
  liveA11y.commit + ' ' + liveA11y.parent);
 git(['merge-base', '--is-ancestor', liveA11y.commit, 'HEAD']);
 const activeA11yPaths = callerPaths.filter(path => path.startsWith('scripts/a11y-caller-'));
 assert.deepEqual(liveA11y.steps.map(step => step.before.path), activeA11yPaths);
 assert.deepEqual(liveA11y.support.map(ref => ref.path), [
  'compatibility/rc/a11y-caller-current-source-continuation-main-v2.json',
  'compatibility/rc/a11y-caller-current-source-review-main-v2.json',
  'compatibility/rc/a11y-caller-public-types-current-main-v2.json',
  'compatibility/rc/a11y-caller-runtime-current-main-v2.json',
 ]);
 for (const ref of liveA11y.support) {
  exact(git(['show', liveA11y.commit + ':' + ref.path]), ref);
  add(ref);
 }
 add(formFieldA11yRef);
 const formFieldA11y = JSON.parse(physical(formFieldA11yRef.path));
 assert.equal(formFieldA11y.schema_version, 1);
 assert.equal(formFieldA11y.role, 'main-current-accessibility-caller-form-field-continuation');
 assert.deepEqual(formFieldA11y.predecessor, liveA11yRef);
 assert.equal(formFieldA11y.source_only, true);
 assert.equal(formFieldA11y.historical_execution_reattributed, false);
 assert.equal(formFieldA11y.g11_claim, 'not-passed');
 assert.equal(git(['rev-list', '--parents', '-n', '1', formFieldA11y.commit]).toString().trim(),
  formFieldA11y.commit + ' ' + formFieldA11y.parent);
 git(['merge-base', '--is-ancestor', liveA11y.commit, formFieldA11y.parent]);
 git(['merge-base', '--is-ancestor', formFieldA11y.commit, 'HEAD']);
 assert.deepEqual(formFieldA11y.steps.map(step => step.before.path), activeA11yPaths);
 assert.deepEqual(formFieldA11y.support.map(ref => ref.path), liveA11y.support.map(ref => ref.path.replace('-v2.json', '-v3.json')));
 for (const ref of formFieldA11y.support) {
  exact(git(['show', formFieldA11y.commit + ':' + ref.path]), ref);
  add(ref);
 }
 const liveA11ySteps = new Map(liveA11y.steps.map(step => [step.before.path, step]));
 const formFieldA11ySteps = new Map(formFieldA11y.steps.map(step => [step.before.path, step]));
 const dialogSelectContracts = {
  parent:'368d2f234535e1e01118c0836b0dae4a62a7ccc2',
  commit:'3c2c33aec3a0bbdb80f876135f68e5db286786b4',
 };
 const dialogSelectRef = {
  path:'compatibility/rc/a11y-caller-current-source-continuation-main-v4.json',
  sha256:'2a06a887131785f08e505eceda5c17a3cc68aa6a36d2aadc296ad12b6b7f83ef',bytes:2125,
 };
 const dialogSelectTypes = '6a0a40af6fd1844ab3fa68e54602af6d2d9088f9';
 const dialogSelectRuntime = 'a8a636f152f36f9263a5dc05f1cdfaef5f1de2f6';
 const dialogSelectEpochs = [
  {...dialogSelectContracts,
   programs:[{path:'scripts/a11y-caller-contracts.mjs',
    sha256:'9b571348b18c88b4bff7d75322465f400b0419b03ad187465c9dc3fd03753354',bytes:17168,
    patch_sha256:'88ea7a3e8bc8c7c5099be0bbb2986a02ffa56fb6efabad467cac4197163ecd70'}],
   support:[dialogSelectRef]},
  {parent:dialogSelectContracts.commit,commit:dialogSelectTypes,
   programs:[{path:'scripts/a11y-caller-type-evidence.mjs',
    sha256:'91e0c60713510bfda38c4373a34027a26387244dca9f2910cd95c33d6d2f49d2',bytes:7461,
    patch_sha256:'caff5beca68cea1a12e09719bc3f2ac57eefcee11ba0cbea59825565c756bac5'}],
   support:[{path:'compatibility/rc/a11y-caller-public-types-current-main-v4.json',
    sha256:'d852950de956d1ee6971a14a24f972c78efb253226490ed257280bf3669f443b',bytes:142981}]},
  {parent:dialogSelectTypes,commit:dialogSelectRuntime,
   programs:[
    {path:'scripts/a11y-caller-reviews.mjs',
     sha256:'c7a657d43cb33c687acaa15883b16eea4d1e65e52a875bfa58756ccf37e0520d',bytes:5314,
     patch_sha256:'79b3681649504437197804b002a936ae7cf2f9205ddcf640dcbeb9b4a940dabf'},
    {path:'scripts/a11y-caller-runtime-evidence.mjs',
     sha256:'fece6bf75ca2a59e277d14cd8de92ca00c83ce52fe379fce5e981f5aa0c9dc3c',bytes:8355,
     patch_sha256:'ebe2e64f8dcb9703feab5a41980093f8bd8bb1ec93b9aaf5686fb4e65733b32b'},
   ],
   support:[
    {path:'compatibility/rc/a11y-caller-current-source-review-main-v4.json',
     sha256:'a617817831251d985c13ef81ac95a86fb388e979094b365f90e6f39c51eb476e',bytes:285546},
    {path:'compatibility/rc/a11y-caller-runtime-current-main-v4.json',
     sha256:'9bcc6fd9f880316db7a0e5fa4e58e9f8d90b934dcc4cedee2d62453e3ba8fdb9',bytes:127365},
   ]},
 ];
 git(['merge-base','--is-ancestor',formFieldA11y.commit,dialogSelectContracts.parent]);
 git(['merge-base','--is-ancestor',dialogSelectRuntime,'HEAD']);
 const dialogSelectSteps = new Map();
 for(const {parent,commit,programs,support} of dialogSelectEpochs){
  assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
  for(const ref of support){
   exact(git(['show',commit+':'+ref.path]),ref);
   add(ref);
  }
  for(const ref of programs)dialogSelectSteps.set(ref.path,{...ref,parent,commit});
 }
 assert.deepEqual([...dialogSelectSteps.keys()].sort(),[...activeA11yPaths].sort());
 const dialogSelectPacket=JSON.parse(physical(dialogSelectRef.path));
 assert.equal(dialogSelectPacket.schema_version,1);
 assert.equal(dialogSelectPacket.line,'main');
 assert.equal(dialogSelectPacket.role,'a11y-current-dialog-and-select-source-successor');
 const priorDialogSelect=formFieldA11y.support[0];
 assert.deepEqual(dialogSelectPacket.predecessor,{path:priorDialogSelect.path,sha256:priorDialogSelect.sha256});
 const motion=historicalLiveA11yMotion({git,physical,previous:dialogSelectSteps});
 for(const ref of motion.support)add(ref);
 const motionPacket = JSON.parse(physical(motion.support[0].path));
 assert.equal(motionPacket.role,'a11y-current-pseudo-checkbox-motion-source-successor');
 assert.deepEqual(motionPacket.predecessor,{path:dialogSelectRef.path,sha256:dialogSelectRef.sha256});
 const blobId = raw => createHash('sha1').update('blob ' + raw.length + '\0').update(raw).digest('hex');
 const callerTransitions = callers.steps.map(({path, parent, commit, before, after, patch_sha256}) => {
  assert.equal(before.path, path);
  assert.equal(after.path, path);
  const latest = liveA11ySteps.get(path);
  const predecessor = latest ? liveA11y.parent : 'HEAD';
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  assert.equal(git(['log', '--format=%H', parent + '..' + predecessor, '--', path]).toString().trim(), commit);
  const archived = git(['show', parent + ':' + path]), live = git(['show', commit + ':' + path]);
  exact(archived, before);
  exact(live, after);
  if (path.endsWith('.json.gz')) {
   // Git versions may select different compression or delta encodings for the
   // same binary edit. Verify the modes and complete committed blob identities.
   const delta = git(['diff-tree', '-r', '--no-commit-id', '--raw', '--no-renames', '--abbrev=40',
    parent, commit, '--', path]);
   assert.equal(delta.toString(), `:100644 100644 ${blobId(archived)} ${blobId(live)} M\t${path}\n`);
  } else {
   assert.equal(hash(git(['diff', '--binary', '--full-index', '--no-ext-diff', '--no-textconv', parent, commit, '--', path])),
    patch_sha256);
  }
  if (latest) {
   assert.deepEqual(latest.before, after);
   assert.equal(latest.after.path, path);
   const {parent: activeParent, commit: activeCommit} = liveA11y;
   assert.equal(git(['log', '--format=%H', activeParent + '..' + formFieldA11y.parent, '--', path]).toString().trim(), activeCommit);
   assert.ok(same(git(['show', activeParent + ':' + path]), live));
   exact(git(['show', activeCommit + ':' + path]), latest.after);
   assert.equal(hash(git(['diff', '--binary', '--full-index', '--no-ext-diff', '--no-textconv',
    activeParent, activeCommit, '--', path])), latest.patch_sha256);
   const current = formFieldA11ySteps.get(path);
   assert.deepEqual(current.before, latest.after);
   assert.equal(current.after.path, path);
   const continued=dialogSelectSteps.get(path);
   assert.ok(continued);
   assert.equal(git(['log','--format=%H','--reverse',formFieldA11y.parent+'..HEAD','--',path])
    .toString().trim(),[formFieldA11y.commit,continued.commit,motion.commit].join('\n'));
   exact(git(['show', formFieldA11y.parent + ':' + path]), current.before);
   exact(git(['show', formFieldA11y.commit + ':' + path]), current.after);
   assert.equal(hash(git(['diff', '--binary', '--full-index', '--no-ext-diff', '--no-textconv',
    formFieldA11y.parent, formFieldA11y.commit, '--', path])), current.patch_sha256);
   const next=identity(continued);
   exact(git(['show',continued.parent+':'+path]),current.after);
   exact(git(['show',continued.commit+':'+path]),next);
   assert.equal(hash(git(['diff','--binary','--full-index','--no-ext-diff','--no-textconv',
    continued.parent,continued.commit,'--',path])),continued.patch_sha256);
   const motionNext=motion.after.get(path);
   add(motionNext);
   return {before,after:motionNext,accepted:[before,after,latest.after,current.after,next,motionNext]};
  }
  assert.ok(same(physical(path), live));
  add(after);
  return {before, after, accepted:[before, after]};
 });
 const roleKey = ({file, module, symbol}) => JSON.stringify([file, module, symbol]);
 const callerReviewKeys = callerPaths.slice(0, 2).flatMap(path =>
  JSON.parse(physical(path)).reviews.map(roleKey));
 assert.equal(callerReviewKeys.length, 38);
 assert.deepEqual(callers.reviewed_current_roles.map(row => JSON.stringify(row.key)), callerReviewKeys);
 const ledgers = new Map([
  'compatibility/f10/authored-dependency-dispositions.json',
  'compatibility/f10/authored-dependency-current-dispositions.json',
 ].map(path => [path, JSON.parse(physical(path)).symbol_uses]));
 const autocompleteChange={path:'compatibility/rc/qualification/main-current-autocomplete-control-value-roles-v1.json',
  sha256:'a8366c45d1367fd0be59389c7e13c8bcaca31fafe7996febf67a3e9e1d87b80c',bytes:5822};
 const layoutReview={path:'compatibility/f10/authored-use-reviews/main-current-autocomplete-control-value-roles-v1.json',
  sha256:'6c44a3937c717c88d8ab689122e768472d221b748f7a738aa2a7fcc8bba53bcc',bytes:4671};
 const portalReview={path:'compatibility/f10/authored-use-reviews/main-frozen-autocomplete-value-write-roles-v1.json',
  sha256:'77691750dfbd7c467d00ee125197b9ddc69120463e6823a14cac11fc0297ffd1',bytes:130373};
 const valueWrite=packet(autocompleteChange),autoPath=valueWrite.source_after.path;
 assert.equal(valueWrite.line,'main');
 assert.equal(autoPath,'projects/ngx-material-legacy/legacy-autocomplete/internal/autocomplete-trigger-base.ts');
 assert.equal(valueWrite.source_before.path,autoPath);
 const autoParent=git(['rev-parse',valueWrite.source_commit+'^']).toString().trim();
 exact(git(['show',autoParent+':'+autoPath]),valueWrite.source_before);
 exact(git(['show',valueWrite.source_commit+':'+autoPath]),valueWrite.source_after);
 assert.equal(git(['log','--format=%H',autoParent+'..HEAD','--',autoPath]).toString().trim(),valueWrite.source_commit);
 assert.equal(git(['diff','--full-index','--no-ext-diff','--no-textconv',autoParent,valueWrite.source_commit,'--',autoPath])
  .toString(),valueWrite.source_change);
 for (const ref of [autocompleteChange,layoutReview,portalReview,valueWrite.source_after]) add(ref);
 const currentRoles=new Map([
  [roleKey({file:autoPath.slice('projects/ngx-material-legacy/'.length),module:'@angular/cdk/layout',symbol:'BreakpointObserver'}),layoutReview],
  [roleKey({file:autoPath.slice('projects/ngx-material-legacy/'.length),module:'@angular/cdk/layout',symbol:'Breakpoints'}),layoutReview],
  [roleKey({file:autoPath.slice('projects/ngx-material-legacy/'.length),module:'@angular/cdk/portal',symbol:'TemplatePortal'}),portalReview],
 ]);
 const dialogPath = 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts';
 const dialogSource = authoredTab.bound.find(ref => ref.path === dialogPath);
 const dialogReview = authoredTab.bound.find(ref =>
  ref.path === 'compatibility/f10/authored-use-reviews/dialog-inert-focus-current-v1.json');
 const dialogRoles = new Set(['BasePortalOutlet', 'CdkPortalOutlet', 'ComponentPortal', 'DomPortal',
  'TemplatePortal'].map(symbol => roleKey({
  file: dialogPath.slice('projects/ngx-material-legacy/'.length), module: '@angular/cdk/portal', symbol,
 })));
 const dialogDecisions = new Map(packet(dialogReview).reviews.map(row => [roleKey(row), row]));
 const menuPath='projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts';
 const menuRole=roleKey({file:menuPath.slice('projects/ngx-material-legacy/'.length),
  module:'@angular/cdk/portal',symbol:'TemplatePortal'});
 const menuReview=sourceRouting.bound.find(ref=>ref.path==='compatibility/f10/authored-use-reviews/main-current-lazy-menu-timing-v1.json');
 assert.ok(menuReview);
 const menuCaller=lazyMenuSourceTransition({physical,git},menuPath);
 const menuDecision=packet(menuReview);
 assert.equal(menuDecision.source_commit,menuCaller.source_commit);
 assert.deepEqual(menuDecision.transition,lazyMenuSourcePacket);
 const menuDecisions=menuDecision.reviews.filter(row=>roleKey(row)===menuRole);
 assert.equal(menuDecisions.length,1);
 const continuedRoles=new Set();
 const continuedDialogRoles = new Set();
 let continuedMenuRole=false;
 let matchedHistoricalMediaMatcher=false;
 for (const role of callers.reviewed_current_roles) {
  const {ledger, old_report: oldReport, review, current_source_sha256: currentSha} = role;
  const identity = JSON.stringify(role.key);
  const row = ledgers.get(ledger)?.find(item => roleKey(item) === identity);
  assert.equal(row?.status, 'reviewed');
  assert.equal(row.disposition, 'closed');
  const continued=currentRoles.get(identity), dialogContinued = dialogRoles.has(identity);
  const menuContinued=identity===menuRole;
  const currentReview = dialogContinued ? dialogReview : menuContinued ? menuReview : continued ?? review;
  assert.equal(row.source_review.path,currentReview.path);
  assert.equal(row.source_review.sha256,currentReview.sha256);
  add(review);
  const priorCurrent = JSON.parse(physical(review.path)).reviews.find(item => roleKey(item) === identity);
  const previous = JSON.parse(physical(oldReport)).reviews.find(item => roleKey(item) === identity);
  assert.equal(previous.candidate_source_sha256, role.old_source_sha256);
  assert.equal(priorCurrent.candidate_source_sha256,currentSha);
  assert.equal(role.same_conclusion, true);
  assert.equal(priorCurrent.conclusion,previous.conclusion);
  const path='projects/ngx-material-legacy/'+priorCurrent.file;
  if (dialogContinued) {
   assert.equal(path, dialogPath);
   assert.equal(ledger, 'compatibility/f10/authored-dependency-current-dispositions.json');
   const current = dialogDecisions.get(identity);
   assert.deepEqual(current.prior_source_review, review);
   assert.equal(current.candidate_source_sha256, dialogSource.sha256);
   assert.equal(row.candidate_source_sha256, dialogSource.sha256);
   assert.equal(current.conclusion, priorCurrent.conclusion);
   add(dialogSource);
   add(dialogReview);
   continuedDialogRoles.add(identity);
  } else if(menuContinued) {
   assert.equal(path,menuPath);
   assert.equal(currentSha,menuCaller.before.sha256);
   assert.equal(ledger,'compatibility/f10/authored-dependency-dispositions.json');
   assert.deepEqual(row.source_review,menuReview);
   const [current]=menuDecisions;
   assert.deepEqual(current.prior_source_review,review);
   assert.equal(current.candidate_source_sha256,menuCaller.after.sha256);
   assert.equal(current.conclusion,priorCurrent.conclusion);
   assert.ok(current.independent_evidence.some(ref=>isDeepStrictEqual(ref,lazyMenuSourcePacket)));
   assert.ok(row.source_review_history.some(item=>item.source_parent===menuCaller.source_parent&&isDeepStrictEqual(item.prior_source_review,review)));
   add(menuCaller.after);
   continuedMenuRole=true;
  } else if (continued) {
   assert.equal(path,autoPath);
   assert.equal(currentSha,valueWrite.source_before.sha256);
   const current=JSON.parse(physical(continued.path)).reviews.find(item=>roleKey(item)===identity);
   assert.equal(current.candidate_source_sha256,valueWrite.source_after.sha256);
   assert.equal(current.conclusion,priorCurrent.conclusion);
   assert.ok(current.independent_evidence.some(ref=>isDeepStrictEqual(ref,autocompleteChange)));
   continuedRoles.add(identity);
  } else if(path===motionProvider.path) {
   // Preserve the recorded conclusion on its original source. The only
   // current claim here is the exact source comparison above.
   assert.equal(matchedHistoricalMediaMatcher,false);
   assert.deepEqual(role.key,['legacy-core/internal/legacy-animations.ts','@angular/cdk/layout','MediaMatcher']);
   assert.equal(ledger,'compatibility/f10/authored-dependency-dispositions.json');
   assert.equal(currentSha,motionProvider.sha256);
   assert.equal(review.sha256,'ad69bda91caad16810d0d693c387075502641f6c03dfeb0c67dab11ad0115209');
   exact(physical(path),liveMotionProvider);
   matchedHistoricalMediaMatcher=true;
  } else add({path,sha256:currentSha,bytes:physical(path).length});
 }
 assert.equal(continuedRoles.size,currentRoles.size);
 assert.deepEqual(continuedDialogRoles, dialogRoles);
 assert.equal(continuedMenuRole,true);
 assert.equal(matchedHistoricalMediaMatcher,true);
 const nav=transition(tab.source_parent,tab.source_commit,tab.before,tab.after,tab.edits),f=form.form_field,ff=transition(f.parent,f.commit,f.before,f.after,f.edits);assert.ok(same(nav.next,comparison(tab.after)));assert.ok(same(ff.next,comparison(f.after)));const auth=transition(authored.source_parent,authored.source_commit,authored.before,authored.after,authored.edits);assert.ok(same(auth.next,physical(authored.after.path)));
 const sigPrior=JSON.parse(sig[0].old),sigTab=JSON.parse(sig[0].next),sigDialog=JSON.parse(sig[1].next);assert.equal(sigPrior.differences.length,114);assert.equal(sigTab.differences.length,119);assert.equal(sigDialog.differences.length,124);assert.deepEqual(sigTab.differences.slice(0,114),sigPrior.differences);assert.ok(sigTab.differences.slice(114).every(x=>x.symbol_id.startsWith('legacy-tabs/primary/')));assert.deepEqual(sigDialog.differences.slice(5),sigTab.differences);assert.ok(sigDialog.differences.slice(0,5).every(x=>x.symbol_id.startsWith('legacy-dialog/primary/')));assert.deepEqual({...sigPrior,differences:[]},{...sigTab,differences:[]});assert.deepEqual({...sigPrior,differences:[]},{...sigDialog,differences:[]});
 const tabReceipt=JSON.parse(physical(tab.receipt.path)),formReceipt=JSON.parse(physical(form.receipt.path));assert.equal(tabReceipt.base_head,tab.source_parent);assert.deepEqual(tabReceipt.files,tab.support);assert.equal(tabReceipt.before_product_sha256,tab.before.sha256);assert.equal(formReceipt.base_head,f.parent);assert.equal(formReceipt.changes.length,9);for(const r of form.support){const a=formReceipt.changes.filter(x=>x.path.endsWith('/'+r.path));assert.equal(a.length,1);assert.equal(a[0].sha256,r.sha256);assert.equal(a[0].bytes,r.bytes);}
 assert.deepEqual(support.transitions.map(x=>x.path),['scripts/authored-additional-use-baseline.mjs','scripts/bidi-isolated-packed-evidence-requalification.mjs','tests/snack_exit_runtime_subject.mjs','compatibility/rc/api/export-name-allowlist.json']);assert.deepEqual(support.transitions.map(x=>x.steps.map(y=>y.source_commit)),[['547abe83d86c4682a173a6e01d2c783b6bb1d855'],['547abe83d86c4682a173a6e01d2c783b6bb1d855'],['fd372025ef5c37f523ef222a84e4a1c3a0f640ef'],['8f9f724615ede1b0af0e2c4c347449c5952710e5','fdcdadee28c4552e3500b5099de9f42e456adb5c']]);for(const row of support.transitions){let prior;for(const step of row.steps){assert.equal(step.before.path,row.path);const proof=transition(step.source_parent,step.source_commit,step.before,step.after,step.edits);if(prior)assert.ok(same(prior,proof.old));prior=proof.next;}if(row.path!=='scripts/authored-additional-use-baseline.mjs')assertHistoricalLiveSupportComparison(prior,row.steps.at(-1).after,comparison);}
 const authoredEpoch=JSON.parse(physical(authoredEpochRef.path));assert.equal(authoredEpoch.schema_version,1);assert.equal(authoredEpoch.role,'historical-repair-current-authored-epoch-v2-successor');assert.equal(authoredEpoch.source_parent,'252689f364aee65c5d755d4b16e91987f6e305a5');assert.equal(authoredEpoch.source_commit,'197d8ebb6527dff53e716bc08c63bb5afab8d054');assert.equal(authoredEpoch.source_only,true);assert.equal(authoredEpoch.historical_programs_executed,false);assert.equal(authoredEpoch.artifact_or_audit_admission_granted,false);assert.equal(authoredEpoch.g11_claim,'not-passed');assert.deepEqual(authoredEpoch.transitions.map(x=>x.path),['scripts/authored-additional-use-baseline.mjs','compatibility/f10/authored-dependency-current-dispositions.json']);assert.deepEqual(authoredEpoch.transitions[0].before,support.transitions[0].steps.at(-1).after);for(const ref of authoredEpoch.support){add(ref);assert.ok(same(git(['show',authoredEpoch.source_commit+':'+ref.path]),comparison(ref)),'authored committed support differs '+ref.path);}for(const step of authoredEpoch.transitions){const images=transition(authoredEpoch.source_parent,authoredEpoch.source_commit,step.before,step.after,step.edits);const current=authoredTab.qualify(step.after);add(step.after);if(current){assert.deepEqual(step.after,authoredTab.before);exact(images.next,authoredTab.before);exact(physical(step.path),current);}else assert.ok(same(images.next,comparison(step.after)));}
 const transitions=[...retainedProductTransitions,...callerTransitions,{before:earlySignature.before,after:signature.steps[1].after,accepted:[earlySignature.before,signature.steps[0].before,signature.steps[0].after,signature.steps[1].after]},{before:tab.before,after:project(tab.after),accepted:[tab.before,tab.after,...histories.get(tab.after.path).group.steps.map(s=>s.after)]},{before:f.before,after:project(f.after),accepted:[f.before,f.after,...histories.get(f.after.path).group.steps.map(s=>s.after)]},{before:authored.before,after:authored.after,accepted:[authored.before,authored.after]},...support.transitions.map(row=>{const successor=authoredEpoch.transitions.find(x=>x.path===row.path);return {before:row.steps[0].before,after:project(successor?.after??row.steps.at(-1).after)??successor?.after??row.steps.at(-1).after,accepted:[row.steps[0].before,...row.steps.map(step=>step.after),...(successor?[successor.after]:[]),...(histories.get(row.path)?.group.steps.map(s=>s.after)??[])]};}),{before:authoredEpoch.transitions[1].before,after:authoredTab.after,accepted:[authoredEpoch.transitions[1].before,authoredEpoch.transitions[1].after,authoredTab.after]},...sourceRouting.transitions.map(row=>({...row,accepted:[row.before,row.after]}))];
 const sweep=()=>{authoredTab.assertCurrent();for(const r of bound.values())exact(physical(r.path),r);};
 const qualify=ref=>{
  assert.ok(ref&&typeof ref==='object'&&!types.isProxy(ref)&&Object.getPrototypeOf(ref)===Object.prototype);
  const d=Object.getOwnPropertyDescriptors(ref),keys=Reflect.ownKeys(d);
  assert.ok(keys.every(k=>typeof k==='string'));
  assert.deepEqual(keys.sort(),Object.hasOwn(d,'bytes')?['bytes','path','sha256']:['path','sha256']);
  for(const descriptor of Object.values(d))assert.ok(Object.hasOwn(descriptor,'value')&&descriptor.enumerable);
  const path=d.path.value,row=transitions.find(x=>x.before.path===path);
  if(!row)return null;
  if(path===authoredTab.before.path)return qualifyHistoricalLiveAuthored(ref,authoredTab,authoredEpoch.transitions[1].before,sweep);
  if(path===landscapeJudgment){
   // The Autocomplete selection packet predates the inventory reader's first
   // landscape image. The landscape owner authenticates that earlier identity.
   const current=landscape.qualifyMetadata(ref);
   assert.deepEqual(current,{path,sha256:row.after.sha256,...(d.bytes?{bytes:row.after.bytes}:{})});
   landscape.assertCurrent();
   sweep();
   return current;
  }
  const prior=row.accepted.find(x=>x.sha256===d.sha256.value);
  assert.ok(prior,'unknown live source identity');
  if(d.bytes)assert.equal(d.bytes.value,prior.bytes);
  sweep();
  return {path,sha256:row.after.sha256,...(d.bytes?{bytes:row.after.bytes}:{})};
 };
 sweep();return {bound:[...bound.values()].map(r=>({...r})),qualify,assertPhysical:sweep,signatureBefore:signature.steps[0].before,signatureAfter:signature.steps[1].after,tabBefore:tab.before,tabAfter:project(tab.after),formBefore:f.before,formAfter:project(f.after)};
}
