/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Seven finite source changes and fresh source-route controls, no native credit. */
import assert from 'node:assert/strict';import{createHash}from'node:crypto';import{execFileSync}from'node:child_process';import{readFileSync}from'node:fs';import{fileURLToPath}from'node:url';import{readCheckerOwnerMember}from'./checker-owner-source.mjs';
const SELF='scripts/native-individual-zone-source-successor.mjs',PACKET='compatibility/rc/parent-native-individual-zone-successors-v1.json',INPUTS='compatibility/rc/remaining-native-admission-individual-source-inputs.json',OLD='compatibility/rc/remaining-native-admission-ripple-route-source-controls.json',FRESH='compatibility/rc/parent-zone-ripple-route-source-controls-v1.json',HELPER='scripts/ripple-replay-route-source.mjs',TEST='tests/ripple_replay_route_source_probe.mjs',PIN='5dd0c9199a9a22299da249c16fa36f510a349ecfe7de9f6111f78784f04c3e1c',image=readFileSync(fileURLToPath(import.meta.url)),hash=x=>createHash('sha256').update(x).digest('hex');
const paths=['scripts/native-motion-consumer.ts','scripts/native-motion-page.mjs','scripts/native-motion-roster.mjs','scripts/native-motion-run.mjs','scripts/ripple-hydration-application.mjs','scripts/ripple-hydration-component-fixture.mjs','scripts/ripple-hydration-replay.mjs'];
const MAIN_PACKET='compatibility/rc/main-native-individual-zone-source-successors-v2.json';
const MAIN_PIN='65bbde37d63aa57aa33bfddda33445ae0d5f44196b46f4c4dc4c371e0f5fc004';
const MAIN_COMMIT='c40eb94fe5ae0806aa28fce41d29728415a7feea';

