/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {readFileSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual,types} from 'node:util';
import {spawnSync,execFileSync} from 'node:child_process';
import {createOrdinaryDensityGateContext} from './sass-ordinary-density-gate.mjs';
import {createCurrentSpinnerSnackContract} from './current-sass-spinner-snack-contract.mjs';
const root=dirname(dirname(fileURLToPath(import.meta.url))),self=readFileSync(new URL(import.meta.url)), hashes={'21.x':'1a3ad05466e55fe0b5779a9d38956871b2759a1e1d1c34e4f42e8dfb30234b42',main:'f746c5da35afa3a4cfe124026bd908768402c9b668fe4ec3def38fee922250d6'},sha=b=>createHash('sha256').update(b).digest('hex');
function continueSelectDensitySources(result, densityPaths, env) {
 const git = (...args) => execFileSync('git', [
  '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0', ...args,
 ], {cwd: root, env});
 const transitions = [
  ['083074b97170d59ad268baaae16e9919f0c46444', '00ed37eb19006d00fdfa6efc51beceba635c0533', [
   ['dff33623b5f7eb91c3863b6af7a1cefb78a3f0549f11f70342ee6b80f4a093e0', 25040],
   ['c008d929a06618c4d1f4f092ffdb7a0a6c324e82f36e1a6f3d92797362382af7', 22415],
  ]],
  ['29cb5aa0bd805162d02aa6096e79ddbee6c96cd9', '8048f3ffa71d7d627f09508fdd7e1cfb7562be1d', [
   ['1a14b1b67132c59b88b328bff5aa52c5244af42fce4ac2f6f5920122bab6ff3c', 26375],
   ['6df0f2a95c029f5dcd2edb871be52f292a6d05b9e9572450381b9199d440411f', 23752],
  ]],
 ];
 for (const [parent, commit, identities] of transitions) {
  if (git('rev-list', '--parents', '-n', '1', commit).toString().trim() !== commit + ' ' + parent) {
   throw Error('ordered density source parent');
  }
  git('merge-base', '--is-ancestor', commit, 'HEAD');
  for (const [index, path] of densityPaths.entries()) {
   const before = git('show', parent + ':' + path);
   const after = git('show', commit + ':' + path);
   const [sha256, bytes] = identities[index];
   if (!isDeepStrictEqual(result.get(path), {path, sha256: sha(before), bytes: before.length}) ||
       sha(after) !== sha256 || after.length !== bytes) {
    throw Error('ordered density source transition ' + path);
   }
   result.set(path, {path, sha256, bytes});
  }
 }
}
function successors(line,manifest){
 if(line!=='main')return new Map();const path=join(root,'fixtures/sass/ordered-aggregate-source-successor.json');for(const p of [join(root,'fixtures'),join(root,'fixtures/sass'),path])if(lstatSync(p).isSymbolicLink())throw Error('linked successor packet');const raw=readFileSync(path);if(sha(raw)!=='a0be2676905a677fab5e470880226449ea425de226c7312fb64f0f9fe6827fbd'||raw.length!==2268)throw Error('successor packet changed');
 const packet=JSON.parse(raw),names=['scripts/sass-ordered-aggregate-contract.mjs','scripts/sass_ordered_aggregate_admission.py','scripts/sass-ordinary-density-gate.mjs','scripts/sass_ordinary_density_gate.py'];if(packet.schema_version!==1||packet.role!=='main-ordered-aggregate-exact-source-successor'||packet.source_parent!=='42d02491648097656ccb3c590dbaaea066c3e603'||packet.base_commit!=='8baa761eca624c9d71293c3d31750a2b3fdeebf0'||packet.scope_only!==true||!isDeepStrictEqual(packet.updates.map(x=>x.path),names))throw Error('successor scope');
 const env={PATH:toolPath,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_LAZY_FETCH:'1'},result=new Map();
 if(execFileSync('git',['--version'],{env,encoding:'utf8'}).trim()!=='git version 2.55.0')throw Error('pinned Git 2.55.0 required');
 for(const row of packet.updates){const old=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',packet.source_parent+':'+row.path],{cwd:root,env}),entry=manifest.files.find(x=>x.path===row.path);if(!isDeepStrictEqual(entry,row.before)||sha(old)!==row.before.sha256||old.length!==row.before.bytes||row.after.path!==row.path)throw Error('successor preimage');if(row.after_git){if(row.after_git!==packet.base_commit)throw Error('successor commit');const now=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',row.after_git+':'+row.path],{cwd:root,env});if(sha(now)!==row.after.sha256||now.length!==row.after.bytes)throw Error('successor afterimage');}result.set(row.path,row.after);}
 const vpath=join(root,'fixtures/sass/ordered-aggregate-density-source-successor.json');if(lstatSync(vpath).isSymbolicLink())throw Error('linked density successor');const vraw=readFileSync(vpath);if(sha(vraw)!=='c2dcadcd39eb9e97cfb42d39043aa43b68ba8ef440f6621e23cf9a7a94fe09f6'||vraw.length!==22536)throw Error('density successor changed');const v=JSON.parse(vraw);if(v.schema_version!==1||v.role!=='main-ordered-aggregate-current-density-source-successor'||v.line!=='main'||v.source_scope_only!==true||!isDeepStrictEqual(v.previous_packet,{path:'fixtures/sass/ordered-aggregate-source-successor.json',sha256:sha(raw),bytes:raw.length})||!isDeepStrictEqual(v.updates.map(r=>r.path),names.slice(2)))throw Error('density successor scope');for(const row of v.updates){if(!isDeepStrictEqual(result.get(row.path),row.before))throw Error('density successor predecessor');const before=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',packet.base_commit+':'+row.path],{cwd:root,env});if(sha(before)!==row.before.sha256||before.length!==row.before.bytes)throw Error('density predecessor changed');let at=0,parts=[];for(const e of row.edits){if(!isDeepStrictEqual(Object.keys(e).sort(),['after','before','offset'])||!Number.isSafeInteger(e.offset)||e.offset<at)throw Error('density edit');const old=Buffer.from(e.before);if(!before.subarray(e.offset,e.offset+old.length).equals(old))throw Error('density literal');parts.push(before.subarray(at,e.offset),Buffer.from(e.after));at=e.offset+old.length;}const after=Buffer.concat([...parts,before.subarray(at)]);if(sha(after)!==row.after.sha256||after.length!==row.after.bytes)throw Error('density afterimage');result.set(row.path,row.after);}
 const wpath=join(root,'fixtures/sass/ordered-aggregate-density-resource-successor-v2.json');if(lstatSync(wpath).isSymbolicLink())throw Error('linked resource successor');const wraw=readFileSync(wpath);if(sha(wraw)!=='9e50df5f927dcdd529f3868a4a98a331d66afb380f4ab4e9d59d777954ff0bd0'||wraw.length!==10530)throw Error('resource successor packet');const w=JSON.parse(wraw);if(w.schema_version!==1||w.role!=='main-ordered-density-resource-source-continuation'||w.line!=='main'||w.source_parent!=='c2c58388e0777e580fd76234b57c271de0cb4115'||w.source_scope_only!==true||w.artifact_or_audit_admission_granted!==false||!isDeepStrictEqual(w.previous_packet,{path:'fixtures/sass/ordered-aggregate-density-source-successor.json',sha256:sha(vraw),bytes:vraw.length})||!isDeepStrictEqual(w.updates.map(r=>r.path),names.slice(2)))throw Error('resource successor scope');execFileSync('git',['--no-replace-objects','merge-base','--is-ancestor',w.source_parent,'HEAD'],{cwd:root,env});for(const row of w.updates){if(!isDeepStrictEqual(result.get(row.path),row.before))throw Error('resource predecessor');const before=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',w.source_parent+':'+row.path],{cwd:root,env});if(sha(before)!==row.before.sha256||before.length!==row.before.bytes)throw Error('resource predecessor image');let at=0,parts=[];for(const e of row.edits){if(!isDeepStrictEqual(Object.keys(e).sort(),['after','before','offset'])||!Number.isSafeInteger(e.offset)||e.offset<at||e.offset>before.length)throw Error('resource successor edit');const old=Buffer.from(e.before);if(!before.subarray(e.offset,e.offset+old.length).equals(old))throw Error('resource successor literal');parts.push(before.subarray(at,e.offset),Buffer.from(e.after));at=e.offset+old.length;}const after=Buffer.concat([...parts,before.subarray(at)]);if(row.after.path!==row.path||sha(after)!==row.after.sha256||after.length!==row.after.bytes)throw Error('resource successor afterimage');result.set(row.path,row.after);}
 const xpath=join(root,'fixtures/sass/ordered-aggregate-density-696-source-successor.json');if(lstatSync(xpath).isSymbolicLink())throw Error('linked 696 successor');const xraw=readFileSync(xpath);if(sha(xraw)!=='152c62810453a0224d7655e82be5c9c52346b52b47b651e769a413ec2a6e738f'||xraw.length!==1442)throw Error('696 successor packet');const x=JSON.parse(xraw);if(x.schema_version!==1||x.role!=='main-ordered-density-696-source-continuation'||x.line!=='main'||x.source_parent!=='ae9e395e2fa36afcabfd9461ddf42bcff4d79071'||x.source_commit!=='696e434b94a9711b5262b28e6ec6ccea7d4a036b'||x.source_scope_only!==true||x.artifact_or_audit_admission_granted!==false||!isDeepStrictEqual(x.previous_packet,{path:'fixtures/sass/ordered-aggregate-density-resource-successor-v2.json',sha256:sha(wraw),bytes:wraw.length})||!isDeepStrictEqual(x.updates.map(r=>r.path),names.slice(2)))throw Error('696 successor scope');execFileSync('git',['--no-replace-objects','merge-base','--is-ancestor',x.source_commit,'HEAD'],{cwd:root,env});for(const row of x.updates){if(!isDeepStrictEqual(result.get(row.path),row.before)||row.after.path!==row.path)throw Error('696 predecessor');for(const [rev,image] of [[x.source_parent,row.before],[x.source_commit,row.after]]){const bytes=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',rev+':'+row.path],{cwd:root,env});if(sha(bytes)!==image.sha256||bytes.length!==image.bytes)throw Error('696 image');}result.set(row.path,row.after);}
 const ypath=join(root,'fixtures/sass/ordered-aggregate-consumer-1bf-source-successor.json');if(lstatSync(ypath).isSymbolicLink())throw Error('linked consumer successor');const yraw=readFileSync(ypath);if(sha(yraw)!=='3873207eed3ac551f54904d1eaf6284d8ac57f462a6afb37564a244135be20fd'||yraw.length!==1478)throw Error('consumer successor packet');const y=JSON.parse(yraw);if(y.schema_version!==1||y.role!=='main-ordered-aggregate-consumer-source-continuation'||y.line!=='main'||y.source_parent!=='3ac10c5438c5636504f7dd909bf7c50387c649d7'||y.source_commit!=='1bf13daaa006c43d73897011b1966fab1432f010'||y.source_scope_only!==true||y.artifact_or_audit_admission_granted!==false||!isDeepStrictEqual(y.previous_packet,{path:'fixtures/sass/ordered-aggregate-density-696-source-successor.json',sha256:sha(xraw),bytes:xraw.length})||!isDeepStrictEqual(y.updates.map(r=>r.path),names.slice(0,2)))throw Error('consumer successor scope');const parent=execFileSync('git',['--no-replace-objects','rev-list','--parents','-n','1',y.source_commit],{cwd:root,env,encoding:'utf8'}).trim();if(parent!==y.source_commit+' '+y.source_parent)throw Error('consumer commit parent');execFileSync('git',['--no-replace-objects','merge-base','--is-ancestor',y.source_commit,'HEAD'],{cwd:root,env});for(const row of y.updates){if(!isDeepStrictEqual(result.get(row.path),row.before)||row.after.path!==row.path)throw Error('consumer predecessor');for(const [rev,image] of [[y.source_parent,row.before],[y.source_commit,row.after]]){const bytes=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',rev+':'+row.path],{cwd:root,env});if(sha(bytes)!==image.sha256||bytes.length!==image.bytes)throw Error('consumer image');}result.set(row.path,row.after);}
 const runtimePath=join(root,'fixtures/sass/main-ordered-aggregate-runtime-source-continuation-v1.json');
 if(lstatSync(runtimePath).isSymbolicLink())throw Error('linked ordered runtime continuation');
 const runtimeRaw=readFileSync(runtimePath);
 if(runtimeRaw.length!==6167||sha(runtimeRaw)!=='0c7cb5449b5454cf827d42d4105adf885ae24d2a26683ea257f9fa92309608a9')
  throw Error('ordered runtime continuation identity');
 const runtime=JSON.parse(runtimeRaw);
 if(runtime.schema_version!==1||runtime.line!=='main'||!runtime.source_only||runtime.artifact_or_audit_admission_granted!==false||
    runtime.role!=='current-main-ordered-aggregate-runtime-source-continuation'||runtime.prior.sha256!==sha(yraw))
  throw Error('ordered runtime continuation scope');
 const git=(...args)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env});
 const applyRuntimeStep=(path,step,{before,after})=>{
  const previous=result.get(path)??manifest.files.find(row=>row.path===path);
  if(path!==before.path||path!==after.path||!isDeepStrictEqual(previous,before))
   throw Error('ordered runtime continuation predecessor');
  for(const [revision,ref] of [[step.parent,before],[step.commit,after]]){
   const bytes=git('show',revision+':'+path);
   if(sha(bytes)!==ref.sha256||bytes.length!==ref.bytes)throw Error('ordered runtime continuation bytes');
  }
  result.set(path,after);
 };
 runtime.steps.push({
  "parent": "665d4f2b3f907b9a94508c5bdce253afa9a22751",
  "commit": "32ffb867e5fe2bbac867d6e97b33e3f132122914",
  "updates": [
    {
      "path": "scripts/sass-ordered-aggregate-contract.mjs",
      "before": {
        "path": "scripts/sass-ordered-aggregate-contract.mjs",
        "sha256": "c156444de4c6c8ccc21df588d00d2127a483c592071bc0e5411c0b19b6f8148a",
        "bytes": 5989
      },
      "after": {
        "path": "scripts/sass-ordered-aggregate-contract.mjs",
        "sha256": "a172dd4f375a0e1e977f4bda590b1860c6ce64037470b4697c90eaba087f4e5f",
        "bytes": 5989
      }
    },
    {
      "path": "scripts/sass_ordered_aggregate_admission.py",
      "before": {
        "path": "scripts/sass_ordered_aggregate_admission.py",
        "sha256": "c3e39f39a63e4a51aaef7a0d0e7feb45a5dabc501b6716c9e3a0f09e35532ecf",
        "bytes": 18721
      },
      "after": {
        "path": "scripts/sass_ordered_aggregate_admission.py",
        "sha256": "44e73c60801307fa3db98149191e58b97fdd2b3985f4bcd8ca8b314e57228cd5",
        "bytes": 18721
      }
    }
  ]
});
 for(const step of runtime.steps){
  if(git('rev-list','--parents','-n','1',step.commit).toString().trim()!==step.commit+' '+step.parent||
     !isDeepStrictEqual(step.updates.map(row=>row.path),names.slice(0,2)))throw Error('ordered runtime continuation membership');
  for(const row of step.updates)applyRuntimeStep(row.path,step,row);
 }
 for(const path of names.slice(0,2)){
  const actual=git('log','--format=%H','--reverse',y.source_commit+'..HEAD','--',path).toString().trim().split('\n');
  if(!isDeepStrictEqual(actual,runtime.steps.map(step=>step.commit)))throw Error('ordered runtime continuation history');
 }
 continueSelectDensitySources(result, names.slice(2), env);
 const dependencyPaths=['scripts/sass-expected-snapshot-engine.mjs',...names.slice(2)];
 if(!isDeepStrictEqual(runtime.dependency_programs.map(row=>row.path),dependencyPaths))
  throw Error('ordered runtime dependency membership');
 let prior={path:'fixtures/sass/main-ordered-aggregate-runtime-source-continuation-v1.json',sha256:sha(runtimeRaw),bytes:runtimeRaw.length};
 const densityContinuations=[
  ['fixtures/sass/main-ordered-aggregate-density-reader-continuation-v1.json', '70b4e7e012972ca739ade61fa8ae2cc1ba32e430e3e55078765e941c355315c3', 1423],
  ['fixtures/sass/main-ordered-aggregate-density-reader-continuation-v2.json', '6203b0c5537a1d737ac49de04fa7cd0da30d6e889fbc63c063204e72e4415133', 1423],
  ['fixtures/sass/main-ordered-aggregate-density-reader-continuation-v3.json', '9fc90da80e46ae63bef3b7aa284c97db5a2e9558d67409370f610a6772bdf5bd', 1423],
  ['fixtures/sass/main-ordered-aggregate-density-reader-continuation-v4.json', '1a2f55f165a3308a249e8773c0e4d6fb4ebc18ba7f638c973db574fc3705de83', 1423],
  ['fixtures/sass/main-ordered-aggregate-density-reader-continuation-v5.json', '68df2c1036e608447a24542aa8651063569554298bb2c0ed18fd0fa684139e1a', 1423],
  ['fixtures/sass/main-ordered-aggregate-density-reader-continuation-v6.json', '91f71694c2c9856a1ee4067216c0fc3aaedba8b0c3de75cee39697e98d35035d', 1423],
  ['fixtures/sass/main-ordered-aggregate-density-reader-continuation-v7.json', '33bbab0480e48ecc4d195395e5d543386046f9b51e35709389bf5308d56376aa', 1423],
 ];
 for(const [path,sha256,bytes] of densityContinuations){
  const location=join(root,path);
  if(lstatSync(location).isSymbolicLink())throw Error('linked ordered density reader continuation');
  const raw=readFileSync(location);
  if(raw.length!==bytes||sha(raw)!==sha256)throw Error('ordered density reader continuation identity');
  const density=JSON.parse(raw);
  if(density.schema_version!==1||density.line!=='main'||density.role!=='main-ordered-aggregate-density-reader-continuation'||
     density.source_only!==true||density.artifact_or_audit_admission_granted!==false||!isDeepStrictEqual(density.prior,prior)||
     !isDeepStrictEqual(density.updates.map(row=>row.path),names.slice(2)))
   throw Error('ordered density reader continuation scope');
  for(const [index,{before,after}] of density.updates.entries()){
   runtime.dependency_programs[index+1].steps.push({parent:density.parent,commit:density.commit,before,after});
  }
  prior={path,sha256,bytes};
 }
 for(const {path,base,steps} of runtime.dependency_programs){
  const actual=git('log','--format=%H','--reverse',base+'..HEAD','--',path).toString().trim().split('\n');
  if(!isDeepStrictEqual(actual,steps.map(step=>step.commit)))throw Error('ordered runtime dependency history');
  for(const step of steps){
   if(git('rev-list','--parents','-n','1',step.commit).toString().trim()!==step.commit+' '+step.parent)
    throw Error('ordered runtime dependency parent');
   applyRuntimeStep(path,step,step);
  }
 }
 for(const p of [join(root,'scripts'),join(root,'scripts/sass-aggregate-source-successor-v2.mjs')])if(lstatSync(p).isSymbolicLink())throw Error('linked successor helper');if(sha(readFileSync(join(root,'scripts/sass-aggregate-source-successor-v2.mjs')))!=='6fc8011a7f644ee93a597f9e71c0387784e3148d20c779aabf6630986fb693e0')throw Error('successor helper changed');return result;
}
function check(line){if(!readFileSync(new URL(import.meta.url)).equals(self))throw Error('guard changed');const raw=readFileSync(join(root,'fixtures/sass/ordered-button-proof-inputs.json'));if(sha(raw)!==hashes[line])throw Error('manifest changed');const m=JSON.parse(raw);if(m.schema_version!==1||!Array.isArray(m.files)||new Set(m.files.map(x=>x.path)).size!==m.files.length)throw Error('manifest invalid');const updates=successors(line,m);
 for(const original of m.files){const e=updates.get(original.path)||original;let p=root;for(const part of e.path.split('/')){if(!part||part==='.'||part==='..')throw Error('invalid path');p=join(p,part);if(lstatSync(p).isSymbolicLink())throw Error('linked input')}const b=readFileSync(p);if(b.length!==e.bytes||sha(b)!==e.sha256)throw Error('input changed');}}
const toolPath=process.env.PATH||'';
const expectedSha=b=>createHash('sha256').update(b).digest('hex'),expectedEngineHash='f401d526a6a3d2f9355e85ba390ebbe093ce2289cf3c7e182aa123d9fc51053d';
function expectedPlain(v){
 if(v===null||['string','boolean'].includes(typeof v))return v;
 if(typeof v==='number'){if(!Number.isSafeInteger(v))throw Error('number');return v;}
 if(!v||typeof v!=='object'||types.isProxy(v))throw Error('plain expected input');
 const a=Array.isArray(v);if(Object.getPrototypeOf(v)!==(a?Array.prototype:Object.prototype))throw Error('prototype');
 const out=a?[]:{},ds=Object.getOwnPropertyDescriptors(v);
 for(const k of Reflect.ownKeys(ds)){if(typeof k!=='string')throw Error('symbol');if(a&&k==='length')continue;const d=ds[k];if(!Object.hasOwn(d,'value')||!d.enumerable||(a&&!/^(?:0|[1-9][0-9]*)$/.test(k)))throw Error('descriptor');Object.defineProperty(out,k,{value:expectedPlain(d.value),enumerable:true,writable:true,configurable:true});}
 if(a&&out.length!==ds.length.value)throw Error('sparse array');return out;
}
function isolatedExpectedComputation(root,line,operation,input){
 if(line==='main'&&operation==='ordered-aggregate-06'){const path=join(root,'scripts/sass-aggregate-source-successor-v2.mjs'),raw=readFileSync(path),digest='6fc8011a7f644ee93a597f9e71c0387784e3148d20c779aabf6630986fb693e0';if(expectedSha(raw)!==digest)throw Error('successor helper');const suffix="\nconst __root=process.argv[1],__input=JSON.parse(readFileSync(0,'utf8'));process.stdout.write(JSON.stringify(aggregateExpectedSuccessor(__root,'main',__input.peers)));";const result=spawnSync(process.execPath,['--input-type=module','--eval',raw.toString('utf8')+suffix,root],{cwd:root,env:{PATH:toolPath,LANG:'C.UTF-8',LC_ALL:'C.UTF-8',TZ:'UTC'},input:JSON.stringify(expectedPlain(input)),encoding:'utf8',timeout:150000,maxBuffer:20*1024*1024});if(result.error||result.status!==0||result.signal||expectedSha(readFileSync(path))!==digest)throw Error('successor expected failed');return expectedPlain(JSON.parse(result.stdout));}

 const payload=expectedPlain(input),raw=readFileSync(join(root,'scripts/sass-expected-snapshot-engine.mjs'));
 if(expectedSha(raw)!==expectedEngineHash)throw Error('trusted expected bootstrap changed');
 const env={LANG:'C.UTF-8',LC_ALL:'C.UTF-8',TZ:'UTC'};
 const result=spawnSync(process.execPath,['--input-type=module','--eval',raw.toString('utf8'),root,line,operation],{cwd:root,env,input:JSON.stringify(payload),encoding:'utf8',timeout:150000,maxBuffer:20*1024*1024});
 if(result.error||result.status!==0||result.signal)throw Error('expected isolation failed: '+String(result.stderr).slice(0,1000));
 const out=expectedPlain(JSON.parse(result.stdout));
 if(out.line!==line||out.operation!==operation||out.request_sha256!==expectedSha(JSON.stringify(payload))||out.schema_version!==1||typeof out.css!=='string'||out.css_sha256!==expectedSha(out.css)||out.css_bytes!==Buffer.byteLength(out.css)||!isDeepStrictEqual(payload,expectedPlain(input)))throw Error('expected output identity');
 if(expectedSha(readFileSync(join(root,'scripts/sass-expected-snapshot-engine.mjs')))!==expectedEngineHash)throw Error('bootstrap changed during evaluation');
 return out;
}

export function orderedButtonSourceGuard(line,sources,peers,actualCss){try{check(line);const d=createOrdinaryDensityGateContext({root}),s=createCurrentSpinnerSnackContract({root}),sets=Object.values(s.source_sets);if(s.line!==line||sets.length!==1||!isDeepStrictEqual(sources,sets[0]))return false;d.assertCurrent();s.assertCurrent();const input=expectedPlain({peers}),result=isolatedExpectedComputation(root,line,'ordered-aggregate-06',input).css===actualCss;d.assertCurrent();s.assertCurrent();check(line);return result}catch{return false}}
