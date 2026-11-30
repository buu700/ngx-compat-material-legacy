/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
/** Seven complete source decisions; three additionally require native evidence. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {CHIP_LIFECYCLE_SHAS,CHIP_LIFECYCLE_ORIGINALS,readChipLifecycleOriginals,analyzeChipLifecycleOriginals,chipLifecycleMinimumKeyManagerSources} from './upstream-chip-lifecycle-scope.mjs';
import {inspectChipFocusRepair} from './chip-focus-contract.mjs';
import {validateBrowserMatrixRun} from './upstream-browser-run-evidence.mjs';
import {chipFocusLifecycleNativeOkay} from './chip-focus-lifecycle-native-contract.mjs';
import {legacyChipBlurNativeOkay} from './legacy-chip-blur-native-contract.mjs';
import {readCurrentChipFocusInputs} from './tab-adapter-product-inventory-context.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {deriveHistoricalRoster} from './historical-case-roster.mjs';
import {currentHistoricalSpecInventory, currentLabelInputMatrix, labelInputCaseId, lazyMenuCaseId}
 from './current-historical-spec-inventory.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex'),json=d=>JSON.stringify(d,null,2)+'\n';
const {foundationPath, originalsPath, nativeShas}=historicalScopeInputs();
const foundationPins={main:'d9d949b47c3a0365cdc9a54fe667af0a9cec3538b2b88821d2d0e7ce8d7527dc','21.x':'827179d966d3c982ff0c825056f090224e2b6e7a1c179644bbf6901d0ed264b8'};
const priorPath='compatibility/rc/chip-lifecycle-admission-prior.json.gz';
const priorPins={main:'07a1613a692623bb23c9f321617634c89d8701b7a93665d30a8db9d743e625be','21.x':'7be425bdd838ea050f2cf627863fab0040307b5b0e06eea222330e0e42d315fb'};
export const CHIP_LIFECYCLE_SCOPE_ROLE='C04 individual complete chip lifecycle source decisions';
export const CHIP_LIFECYCLE_SOURCE_PROOF_KIND='individual-chip-lifecycle-source-decision';
export const CHIP_LIFECYCLE_NATIVE_SHAS=Object.freeze(nativeShas);
assert.deepEqual(CHIP_LIFECYCLE_NATIVE_SHAS, [CHIP_LIFECYCLE_SHAS[1],CHIP_LIFECYCLE_SHAS[2],CHIP_LIFECYCLE_SHAS[4]]);
assert.equal(originalsPath, CHIP_LIFECYCLE_ORIGINALS);
const nativeKind='historical-required-individual-behavior';
const retainedMain={
 path:'compatibility/rc/main-retained-chip-lifecycle-source-v1.json',
 sha256:'742c90e6968d933f36e8c03e4f603e9a4e6d9f83fe0ae0b61768be71c54f47ef',bytes:12613,
};
const priorMain={
 path:'compatibility/rc/packed-upstream-source-chip-lifecycle.json',
 sha256:'0ca6d6b17da95bdefc92e157f69f7847396fd5af179230e8fe9db8c1e26a818b',bytes:123942,
};
// The historical registry can call this function while its ESM import graph is
// still initializing. Its static scope inputs must be available at that point.
function historicalScopeInputs(){
 return {
  foundationPath:'compatibility/rc/chip-lifecycle-scope-source-review.json',
  originalsPath:'compatibility/rc/chip-lifecycle-scope-originals.json.gz',
  nativeShas:[
   '20bf71c40f565c59101b63b5a878d2ddb7fe251d',
   '7c9c898faac8daac1bbb20a0807168a74360760d',
   '8e1711216f7d07324e311e0f6ada3d2426c7891e',
  ],
 };
}
/** The existing historical validator remains the sole full-suite authority. */
export function chipLifecycleHistoricalScopes(commonMembers,nativeCase){
 const {foundationPath, originalsPath, nativeShas}=historicalScopeInputs();
 const extraMembers=[
  'scripts/upstream-chip-lifecycle-admission.mjs','scripts/upstream-chip-lifecycle-scope.mjs',
  'scripts/tab-adapter-product-inventory-context.mjs','compatibility/rc/tab-adapter-product-inventory-inputs.json','compatibility/rc/tab-adapter-product-inventory-focus-inputs.json',
  'projects/ngx-material-legacy/legacy-tabs/tab-body.ts','projects/ngx-material-legacy/legacy-tabs/internal/tab-portal-construction-context.ts',
  'scripts/chip-focus-contract.mjs','scripts/chip-focus-repair.mjs','scripts/chip-list-focus-contract.mjs',
  'scripts/upstream-browser-run-evidence.mjs','scripts/upstream-packed-run-evidence.mjs',
  'scripts/browser-matrix-acceptance.mjs','scripts/browser-matrix-roster.mjs','scripts/browser-required-cells.mjs','scripts/browser-required-probe.js',
  'scripts/browser-form-families.mjs','scripts/chip-focus-lifecycle-fixture.mjs','scripts/chip-focus-lifecycle-native-contract.mjs','scripts/legacy-chip-blur-native-contract.mjs',
  'projects/ngx-material-legacy/legacy-chips/chip.ts','projects/ngx-material-legacy/legacy-chips/chip.spec.ts',
  'projects/ngx-material-legacy/legacy-chips/chip-list.ts','projects/ngx-material-legacy/legacy-chips/chip-list.spec.ts',
  'compatibility/rc/chip-focus-repair-inputs.json','compatibility/rc/chip-focus-repair-prior.json.gz',
  originalsPath,foundationPath,'compatibility/rc/tab-header-public-key-manager-subjects.json',
 ];
 const lifetimeCases=[
  [34,'should restore DOM focus while an earlier blur is pending'],
  [35,'should emit one blur for repeated requests and racing stability'],
  [36,'should cancel pending blur and notify destruction before ripple cleanup'],
  [37,'should notify programmatic focus once during synchronous host reentry'],
 ];
 const members=[...new Set([...commonMembers,...extraMembers])];
 return [
  [nativeShas[0],{patch:'577907fa7d9aab38742778bac3fcf1aadec1fbf46fc0da7ae6d2bf1d36fce4df',kind:'owned-chip-stability-blur-cancellation',required_disposition:'do-not-adopt',
   source_contract:'owned-chip-lifecycle-current',members,cases:lifetimeCases.map(([index,title])=>nativeCase('legacy-chips/chip.spec.ts',index,'MatChip > owned blur lifecycle > '+title))}],
  [nativeShas[1],{patch:'806269f7974701a727ac4ff6a13c51f80c6d26832928aed4cf4d563d728e768a',kind:'owned-chip-blur-and-refocus-timing',required_disposition:'do-not-adopt',
   source_contract:'owned-chip-lifecycle-current',members,cases:lifetimeCases.map(([index,title])=>nativeCase('legacy-chips/chip.spec.ts',index,'MatChip > owned blur lifecycle > '+title))}],
  [nativeShas[2],{patch:'26fda79c340cae54a00569f1e9e44f5acfa829190dda45c56c1c56635006f108',kind:'owned-chip-direct-DOM-macrotask-focus-escape',required_disposition:'already-adapted',
   source_contract:'owned-chip-lifecycle-current',members,cases:[
    nativeCase('legacy-chips/chip-list.spec.ts',27,'MatChipList > StandardChipList > keyboard behavior > RTL > should allow focus to escape when tabbing away'),
    nativeCase('legacy-chips/chip-list.spec.ts',28,'MatChipList > StandardChipList > keyboard behavior > RTL > should use user defined tabIndex')]}],
 ];
}
export function readChipLifecycleAdmissionPrior(read,line){const bytes=read(priorPath);assert.equal(hash(bytes),priorPins[line]);const p=JSON.parse(gunzipSync(bytes));assert.equal(p.line,line);assert.equal(hash(p.ledger_text),p.ledger_sha256);assert.deepEqual(p.entries.map(e=>e.sha),CHIP_LIFECYCLE_SHAS);for(const m of p.sources)assert.equal(hash(m.text),m.sha256);return p;}
function foundation(read,line){const bytes=read(foundationPath);assert.equal(hash(bytes),foundationPins[line],'changed lifecycle foundation');const body=JSON.parse(bytes);assert.equal(body.line,line);assert.deepEqual(body.reviews.map(r=>r.sha),CHIP_LIFECYCLE_SHAS);assert.equal(hash(read(body.source_acquisition.path)),body.source_acquisition.sha256);return body;}

