/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Exact current main inventory source member, reconstructed from Git data. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {readCheckerOwnerMember} from './checker-owner-source.mjs';
const SELF='scripts/inventory-rc-acceptance-source-successor.mjs',PACKET='compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v1.json';
const PIN='0ca5086955c42abaabbf0ba2c8ed91c12c2e62ec0694a658481d7006982b947b';
const V2='compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v2.json',V2PIN='a25921136321ab375b2f2afa71c9237e615c80bf8967562c8b544a297d461db1';
const V3 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v3.json';
const V3PIN = '1012b19bf8c558735a40572ee9bb66fa656a2a76ab1ff31dfe4fbcbe6c0e9e2b';
const V4 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v4.json';
const V4PIN = 'b0eca61ef549adb4c1ecea9aea943f61e10bf6af5d73a040e1246f7b8d8509fd';
const V5 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v5.json';
const V5PIN = '03161cc76b607d3f1ee23abaf4b5a300e9828819c5bfee14a2288acaf95eac9a';
const V6 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v6.json';
const V6PIN = '7ad7cd63178b3c7d7bbb805dde89eacab01914fc7549445068935b0d96e1ce3d';
const V7 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v7.json';
const V7PIN = '174d0b3210c0ae00564750d0870699f0098f34ff3865e5a10f000a43af99b520';
const V8 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v8.json';
const V8PIN = '315aa3c74d3250cb12643dfee7b7a39f4403525e4dc2dba7b0e175b52b8dfc20';
const V9 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v9.json';
const V9PIN = '4f15149aacc3eebe396c15f8e32d63bb0e9729a40a6fa42d0e87b3862f104ccb';
const V10 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v10.json';
const V10PIN = '2c5ca380522c069ac4622a96007e89baf26a1492a10b1d9fbdd62ed76e9502c0';
const V11 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v11.json';
const V11PIN = 'e77e3f6f804a44fd015e931a2ccee149b00773530eef862762d4c371a02babda';
const V12 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v12.json';
const V12PIN = '89283369b392c70a15e7976320010e732b5c9ea117ebbb997f24c24ad7e1419b';
const V13 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v13.json';
const V13PIN = '2b427ddd6bfa1ad666c890a43599c6e469225989503ca5010461e097760ab35b';
const V14 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v14.json';
const V14PIN = '27ebddb91e8adb856708108e480e859ca536b40b79d28526279dcb44df331208';
const V15 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v15.json';
const V15PIN = '7b1c95bf36338add192af28e82247972cd0fb16ace9b7ae4f6143f6cdc550fe8';
const V16 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v16.json';
const V16PIN = 'a718877b16e002034623b53fd6d0331760a363d226724078c25361e111350c7b';
const V17 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v17.json';
const V17PIN = '9bb0f5295ca24f5a100774fdeb59eaf20c8141ea11003a08a3f925ab2b5750fc';
const V18 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v18.json';
const V18PIN = '80b0acfff83ff0f5ee9ff30dfe08172345bb783d45bb9bc9f99456a47762d1ff';
const V19 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v19.json';
const V19PIN = '82b8c146f9a941473e4ba654b1aaa139244ade205f41e83bf59518f49ff974f5';
const V20 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v20.json';
const V20PIN = '6e66191c1df38e512a33ebbeaf856896f95270d80467bf85fc6f10b429182d33';
const V21 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v21.json';
const V21PIN = '3040402fa5e5c458f08cf52bb892f9d2cfbbcf039b03a384f31dd45ee1a78330';
const V22 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v22.json';
const V22PIN = 'cebb2b8eb8471873577d97e746ab0296cd8745b40be09b739236bfc69d3dbcff';
const V23 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v23.json';
const V23PIN = 'b2b990ebff112ff1ae229ea6e8a3439c1893ee10db41af0833a1db2e3874b321';
const V24 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v24.json';
const V24PIN = '7f1556f0b88b8dc8ae1c721b587b42a27a29c453d9ecfc70e6f2bf6b8836a7f8';
const V25 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v25.json';
const V25PIN = '659ea09851c2fd87da01831d039a1ab33aae96ea9e725c285ce4f723dd993fb2';
const V26 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v26.json';
const V26PIN = '7a072dd8a4dfd92a6160e0dacae3f5bb7872214f7cbcdeb5225cdcdcf79cfe9b';
const V27 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v27.json';
const V27PIN = '742ac444e10c5f399cd4b8acdf4d061a3395a83601fc037683c893ebdfd28a7b';
const V28 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v28.json';
const V28PIN = '4b592bf62d6a455a548cecb85093323007c28ac10350cf4dcc21eb7c58c2b1ab';
const V29 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v29.json';
const V29PIN = '4a41e4afd15eb10d680b5e1fe090d656321058fba5f6ea12f7231c49986e72cf';
const V30 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v30.json';
const V30PIN = 'd24ac7f40fa7ee3c33945b5040fe09829b61aa1c333a7672fe91bb3c8d2a59ed';
const V31 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v31.json';
const V31PIN = 'e532fb392e5e8cd695ee1b1f1996ffc5b21d90c88163c8dde39b1ceab980cdde';
const V32 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v32.json';
const V32PIN = '9997ec4c2b65322cad813e833d63c1cb96ceb3d00265efecfc1f5990aa1b80c7';
const V33 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v33.json';
const V33PIN = '7c44594d38fcce6098f9185d0fc298db3c4159daa45090669e84439fc04bedbe';
const V34 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v34.json';
const V34PIN = '9368e1e34f7eaed7c054692bfc1a4255cf12404f070fbcfc0b0af22bf36230c4';
const V35 = 'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v35.json';
const V35PIN = '762516bc1629e8050c0b2c3d93214a516989aad6a30e724214762f0adb439401';
const image=readFileSync(fileURLToPath(import.meta.url)),hash=raw=>createHash('sha256').update(raw).digest('hex'),equals=Buffer.prototype.equals;
const equal=(a,b)=>Buffer.isBuffer(b)&&Reflect.apply(equals,a,[b]);
function git(root,...args){const env={...process.env,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};for(const k of Object.keys(env))if(k.startsWith('GIT_')&&!['GIT_NO_LAZY_FETCH','GIT_NO_REPLACE_OBJECTS','GIT_TERMINAL_PROMPT'].includes(k))delete env[k];return execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,maxBuffer:2*1024*1024});}
export function inventoryRcAcceptanceSourceSuccessor({root,read}){
 assert.equal(typeof read,'function');const physical=p=>readCheckerOwnerMember(root,p),current=p=>{const actual=physical(p),provided=read(p);assert.ok(equal(actual,provided),'nonphysical inventory rc source '+p);assert.ok(equal(actual,physical(p)),'inventory rc source changed during callback '+p);return actual;};
 assert.ok(equal(physical(SELF),image),'changed loaded inventory rc successor');const raw=physical(PACKET);assert.equal(hash(raw),PIN);const packet=JSON.parse(raw);
 assert.equal(packet.schema_version,1);assert.equal(packet.role,'main-inventory-rc-acceptance-finite-successor');assert.equal(packet.line,'main');assert.equal(packet.old_programs_executed,false);assert.equal(packet.historical_packets_rewritten,false);assert.equal(packet.g11_claim,'not-passed');assert.equal(packet.actual_native_packed_browser_floor_or_full_audit_qualified,false);
 assert.equal(packet.before.path,'scripts/rc_acceptance.py');assert.equal(packet.after.path,packet.before.path);assert.equal(packet.source_member_index,11);
 const sourceRef=packet.inventory_source_packet;assert.equal(sourceRef.path,'compatibility/rc/c04-inventory-owner-inputs.json');assert.equal(sourceRef.sha256,'97db675e4fda1c6dd4a7f056159bd47e2aa963dddb9dff3da1af537ae062d15a');
 const nextRaw=physical(V2);assert.equal(hash(nextRaw),V2PIN);const next=JSON.parse(nextRaw);
 assert.equal(next.schema_version,2);assert.equal(next.role,packet.role);assert.equal(next.line,'main');
 assert.deepEqual(next.previous_epoch,{path:PACKET,sha256:PIN,bytes:raw.length});assert.deepEqual(next.before,packet.after);
 assert.equal(next.old_commit,'7870ef230c0e980d8b58eab81374358142eca065');assert.equal(next.new_commit,'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde');
 assert.equal(next.old_programs_executed,false);assert.equal(next.historical_packets_rewritten,false);assert.equal(next.g11_claim,'not-passed');
 const continuationRefs = [];
 const transitions = [];
 let prior = {path: V2, sha256: V2PIN, bytes: nextRaw.length};
 for (const [path, sha256, version, count] of [[V3, V3PIN, 3, 13], [V4, V4PIN, 4, 1], [V5, V5PIN, 5, 1], [V6, V6PIN, 6, 1], [V7, V7PIN, 7, 1], [V8, V8PIN, 8, 1], [V9, V9PIN, 9, 1], [V10, V10PIN, 10, 1], [V11, V11PIN, 11, 1], [V12, V12PIN, 12, 1], [V13, V13PIN, 13, 1], [V14, V14PIN, 14, 1], [V15, V15PIN, 15, 1], [V16, V16PIN, 16, 1], [V17, V17PIN, 17, 1], [V18, V18PIN, 18, 1], [V19, V19PIN, 19, 1], [V20, V20PIN, 20, 1], [V21, V21PIN, 21, 1], [V22, V22PIN, 22, 1], [V23, V23PIN, 23, 1], [V24, V24PIN, 24, 1], [V25, V25PIN, 25, 1], [V26, V26PIN, 26, 1], [V27, V27PIN, 27, 1], [V28, V28PIN, 28, 1], [V29, V29PIN, 29, 1], [V30, V30PIN, 30, 1], [V31, V31PIN, 31, 1], [V32, V32PIN, 32, 1], [V33, V33PIN, 33, 3], [V34, V34PIN, 34, 1], [V35, V35PIN, 35, 1]]) {
  const data = physical(path);
  assert.equal(hash(data), sha256);
  const descriptor = JSON.parse(data);
  assert.equal(descriptor.schema_version, version);
  assert.equal(descriptor.line, 'main');
  assert.equal(descriptor.role, packet.role);
  assert.equal(descriptor.old_programs_executed, false);
  assert.equal(descriptor.historical_packets_rewritten, false);
  assert.equal(descriptor.g11_claim, 'not-passed');
  assert.deepEqual(descriptor.previous_epoch, prior);
  assert.equal(descriptor.transitions.length, count);
  transitions.push(...descriptor.transitions);
  prior = {path, sha256, bytes: data.length};
  continuationRefs.push(prior);
 }
 const acceptancePath = packet.before.path;
 const history = git(root, 'log', '--first-parent', '--reverse', '--format=%H',
   next.new_commit + '..HEAD', '--', acceptancePath).toString().trim().split('\n');
 assert.deepEqual(history, transitions.map(transition => transition.source_commit));
 let accepted = next.after;
 for (const {source_parent: parent, source_commit: commit, after: ref} of transitions) {
  assert.equal(git(root, 'rev-parse', commit + '^1').toString().trim(), parent);
  assert.equal(ref.path, acceptancePath);
  const predecessor = git(root, 'show', parent + ':' + acceptancePath);
  const successor = git(root, 'show', commit + ':' + acceptancePath);
  for (const [bytes, expected] of [[predecessor, accepted], [successor, ref]]) {
   assert.equal(hash(bytes), expected.sha256);
   assert.equal(bytes.length, expected.bytes);
  }
  accepted = ref;
 }

 const bound=[{path:SELF,sha256:hash(image),bytes:image.length},{path:PACKET,sha256:PIN,bytes:raw.length},{path:V2,sha256:V2PIN,bytes:nextRaw.length},...continuationRefs,{...sourceRef},{...accepted},...next.receipts];
 const sweep=()=>{for(const ref of bound){const bytes=physical(ref.path);assert.equal(hash(bytes),ref.sha256,'changed physical inventory rc successor '+ref.path);assert.equal(bytes.length,ref.bytes);}assert.ok(equal(physical(SELF),image));};
 sweep();const source=JSON.parse(physical(sourceRef.path));assert.deepEqual(source.source_members[packet.source_member_index],packet.before);
 for(const c of [packet.old_commit,packet.new_commit])assert.match(c,/^[0-9a-f]{40}$/);
 assert.equal(git(root,'rev-parse',packet.new_commit+'^').toString().trim(),packet.old_commit);
 const before=git(root,'show',packet.old_commit+':'+packet.before.path),after=git(root,'show',packet.new_commit+':'+packet.after.path);
 for(const [bytes,ref] of [[before,packet.before],[after,packet.after]]){assert.equal(hash(bytes),ref.sha256);assert.equal(bytes.length,ref.bytes);}
 let cursor=0;const parts=[];for(const edit of packet.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);assert.equal(typeof edit.before,'string');assert.equal(typeof edit.after,'string');const old=Buffer.from(edit.before);assert.ok(equal(before.subarray(edit.offset,edit.offset+old.length),old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}assert.ok(equal(Buffer.concat([...parts,before.subarray(cursor)]),after),'inventory rc literal replay differs');
 const nextBefore=git(root,'show',next.old_commit+':'+next.before.path),nextAfter=git(root,'show',next.new_commit+':'+next.after.path);
 assert.ok(equal(nextBefore,after));assert.equal(hash(nextAfter),next.after.sha256);assert.equal(nextAfter.length,next.after.bytes);
 cursor=0;const nextParts=[];for(const edit of next.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=nextBefore.length);assert.equal(typeof edit.before,'string');assert.equal(typeof edit.after,'string');const old=Buffer.from(edit.before);assert.ok(equal(nextBefore.subarray(edit.offset,edit.offset+old.length),old));nextParts.push(nextBefore.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}assert.ok(equal(Buffer.concat([...nextParts,nextBefore.subarray(cursor)]),nextAfter),'inventory rc v2 literal replay differs');
 const assertCurrent=()=>{sweep();for(const ref of bound){const bytes=current(ref.path);assert.equal(hash(bytes),ref.sha256);assert.equal(bytes.length,ref.bytes);}sweep();};
 const acceptedReferences = [packet.before, packet.after, next.after, ...transitions.map(transition => transition.after)];
 const qualify = ref => {
  if (ref?.path !== acceptancePath) return null;
  const old = acceptedReferences.find(item => ref.sha256 === item.sha256);
  assert.ok(old, 'unknown inventory rc source reference');
  if (ref.bytes !== undefined) assert.equal(ref.bytes, old.bytes);
  return {...ref, sha256: accepted.sha256, ...(ref.bytes === undefined ? {} : {bytes: accepted.bytes})};
 };
 assertCurrent();return {bound:structuredClone(bound),qualify,assertCurrent,assertPhysical:sweep};
}
