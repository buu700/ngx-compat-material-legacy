/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {createHash} from 'node:crypto';
import {readFileSync,realpathSync} from 'node:fs';
import {join,relative,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual as equal} from 'node:util';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {verifyArchive} from './overlay-inherited-archive.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {overlayPinnedMembers,overlayToolchainRecord,verifyOverlayObservation} from './upstream-overlay-inherited-evidence.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {recordedRunMember} from './browser-evidence-paths.mjs';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const demand=(value,message)=>{if(!value)throw Error(message);};
const isDigest=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const overlayCssHash='7f0031f8fde16ef69aa259d2ec2b1ffbbf032102e8490d59d8fad5dcc8b6fd0e';

export function revalidateOverlay({root,runDir,record,binding,runId,invocation,library}){
 const prefix='evidence/upstream-audit-disposition/'+invocation+'/';
 demand(binding?.source_line==='main'&&binding.run_id===runId&&
  typeof record?.path==='string'&&record.path.startsWith(prefix)&&
  /^overlay-live-[a-f0-9]{32}\.json$/.test(record.path.slice(prefix.length)),'wrong overlay live output identity');
 const bytes=readEvidenceMember(runDir,record.path);
 demand(bytes.length===record.bytes&&hash(bytes)===record.sha256,'overlay output bytes changed');
 const body=JSON.parse(bytes);
 demand(record.path===prefix+'overlay-live-'+body.nonce+'.json'&&body.run_id===runId&&
  body.invocation_id===invocation&&equal(body.binding,binding),'wrong overlay run binding');

 const checkSources=()=>{
  for(const {path,sha256} of overlayPinnedMembers()){
   demand(hash(readEvidenceMember(root,path))===sha256,'changed overlay source '+path);
  }
 };
 checkSources();
 const profile=selectInheritedNativeProfile(root);
 const toolPath=overlayToolchainRecord(profile).path;
 const toolchain=JSON.parse(readEvidenceMember(root,toolPath));
 const checkToolchain=()=>{
  profile.check();
  demand(equal(captureToolchain(root),toolchain.identity),'changed overlay toolchain');
 };
 checkToolchain();
 const contracts=verifyOverlayObservation(body,{nonce:body.nonce,library,profile});

 const run=JSON.parse(readEvidenceMember(runDir,'run.json'));
 const artifacts=run.artifacts.filter(row=>row.id==='library');
 demand(artifacts.length===1&&artifacts[0].sha256===library.sha256&&artifacts[0].bytes===library.bytes,
  'wrong overlay library manifest');
 const archive=readEvidenceMember(runDir,artifacts[0].path);
 demand(archive.length===library.bytes&&hash(archive)===library.sha256,'wrong overlay library bytes');

 demand(Array.isArray(body.bundle_inputs)&&body.bundle_inputs.length>0,'missing overlay bundle inputs');
 const out=resolve(runDir,prefix);
 const modules=realpathSync(join(root,'node_modules'));
 const stageEntries=body.bundle_inputs.map(row=>recordedRunMember(row?.path,prefix)).filter(member=>member&&
  /^overlay-native-[A-Za-z0-9]+\/out\/main\.js$/.test(member.relativePath.slice(prefix.length)));
 demand(stageEntries.length===1,'missing or ambiguous overlay fixture stage');
 const [stageEntry]=stageEntries;
 const stageName=stageEntry.relativePath.slice(prefix.length).split('/')[0];
 const stage=join(out,stageName);
 const stagePrefix=prefix+stageName+'/';
 const deps=new Map(),stageInputs=new Map();
 for(const row of body.bundle_inputs){
  demand(typeof row?.path==='string'&&isDigest(row.sha256),'invalid overlay bundle input');
  if(row.path.startsWith(modules+sep)){
   demand(realpathSync(row.path)===row.path,'invalid overlay dependency path');
   const path=relative(modules,row.path);
   demand(!deps.has(path)&&hash(readEvidenceMember(modules,path))===row.sha256,'duplicate or changed overlay dependency '+path);
   deps.set(path,row.sha256);
  }else{
   const member=recordedRunMember(row.path,prefix);
   demand(member?.directory===stageEntry.directory&&member.relativePath.startsWith(stagePrefix),
    'overlay input outside recorded stage');
   const path=member.relativePath.slice(stagePrefix.length);
   demand(!stageInputs.has(path)&&(path==='out/main.js'||path.startsWith('package/')),'unexpected overlay staged input '+path);
   stageInputs.set(path,row.sha256);
  }
 }
 const expectedDeps=JSON.parse(readEvidenceMember(root,'compatibility/rc/overlay-inherited-deps-main.json')).files;
 demand(equal(Object.fromEntries(deps),expectedDeps),'wrong overlay dependency graph');
 for(const name of ['tooltip','select']){
  demand(stageInputs.has('package/fesm2022/ngx-compat-material-legacy-legacy-'+name+'.mjs'),'missing packed legacy '+name);
 }
 demand(isDigest(body.bundle_sha256),'missing overlay bundle hash');
 stageInputs.set('dist/app.js',body.bundle_sha256);
 stageInputs.set('dist/overlay.css',overlayCssHash);
 stageInputs.set('src/main.ts',body.fixture_sha256);
 const validated_run_files=[];
 for(const [path,sha256] of stageInputs){
  const abs=join(stage,path),rel=relative(runDir,abs);
  const contents=readEvidenceMember(runDir,rel);
  demand(hash(contents)===sha256,'changed overlay stage member '+path);
  validated_run_files.push({path:rel,sha256,bytes:contents.length});
 }
 verifyArchive(profile.python,join(runDir,artifacts[0].path),stage);
 for(const item of validated_run_files){
  demand(hash(readEvidenceMember(runDir,item.path))===item.sha256,'overlay stage changed during replay');
 }
 for(const [path,sha256] of deps){
  demand(hash(readEvidenceMember(modules,path))===sha256,'overlay dependency changed during replay');
 }
 demand(hash(readEvidenceMember(runDir,artifacts[0].path))===library.sha256,'overlay library changed during replay');
 checkToolchain();
 checkSources();
 return {ok:true,record,contracts,validated_run_files};
}

if(process.argv[1]&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
 try{console.log(JSON.stringify(revalidateOverlay(JSON.parse(readFileSync(0,'utf8')))));}
 catch(error){console.error(error.message);process.exitCode=1;}
}
