/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Authenticate the reviewed authored-source epochs; no audit credit. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual,types} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {currentMainFormFieldPeerStateSource} from './current-main-form-field-peer-state-source.mjs';
const SELF='scripts/current-authored-tab-source-successor.mjs',image=readFileSync(fileURLToPath(import.meta.url));
const hash=b=>createHash('sha256').update(b).digest('hex');
const path='compatibility/f10/authored-dependency-current-dispositions.json';
const BEFORE=Object.freeze({path,sha256:'460262e16c118c495e37b56c5218f0c2eadfd7bad0a71cf62fddccba05b130f4',bytes:718774});
const AFTER=Object.freeze({path,sha256:'dede4ab944da8fee8881644e27c0b2224c70e4120246c54e99976c48084ab2a5',bytes:720149});
const SELECT_CONTINUATION = {path: 'compatibility/rc/current-additional-select-source-successor-v1.json',
 sha256: '78dcf75f824bccb0d0d5dfa0aaba85dcfbcb41e7d3e77c6338965047d880b6a7', bytes: 8635};
const ANIMATION_CONTINUATION = {path: 'compatibility/rc/current-additional-animation-retirements-source-v1.json',
 sha256: 'f186634171f6d08cc91134fb4cd614d50c3c5fdc4f8119eba07e0b8f7a720280', bytes: 8407};
const CONTEXT_CONTINUATION = {path: 'compatibility/rc/current-additional-authored-context-source-v1.json',
 sha256: '515d039bf15b69dae4cb99db8a4bc62838677ccfeb9d56a3094abc8e43482695', bytes: 48108};
const WITNESS_CONTINUATION = {path: 'compatibility/rc/current-additional-authored-witnesses-source-v1.json',
 sha256: '5f0b138007e7749fb30205111385e2c48e81ee954431c8e380922af177ef7252', bytes: 22521};
const TOOLTIP_PRODUCT = {path: 'compatibility/rc/tooltip-material16-product-source-v1.json',
 sha256: '3b97f7086ae56fd67909a4261fa301ec8310f5e4160db862fcf9fa3ae701ce45', bytes: 2854};
const TOOLTIP_SNAPSHOT = {path, sha256: '3c59ac805acb1fa1d3679d0f5543d668a654b1caf2070357627aebe791072d13',
 bytes: 748804, parent: 'e5b123e81872c2cfe882c7a9d16c79b26ddea080', commit: '2ac5f2e542db080ca349c7788842398d4d5ef182'};
const COMMON_MODULE_SNAPSHOT = {path, sha256: 'b3fe221e969bd2129e2ac80eff73924e420934598986d6044107b7904235564b',
 bytes: 749692, parent: 'd3629c91b2c760aae077f78791cbd328624e6ff3', commit: '6a3b5a608703ab994fe2f93adf7b966b3f77b512'};
const COMMON_MODULE_REVIEW = {path: 'compatibility/f10/authored-use-reviews/main-current-a11y-common-module-two-v1.json',
 sha256: '1b6eac0d47b552100b9d87a2a679f3d0699a7f2729e7c26802aa1c3dfd3f2cbf', bytes: 7889};
const COMMON_MODULE_SOURCE = {path: 'projects/ngx-material-legacy/legacy-core/internal/common-module.ts',
 sha256: '8f8d7dbcf89c151f6bb953f8a0e803b2d64cdb07fbcedfa460415c7f5c22afe6', bytes: 4603};
const FORM_FIELD_SNAPSHOT = {path, sha256: 'caa4fcbc06099ec47561304520485b1edb6fe8a51b62321f80da4c57ddaef2d5',
 bytes: 756342, parent: 'cbdf5e6a3187e809c064f0c0da3dc374e95ab17a', commit: 'beff362739e4aa968793f3e05892698d7bcc94c9'};
const AUTOCOMPLETE_SNAPSHOT = {path, sha256:'741ed906527577f9ab16ecd3a55e1212593d87c5f0aeb314a1509adbc2ecc58e',
 bytes:758677,parent:'30d7f2d626a70122db29c2d5df5155d0db0ce178',commit:'50479294d143db0122bbb5c5bacaf529db5a9ccf'};
const AUTOCOMPLETE_REVIEW = {path:'compatibility/f10/authored-use-reviews/main-current-autocomplete-control-value-roles-v1.json',
 sha256:'6c44a3937c717c88d8ab689122e768472d221b748f7a738aa2a7fcc8bba53bcc',bytes:4671};
const AUTOCOMPLETE_SOURCE = {path:'compatibility/rc/qualification/main-current-autocomplete-control-value-roles-v1.json',
 sha256:'a8366c45d1367fd0be59389c7e13c8bcaca31fafe7996febf67a3e9e1d87b80c',bytes:5822};
const LIVE_REVIEW_CONTINUATION = Object.freeze({"path":"compatibility/rc/main-current-authored-role-review-source-v1.json","sha256":"889c06eb4fc50f1add8f59db9e9e4a1de04914ebbde54b984a30e94302a95eb8","bytes":2422});
const DIALOG_INERT_REVIEW = {
 path:'compatibility/rc/main-current-dialog-inert-focus-readers-v1.json',
 sha256:'c4271f70650447f43c1fc751fff1e9448ee3741bcd274bf8cfa786004f70dfb0',bytes:14438,
};
const FORM_FIELD_REVIEW = {path: 'compatibility/f10/authored-use-reviews/main-current-form-field-peer-state-roles-v1.json',
 sha256: 'a1b7cd061485f634d6e25ffb09e5a13b121a72aa2fc6d6fc3f089c92b5d9cc84', bytes: 18611};
const FORM_FIELD_RUNTIME = {path: 'compatibility/rc/qualification/current-form-field-peer-state-runtime-v1.json',
 sha256: '55dd5c9c05464c148e63375302f6003af27c3e66112639ba425f8d4c1ec75ce4', bytes: 10656};
const MENU_SNAPSHOT = {
 parent: '926d422f8f1778095d99e9bf7cedc8e889c5ffda', commit: 'bea41081a17bee8d2b6145200f6aa6a1c32385d4',
 after: {path, sha256: '54df962fce9eaf405b750045b311c5021703bc3947b00db28d512b6dbd02ba6e', bytes: 783587},
};
const MENU_REVIEW = {path: 'compatibility/f10/authored-use-reviews/main-current-lazy-menu-timing-v1.json',
 sha256: 'c839dca34103220a21c11fd3126ef35f1f6a4803b0074cb9014cd595ed755baf', bytes: 297307};
const MENU_SOURCE = {path: 'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts',
 sha256: '2572209f33ca5fd69c3489b48f29e256e1cd38ad4d1420058a0647b5b7b0e687', bytes: 31354};
const ACCESSIBILITY_SNAPSHOT = {
 parent: 'ab56a6dc18552d933fda1e7bb33a095fad0e6da6', commit: '93598ab37a313b25b3629086e336141ec692449d',
 after: {path, sha256: '71136d5c6b7383f2064a66b6be037a98246c8d607366212d5f7fe421834efc6d', bytes: 783587},
};
const ACCESSIBILITY_REVIEW = {path: 'compatibility/f10/authored-use-reviews/main-current-a11y-common-module-two-v3.json',
 sha256: '68abb4425b0fee351559774a98ff995cf6341d5cfbadc6bc257f05003aed9c1d', bytes: 9309};
