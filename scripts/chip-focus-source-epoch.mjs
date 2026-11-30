/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
/** Exact reviewed focus delta for live source ownership guards; no projection. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {isDeepStrictEqual} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {CHIP_FOCUS_SOURCE,readChipFocusRepairPrior,inspectChipFocusRepair} from './chip-focus-contract.mjs';
import {readCurrentChipFocusInputs} from './tab-adapter-product-inventory-context.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');

function qualifyMainChipOwnerChanges(root, read, changed) {
 const packet = {path: 'compatibility/rc/main-retained-chip-focus-source-v1.json',
  sha256: '1d4b2127ba9d3e7de71c890abec899738eb7af6bf52f84b4d3f1c5a2d77f85b5', bytes: 4918};
 const physical = path => readEvidenceMember(root, path);
 const raw = physical(packet.path);
 assert.equal(hash(raw), packet.sha256);
 assert.equal(raw.length, packet.bytes);
 assert.ok(raw.equals(read(packet.path)));
 const rules = JSON.parse(raw);
 assert.equal(rules.schema_version, 1);
 assert.equal(rules.role, 'main-retained-chip-focus-and-module-source');
 assert.equal(rules.line, 'main');
 assert.equal(rules.source_scope_only, true);
 assert.equal(rules.actual_native_packed_or_floor_qualified, false);
 assert.equal(rules.g11_claim, 'not-passed');
 const paths = [CHIP_FOCUS_SOURCE, CHIP_FOCUS_SOURCE.replace(/chip\.ts$/, 'chips-module.ts'),
  CHIP_FOCUS_SOURCE.replace(/chip\.ts$/, 'public-api.ts')];
 assert.deepEqual(rules.groups.map(group => group.path), paths);
 assert.deepEqual(changed.map(ref => ref.path).sort(), [...paths].sort(), 'unreviewed chip ownership population');
 const env = {PATH: process.env.PATH, LC_ALL: 'C', GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1',
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_TERMINAL_PROMPT: '0'};
 const git = (...args) => execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0',
  '-c', 'maintenance.auto=0', ...args], {cwd: root, env, maxBuffer: 2 * 1024 * 1024});
 const exact = (bytes, ref) => {
  assert.equal(hash(bytes), ref.sha256, ref.path);
  assert.equal(bytes.length, ref.bytes);
 };
 const currentOwners = rules.groups.map(({path, base, steps}) => {
  assert.equal(steps.length, 2);
  assert.equal(git('log', '--reverse', '--format=%H', base + '..HEAD', '--', path).toString().trim(),
   steps.map(step => step.commit).join('\n'));
  let previous = git('show', base + ':' + path);
  const selected = changed.find(ref => ref.path === path);
  assert.equal(hash(previous), selected.prior_sha256);
  for (const {parent, commit, before, after, patch_sha256} of steps) {
   assert.equal(before.path, path);
   assert.equal(after.path, path);
   assert.equal(git('rev-list', '--parents', '-n', '1', commit).toString().trim(), commit + ' ' + parent);
   const beforeBytes = git('show', parent + ':' + path);
   exact(beforeBytes, before);
   assert.ok(beforeBytes.equals(previous));
   previous = git('show', commit + ':' + path);
   exact(previous, after);
   assert.equal(hash(git('diff', '--full-index', '--no-ext-diff', '--no-textconv',
    parent, commit, '--', path)), patch_sha256);
  }
  assert.equal(hash(previous), selected.sha256);
  assert.ok(previous.equals(physical(path)) && previous.equals(read(path)), 'nonphysical chip owner ' + path);
  return steps.at(-1).after;
 });
 assert.ok(raw.equals(physical(packet.path)));
 for (const ref of currentOwners) exact(physical(ref.path), ref);
 return {kind: 'main-reviewed-chip-focus-motion-and-common-module', inputs: packet, current_owners: currentOwners,
  all_product_members_read_raw: true, source_scope_only: true, actual_native_packed_or_floor_qualified: false};
}

export function qualifyChipFocusSourceEpoch(members,read,{root=process.cwd()}={}){
 const actual=members.map(({path,sha256})=>({path,sha256:hash(read(path)),prior_sha256:sha256})),changed=actual.filter(m=>m.sha256!==m.prior_sha256);
 if(changed.length===0)return {members:actual.map(({prior_sha256,...m})=>m)};
 if(changed.length===3 && JSON.parse(read('projects/ngx-material-legacy/package.json')).version.startsWith('22.')){
  const approved = qualifyMainChipOwnerChanges(root, read, changed);
  for (const member of actual) assert.equal(hash(readEvidenceMember(root, member.path)), member.sha256, member.path);
  return {members:actual.map(({prior_sha256,...m})=>m),approved_focus_source_epoch:approved};
 }
 // The only production ownership change admitted here is the complete focus
 // method already reviewed independently. Input/spec/resource changes are not
 // an alternate way around these guards.
 assert.equal(changed.length,1,'unreviewed chip ownership delta');assert.equal(changed[0].path,CHIP_FOCUS_SOURCE);
 const currentInputs=readCurrentChipFocusInputs({root,read}),data=currentInputs.data;
 assert.equal(hash(read(data.current_raw_contract_source.path)),data.current_raw_contract_source.sha256,'changed raw focus inspector');
 const prior=readChipFocusRepairPrior({root,readMember:read}),old=prior.sources.find(m=>m.path===CHIP_FOCUS_SOURCE),current=data.current_members.find(m=>m.path===CHIP_FOCUS_SOURCE);
 assert.equal(changed[0].prior_sha256,old.sha256,'different historical focus subject');assert.equal(changed[0].sha256,current.sha256,'unreviewed current focus subject');
 for(const m of data.current_members.filter(m=>m.path!=='scripts/upstream-historical-behavior-evidence.mjs'))assert.equal(hash(read(m.path)),m.sha256,'unreviewed current focus/spec/matrix member '+m.path);
 const raw=inspectChipFocusRepair({root,readMember:read});assert.equal(raw.line,data.line);
 return {members:actual.map(({prior_sha256,...m})=>m),approved_focus_source_epoch:{kind:'reviewed-owned-focus-method-repair',inputs:currentInputs.ref,prior_owner:{path:old.path,sha256:old.sha256},current_owner:current,current_raw_focus_contract:raw,all_product_members_read_raw:true,source_scope_only:true,actual_native_packed_or_floor_qualified:false}};
}

/** Preserve the reviewed original report and verify the regenerated current scope. */
export function verifyRetainedChipSourceBody(body, current, entry, read) {
 if (isDeepStrictEqual(body, current)) return;
 assert.equal(current.line, 'main');
 assert.equal(body.line, current.line);
 const raw = read('compatibility/rc/main-retained-chip-exclusion-reports-v1.json');
 assert.equal(hash(raw), '91f469698225cae24d120af6be71aa47cd5e12c13511de0ccadb4b6ef1d68775');
 const rules = JSON.parse(raw);
 assert.equal(rules.schema_version, 1);
 assert.equal(rules.role, 'main-retained-chip-edit-input-modernization-source-contexts');
 assert.equal(rules.line, current.line);
 assert.equal(rules.source_scope_only, true);
 assert.equal(rules.report_or_decision_bytes_changed, false);
 assert.equal(rules.actual_native_packed_or_floor_qualified, false);
 assert.equal(rules.g11_claim, 'not-passed');
 const historical = rules.reports.find(row => row.path === entry.evidence_report);
 assert.ok(historical);
 let report = historical;
 const contextHash = hash(JSON.stringify(current.candidate_context));
 let lastRef = {path:'compatibility/rc/main-retained-chip-exclusion-reports-v1.json',sha256:hash(raw)};
 let version = rules.schema_version;
 for (const [path,sha256] of [
  ['compatibility/rc/main-retained-chip-exclusion-reports-v2.json','01677acc8d27fd20402ed2eb7087fb9150b532461e8cb321a7691def45a1f0e6'],
  ['compatibility/rc/main-retained-chip-exclusion-reports-v3.json','373b1a5fb700f720c505c2bbc9ff0aa05edda251105b232b577656f053d95bf8'],
  ['compatibility/rc/main-retained-chip-exclusion-reports-v4.json','9d4c6eba38e9785a80d441e0da8c47b97623943c11961cb90c28017fd9f510a9'],
  ['compatibility/rc/main-retained-chip-exclusion-reports-v5.json','195c02d8660670aede3377ed00247971ad7c7236b9fc11a6482d771d89f6935d'],
  ['compatibility/rc/main-retained-chip-exclusion-reports-v6.json','38e331785af865932a961714ec6c06b4c74df36f69b13d3657d0836761ee3e2b'],
 ]) {
  if (contextHash === report.current_context_sha256) break;
  const bytes = read(path);
  assert.equal(hash(bytes),sha256);
  const next = JSON.parse(bytes);
  assert.equal(next.schema_version,version+1);
  for (const key of ['role','line','source_scope_only','report_or_decision_bytes_changed',
   'actual_native_packed_or_floor_qualified','g11_claim']) assert.deepEqual(next[key],rules[key]);
  assert.deepEqual(next.previous,lastRef);
  const updated = next.reports.find(row => row.path === historical.path);
  assert.ok(updated);
  assert.equal(updated.previous_reviewed_context_sha256,report.current_context_sha256);
  for (const key of ['path','sha256','prior_context_sha256','shas']) assert.deepEqual(updated[key],historical[key]);
  report = updated;
  version = next.schema_version;
  lastRef = {path,sha256};
 }
 assert.deepEqual(report.shas, current.scope_sha_ids);
 assert.equal(hash(read(report.path)), report.sha256);
 assert.equal(hash(JSON.stringify(body.candidate_context)), report.prior_context_sha256);
 assert.equal(contextHash, report.current_context_sha256);
 assert.deepEqual({...body, candidate_context: current.candidate_context}, current);
}
