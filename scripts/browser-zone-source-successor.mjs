/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Exact reviewed current browser helper successor; old bytes remain Git data. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {readCheckerOwnerMember} from './checker-owner-source.mjs';
const SELF='scripts/browser-zone-source-successor.mjs';
const PACKET='compatibility/rc/parent-zone-binder-finite-transition-v1.json';
const PACKET_HASH='4ab8f480bd816ef901133e5e3e397ccda61e6add95859e696a660447103afe0c';
const MAIN_REQUIRED='compatibility/rc/main-browser-required-current-source-v1.json';
const MAIN_REQUIRED_HASH='c7270e4b6f021243cb5fa6ea34d4199c0032ab24e9b87a7d36c9728dc20e4a17';
const CHROMIUM_TRANSPORT='compatibility/rc/main-browser-chromium-transport-source-v1.json';
const CHROMIUM_TRANSPORT_HASH='7c2ded68f238f07432fccc8c5f674bc3630228d6fc29c997c57e723d974a1868';
const RELEASE_SESSIONS='compatibility/rc/main-browser-release-session-source-v1.json';
const RELEASE_SESSIONS_HASH='598ce0ffaf4d4f6354eadcbe67689b7a3df2bb7892c76582f64f0e5762b6834d';
const NATIVE_EVIDENCE='compatibility/rc/main-current-registered-native-evidence-source-v1.json';
const NATIVE_EVIDENCE_HASH='17cf9a72858e4939809ac312d9e83052dfd09ce6f68629ff1d77e92993253f10';
const RIPPLE_STARTUP='compatibility/rc/main-browser-ripple-frame-startup-source-v1.json';
const RIPPLE_STARTUP_HASH='c0c8dd489f84865c13c6a2138030a80effcf0b478665d1eb8f55ab90f5e859be';
const VERIFICATION_STABILITY='compatibility/rc/main-current-product-verification-stability-readers-v1.json';
const VERIFICATION_STABILITY_HASH='e5a71980ca5d08c32e27790710cfb58306cb07dfb14745ccd6c9473a534efd1a';
const HOVER_INPUT_COMMIT='a4148915ba6f0065f68ef7d566e0233b96be21b0';
const SURFACE_PATH='scripts/browser-surface-families.mjs';
const SANDBOX_MAIN_COMMIT='8e9e7316806fe9266373865b0784e9917659e5e8';
const SANDBOX_MAIN_CELLS={path:'scripts/browser-required-cells.mjs',
 sha256:'1ff46b8442f8b66fa92d3b8340c0169950007e8e9a19bfc5630bc36bf806e0b2',bytes:64913};
