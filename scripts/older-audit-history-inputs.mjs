/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
/** Fixed source-model cohort; these inputs never qualify current runtime. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
export const OLDER_AUDIT_HISTORY_INPUTS='compatibility/rc/older-audit-history-inputs.json';
export const OLDER_AUDIT_MODULES=Object.freeze([
  'audit_test_context','chip_audit_source_requalification','chip_batch_history','chip_edit_admission',
  'chip_history_union','chip_input_api_admission','chip_list_contract_admission','chip_modernization_admission',
  'chip_source_batch_requalification','content_observer_admission','content_observer_native',
  'inherited_execution_admission','inherited_helper_execution','media_matcher_admission','modern_chip_admission',
  'modern_chip_scope','native_date_source_context','original_patch_storage','recorded_execution_admission',
  'recorded_execution_source_context',
].map(name=>'tests.test_'+name));
const pins={main:'0a1262ad0a7f133f410445561e591b56eed9b7a8c4ea4704aca575a4d67da452',
  '21.x':'be785fb8c6fec9591a59e4fb6bee5f9a0032c560714dfa057e9adf70ff3a6647'};
const hash=b=>createHash('sha256').update(b).digest('hex');
const maintainedAuditWrapper={
  path:'tests/test_audit_test_context.py',
  previousCommit:'efb56e24085769332c5fc31eabfeac9b55c25741',
  sha256:'25aa45bbea88a648bdc812fc606ff891b8afd92b3fe3bff20f1469fc8be258f3',
};
const mainReplayFrames=[
  {
    frame:{commit:'018c5c3edda56b16989027af345a49ec4f430f21',tree:'c2f207c45e1ed82ec2866da63bc938553486b5a4',
      tree_listing_sha256:'7f741865b726d4f8b3c0b4f7d20c4f3edc3920c0c1eeaab0efb1b61a513b66a3',members:9131},
    modules:['tests.test_native_date_source_context','tests.test_recorded_execution_source_context'],
  },
  {
    frame:{commit:'651e91dd8fed1c2c76a871fe2ccf28b7d1bf15e5',tree:'57d14186889b89d0c7d5d2ec17c7f3706b91284c',
      tree_listing_sha256:'312b567c8f2717b3b8fce209cf2bfe32365b36cb4db7ff1fa6b6dedcb1272a97',members:8942},
    modules:['tests.test_recorded_execution_admission'],
  },
];
const mainLongProbes=Object.freeze([
  'tests/chip_edit_admission_probe.mjs',
  'tests/chip_input_api_admission_probe.mjs',
  'tests/chip_modernization_admission_probe.mjs',
  'tests/chip_source_batch_requalification_probe.mjs',
  'tests/modern_chip_admission_probe.mjs',
]);
export function olderAuditHistoryInputs({root=process.cwd(),read=p=>readFileSync(join(root,p))}={}) {
  const bytes=read(OLDER_AUDIT_HISTORY_INPUTS),data=JSON.parse(bytes);
  assert.equal(hash(bytes),pins[data.line],'changed older audit history registry');assert.equal(data.schema_version,1);
  assert.equal(data.id,'older-audit-models');assert.equal(data.module_count,20);assert.equal(data.case_count,50);
  assert.equal(data.timeout_ms,600000);assert.equal(data.actual_current_source_native_packed_or_floor_qualified,false);
  assert.equal(data.g11_claim,'not-passed');assert.deepEqual(data.entries.map(e=>e.module),OLDER_AUDIT_MODULES);
  assert.deepEqual(data.case_ids,data.entries.flatMap(e=>e.case_ids));assert.equal(new Set(data.case_ids).size,50);
  const stored=read(data.prior.path);assert.equal(hash(stored),data.prior.sha256,'changed older source preimages');
  const raw=gunzipSync(stored);assert.equal(hash(raw),data.prior.raw_sha256);const prior=JSON.parse(raw);
  assert.equal(prior.line,data.line);assert.equal(prior.source_parent,data.source_parent);assert.equal(prior.preimages.length,20);
  const environment={...process.env,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1'};
  for(const name of ['GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_COMMON_DIR','GIT_OBJECT_DIRECTORY','GIT_ALTERNATE_OBJECT_DIRECTORIES'])delete environment[name];
  for(const entry of data.entries) {
    assert.equal(entry.program,entry.module.replaceAll('.','/')+'.py');assert.ok(entry.case_ids.length>=2&&entry.case_ids.length<=5);
    assert.ok(entry.case_ids.every(id=>id.startsWith(entry.module+'.')&&/\.test_[A-Za-z0-9_]+$/.test(id)));
    const before=prior.preimages.find(m=>m.path===entry.program);assert.ok(before);assert.equal(hash(before.text),before.sha256);
    assert.equal(before.original_sha256,entry.program_sha256);assert.match(entry.wrapper_sha256,/^[a-f0-9]{64}$/);
    const wrapper=hash(read(entry.program));
    if(data.line==='main'&&entry.program===maintainedAuditWrapper.path&&wrapper===maintainedAuditWrapper.sha256){
      const before=execFileSync('git',['--no-replace-objects','show',
        maintainedAuditWrapper.previousCommit+':'+entry.program],{cwd:root,env:environment,maxBuffer:1024*1024});
      assert.equal(hash(before),entry.wrapper_sha256,'unknown prior older-model wrapper '+entry.program);
    }else{
      assert.equal(wrapper,entry.wrapper_sha256,'unknown older-model wrapper '+entry.program);
    }
    const original=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',
      'show',data.frame.commit+':'+entry.program],{cwd:root,env:environment,maxBuffer:1024*1024});
    assert.equal(hash(original),entry.program_sha256,'changed original source model');
  }
  return {data,prior,sha256:hash(bytes)};
}
export function selectOlderAuditModules(data,requested=[]) {
  assert.ok(Array.isArray(requested));assert.equal(new Set(requested).size,requested.length,'duplicate historical module selector');
  assert.ok(requested.every(name=>OLDER_AUDIT_MODULES.includes(name)),'unregistered historical module selector');
  const selected=requested.length?data.entries.filter(e=>requested.includes(e.module)):data.entries;
  assert.ok(selected.length,'empty historical module selection');
  const complete=selected.length===20;
  // The complete main cohort exceeded the original ten-minute limit during
  // release verification. Keep all selected original methods under one bound.
  const timeout=complete&&data.line==='main'?45*60_000:data.timeout_ms;
  const select=(entries,frame)=>({modules:entries.map(e=>e.module),
    entry:{id:data.id,frame:{...frame},case_ids:entries.flatMap(e=>e.case_ids),timeout_ms:timeout,
      programs:entries.map(e=>({path:e.program,sha256:e.program_sha256}))}});
  const whole=select(selected,data.frame);
  if(data.line!=='main')return {...whole,complete};
  // The context probes authenticate the pre-qualification worksheet, and the
  // recorded-execution probes authenticate their original implementation graph.
  const contextual=new Set(mainReplayFrames.flatMap(group=>group.modules));
  const base=selected.filter(e=>!contextual.has(e.module));
  const groups=[];
  if(base.length)groups.push({...select(base,data.frame),longProbes:mainLongProbes});
  for(const {frame,modules} of mainReplayFrames){
    const entries=selected.filter(e=>modules.includes(e.module));
    if(entries.length)groups.push(select(entries,frame));
  }
  const groupedCases=groups.flatMap(group=>group.entry.case_ids).sort();
  assert.deepEqual(groupedCases,[...whole.entry.case_ids].sort());
  return {...whole,complete,groups};
}