function retainedMainLifecycleContract(root,read){
 const member=ref=>{
  const physical=readEvidenceMember(root,ref.path);
  assert.equal(hash(physical),ref.sha256,'changed retained main lifecycle source '+ref.path);
  assert.equal(physical.length,ref.bytes);
  assert.ok(physical.equals(read(ref.path)));
  assert.ok(physical.equals(readEvidenceMember(root,ref.path)));
  return physical;
 };
 const witness=JSON.parse(member(retainedMain)),original=JSON.parse(member(priorMain));
 assert.deepEqual(witness.prior_report,{path:priorMain.path,sha256:priorMain.sha256});
 assert.equal(witness.subject,'94369999fcd7f36220a362b3a3870e1ebe2341f1');
 assert.equal(witness.current_raw_sources,true);
 assert.equal(witness.source_scope_only,true);
 assert.equal(witness.native_admission,false);
 assert.equal(witness.g11_claim,'not-passed');
 assert.deepEqual(witness.upstream,original.reviews.map(row=>({sha:row.sha,status:row.status,
  disposition:row.final_disposition,original_hunks:row.original_analysis.hunks,native_required:row.native_admission_required})));
 const env={PATH:process.env.PATH,LC_ALL:'C',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',
  GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null'};
 const git=args=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0',
  '-c','maintenance.auto=0',...args],{cwd:root,env,maxBuffer:1024*1024});
 const inventoryRef=witness.current_sources.find(ref=>ref.path==='testing/legacy-runner/historical-inventory.json');
 assert.ok(inventoryRef);
 const physical = path => readEvidenceMember(root, path);
 const inventory = currentHistoricalSpecInventory({physical, git, tooltipRef:inventoryRef});
 const labelMatrix = currentLabelInputMatrix({physical, git});
 const currentSources = witness.current_sources.map(ref => ref === inventoryRef ? inventory.after :
  ref.path === labelMatrix.before.path ? labelMatrix.after : ref);
 for (const ref of witness.current_sources) {
  const bytes = ref === inventoryRef ? inventory.previousBytes :
   ref.path === labelMatrix.before.path ? labelMatrix.previousBytes : member(ref);
  const committed = git(['show', witness.subject + ':' + ref.path]);
  assert.ok(bytes.equals(committed), 'unreviewed lifecycle subject ' + ref.path);
  assert.equal(hash(bytes), ref.sha256);
 }
 const matrix = JSON.parse(labelMatrix.currentBytes);
 const groups = matrix.checks.find(row => row.check_id === 'historical-legacy-artifact').acceptance.cases_by_line.main;
 const roster = deriveHistoricalRoster(root);
 const laterReviewedCases = new Set([labelInputCaseId, lazyMenuCaseId]);
 assert.equal(roster.ids.filter(id => !laterReviewedCases.has(id)).length, witness.positives);
 assert.equal(roster.discovery_negative_ids.length, witness.negatives);
 assert.deepEqual(roster.ids, groups['original-and-shared-cases']);
 assert.deepEqual(roster.discovery_negative_ids, groups['discovery-negatives']);
 assert.deepEqual(witness.required.map(row=>row.sha),CHIP_LIFECYCLE_NATIVE_SHAS);
 for(const {cases} of witness.required)for(const expected of cases){
  const actual=roster.cases.find(row=>row.case_id===expected.case_id);
  assert.ok(actual,expected.case_id);
  for(const[key,value]of Object.entries(expected))assert.equal(actual[key],value);
 }
 assert.deepEqual(chipLifecycleMinimumKeyManagerSources(read),witness.key_manager_sources);
 assert.equal(foundation(read,'main').consumer_HTML_CSS_SCSS_changes,0);
 const allSources=[...currentSources,inventory.helper,...inventory.sources];
 for(const ref of allSources)member(ref);
 member(retainedMain);
 return {line:'main',current_main_source:retainedMain,raw_spec_and_matrix_members:allSources,
  full_historical_case_count:roster.ids.length+roster.discovery_negative_ids.length,
  historical_foundation_review:original.candidate_context.historical_foundation_review,
  current_minimum_key_manager_sources:witness.key_manager_sources,
  current_product_read_uses_historical_projection:false,required_consumer_HTML_CSS_SCSS_changes:0,
  source_scope_only:true,actual_native_packed_or_floor_qualified:false};
}

