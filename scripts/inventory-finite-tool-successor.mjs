/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,realpathSync} from 'node:fs';
import {types} from 'node:util';
import {fileURLToPath} from 'node:url';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {currentInventorySourceSubject} from './current-inventory-source-subject.mjs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const SELF='scripts/inventory-finite-tool-successor.mjs',PACKET='compatibility/rc/parent-inventory-tool-product-successor-v2.json',PIN='7623c34a65d9600d9cecfcce53ea5ee539d990e05a3902b597e5b5848be130df';
const WORKFLOW_PACKET='compatibility/rc/parent-inventory-current-workflow-successor-v1.json',WORKFLOW_PIN='37172d8f47ec4bada65019581a444b5b2feb5979aeebad7edf471b2f8aceb3e0';
const HELPER_TEST_PACKET='compatibility/rc/parent-inventory-current-workflow-helper-test-successor-v2.json',HELPER_TEST_PIN='f4d625dc55d19586ce49b7ae9b9bb036dde6e375d04786688ab9637959fb7ce9';
const activeRoots=new Map();
const hash=b=>createHash('sha256').update(b).digest('hex'),image=readFileSync(fileURLToPath(import.meta.url));
export function inventoryFiniteToolSuccessor({root,line,read}){
 const rootKey=realpathSync(root),existing=activeRoots.get(rootKey);if(existing){existing.violation=true;throw Error('reentrant inventory successor');}const construction={violation:false};activeRoots.set(rootKey,construction);
 try{
 assert.ok(line==='21.x'||line==='main');assert.equal(typeof read,'function');const physical=p=>readEvidenceMember(root,p);assert.ok(physical(SELF).equals(image));
 const sourceRouting=line==='main'?currentInventorySourceSubject({root,read}):null;
 const packetRaw=physical(PACKET);assert.equal(hash(packetRaw),PIN);assert.equal(packetRaw.length,12474);const packet=JSON.parse(packetRaw);assert.equal(packet.schema_version,1);assert.equal(packet.role,'inventory-tool-finite-product-successor');assert.equal(packet.source_scope_only,true);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.g11_claim,'not-passed');
 const previous={path:'compatibility/rc/parent-inventory-python-product-successor-v1.json',sha256:'1dec61d2e9c5fb9abc95d4f66e23e4dc99ed3b26b8847df37950634494990043',bytes:2672};assert.deepEqual(packet.previous_packet,previous);const previousRaw=physical(previous.path);assert.equal(hash(previousRaw),previous.sha256);assert.equal(previousRaw.length,previous.bytes);const prior=JSON.parse(previousRaw),rows=packet.branches[line].transitions;assert.deepEqual(rows.map(row=>row.path),['scripts/historical_inventory_rebinding.py','scripts/inventory-reference-proposal.mjs']);assert.deepEqual(rows[0],prior.branches[line]);
 const env={...process.env,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};for(const k of Object.keys(env))if(k.startsWith('GIT_')&&!['GIT_NO_LAZY_FETCH','GIT_NO_REPLACE_OBJECTS','GIT_TERMINAL_PROMPT'].includes(k))delete env[k];
 for(const row of rows){assert.equal(row.before.path,row.path);assert.equal(row.after.path,row.path);assert.match(row.source_parent,/^[0-9a-f]{40}$/);const before=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',row.source_parent+':'+row.path],{cwd:root,env,maxBuffer:1024*1024});assert.equal(hash(before),row.before.sha256);assert.equal(before.length,row.before.bytes);let pos=0,parts=[];for(const e of row.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=pos);const old=Buffer.from(e.before);assert.ok(before.subarray(e.offset,e.offset+old.length).equals(old));parts.push(before.subarray(pos,e.offset),Buffer.from(e.after));pos=e.offset+old.length;}const after=Buffer.concat([...parts,before.subarray(pos)]);assert.equal(hash(after),row.after.sha256);assert.equal(after.length,row.after.bytes);}

 const workflowRaw=physical(WORKFLOW_PACKET);assert.equal(hash(workflowRaw),WORKFLOW_PIN,'changed finite workflow packet');assert.equal(workflowRaw.length,3466);
 const workflowPacket=JSON.parse(workflowRaw);assert.equal(workflowPacket.schema_version,1);assert.equal(workflowPacket.role,'inventory-current-ci-workflow-finite-successor');assert.equal(workflowPacket.source_scope_only,true);assert.equal(workflowPacket.historical_programs_executed,false);assert.equal(workflowPacket.full_Actions_execution_qualified,false);assert.equal(workflowPacket.g11_claim,'not-passed');
 const workflow=workflowPacket.branches[line];assert.ok(workflow);assert.equal(workflow.historical_after.path,'.github/workflows/ci.yml');assert.equal(workflow.current.path,workflow.historical_after.path);
 const oldWorkflow=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',workflow.source_commit+':'+workflow.current.path],{cwd:root,env,maxBuffer:1024*1024});
 assert.equal(hash(oldWorkflow),workflow.historical_after.sha256);assert.equal(oldWorkflow.length,workflow.historical_after.bytes);
 const edit=workflow.edit;assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.equal(edit.before,'');assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=0&&edit.offset<=oldWorkflow.length);
 const anchor=Buffer.from(workflow.anchor);assert.equal(anchor.toString(),'      - name: Require the packed export map\n');assert.ok(oldWorkflow.subarray(edit.offset,edit.offset+anchor.length).equals(anchor));
 const addition=Buffer.from(edit.after),expected=Buffer.concat([oldWorkflow.subarray(0,edit.offset),addition,oldWorkflow.subarray(edit.offset)]);
 assert.equal(addition.toString(),'      - name: Dialog focus and motion source lifecycle regressions\n        run: |\n          just chainman exec -- node scripts/dialog-initial-focus-source-test.mjs\n          just chainman exec -- node scripts/dialog-motion-source-test.mjs\n\n');
 assert.equal(hash(expected),workflow.current.sha256);assert.equal(expected.length,workflow.current.bytes);
 assert.deepEqual(workflow.targets.map(ref=>ref.path),['scripts/dialog-initial-focus-source-test.mjs','scripts/dialog-motion-source-test.mjs']);
 assert.deepEqual(workflow.current_source_test_expectations,[{path:workflow.targets[0].path,cases:30,mutants_rejected:7},{path:workflow.targets[1].path,cases:20,mutants_rejected:6}]);
 for(const target of workflow.targets){const raw=line==='main'&&target.path===workflow.targets[0].path?execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show','6597b9319ad7d0047e278046d35f60d3b5d271aa:'+target.path],{cwd:root,env,maxBuffer:1024*1024}):physical(target.path);assert.equal(hash(raw),target.sha256,'changed CI source test '+target.path);assert.equal(raw.length,target.bytes);}
 const helperTestRaw=physical(HELPER_TEST_PACKET);assert.equal(hash(helperTestRaw),HELPER_TEST_PIN,'changed finite helper test packet');assert.equal(helperTestRaw.length,3449);
 const helperTestPacket=JSON.parse(helperTestRaw);assert.equal(helperTestPacket.schema_version,1);assert.equal(helperTestPacket.role,'inventory-current-ci-workflow-helper-test-successor');assert.equal(helperTestPacket.source_scope_only,true);assert.equal(helperTestPacket.historical_programs_executed,false);assert.equal(helperTestPacket.full_Actions_execution_qualified,false);assert.equal(helperTestPacket.g11_claim,'not-passed');assert.deepEqual(helperTestPacket.previous_packet,{path:WORKFLOW_PACKET,sha256:WORKFLOW_PIN,bytes:workflowRaw.length});
 const helperTest=helperTestPacket.branches[line];assert.ok(helperTest);assert.equal(helperTest.before.path,'tests/test_helper_ci.py');assert.equal(helperTest.current.path,helperTest.before.path);
 const oldTest=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',helperTest.source_parent+':'+helperTest.before.path],{cwd:root,env,maxBuffer:1024*1024});
 assert.equal(hash(oldTest),helperTest.before.sha256);assert.equal(oldTest.length,helperTest.before.bytes);
 const testEdit=helperTest.edit;assert.deepEqual(Object.keys(testEdit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(testEdit.offset)&&testEdit.offset>=0&&testEdit.offset<=oldTest.length);
 const priorTest=Buffer.from(testEdit.before),nextTest=Buffer.from(testEdit.after);assert.ok(oldTest.subarray(testEdit.offset,testEdit.offset+priorTest.length).equals(priorTest),'helper test predecessor changed');
 assert.equal(oldTest.toString().split(testEdit.before).length,2,'ambiguous helper test edit');
 assert.match(testEdit.before,/self\.assertEqual\(current\.split\('  packed-consumer-aot:/);
 assert.match(testEdit.after,/self\.assertEqual\(current\.count\(source_regressions\), 1\)/);
 assert.match(testEdit.after,/\.replace\(source_regressions, ''\)/);
 const currentTest=Buffer.concat([oldTest.subarray(0,testEdit.offset),nextTest,oldTest.subarray(testEdit.offset+priorTest.length)]);
 assert.equal(hash(currentTest),helperTest.current.sha256);assert.equal(currentTest.length,helperTest.current.bytes);
 let ciFrameRef=null,ciFrame=null,ownerProgramRef=null,currentHelperTest=helperTest.current,overlayHelperTest=null;
 let currentWorkflow=workflow.current;
 if(line==='main'){
  const path='compatibility/rc/parent-main-ci-browser-pin-source-successor-v1.json',sha256='567130b191bff118cfb255fdf9aa068be7f7972f708401ebbabd6dd0f2781f10';
  const raw=physical(path);assert.equal(hash(raw),sha256);assert.equal(raw.length,24727);ciFrameRef={path,sha256,bytes:raw.length};
  const frame=JSON.parse(raw);assert.equal(frame.schema_version,1);assert.equal(frame.role,'main-ci-browser-pin-and-helper-test-finite-successor');assert.equal(frame.source_scope_only,true);assert.equal(frame.historical_programs_executed,false);assert.equal(frame.full_Actions_execution_qualified,false);assert.equal(frame.g11_claim,'not-passed');
  assert.equal(frame.workflow_commit,'4b4893f56cbb5ce91cf698ec75449ba5e5e10943');assert.equal(frame.workflow_parent,'8baa761eca624c9d71293c3d31750a2b3fdeebf0');
  assert.equal(execFileSync('git',['--no-replace-objects','rev-parse',frame.workflow_commit+'^'],{cwd:root,env,encoding:'utf8'}).trim(),frame.workflow_parent);
  assert.equal(execFileSync('git',['--no-replace-objects','rev-parse','d2c7f4bda075385d0ca9df0e9251f35cf3a6745a^'],{cwd:root,env,encoding:'utf8'}).trim(),'6597b9319ad7d0047e278046d35f60d3b5d271aa');
  assert.deepEqual(frame.transitions.map(row=>row.path),[workflow.current.path,helperTest.current.path,workflow.targets[0].path]);
  for(const [row,priorImage,priorRef] of [[frame.transitions[0],expected,workflow.current],[frame.transitions[1],currentTest,helperTest.current],[frame.transitions[2],execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show','6597b9319ad7d0047e278046d35f60d3b5d271aa:'+workflow.targets[0].path],{cwd:root,env,maxBuffer:1024*1024}),workflow.targets[0]]]){
   assert.deepEqual(row.before,priorRef);assert.equal(row.after.path,row.path);let pos=0,parts=[];
   for(const e of row.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=pos);const old=Buffer.from(e.before);assert.ok(priorImage.subarray(e.offset,e.offset+old.length).equals(old));parts.push(priorImage.subarray(pos,e.offset),Buffer.from(e.after));pos=e.offset+old.length;}
   const after=Buffer.concat([...parts,priorImage.subarray(pos)]);assert.equal(hash(after),row.after.sha256);assert.equal(after.length,row.after.bytes);
   if(row.path===helperTest.current.path){
    const anchor="            added = ['node', 'tests/legacy_external_artifact_resolution.mjs']\n";
    const text=after.toString('utf8');
    assert.equal(text.split(anchor).length,2,'Overlay helper test anchor changed');
    const insertion=`            # Overlay lifecycle checks were added after the helper baseline.
            fixture_dir = ROOT / 'scripts' / '..' / 'testing' / 'overlay-inherited'
            overlay_checks = [
                ['node', '--check', 'scripts/overlay-lifecycle-native-run.mjs'],
                ['node', '--check', 'scripts/upstream-overlay-lifecycle-evidence.mjs'],
                ['node', '--check', str(fixture_dir / 'lifecycle-consumer.mjs')],
                ['node', '--check', str(fixture_dir / 'lifecycle-assertions.mjs')],
            ]
            select_check = ['node', 'scripts/check-select-panel-width.mjs']
            self.assertEqual(expected.count(select_check), 1)
            for check in overlay_checks:
                self.assertNotIn(check, expected)
            position = expected.index(select_check)
            expected[position:position] = overlay_checks

`;
    const overlay=Buffer.from(text.replace(anchor,insertion+anchor));
    overlayHelperTest={path:row.path,sha256:'103237984585816bea722fc2241b1700d8401665b6b00b0c17c499e1273085d1',bytes:19572};
    assert.equal(hash(overlay),overlayHelperTest.sha256);
    assert.equal(overlay.length,overlayHelperTest.bytes);
    currentHelperTest=sourceRouting.qualify(overlayHelperTest);
    assert.ok(currentHelperTest,'missing current Main helper test source');
    assert.ok(sourceRouting.comparisonBytes(overlayHelperTest).equals(overlay),'different Overlay helper test predecessor');
   }else if(row.path===workflow.current.path){
    currentWorkflow=sourceRouting.qualify(row.after);
    assert.ok(currentWorkflow,'missing current Main CI workflow source');
    assert.ok(sourceRouting.comparisonBytes(row.after).equals(after),'different reviewed CI workflow predecessor');
   }else assert.ok(physical(row.path).equals(after),'unreviewed CI source change');
   if(row.path===workflow.targets[0].path){const source=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show','d2c7f4bda075385d0ca9df0e9251f35cf3a6745a:'+row.path],{cwd:root,env,maxBuffer:1024*1024});assert.ok(source.equals(after),'dialog source commit mismatch');}
   if(row.path===workflow.current.path){for(const [commit,bytes] of [[frame.workflow_parent,priorImage],[frame.workflow_commit,after]]){const source=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',commit+':'+row.path],{cwd:root,env,maxBuffer:1024*1024});assert.ok(source.equals(bytes),'workflow source commit mismatch');}}
  }
  ciFrame=frame.transitions;
 }else{assert.ok(physical(workflow.current.path).equals(expected),'unreviewed CI workflow change');assert.ok(physical(helperTest.current.path).equals(currentTest),'unreviewed helper CI test change');}
 let ownerEpoch=null,ownerPacketRef=null,inventoryFrame=null,inventoryFrameRef=null,ownerMatrix=null,finalInventory=null;
 if(line==='main'){
  const path='compatibility/rc/parent-main-nine-spec-inventory-owner-successor-v1.json',sha256='0cc73ad957f0b3a28ee3ac2f1b46bcdcf8f2d47f3399f9e0eb555c9a0af2e54b';
  const raw=physical(path);assert.equal(hash(raw),sha256);assert.equal(raw.length,23206);ownerPacketRef={path,sha256,bytes:raw.length};
  const packet=JSON.parse(raw);assert.equal(packet.schema_version,1);assert.equal(packet.role,'main-nine-spec-inventory-owner-finite-successor');
  assert.equal(packet.source_scope_only,true);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.g11_claim,'not-passed');
  assert.equal(packet.source_parent,'9665df520e4f8644422203b6cb82a5412a483a33');assert.deepEqual(packet.before,rows[1].after);
  const before=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',packet.source_parent+':'+packet.before.path],{cwd:root,env,maxBuffer:1024*1024});
  assert.equal(hash(before),packet.before.sha256);assert.equal(before.length,packet.before.bytes);
  const edit=packet.edit;assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=0);
  const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));
  const after=Buffer.concat([before.subarray(0,edit.offset),Buffer.from(edit.after),before.subarray(edit.offset+old.length)]);
  assert.equal(hash(after),packet.after.sha256);assert.equal(after.length,packet.after.bytes);
  const framePath='compatibility/rc/parent-main-inventory-reference-current-source-v1.json',frameHash='71c71088cea9e10c539f2adac039da49eb6b341a573d4e74641ef481ee5599c8';
  const frameRaw=physical(framePath);assert.equal(hash(frameRaw),frameHash);assert.equal(frameRaw.length,29204);inventoryFrameRef={path:framePath,sha256:frameHash,bytes:frameRaw.length};
  const frame=JSON.parse(frameRaw);assert.equal(frame.schema_version,1);assert.equal(frame.role,'main-inventory-historical-reference-current-source-successor');assert.equal(frame.source_scope_only,true);assert.equal(frame.historical_programs_executed,false);assert.equal(frame.full_Actions_execution_qualified,false);assert.equal(frame.g11_claim,'not-passed');
  const show=(commit,path)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',commit+':'+path],{cwd:root,env,maxBuffer:2*1024*1024});
  const replay=(prior,transition)=>{let pos=0,parts=[];for(const e of transition.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=pos);const old=Buffer.from(e.before);assert.ok(prior.subarray(e.offset,e.offset+old.length).equals(old));parts.push(prior.subarray(pos,e.offset),Buffer.from(e.after));pos=e.offset+old.length;}return Buffer.concat([...parts,prior.subarray(pos)]);};
  const reviewPins=[['compatibility/rc/parent-main-historical-seven-inventory-review-v1.json','dd7b30fc32b97b0a7f7df9fd4ea8190de4fe2a8d41e799bb4ea09331d94d9796',10532],['compatibility/rc/parent-main-historical-pointer-epoch-review-v1.json','dac9b4aa338be698a2faf555a9aff8c33c9c2c0e102248134839b1126032c222',38008],['compatibility/rc/parent-main-matrix-input-source-integration-v3.json','2059ff8cb96face8a6becd2f56fce25cb2fb311b2c89a2e0184f217d76099efb',7309],['compatibility/rc/current-tool-matrix-input-successor-v1.json','df06856c53ceedd1c3700e2e5b372e34442f04d82438c940fefebb8fe3c9381b',14712]];
  assert.deepEqual(frame.review_members,reviewPins.map(([path,sha256,bytes])=>({path,sha256,bytes})));for(const ref of frame.review_members){const raw=physical(ref.path);assert.equal(hash(raw),ref.sha256);assert.equal(raw.length,ref.bytes);}
  const edges=[['0465e0a95b9912e6785fb0bc9fb243c5272e13e1','7f1d3095c5867e55fe72f9a4e2c47cdf33d47531'],['aec05d8f6baf3dfdd92581504291309992abcb89','1e26eefba6fa380b520ae05cb6f9ff3ea734545a'],['0aaa2c137c14e43f8cdc9d34bfd10690e63c5c70','c5291e184fa524327366a5abb9d8ec612a24c186']];
  const candidates=[['legacy-autocomplete/autocomplete','legacy-chips/chip-list','legacy-menu/menu','legacy-paginator/paginator','legacy-progress-bar/progress-bar','legacy-radio/radio','legacy-select/select'],['legacy-autocomplete/autocomplete'],['legacy-input/input']].map(group=>group.map(x=>'projects/ngx-material-legacy/'+x+'.spec.ts'));
  assert.equal(frame.inventory_transitions.length,edges.length);let priorRef=packet.current_inventory;
  for(let i=0;i<edges.length;i++){
   const [parent,commit]=edges[i],t=frame.inventory_transitions[i];assert.equal(t.parent,parent);assert.equal(t.commit,commit);assert.deepEqual(t.before,priorRef);assert.equal(t.path,packet.current_inventory.path);assert.equal(t.after.path,t.path);
   assert.equal(execFileSync('git',['--no-replace-objects','rev-parse',commit+'^'],{cwd:root,env,encoding:'utf8'}).trim(),parent);
   const old=show(parent,t.path),next=show(commit,t.path);assert.equal(hash(old),t.before.sha256);assert.equal(old.length,t.before.bytes);assert.equal(hash(next),t.after.sha256);assert.equal(next.length,t.after.bytes);assert.ok(replay(old,t).equals(next));
   const a=JSON.parse(old),b=JSON.parse(next);assert.equal(a.rows.length,57);assert.equal(b.rows.length,57);const normalized=structuredClone(b),changed=[];
   for(let n=0;n<a.rows.length;n++){const x=a.rows[n],y=normalized.rows[n];assert.equal(x.candidate,y.candidate);if(JSON.stringify(x)===JSON.stringify(y))continue;changed.push(x.candidate);const snapshot=y.prior_candidate_snapshots.pop();for(const key of ['candidate_sha256','adaptation','execution'])assert.deepEqual(snapshot[key],x[key]);assert.equal(snapshot.current_source_binding,false);assert.equal(typeof snapshot.reason,'string');assert.ok(snapshot.reason.length);y.candidate_sha256=x.candidate_sha256;}
   assert.deepEqual(changed,candidates[i]);assert.deepEqual(normalized,a,'inventory transition changed unreviewed fields');priorRef=t.after;
  }
  const input=JSON.parse(physical(frame.review_members[3].path));assert.deepEqual(frame.inventory_transitions[2].before,input.inventory_before);assert.deepEqual(frame.inventory_transitions[2].after,input.inventory_after);assert.deepEqual(frame.inventory_transitions[2].edits,input.inventory_edits);
  // The matrix authority validates the full final-product transition from the
  // historical inventory image to the current one, including all byte edits.
  const matrix=require('./current-tool-matrix-source.mjs').currentToolMatrixSource({root,read:physical});
  const finalRaw=physical('compatibility/rc/current-tool-matrix-final-product-v1.json');
  assert.equal(hash(finalRaw),'ddb70c833108cd3e446a46b29561b7d3ca89f7a50bfe18acad931a83ebc2d077');
  const final=JSON.parse(finalRaw),transition=final.structural_transitions[1];
  assert.deepEqual(transition.before,priorRef);const archived=physical(transition.archive.path);
  assert.equal(hash(archived),priorRef.sha256);assert.equal(archived.length,priorRef.bytes);
  const current=replay(archived,transition);assert.equal(hash(current),transition.after.sha256);assert.equal(current.length,transition.after.bytes);
  assert.ok(sourceRouting.comparisonBytes(transition.after).equals(current));const currentInventory=sourceRouting.qualify(transition.after);assert.ok(currentInventory);matrix.assertCurrent();
  ownerMatrix=matrix;finalInventory=currentInventory;
  assert.deepEqual(frame.proposal_transition.before,packet.after);const proposal=replay(after,frame.proposal_transition);assert.equal(hash(proposal),frame.proposal_transition.after.sha256);assert.equal(proposal.length,frame.proposal_transition.after.bytes);assert.ok(sourceRouting.comparisonBytes(frame.proposal_transition.after).equals(proposal));const currentProposal=sourceRouting.qualify(frame.proposal_transition.after);assert.ok(currentProposal);
  const validatorBytes=physical(packet.new_validator.path);assert.equal(hash(validatorBytes),packet.new_validator.sha256);assert.equal(validatorBytes.length,packet.new_validator.bytes);
  inventoryFrame=frame;
  const terminal=packet.terminal_owner;assert.equal(terminal.before.path,'scripts/inventory-reference-owner.mjs');assert.equal(terminal.after.path,terminal.before.path);
  const priorOwner=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',packet.source_parent+':'+terminal.before.path],{cwd:root,env,maxBuffer:1024*1024});
  assert.equal(hash(priorOwner),terminal.before.sha256);assert.equal(priorOwner.length,terminal.before.bytes);
  const {before:oldText,after:newText}=terminal.literal_edit;assert.equal(priorOwner.toString().split(oldText).length,2);
  const updatedOwner=Buffer.from(priorOwner.toString().replace(oldText,newText));assert.equal(hash(updatedOwner),terminal.after.sha256);
  assert.equal(updatedOwner.length,terminal.after.bytes);
  const ownerProgramPath='compatibility/rc/main-inventory-owner-verify-lite-source-successor-v1.json',ownerProgramRaw=physical(ownerProgramPath);assert.equal(hash(ownerProgramRaw),'b802918f6d264ea0f85e132a36830f2ea706d4e1e6036346e01ab87276baa20c');assert.equal(ownerProgramRaw.length,3256);ownerProgramRef={path:ownerProgramPath,sha256:hash(ownerProgramRaw),bytes:ownerProgramRaw.length};const ownerProgram=JSON.parse(ownerProgramRaw);
  assert.equal(ownerProgram.schema_version,1);assert.equal(ownerProgram.role,'main-inventory-owner-verify-lite-source-successor');assert.equal(ownerProgram.source_scope_only,true);assert.equal(ownerProgram.historical_programs_executed,false);assert.equal(ownerProgram.full_Actions_execution_qualified,false);assert.equal(ownerProgram.g11_claim,'not-passed');assert.equal(ownerProgram.base_head,'a796c018da3023e916b37088917f6adca56fbc9d');execFileSync('git',['--no-replace-objects','merge-base','--is-ancestor',ownerProgram.base_head,'HEAD'],{cwd:root,env});assert.deepEqual(ownerProgram.before,terminal.after);const nextOwner=replay(updatedOwner,ownerProgram);assert.equal(hash(nextOwner),ownerProgram.after.sha256);assert.equal(nextOwner.length,ownerProgram.after.bytes);assert.equal(ownerProgram.after.path,terminal.after.path);assert.ok(sourceRouting.comparisonBytes(ownerProgram.after).equals(nextOwner));const currentOwnerReference=sourceRouting.qualify(ownerProgram.after);assert.ok(currentOwnerReference);
  const oldInventory=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',packet.source_parent+':'+packet.current_inventory.path],{cwd:root,env,maxBuffer:2*1024*1024});
  assert.equal(hash(oldInventory),'baecc3ac539fe5ade1796c8647089588daa23d43d426358bd17038cc3933561c');
  ownerEpoch={...packet,terminal_owner:{...terminal,after:currentOwnerReference},terminal_owner_previous:[terminal.after,ownerProgram.after],after:currentProposal,current_inventory:finalInventory,priorCurrentInventory:transition.after,priorInventory:{path:packet.current_inventory.path,sha256:hash(oldInventory),bytes:oldInventory.length}};
 }
 const bound=[{path:SELF,sha256:hash(image),bytes:image.length},{path:PACKET,sha256:PIN,bytes:packetRaw.length},previous,...rows.map(row=>({...((ownerEpoch&&row.path===ownerEpoch.after.path)?ownerEpoch.after:row.after)})),...(ownerEpoch?[ownerPacketRef,ownerEpoch.new_validator,ownerEpoch.current_inventory,ownerEpoch.terminal_owner.after,ownerProgramRef,inventoryFrameRef,...inventoryFrame.review_members,...ownerMatrix.bound]:[]),{path:WORKFLOW_PACKET,sha256:WORKFLOW_PIN,bytes:workflowRaw.length},{...currentWorkflow},...workflow.targets.map((ref,i)=>({...((ciFrame&&i===0)?ciFrame[2].after:ref)})),{path:HELPER_TEST_PACKET,sha256:HELPER_TEST_PIN,bytes:helperTestRaw.length},{...(currentHelperTest)},...(ciFrame?[ciFrameRef]:[]),...(sourceRouting?.bound??[])];const sweep=()=>{for(const ref of bound){const raw=physical(ref.path);assert.equal(hash(raw),ref.sha256);assert.equal(raw.length,ref.bytes);}assert.ok(physical(SELF).equals(image));};const perform=state=>{sweep();for(const ref of bound){const raw=physical(ref.path);const supplied=read(ref.path);assert.ok(Buffer.isBuffer(supplied));assert.ok(raw.equals(supplied),'nonphysical inventory successor');assert.ok(raw.equals(physical(ref.path)));}sweep();assert.equal(state.violation,false,'swallowed reentrant inventory successor');};const assertCurrent=()=>{const existing=activeRoots.get(rootKey);if(existing){existing.violation=true;throw Error('reentrant inventory successor');}const state={violation:false};activeRoots.set(rootKey,state);try{perform(state);}finally{if(activeRoots.get(rootKey)===state)activeRoots.delete(rootKey);}};
 const qualify=ref=>{const baseRow=rows.find(item=>item.path===ref?.path);const row=baseRow && ownerEpoch && baseRow.path===ownerEpoch.after.path ? {before:baseRow.before,after:ownerEpoch.after} : baseRow??(ownerEpoch&&ref?.path===ownerEpoch.current_inventory.path?{before:ownerEpoch.priorInventory,after:ownerEpoch.current_inventory}:ownerEpoch&&ref?.path===ownerEpoch.terminal_owner.after.path?ownerEpoch.terminal_owner:ref?.path===workflow.current.path?{before:workflow.historical_after,after:currentWorkflow}:ref?.path===helperTest.current.path?{before:helperTest.before,after:currentHelperTest}:null);if(!row)return ['scripts/helper_ci.py','tests/test_inventory_reference_owner.py','tests/test_packed_upstream_ledger_epoch.py'].includes(ref?.path)?sourceRouting?.qualify(ref)??null:null;const intermediates=ownerEpoch&&ref.path===ownerEpoch.terminal_owner.after.path?ownerEpoch.terminal_owner_previous:ownerEpoch&&ref.path===ownerEpoch.after.path?[ownerEpoch.before,inventoryFrame.proposal_transition.before,inventoryFrame.proposal_transition.after]:ownerEpoch&&ref.path===ownerEpoch.current_inventory.path?[...inventoryFrame.inventory_transitions.map(t=>t.before),inventoryFrame.inventory_transitions.at(-1).after,ownerEpoch.priorCurrentInventory]:ciFrame&&ref.path===workflow.current.path?[workflow.current,ciFrame[0].after]:ciFrame&&ref.path===helperTest.current.path?[helperTest.current,ciFrame[1].after,overlayHelperTest]:[];const prior=[row.before,...intermediates,row.after].find(item=>item.sha256===ref.sha256);if(!prior&&sourceRouting&&[workflow.current.path,helperTest.current.path].includes(ref.path))return sourceRouting.qualify(ref);assert.ok(prior,'unknown inventory verifier predecessor');if(ref.bytes!==undefined)assert.equal(ref.bytes,prior.bytes);return {...ref,sha256:row.after.sha256,...(ref.bytes===undefined?{}:{bytes:row.after.bytes})};};const inventoryHistoricalBytes=ref=>{assert.ok(inventoryFrame,'historical inventory comparisons require main');assert.ok(ref&&typeof ref==='object'&&!types.isProxy(ref)&&Object.getPrototypeOf(ref)===Object.prototype);const descriptors=Object.getOwnPropertyDescriptors(ref);assert.deepEqual(Reflect.ownKeys(descriptors).sort(),['bytes','path','sha256']);for(const d of Object.values(descriptors))assert.ok(Object.hasOwn(d,'value')&&d.enumerable);ref={path:descriptors.path.value,sha256:descriptors.sha256.value,bytes:descriptors.bytes.value};assert.equal(typeof ref.path,'string');assert.equal(typeof ref.sha256,'string');assert.ok(Number.isSafeInteger(ref.bytes)&&ref.bytes>=0);const transition=inventoryFrame.inventory_transitions.find(t=>t.before.path===ref.path&&t.before.sha256===ref.sha256&&t.before.bytes===ref.bytes);assert.ok(transition,'unknown historical inventory image');assertCurrent();const raw=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',transition.parent+':'+ref.path],{cwd:root,env,maxBuffer:2*1024*1024});assert.equal(hash(raw),ref.sha256);assert.equal(raw.length,ref.bytes);assertCurrent();return Buffer.from(raw);};perform(construction);return{bound:structuredClone(bound),qualify,assertCurrent,inventoryHistoricalBytes,sourceRouting,workflow:{before:{...workflow.historical_after},current:{...currentWorkflow},targets:structuredClone(ciFrame?[ciFrame[2].after,workflow.targets[1]]:workflow.targets),source_test_expectations:structuredClone(ciFrame?[{path:workflow.targets[0].path,cases:48,mutants_rejected:17},workflow.current_source_test_expectations[1]]:workflow.current_source_test_expectations),helper_test:{before:{...helperTest.before},current:{...(currentHelperTest)}},full_Actions_execution_qualified:false}};
 }finally{if(activeRoots.get(rootKey)===construction)activeRoots.delete(rootKey);}
}
