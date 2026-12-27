/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
const SELF='scripts/dialog-focus-finite-source-successor.mjs';
const PACKET='compatibility/rc/parent-dialog-focus-finite-source-successor-v5.json';
const ROSTER='compatibility/rc/parent-dialog-focus-authored-use-successor-v5.json';
const PEER_PREFIX='node_modules/@angular/core/types/';
const SOURCE_PINS={'21.x':'74890ca9a672ac9ce3114087447c7117eea0502bfac1a96d54b1ac4e327caa51',main:'c7a93f8d17e3aafb5e93297bcb4af98ba9df4d1bb88c1841fc1c7eeb4434b733'};
const ROSTER_PINS={'21.x':'9c967f9246bf68cc5e599e6a4fc12c3d8cce40018fe426f1d8db53127f01d956',main:'d244b2cacae1ac2c90898ab76f2f399eb734d2b49c07759ff14424df0cf2d3d4'};
/** Later exact committed edits. The v5 packet and roster stay the unchanged historical record. */
const CONTINUATIONS={'21.x':[
 {path: 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts',
  source_parent: '35bc4bfd11e41076e3bee55dcfb8c105a5c68b2b',
  source_commit: '8c6da91f59cb5f90c006536e1fed669dece3ab8b',
  before: {path: 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts', sha256: 'c413b76dfa611d3eaabcc38446861161f134d63f9427f29a61fc175963827fdd', bytes: 17839, git_blob: '7a38f04c79ecb0c9d6fd783ac5e79927b280071c'},
  after: {path: 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts', sha256: '3a308cbb8507cb061e7871cc2c5ed9f3259dc1351184c613384b60e49b789e81', bytes: 18608, git_blob: '03492915d843fa6aa81207b3a8b21fc2b3bfba34'},
  edits: [
   {offset: 14377, before: 'focus', after: '() => {\n        focus();\n        if (initial && !this._legacyFocusDestroyed && this._legacyPendingOpenedTime !== null) {\n          const totalTime = this._legacyPendingOpenedTime;\n          this._legacyPendingOpenedTime = null;\n          // onStable runs outside the zone, but afterOpened observers expect to be inside it.\n          this._ngZone.run(() => this._animationStateChanged.next({state: \'opened\', totalTime}));\n        }\n      }'},
   {offset: 16273, before: '', after: '    // Noop motion finishes in a microtask, before the opening zone turn becomes stable.\n    // A stable zone may not run another turn, so never wait for one there.\n    const waitingForZone = !this._config.delayFocusTrap && !this._ngZone.isStable\n      && this._legacyPendingInitialZoneSubscription?.closed === false;\n'},
   {offset: 16312, before: '', after: ' || waitingForZone'},
  ]}
],main:[]};
const hash=b=>createHash('sha256').update(b).digest('hex'),blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const image=readFileSync(fileURLToPath(import.meta.url));
const same=(a,b)=>Buffer.isBuffer(b)&&Buffer.prototype.equals.call(a,b);
export const dialogFocusFiniteLoadedImage=Object.freeze({path:SELF,sha256:hash(image),bytes:image.length});
function historical(root,commit,path){
 assert.match(commit,/^[0-9a-f]{40}$/);
 const env={...process.env,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};
 for(const key of Object.keys(env))if(key.startsWith('GIT_')&&!['GIT_NO_LAZY_FETCH','GIT_NO_REPLACE_OBJECTS','GIT_TERMINAL_PROMPT'].includes(key))delete env[key];
 return execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',commit+':'+path],{cwd:root,env,maxBuffer:2*1024*1024});
}
function publicDeclaration(body,pattern,symbol){
 const at=body.search(pattern);assert.ok(at>=0,'missing minimum declaration '+symbol);
 const opening=body.lastIndexOf('/**',at),closing=body.lastIndexOf('*/',at);
 assert.ok(opening>=0&&closing>opening,'missing declaration documentation '+symbol);
 const doc=body.slice(opening,closing);assert.match(doc,/@publicApi\b/);
 assert.doesNotMatch(doc,/@deprecated\b|@docs-private\b/);
}
export function dialogFocusFiniteSourceSuccessor({root,read,line}){
 assert.ok(line==='21.x'||line==='main');assert.equal(typeof read,'function');
 const physical=p=>p.startsWith(PEER_PREFIX)?readFileSync(join(root,p)):readEvidenceMember(root,p),version=JSON.parse(physical('projects/ngx-material-legacy/package.json')).version;
 assert.equal(line,version.startsWith('21.')?'21.x':version.startsWith('22.')?'main':null);
 assert.ok(same(physical(SELF),image),'changed loaded focus successor');
 const sourceRaw=physical(PACKET),rosterRaw=physical(ROSTER);
 assert.equal(hash(sourceRaw),SOURCE_PINS[line]);assert.equal(hash(rosterRaw),ROSTER_PINS[line]);
 const packet=JSON.parse(sourceRaw),roster=JSON.parse(rosterRaw),rows=packet.branches[line].transitions,delta=roster.branches[line];
 assert.equal(packet.schema_version,1);assert.equal(packet.role,'finite-dialog-focus-current-source-successor');assert.equal(packet.source_scope_only,true);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.canonical_admission_granted,false);assert.equal(packet.g11_claim,'not-passed');
 assert.equal(roster.schema_version,1);assert.equal(roster.role,'finite-dialog-focus-authored-use-successor');assert.equal(roster.source_scope_only,true);assert.equal(roster.g11_claim,'not-passed');assert.equal(roster.review.status,'reviewed');assert.equal(roster.review.conclusion,'stable-public-peer');
 const v4source={path:'compatibility/rc/parent-select-dialog-menu-snack-d61-menu-finite-source-v4.json',sha256:'f8f9423c7dff2ffd5ee72fa812f137bb5db8e59a4b88b7c1868086e3bdb28777',bytes:112277};
 const v4roster={path:'compatibility/rc/parent-dialog-menu-snack-d61-menu-authored-use-successor-v4.json',sha256:'67861dc8b64cdfcd7f9792065b755084a51e25490bab46c6f71ac6b47d122e35',bytes:301398};
 assert.deepEqual(packet.previous_packet,v4source);assert.deepEqual(roster.previous_packet,v4roster);
 assert.deepEqual(rows.map(r=>r.path),['projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts','projects/ngx-material-legacy/legacy-dialog/dialog-container.ts']);
 const continuations=CONTINUATIONS[line],images=new Map(rows.map(r=>[r.path,[r.before,r.after]]));
 for(const row of continuations){const chain=images.get(row.path);assert.ok(chain,'unowned focus continuation');assert.deepEqual(row.before,chain.at(-1),'detached focus continuation');assert.ok(chain.every(image=>image.sha256!==row.after.sha256),'repeated focus image');chain.push(row.after);}
 const bound=[{path:SELF,sha256:hash(image),bytes:image.length},{path:PACKET,sha256:SOURCE_PINS[line],bytes:sourceRaw.length},{path:ROSTER,sha256:ROSTER_PINS[line],bytes:rosterRaw.length},v4source,v4roster,...rows.map(r=>{const {path,sha256,bytes}=images.get(r.path).at(-1);return {path,sha256,bytes};}),...delta.core_declarations];
 assert.equal(new Set(bound.map(r=>r.path)).size,bound.length);
 for(const ref of [v4source,v4roster]){const bytes=physical(ref.path);assert.equal(hash(bytes),ref.sha256);assert.equal(bytes.length,ref.bytes);}
 for(const row of [...rows,...continuations]){
  assert.equal(row.before.path,row.path);assert.equal(row.after.path,row.path);
  const before=historical(root,row.source_parent,row.path),after=historical(root,row.source_commit,row.path);
  assert.equal(hash(before),row.before.sha256);assert.equal(before.length,row.before.bytes);assert.equal(blob(before),row.before.git_blob);
  let cursor=0;const chunks=[];
  for(const edit of row.edits){assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor);const old=Buffer.from(edit.before);assert.ok(same(before.subarray(edit.offset,edit.offset+old.length),old));chunks.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}
  chunks.push(before.subarray(cursor));const result=Buffer.concat(chunks);assert.ok(same(result,after),'focus transform differs from committed edit');assert.equal(hash(result),row.after.sha256);assert.equal(result.length,row.after.bytes);assert.equal(blob(result),row.after.git_blob);
 }
 assert.equal(delta.core_version,line==='21.x'?'21.2.23':'22.1.7');
 assert.equal(JSON.parse(readFileSync(join(root,'node_modules/@angular/core/package.json'))).version,delta.core_version);
 const declarations=new Map();for(const ref of delta.core_declarations){assert.ok(ref.path.startsWith('node_modules/@angular/core/types/')&&ref.path.endsWith('.d.ts'));const bytes=readFileSync(join(root,ref.path));assert.equal(hash(bytes),ref.sha256);assert.equal(bytes.length,ref.bytes);declarations.set(ref.path.split('/').at(-1),bytes.toString());}
 const core=declarations.get('core.d.ts'),discovery=declarations.get(line==='21.x'?'_discovery-chunk.d.ts':'_debug_node-chunk.d.ts'),di=declarations.get('_chrome_dev_tools_performance-chunk.d.ts');
 assert.ok(core&&discovery&&di);publicDeclaration(core,/declare function afterNextRender<E/, 'afterNextRender');publicDeclaration(discovery,/interface AfterRenderRef\s*\{/, 'AfterRenderRef');publicDeclaration(discovery,/declare class ApplicationRef\s*\{/, 'ApplicationRef');publicDeclaration(di,/declare abstract class Injector\s*\{/, 'Injector');
 assert.match(core,/mixedReadWrite\?:/);const options=core.match(/interface AfterRenderOptions\s*\{[^}]*\}/s)?.[0];assert.ok(options);assert.match(options,/manualCleanup\?: boolean;/);assert.match(options,/injector\?: Injector;/);assert.match(discovery,/interface AfterRenderRef\s*\{[^}]*destroy\(\): void;/s);
 for(const symbol of ['afterNextRender','AfterRenderRef','ApplicationRef','Injector'])assert.match(core,new RegExp('export \\{[^}]*\\b'+symbol+'\\b'));
 assert.equal(delta.source_files,532);assert.equal(delta.previous_uses,1966);assert.equal(delta.current_uses,1970);assert.equal(delta.changed_uses.length,45);assert.equal(delta.added_uses.length,4);assert.deepEqual(delta.removed_uses,[]);
 assert.deepEqual(delta.added_uses.map(r=>r.symbol).sort(),['AfterRenderRef','ApplicationRef','Injector','afterNextRender'].sort());
 const sweep=()=>{for(const ref of bound){const b=physical(ref.path);assert.equal(hash(b),ref.sha256,'changed physical focus member '+ref.path);assert.equal(b.length,ref.bytes);}assert.ok(same(physical(SELF),image));};
 let active=false;const assertCurrent=()=>{assert.equal(active,false,'reentrant focus successor');active=true;try{sweep();for(const ref of bound){const b=physical(ref.path);if(!ref.path.startsWith(PEER_PREFIX)){assert.ok(same(b,read(ref.path)),'nonphysical focus input '+ref.path);sweep();assert.ok(same(b,physical(ref.path)),'focus input changed during callback '+ref.path);}else{sweep();}}sweep();}finally{active=false;}};
 const select=(ref,side)=>{const chain=images.get(ref?.path);if(!chain)return null;sweep();const chosen=chain.find(r=>r.sha256===ref.sha256);assert.ok(chosen,'unknown focus predecessor');if(ref.bytes!==undefined)assert.equal(ref.bytes,chosen.bytes);const target=side==='after'?chain.at(-1):chain[0];return {...ref,sha256:target.sha256,...(ref.bytes===undefined?{}:{bytes:target.bytes})};};
 assertCurrent();return {bound:structuredClone(bound),packet:structuredClone(packet),continuations:structuredClone(continuations),roster:structuredClone(roster),delta:structuredClone(delta),qualify:ref=>select(ref,'after'),historicalReference:ref=>select(ref,'before'),assertCurrent,assertPhysical:sweep};
}