export function nativeIndividualZoneSourceSuccessor({root,read,line}){
 assert.ok(line==='21.x'||line==='main');
 assert.equal(typeof read,'function');
 const physical=path=>readCheckerOwnerMember(root,path);
 const current=path=>{
  const before=physical(path),supplied=read(path);
  assert.ok(Buffer.isBuffer(supplied)&&before.equals(supplied),'nonphysical native individual zone source '+path);
  assert.ok(before.equals(physical(path)),'native individual source changed during callback '+path);
  return before;
 };
 const ref=(path,bytes)=>({path,sha256:hash(bytes),bytes:bytes.length});
 const env={...process.env,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};
 for(const key of Object.keys(env))if(key.startsWith('GIT_')&&!['GIT_NO_LAZY_FETCH','GIT_NO_REPLACE_OBJECTS','GIT_TERMINAL_PROMPT'].includes(key))delete env[key];
 const git=(...args)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,maxBuffer:2*1024*1024});

 const packagePath='projects/ngx-material-legacy/package.json',packageRaw=physical(packagePath),version=JSON.parse(packageRaw).version;
 assert.equal(version.startsWith('21.')?'21.x':version.startsWith('22.')?'main':null,line);
 assert.equal(hash(packageRaw),line==='21.x'?'757aa562a156f04ff55ef86bc2d886049a1fc78da2ead2c0f82112ca58d9c43d':'ba8ba4b6094c4b57b5a0bb322deb1fd01c43421690cbd4e686297d0550096c2c');
 assert.ok(physical(SELF).equals(image));
 const packetRaw=physical(PACKET);
 assert.equal(hash(packetRaw),PIN);
 const packet=JSON.parse(packetRaw);
 assert.equal(packet.schema_version,1);
 assert.equal(packet.role,'seven-native-individual-zone-source-successors');
 assert.equal(packet.historical_packets_rewritten,false);
 assert.equal(packet.old_programs_executed,false);
 assert.equal(packet.native_or_full_audit_qualified,false);
 const row=packet.lines[line],inputsRaw=physical(INPUTS);
 assert.equal(hash(inputsRaw),row.inputs_sha256);
 const inputs=JSON.parse(inputsRaw);
 assert.equal(inputs.line,line);
 assert.deepEqual(row.files.map(item=>item.path),paths);

 const fixed=[ref(packagePath,packageRaw),ref(SELF,image),ref(PACKET,packetRaw),ref(INPUTS,inputsRaw),
  {path:OLD,sha256:'980370f05a18d09e25bebce67f96955963e080d1dc77734fb74a8a0601125e7b'},
  {path:FRESH,sha256:'f2b9fc7d67abdac00362ae392d3d3c18ed0c440544eddf583b4579bdca6425ce'},
  {path:HELPER,sha256:'915178edffd5f6e0ec46208853b8842f37daf5246e2764fad00f9bd21ea92c68'},
  {path:TEST,sha256:'7c02788def6f6cec49507e4b5c92b9fccd0faab47f45255a163abe19639c84e0'}];
 const updates=new Map();
 if(line==='main'){
  const raw=physical(MAIN_PACKET);
  assert.equal(hash(raw),MAIN_PIN);
  const continuation=JSON.parse(raw);
  assert.equal(continuation.schema_version,2);
  assert.equal(continuation.role,'main native individual zone source successors');
  assert.equal(continuation.line,line);
  assert.deepEqual(continuation.previous_packet,ref(PACKET,packetRaw));
  assert.equal(continuation.source_commit,MAIN_COMMIT);
  assert.equal(continuation.source_scope_only,true);
  assert.equal(continuation.native_or_full_audit_qualified,false);
  assert.equal(continuation.g11_claim,'not-passed');
  git('merge-base','--is-ancestor',MAIN_COMMIT,'HEAD');
  assert.deepEqual(continuation.updates.map(item=>item.after.path),[
   'scripts/native-motion-consumer.ts','scripts/native-motion-roster.mjs',
   'scripts/native-motion-run.mjs','scripts/ripple-hydration-application.mjs',
  ]);
  for(const info of continuation.updates){
   const path=info.after.path;
   assert.equal(info.before.path,path);
   const source=git('show',MAIN_COMMIT+':'+path);
   assert.deepEqual(ref(path,source),info.after);
   assert.deepEqual(info.added_exports,[]);
   assert.deepEqual(info.removed_exports,[]);
   updates.set(path,{...info,source});
  }
  fixed.push(ref(MAIN_PACKET,raw));
 }

 const archived=new Map();
 const currentRefs=new Map();
 for(const source of row.files){
  const prior=inputs.current_sources.filter(item=>item.path===source.path);
  assert.equal(prior.length,1);
  assert.equal(prior[0].sha256,source.before_sha256);
  const original=git('show',row.checkpoint+':'+source.path);
  assert.deepEqual(ref(source.path,original),{path:source.path,sha256:source.before_sha256,bytes:source.before_bytes});
  let cursor=0;
  const parts=[];
  for(const edit of source.edits){
   const before=Buffer.from(edit.before),after=Buffer.from(edit.after);
   assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=original.length);
   assert.ok(original.subarray(edit.offset,edit.offset+before.length).equals(before));
   parts.push(original.subarray(cursor,edit.offset),after);
   cursor=edit.offset+before.length;
  }
  parts.push(original.subarray(cursor));
  const replayed=Buffer.concat(parts);
  const archivedRef=ref(source.path,replayed);
  assert.deepEqual(archivedRef,{path:source.path,sha256:source.after_sha256,bytes:source.after_bytes});
  archived.set(source.path,replayed);
  const update=updates.get(source.path);
  if(update)assert.deepEqual(update.before,archivedRef);
  const selected=update?.after??archivedRef;
  const selectedBytes=update?.source??replayed;
  assert.ok(physical(source.path).equals(selectedBytes),'native individual source differs from its verified successor '+source.path);
  currentRefs.set(source.path,selected);
  fixed.push(selected);
 }
 const sweep=()=>{
  for(const item of fixed){
   const bytes=physical(item.path);
   assert.equal(hash(bytes),item.sha256,'changed physical native individual source '+item.path);
   if(item.bytes!==undefined)assert.equal(bytes.length,item.bytes);
  }
  assert.ok(physical(SELF).equals(image));
 };
 sweep();

 const before=JSON.parse(current(OLD)),fresh=JSON.parse(current(FRESH));
 assert.equal(before.controls,39);assert.equal(fresh.controls,39);assert.deepEqual(fresh.cases,before.cases);
 assert.equal(fresh.source_helper_sha256,hash(current(HELPER)));assert.equal(fresh.producer_sha256,hash(current(TEST)));
 assert.equal(fresh.private_symbols_invoked,false);assert.equal(fresh.actual_angular_native_or_packed_qualified,false);
 assert.equal(fresh.g11_claim,'not-passed');
 const expected=structuredClone(before.analysis),fixture=row.files.find(item=>item.path==='scripts/ripple-hydration-component-fixture.mjs');
 assert.equal(expected.fixture.sha256,fixture.before_sha256);expected.fixture.sha256=fixture.after_sha256;
 assert.deepEqual(fresh.analysis,expected,'other source route analysis changed');

 const qualify=reference=>{
  const old=row.files.find(item=>item.path===reference?.path);
  if(!old)return null;
  const update=updates.get(old.path);
  if(reference.sha256===old.before_sha256||(update&&reference.sha256===update.before.sha256))return {...currentRefs.get(old.path)};
  return null;
 };
 const assertCurrent=()=>{
  sweep();
  for(const item of fixed){
   const bytes=current(item.path);
   assert.equal(hash(bytes),item.sha256);
   if(item.bytes!==undefined)assert.equal(bytes.length,item.bytes);
  }
  sweep();
 };
 const archivedSource=path=>{
  assert.ok(archived.has(path),'unknown archived native individual source '+path);
  return Buffer.from(archived.get(path));
 };
 const currentDeclarations=path=>[...(updates.get(path)?.declarations??[])];
 assertCurrent();
 return {bound:fixed.map(item=>({...item,bytes:physical(item.path).length})),qualify,routeControls:fresh,
  archivedSource,currentDeclarations,assertCurrent,assertPhysical:sweep,source_scope_only:true,actual_native_or_packed_qualified:false};
}
