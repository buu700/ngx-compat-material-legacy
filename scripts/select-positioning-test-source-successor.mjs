/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {currentSelectModalTestSource} from './current-historical-spec-inventory.mjs';

const path = 'projects/ngx-material-legacy/legacy-select/select.spec.ts';
const sourcePath = 'scripts/select-positioning-test-source-successor.mjs';
const source = readFileSync(fileURLToPath(import.meta.url));
const commit = 'bb12252e5cecfabe00ad4a293a3730a5d1085717';
const parent = '7a01af781566f5febcca07a941a382fe8b85b20b';
const proof = {path:'compatibility/rc/main-select-positioning-fixture-source-v1.json',
 sha256:'1da6a09fc2175045cf25d8724563dc6d6fe073ad3a41443d61695974d0329336',bytes:1521};
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const check = (bytes, ref) => {
  assert.equal(hash(bytes), ref.sha256, ref.path);
  assert.equal(bytes.length, ref.bytes, ref.path);
};

export function mainSelectPositioningTestSource(root) {
  const env = {PATH:process.env.PATH,LC_ALL:'C',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',
    GIT_TERMINAL_PROMPT:'0',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null'};
  const git = (...args) => execFileSync('git', ['--no-replace-objects','-c','gc.auto=0',
    '-c','maintenance.auto=0',...args], {cwd:root,env,maxBuffer:2*1024*1024});
  const lineage = git('log','--format=%H','--full-history','HEAD','--',path).toString().trim().split('\n');
  if (!lineage.includes(commit)) return null;
  const physical = path => readEvidenceMember(root,path);
  const data = physical(proof.path);
  check(data,proof);
  const transition = JSON.parse(data);
  assert.equal(transition.schema_version,1);
  assert.equal(transition.role,'main-select-positioning-fixture-source-successor');
  assert.equal(transition.line,'main');
  assert.equal(transition.source_only,true);
  assert.equal(transition.release_or_audit_admission_granted,false);
  assert.equal(transition.g11_claim,'not-passed');
  assert.equal(transition.source_parent,parent);
  assert.equal(transition.source_commit,commit);
  assert.equal(transition.path,path);
  assert.equal(transition.before.path,path);
  assert.equal(transition.after.path,path);
  assert.equal(git('rev-list','--parents','-n','1',commit).toString().trim(),commit+' '+parent);
  assert.equal(git('diff','--name-only','--no-renames',parent,commit).toString().trim(),path);
  check(git('show',parent+':'+path),transition.before);
  check(git('show',commit+':'+path),transition.after);
  assert.equal(hash(git('diff','--full-index','--no-ext-diff','--no-textconv',parent,commit,'--',path)),
    transition.patch_sha256);
  const current = currentSelectModalTestSource({physical, git: args => git(...args)});
  check(current.before, transition.after);
  const refs = [{path:sourcePath,sha256:hash(source),bytes:source.length},proof,current.ref];
  const assertCurrent = () => { for (const ref of refs) check(physical(ref.path),ref); };
  assertCurrent();
  return {transition,refs:structuredClone(refs),assertCurrent};
}