const bufferEquals = Buffer.prototype.equals, isBuffer = Buffer.isBuffer, apply = Reflect.apply;
const equal = (actual, supplied) => isBuffer(supplied) && apply(bufferEquals, actual, [supplied]);
const roleKey = row => JSON.stringify([row.file, row.module, row.symbol]);
const support=[
 {path:'compatibility/rc/parent-main-tab-label-source-context-v1.json',sha256:'a2810e63d5761d88639e2cbbd42ad3356a104d18c1a4493bee47cd3ccae72431',bytes:4191},
 {path:'compatibility/rc/tab-owned-label-field-context-proof-v1.json',sha256:'a22145ce4008bd7efc79e1651e95d547877d16753fe7ecd352ef1595fb8d0de0',bytes:16382},
 {path:'compatibility/f10/authored-use-reviews/tab-owned-label-field-context-v1.json',sha256:'77f1d0aca087662c5ffc135fb636a15a74cef549e0ba800da507fae511acca52',bytes:117149},
 {path:'projects/ngx-material-legacy/legacy-tabs/tab-label.ts',sha256:'db06eed7f8ceb42cecfcd9242d44a9cff315a59285c262cbdc2e101a339969ad',bytes:1514},
 {path:'projects/ngx-material-legacy/legacy-tabs/internal/tab-base.ts',sha256:'880575b7a0c3a6b30bfb363c68e3a574fcb585e11e4b10d362eeea5731785639',bytes:4870},
];
const activeRoots=new Map();
function transaction(root,operation){const key=realpathSync(root),prior=activeRoots.get(key);if(prior){prior.violation=true;throw Error('reentrant authored tab source');}const state={violation:false};activeRoots.set(key,state);try{const value=operation();assert.equal(state.violation,false,'swallowed reentrant authored tab source');return value;}finally{activeRoots.delete(key);}}
export function currentAuthoredTabSourceSuccessor({root,read=p=>readEvidenceMember(root,p)}){return transaction(root,()=>{
 const physical=p=>readEvidenceMember(root,p),check=(bytes,ref)=>{assert.equal(hash(bytes),ref.sha256,ref.path);assert.equal(bytes.length,ref.bytes,ref.path);};
 assert.ok(JSON.parse(physical('projects/ngx-material-legacy/package.json')).version.startsWith('22.'));
 assert.ok(physical(SELF).equals(image));
 const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'};
 const git=args=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,maxBuffer:2*1024*1024});
 const parent='0feac873886782da408d5894bbf1bb26862ec45c',commit='a796c018da3023e916b37088917f6adca56fbc9d';
 assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);git(['merge-base','--is-ancestor',commit,'HEAD']);
 const old=git(['show',parent+':'+path]),next=git(['show',commit+':'+path]);check(old,BEFORE);check(next,AFTER);
 const CONTINUATION={path:'compatibility/rc/current-authored-tab-dispositions-continuation-v1.json',sha256:'0666702e1aa2e0129cd2269d9736218954914823bd37a4d0d33c7227caf79bef',bytes:16482};
 const continuationRaw=physical(CONTINUATION.path);check(continuationRaw,CONTINUATION);const continuation=JSON.parse(continuationRaw);
 assert.equal(continuation.schema_version,1);assert.equal(continuation.role,'finite-current-authored-tab-dispositions-continuation');assert.equal(continuation.source_only,true);assert.equal(continuation.historical_programs_executed,false);assert.equal(continuation.artifact_or_audit_admission_granted,false);assert.equal(continuation.g11_claim,'not-passed');
 const commits=[['2f67cf16620b7a91cd25c029f814f9744d187a88','5d366f7a97e96dffa390d3b4da102e7d113066bf'],['f689fec16f012cac75909849d957390c438efc27','5699d6e556b2f248f80eae9460d41fd24d0fc371'],['5847a7b9da9dc19c3953c258d5dd446b9ab55d87','011db05858d10a4f9725b4ad8f9fbe148b90ed52']];
 assert.equal(continuation.transitions.length, commits.length);
 const selectRaw = physical(SELECT_CONTINUATION.path);
 check(selectRaw, SELECT_CONTINUATION);
 const select = JSON.parse(selectRaw);
 assert.equal(select.schema_version, 1);
 assert.equal(select.role, 'current-additional-select-source-successor');
 for (const [key, value] of Object.entries({source_only: true, historical_programs_executed: false,
  historical_packets_rewritten: false, artifact_or_audit_admission_granted: false, g11_claim: 'not-passed'})) {
  assert.equal(select[key], value);
 }
 assert.deepEqual(select.previous, CONTINUATION);
 assert.deepEqual(select.transition.before, continuation.transitions.at(-1).after);
 commits.push(['9d314583322d781747b67a8aa50e195643db9b4e', '165f667178e9c249940d21f0e9759dfece014acf']);
 const animationRaw = physical(ANIMATION_CONTINUATION.path);
 check(animationRaw, ANIMATION_CONTINUATION);
 const animation = JSON.parse(animationRaw);
 assert.equal(animation.schema_version, 1);
 assert.equal(animation.role, 'current-additional-animation-retirements-source-successor');
 for (const [key, value] of Object.entries({source_only: true, historical_programs_executed: false,
  historical_packets_rewritten: false, artifact_or_audit_admission_granted: false, g11_claim: 'not-passed'})) {
  assert.equal(animation[key], value);
 }
 assert.deepEqual(animation.previous, SELECT_CONTINUATION);
 assert.deepEqual(animation.transition.before, select.transition.after);
 assert.equal(animation.baseline.parent, animation.transition.parent);
 assert.equal(animation.baseline.commit, animation.transition.commit);
 assert.equal(animation.baseline.path, 'scripts/authored-additional-use-baseline.mjs');
 assert.equal(animation.baseline.before.path, animation.baseline.path);
 assert.equal(animation.baseline.after.path, animation.baseline.path);
 commits.push(['141af50823ac74e38ae32bef8373d46e507a6315', '986934bb60b334b0575eadbbf8de7cf5f9c7b1f3']);
 const contextRaw = physical(CONTEXT_CONTINUATION.path);
 check(contextRaw, CONTEXT_CONTINUATION);
 const context = JSON.parse(contextRaw);
 assert.equal(context.schema_version, 1);
 assert.equal(context.role, 'current-additional-authored-context-source-successor');
 for (const key of ['source_only', 'historical_programs_executed', 'historical_packets_rewritten',
  'artifact_or_audit_admission_granted', 'g11_claim']) assert.equal(context[key], animation[key]);
 assert.deepEqual(context.previous, ANIMATION_CONTINUATION);
 assert.deepEqual(context.transition.before, animation.transition.after);
 commits.push(['a15f548389408157aff283bda175b21f94f96d62', 'c02f61bfd76890215329a39b600a934a796881da']);
 const witnessRaw = physical(WITNESS_CONTINUATION.path);
 check(witnessRaw, WITNESS_CONTINUATION);
 const witness = JSON.parse(witnessRaw);
 assert.equal(witness.schema_version, 1);
 assert.equal(witness.role, 'current-additional-authored-witnesses-source-successor');
 for (const key of ['source_only', 'historical_programs_executed', 'historical_packets_rewritten',
  'artifact_or_audit_admission_granted', 'g11_claim']) assert.equal(witness[key], context[key]);
 assert.deepEqual(witness.previous, CONTEXT_CONTINUATION);
 assert.deepEqual(witness.transition.before, context.transition.after);
 commits.push(['72e8f13215e18d0762ebf4eb000c4610e828bd69', 'ef39acb4d5a1168ef73cfe4cc0e133f630702b08']);
 const rosterTransitions = [...continuation.transitions, select.transition, animation.transition,
  context.transition, witness.transition];
 let previous = next, previousCommit = commit;
 for (const [index, row] of rosterTransitions.entries()) {
  assert.equal(row.path,path);assert.deepEqual([row.parent,row.commit],commits[index]);assert.equal(row.before.path,path);assert.equal(row.after.path,path);
  assert.equal(git(['rev-list','--parents','-n','1',row.commit]).toString().trim(),row.commit+' '+row.parent);git(['merge-base','--is-ancestor',previousCommit,row.parent]);
  const before=git(['show',row.parent+':'+path]),after=git(['show',row.commit+':'+path]);check(before,row.before);check(after,row.after);assert.ok(before.equals(previous));
  let cursor=0;const pieces=[];for(const edit of row.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor);assert.equal(typeof edit.before,'string');assert.equal(typeof edit.after,'string');assert.notEqual(edit.before,edit.after);const prior=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+prior.length).equals(prior));pieces.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+prior.length;}pieces.push(before.subarray(cursor));assert.ok(Buffer.concat(pieces).equals(after));previous=after;previousCommit=row.commit;
 }
 git(['merge-base', '--is-ancestor', previousCommit, 'HEAD']);
 const inertRaw=physical(DIALOG_INERT_REVIEW.path);
 check(inertRaw,DIALOG_INERT_REVIEW);
 const inert=JSON.parse(inertRaw);
 assert.equal(inert.role,'main current Dialog inert focus source transition');
 assert.equal(inert.line,'main');
 assert.equal(inert.source_scope_only,true);
 assert.equal(inert.artifact_or_audit_admission_granted,false);
 const {commit:inertCommit,parent:inertParent,updates:inertUpdates}=inert.steps.at(-1);
 assert.equal(inertCommit,'3807a2679fe72129ea914711474d3b25059a93de');
 assert.equal(git(['rev-list','--parents','-n','1',inertCommit]).toString().trim(),inertCommit+' '+inertParent);
 const inertRoster=inertUpdates.find(row=>row.path===path);
 const inertBaseline=inertUpdates.find(row=>row.path===animation.baseline.path);
 const inertReview=inertUpdates.find(row=>row.path==='compatibility/f10/authored-use-reviews/dialog-inert-focus-current-v1.json').after;
 assert.deepEqual(inertBaseline.before,animation.baseline.after);
 check(git(['show',inertParent+':'+path]),inertRoster.before);
 const inertRosterBytes=git(['show',inertCommit+':'+path]);
 check(inertRosterBytes,inertRoster.after);
 check(git(['show',inertParent+':'+inertBaseline.path]),inertBaseline.before);
 check(git(['show',inertCommit+':'+inertBaseline.path]),inertBaseline.after);
 check(physical(inertBaseline.path),inertBaseline.after);
 const modalPacketRef={path:'compatibility/rc/main-current-select-modal-authored-source-v1.json',
  sha256:'d4715c708f222828e16a033e0c1d2d80b51a918da0ff7f9a072e2f9549b03ff7',bytes:4139};
 const modalPacketBytes=physical(modalPacketRef.path);
 check(modalPacketBytes,modalPacketRef);
 const modalPacket=JSON.parse(modalPacketBytes);
 assert.equal(modalPacket.role,'main current Select and retained authored review transitions');
 assert.equal(modalPacket.line,'main');
 assert.equal(modalPacket.source_scope_only,true);
 assert.equal(modalPacket.artifact_or_audit_admission_granted,false);
 const {parent:modalParent,commit:modalCommit,updates:modalUpdates}=modalPacket.steps[0];
 assert.equal(git(['rev-list','--parents','-n','1',modalCommit]).toString().trim(),modalCommit+' '+modalParent);
 const modalRoster=modalUpdates.find(row=>row.path===path);
 const modalReview=modalUpdates.find(row=>row.path==='compatibility/f10/authored-use-reviews/select-modal-ownership-current-v1.json').after;
 const modalSourceProof=modalUpdates.find(row=>row.path==='compatibility/rc/qualification/select-modal-ownership-source-roles-v1.json').after;
 assert.deepEqual(modalRoster.before,inertRoster.after);
 assert.ok(equal(git(['show',modalParent+':'+path]),inertRosterBytes));
 const modalRosterBytes = git(['show', modalCommit + ':' + path]);
 check(modalRosterBytes, modalRoster.after);
 for(const ref of [modalReview,modalSourceProof]){
  check(git(['show',modalCommit+':'+ref.path]),ref);
  check(physical(ref.path),ref);
 }
 const modalSource=JSON.parse(physical(modalSourceProof.path));
 assert.deepEqual(modalSource.source_before,select.source);
 const selectPath=select.source.path;
 const selectCommit=modalSource.source_commit;
 check(git(['show',selectCommit+'^:'+selectPath]),select.source);
 check(git(['show',selectCommit+':'+selectPath]),modalSource.source_after);
 check(physical(selectPath),modalSource.source_after);
 assert.deepEqual(git(['log','--format=%H','--reverse',select.transition.commit+'..HEAD','--',selectPath])
  .toString().trim().split('\n'),[selectCommit]);
 const inertReviewBytes=git(['show',inertCommit+':'+inertReview.path]);
 check(inertReviewBytes,inertReview);
 assert.ok(equal(physical(inertReview.path),inertReviewBytes));
 assert.equal(git(['log', '--format=%H', '--reverse', commit + '..HEAD', '--', path]).toString().trim(),
  [...commits.map(([, id]) => id), TOOLTIP_SNAPSHOT.commit, COMMON_MODULE_SNAPSHOT.commit,
   FORM_FIELD_SNAPSHOT.commit,AUTOCOMPLETE_SNAPSHOT.commit,'5d65d87382e933b3a89f2e3d6bb7bb619a087d6e',
   inertCommit,modalCommit,MENU_SNAPSHOT.commit,ACCESSIBILITY_SNAPSHOT.commit].join('\n'));
 const priorBytes = git(['show', select.transition.parent + ':' + path]);
 check(priorBytes, select.transition.before);
 const selectBytes = git(['show', select.transition.commit + ':' + path]);
 check(selectBytes, select.transition.after);
 const oldRoster = JSON.parse(priorBytes), currentRoster = JSON.parse(selectBytes);
 const left = new Map(oldRoster.symbol_uses.map(row => [roleKey(row), row]));
 const right = new Map(currentRoster.symbol_uses.map(row => [roleKey(row), row]));
 assert.equal(left.size, 336);
 assert.equal(right.size, 338);
 assert.ok([...left.keys()].every(key => right.has(key)));
 const added = [...right].filter(([key]) => !left.has(key));
 const revised = [...right].filter(([key, row]) => JSON.stringify(left.get(key)) !== JSON.stringify(row));
 assert.deepEqual(added.map(([key]) => JSON.parse(key)), select.added_keys);
 assert.deepEqual(revised.map(([key]) => JSON.parse(key)), select.changed_keys);
 assert.equal(revised.length, 5);
 assert.deepEqual({...currentRoster, symbol_uses: oldRoster.symbol_uses,
  symbol_use_count: oldRoster.symbol_use_count, status: oldRoster.status}, oldRoster);
 assert.equal(currentRoster.status, 'in-progress');
 assert.equal(currentRoster.symbol_use_count, right.size);
 for (const ref of [select.source, select.review]) {
  const committed = git(['show', select.transition.commit + ':' + ref.path]);
  check(committed, ref);
  if(ref.path===select.review.path)check(physical(ref.path),ref);
 }
 const review = JSON.parse(physical(select.review.path));
 assert.equal(review.status, 'reviewed');
 assert.equal(review.line, 'main');
 assert.deepEqual(review.reviews.map(roleKey).sort(), revised.map(([key]) => key).sort());
 for (const [, row] of revised) {
  assert.deepEqual(row.source_review, select.review);
  assert.equal(row.candidate_source_sha256, select.source.sha256);
 }
 const animationBytes = git(['show', animation.transition.commit + ':' + path]);
 check(animationBytes, animation.transition.after);
 const retiredRoster = JSON.parse(animationBytes);
 const retiredRows = new Map(retiredRoster.symbol_uses.map(row => [roleKey(row), row]));
 assert.deepEqual([...retiredRows.keys()], [...right.keys()]);
 const animationReview = JSON.parse(physical(animation.review.path));
 assert.equal(animationReview.status, 'reviewed');
 assert.equal(animationReview.line, 'main');
 assert.equal(animationReview.motion_behavior_admission_granted, false);
 assert.equal(animationReview.cases.length, 2);
 assert.deepEqual(animationReview.cases.map(row => row.current), animation.source_members);
 const retiredKeys = [...retiredRows].filter(([key, row]) => JSON.stringify(right.get(key)) !== JSON.stringify(row))
  .map(([key]) => key);
 assert.deepEqual(new Set(retiredKeys), new Set(animationReview.cases.map(roleKey)));
 for (const item of animationReview.cases) {
  const before = right.get(roleKey(item)), after = retiredRows.get(roleKey(item));
  assert.deepEqual(before, item.candidate_before);
  assert.deepEqual(after.source_review, animation.review);
  assert.equal(after.candidate_source_sha256, item.current.sha256);
  assert.deepEqual(after.occurrences, []);
  assert.deepEqual(after.source_review_history.slice(0, -1), before.source_review_history ?? []);
  assert.deepEqual(after.source_review_history.at(-1).prior_source_review, before.source_review);
  const normalized = {...after, source_review: before.source_review,
   candidate_source_sha256: before.candidate_source_sha256, occurrences: before.occurrences};
  if (Object.hasOwn(before, 'source_review_history')) normalized.source_review_history = before.source_review_history;
  else delete normalized.source_review_history;
  assert.deepEqual(normalized, before);
 }
 const retained = currentRoster.retained_removed_additional_uses;
 const addedRetirements = animationReview.cases.map(({file, module, symbol}) =>
  ({file, module, symbol, qualification: animation.review}));
 assert.deepEqual(retiredRoster.retained_removed_additional_uses, [...retained, ...addedRetirements]);
 assert.deepEqual({...retiredRoster, symbol_uses: currentRoster.symbol_uses, retained_removed_additional_uses: retained},
  currentRoster);
 // Both historical packets describe the pre-repair motion implementation.
 // Retain their committed bytes and bind the two current files separately.
 const motionRepair = 'f1ae3e6a50ea1e1bd8d275640374928e11a79b8c';
 const motionFollowUp = 'd3fe63949083e8ae2b6ccfffd80ce38f3eab9f8f';
 const motionSources = [
  {path: 'projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts',
   sha256: '412f19684bf3b3344b5d6a474217c74593c3c09b0e81a0acde76cc76a3fc6a4c', bytes: 2417},
  {path: 'projects/ngx-material-legacy/legacy-core/internal/legacy-animations.ts',
   sha256: '8e2d07b17e0e7d4bac7db24d5cb08b058570965163c37d54c08c4c0723fa0fb3', bytes: 3991},
 ];
 git(['merge-base', '--is-ancestor', context.transition.commit, motionRepair]);
 git(['merge-base', '--is-ancestor', motionFollowUp, 'HEAD']);
 for (const ref of motionSources) {
  assert.deepEqual(git(['log', '--format=%H', '--reverse', animation.transition.commit + '..HEAD', '--', ref.path])
   .toString().trim().split('\n'), [motionRepair, motionFollowUp]);
  assert.ok(equal(git(['show', motionRepair + ':' + ref.path]), git(['show', motionFollowUp + '^:' + ref.path])));
  const current = git(['show', motionFollowUp + ':' + ref.path]);
  check(current, ref);
  assert.ok(equal(physical(ref.path), current));
 }
 const retainedMotionSupport = (ref, committed) => {
  const motion = motionSources.find(source => source.path === ref.path);
  if (motion) {
   assert.ok(equal(git(['show', motionRepair + '^:' + ref.path]), committed));
   return motion;
  }
  assert.ok(equal(physical(ref.path), committed));
  return ref;
 };
 const animationSupport = [animation.review, animation.qualifier, ...animation.source_members].map(ref => {
  const committed = git(['show', animation.transition.commit + ':' + ref.path]);
  check(committed, ref);
  return retainedMotionSupport(ref, committed);
 });
 check(git(['show', animation.baseline.parent + ':' + animation.baseline.path]), animation.baseline.before);
 check(git(['show', animation.baseline.commit + ':' + animation.baseline.path]), animation.baseline.after);
 const contextBytes = git(['show', context.transition.commit + ':' + path]);
 check(contextBytes, context.transition.after);
 const currentContext = JSON.parse(contextBytes);
 const contextRows = new Map(currentContext.symbol_uses.map(row => [roleKey(row), row]));
 assert.deepEqual([...contextRows.keys()], [...retiredRows.keys()]);
 const contextChanges = [...contextRows]
  .filter(([key, row]) => JSON.stringify(retiredRows.get(key)) !== JSON.stringify(row));
 assert.deepEqual(contextChanges.map(([key]) => JSON.parse(key)), context.changed_keys);
 assert.equal(contextChanges.length, 27);
 const formSource = currentMainFormFieldPeerStateSource(root);
 const retainedFormSupport = (ref, subject) => {
  const committed = git(['show', subject + ':' + ref.path]);
  check(committed, ref);
  const transition = formSource.getTransition(ref.path);
  if (transition) {
   assert.deepEqual(ref, transition.before);
   const current = formSource.getCurrent(ref.path);
   check(physical(ref.path), current);
   return current;
  }
  return retainedMotionSupport(ref, committed);
 };
 const contextSupport = [...context.docs, ...context.sources].map(ref => retainedFormSupport(ref, context.transition.commit));
 for (const [key, row] of contextChanges) {
  const prior = retiredRows.get(key);
  const source = context.sources.find(ref => ref.path === 'projects/ngx-material-legacy/' + row.file);
  const review = context.docs.find(ref => ref.path === row.source_review.path);
  assert.equal(row.candidate_source_sha256, source.sha256);
  assert.deepEqual(row.source_review, review);
  assert.deepEqual(row.source_review_history.slice(0, -1), prior.source_review_history ?? []);
  assert.deepEqual(row.source_review_history.at(-1).prior_source_review, prior.source_review);
  const normalized = {...row, candidate_source_sha256: prior.candidate_source_sha256,
   occurrences: prior.occurrences, source_review: prior.source_review};
  if (Object.hasOwn(prior, 'source_review_history')) normalized.source_review_history = prior.source_review_history;
  else delete normalized.source_review_history;
  assert.deepEqual(normalized, prior);
 }
 assert.deepEqual(context.snapshot, {
  current_source_population_sha256: '9d32702a0a6d644082d31c67f9bc79a91fa5dd811593b2dafe7acb614e330793',
  current_uses: 1912, current_source_files: 510, symbol_use_count: 338, live_symbol_use_count: 333,
 });
 for (const [key, value] of Object.entries(context.snapshot)) assert.equal(currentContext[key], value);
 assert.deepEqual(currentContext.source_snapshot_history.slice(0, -1), retiredRoster.source_snapshot_history);
 const priorSnapshot = currentContext.source_snapshot_history.at(-1);
 assert.equal(priorSnapshot.ledger_sha256, animation.transition.after.sha256);
 assert.equal(priorSnapshot.source_population_sha256, retiredRoster.current_source_population_sha256);
 assert.equal(priorSnapshot.symbol_use_count, retiredRoster.symbol_use_count);
 assert.deepEqual({...currentContext, symbol_uses: retiredRoster.symbol_uses,
  source_snapshot_history: retiredRoster.source_snapshot_history,
  current_source_population_sha256: retiredRoster.current_source_population_sha256,
  current_uses: retiredRoster.current_uses}, retiredRoster);
 const autoProofBytes=physical(AUTOCOMPLETE_SOURCE.path);
 check(autoProofBytes,AUTOCOMPLETE_SOURCE);
 const autoSourceProof=JSON.parse(autoProofBytes);
 assert.equal(autoSourceProof.line,'main');
 const autoSource=autoSourceProof.source_after;
 check(physical(autoSource.path),autoSource);
 check(git(['show',autoSourceProof.source_commit+':'+autoSource.path]),autoSource);
 const witnessSupport = [witness.review, witness.proof, ...witness.sources].map(ref=>{
  const committed = git(['show', witness.transition.commit + ':' + ref.path]);
  check(committed, ref);
   if(ref.path===autoSource.path){
    assert.deepEqual(ref,autoSourceProof.source_before);
    assert.ok(equal(git(['show',autoSourceProof.source_commit+'^:'+ref.path]),committed));
    return autoSource;
   }
  assert.ok(equal(physical(ref.path), committed));
   return ref;
 });
 const witnessRoster = JSON.parse(previous);
 const witnessRows = new Map(witnessRoster.symbol_uses.map(row => [roleKey(row), row]));
 assert.deepEqual([...witnessRows.keys()], [...contextRows.keys()]);
 const witnessChanges = [...witnessRows].filter(([key, row]) =>
  JSON.stringify(contextRows.get(key)) !== JSON.stringify(row));
 assert.deepEqual(witnessChanges.map(([key]) => JSON.parse(key)), witness.changed_keys);
 assert.equal(witnessChanges.length, 17);
 const witnessReview = JSON.parse(physical(witness.review.path));
 assert.equal(witnessReview.status, 'reviewed');
 assert.equal(witnessReview.line, 'main');
 assert.deepEqual(witnessReview.reviews.map(roleKey).sort(), witnessChanges.map(([key]) => key).sort());
 for (const [key, row] of witnessChanges) {
  const prior = contextRows.get(key);
  const source = witness.sources.find(ref => ref.path === 'projects/ngx-material-legacy/' + row.file);
  assert.equal(row.candidate_source_sha256, source.sha256);
  assert.deepEqual(row.source_review, witness.review);
  assert.deepEqual(row.source_review_history.slice(0, -1), prior.source_review_history ?? []);
  assert.deepEqual(row.source_review_history.at(-1).prior_source_review, prior.source_review);
  const normalized = {...row, source_review: prior.source_review};
  if (Object.hasOwn(prior, 'source_review_history')) normalized.source_review_history = prior.source_review_history;
  else delete normalized.source_review_history;
  assert.deepEqual(normalized, prior);
 }
 assert.equal(currentContext.status, 'in-progress');
 assert.equal(witnessRoster.status, 'closed');
 assert.deepEqual({...witnessRoster, symbol_uses: currentContext.symbol_uses, status: currentContext.status},
  currentContext);
 const {parent: snapshotParent, commit: snapshotCommit, ...tooltipRosterRef} = TOOLTIP_SNAPSHOT;
 assert.equal(git(['rev-list', '--parents', '-n', '1', snapshotCommit]).toString().trim(),
  snapshotCommit + ' ' + snapshotParent);
 assert.ok(equal(git(['show', snapshotParent + ':' + path]), previous));
 const tooltipRosterBytes = git(['show', snapshotCommit + ':' + path]);
 check(tooltipRosterBytes, tooltipRosterRef);
 const current = JSON.parse(tooltipRosterBytes);
 assert.equal(current.current_source_population_sha256, 'c5fd5ec9643a0c1f0afe9274983391fe769f1dc83da1315bcc106ce36fc3b559');
 assert.deepEqual(current.source_snapshot_history.slice(0, -1), witnessRoster.source_snapshot_history);
 assert.deepEqual(current.source_snapshot_history.at(-1), {ledger_sha256: witness.transition.after.sha256,
  source_population_sha256: witnessRoster.current_source_population_sha256, symbol_use_count: 338,
  reason: 'Record the current Tooltip keyboard-routing source snapshot and retain all 338 reviewed obligations.'});
 assert.deepEqual({...current, current_source_population_sha256: witnessRoster.current_source_population_sha256,
  source_snapshot_history: witnessRoster.source_snapshot_history}, witnessRoster);
 const tooltipBytes = physical(TOOLTIP_PRODUCT.path);
 check(tooltipBytes, TOOLTIP_PRODUCT);
 const tooltip = JSON.parse(tooltipBytes);
 const tooltipSource = tooltip.product_changes[0];
 assert.equal(tooltipSource.path, 'projects/ngx-material-legacy/legacy-tooltip/internal/tooltip-base.ts');
 git(['merge-base', '--is-ancestor', tooltip.product_commit, snapshotParent]);
 check(git(['show', tooltip.product_base + ':' + tooltipSource.path]), tooltipSource.before);
 check(git(['show', snapshotCommit + ':' + tooltipSource.path]), tooltipSource.after);
 check(physical(tooltipSource.path), tooltipSource.after);

 const {parent: commonParent, commit: commonCommit, ...commonRef} = COMMON_MODULE_SNAPSHOT;
 assert.equal(git(['rev-list', '--parents', '-n', '1', commonCommit]).toString().trim(),
  commonCommit + ' ' + commonParent);
 git(['merge-base', '--is-ancestor', snapshotCommit, commonParent]);
 assert.ok(equal(git(['show', commonParent + ':' + path]), tooltipRosterBytes));
 const commonBytes = git(['show', commonCommit + ':' + path]);
 check(commonBytes, commonRef);
 const commonRoster = JSON.parse(commonBytes);
 assert.deepEqual({...commonRoster, symbol_uses: current.symbol_uses}, current);
 assert.deepEqual(commonRoster.symbol_uses.map(roleKey), current.symbol_uses.map(roleKey));
 for (const ref of [COMMON_MODULE_REVIEW, COMMON_MODULE_SOURCE]) {
  const committed = git(['show', commonCommit + ':' + ref.path]);
  check(committed, ref);
  assert.ok(equal(physical(ref.path), committed));
 }
 const commonReview = JSON.parse(physical(COMMON_MODULE_REVIEW.path));
 assert.equal(commonReview.status, 'reviewed');
 assert.equal(commonReview.line, 'main');
 assert.equal(commonReview.source_only, true);
 const commonRoles = ['A11yModule', 'HighContrastModeDetector'].map(symbol =>
  JSON.stringify(['legacy-core/internal/common-module.ts', '@angular/cdk/a11y', symbol]));
 assert.deepEqual(commonReview.reviews.map(roleKey), commonRoles);
 const changedCommonRoles = [];
 for (const [index, row] of commonRoster.symbol_uses.entries()) {
  const prior = current.symbol_uses[index];
  if (JSON.stringify(row) === JSON.stringify(prior)) continue;
  const key = roleKey(row);
  changedCommonRoles.push(key);
  const decision = commonReview.reviews.find(review => roleKey(review) === key);
  assert.ok(decision);
  const priorReviewBytes = git(['show', commonParent + ':' + prior.source_review.path]);
  assert.equal(hash(priorReviewBytes), prior.source_review.sha256);
  const priorDecision = JSON.parse(priorReviewBytes).reviews.find(review => roleKey(review) === key);
  assert.ok(priorDecision);
  assert.equal(decision.conclusion, priorDecision.conclusion);
  assert.equal(decision.candidate_source_sha256, COMMON_MODULE_SOURCE.sha256);
  assert.equal(row.candidate_source_sha256, COMMON_MODULE_SOURCE.sha256);
  assert.deepEqual(decision.prior_source_review, prior.source_review);
  assert.deepEqual(row.source_review, {path: COMMON_MODULE_REVIEW.path, sha256: COMMON_MODULE_REVIEW.sha256});
  assert.deepEqual(row.source_review_history, [{prior_source_review: prior.source_review,
   reason: 'Revalidate the retained public common-module role using the current accessibility source, type and runtime evidence.'}]);
  const {source_review_history, ...normalized} = row;
  assert.deepEqual({...normalized, source_review: prior.source_review}, prior);
 }
 assert.deepEqual(changedCommonRoles, commonRoles);

 const {parent: formParent, commit: formCommit, ...formRef} = FORM_FIELD_SNAPSHOT;
 assert.equal(git(['rev-list', '--parents', '-n', '1', formCommit]).toString().trim(), formCommit + ' ' + formParent);
 git(['merge-base', '--is-ancestor', commonCommit, formParent]);
 assert.ok(equal(git(['show', formParent + ':' + path]), commonBytes));
 const currentBytes = git(['show', formCommit + ':' + path]);
 check(currentBytes, formRef);
 const formRoster = JSON.parse(currentBytes);
 assert.equal(formRoster.current_source_population_sha256, 'a6e05752f384da934835f350c24ad475f1798c48617ccd13092ba64d0a15b0f2');
 assert.equal(formRoster.current_uses, 1917);
 assert.equal(formRoster.symbol_use_count, 343);
 assert.equal(formRoster.live_symbol_use_count, 338);
 assert.equal(formRoster.symbol_uses.length, 343);
 assert.deepEqual(formRoster.source_snapshot_history.slice(0, -1), commonRoster.source_snapshot_history);
 assert.deepEqual(formRoster.source_snapshot_history.at(-1), {
  ledger_sha256: commonRef.sha256, source_population_sha256: commonRoster.current_source_population_sha256,
  symbol_use_count: 338,
  reason: 'Record the Form Field signal-state source, review its five new Angular Core roles, and preserve the retired role.',
 });
 assert.deepEqual({...formRoster, current_source_population_sha256: commonRoster.current_source_population_sha256,
  current_uses: 1912, symbol_use_count: 338, live_symbol_use_count: 333,
  source_snapshot_history: commonRoster.source_snapshot_history, symbol_uses: commonRoster.symbol_uses}, commonRoster);

 const formFile = 'legacy-form-field/form-field.ts';
 const fieldImage = formSource.getTransition('projects/ngx-material-legacy/' + formFile).after;
 for (const ref of [FORM_FIELD_REVIEW, FORM_FIELD_RUNTIME]) {
  const committed = git(['show', formCommit + ':' + ref.path]);
  check(committed, ref);
  assert.ok(equal(physical(ref.path), committed));
 }
 const formReview = JSON.parse(physical(FORM_FIELD_REVIEW.path));
 assert.equal(formReview.status, 'reviewed');
 assert.equal(formReview.line, 'main');
 assert.equal(formReview.full_release_admission_granted, false);
 assert.equal(formReview.reviews.length, 10);
 assert.ok(formReview.reviews.every(row => row.file === formFile && row.candidate_source_sha256 === fieldImage.sha256));
 const reviewedFormRoles = new Map(formReview.reviews.map(row => [roleKey(row), row]));
 assert.equal(reviewedFormRoles.size, formReview.reviews.length);
 const retainedRoles = [];
 for (const [index, prior] of commonRoster.symbol_uses.entries()) {
  const row = formRoster.symbol_uses[index];
  if (prior.file !== formFile) {
   assert.deepEqual(row, prior);
   continue;
  }
  assert.equal(roleKey(row), roleKey(prior));
  const review = reviewedFormRoles.get(roleKey(row));
  assert.deepEqual(review.prior_source_review, prior.source_review);
  assert.equal(row.candidate_source_sha256, fieldImage.sha256);
  assert.deepEqual(row.source_review, FORM_FIELD_REVIEW);
  assert.deepEqual(row.source_review_history.slice(0, -1), prior.source_review_history);
  assert.deepEqual(row.source_review_history.at(-1).prior_source_review, prior.source_review);
  assert.deepEqual({...row, candidate_source_sha256: prior.candidate_source_sha256,
   source_review: prior.source_review, source_review_history: prior.source_review_history,
   occurrences: prior.occurrences}, prior);
  retainedRoles.push(row.symbol);
 }
 assert.deepEqual(retainedRoles, ['Injector','ValidatorFn','AfterViewChecked','assertInInjectionContext','inject']);
 const newRoles = formRoster.symbol_uses.slice(338);
 assert.deepEqual(newRoles.map(row => row.symbol), ['EffectRef','Signal','effect','isSignal','untracked']);
 for (const row of newRoles) {
  assert.equal(row.module, '@angular/core');
  assert.equal(row.file, formFile);
  assert.equal(row.candidate_source_sha256, fieldImage.sha256);
  assert.equal(row.occurrences.length, 1);
  assert.equal(row.status, 'reviewed');
  assert.equal(row.disposition, 'closed');
  assert.deepEqual(row.source_review, FORM_FIELD_REVIEW);
  assert.equal(reviewedFormRoles.get(roleKey(row)).conclusion, 'stable-public-peer');
 }

 const {parent:autoParent,commit:autoCommit,...autoRef}=AUTOCOMPLETE_SNAPSHOT;
 assert.equal(git(['rev-list','--parents','-n','1',autoCommit]).toString().trim(),autoCommit+' '+autoParent);
 git(['merge-base','--is-ancestor',formCommit,autoParent]);
 assert.ok(equal(git(['show',autoParent+':'+path]),currentBytes));
 const autoBytes=git(['show',autoCommit+':'+path]);
 check(autoBytes,autoRef);
 for(const ref of [AUTOCOMPLETE_REVIEW,AUTOCOMPLETE_SOURCE]){
  const committed=git(['show',autoCommit+':'+ref.path]);
  check(committed,ref);
  assert.ok(equal(physical(ref.path),committed));
 }
 const autoReview=JSON.parse(physical(AUTOCOMPLETE_REVIEW.path));
 assert.equal(autoReview.status,'reviewed');
 assert.equal(autoReview.line,'main');
 const autoRoster=JSON.parse(autoBytes);
 assert.equal(autoRoster.current_source_population_sha256,'8b2aeb3c6949100a47da787b90f05dc77f1d2fe977738f403c5b9617509f6d7b');
 assert.equal(autoRoster.current_uses,1918);
 assert.equal(autoRoster.symbol_use_count,344);
 assert.equal(autoRoster.live_symbol_use_count,339);
 assert.equal(autoRoster.symbol_uses.length,344);
 assert.deepEqual(autoRoster.source_snapshot_history.slice(0,-1),formRoster.source_snapshot_history);
 const autoPrior=autoRoster.source_snapshot_history.at(-1);
 assert.equal(autoPrior.ledger_sha256,formRef.sha256);
 assert.equal(autoPrior.source_population_sha256,formRoster.current_source_population_sha256);
 assert.equal(autoPrior.symbol_use_count,343);
 assert.deepEqual({...autoRoster,current_source_population_sha256:formRoster.current_source_population_sha256,
  current_uses:1917,symbol_use_count:343,live_symbol_use_count:338,
  source_snapshot_history:formRoster.source_snapshot_history,symbol_uses:formRoster.symbol_uses},formRoster);
 const oldAuto=new Map(formRoster.symbol_uses.map(row=>[roleKey(row),row]));
 const changedAuto=autoRoster.symbol_uses.filter(row=>JSON.stringify(oldAuto.get(roleKey(row)))!==JSON.stringify(row));
 const autoFile='legacy-autocomplete/internal/autocomplete-trigger-base.ts';
 const autoKeys=[[autoFile,'@angular/cdk/layout','BreakpointObserver'],[autoFile,'@angular/cdk/layout','Breakpoints'],
  ['legacy-input/input.ts','@angular/core','ElementRef'],[autoFile,'@angular/core','isWritableSignal']].map(row=>JSON.stringify(row));
 assert.deepEqual(changedAuto.map(roleKey),autoKeys);
 assert.deepEqual(autoReview.reviews.map(roleKey).sort(),[...autoKeys].sort());
 const autoBound=[autoSource];
 for(const row of changedAuto){
  const file='projects/ngx-material-legacy/'+row.file,bytes=physical(file);
  assert.equal(hash(bytes),row.candidate_source_sha256);
  const ref={path:file,sha256:hash(bytes),bytes:bytes.length};
  autoBound.push(ref);
  assert.deepEqual(row.source_review,AUTOCOMPLETE_REVIEW);
  assert.equal(autoReview.reviews.find(review=>roleKey(review)===roleKey(row)).candidate_source_sha256,ref.sha256);
 }

 const liveRaw=physical(LIVE_REVIEW_CONTINUATION.path);
 check(liveRaw,LIVE_REVIEW_CONTINUATION);
 const live=JSON.parse(liveRaw);
 assert.equal(live.schema_version,1);
 assert.equal(live.line,'main');
 assert.equal(live.role,'main current authored role review source continuation');
 assert.equal(live.source_only,true);
 assert.equal(live.artifact_or_audit_admission_granted,false);
 assert.deepEqual(live.before,autoRef);
 const {parent:liveParent,commit:liveCommit,after:liveRef,evidence:liveEvidence}=live.step;
 assert.equal(liveRef.path,path);
 assert.equal(git(['rev-list','--parents','-n','1',liveCommit]).toString().trim(),liveCommit+' '+liveParent);
 git(['merge-base','--is-ancestor',autoCommit,liveParent]);
 assert.ok(equal(git(['show',liveParent+':'+path]),autoBytes));
 const liveBytes=git(['show',liveCommit+':'+path]);
 check(liveBytes,liveRef);
 assert.deepEqual(inertRoster.before,liveRef);
 assert.equal(liveEvidence.length,2);
 const verdicts=new Map();
 for(const ref of liveEvidence){
  const committed=git(['show',liveCommit+':'+ref.path]);
  check(committed,ref);
  assert.ok(equal(physical(ref.path),committed));
  const proof=JSON.parse(committed);
  assert.equal(proof.status,'reviewed');
  assert.equal(proof.line,'main');
  for(const decision of proof.reviews){
   const key=roleKey(decision);
   assert.ok(!verdicts.has(key));
   verdicts.set(key,{decision,ref});
  }
 }
 const liveRoster=JSON.parse(liveBytes);
 assert.equal(liveRoster.current_source_population_sha256,'9b716a5695fe28254bd4bed451993b470cb9bf921c8c1755d7efafb03df1f228');
 assert.deepEqual(liveRoster.symbol_uses.map(roleKey),autoRoster.symbol_uses.map(roleKey));
 assert.deepEqual(liveRoster.source_snapshot_history.slice(0,-1),autoRoster.source_snapshot_history);
 const liveSnapshot=liveRoster.source_snapshot_history.at(-1);
 assert.equal(liveSnapshot.ledger_sha256,autoRef.sha256);
 assert.equal(liveSnapshot.source_population_sha256,autoRoster.current_source_population_sha256);
 assert.equal(liveSnapshot.symbol_use_count,344);
 assert.deepEqual({...liveRoster,symbol_uses:autoRoster.symbol_uses,
  current_source_population_sha256:autoRoster.current_source_population_sha256,
  source_snapshot_history:autoRoster.source_snapshot_history},autoRoster);
 const revisedLive=[];
 for(const [index,row] of liveRoster.symbol_uses.entries()){
  const prior=autoRoster.symbol_uses[index];
  if(JSON.stringify(prior)===JSON.stringify(row))continue;
  const key=roleKey(row);
  const {decision,ref}=verdicts.get(key);
  revisedLive.push(JSON.parse(key));
  assert.deepEqual(row.source_review,ref);
  assert.equal(decision.candidate_source_sha256,row.candidate_source_sha256);
  assert.equal(hash(physical('projects/ngx-material-legacy/'+row.file)),row.candidate_source_sha256);
  assert.deepEqual(row.source_review_history,[...(prior.source_review_history??[]),prior.source_review]);
  const {source_review_history,...reverted}=row;
  const normalized={...reverted,source_review:prior.source_review,candidate_source_sha256:prior.candidate_source_sha256};
  if(Object.hasOwn(prior,'source_review_history'))normalized.source_review_history=prior.source_review_history;
  assert.deepEqual(normalized,prior);
 }
 assert.deepEqual(revisedLive,live.changed_roles);
 assert.equal(revisedLive.length,12);
 assert.equal(revisedLive.length,verdicts.size);

 const productStep=inert.steps[0];
 assert.equal(productStep.commit,'e66e6ea437df774b07051f6636155e41fdea8679');
 const productRefs=productStep.updates.map(row=>row.after);
 assert.deepEqual(productRefs.map(ref=>ref.path),[
  'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts',
  'projects/ngx-material-legacy/legacy-dialog/internal/dialog-initial-focus.ts',
 ]);
 for (const ref of productRefs) {
  const committed=git(['show',productStep.commit+':'+ref.path]);
  check(committed,ref);
  assert.ok(equal(physical(ref.path),committed));
 }
 const inertProof=JSON.parse(inertReviewBytes);
 assert.equal(inertProof.status,'reviewed');
 assert.equal(inertProof.line,'main');
 assert.equal(inertProof.product_commit,productStep.commit);
 assert.deepEqual(inertProof.source_changes,productRefs);
 const finalRoster=JSON.parse(inertRosterBytes);
 const priorRoles=new Map(liveRoster.symbol_uses.map(row=>[roleKey(row),row]));
 const updatedRoles=new Map(finalRoster.symbol_uses.map(row=>[roleKey(row),row]));
 assert.equal(priorRoles.size,344);
 assert.equal(updatedRoles.size,347);
 assert.ok([...priorRoles.keys()].every(key=>updatedRoles.has(key)));
 const addedDialogRoles=[...updatedRoles.keys()].filter(key=>!priorRoles.has(key));
 assert.deepEqual(addedDialogRoles.map(key=>JSON.parse(key)),[
  ['legacy-dialog/internal/dialog-initial-focus.ts','@angular/cdk/a11y','FocusTrap'],
  ['legacy-dialog/internal/dialog-initial-focus.ts','@angular/cdk/a11y','IsFocusableConfig'],
  ['legacy-dialog/internal/dialog-initial-focus.ts','@angular/core','Injector'],
 ]);
 const decisions=new Map(inertProof.reviews.map(row=>[roleKey(row),row]));
 let updated=0;
 for(const [key,row] of updatedRoles){
  const previous=priorRoles.get(key);
  if(previous && JSON.stringify(previous)===JSON.stringify(row))continue;
  const decision=decisions.get(key);
  const source=productRefs.find(ref=>ref.path==='projects/ngx-material-legacy/'+row.file);
  assert.ok(decision&&source);
  assert.deepEqual(row.source_review,inertReview);
  assert.equal(row.candidate_source_sha256,source.sha256);
  assert.equal(decision.candidate_source_sha256,source.sha256);
  if(previous){
   const {source_review_history,...identity}=row;
   assert.deepEqual(source_review_history.slice(0,-1),previous.source_review_history??[]);
   assert.deepEqual(source_review_history.at(-1).prior_source_review,previous.source_review);
   const normalized={...identity,source_review:previous.source_review,
    candidate_source_sha256:previous.candidate_source_sha256,occurrences:previous.occurrences};
   if(Object.hasOwn(previous,'source_review_history'))normalized.source_review_history=previous.source_review_history;
   assert.deepEqual(normalized,previous);
   updated++;
  }
 }
 assert.equal(updated,36);
 assert.equal(finalRoster.current_source_population_sha256,'5891a84edb35c82afd1a75b561c873a0f4b4051c5f5ab8ffe9d9af3331b91d28');
 assert.equal(finalRoster.current_uses,1921);
 assert.equal(finalRoster.symbol_use_count,347);
 assert.equal(finalRoster.live_symbol_use_count,342);
 assert.deepEqual(finalRoster.source_snapshot_history.slice(0,-1),liveRoster.source_snapshot_history);
 assert.deepEqual(finalRoster.source_snapshot_history.at(-1),{
  ledger_sha256:liveRef.sha256,source_population_sha256:liveRoster.current_source_population_sha256,
  symbol_use_count:344,reason:'Review three new public imports and the existing Dialog callers after the inert-focus correction.',
 });
 assert.deepEqual({...finalRoster,symbol_uses:liveRoster.symbol_uses,
  current_source_population_sha256:liveRoster.current_source_population_sha256,
  current_uses:liveRoster.current_uses,symbol_use_count:liveRoster.symbol_use_count,
  live_symbol_use_count:liveRoster.live_symbol_use_count,source_snapshot_history:liveRoster.source_snapshot_history},liveRoster);

 const currentModalRoster=JSON.parse(modalRosterBytes);
 const modalDecisions=new Map(JSON.parse(physical(modalReview.path)).reviews.map(row=>[roleKey(row),row]));
 const changedSelectRoles=[];
 for(const [index,row] of currentModalRoster.symbol_uses.entries()){
  const prior=finalRoster.symbol_uses[index];
  assert.equal(roleKey(row),roleKey(prior));
  if(isDeepStrictEqual(row,prior))continue;
  changedSelectRoles.push([row.module,row.symbol]);
  assert.equal('projects/ngx-material-legacy/'+row.file,selectPath);
  assert.deepEqual(row.source_review,modalReview);
  assert.equal(row.candidate_source_sha256,modalSource.source_after.sha256);
  const decision=modalDecisions.get(roleKey(row));
  assert.equal(decision.candidate_source_sha256,row.candidate_source_sha256);
  const {source_review_history,...identity}=row;
  assert.deepEqual(source_review_history.slice(0,-1),prior.source_review_history??[]);
  assert.deepEqual(source_review_history.at(-1).prior_source_review,prior.source_review);
  const normalized={...identity,source_review:prior.source_review,candidate_source_sha256:prior.candidate_source_sha256};
  if(Object.hasOwn(prior,'source_review_history'))normalized.source_review_history=prior.source_review_history;
  assert.deepEqual(normalized,prior);
 }
 assert.deepEqual(changedSelectRoles,[['@angular/cdk/keycodes','ESCAPE'],['@angular/core','AfterViewInit'],
  ['@angular/core','Injector'],['@angular/material/select','MAT_SELECT_CONFIG'],['@angular/core','signal']]);
 assert.deepEqual(currentModalRoster.source_snapshot_history.slice(0,-1),finalRoster.source_snapshot_history);
 const modalSnapshot=currentModalRoster.source_snapshot_history.at(-1);
 assert.equal(modalSnapshot.ledger_sha256,inertRoster.after.sha256);
 assert.equal(modalSnapshot.source_population_sha256,finalRoster.current_source_population_sha256);
 assert.equal(modalSnapshot.symbol_use_count,finalRoster.symbol_use_count);
 assert.deepEqual({...currentModalRoster,symbol_uses:finalRoster.symbol_uses,
  source_snapshot_history:finalRoster.source_snapshot_history,
  current_source_population_sha256:finalRoster.current_source_population_sha256},finalRoster);

 const continuedRoster = ({parent, commit, after}, previousCommit, previousBytes) => {
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  git(['merge-base', '--is-ancestor', previousCommit, parent]);
  assert.ok(equal(git(['show', parent + ':' + path]), previousBytes));
  const bytes = git(['show', commit + ':' + path]);
  check(bytes, after);
  return bytes;
 };
 const menuRosterBytes = continuedRoster(MENU_SNAPSHOT, modalCommit, modalRosterBytes);
 const menuRoster = JSON.parse(menuRosterBytes);
 assert.equal(menuRoster.current_source_population_sha256,
  'd87c1a7f1aac6ded24fbcbda076b0c6be60e0ad70c46d7165b0623099b35fcde');
 assert.deepEqual({...menuRoster, current_source_population_sha256: currentModalRoster.current_source_population_sha256},
  currentModalRoster);
 const menuReviewBytes = git(['show', MENU_SNAPSHOT.commit + ':' + MENU_REVIEW.path]);
 check(menuReviewBytes, MENU_REVIEW);
 const menuReview = JSON.parse(menuReviewBytes);
 assert.equal(menuReview.source_commit, 'e0105ebbbad1aac51dffc5cea264afc4bce972df');
 git(['merge-base', '--is-ancestor', menuReview.source_commit, MENU_SNAPSHOT.parent]);
 check(git(['show', menuReview.source_commit + ':' + MENU_SOURCE.path]), MENU_SOURCE);
 check(git(['show', MENU_SNAPSHOT.commit + ':' + menuReview.transition.path]), menuReview.transition);
 assert.equal(menuReview.status, 'reviewed');
 assert.equal(menuReview.line, 'main');
 assert.equal(menuReview.reviews.length, 41);
 assert.ok(menuReview.reviews.every(row => 'projects/ngx-material-legacy/' + row.file === MENU_SOURCE.path
  && row.candidate_source_sha256 === MENU_SOURCE.sha256));

 const accessibilityBytes = continuedRoster(ACCESSIBILITY_SNAPSHOT, MENU_SNAPSHOT.commit, menuRosterBytes);
 const accessibilityRoster = JSON.parse(accessibilityBytes);
 assert.deepEqual({...accessibilityRoster, symbol_uses: menuRoster.symbol_uses}, menuRoster);
 const accessibilityReviewBytes = git(['show', ACCESSIBILITY_SNAPSHOT.commit + ':' + ACCESSIBILITY_REVIEW.path]);
 check(accessibilityReviewBytes, ACCESSIBILITY_REVIEW);
 const accessibilityReview = JSON.parse(accessibilityReviewBytes);
 assert.equal(accessibilityReview.status, 'reviewed');
 assert.equal(accessibilityReview.line, 'main');
 const previousAccessibilityBytes = git(['show', ACCESSIBILITY_SNAPSHOT.parent + ':' + accessibilityReview.prior_review.path]);
 check(previousAccessibilityBytes, accessibilityReview.prior_review);
 check(git(['show', ACCESSIBILITY_SNAPSHOT.commit + ':' + accessibilityReview.current_review.path]),
  accessibilityReview.current_review);
 const previousAccessibility = JSON.parse(previousAccessibilityBytes);
 assert.deepEqual(accessibilityReview.reviews.map(roleKey), commonRoles);
 assert.deepEqual(previousAccessibility.reviews.map(roleKey), commonRoles);
 const refreshedCommonRoles = [];
 for (const [index, row] of accessibilityRoster.symbol_uses.entries()) {
  const prior = menuRoster.symbol_uses[index];
  if (isDeepStrictEqual(row, prior)) continue;
  const key = roleKey(row);
  const decision = accessibilityReview.reviews.find(review => roleKey(review) === key);
  assert.ok(decision);
  assert.equal(decision.conclusion, previousAccessibility.reviews.find(review => roleKey(review) === key).conclusion);
  assert.equal(decision.candidate_source_sha256, COMMON_MODULE_SOURCE.sha256);
  assert.equal(row.candidate_source_sha256, COMMON_MODULE_SOURCE.sha256);
  assert.deepEqual(prior.source_review, accessibilityReview.prior_review);
  assert.deepEqual(decision.prior_source_review, prior.source_review);
  assert.deepEqual(row.source_review, ACCESSIBILITY_REVIEW);
  assert.deepEqual({...row, source_review: prior.source_review}, prior);
  refreshedCommonRoles.push(key);
 }
 assert.equal(accessibilityRoster.symbol_uses.length, menuRoster.symbol_uses.length);
 assert.deepEqual(refreshedCommonRoles, commonRoles);
 const CURRENT = ACCESSIBILITY_SNAPSHOT.after;

 const olderBaseline=git(['show',inertParent+':'+inertBaseline.path]);
 const formerFocus='c63b9af0076ce1ae261c0e8529b4c0f496c2b42b3b6edf1e270b3217fdea44e1';
 const focusSource="current.source_files.find(m=>m.path==='projects/ngx-material-legacy/legacy-dialog/internal/dialog-initial-focus.ts')?.sha256";
 const inertBaselineEdits=[
  ['import {qualifyCurrentDialogRetiredUse}', 'import {isCurrentDialogRetirementSource,qualifyCurrentDialogRetiredUse}'],
  [focusSource+"==='"+formerFocus+"'",'isCurrentDialogRetirementSource('+focusSource+')'],
  ["source?.sha256==='"+formerFocus+"'",'isCurrentDialogRetirementSource(source?.sha256)'],
 ].map(([before,after])=>{
  const offset=olderBaseline.indexOf(before);
  assert.ok(offset>=0&&offset===olderBaseline.lastIndexOf(before));
  return {offset,before,after};
 });
 const inertBaselineTransition={...inertBaseline,parent:inertParent,commit:inertCommit,edits:inertBaselineEdits};

 const a=JSON.parse(old),b=JSON.parse(next),changed=[];assert.equal(a.symbol_uses.length,336);assert.equal(b.symbol_uses.length,336);
 for(let i=0;i<336;i++){
  const x=a.symbol_uses[i],y=b.symbol_uses[i];assert.deepEqual([x.file,x.module,x.symbol],[y.file,y.module,y.symbol]);
  if(JSON.stringify(x)!==JSON.stringify(y)){
   changed.push([x.file,x.module,x.symbol]);const normalized=structuredClone(y);normalized.source_review=x.source_review;
   if(x.file==='legacy-tabs/tab-label.ts')normalized.candidate_source_sha256=x.candidate_source_sha256;
   assert.deepEqual(normalized,x);
  }
 }
 assert.deepEqual(changed,[...['Injector','ProviderToken','runInInjectionContext'].map(symbol=>['legacy-tabs/internal/public-constructor-context.ts','@angular/core',symbol]),...['Inject','Optional','TemplateRef','ViewContainerRef'].map(symbol=>['legacy-tabs/tab-label.ts','@angular/core',symbol])]);
 const normalized=structuredClone(b);normalized.symbol_uses=a.symbol_uses;normalized.current_source_population_sha256=a.current_source_population_sha256;normalized.source_snapshot_history=a.source_snapshot_history;assert.deepEqual(normalized,a);
 const typeParent='d809eb8ab440a0fc0a7b8fe65423016255cbed0e',typeCommit='f569667b366b23b36280c5c2a10e9f87351472bd';
 assert.equal(git(['rev-list','--parents','-n','1',typeCommit]).toString().trim(),typeCommit+' '+typeParent);git(['merge-base','--is-ancestor',typeCommit,parent]);
 const edits=[
  ['projects/ngx-material-legacy/legacy-tabs/tab-label.ts','5ff08854377bb33070d69ee6fb4f7a346d37bebf4aefb6f0fd7a48f6a98621ff',support[3].sha256,']);\n    label._closestTab',']) as MatLegacyTabLabel;\n    label._closestTab'],
  ['projects/ngx-material-legacy/legacy-tabs/internal/tab-base.ts','c2c5c4a69762261f8e8241e1325f381d6ad2c431a2734d354c85c84244d3291a',support[4].sha256,'value && value._closestTab === this','value && (value as MatTabLabel & {_closestTab?: unknown})._closestTab === this'],
 ];
 for(const [file,beforeSha,afterSha,beforeText,afterText]of edits){const before=git(['show',typeParent+':'+file]),after=git(['show',typeCommit+':'+file]);assert.equal(hash(before),beforeSha);assert.equal(hash(after),afterSha);const text=before.toString();assert.equal(text.split(beforeText).length,2);assert.ok(Buffer.from(text.replace(beforeText,afterText)).equals(after));assert.ok(physical(file).equals(after));}
 const references = new Map();
 for (const ref of [{path: SELF, sha256: hash(image), bytes: image.length}, CURRENT, CONTINUATION,
  SELECT_CONTINUATION, modalSource.source_after, select.review, ANIMATION_CONTINUATION, ...animationSupport,
  CONTEXT_CONTINUATION, ...contextSupport, WITNESS_CONTINUATION, ...witnessSupport, TOOLTIP_PRODUCT,
  tooltipSource.after, COMMON_MODULE_REVIEW, COMMON_MODULE_SOURCE, FORM_FIELD_REVIEW, FORM_FIELD_RUNTIME,
  AUTOCOMPLETE_REVIEW,AUTOCOMPLETE_SOURCE,...autoBound,
  LIVE_REVIEW_CONTINUATION,...liveEvidence,DIALOG_INERT_REVIEW,inertReview,inertBaseline.after,...productRefs,
  modalPacketRef,modalReview,modalSourceProof,
  MENU_SOURCE,MENU_REVIEW,menuReview.transition,ACCESSIBILITY_REVIEW,accessibilityReview.prior_review,accessibilityReview.current_review,
  ...formSource.bound, ...support]) {
  if (references.has(ref.path)) assert.deepEqual(references.get(ref.path), ref);
  else references.set(ref.path, {...ref});
 }
 const bound = [...references.values()];
 const consume=()=>{assert.ok(physical(SELF).equals(image));for(const ref of bound){const before=physical(ref.path),supplied=read(ref.path);check(before,ref);assert.ok(equal(before,supplied),'nonphysical current authored tab source '+ref.path);assert.ok(equal(before,physical(ref.path)));}assert.ok(equal(physical(SELF),image));};
 const assertCurrent=()=>transaction(root,consume);
 const qualify=ref=>transaction(root,()=>{
  assert.ok(ref&&typeof ref==='object'&&!types.isProxy(ref)&&Object.getPrototypeOf(ref)===Object.prototype);
  const fields=Object.getOwnPropertyDescriptors(ref),keys=Reflect.ownKeys(fields);assert.ok(keys.every(k=>typeof k==='string'));assert.deepEqual(keys.sort(),Object.hasOwn(fields,'bytes')?['bytes','path','sha256']:['path','sha256']);for(const field of Object.values(fields))assert.ok(Object.hasOwn(field,'value')&&field.enumerable);
  if(fields.path.value!==path)return null;const prior=[BEFORE,AFTER,...rosterTransitions.map(row=>row.after),tooltipRosterRef,commonRef,formRef,autoRef,liveRef,inertRoster.after,modalRoster.after,MENU_SNAPSHOT.after,CURRENT].find(r=>r.sha256===fields.sha256.value);assert.ok(prior,'unknown authored tab source identity');if(fields.bytes)assert.equal(fields.bytes.value,prior.bytes);consume();assert.deepEqual(Object.getOwnPropertyDescriptors(ref),fields,'authored tab reference changed during callback');return {path,sha256:CURRENT.sha256,...(fields.bytes?{bytes:CURRENT.bytes}:{})};
 });
 consume();return {before:{...BEFORE},after:{...CURRENT},bound:structuredClone(bound),assertCurrent,qualify,
  retirementCheckTransition: structuredClone(animation.baseline),
  inertBaselineTransition: structuredClone(inertBaselineTransition),historical_bytes_exposed:false,audit_credit:false};
});}
