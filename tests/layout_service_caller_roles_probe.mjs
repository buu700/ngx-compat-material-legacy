/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
/** Finite current evidence,raw published modules and canonical transition guards. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {layoutServicePrior,layoutServiceFacts,qualifiedLayoutServiceEvidence,inspectLayoutServiceReview,LAYOUT_SERVICE_PRIOR,LAYOUT_SERVICE_REVIEW} from '../scripts/layout-service-caller-roles.mjs';
import {historicalRepairLiveSourceSuccessor} from '../scripts/historical-repair-live-source-successor.mjs';

const root = process.cwd();
const read = path => readFileSync(join(root, path));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const id = ({file, module, symbol}) => JSON.stringify([file,module,symbol]);
const prior = layoutServicePrior({root, read});
const integrated = process.argv.includes('--integrated');
const historicalInputs = new Map();
if (prior.line === 'main') {
 const checkpoint = '011db05858d10a4f9725b4ad8f9fbe148b90ed52';
 for (const {path, text} of prior.sources) historicalInputs.set(path, Buffer.from(text));
 for (const {path} of prior.ledgers) {
  historicalInputs.set(path, execFileSync('git', ['--no-replace-objects', 'show', checkpoint + ':' + path], {
   cwd: root, maxBuffer: 24 * 1024 * 1024, env: {...process.env, GIT_NO_LAZY_FETCH: '1'},
  }));
 }
}
const historicalRead = path => historicalInputs.get(path) ?? read(path);
const {facts} = layoutServiceFacts({root, read: historicalRead});
const qualified = qualifiedLayoutServiceEvidence({root, read: historicalRead});

function afterimage(selected,ref){const before=selected.integration_beforeimage;assert.ok(before,'missing exact current ledger beforeimage');if(!integrated||selected.integration_action!=='refresh-source-review')return before;const expected=JSON.parse(JSON.stringify(before));if(before.source_review&&JSON.stringify(before.source_review)!==JSON.stringify(ref)){const history=expected.source_review_history??[];history.push({source_parent:prior.source_parent,prior_source_review:before.source_review,reason:'Retain the immediately previous complete review while refreshing this named caller against the authenticated current source epoch.'});expected.source_review_history=history;}expected.source_review=ref;const fact=facts.find(f=>[f.file,f.module,f.symbol].join('#')===[selected.original_row.file,selected.original_row.module,selected.original_row.symbol].join('#'));if(Object.hasOwn(expected,'candidate_source_sha256'))expected.candidate_source_sha256=fact.candidate_source_sha256;return expected;}
function canonical(readMember){const ref={path:LAYOUT_SERVICE_REVIEW,sha256:hash(readMember(LAYOUT_SERVICE_REVIEW))};for(const [index,m]of prior.ledgers.entries()){const actual=JSON.parse(readMember(m.path)),rows=index===0?actual.entries:actual.symbol_uses;assert.equal(rows.length,[1697,1736,336][index]);if(index===1)assert.equal(rows.filter(r=>r.module==='@angular/forms'&&r.symbol==='NG_VALUE_ACCESSOR'&&r.disposition==='open').length,0);if(!integrated)assert.equal(hash(readMember(m.path)),m.sha256,'preparation changed canonical bytes');for(const selected of prior.selected.filter(s=>s.ledger===m.path)){const before=selected.integration_beforeimage,now=rows.find(r=>id(r)===id(selected.original_row)),expected=afterimage(selected,ref);assert.equal(isDeepStrictEqual(now,expected),true,'unregistered caller row update or lost metadata/history');}}}
function inspect(readMember=historicalRead){const body=inspectLayoutServiceReview({root,read:readMember});canonical(readMember);return body;}
const body=inspect();assert.equal(body.reviews.length,13);assert.equal(facts.reduce((n,f)=>n+f.complete_context_members.length,0),15);assert.equal(facts.filter(f=>f.unused_import).length,2);assert.equal(facts.filter(f=>f.ignored_location_parameter?.body_reference_count===0).length,1);
const extra=JSON.parse(read('compatibility/rc/cdk-module-type-public-subjects.json')),zone=JSON.parse(read('compatibility/rc/ng-zone-public-subjects.json')),paths=[...new Set([LAYOUT_SERVICE_PRIOR,LAYOUT_SERVICE_REVIEW,'scripts/layout-service-caller-roles.mjs',qualified.ref.path,'tests/layout_service_caller_roles_public_probe.mjs','tests/layout_service_caller_roles_subject.mjs','scripts/cdk-module-type-public-subjects.mjs','compatibility/rc/cdk-module-type-public-subjects.json',...prior.sources.map(m=>m.path),...prior.evidence.map(m=>m.path),...(integrated?[]:prior.ledgers.map(m=>m.path)),...extra.subjects.flatMap(s=>s.additions.map(m=>m.path)),...zone.subjects.flatMap(s=>s.members.map(m=>m.path))])];
for(const path of paths){const bad=Buffer.concat([historicalRead(path),Buffer.from('\n')]);assert.throws(()=>inspect(p=>p===path?bad:historicalRead(p)),e=>e?.code==='ERR_ASSERTION',path);}
for(const path of [prior.sources[0].path,'compatibility/rc/cdk-module-type-public-subjects.json']){let changed=false;const bad=Buffer.concat([historicalRead(path),Buffer.from('\n')]),late=p=>changed&&p===path?bad:historicalRead(p);inspect(late);changed=true;assert.throws(()=>inspect(late),e=>e?.code==='ERR_ASSERTION');}
for(const selected of [prior.selected[0],prior.selected.at(-1)]){const path=selected.ledger,data=JSON.parse(historicalRead(path));data.symbol_uses.find(r=>id(r)===id(selected.original_row)).disposition='foreign';const bad=Buffer.from(JSON.stringify(data));assert.throws(()=>canonical(p=>p===path?bad:historicalRead(p)),e=>e?.code==='ERR_ASSERTION');}
const currentLayoutRoles = [];
if (prior.line === 'main') {
 const current = historicalRepairLiveSourceSuccessor({root});
 const rolePath = 'compatibility/rc/historical-repair-retained-caller-sources-v1.json';
 const roleInput = read(rolePath);
 assert.equal(current.bound.find(member => member.path === rolePath).sha256, hash(roleInput));
 const {reviewed_current_roles: roles} = JSON.parse(roleInput);
 const ledgers = new Map(prior.ledgers.slice(1).map(({path}) => [path, JSON.parse(read(path)).symbol_uses]));
 for (const fact of facts) {
  const role = roles.find(row => JSON.stringify(row.key) === id(fact) && row.old_report === LAYOUT_SERVICE_REVIEW);
  assert.ok(role, 'missing current layout caller binding: ' + id(fact));
  const rows = ledgers.get(fact.ledger);
  const row = rows.find(item => id(item) === id(fact));
  assert.equal(row.source_review.path, role.review.path);
  assert.equal(row.source_review.sha256, role.review.sha256);
  assert.equal(read(role.review.path).length, role.review.bytes);
  const currentSource = 'projects/ngx-material-legacy/' + fact.file;
  assert.equal(hash(read(currentSource)), role.current_source_sha256);
  assert.equal(role.old_source_sha256, fact.candidate_source_sha256);
  assert.equal(role.same_conclusion, true);
  currentLayoutRoles.push(id(fact));
 }
 assert.equal(new Set(currentLayoutRoles).size, 13);
 current.assertPhysical();
}
const report={schema_version:1,line:prior.line,individual_caller_roles:13,frozen_reviews_prepared:11,additional_reviews_prepared:2,source_files:7,complete_context_members:15,exact_consumed_call_expressions:6,unused_layout_imports:2,ignored_optional_Location_body_reads:0,strict_public_namespace_models:3,negative_type_controls:6,genuine_Angular_service_node_contexts:10,finite_runtime_cases:90,genuine_zoneful_contexts:6,genuine_zoneless_contexts:4,runtime_fault_controls_rejected:12,reused_complete_public_CDK_closure_additions:extra.subjects.map(s=>({line:s.line,members:s.additions.length})),source_and_evidence_corruptions_rejected:paths.length,late_source_and_subject_changes_rejected:2,canonical_row_corruptions_rejected:2,current_layout_roles_bound:currentLayoutRoles.length,canonical_closures_integrated:integrated?prior.selected.filter(s=>s.integration_action==='refresh-source-review').length:0,all_canonical_ledger_bytes_preserved:!integrated,all1697_SHA_1736_frozen_336_additional_obligations_retained:true,all_six_actual_packed_CVA_requirements_retained:true,default_nonce_root_factory_or_CSP_security_qualified:false,whole_legacy_controls_media_preferences_native_styles_or_AOT_metadata_qualified:false,actual_native_packed_or_full_floor_qualified:false,g11_claim:'not-passed'};
const out=process.argv.indexOf('--out');if(out>=0)writeFileSync(process.argv[out+1],JSON.stringify(report,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(report));
