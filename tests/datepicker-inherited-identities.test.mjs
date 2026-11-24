/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,writeFileSync,cpSync,realpathSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DATEPICKER_SHAS,datepickerInheritedRequirements,checkOriginalPatch,checkMaterial2217,checkSourceProposals} from '../scripts/datepicker-inherited-identities.mjs';
const stage=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const peer=process.argv[2];if(!peer)throw Error('expected installed Material 22.1.7 path');
const readMember=(root,path)=>readFileSync(join(root,path));
for(const sha of DATEPICKER_SHAS){assert.equal(checkOriginalPatch(stage,sha,'main',readMember).sha,sha);assert.equal(datepickerInheritedRequirements(sha,'21.x'),null);assert.throws(()=>checkOriginalPatch(stage,sha,'main',()=>Buffer.from('forgery')),/changed/);}
for(const sha of ['0d36e863', '0000000000000000000000000000000000000000', '__proto__'])assert.equal(datepickerInheritedRequirements(sha,'main'),null);
assert.equal(checkSourceProposals(stage,readMember),true);
assert.throws(()=>checkSourceProposals(stage,()=>Buffer.from('{}')),/source proposal changed/);
assert.equal(checkMaterial2217(peer),true);
const tmp=mkdtempSync(join(tmpdir(),'datepicker-peer-test-'));try {cpSync(realpathSync(peer),tmp,{recursive:true});writeFileSync(join(tmp,'fesm2022/datepicker.mjs'),'tampered');assert.throws(()=>checkMaterial2217(tmp),/wrong Material peer member/);} finally {rmSync(tmp,{recursive:true,force:true});}
console.log('identity data checks pass; no runtime or coordinator qualification');
