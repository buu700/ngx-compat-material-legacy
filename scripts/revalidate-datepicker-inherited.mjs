/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import {createHash} from 'node:crypto';
import {readFileSync,realpathSync} from 'node:fs';
import {join,sep} from 'node:path';
import {isDeepStrictEqual as eq} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {verifyArchive} from './overlay-inherited-archive.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {captureSass} from './datepicker-inherited-sass-toolchain.mjs';
import {fixturePins} from './datepicker-inherited-fixture-pins.mjs';
import {verifyDatepickerPeers} from './datepicker-inherited-peers.mjs';
import {verifyDatepickerLiveBody} from './datepicker-inherited-live-evidence.mjs';
import {DATEPICKER_RANGE_FILTER_SUBJECT,datepickerRangeEndReleaseException} from './datepicker-range-end-release-exception.mjs';
import {recordedRunMember} from './browser-evidence-paths.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex'),need=(v,m)=>{if(!v)throw Error(m)};
export function revalidateDatepicker({root,runDir,record,binding,runId,invocation,library}){
 const prefix=`evidence/upstream-audit-disposition/${invocation}/`;need(typeof record?.path==='string'&&record.path.startsWith(prefix)&&/^datepicker-live-[a-f0-9]{64}\.json$/.test(record.path.slice(prefix.length)),'invalid live output path');
 const bytes=readEvidenceMember(runDir,record.path);need(bytes.length===record.bytes&&hash(bytes)===record.sha256,'live bytes changed');const body=JSON.parse(bytes);
 need(record.path===prefix+`datepicker-live-${body.nonce}.json`,'nonce/path mismatch');
 const selected=selectInheritedNativeProfile(root);selected.check();const profile={id:selected.id,browser_product:selected.browser_product,recordHash:selected.id==='linux-x64-nix-node24.22.3-chromium151'?'9bea706e15623e1af2f539a73140618286e5e83ab119ec6543cdf122b26d52ad':
  selected.arch==='arm64'?'ad74c81bd537a16a7324cd440ad3b36e9788030d21a0ad1bc1ab36772f26e503':'2e7c5d5b11cf001f06dcb8db6714d50e0bef440d63580a8ffa090760461f33f0'};
 const cases=verifyDatepickerLiveBody(body,{binding,runId,invocation,library,profile});const run=JSON.parse(readEvidenceMember(runDir,'run.json'));const libs=run.artifacts?.filter(x=>x.id==='library');need(libs?.length===1&&libs[0].sha256===library.sha256&&libs[0].bytes===library.bytes,'wrong library manifest');const archive=join(runDir,libs[0].path);const archiveBytes=readEvidenceMember(runDir,libs[0].path);need(archiveBytes.length===library.bytes&&hash(archiveBytes)===library.sha256,'wrong library bytes');
 const sassPath=selected.arch==='x64'?'compatibility/rc/datepicker-inherited-sass-toolchain-main-x64.json':'compatibility/rc/datepicker-inherited-sass-toolchain-main.json';
 const sassHash=selected.arch==='x64'?'567c03c7d901ecb6678337084a72519a577ecd8aafa4848ad3cfff3c88d1fc6e':'2202de22ddf427335e526d2bc17d8f058670f4450faf2b2f565e2160de8750dd';
 const checkTools=()=>{const recordPath=selected.id==='linux-x64-nix-node24.22.3-chromium151'?'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json':
  selected.arch==='arm64'?'compatibility/rc/overlay-inherited-toolchain-main.json':'compatibility/rc/overlay-inherited-toolchain-main-x64-provisional.json';const tool=readEvidenceMember(root,recordPath),sass=readEvidenceMember(root,sassPath);need(hash(tool)===profile.recordHash&&eq(captureToolchain(root),JSON.parse(tool).identity),'compiler toolchain changed');need(hash(sass)===sassHash&&eq(captureSass(root),JSON.parse(sass)),'Sass toolchain changed');for(const [name,digest] of Object.entries(fixturePins))need(hash(readEvidenceMember(root,'tests/datepicker-inherited/'+name))===digest,'fixture bytes changed');selected.check();};
 checkTools();
 const peers=verifyDatepickerPeers(root);
 const stageInputs=new Map();
 let recordedDirectory;
 let stage;
 for(const mode of ['zoneless','zoneful']){
  const rows=body.results[mode].bundle_inputs;
  const ownedInputs=new Set();
  let modeDir;
  for(const input of rows){
   need(input&&typeof input.path==='string'&&/^[a-f0-9]{64}$/.test(input.sha256),'bad input identity');
   const owner=Object.entries(peers).find(([,peer])=>input.path.startsWith(peer.path+sep));
   if(owner){
    need(input.owner===owner[0],'wrong peer owner');
    need(realpathSync(input.path)===input.path&&hash(readFileSync(input.path))===input.sha256,'changed bundle input');
    continue;
   }
   const member=recordedRunMember(input.path,prefix);
   need(input.owner===null&&member,'input outside owned stage');
   const relativePath=member.relativePath.slice(prefix.length);
   const modeMarker='/fixture/'+mode+'/';
   const modeIndex=relativePath.indexOf(modeMarker);
   need(modeIndex>0,'wrong fixture stage');
   const currentStage=prefix+relativePath.slice(0,modeIndex);
   need(!recordedDirectory||recordedDirectory===member.directory,'different recorded fixture runs');
   need(!stage||stage===currentStage,'different fixture stages');
   recordedDirectory=member.directory;
   stage=currentStage;
   modeDir=stage+'/fixture/'+mode;
   const path=relativePath.slice(modeIndex+modeMarker.length);
   need(path==='out/main.js'||path.startsWith('package/'),'unexpected fixture input');
   need(!stageInputs.has(member.relativePath),'duplicate fixture input');
   need(hash(readEvidenceMember(runDir,member.relativePath))===input.sha256,'changed bundle input');
   stageInputs.set(member.relativePath,input.sha256);
   ownedInputs.add(path);
  }
  need(modeDir,'missing owned package input');
  for(const name of ['core','form-field','input']){
   need(ownedInputs.has(`package/fesm2022/ngx-compat-material-legacy-legacy-${name}.mjs`),'missing packed legacy input');
  }
  need(rows.some(x=>x.owner==='@angular/material'&&x.path.endsWith('/fesm2022/datepicker.mjs')),'missing Material datepicker input');
  const browser = body.results[mode].tooling?.browserInputs;
  const browserFiles=['index.html','app.js','legacy-theme.css','peer-theme.css'];
  need(Array.isArray(browser)&&browser.length===browserFiles.length&&browser.every((item,index)=>
    item?.file===browserFiles[index]&&/^[a-f0-9]{64}$/.test(item.sha256)),'wrong browser input roster');
  for(const item of browser){
   const path=modeDir+'/dist/'+item.file;
   need(!stageInputs.has(path)&&hash(readEvidenceMember(runDir,path))===item.sha256,'changed browser input '+item.file);
   stageInputs.set(path,item.sha256);
  }
  verifyArchive(selected.python,archive,join(runDir,modeDir));
 }
 verifyArchive(selected.python,archive,join(runDir,stage));
 const validated_run_files=[];
 for(const [path,sha256] of stageInputs){
  const bytes=readEvidenceMember(runDir,path);
  need(hash(bytes)===sha256,'fixture input changed during replay');
  validated_run_files.push({path,sha256,bytes:bytes.length});
 }
 need(eq(verifyDatepickerPeers(root),peers),'peer changed during validation');
 checkTools();
 const exception=datepickerRangeEndReleaseException({root,binding,sha:DATEPICKER_RANGE_FILTER_SUBJECT,
  results:body.results,nonce:body.nonce});
 return {ok:true,record,cases,nonce:body.nonce,validated_run_files,range_end_release_exception:exception};
}
if(process.argv[1]&&realpathSync(process.argv[1])===realpathSync(new URL(import.meta.url).pathname)){
 try{const args=JSON.parse(readFileSync(0,'utf8'));console.log(JSON.stringify(revalidateDatepicker(args)));}catch(error){console.error(String(error.message));process.exitCode=1;}
}
