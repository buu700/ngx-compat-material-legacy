/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {autocompleteLandscapeSourceJudgment,AUTOCOMPLETE_LANDSCAPE_SHA,AUTOCOMPLETE_LANDSCAPE_REVIEW} from '../scripts/autocomplete-landscape-source-judgment.mjs';
import {individualReviewScopeOk} from '../scripts/upstream-individual-evidence-scope.mjs';
import {candidateSourceEvidenceOk} from '../scripts/upstream-candidate-source-evidence.mjs';
import {historicalBehaviorRequirements,requiresHistoricalBehavior,validateHistoricalBehavior} from '../scripts/upstream-historical-behavior-evidence.mjs';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),read=p=>readFileSync(join(root,p));
const source=autocompleteLandscapeSourceJudgment({root,read}),body=JSON.parse(read(AUTOCOMPLETE_LANDSCAPE_REVIEW));
assert.deepEqual(source.body,body);source.assertExternal();
const ledger=JSON.parse(read('compatibility/f10/disposition-ledger/ledger.json'));
const entry=ledger.entries.find(row=>row.sha===AUTOCOMPLETE_LANDSCAPE_SHA);assert.ok(entry);
assert.equal(entry.final_disposition,'already-adapted');assert.equal(ledger.g11_claim,'not-passed');
let original=entry;
if(body.line==='main'){
 const archived=read('compatibility/rc/autocomplete-landscape-ledger-transition.json.gz');
 assert.equal(createHash('sha256').update(archived).digest('hex'),'823684fe3cb4a30ec4ef012c742df3dc140f010c1aa43f5407c4cd1c2266a6c8');
 original=JSON.parse(gunzipSync(archived)).entry.after_entry;
 assert.equal(original.sha,entry.sha);
 const specMetadata=read('compatibility/rc/autocomplete-selection-spec-ledger-successor.json');
 assert.equal(createHash('sha256').update(specMetadata).digest('hex'),'25e1e6731fa14c62a976dc9c04389f89d57b27b9d80742f44e97fdd18946adce');
 const {literal_updates:updates}=JSON.parse(specMetadata);
 const pointer=updates.find(row=>row.sha===entry.sha&&row.path.length===1&&row.path[0]==='evidence_report');
 assert.equal(original.evidence_report,pointer.before);
 original.evidence_report=pointer.after;
 const digest=updates.find(row=>row.sha===entry.sha&&row.path.join('/')==='source_check/evidence_report_sha256');
 assert.equal(original.source_check.evidence_report_sha256,digest.before);
 original.source_check.evidence_report_sha256=digest.after;
 assert.equal(entry.evidence_report,'compatibility/f10/disposition-ledger/evidence/main-current-historical-runtime-roster-v4.json');
 const roster=JSON.parse(read(entry.evidence_report));
 const current=roster.reviews.find(row=>row.sha===entry.sha);
 assert.equal(roster.historical_suite_cases,2348);
 assert.equal(roster.required_current_same_run_historical_execution,true);
 const currentProof=structuredClone(current.individual_proof);
 const liveMembers=new Map(source.bound.map(row=>[row.path,row]));
 const rebound=['scripts/check-upstream-audit-disposition.mjs','scripts/upstream-historical-behavior-evidence.mjs',
  'testing/legacy-runner/historical-inventory.json'];
 for(const path of rebound){
  const index=currentProof.historical_behavior.source_members.findIndex(row=>row.path===path);
  assert.ok(index>=0&&liveMembers.has(path));
  currentProof.historical_behavior.source_members[index]=liveMembers.get(path);
 }
 assert.deepEqual(entry.individual_proof,currentProof);
 const epoch=entry.individual_proof.historical_behavior.roster_epoch;
 const required=historicalBehaviorRequirements(entry.sha,{line:'main',epoch});
 assert.deepEqual(required.cases.map(row=>row.case_id),entry.individual_proof.historical_behavior.case_ids);
 assert.equal(current.fresh_runtime_admission_granted,false);
 assert.equal(validateHistoricalBehavior({root,entry,proof:entry.individual_proof,request:{line:'main',binding:{source_line:'main'}}}).ok,false);
}else assert.deepEqual(entry.individual_proof,source.proof);
assert.equal(original.evidence_report,AUTOCOMPLETE_LANDSCAPE_REVIEW);
assert.equal(individualReviewScopeOk({entry:original,proof:source.proof,body,review:body,requiresIndividual:true,
 claimsBehavior:true,specialized:requiresHistoricalBehavior(original,source.proof)}),true);
assert.equal(candidateSourceEvidenceOk(source.proof,read,()=>[]),true);
assert.equal(requiresHistoricalBehavior({sha:entry.sha},{}),true);
const withoutRun=validateHistoricalBehavior({root,entry:original,proof:source.proof,request:{}});
assert.equal(withoutRun.ok,false);assert.equal(withoutRun.detail,'missing coordinator run');
assert.throws(()=>autocompleteLandscapeSourceJudgment({root,read,line:body.line==='main'?'21.x':'main'}));
assert.equal(body.required_named_native_cases.length,5);assert.equal(source.proof.historical_behavior.source_members.length,22);
assert.equal(body.actual_native_browser_artifact_or_floor_executed,false);
console.log(JSON.stringify({line:body.line,current_individual_source_proof_valid:true,exact_named_native_cases:5,
  exact_native_source_members:22,missing_coordinator_run_rejected:true,wrong_source_line_rejected:true,
  source_metadata_does_not_grant_native_or_G11_admission:true,actual_browser_artifact_or_floor_executed:false}));
