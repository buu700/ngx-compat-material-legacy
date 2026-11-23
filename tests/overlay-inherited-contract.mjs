/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {contracts,faults} from '../testing/overlay-inherited/contracts-fixture.mjs';
import {overlayInheritedRequirements,overlayPinnedMembers,validateOverlayInherited} from '../scripts/upstream-overlay-inherited-evidence.mjs';
const ledger=JSON.parse(readFileSync('compatibility/f10/disposition-ledger/ledger.json')).entries;
const archived=[
 '01cc6f3265903cc6c3a58ea4ae5e03c917597e8f','09df51d8ebb86a3ee76614b6775dd62136660567',
 '0ca0c3112c762f449673f5cc1f3f4d7e8e3c20af','1a92e22eff7728d92b6af8834701f78acbb4d2cc',
 '332f78607b409c7158e7153ef0ed044a09922a99',
];
const raw=JSON.parse(readFileSync(new URL('../testing/overlay-inherited/observation-sample.json',import.meta.url),'utf8'));
assert.deepEqual(Object.keys(raw.results).sort(),['none',...archived.map(sha=>faults[sha])].sort());
for(const sha of archived){
 assert.equal(contracts[sha](raw.results.none.result),true);
 assert.equal(contracts[sha](raw.results[faults[sha]].result),false);
}
for(const sha of [...archived,'b3e4d576b9f0060bb1110766d74c982e4620b2a6','52720a368855b1fd2baaab8263341060a77a7173']){
 assert.equal(overlayInheritedRequirements(sha,'main').sha,sha);assert.equal(overlayInheritedRequirements(sha,'21.x'),null);
 assert.equal(validateOverlayInherited({root:process.cwd(),entry:{sha},proof:{},line:'main'}).ok,false);
 const entry=ledger.find(e=>e.sha===sha);
 const proof=entry.individual_proof;
 const missing=validateOverlayInherited({root:process.cwd(),entry,proof,line:'main',request:null});assert.equal(missing.ok,false);assert.match(missing.detail,/packed run not accepted/);
 assert.equal(validateOverlayInherited({root:process.cwd(),entry:{sha},proof:{...proof,diff_sha256:'0'.repeat(64)},line:'main'}).ok,false);
}
// The pinned producer and owned-caller bytes are tested before any run or
// observation is accepted. This isolated fixture never executes a browser.
const scoped=overlayPinnedMembers().map(({path})=>path);
mkdirSync('artifacts',{recursive:true});const fakeRoot=mkdtempSync(join(process.cwd(),'artifacts/overlay-source-fixture-'));
try {
 for(const path of scoped){const target=join(fakeRoot,path);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,readFileSync(path));}
 const sha='01cc6f3265903cc6c3a58ea4ae5e03c917597e8f',scope=overlayInheritedRequirements(sha,'main'),proof={proof_kind:scope.kind,diff_sha256:scope.patch,affected_branches:['main'],reachable_behavior:{kind:'executed-delegation',id:'overlay-inherited-native/'+sha}};
 const entry=ledger.find(e=>e.sha===sha);const review=JSON.parse(readFileSync(entry.evidence_report));const archive=review.prior_disposition_source.prior_source_review.archive_path;
 const patch='compatibility/rc/overlay-inherited-original-patches/'+sha+'.patch';
 for(const path of [entry.evidence_report,archive,patch]){const target=join(fakeRoot,path);mkdirSync(dirname(target),{recursive:true});writeFileSync(target,readFileSync(path));}
 const check=(subject=entry)=>validateOverlayInherited({root:fakeRoot,entry:subject,proof,line:'main',request:null});
 assert.match(check({...entry,prior_disposition_record:{...entry.prior_disposition_record,sha:'forged'}}).detail,/prior disposition record changed/);
 const archivePath=join(fakeRoot,archive),saved=readFileSync(archivePath);writeFileSync(archivePath,Buffer.concat([saved,Buffer.from('x')]));assert.match(check().detail,/prior review archive changed/);writeFileSync(archivePath,saved);
 for(const [path,expected] of [[patch,/current complete patch changed/],[entry.evidence_report,/current individual review changed/]]){const target=join(fakeRoot,path),original=readFileSync(target);writeFileSync(target,Buffer.concat([original,Buffer.from('x')]));assert.match(check().detail,expected);writeFileSync(target,original);}
 for(const path of scoped){const target=join(fakeRoot,path),original=readFileSync(target);writeFileSync(target,Buffer.concat([original,Buffer.from('\nchanged')]));assert.match(check().detail,/overlay source identity changed/);writeFileSync(target,original);}
} finally {rmSync(fakeRoot,{recursive:true,force:true});}
console.log('Five archived Overlay contracts and the current inherited source controls passed.');
