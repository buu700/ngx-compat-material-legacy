/** @license Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester. Use of this source code is governed by the MIT license in LICENSE. */
/** Finite MAIN matrix source proof. This grants no artifact or audit admission. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,realpathSync} from 'node:fs';
import {types} from 'node:util';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {verifyAutocompleteNoopTestSource} from './autocomplete-current-spec-source-successor.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {currentHistoricalSpecInventory, dialogCloseInventoryCommit, historicalSpecInventoryCommit, labelInputInventoryCommit,
 lifecycleSpecInventoryCommit, pseudoCheckboxInventoryCommit, lazyMenuTimingCommit, selectModalInventoryCommit,
 currentLabelInputMatrix, currentLabelInputSource, currentOptionMotionTestSource} from './current-historical-spec-inventory.mjs';
import {currentMainFormFieldPeerStateSource} from './current-main-form-field-peer-state-source.mjs';
import {lazyMenuSourcePacket, lazyMenuSourceTransition} from './main-lazy-menu-historical-source.mjs';
const SELF='scripts/current-tool-matrix-source.mjs',image=readFileSync(fileURLToPath(import.meta.url)),GIT_PATH=process.env.PATH;assert.equal(typeof GIT_PATH,'string');
const hash=x=>createHash('sha256').update(x).digest('hex');
export const currentToolMatrixSourceLoadedImage=Object.freeze({path:SELF,sha256:hash(image),bytes:image.length});
const PACKET=Object.freeze({path:'compatibility/rc/current-tool-matrix-source-successor-v1.json',sha256:'c549c141764d499b30cd46fede7138ea89903a6d7e709f144ed5eb528fcd3e10',bytes:14943});
const INPUT_PACKET=Object.freeze({path:'compatibility/rc/current-tool-matrix-input-successor-v1.json',sha256:'df06856c53ceedd1c3700e2e5b372e34442f04d82438c940fefebb8fe3c9381b',bytes:14712});
const FINAL_PACKET=Object.freeze({path:'compatibility/rc/current-tool-matrix-final-product-v1.json',sha256:'ddb70c833108cd3e446a46b29561b7d3ca89f7a50bfe18acad931a83ebc2d077',bytes:26543});
const LIVE_PACKET=Object.freeze({path:'compatibility/rc/current-tool-matrix-live-product-successor-v1.json',sha256:'5a3b9139f2916d38c8bce7d3305c284abd501df137ddec7c2d469d78ce17c268',bytes:4563});
const TOOLTIP_PACKET = {path: 'compatibility/rc/tooltip-material16-product-source-v1.json',
 sha256: '3b97f7086ae56fd67909a4261fa301ec8310f5e4160db862fcf9fa3ae701ce45', bytes: 2854};
const TOOLTIP_REVIEW = {path: 'tests/historical_eight_matrix_roster_probe.mjs',
 sha256: 'd28214543bc8a95b7eebbd693b622cb57b5798810475db0fb8e69f25538e831a', bytes: 9774};
const TOOLTIP_REVIEW_COMMIT = '65bd2d31068c7341461b9d7e3a53f9439b997fd0';
const parent='aec05d8f6baf3dfdd92581504291309992abcb89',commit='1e26eefba6fa380b520ae05cb6f9ff3ea734545a',pointerParent='d648f9de6d325aab1f858130d0cb8d93e5e5adaa',pointerCommit='45bbb3016f631296c08cf0eaa5f54a0e61455cf1';
const newCase='historical-legacy-artifact/original-and-shared-cases/src/material/legacy-autocomplete/autocomplete.spec.ts#179';
const match=(raw,ref)=>{assert.equal(hash(raw),ref.sha256);assert.equal(raw.length,ref.bytes);};
const activeRoots=new Map(),isProxy=types.isProxy;
// Keep the physical comparison independent of methods changed by a supplied reader.
const bufferEquals = Buffer.prototype.equals;
const bufferIsBuffer = Buffer.isBuffer;
const apply = Reflect.apply;
const sameBytes = (actual, supplied) => apply(bufferEquals, actual, [supplied]);
function replay(before, edits) {
  let position = 0;
  const parts = [];
  for (const edit of edits) {
    assert.deepEqual(Object.keys(edit).sort(), ['after', 'before', 'offset']);
    assert.ok(Number.isSafeInteger(edit.offset) && edit.offset >= position);
    assert.equal(typeof edit.before, 'string');
    assert.equal(typeof edit.after, 'string');
    assert.notEqual(edit.before, edit.after);
    const removed = Buffer.from(edit.before);
    assert.ok(sameBytes(before.subarray(edit.offset, edit.offset + removed.length), removed));
    parts.push(before.subarray(position, edit.offset), Buffer.from(edit.after));
    position = edit.offset + removed.length;
  }
  parts.push(before.subarray(position));
  return Buffer.concat(parts);
}
function transaction(root,operation){const key=realpathSync(root),prior=activeRoots.get(key);if(prior){prior.violation=true;throw Error('reentrant matrix source');}const state={violation:false};activeRoots.set(key,state);try{const value=operation();assert.equal(state.violation,false,'swallowed reentrant matrix source');return value;}finally{activeRoots.delete(key);}}
export function currentToolMatrixSource(options={}){
 assert.ok(options&&typeof options==='object'&&!isProxy(options)&&Object.getPrototypeOf(options)===Object.prototype);const descriptors=Object.getOwnPropertyDescriptors(options);assert.ok(Reflect.ownKeys(descriptors).every(k=>typeof k==='string'&&['root','read'].includes(k)));for(const d of Object.values(descriptors))assert.ok(Object.hasOwn(d,'value'));
 const root=resolve(descriptors.root?.value??process.cwd()),provided=descriptors.read?.value;assert.ok(provided===undefined||typeof provided==='function');return transaction(root,()=>{
 const bound=new Map();
 const HINT_PACKET={path:'compatibility/rc/current-tool-matrix-hint-id-source-successor-v1.json',sha256:'1a5a6a9d5650a848ea8df8a9f3efa9715447df1f39b9672327f79f1fd0a86efc',bytes:6743};
 const hintRaw=readEvidenceMember(root,HINT_PACKET.path);match(hintRaw,HINT_PACKET);const hint=JSON.parse(hintRaw);assert.equal(hint.schema_version,1);assert.equal(hint.role,'current-tool-matrix-hint-id-source-successor');assert.equal(hint.source_only,true);assert.equal(hint.historical_programs_executed,false);assert.equal(hint.artifact_or_audit_admission_granted,false);assert.equal(hint.g11_claim,'not-passed');assert.equal(hint.source_parent,'11767b00a96caa175a206388551c9f014c7513fb');assert.equal(hint.source_commit,'7e9ecb0a8fe31d44c1f37b8a509fc58c6ab705ad');
 const hintPaths=['projects/ngx-material-legacy/legacy-form-field/form-field.ts','projects/ngx-material-legacy/legacy-form-field/hint.ts','projects/ngx-material-legacy/legacy-form-field/internal/hint-id.ts','tests/form-field-subscript-motion/manual-probe.mjs'];assert.deepEqual(hint.transitions.map(t=>t.path),hintPaths);assert.deepEqual(hint.transitions.map(t=>t.prior_exists),[true,true,false,true]);
 const hintEnv={PATH:GIT_PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'},hintGit=args=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env:hintEnv,maxBuffer:8*1024*1024});assert.equal(hintGit(['rev-list','--parents','-n','1',hint.source_commit]).toString().trim(),hint.source_commit+' '+hint.source_parent);hintGit(['merge-base','--is-ancestor',hint.source_commit,'HEAD']);
 const MOTION_PACKET={path:'compatibility/rc/current-tool-matrix-form-motion-source-v1.json',sha256:'cf82163179414117d45c6dba00af96e3af97dd872860af66ee8d3b64c4430cd1',bytes:1471};
 const motionRaw=readEvidenceMember(root,MOTION_PACKET.path);match(motionRaw,MOTION_PACKET);const motion=JSON.parse(motionRaw);
 assert.equal(motion.schema_version,1);assert.equal(motion.role,'finite-current-matrix-form-motion-source');assert.equal(motion.source_only,true);assert.equal(motion.historical_programs_executed,false);assert.equal(motion.artifact_or_audit_admission_granted,false);assert.equal(motion.g11_claim,'not-passed');assert.equal(motion.transitions.length,1);
 const change=motion.transitions[0];assert.equal(change.path,hintPaths[0]);assert.equal(change.parent,'c72d0ed6b9bbb918eb08b4c4efb37bcf89894707');assert.equal(change.commit,'ceb5ab6ff0b910436768384a622299f4b01d2da3');assert.deepEqual(change.before,hint.transitions[0].after);
 assert.equal(hintGit(['rev-list','--parents','-n','1',change.commit]).toString().trim(),change.commit+' '+change.parent);hintGit(['merge-base','--is-ancestor',hint.source_commit,change.parent]);hintGit(['merge-base','--is-ancestor',change.commit,'HEAD']);
 const motionBefore=hintGit(['show',change.parent+':'+change.path]),motionAfter=hintGit(['show',change.commit+':'+change.path]);match(motionBefore,change.before);match(motionAfter,change.after);let motionCursor=0;const motionParts=[];for(const e of change.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=motionCursor);assert.equal(typeof e.before,'string');assert.equal(typeof e.after,'string');assert.notEqual(e.before,e.after);const prior=Buffer.from(e.before);assert.ok(motionBefore.subarray(e.offset,e.offset+prior.length).equals(prior));motionParts.push(motionBefore.subarray(motionCursor,e.offset),Buffer.from(e.after));motionCursor=e.offset+prior.length;}motionParts.push(motionBefore.subarray(motionCursor));assert.ok(Buffer.concat(motionParts).equals(motionAfter));
 const formFieldPeerState = currentMainFormFieldPeerStateSource(root);
 const formField = formFieldPeerState.getTransition(change.path);
 const currentField = formFieldPeerState.getCurrent(change.path);
 assert.deepEqual(formField.before, change.after);
 for(const t of hint.transitions){assert.equal(t.before.path,t.path);assert.equal(t.after.path,t.path);const before=t.prior_exists?hintGit(['show',hint.source_parent+':'+t.path]):Buffer.alloc(0);if(!t.prior_exists)assert.equal(hintGit(['ls-tree',hint.source_parent,'--',t.path]).length,0);const after=hintGit(['show',hint.source_commit+':'+t.path]);match(before,t.before);match(after,t.after);let offset=0,parts=[];for(const e of t.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=offset);assert.equal(typeof e.before,'string');assert.equal(typeof e.after,'string');assert.notEqual(e.before,e.after);const prior=Buffer.from(e.before);assert.ok(before.subarray(e.offset,e.offset+prior.length).equals(prior));parts.push(before.subarray(offset,e.offset),Buffer.from(e.after));offset=e.offset+prior.length;}parts.push(before.subarray(offset));assert.ok(Buffer.concat(parts).equals(after));assert.ok((t.path===change.path?motionBefore:readEvidenceMember(root,t.path)).equals(after));}
 assert.equal(hint.packed_evidence.artifact_sha256,'877c8b62e1ea9b134d838043dda436abb4ccf9515041640fdb05dc6113727b0b');assert.equal(hint.packed_evidence.regular_members,512);assert.equal(hint.packed_evidence.changed_members,3);
 const WINDOW_PACKET={path:'compatibility/rc/current-tool-matrix-window-ssr-source-v1.json',sha256:'ede7efed7973d80638f81d5cb31d65079b39be4f193fa90f9fb381c179db5a2b',bytes:1230};
 const windowRaw=readEvidenceMember(root,WINDOW_PACKET.path);match(windowRaw,WINDOW_PACKET);const window=JSON.parse(windowRaw);assert.equal(window.schema_version,1);assert.equal(window.role,'finite-current-matrix-window-ssr-source');assert.equal(window.source_only,true);assert.equal(window.historical_programs_executed,false);assert.equal(window.artifact_or_audit_admission_granted,false);assert.equal(window.g11_claim,'not-passed');assert.equal(window.predecessor_commit,'1cb122d2d4ee39949d0be4203aedea0131c20f75');
 const win=window.transition;assert.equal(win.path,'compatibility/rc/matrices/full-verify.json');assert.equal(win.parent,'5699d6e556b2f248f80eae9460d41fd24d0fc371');assert.equal(win.commit,'4b2dde5cdbfc4e79e97d661d0eddfffbfde4ab26');assert.equal(hintGit(['rev-list','--parents','-n','1',win.commit]).toString().trim(),win.commit+' '+win.parent);hintGit(['merge-base','--is-ancestor',window.predecessor_commit,win.parent]);hintGit(['merge-base','--is-ancestor',win.commit,'HEAD']);
 const winBefore=hintGit(['show',win.parent+':'+win.path]),winAfter=hintGit(['show',win.commit+':'+win.path]);match(winBefore,win.before);match(winAfter,win.after);assert.ok(hintGit(['show',window.predecessor_commit+':'+win.path]).equals(winBefore));let winCursor=0;const winParts=[];for(const e of win.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=winCursor);assert.equal(typeof e.before,'string');assert.equal(typeof e.after,'string');assert.notEqual(e.before,e.after);const prior=Buffer.from(e.before);assert.ok(winBefore.subarray(e.offset,e.offset+prior.length).equals(prior));winParts.push(winBefore.subarray(winCursor,e.offset),Buffer.from(e.after));winCursor=e.offset+prior.length;}winParts.push(winBefore.subarray(winCursor));assert.ok(Buffer.concat(winParts).equals(winAfter));/* winAfter remains the authenticated historical predecessor. */
 const beforeMatrix=JSON.parse(winBefore),afterMatrix=JSON.parse(winAfter),windowCase='csp-ssr/main/server/dom-free-server-and-leaks/render/table-window-scroll';let removed=0;const removeCase=value=>{if(Array.isArray(value)){for(let i=value.length-1;i>=0;i--){if(value[i]===windowCase){value.splice(i,1);removed++;}else removeCase(value[i]);}}else if(value&&typeof value==='object')for(const child of Object.values(value))removeCase(child);};removeCase(afterMatrix);assert.equal(removed,1);assert.deepEqual(afterMatrix,beforeMatrix);
 const AUTO_PACKET={path:'compatibility/rc/current-tool-matrix-autocomplete-motion-source-v1.json',sha256:'0299613337744bcba2a97bf8d523f0fb68acf9e2e42b9ccfa0941b3000e719a2',bytes:1033};
 const autoRaw=readEvidenceMember(root,AUTO_PACKET.path);match(autoRaw,AUTO_PACKET);const autoPacket=JSON.parse(autoRaw);assert.equal(autoPacket.schema_version,1);assert.equal(autoPacket.role,'finite-current-matrix-autocomplete-motion-source');assert.equal(autoPacket.source_only,true);assert.equal(autoPacket.historical_programs_executed,false);assert.equal(autoPacket.artifact_or_audit_admission_granted,false);assert.equal(autoPacket.g11_claim,'not-passed');const auto=autoPacket.transition;
 assert.equal(auto.path,'projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts');assert.equal(auto.parent,change.parent);assert.equal(auto.commit,change.commit);assert.equal(hintGit(['rev-list','--parents','-n','1',auto.commit]).toString().trim(),auto.commit+' '+auto.parent);hintGit(['merge-base','--is-ancestor',auto.commit,'HEAD']);
 const autoBefore=hintGit(['show',auto.parent+':'+auto.path]),autoAfter=hintGit(['show',auto.commit+':'+auto.path]);match(autoBefore,auto.before);match(autoAfter,auto.after);assert.equal(auto.edits.length,1);const ae=auto.edits[0];assert.deepEqual(Object.keys(ae).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(ae.offset)&&ae.offset>=0&&ae.offset<=autoBefore.length);assert.equal(ae.before,'');assert.equal(ae.after,'      providers: [LEGACY_NOOP_ANIMATIONS],\n');assert.ok(Buffer.concat([autoBefore.subarray(0,ae.offset),Buffer.from(ae.after),autoBefore.subarray(ae.offset)]).equals(autoAfter));const noop = verifyAutocompleteNoopTestSource({physical: path => readEvidenceMember(root,path), git: hintGit, expected: auto.after});
 const INVENTORY_CE9_PACKET={path:'compatibility/rc/current-tool-matrix-inventory-ce9-source-v1.json',sha256:'7407ffed2590613bc9ac4c0883eaf37540bab4e0040d2c5004f70ec9d152f26d',bytes:10253};
 const invRaw=readEvidenceMember(root,INVENTORY_CE9_PACKET.path);match(invRaw,INVENTORY_CE9_PACKET);const inv=JSON.parse(invRaw);assert.equal(inv.schema_version,1);assert.equal(inv.role,'finite-current-matrix-inventory-ce9-source');assert.equal(inv.source_only,true);assert.equal(inv.historical_programs_executed,false);assert.equal(inv.artifact_or_audit_admission_granted,false);assert.equal(inv.g11_claim,'not-passed');
 assert.equal(inv.candidate_before_commit,'768dfecc21b297e9c4d89940283c63c31a03dab2');assert.equal(inv.candidate_after_commit,'2c51dc4e31c4dd08d2ec15af0c360bfdddd676ce');const inventory=inv.transition;assert.equal(inventory.path,'testing/legacy-runner/historical-inventory.json');assert.equal(inventory.parent,'cd7830f9f2feeeb639ac0dd99efcd3dc610a22c2');assert.equal(inventory.commit,'ce9cd3d0b76e240ad0ffc03e2a05ff41f8f363ab');assert.equal(inventory.before.path,inventory.path);assert.equal(inventory.after.path,inventory.path);
 assert.equal(hintGit(['rev-list','--parents','-n','1',inventory.commit]).toString().trim(),inventory.commit+' '+inventory.parent);hintGit(['merge-base','--is-ancestor',inv.candidate_before_commit,inv.candidate_after_commit]);hintGit(['merge-base','--is-ancestor',inv.candidate_after_commit,inventory.parent]);hintGit(['merge-base','--is-ancestor',inventory.commit,'HEAD']);
 const inventoryBefore=hintGit(['show',inventory.parent+':'+inventory.path]),inventoryAfter=hintGit(['show',inventory.commit+':'+inventory.path]);match(inventoryBefore,inventory.before);match(inventoryAfter,inventory.after);let inventoryPosition=0;const inventoryChunks=[];for(const edit of inventory.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=inventoryPosition);assert.equal(typeof edit.before,'string');assert.equal(typeof edit.after,'string');assert.notEqual(edit.before,edit.after);const prior=Buffer.from(edit.before);assert.ok(inventoryBefore.subarray(edit.offset,edit.offset+prior.length).equals(prior));inventoryChunks.push(inventoryBefore.subarray(inventoryPosition,edit.offset),Buffer.from(edit.after));inventoryPosition=edit.offset+prior.length;}inventoryChunks.push(inventoryBefore.subarray(inventoryPosition));assert.ok(Buffer.concat(inventoryChunks).equals(inventoryAfter));/* inventoryAfter remains the authenticated historical predecessor. */
 const candidates=['legacy-autocomplete/autocomplete.spec.ts','legacy-core/option/option.spec.ts','legacy-menu/menu.spec.ts','legacy-select/select.spec.ts','legacy-table/table.spec.ts','legacy-tabs/tab-header.spec.ts','legacy-tooltip/tooltip.spec.ts'].map(p=>'projects/ngx-material-legacy/'+p);assert.deepEqual(inv.changed.map(r=>r.path),candidates);
 const beforeInventory=JSON.parse(inventoryBefore),afterInventory=JSON.parse(inventoryAfter),restoredInventory=structuredClone(afterInventory);assert.equal(beforeInventory.rows.length,57);assert.equal(restoredInventory.rows.length,57);assert.equal(beforeInventory.shared_suite_shims.length,21);const changedRows=[];
 for(let n=0;n<beforeInventory.rows.length;n++){const before=beforeInventory.rows[n],after=restoredInventory.rows[n];assert.equal(before.candidate,after.candidate);if(JSON.stringify(before)===JSON.stringify(after))continue;changedRows.push(before.candidate);const expected=inv.changed.find(r=>r.path===before.candidate);assert.ok(expected);assert.equal(before.candidate_sha256,expected.before);assert.equal(after.candidate_sha256,expected.after);assert.equal(hash(hintGit(['show',inv.candidate_before_commit+':'+before.candidate])),expected.before);assert.equal(hash(hintGit(['show',inv.candidate_after_commit+':'+before.candidate])),expected.after);assert.deepEqual(after.execution,before.execution);assert.equal(after.execution.bound_to_current_head,false);const snapshot=after.prior_candidate_snapshots.pop();assert.deepEqual(Object.keys(snapshot).sort(),['adaptation','candidate_sha256','current_source_binding','execution','reason']);assert.equal(snapshot.candidate_sha256,before.candidate_sha256);assert.equal(snapshot.adaptation,before.adaptation);assert.deepEqual(snapshot.execution,before.execution);assert.equal(snapshot.current_source_binding,false);assert.equal(typeof snapshot.reason,'string');assert.ok(snapshot.reason.length);after.candidate_sha256=before.candidate_sha256;}
 assert.deepEqual(changedRows,candidates);assert.equal(beforeInventory.rows.length-changedRows.length,50);assert.deepEqual(restoredInventory,beforeInventory,'inventory continuation changed historical metadata or execution');
 const FOLLOW_PACKET={path:'compatibility/rc/current-tool-matrix-roster-current-v1.json',sha256:'14a0621c52e0c7479f03f7de0a0ddcd9ecd688407d566a2e3c8655214d029440',bytes:16224};
 const followRaw=readEvidenceMember(root,FOLLOW_PACKET.path);match(followRaw,FOLLOW_PACKET);const follow=JSON.parse(followRaw);assert.equal(follow.schema_version,1);assert.equal(follow.role,'finite-current-tool-matrix-roster-continuation');assert.equal(follow.source_only,true);assert.equal(follow.historical_programs_executed,false);assert.equal(follow.artifact_or_audit_admission_granted,false);assert.equal(follow.g11_claim,'not-passed');
 assert.equal(follow.review_test_commit,'105e605b5af64f1226202b6e0c9c08d3757cfe5b');assert.deepEqual(follow.review_tests.map(r=>r.path),['tests/input_firstcheck_inventory_matrix_probe.mjs', 'tests/test_input_firstcheck_inventory_matrix.py', 'tests/historical_eight_matrix_roster_probe.mjs', 'tests/test_historical_eight_matrix_roster.py', 'tests/option_plain_input_inventory_matrix_probe.mjs', 'tests/test_option_plain_input_inventory_matrix.py']);
 const reviewTests = follow.review_tests.map(ref => {
  const archived = hintGit(['show', follow.review_test_commit + ':' + ref.path]);
  match(archived, ref);
  let current = ref;
  if (ref.path === TOOLTIP_REVIEW.path) {
   assert.equal(hintGit(['log', '--format=%H', follow.review_test_commit + '..HEAD', '--', ref.path])
    .toString().trim(), TOOLTIP_REVIEW_COMMIT);
   const previous = hintGit(['show', TOOLTIP_REVIEW_COMMIT + '^:' + ref.path]);
   assert.ok(sameBytes(previous, archived));
   current = TOOLTIP_REVIEW;
   match(hintGit(['show', TOOLTIP_REVIEW_COMMIT + ':' + ref.path]), current);
  }
  match(readEvidenceMember(root, ref.path), current);
  return current;
 });
 const expectedEdges=[['projects/ngx-material-legacy/legacy-input/input.spec.ts','20130e561440b9f44554035b83e5ea3a757f94f9'],['projects/ngx-material-legacy/legacy-input/input.ts','20130e561440b9f44554035b83e5ea3a757f94f9'],[win.path,'2e85a9c7c74102b7307cfcc5dfaec5d6d5c1331c'],[inventory.path,'2e85a9c7c74102b7307cfcc5dfaec5d6d5c1331c'],[win.path,'aa34d99a64b6c02f0b267ccbcb9407f4f9139592'],['projects/ngx-material-legacy/legacy-core/option/option.spec.ts','f9aac126ea70fd83731b62305c07fdb993aa3334'],['projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts','f9aac126ea70fd83731b62305c07fdb993aa3334'],[win.path,'105e605b5af64f1226202b6e0c9c08d3757cfe5b'],[inventory.path,'105e605b5af64f1226202b6e0c9c08d3757cfe5b']];assert.deepEqual(follow.transitions.map(t=>[t.path,t.commit]),expectedEdges);
 const sourceFrames = new Map();
 const transitionImages = new Map();
 for (const transition of follow.transitions) {
   const {path, commit, parent} = transition;
   assert.equal(path, transition.before.path);
   assert.equal(path, transition.after.path);
   assert.equal(hintGit(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
   hintGit(['merge-base', '--is-ancestor', commit, 'HEAD']);
   const before = hintGit(['show', parent + ':' + path]);
   const after = hintGit(['show', commit + ':' + path]);
   match(before, transition.before);
   match(after, transition.after);
   assert.ok(sameBytes(replay(before, transition.edits), after));
   transitionImages.set(transition, {before, after});
   const prior = sourceFrames.get(path);
   if (prior) assert.ok(sameBytes(prior.after, before), 'non-contiguous source continuation');
   sourceFrames.set(path, {before: prior?.before ?? before, first: prior?.first ?? transition.before,
     after, last: transition.after});
 }
 assert.ok(sourceFrames.get(win.path).before.equals(winAfter));assert.ok(sourceFrames.get(inventory.path).before.equals(inventoryAfter));
 const matrixEdges=follow.transitions.filter(t=>t.path===win.path),groups=[['legacy-input/input.spec.ts#117','legacy-input/input.spec.ts#118'],['legacy-select/select.spec.ts#274','legacy-select/select.spec.ts#275','legacy-select/select.spec.ts#276','legacy-select/select.spec.ts#277','legacy-table/table.spec.ts#29','legacy-table/table.spec.ts#30','legacy-tabs/tab-header.spec.ts#40','legacy-tooltip/tooltip.spec.ts#71'],['legacy-core/option/option.spec.ts#15','legacy-core/option/option.spec.ts#16']];
 const matrixCases = data => data.checks[4].acceptance.cases_by_line.main['original-and-shared-cases'];
 for (const [i, transition] of matrixEdges.entries()) {
   const images = transitionImages.get(transition);
   const previous = JSON.parse(images.before);
   const next = JSON.parse(images.after);
   const before = matrixCases(previous);
   const after = matrixCases(next);
   const added = after.filter(id => !before.includes(id));
   assert.deepEqual(added.map(id => id.split('/src/material/')[1]), groups[i]);
   assert.equal(new Set(after).size, after.length);
   assert.deepEqual(after.filter(id => !added.includes(id)), before);
   after.splice(0, after.length, ...before);
   assert.deepEqual(next, previous);
 }
 const candidatePaths = ['projects/ngx-material-legacy/legacy-input/input.spec.ts',
   'projects/ngx-material-legacy/legacy-core/option/option.spec.ts'];
 const inventoryEdges = follow.transitions.filter(t => t.path === inventory.path);
 for (const [i, transition] of inventoryEdges.entries()) {
   const images = transitionImages.get(transition);
   const previous = JSON.parse(images.before);
   const next = JSON.parse(images.after);
   const path = candidatePaths[i];
   const beforeRows = previous.rows.filter(row => row.candidate === path);
   const afterRows = next.rows.filter(row => row.candidate === path);
   assert.equal(beforeRows.length, 1);
   assert.equal(afterRows.length, 1);
   const [before] = beforeRows;
   const [after] = afterRows;
   const source = sourceFrames.get(path);
   assert.equal(before.candidate_sha256, source.first.sha256);
   assert.equal(after.candidate_sha256, source.last.sha256);
   const snapshot = after.prior_candidate_snapshots.pop();
   assert.equal(snapshot.candidate_sha256, before.candidate_sha256);
   assert.equal(snapshot.adaptation, before.adaptation);
   assert.deepEqual(snapshot.execution, before.execution);
   assert.equal(snapshot.current_source_binding, false);
   assert.equal(after.execution.bound_to_current_head, false);
   assert.equal(after.execution.receipt, null);
   after.candidate_sha256 = before.candidate_sha256;
   assert.deepEqual(next, previous);
 }
 const tooltipRaw = readEvidenceMember(root, TOOLTIP_PACKET.path);
 match(tooltipRaw, TOOLTIP_PACKET);
 const tooltip = JSON.parse(tooltipRaw);
 const tooltipSpec = tooltip.product_changes[1], tooltipInventory = tooltip.inventory_change;
 assert.equal(tooltipSpec.path, 'projects/ngx-material-legacy/legacy-tooltip/tooltip.spec.ts');
 assert.equal(tooltipInventory.path, inventory.path);
 const currentInventoryFrame = sourceFrames.get(inventory.path);
 assert.deepEqual(currentInventoryFrame.last, tooltipInventory.before);
 const currentInventory = currentHistoricalSpecInventory({physical: path => readEvidenceMember(root, path), git: hintGit,
  tooltipRef: tooltipInventory.after});
 const readTooltipEdge = row => {
  const {path, source_parent: parent, source_commit: commit} = row;
  assert.equal(hintGit(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  const history = row === tooltipInventory
   ? [lifecycleSpecInventoryCommit, pseudoCheckboxInventoryCommit, lazyMenuTimingCommit, selectModalInventoryCommit, dialogCloseInventoryCommit, labelInputInventoryCommit,
      historicalSpecInventoryCommit, commit]
   : [commit];
  assert.deepEqual(hintGit(['log', '--format=%H', parent + '..HEAD', '--', path]).toString().trim().split('\n'), history);
  const before = hintGit(['show', parent + ':' + path]), after = hintGit(['show', commit + ':' + path]);
  match(before, row.before);
  match(after, row.after);
  return {before, after};
 };
 const tooltipSpecBytes = readTooltipEdge(tooltipSpec);
 const tooltipInventoryBytes = readTooltipEdge(tooltipInventory);
 const previous = JSON.parse(tooltipInventoryBytes.before), next = JSON.parse(tooltipInventoryBytes.after);
 const oldTooltip = previous.rows[56], currentTooltip = next.rows[56];
 assert.equal(oldTooltip.candidate, tooltipSpec.path);
 assert.equal(currentTooltip.candidate, tooltipSpec.path);
 assert.equal(oldTooltip.candidate_sha256, tooltipSpec.before.sha256);
 assert.equal(currentTooltip.candidate_sha256, tooltipSpec.after.sha256);
 const saved = currentTooltip.prior_candidate_snapshots.at(-1);
 assert.equal(saved.candidate_sha256, oldTooltip.candidate_sha256);
 assert.equal(saved.adaptation, oldTooltip.adaptation);
 assert.deepEqual(saved.execution, oldTooltip.execution);
 assert.equal(saved.current_source_binding, false);
 assert.deepEqual(currentTooltip.prior_candidate_snapshots.slice(0, -1), oldTooltip.prior_candidate_snapshots ?? []);
 assert.equal(currentTooltip.execution.bound_to_current_head, false);
 next.rows[56] = oldTooltip;
 assert.deepEqual(next, previous);
 sourceFrames.set(tooltipSpec.path, {...tooltipSpecBytes, first: tooltipSpec.before, last: tooltipSpec.after});
 assert.ok(currentInventory.previousBytes.equals(tooltipInventoryBytes.after));
 Object.assign(currentInventoryFrame, {after: currentInventory.currentBytes, last: currentInventory.after});
 const autocompleteControlRef={path:'compatibility/rc/qualification/main-current-autocomplete-control-value-roles-v1.json',
  sha256:'a8366c45d1367fd0be59389c7e13c8bcaca31fafe7996febf67a3e9e1d87b80c',bytes:5822};
 const autocompleteControlRaw=readEvidenceMember(root,autocompleteControlRef.path);
 match(autocompleteControlRaw,autocompleteControlRef);
 const autocompleteControl=JSON.parse(autocompleteControlRaw);
 const {source_commit:controlCommit,source_before:controlBefore,source_after:controlAfter}=autocompleteControl;
 assert.equal(autocompleteControl.schema_version,1);
 assert.equal(autocompleteControl.line,'main');
 assert.equal(controlBefore.path,'projects/ngx-material-legacy/legacy-autocomplete/internal/autocomplete-trigger-base.ts');
 assert.equal(controlAfter.path,controlBefore.path);
 assert.equal(hintGit(['log','--format=%H',controlCommit+'^..HEAD','--',controlBefore.path]).toString().trim(),controlCommit);
 const controlPrior=hintGit(['show',controlCommit+'^:'+controlBefore.path]);
 const controlCurrent=hintGit(['show',controlCommit+':'+controlBefore.path]);
 match(controlPrior,controlBefore);
 match(controlCurrent,controlAfter);
 assert.ok(!sourceFrames.has(controlBefore.path));
 sourceFrames.set(controlBefore.path,{before:controlPrior,after:controlCurrent,first:controlBefore,last:controlAfter});
 const physicalLabels = path => readEvidenceMember(root, path);
 const optionMotion = currentOptionMotionTestSource({physical: physicalLabels, git: hintGit});
 const optionFrame = sourceFrames.get(optionMotion.ref.path);
 assert.ok(sameBytes(optionFrame.after, optionMotion.beforeSpec));
 Object.assign(optionFrame, {priorLast: optionFrame.last, last: optionMotion.ref, after: optionMotion.afterSpec});
 const pseudoPath = 'projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts';
 const pseudoFrame = sourceFrames.get(pseudoPath);
 const pseudoCommit = 'd3fe63949083e8ae2b6ccfffd80ce38f3eab9f8f';
 const pseudoBefore = hintGit(['show', pseudoCheckboxInventoryCommit+'^:'+pseudoPath]);
 assert.ok(sameBytes(pseudoFrame.after, pseudoBefore));
 assert.deepEqual(hintGit(['log','--format=%H','--reverse',pseudoCheckboxInventoryCommit+'^..HEAD','--',pseudoPath])
  .toString().trim().split('\n'), [pseudoCheckboxInventoryCommit, pseudoCommit]);
 const pseudoIntermediate = {path: pseudoPath, sha256:'3ef85692d52e9035732a859d0b48ed69634d28934264021bd08729ba28cc6c9d',bytes:2434};
 const pseudoAfter = {path: pseudoPath, sha256:'412f19684bf3b3344b5d6a474217c74593c3c09b0e81a0acde76cc76a3fc6a4c',bytes:2417};
 const priorPseudo = hintGit(['show',pseudoCheckboxInventoryCommit+':'+pseudoPath]);
 const currentPseudo = hintGit(['show',pseudoCommit+':'+pseudoPath]);
 match(priorPseudo, pseudoIntermediate);
 assert.ok(sameBytes(priorPseudo, hintGit(['show',pseudoCommit+'^:'+pseudoPath])));
 match(currentPseudo, pseudoAfter);
 Object.assign(pseudoFrame, {priorLast: pseudoFrame.last, intermediateRefs: [pseudoIntermediate],
  last: pseudoAfter, after: currentPseudo});
 const inputLabel = currentLabelInputSource({physical: physicalLabels, git: hintGit});
 const inputLabelRef = inputLabel.receipt;
 const inputFrame = sourceFrames.get(inputLabel.after.path);
 assert.deepEqual(inputFrame.last, inputLabel.before);
 assert.ok(inputLabel.previousBytes.equals(inputFrame.after));
 Object.assign(inputFrame, {priorLast: inputFrame.last, last: inputLabel.after, after: inputLabel.currentBytes});
 const labelMatrix = currentLabelInputMatrix({physical: physicalLabels, git: hintGit});
 const labelMatrixFrame = sourceFrames.get(labelMatrix.after.path);
 assert.deepEqual(labelMatrixFrame.last, labelMatrix.before);
 assert.ok(labelMatrix.previousBytes.equals(labelMatrixFrame.after));
 Object.assign(labelMatrixFrame, {priorLast: labelMatrixFrame.last, last: labelMatrix.after,
  after: labelMatrix.currentBytes, intermediateRefs: [labelMatrix.labelIntermediate.ref, labelMatrix.menuIntermediate.ref]});
 const chipExecutionRef={path:'compatibility/rc/main-current-chip-lifecycle-execution-source-v1.json',
  sha256:'95d4044075c57dca0809086a48c950c27ae33c29730926f6277a4e60cded522a',bytes:1100};
 const chipExecutionRaw=physicalLabels(chipExecutionRef.path);
 match(chipExecutionRaw,chipExecutionRef);
 const [chipStep]=JSON.parse(chipExecutionRaw).steps;
 const [{path:chipPath,before:chipBefore,after:chipAfter}]=chipStep.updates;
 assert.equal(chipPath,'scripts/upstream-historical-behavior-evidence.mjs');
 assert.equal(chipPath,chipBefore.path);
 assert.equal(chipPath,chipAfter.path);
 assert.equal(hintGit(['rev-list','--parents','-n','1',chipStep.commit]).toString().trim(),chipStep.commit+' '+chipStep.parent);
 const historyRef={path:'compatibility/rc/main-current-historical-runtime-readers-v1.json',
  sha256:'8973aaf89c46c46f789dd1d90f9cabf89de63a7c2331e7943a95189145eaeae4',bytes:3431};
 const historyRaw=physicalLabels(historyRef.path);
 match(historyRaw,historyRef);
 const historyPacket=JSON.parse(historyRaw);
 assert.equal(historyPacket.role,'main current named historical review source inventory transition');
 assert.equal(historyPacket.line,'main');
 assert.equal(historyPacket.source_scope_only,true);
 const [historyStep]=historyPacket.steps;
 const [{path:historyPath,before:historyBefore,after:historyAfter}]=historyStep.updates;
 assert.equal(historyStep.updates.length,1);
 assert.equal(historyPath,chipPath);
 assert.deepEqual(historyBefore,chipAfter);
 assert.equal(historyAfter.path,chipPath);
 assert.equal(hintGit(['rev-list','--parents','-n','1',historyStep.commit]).toString().trim(),historyStep.commit+' '+historyStep.parent);
 hintGit(['merge-base','--is-ancestor',chipStep.commit,historyStep.parent]);
 const retainedAuditRef={path:'compatibility/rc/main-current-retained-audit-proofs-source-v1.json',
  sha256:'e7f25929289aaa73c02e68fe269da891502ab322978ffdc4c2f16d1684492b02',bytes:3915};
 const retainedAuditRaw=physicalLabels(retainedAuditRef.path);
 match(retainedAuditRaw,retainedAuditRef);
 const retainedAudit=JSON.parse(retainedAuditRaw);
 assert.equal(retainedAudit.role,'main retained upstream proof source bindings');
 assert.equal(retainedAudit.line,'main');
 const retainedStep=retainedAudit.steps[1];
 const retainedUpdate=retainedStep.updates.find(row=>row.path===chipPath);
 assert.deepEqual(retainedUpdate.before,historyAfter);
 assert.equal(retainedUpdate.after.path,chipPath);
 assert.equal(hintGit(['rev-list','--parents','-n','1',retainedStep.commit]).toString().trim(),
  retainedStep.commit+' '+retainedStep.parent);
 const menuRegistry=lazyMenuSourceTransition({physical:physicalLabels,git:hintGit},chipPath);
 assert.deepEqual(menuRegistry.before,retainedUpdate.after);
 assert.deepEqual(hintGit(['log','--format=%H','--reverse',chipStep.parent+'..HEAD','--',chipPath])
  .toString().trim().split('\n'),[chipStep.commit,historyStep.commit,retainedStep.commit,menuRegistry.source_commit]);
 const beforeChip=hintGit(['show',chipStep.parent+':'+chipPath]),afterChip=hintGit(['show',chipStep.commit+':'+chipPath]);
 match(beforeChip,chipBefore);
 match(afterChip,chipAfter);
 assert.ok(hintGit(['show',historyStep.parent+':'+chipPath]).equals(afterChip));
 const currentHistory=hintGit(['show',historyStep.commit+':'+chipPath]);
 match(currentHistory,historyAfter);
 assert.ok(hintGit(['show',retainedStep.parent+':'+chipPath]).equals(currentHistory));
 const retainedHistory=hintGit(['show',retainedStep.commit+':'+chipPath]);
 match(retainedHistory,retainedUpdate.after);
 assert.ok(retainedHistory.equals(menuRegistry.old));
 assert.ok(!sourceFrames.has(chipPath));
 sourceFrames.set(chipPath,{before:beforeChip,after:menuRegistry.current,first:chipBefore,priorLast:chipAfter,
  intermediateRefs:[historyAfter,retainedUpdate.after],last:menuRegistry.after});
 for(const frame of sourceFrames.values())match(readEvidenceMember(root,frame.last.path),frame.last);
 const currentRef=ref=>{if(ref.path===inventory.path){assert.deepEqual(ref,inventory.before);return sourceFrames.get(inventory.path).last;}if(ref.path===auto.path){assert.deepEqual(ref,auto.before);return noop.current;}if(ref.path===win.path){assert.deepEqual(ref,win.before);return sourceFrames.get(win.path).last;}const frame=sourceFrames.get(ref.path);if(frame){const references=[frame.first,frame.priorLast,...(frame.intermediateRefs??[]),frame.last];assert.deepEqual(ref,references.find(row=>row?.sha256===ref.sha256));return frame.last;}const t=hint.transitions.find(x=>x.path===ref.path);if(!t)return ref;if(ref.sha256===t.before.sha256)assert.deepEqual(ref,t.before);else assert.deepEqual(ref,t.after);return t.path===change.path?currentField:t.after;};
 // Authenticate the complete named frame before any caller-provided callback.
 // The roster omits only this loaded image, itself and the live packet; each is
 // physically bound separately below to avoid a circular hash.
 const rosterRef={path:'compatibility/rc/current-tool-matrix-live-frame-roster-v1.json',sha256:'a96a3921bbf2e553cdf94f0cc4c9a66390ccd537fcb80b8255e3afc0ceea5ba4',bytes:7180};
 const rosterRaw=readEvidenceMember(root,rosterRef.path);match(rosterRaw,rosterRef);const roster=JSON.parse(rosterRaw);assert.equal(roster.schema_version,1);assert.equal(roster.role,'current-tool-matrix-live-frame-roster');assert.equal(roster.source_only,true);assert.equal(roster.refs.length,35);assert.equal(new Set(roster.refs.map(x=>x.path)).size,35);
 const selfRef={path:SELF,sha256:hash(image),bytes:image.length},rosterLive=roster.refs.map(currentRef);for(const ref of [selfRef,LIVE_PACKET,TOOLTIP_PACKET,currentInventory.helper,rosterRef,HINT_PACKET,MOTION_PACKET,autocompleteControlRef,inputLabelRef,chipExecutionRef,historyRef,retainedAuditRef,lazyMenuSourcePacket,...formFieldPeerState.bound.filter(ref => ref.path !== change.path),WINDOW_PACKET,AUTO_PACKET,noop.receipt,INVENTORY_CE9_PACKET,FOLLOW_PACKET,...reviewTests,...[...sourceFrames.values()].filter(x=>!rosterLive.some(r=>r.path===x.last.path)).map(x=>x.last),hint.source_review,...rosterLive,...hint.transitions.filter(t=>!roster.refs.some(r=>r.path===t.path)).map(t=>currentRef(t.after))]){assert.ok(!bound.has(ref.path),'duplicate matrix frame path');match(readEvidenceMember(root,ref.path),ref);bound.set(ref.path,{...ref});}
 for (const ref of currentInventory.sources) {
  const prior = bound.get(ref.path);
  if (prior) assert.deepEqual(prior, ref);
  else bound.set(ref.path, {...ref});
 }
 const read = path => {
   const raw = readEvidenceMember(root, path);
   const ref = {path, sha256: hash(raw), bytes: raw.length};
   assert.ok(bound.has(path), 'unregistered matrix frame path ' + path);
   assert.deepEqual(bound.get(path), ref);
   if (provided !== undefined) {
     const supplied = provided(path);
     assert.ok(!isProxy(supplied) && bufferIsBuffer(supplied) && sameBytes(raw, supplied),
       'nonphysical matrix source ' + path);
     sweep();
   }
   assert.ok(sameBytes(raw, readEvidenceMember(root, path)),
     'matrix source changed during callback ' + path);
   return raw;
 };
 const member=ref=>{const raw=read(ref.path);match(raw,ref);return raw;};
 const currentMember=ref=>member(currentRef(ref));
 const sweep=()=>{for(const ref of bound.values())match(readEvidenceMember(root,ref.path),ref);};
 member(HINT_PACKET);member(MOTION_PACKET);member(WINDOW_PACKET);member(AUTO_PACKET);member(INVENTORY_CE9_PACKET);member(FOLLOW_PACKET);member(hint.source_review);for(const t of hint.transitions)currentMember(t.after);
 assert.ok(JSON.parse(read('projects/ngx-material-legacy/package.json')).version.startsWith('22.'));assert.deepEqual(read(SELF),image);
 const packet=JSON.parse(member(PACKET));assert.equal(packet.schema_version,1);assert.equal(packet.role,'current-tool-matrix-source-successor');assert.equal(packet.source_parent,parent);assert.equal(packet.source_commit,commit);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.artifact_or_audit_admission_granted,false);
 const env={PATH:GIT_PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
 const git=args=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,maxBuffer:8*1024*1024});
 const final=JSON.parse(member(FINAL_PACKET));assert.equal(final.schema_version,1);assert.equal(final.role,'current-tool-matrix-final-product-successor');assert.equal(final.base_commit,'04daa4f8c');assert.equal(final.source_commit,'6b88db228feff1f1598b50fbc00bc17e45d6c899');assert.equal(final.historical_programs_executed,false);assert.equal(final.artifact_or_audit_admission_granted,false);assert.deepEqual(final.predecessor_packet,INPUT_PACKET);git(['merge-base','--is-ancestor',final.base_commit,final.source_commit]);
 // The predecessor form-field bytes are used only for historical matrix replay.
 // Authenticate the separate live source image and its exact committed delta.
 const live=JSON.parse(member(LIVE_PACKET));assert.deepEqual(live.frame_roster,rosterRef);assert.equal(live.role,'current-tool-matrix-reviewed-live-product-source-successor');assert.equal(live.schema_version,1);assert.equal(live.source_only,true);assert.equal(live.historical_programs_executed,false);assert.equal(live.artifact_or_audit_admission_granted,false);assert.equal(live.historical_cases_changed,false);
 const form=live.form_field;assert.equal(form.path,'projects/ngx-material-legacy/legacy-form-field/form-field.ts');assert.equal(form.parent,'d0b99b5b6975859ca4eff8aa55dd97e4dfeb4749');assert.equal(form.commit,'a798ff9c58cdd539f115eda00b7cdd898d035353');assert.equal(form.before.path,form.path);assert.equal(form.after.path,form.path);
 assert.equal(git(['rev-list','--parents','-n','1',form.commit]).toString().trim(),form.commit+' '+form.parent);
 git(['merge-base','--is-ancestor',form.commit,'HEAD']);
 const oldForm=git(['show',form.parent+':'+form.path]),newForm=git(['show',form.commit+':'+form.path]);match(oldForm,form.before);match(newForm,form.after);assert.ok(replay(oldForm,form.edits).equals(newForm));assert.deepEqual(form.after,hint.transitions[0].before);currentMember(form.after);
 const receipt=JSON.parse(member(live.receipt));assert.equal(receipt.base_head,form.parent);assert.equal(receipt.root_executed.source_replay_exit_code,0);assert.equal(receipt.root_executed.mutation_rejections,120);assert.equal(receipt.reviewed_native_and_ssr_evidence.candidate_motion_cells,11);assert.equal(receipt.reviewed_native_and_ssr_evidence.ssr_four_states_equal_to_a488,true);assert.equal(receipt.reviewed_native_and_ssr_evidence.root_repeated_native_suite,false);
 assert.equal(live.support.length,9);assert.equal(new Set(live.support.map(x=>x.path)).size,9);assert.equal(receipt.changes.length,9);for(const ref of live.support){const rows=receipt.changes.filter(row=>row.path.endsWith('/'+ref.path));assert.equal(rows.length,1);assert.equal(rows[0].sha256,ref.sha256);assert.equal(rows[0].bytes,ref.bytes);currentMember(ref);}assert.deepEqual(live.support.find(x=>x.path===form.path),form.after);
 const historicalMember=ref=>{const frame=sourceFrames.get(ref.path);if(frame&&ref.sha256===frame.first.sha256){assert.deepEqual(ref,frame.first);currentMember(ref);return Buffer.from(frame.before);}if(ref.path===inventory.path&&ref.sha256===inventory.before.sha256){assert.deepEqual(ref,inventory.before);currentMember(ref);return Buffer.from(inventoryBefore);}if(ref.path===auto.path&&ref.sha256===auto.before.sha256){assert.deepEqual(ref,auto.before);currentMember(ref);return Buffer.from(autoBefore);}if(ref.path===win.path&&ref.sha256===win.before.sha256){assert.deepEqual(ref,win.before);currentMember(ref);return Buffer.from(winBefore);}if(ref.path===form.path&&ref.sha256===form.before.sha256){assert.deepEqual(ref,form.before);return Buffer.from(oldForm);}return member(ref);};
 const transitions=[...final.source_transitions,...final.structural_transitions];assert.equal(final.source_transitions.length,5);assert.equal(final.structural_transitions.length,2);for(const t of transitions){assert.equal(t.before.path,t.path);assert.equal(t.after.path,t.path);const old=member(t.archive),now=historicalMember(t.after);match(old,t.before);assert.ok(replay(old,t.edits).equals(now));if(final.source_transitions.includes(t)){assert.ok(git(['show',final.base_commit+':'+t.path]).equals(old));assert.ok(git(['show',final.source_commit+':'+t.path]).equals(now));}}
 const oldMember=ref=>{const t=transitions.find(t=>t.path===ref.path&&t.before.sha256===ref.sha256&&t.before.bytes===ref.bytes);return t?member(t.archive):historicalMember(ref);};
 const oldRoster=JSON.parse(member(final.predecessor_registry)),newRoster=JSON.parse(member(final.current_registry));assert.equal(final.predecessor_registry.sha256,'9ea6a63cec33d906e2ccea1d5d0b32b9dc5582691adde4d48387b5ae9766de37');assert.equal(oldRoster.cases.length,2324);assert.equal(newRoster.cases.length,2329);assert.equal(final.new_cases.length,5);const addIds=final.new_cases.map(x=>x.case_id);assert.deepEqual(addIds.map(x=>x.split('/').at(-1)),['autocomplete.spec.ts#180','input.spec.ts#113','input.spec.ts#114','input.spec.ts#115','input.spec.ts#116']);assert.equal(new Set(addIds).size,5);for(const row of final.new_cases)assert.deepEqual(newRoster.cases.find(x=>x.case_id===row.case_id),row);const restoredRoster=structuredClone(newRoster);restoredRoster.cases=restoredRoster.cases.filter(x=>!addIds.includes(x.case_id));restoredRoster.ids=restoredRoster.ids.filter(x=>!addIds.includes(x));restoredRoster.direct_cases-=5;assert.deepEqual(restoredRoster,oldRoster);
 const [mt,it]=final.structural_transitions;assert.equal(mt.path,'compatibility/rc/matrices/full-verify.json');assert.equal(it.path,'testing/legacy-runner/historical-inventory.json');const priorM=JSON.parse(member(mt.archive)),nextM=JSON.parse(historicalMember(mt.after)),list=x=>x.checks[4].acceptance.cases_by_line.main['original-and-shared-cases'];assert.deepEqual(list(priorM),oldRoster.ids);assert.deepEqual(list(nextM),newRoster.ids);const restoredM=structuredClone(nextM);restoredM.checks[4].acceptance.cases_by_line.main['original-and-shared-cases']=list(priorM);assert.deepEqual(restoredM,priorM);
 const oldI=JSON.parse(member(it.archive)),newI=JSON.parse(historicalMember(it.after)),restoredI=structuredClone(newI);assert.equal(oldI.rows.length,57);assert.equal(oldI.shared_suite_shims.length,21);for(const path of ['projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts','projects/ngx-material-legacy/legacy-input/input.spec.ts']){const a=oldI.rows.filter(x=>x.candidate===path),b=restoredI.rows.filter(x=>x.candidate===path),t=final.source_transitions.find(x=>x.path===path);assert.equal(a.length,1);assert.equal(b.length,1);assert.equal(a[0].candidate_sha256,t.before.sha256);assert.equal(b[0].candidate_sha256,t.after.sha256);const snapshot=b[0].prior_candidate_snapshots.pop();assert.equal(snapshot.candidate_sha256,a[0].candidate_sha256);assert.equal(snapshot.adaptation,a[0].adaptation);assert.deepEqual(snapshot.execution,a[0].execution);assert.equal(snapshot.current_source_binding,false);assert.ok(snapshot.reason);b[0].candidate_sha256=a[0].candidate_sha256;}assert.deepEqual(restoredI,oldI);
 for(const [p,c] of [[parent,commit],[pointerParent,pointerCommit]])assert.equal(git(['rev-list','--parents','-n','1',c]).toString().trim(),c+' '+p);
 const before=git(['show',parent+':'+packet.before.path]),after=git(['show',commit+':'+packet.after.path]);match(before,packet.before);match(after,packet.after);
 let cursor=0;const pieces=[];assert.ok(Array.isArray(packet.edits));for(const e of packet.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=cursor);assert.equal(typeof e.before,'string');assert.equal(typeof e.after,'string');assert.notEqual(e.before,e.after);const old=Buffer.from(e.before);assert.deepEqual(before.subarray(e.offset,e.offset+old.length),old);pieces.push(before.subarray(cursor,e.offset),Buffer.from(e.after));cursor=e.offset+old.length;}pieces.push(before.subarray(cursor));assert.deepEqual(Buffer.concat(pieces),after);
 const input=JSON.parse(member(INPUT_PACKET));assert.equal(input.schema_version,1);assert.equal(input.role,'current-tool-matrix-input-source-successor');assert.equal(input.historical_programs_executed,false);assert.equal(input.artifact_or_audit_admission_granted,false);assert.deepEqual(input.historical_base_packet,PACKET);assert.deepEqual(input.matrix_before,packet.after);
 const edit=input.matrix_edit;assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.equal(edit.before,'');assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=0&&edit.offset<=after.length);const latest=Buffer.concat([after.subarray(0,edit.offset),Buffer.from(edit.after),after.subarray(edit.offset)]);match(latest,input.matrix_after);assert.deepEqual(oldMember(input.matrix_after),latest);
 const edges=[['95ae89744396d3071b386058c85ba388f0301020','8a0c4866dba602bd1f9c9916128f7537d986e0b9','projects/ngx-material-legacy/legacy-input/input.spec.ts'],['8a0c4866dba602bd1f9c9916128f7537d986e0b9','313984c7fe1a2d13bccd0afc33ac17d66cc1d8c5','projects/ngx-material-legacy/legacy-input/input.spec.ts'],['95ae89744396d3071b386058c85ba388f0301020','8a0c4866dba602bd1f9c9916128f7537d986e0b9','projects/ngx-material-legacy/legacy-form-field/form-field.ts']];assert.equal(input.product_transitions.length,edges.length);
 for(let i=0;i<edges.length;i++){const [p,c,path]=edges[i],t=input.product_transitions[i];assert.equal(t.parent,p);assert.equal(t.commit,c);assert.equal(t.path,path);assert.equal(t.before.path,path);assert.equal(t.after.path,path);assert.equal(git(['rev-list','--parents','-n','1',c]).toString().trim(),c+' '+p);const a=git(['show',p+':'+path]),b=git(['show',c+':'+path]);match(a,t.before);match(b,t.after);let pos=0;const parts=[];for(const e of t.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=pos);assert.equal(typeof e.before,'string');assert.equal(typeof e.after,'string');assert.notEqual(e.before,e.after);const old=Buffer.from(e.before);assert.ok(a.subarray(e.offset,e.offset+old.length).equals(old));parts.push(a.subarray(pos,e.offset),Buffer.from(e.after));pos=e.offset+old.length;}parts.push(a.subarray(pos));assert.ok(Buffer.concat(parts).equals(b));}
 assert.deepEqual(input.current_product_refs,[input.product_transitions[1].after,input.product_transitions[2].after]);for(const ref of input.current_product_refs)oldMember(ref);
 assert.equal(input.reviews.length,2);const [repairReview,inputReview]=input.reviews.map(ref=>JSON.parse(member(ref)));assert.equal(repairReview.parent,edges[0][0]);assert.equal(inputReview.parent,edges[1][0]);assert.equal(inputReview.source.path,edges[1][2]);assert.equal(inputReview.source.before_sha256,input.product_transitions[1].before.sha256);assert.equal(inputReview.source.after_sha256,input.product_transitions[1].after.sha256);
 assert.equal(repairReview.sources.length,2);for(const t of [input.product_transitions[0],input.product_transitions[2]]){const found=repairReview.sources.find(row=>row.path===t.path);assert.ok(found);assert.equal(found.before_sha256,t.before.sha256);assert.equal(found.after_sha256,t.after.sha256);}
 const report=inputReview.root_actual_roster.report;assert.equal(report.actual_cases,2324);assert.equal(report.unchanged_complete_records,2322);assert.equal(report.old_ids_order_preserved,true);assert.deepEqual(report.changed_records,[input.changed_case]);assert.deepEqual(report.added_records,[input.new_case]);assert.equal(report.actual_roster_sha256,input.current_registry_sha256);
 assert.equal(input.inventory_before.path,'testing/legacy-runner/historical-inventory.json');assert.equal(input.inventory_after.path,input.inventory_before.path);assert.equal(input.inventory_candidate,input.product_transitions[1].path);const oldInventory=git(['show',commit+':'+input.inventory_before.path]);match(oldInventory,input.inventory_before);
 let inventoryCursor=0;const inventoryParts=[];for(const e of input.inventory_edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=inventoryCursor);assert.equal(typeof e.before,'string');assert.equal(typeof e.after,'string');assert.notEqual(e.before,e.after);const old=Buffer.from(e.before);assert.ok(oldInventory.subarray(e.offset,e.offset+old.length).equals(old));inventoryParts.push(oldInventory.subarray(inventoryCursor,e.offset),Buffer.from(e.after));inventoryCursor=e.offset+old.length;}inventoryParts.push(oldInventory.subarray(inventoryCursor));const newInventory=Buffer.concat(inventoryParts);match(newInventory,input.inventory_after);assert.ok(oldMember(input.inventory_after).equals(newInventory));
 const oldInventoryData=JSON.parse(oldInventory),newInventoryData=JSON.parse(newInventory),matchesOld=oldInventoryData.rows.filter(row=>row.candidate===input.inventory_candidate),matchesNew=newInventoryData.rows.filter(row=>row.candidate===input.inventory_candidate);assert.equal(matchesOld.length,1);assert.equal(matchesNew.length,1);const oldRow=matchesOld[0],newRow=matchesNew[0];assert.equal(oldRow.candidate_sha256,input.product_transitions[0].before.sha256);assert.equal(newRow.candidate_sha256,input.product_transitions[1].after.sha256);const snapshot=newRow.prior_candidate_snapshots.at(-1);assert.deepEqual(snapshot,input.inventory_previous_snapshot);assert.equal(snapshot.candidate_sha256,oldRow.candidate_sha256);assert.equal(snapshot.adaptation,oldRow.adaptation);assert.deepEqual(snapshot.execution,oldRow.execution);assert.equal(snapshot.current_source_binding,false);assert.equal(typeof snapshot.reason,'string');assert.ok(snapshot.reason.length>0);const normalizedInventory=JSON.parse(JSON.stringify(newInventoryData));const normalizedRow=normalizedInventory.rows.find(row=>row.candidate===input.inventory_candidate);normalizedRow.candidate_sha256=oldRow.candidate_sha256;normalizedRow.prior_candidate_snapshots.pop();assert.deepEqual(normalizedInventory,oldInventoryData);
 const pointer=packet.pointer_source;assert.equal(pointer.source_parent,pointerParent);assert.equal(pointer.source_commit,pointerCommit);const priorSpec=git(['show',pointerParent+':'+pointer.before.path]),currentSpec=git(['show',pointerCommit+':'+pointer.after.path]);match(priorSpec,pointer.before);match(currentSpec,pointer.after);assert.deepEqual(currentSpec.subarray(0,priorSpec.length),priorSpec);assert.equal(hash(currentSpec.subarray(priorSpec.length)),pointer.append_sha256);assert.deepEqual(oldMember(pointer.after),currentSpec);
 assert.equal(packet.reviews.length,2);const [review,pointerReview]=packet.reviews.map(ref=>JSON.parse(member(ref)));assert.equal(review.parent,parent);assert.equal(review.pointer_product_commit,pointerCommit);assert.equal(review.current_files[packet.after.path],packet.after.sha256);assert.equal(pointerReview.registry.before_sha256,packet.prior_registry.sha256);
 const prior=JSON.parse(member(packet.prior_registry)),old=JSON.parse(before),current=JSON.parse(after);const oldCases=old.checks[4].acceptance.cases_by_line.main['original-and-shared-cases'],cases=current.checks[4].acceptance.cases_by_line.main['original-and-shared-cases'];
 assert.equal(prior.ids.length,2322);assert.equal(prior.cases.length,2322);assert.equal(cases.length,2323);assert.equal(new Set(cases).size,2323);assert.equal(cases.filter(id=>id===newCase).length,1);assert.deepEqual(cases.filter(id=>id!==newCase),prior.ids);
 assert.equal(current.checks[4].acceptance.cases_by_line.main['discovery-negatives'].length,5);assert.ok(oldCases.every(id=>cases.includes(id)));assert.equal(new Set(oldCases).size,oldCases.length);
 const normalized=JSON.parse(JSON.stringify(current));normalized.checks[4].acceptance.cases_by_line.main['original-and-shared-cases']=oldCases;assert.deepEqual(normalized,old);
 const updated=JSON.parse(latest),newCases=updated.checks[4].acceptance.cases_by_line.main['original-and-shared-cases'];assert.equal(newCases.length,2324);assert.equal(new Set(newCases).size,2324);assert.equal(newCases.filter(id=>id===input.new_case.case_id).length,1);assert.deepEqual(newCases.filter(id=>id!==input.new_case.case_id),cases);
 const restored=JSON.parse(JSON.stringify(updated));restored.checks[4].acceptance.cases_by_line.main['original-and-shared-cases']=cases;assert.deepEqual(restored,current);
 const predecessor=JSON.parse(JSON.stringify(prior)),at=cases.indexOf(newCase);assert.ok(at>=0);assert.equal(input.pointer_case.case_id,newCase);predecessor.ids.splice(at,0,newCase);predecessor.cases.splice(at,0,input.pointer_case);predecessor.direct_cases++;assert.equal(hash(JSON.stringify(predecessor)+'\n'),input.predecessor_registry_sha256);assert.equal(pointerReview.registry.after_sha256,input.predecessor_registry_sha256);assert.deepEqual(predecessor.ids,cases);
 const changedAt=predecessor.ids.indexOf(input.changed_case.before.case_id);assert.ok(changedAt>=0);assert.deepEqual(predecessor.cases[changedAt],input.changed_case.before);assert.equal(input.changed_case.before.case_id,input.changed_case.after.case_id);predecessor.cases[changedAt]=input.changed_case.after;
 const newAt=newCases.indexOf(input.new_case.case_id);assert.ok(newAt>=0);predecessor.ids.splice(newAt,0,input.new_case.case_id);predecessor.cases.splice(newAt,0,input.new_case);predecessor.direct_cases++;assert.deepEqual(predecessor.ids,newCases);assert.equal(hash(JSON.stringify(predecessor)+'\n'),input.current_registry_sha256);
 const proof=review.named_source_rebindings.proof;assert.equal(proof.rows.length,19);assert.equal(proof.current_sha256,pointer.before.sha256);assert.equal(proof.path,pointer.after.path);
 const byId=new Map(prior.cases.map(row=>[row.case_id,row]));for(const row of proof.rows){assert.equal(row.source_body_match,true);assert.deepEqual(row.before_callback_sha256,row.after_callback_sha256);assert.equal(row.current_candidates.length,1);const priorRow=byId.get(row.current_candidates[0]);assert.ok(priorRow);assert.equal(priorRow.full_name,row.full_name);}
 for(const [path,sha256] of Object.entries(review.current_files)){if(path===packet.after.path){assert.equal(sha256,packet.after.sha256);oldMember(input.matrix_after);}else if(path===input.inventory_before.path){assert.equal(sha256,input.inventory_before.sha256);oldMember(input.inventory_after);}else if(path===chipPath){assert.equal(sha256,chipBefore.sha256);member(menuRegistry.after);}else{const raw=read(path);assert.equal(hash(raw),sha256);}}
 const historicalAfter = final.structural_transitions[0].after;
 const historicalAfterBytes = historicalMember(historicalAfter);
 const currentMatrix = currentRef(historicalAfter);
 sweep();
 const assertCurrent = () => transaction(root, () => {
   for (const ref of [...bound.values()]) member(ref);
   sweep();
 });
 return Object.freeze({
   line: 'main',
   before: {...packet.before},
   intermediate: {...packet.after},
   after: {...historicalAfter},
   current: {...currentMatrix},
   bound: [...bound.values()].map(ref => ({...ref})),
   assertCurrent,
   comparisonBytes(ref) {
     return transaction(root, () => {
       assert.ok(ref && typeof ref === 'object' && !isProxy(ref)
         && Object.getPrototypeOf(ref) === Object.prototype);
       const descriptors = Object.getOwnPropertyDescriptors(ref);
       assert.deepEqual(Reflect.ownKeys(descriptors).sort(), ['bytes', 'path', 'sha256']);
       for (const d of Object.values(descriptors)) assert.ok(Object.hasOwn(d, 'value') && d.enumerable);
       const meta = {path: descriptors.path.value, sha256: descriptors.sha256.value, bytes: descriptors.bytes.value};
       assert.equal(typeof meta.path, 'string');
       assert.equal(typeof meta.sha256, 'string');
       assert.ok(Number.isSafeInteger(meta.bytes) && meta.bytes >= 0);
       const historical = [[packet.before, before], [packet.after, after], [historicalAfter, historicalAfterBytes]];
       const match = historical.find(([expected]) => expected.path === meta.path
         && expected.sha256 === meta.sha256 && expected.bytes === meta.bytes);
       assert.ok(match, 'unknown historical matrix identity');
       member(currentMatrix);
       sweep();
       return Buffer.from(match[1]);
     });
   },
 });
 });
}