/** Raw current source only. The archived foundation is a historical review,
 * never a replacement reader for current native/product/spec admission. */
export function inspectChipLifecycleCurrentContract({root=process.cwd(),read,line}={}){
 if(line==='main'&&hash(read('projects/ngx-material-legacy/legacy-chips/chip.ts'))!=='73aea18bc4f77958bc69229ea4954a688d92913bbc59fb52e28f342c2d42a5ae'){
  return retainedMainLifecycleContract(root,read);
 }
 const currentInputs=readCurrentChipFocusInputs({root,read}),data=currentInputs.data;assert.equal(data.line,line);
 assert.equal(hash(read(data.current_raw_contract_source.path)),data.current_raw_contract_source.sha256);
 const focus=inspectChipFocusRepair({root,readMember:read});assert.equal(focus.line,line);
 // The complete source/spec/matrix bytes were independently reviewed in the
 // repair; the native registry is intentionally extended by this task.
 for(const member of data.current_members.filter(m=>m.path!=='scripts/upstream-historical-behavior-evidence.mjs'))assert.equal(hash(read(member.path)),member.sha256,'changed current lifecycle source '+member.path);
 assert.equal(data.current_full_historical_case_count,2236);assert.equal(data.current_positive_case_count,2231);assert.equal(data.old_positive_cases_preserved,2227);assert.equal(data.discovery_negatives_preserved,5);
 const keyManagers=chipLifecycleMinimumKeyManagerSources(read);
 const review=foundation(read,line);assert.equal(review.consumer_HTML_CSS_SCSS_changes,0);
 return {line,current_focus_inputs:currentInputs.ref,current_raw_focus_contract:focus,raw_spec_and_matrix_members:data.current_members.filter(m=>m.path!=='scripts/upstream-historical-behavior-evidence.mjs'),full_historical_case_count:2236,
  historical_foundation_review:{path:foundationPath,sha256:foundationPins[line],candidate_context_sha256:hash(JSON.stringify(review.candidate_context)),original_source_counterexamples_preserved:2},
  current_minimum_key_manager_sources:keyManagers,current_product_read_uses_historical_projection:false,
  only_approved_focus_and_spec_delta_from_foundation:true,required_consumer_HTML_CSS_SCSS_changes:0,source_scope_only:true,actual_native_packed_or_floor_qualified:false};
}
export function requiresChipLifecycleScope(entry,proof){return CHIP_LIFECYCLE_SHAS.includes(entry?.sha)||proof?.chip_lifecycle_source_scope!==undefined||proof?.proof_kind===CHIP_LIFECYCLE_SOURCE_PROOF_KIND;}
export function chipLifecycleSourceBody(read,root,line){
 const retained=foundation(read,line),prior=readChipLifecycleAdmissionPrior(read,line),originals=readChipLifecycleOriginals(read).subjects,analysis=analyzeChipLifecycleOriginals(read),context=inspectChipLifecycleCurrentContract({root,read,line});
 return {schema_version:1,role:CHIP_LIFECYCLE_SCOPE_ROLE,line,status:'reviewed',scope_sha_ids:[...CHIP_LIFECYCLE_SHAS],source_scope_only:true,actual_native_packed_or_floor_qualified:false,g11_claim:'not-passed',prior:{path:priorPath,sha256:priorPins[line],source_parent:prior.source_parent},foundation_review:{path:foundationPath,sha256:foundationPins[line]},candidate_context:context,
  reviews:analysis.map((subject,i)=>{const review=retained.reviews[i];assert.deepEqual(review.original_analysis,subject);assert.equal(review.whole_original_hunk_reviews.length,subject.hunks);
   return {sha:subject.sha,status:'reviewed',final_disposition:review.proposed_disposition,review_depth:'individual-compatibility',affected_branches:[line],decision:review.candidate_review,
    whole_original_hunk_reviews:review.whole_original_hunk_reviews,original_analysis:subject,patch_paths:subject.paths,diff_sha256:subject.diff_sha256,diff:originals[i].diff,
    original_sources:retained.originals,prior_entry:{ledger_path:prior.ledger_path,ledger_commit:prior.source_parent,entry_sha256:hash(json(prior.entries[i]))},
    native_admission_required:CHIP_LIFECYCLE_NATIVE_SHAS.includes(subject.sha),actual_native_packed_or_floor_qualified:false};})};
}
export function chipLifecycleSourceProof(subject,context,decision,requirement,read){
 assert.ok(CHIP_LIFECYCLE_SHAS.includes(subject.sha));const native=CHIP_LIFECYCLE_NATIVE_SHAS.includes(subject.sha);assert.equal(Boolean(requirement),native);
 const proof={proof_kind:native?nativeKind:CHIP_LIFECYCLE_SOURCE_PROOF_KIND,diff_sha256:subject.diff_sha256,review_depth:'individual-compatibility',affected_branches:[context.line],decision,
  chip_lifecycle_source_scope:{kind:'seven-complete-chip-lifecycle-source-decisions',case_id:'source/chip-lifecycle/'+subject.sha,foundation_review_sha256:foundationPins[context.line],source_context_sha256:hash(JSON.stringify(context)),original_hunks:subject.hunks,source_scope_only:true,native_admission_required:native,actual_native_packed_or_floor_qualified:false}};
 if(native){assert.equal(subject.diff_sha256,requirement.patch);proof.historical_behavior={kind:requirement.kind,case_ids:requirement.cases.map(c=>c.case_id),source_members:requirement.members.map(path=>({path,sha256:hash(read(path))}))};}
 return proof;
}
export function chipLifecycleScopeEvidenceOk(body,entry,read,root,line,requirements){
 try{assert.ok(CHIP_LIFECYCLE_SHAS.includes(entry.sha));const expected=chipLifecycleSourceBody(read,root,line);
  if(expected.candidate_context.current_main_source&&entry.evidence_report===priorMain.path&&!CHIP_LIFECYCLE_NATIVE_SHAS.includes(entry.sha)){
   const bytes=read(priorMain.path);assert.equal(bytes.length,priorMain.bytes);assert.equal(hash(bytes),priorMain.sha256);
   const historical=JSON.parse(bytes);assert.deepEqual(body,historical);
   assert.deepEqual({...expected,candidate_context:historical.candidate_context},historical);
  }else assert.deepEqual(body,expected);
  const row=expected.reviews.find(r=>r.sha===entry.sha);
  assert.equal(entry.final_disposition,row.final_disposition);assert.equal(entry.reason,row.decision);assert.equal(entry.diff_sha256,row.diff_sha256);assert.deepEqual(entry.files,row.patch_paths);assert.equal(entry.review_depth,row.review_depth);assert.deepEqual(entry.affected_branches,[line]);assert.equal(entry.g11_claim,'not-passed');
  assert.deepEqual(entry.individual_proof,chipLifecycleSourceProof(row.original_analysis,body.candidate_context,row.decision,requirements(entry.sha),read));
  const bytes=read(entry.evidence_report);assert.equal(bytes.toString(),json(body));assert.deepEqual(entry.source_check,{proof_kind:CHIP_LIFECYCLE_SOURCE_PROOF_KIND,review_membership:entry.sha,evidence_report_sha256:hash(bytes)});return true;
 }catch{return false;}
}
/** Re-evaluate the retained real chips/default observations for every engine
 * and runtime. Neither a pass flag nor another packed harness is this evidence. */