const image=readFileSync(fileURLToPath(import.meta.url));
const hash=value=>createHash('sha256').update(value).digest('hex');
const equals=Buffer.prototype.equals;
const equal=(a,b)=>Buffer.isBuffer(b)&&Reflect.apply(equals,a,[b]);
function git(root,commit,path){
 const env={...process.env,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};
 for(const key of Object.keys(env))if(key.startsWith('GIT_')&&!['GIT_NO_LAZY_FETCH','GIT_NO_REPLACE_OBJECTS','GIT_TERMINAL_PROMPT'].includes(key))delete env[key];
 return execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',commit+':'+path],{cwd:root,env,maxBuffer:2*1024*1024});
}
export function mainRequiredSources(root) {
 const physical=path=>readCheckerOwnerMember(root,path);
 const packetRaw=physical(MAIN_REQUIRED);
 assert.equal(hash(packetRaw),MAIN_REQUIRED_HASH);
 const packet=JSON.parse(packetRaw);
 assert.equal(packet.role,'main-browser-required-current-source');
 assert.equal(packet.base,SANDBOX_MAIN_COMMIT);
 assert.deepEqual(packet.initial[0],SANDBOX_MAIN_CELLS);
 const env={PATH:process.env.PATH,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};
 const gitText=(...args)=>execFileSync('git',['--no-replace-objects',...args],{cwd:root,env,encoding:'utf8'}).trim();
 const image=(commit,ref)=>{
  const raw=git(root,commit,ref.path);
  assert.equal(hash(raw),ref.sha256);
  assert.equal(raw.length,ref.bytes);
  return raw;
 };
 const from=new Map(packet.initial.map(ref=>[ref.path,ref]));
 const terminal=new Map(from);
 const identities=new Map(packet.initial.map(ref=>[ref.path,[ref]]));
 for(const ref of from.values()) image(packet.base,ref);
 let previous=packet.base;
 for(const {parent,commit,changes} of packet.steps){
  assert.equal(gitText('rev-list','--parents','-n','1',commit),commit+' '+parent);
  gitText('merge-base','--is-ancestor',previous,parent);
  for(const {before,after} of changes){
   assert.deepEqual(terminal.get(before.path),before);
   assert.equal(after.path,before.path);
   image(parent,before);
   image(commit,after);
   terminal.set(after.path,after);
   identities.get(after.path).push(after);
  }
  previous=commit;
 }
 assert.equal(previous,packet.source_commit);
 gitText('merge-base','--is-ancestor',previous,'HEAD');
 assert.deepEqual([...terminal.values()],packet.terminal);
 for(const ref of terminal.values()) image(previous,ref);
 const collaborators=packet.collaborators.map(({commit,reference,prior})=>{
  gitText('merge-base','--is-ancestor',commit,packet.source_commit);
  image(commit,reference);
  if(prior){
   assert.equal(prior.reference.path,reference.path);
   gitText('merge-base','--is-ancestor',prior.commit,commit);
   image(prior.commit,prior.reference);
  }
  return reference;
 });
 const transportRaw=physical(CHROMIUM_TRANSPORT);
 assert.equal(hash(transportRaw),CHROMIUM_TRANSPORT_HASH);
 const transport=JSON.parse(transportRaw);
 assert.equal(transport.schema_version,1);
 assert.equal(transport.role,'main-chromium-browser-transport-source-transition');
 assert.equal(transport.line,'main');
 assert.equal(transport.source_only,true);
 assert.equal(transport.artifact_or_audit_admission_granted,false);
 assert.deepEqual(transport.previous,{path:MAIN_REQUIRED,sha256:MAIN_REQUIRED_HASH,bytes:packetRaw.length});
 const {source_parent:parent,source_commit:commit,browser_before:before,browser_after:after,transport_test:test}=transport;
 assert.equal(before.path,SANDBOX_MAIN_CELLS.path);
 assert.equal(after.path,before.path);
 assert.equal(test.path,'tests/browser-required-chromium-transport.mjs');
 assert.deepEqual(terminal.get(before.path),before);
 assert.equal(gitText('rev-list','--parents','-n','1',commit),commit+' '+parent);
 gitText('merge-base','--is-ancestor',previous,parent);
 gitText('merge-base','--is-ancestor',commit,'HEAD');
 assert.deepEqual(gitText('diff','--name-only','--no-renames',parent,commit).split('\n'),[before.path,test.path]);
 image(parent,before);
 image(commit,after);
 image(commit,test);
 terminal.set(after.path,after);
 identities.get(after.path).push(after);
 const transportRef={path:CHROMIUM_TRANSPORT,sha256:CHROMIUM_TRANSPORT_HASH,bytes:transportRaw.length};
 collaborators.push(transportRef,test);
 const sessionsRaw=physical(RELEASE_SESSIONS);
 assert.equal(hash(sessionsRaw),RELEASE_SESSIONS_HASH);
 const sessions=JSON.parse(sessionsRaw);
 assert.equal(sessions.schema_version,1);
 assert.equal(sessions.role,'main-browser-release-session-source-transition');
 assert.equal(sessions.line,'main');
 assert.equal(sessions.source_only,true);
 assert.equal(sessions.artifact_or_audit_admission_granted,false);
 assert.deepEqual(sessions.previous,transportRef);
 const {source_parent:sessionsParent,source_commit:sessionsCommit,browser_before:sessionsBefore,browser_after:sessionsAfter}=sessions;
 assert.deepEqual(sessionsBefore,after);
 assert.equal(sessionsAfter.path,after.path);
 assert.equal(gitText('rev-list','--parents','-n','1',sessionsCommit),sessionsCommit+' '+sessionsParent);
 gitText('merge-base','--is-ancestor',commit,sessionsParent);
 gitText('merge-base','--is-ancestor',sessionsCommit,'HEAD');
 assert.equal(gitText('diff','--name-only','--no-renames',sessionsParent,sessionsCommit),after.path);
 image(sessionsParent,sessionsBefore);
 image(sessionsCommit,sessionsAfter);
 terminal.set(after.path,sessionsAfter);
 identities.get(after.path).push(sessionsAfter);
 collaborators.push({path:RELEASE_SESSIONS,sha256:RELEASE_SESSIONS_HASH,bytes:sessionsRaw.length});
 const nativeRaw=physical(NATIVE_EVIDENCE);
 assert.equal(hash(nativeRaw),NATIVE_EVIDENCE_HASH);
 const nativeEvidence=JSON.parse(nativeRaw);
 assert.equal(nativeEvidence.schema_version,1);
 assert.equal(nativeEvidence.line,'main');
 assert.equal(nativeEvidence.source_scope_only,true);
 assert.equal(nativeEvidence.artifact_or_audit_admission_granted,false);
 const hoverSteps=nativeEvidence.steps.filter(step=>step.commit===HOVER_INPUT_COMMIT);
 assert.equal(hoverSteps.length,1);
 const [{parent:hoverParent,updates:hoverUpdates}]=hoverSteps;
 assert.deepEqual(hoverUpdates.map(update=>update.path),[SURFACE_PATH]);
 const [{before:hoverBefore,after:hoverAfter}]=hoverUpdates;
 assert.deepEqual(terminal.get(SURFACE_PATH),hoverBefore);
 assert.equal(hoverAfter.path,SURFACE_PATH);
 assert.equal(gitText('rev-list','--parents','-n','1',HOVER_INPUT_COMMIT),HOVER_INPUT_COMMIT+' '+hoverParent);
 gitText('merge-base','--is-ancestor',sessionsCommit,hoverParent);
 gitText('merge-base','--is-ancestor',HOVER_INPUT_COMMIT,'HEAD');
 assert.equal(gitText('diff','--name-only','--no-renames',hoverParent,HOVER_INPUT_COMMIT),SURFACE_PATH);
 assert.ok(equal(image(hoverParent,hoverBefore),image(previous,hoverBefore)));
 image(HOVER_INPUT_COMMIT,hoverAfter);
 terminal.set(SURFACE_PATH,hoverAfter);
 identities.get(SURFACE_PATH).push(hoverAfter);
 collaborators.push({path:NATIVE_EVIDENCE,sha256:NATIVE_EVIDENCE_HASH,bytes:nativeRaw.length});
 const startupRaw=physical(RIPPLE_STARTUP);
 assert.equal(hash(startupRaw),RIPPLE_STARTUP_HASH);
 const startup=JSON.parse(startupRaw);
 assert.equal(startup.schema_version,1);
 assert.equal(startup.line,'main');
 assert.equal(startup.role,'main browser ripple iframe startup source');
 assert.equal(startup.source_scope_only,true);
 assert.equal(startup.artifact_or_audit_admission_granted,false);
 assert.deepEqual(startup.previous,{path:MAIN_REQUIRED,sha256:MAIN_REQUIRED_HASH,bytes:packetRaw.length});
 const startupPaths=['scripts/browser-required-probe.js','scripts/ripple-delegation-lifetime-fixture.mjs',
  'tests/ripple_delegation_fixture_subject.mjs'];
 assert.deepEqual(startup.updates.map(update=>update.path),startupPaths);
 assert.equal(gitText('rev-list','--parents','-n','1',startup.commit),`${startup.commit} ${startup.parent}`);
 gitText('merge-base','--is-ancestor',HOVER_INPUT_COMMIT,startup.parent);
 gitText('merge-base','--is-ancestor',startup.commit,'HEAD');
 assert.deepEqual(gitText('diff','--name-only','--no-renames',startup.parent,startup.commit).split('\n'),startupPaths);
 for(const {path,before,after} of startup.updates){
  assert.equal(before.path,path);
  assert.equal(after.path,path);
  image(startup.parent,before);
  image(startup.commit,after);
  if(terminal.has(path)){
   assert.deepEqual(terminal.get(path),before);
   terminal.set(path,after);
   identities.get(path).push(after);
  }else{
   collaborators.push(after);
  }
 }
 collaborators.push({path:RIPPLE_STARTUP,sha256:RIPPLE_STARTUP_HASH,bytes:startupRaw.length});
 const stabilityRaw=physical(VERIFICATION_STABILITY);
 assert.equal(hash(stabilityRaw),VERIFICATION_STABILITY_HASH);
 const stability=JSON.parse(stabilityRaw);
 const cellsPath=SANDBOX_MAIN_CELLS.path;
 const deadlineStep=stability.steps.at(-1);
 const {parent:deadlineParent,commit:deadlineCommit,updates:deadlineUpdates}=deadlineStep;
 assert.equal(deadlineCommit,stability.source_tip);
 assert.deepEqual(deadlineUpdates.map(update=>update.path),[cellsPath]);
 const [{before:deadlineBefore,after:deadlineAfter}]=deadlineUpdates;
 assert.deepEqual(deadlineBefore,terminal.get(cellsPath));
 assert.equal(deadlineAfter.path,cellsPath);
 assert.equal(gitText('rev-list','--parents','-n','1',deadlineCommit),deadlineCommit+' '+deadlineParent);
 gitText('merge-base','--is-ancestor',startup.commit,deadlineParent);
 gitText('merge-base','--is-ancestor',deadlineCommit,'HEAD');
 assert.equal(gitText('diff','--name-only','--no-renames',deadlineParent,deadlineCommit),cellsPath);
 image(deadlineParent,deadlineBefore);
 image(deadlineCommit,deadlineAfter);
 terminal.set(cellsPath,deadlineAfter);
 identities.get(cellsPath).push(deadlineAfter);
 collaborators.push({path:VERIFICATION_STABILITY,sha256:VERIFICATION_STABILITY_HASH,bytes:stabilityRaw.length});
 // The press/release fixture retains the original transition assertions.
 const pointerCommit='152933131bee03f84830a420c47b05bc455378f1';
 const pointerParent='42a2f2b0afd8e3f525d3f0d04b09b96a3cd0bb04';
 const pointerPaths=[
  'scripts/browser-pointer-input.mjs',
  'scripts/browser-required-cells.mjs',
  'scripts/browser-required-probe.js',
  'scripts/browser-webkit-session.py',
  'scripts/ripple-delegation-lifetime-fixture.mjs',
  'tests/browser_pointer_input_probe.mjs',
  'tests/ripple_delegation_fixture_subject.mjs',
 ];
 assert.equal(gitText('rev-list','--parents','-n','1',pointerCommit),pointerCommit+' '+pointerParent);
 gitText('merge-base','--is-ancestor',deadlineCommit,pointerParent);
 gitText('merge-base','--is-ancestor',pointerCommit,'HEAD');
 assert.deepEqual(gitText('diff','--name-only','--no-renames',pointerParent,pointerCommit).split('\n'),pointerPaths);
 for(const path of pointerPaths){
  const raw=git(root,pointerCommit,path);
  assert.ok(equal(physical(path),raw),path);
  const next={path,sha256:hash(raw),bytes:raw.length};
  if(terminal.has(path)){
   image(pointerParent,terminal.get(path));
   terminal.set(path,next);
   identities.get(path).push(next);
  }else{
   const index=collaborators.findIndex(ref=>ref.path===path);
   if(index<0)collaborators.push(next);
   else{
    image(pointerParent,collaborators[index]);
    collaborators[index]=next;
   }
  }
 }
 const qualify=ref=>{
  const candidates=identities.get(ref?.path);
  if(!candidates)return null;
  const previous=candidates.find(candidate=>candidate.sha256===ref.sha256);
  assert.ok(previous,'unknown browser fixture predecessor '+ref.path);
  if(ref.bytes!==undefined)assert.equal(ref.bytes,previous.bytes);
  const next=terminal.get(ref.path);
  return {...ref,sha256:next.sha256,...(ref.bytes===undefined?{}:{bytes:next.bytes})};
 };
 return {from,terminal,qualify,bound:[
  {path:MAIN_REQUIRED,sha256:MAIN_REQUIRED_HASH,bytes:packetRaw.length},...terminal.values(),...collaborators,
 ]};
}
export function browserZoneSourceSuccessor({root,read,line}){
 assert.ok(line==='21.x'||line==='main');assert.equal(typeof read,'function');
 const physical=path=>readCheckerOwnerMember(root,path),current=path=>{
  const before=physical(path),supplied=read(path);assert.ok(equal(before,supplied),'nonphysical browser zone source '+path);
  assert.ok(equal(before,physical(path)),'browser zone source changed during callback '+path);return before;
 };
 // Compare the loaded helper image before the first supplied callback.
 assert.ok(equal(physical(SELF),image),'loaded browser zone successor changed');
 const packetRaw=physical(PACKET);assert.equal(hash(packetRaw),PACKET_HASH);const packet=JSON.parse(packetRaw);
 assert.equal(packet.schema_version,1);assert.equal(packet.role,'proposed-exact-browser-zone-and-source-binding-successor');
 assert.equal(packet.historical_packets_rewritten,false);assert.equal(packet.old_programs_executed,false);assert.equal(packet.native_or_full_audit_qualified,false);assert.equal(packet.g11_claim,'not-passed');
 const row=packet.browser[line],path='scripts/browser-required-cells.mjs';assert.equal(row.path,path);assert.equal(row.before.path,path);assert.equal(row.after.path,path);
 // The later main launcher fix removes exactly one sandbox-disabling flag.
 // Retain the zone transition as historical data and authenticate its successor.
 let terminal={...row.after},currentSources;
 if(line==='main'){
  const parent='fdcdadee28c4552e3500b5099de9f42e456adb5c',commit=SANDBOX_MAIN_COMMIT;
  const env={PATH:process.env.PATH,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};
  assert.equal(execFileSync('git',['--no-replace-objects','rev-list','--parents','-n','1',commit],{cwd:root,env,encoding:'utf8'}).trim(),commit+' '+parent);
  execFileSync('git',['--no-replace-objects','merge-base','--is-ancestor',commit,'HEAD'],{cwd:root,env});
  const prior=git(root,parent,path),next=git(root,commit,path);
  assert.equal(hash(prior),row.after.sha256);assert.equal(prior.length,row.after.bytes);
  const text=prior.toString('utf8'),needle="    '--no-sandbox',\n";
  assert.equal(text.split(needle).length,2);assert.ok(equal(Buffer.from(text.replace(needle,'')),next));
  assert.equal(hash(next),SANDBOX_MAIN_CELLS.sha256);assert.equal(next.length,SANDBOX_MAIN_CELLS.bytes);
  currentSources=mainRequiredSources(root);
  terminal=currentSources.terminal.get(path);
 }
 const bound=[{path:SELF,sha256:hash(image),bytes:image.length},{path:PACKET,sha256:PACKET_HASH,bytes:packetRaw.length},
  ...(currentSources?.bound??[terminal])];
 const physicalSweep=()=>{for(const ref of bound){const raw=physical(ref.path);assert.equal(hash(raw),ref.sha256,'changed physical browser zone successor '+ref.path);assert.equal(raw.length,ref.bytes);}assert.ok(equal(physical(SELF),image),'changed loaded browser zone successor');};
 physicalSweep();
 const before=git(root,row.old_commit,path),committed=git(root,row.new_commit,path);
 assert.equal(hash(before),row.before.sha256);assert.equal(before.length,row.before.bytes);
 assert.equal(hash(committed),row.after.sha256);assert.equal(committed.length,row.after.bytes);
 let cursor=0;const parts=[];
 for(const edit of row.edits){const offset=edit.offset,old=Buffer.from(edit.before),replacement=Buffer.from(edit.after);assert.ok(Number.isSafeInteger(offset)&&offset>=cursor);assert.ok(equal(before.subarray(offset,offset+old.length),old));parts.push(before.subarray(cursor,offset),replacement);cursor=offset+old.length;}
 parts.push(before.subarray(cursor));assert.ok(equal(Buffer.concat(parts),committed),'browser zone literal successor differs');
 const assertCurrent=()=>{physicalSweep();for(const ref of bound){const raw=current(ref.path);assert.equal(hash(raw),ref.sha256,'changed browser zone successor '+ref.path);assert.equal(raw.length,ref.bytes);}physicalSweep();};
 const qualify=ref=>{
  if(!currentSources)return null;
  if(ref?.path===path){
   const archived=[row.before,row.after].find(item=>item.sha256===ref.sha256);
   if(archived){
    if(ref.bytes!==undefined)assert.equal(ref.bytes,archived.bytes);
    return {...ref,sha256:terminal.sha256,...(ref.bytes===undefined?{}:{bytes:terminal.bytes})};
   }
  }
  if(ref?.path==='scripts/browser-required-probe.js'||ref?.path==='scripts/ripple-delegation-lifetime-fixture.mjs'||ref?.path===path)
   return currentSources.qualify(ref);
  return null;
 };
 const previousProbe=()=>structuredClone(currentSources?.from.get('scripts/browser-required-probe.js')??null);
 assertCurrent();return {before:{...row.before},after:{...terminal},bound:structuredClone(bound),qualify,previousProbe,assertCurrent,assertPhysical:physicalSweep};
}
