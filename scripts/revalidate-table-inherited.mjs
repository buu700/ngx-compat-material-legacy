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
import {captureToolchain} from './table-inherited-toolchain.mjs';
import {tablePinnedMembers} from './upstream-table-inherited-evidence.mjs';
import {verifyTableLiveBody} from './table-inherited-live-evidence.mjs';
import {recordedRunMember} from './browser-evidence-paths.mjs';
const hash=x=>createHash('sha256').update(x).digest('hex'),need=(v,m)=>{if(!v)throw Error(m)};
export function revalidateTable({root,runDir,record,binding,runId,invocation,library}){
 const prefix=`evidence/upstream-audit-disposition/${invocation}/`;need(typeof record?.path==='string'&&record.path.startsWith(prefix)&&/^table-live-[a-f0-9]{32}\.json$/.test(record.path.slice(prefix.length)),'invalid table live output path');
 const bytes=readEvidenceMember(runDir,record.path);need(bytes.length===record.bytes&&hash(bytes)===record.sha256,'table live bytes changed');const body=JSON.parse(bytes);need(record.path===prefix+`table-live-${body.nonce}.json`,'table nonce/path mismatch');
 const selected=selectInheritedNativeProfile(root);selected.check();const recordPath=selected.id==='linux-x64-nix-node24.22.3-chromium151'?'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json':
  selected.arch==='arm64'?'compatibility/rc/overlay-inherited-toolchain-main.json':'compatibility/rc/overlay-inherited-toolchain-main-x64-provisional.json';const toolBytes=readEvidenceMember(root,recordPath),profile={id:selected.id,browser_product:selected.browser_product,recordHash:hash(toolBytes)};
 const pins=tablePinnedMembers(root),sourcePins=Object.fromEntries(pins.map(x=>[x.path,x.sha256]));const modes=verifyTableLiveBody(body,{binding,runId,invocation,library,profile,sourcePins});
 for(const {path,sha256} of pins){need(hash(readEvidenceMember(root,path))===sha256,'table source changed '+path);if(Object.hasOwn(body.source_before,path))need(body.source_before[path]===sha256,'table recorded source changed '+path)}
 need(eq(captureToolchain(root),JSON.parse(toolBytes).identity),'table compiler toolchain changed');
 const run=JSON.parse(readEvidenceMember(runDir,'run.json')),libs=run.artifacts?.filter(x=>x.id==='library');need(libs?.length===1&&libs[0].sha256===library.sha256&&libs[0].bytes===library.bytes,'wrong table library manifest');const archive=readEvidenceMember(runDir,libs[0].path);need(archive.length===library.bytes&&hash(archive)===library.sha256,'wrong table library bytes');
 const modules=realpathSync(join(root,'node_modules'))+sep;
 need(Array.isArray(body.bundle_inputs)&&body.bundle_inputs.length>0,'missing table bundle inputs');
 const seen=new Set();
 const dependencies=new Map();
 const stageInputs=new Map();
 let recordedStage;
 let stage;
 for(const input of body.bundle_inputs){
  need(input&&typeof input.path==='string'&&/^[a-f0-9]{64}$/.test(input.sha256)&&!seen.has(input.path),
   'bad table bundle input');
  seen.add(input.path);
  if(input.path.startsWith(modules)){
   need(realpathSync(input.path)===input.path&&hash(readFileSync(input.path))===input.sha256,'changed table bundle input');
   dependencies.set(input.path.slice(modules.length),input.sha256);
   continue;
  }
  const member=recordedRunMember(input.path,prefix);
  need(member,'table input outside stage');
  const stageName=member.relativePath.slice(prefix.length).split('/')[0];
  need(/^table-live-[A-Za-z0-9]+$/.test(stageName),'wrong table stage');
  const currentStage=prefix+stageName;
  const currentRecordedStage=join(member.directory,currentStage);
  need(!recordedStage||recordedStage===currentRecordedStage,'multiple table stages');
  recordedStage=currentRecordedStage;
  stage=currentStage;
  const file=member.relativePath.slice(stage.length+1);
  need(file.startsWith('package/')||['out/main.js','out/zoneful.js','out/supplemental.js'].includes(file),
   'unexpected table stage input');
  need(hash(readEvidenceMember(runDir,member.relativePath))===input.sha256,'changed table bundle input');
  stageInputs.set(member.relativePath,input.sha256);
 }
 need(stage,'missing table stage');
 const catalog=JSON.parse(readEvidenceMember(root,'compatibility/rc/table-inherited-deps-main.json')).node_modules_graph;
 need(eq(Object.fromEntries(dependencies),catalog),'table dependency graph changed');
 need(body.mode_bundle_inputs&&eq(Object.keys(body.mode_bundle_inputs).sort(),['zoneful','zoneless']),'missing table mode input graphs');
 for(const mode of ['zoneless','zoneful']){
  const paths=body.mode_bundle_inputs[mode];
  need(Array.isArray(paths)&&paths.length>0&&new Set(paths).size===paths.length&&paths.every(path=>seen.has(path)),
   'bad mode input graph');
  const zone=paths.some(path=>/\/node_modules\/zone\.js\//.test(path));
  need(zone===(mode==='zoneful'),'wrong mode bundle inputs');
  need(['out/main.js','out/supplemental.js','package/fesm2022/ngx-compat-material-legacy-legacy-table.mjs']
   .every(path=>paths.includes(join(recordedStage,path))),'missing table mode inputs');
  need(paths.includes(join(recordedStage,'out/zoneful.js'))===(mode==='zoneful'),'wrong table mode entry');
  const bundle=stage+'/dist/'+mode+'.js';
  const digest=body.modes[mode].bundle_sha256;
  need(hash(readEvidenceMember(runDir,bundle))===digest,'table bundle changed');
  stageInputs.set(bundle,digest);
 }
 need(new Set(Object.values(body.mode_bundle_inputs).flat()).size===seen.size,'uncovered table bundle inputs');
 verifyArchive(selected.python,join(runDir,libs[0].path),join(runDir,stage));
 const validated_run_files=[];
 for(const [path,sha256] of stageInputs){
  const bytes=readEvidenceMember(runDir,path);
  need(hash(bytes)===sha256,'table bundle input changed during replay');
  validated_run_files.push({path,sha256,bytes:bytes.length});
 }
 for(const [file,digest] of dependencies){
  const path=modules+file;
  need(realpathSync(path)===path&&hash(readFileSync(path))===digest,'table dependency changed during replay');
 }
 selected.check();
 need(eq(captureToolchain(root),JSON.parse(toolBytes).identity),'table toolchain changed during replay');
 return {ok:true,record,modes,nonce:body.nonce,validated_run_files};
}
if(process.argv[1]&&realpathSync(process.argv[1])===realpathSync(new URL(import.meta.url).pathname)){try{console.log(JSON.stringify(revalidateTable(JSON.parse(readFileSync(0,'utf8')))));}catch(error){console.error(String(error.message));process.exitCode=1;}}