export function chipLifecycleBrowserObservations(observation,line){
 const ids=[];for(const engine of ['chromium','firefox','webkit'])for(const runtime of ['zoneful','zoneless']){
  const id=`release/${line}/${engine}/${runtime}/chips/default`,row=observation?.cases?.find(c=>c.case_id===id);assert.ok(row&&row.result==='pass','missing native chip lifecycle '+id);
  const prefix='mat-chip-list; focus and blur ';assert.ok(typeof row.evidence==='string'&&row.evidence.startsWith(prefix),'missing raw chip lifecycle evidence '+id);
  const raw=JSON.parse(row.evidence.slice(prefix.length));assert.deepEqual(Object.keys(raw),['focus_lifecycle','blur']);assert.ok(chipFocusLifecycleNativeOkay(raw.focus_lifecycle),'failed native chip focus lifecycle '+id);assert.ok(legacyChipBlurNativeOkay(raw.blur),'failed native chip form blur '+id);ids.push(id);
 }
 assert.equal(new Set(ids).size,6);return ids;
}
export function validateChipLifecycleBrowserRun({root,request}){
 const browser=validateBrowserMatrixRun({root,request});if(!browser.ok)return browser;
 try{const ids=chipLifecycleBrowserObservations(browser.observation,request.binding.source_line);return {ok:true,detail:'Complete same-run browser matrix and all six raw chip focus/blur engine/runtime observations verified.',invocation_id:browser.invocation_id,output:browser.output,library:browser.library,required_cases:ids};}catch(error){return {ok:false,detail:error.message};}
}
