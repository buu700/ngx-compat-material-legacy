/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {chmodSync,copyFileSync,cpSync,existsSync,lstatSync,mkdirSync,mkdtempSync,readFileSync,renameSync,rmSync,symlinkSync,writeFileSync} from 'node:fs';
import {basename,dirname,join} from 'node:path';
import {tmpdir} from 'node:os';
import {retainedCurrentContextIdentity as make} from '../scripts/retained-current-context-identity.mjs';

const root=process.cwd(),physical=path=>readFileSync(join(root,path)),live=make({root,read:physical});
assert.equal(live.products.length,1123);assert.equal(live.inputs.length,68);
assert.deepEqual(live.beforeContexts.map(row=>row.products.length),[1142,1143,1142]);
const currentByPath=new Map([...live.products,...live.inputs].map(ref=>[ref.path,ref]));
for(const profile of live.beforeContexts){
 assert.equal(profile.retired_paths.length,23);
 for(const ref of [...profile.products,...profile.inputs]){
  const result=live.resolveReference(ref),current=currentByPath.get(ref.path);
  assert.deepEqual(result,current?{kind:'current',reference:current}:{kind:'retired',historical:ref});
 }
}
const before=live.beforeContexts[0],retired=before.products.find(ref=>before.retired_paths.includes(ref.path));
const changed=before.products.find(ref=>!before.retired_paths.includes(ref.path)&&live.resolveReference(ref).reference.sha256!==ref.sha256);
const added=live.products.find(ref=>ref.path.endsWith('/tab-body-reversal.spec.ts'));
assert.ok(changed);assert.ok(added);assert.deepEqual(live.resolveReference(added),{kind:'current',reference:added});
assert.equal(live.resolveReference({path:'not/a/known/source',sha256:'0'.repeat(64)}),null);
assert.throws(()=>live.resolveReference({...changed,sha256:'0'.repeat(64)}));
assert.throws(()=>live.resolveReference({...changed,bytes:changed.bytes+1}));
let accessorCalls=0;
assert.throws(()=>live.resolveReference({get path(){accessorCalls++;return changed.path;},sha256:changed.sha256}));
assert.equal(accessorCalls,0);
// Every exact successor transition must reject callback forgeries and retain
// old-frame lookup as history mapped to physically current source.
const packet=JSON.parse(physical('compatibility/rc/main-retained-current-context-v1.json'));
const oldFrame=new Map([...packet.current.products,...packet.current.inputs].map(ref=>[ref.path,ref]));
const deltaPaths=[
 'projects/ngx-material-legacy/legacy-form-field/form-field.ts',
 'projects/ngx-material-legacy/legacy-form-field/hint.ts',
 'projects/ngx-material-legacy/legacy-form-field/internal/hint-id.ts',
 'projects/ngx-material-legacy/legacy-table/table.spec.ts',
 'scripts/run-legacy-tests.mjs',
 'testing/legacy-runner/karma.conf.cjs',
];
for(const path of deltaPaths){const now=currentByPath.get(path),old=oldFrame.get(path);assert.ok(now,path);assert.deepEqual(live.resolveReference(now),{kind:'current',reference:now});if(old){assert.notEqual(old.sha256,now.sha256);assert.deepEqual(live.resolveReference({path:old.path,sha256:old.sha256,bytes:old.bytes}),{kind:'current',reference:now});}else assert.ok(path.endsWith('/hint-id.ts'));}
// Every later transition must preserve the genuine intermediate descriptor and
// reject old physical bodies and callback substitutions, including both inputs.
const continuationCommit='5064419bd6dd267bb26fe4562c36c40c3aa3bd5d';
const finalCommit='d443a7671cb7c5bbbd20211e5806a5de61b4af9e';
const continuationPaths=execFileSync('git',['diff','--name-only','--no-renames',continuationCommit,finalCommit,'--','projects/ngx-material-legacy',...packet.current.inputs.map(ref=>ref.path)],{cwd:root,encoding:'utf8'}).trim().split('\n');
assert.equal(continuationPaths.length,38);
const intermediateBodies=new Map();
for(const path of continuationPaths){
 const raw=execFileSync('git',['show',`${continuationCommit}:${path}`],{cwd:root});
 const ref={path,sha256:createHash('sha256').update(raw).digest('hex'),bytes:raw.length},now=currentByPath.get(path);
 assert.ok(now);assert.notEqual(ref.sha256,now.sha256);assert.deepEqual(live.resolveReference(ref),{kind:'current',reference:now});intermediateBodies.set(path,raw);
}
// The committed historical-inventory metadata successor preserves the old
// descriptor while all current reads and guards consume the physical image.
const metadataPath='testing/legacy-runner/historical-inventory.json';
const metadataBefore=execFileSync('git',['show','cd7830f9f2feeeb639ac0dd99efcd3dc610a22c2:'+metadataPath],{cwd:root});
const metadataOld={path:metadataPath,sha256:createHash('sha256').update(metadataBefore).digest('hex'),bytes:metadataBefore.length},metadataNow=currentByPath.get(metadataPath);
assert.notEqual(metadataOld.sha256,metadataNow.sha256);assert.deepEqual(live.resolveReference(metadataOld),{kind:'current',reference:metadataNow});
assert.throws(()=>make({root,read:path=>path===metadataPath?metadataBefore:physical(path)}));
const latestPath='compatibility/rc/retained-current-context-product-continuation-v1.json';
const latest=JSON.parse(physical(latestPath));
const latestBodies=new Map();
for(const {path,steps} of latest.transitions){
 const current=currentByPath.get(path),historical=[];
 for(const {source_parent:parent,before:{blob_oid:_,...reference}} of steps){
  const bytes=execFileSync('git',['--no-replace-objects','show',parent+':'+path],{cwd:root});
  assert.equal(bytes.length,reference.bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),reference.sha256);
  assert.notEqual(reference.sha256,current.sha256);
  assert.deepEqual(live.resolveReference(reference),{kind:'current',reference:current});
  historical.push(bytes);
 }
 latestBodies.set(path,historical);
}
let reenter=false,reentryScope;
const reentryRead=path=>{const raw=physical(path);if(reenter&&path===deltaPaths[0]){try{reentryScope.assertCurrent();}catch{}}return raw;};
reentryScope=make({root,read:reentryRead});reenter=true;assert.throws(()=>reentryScope.assertCurrent(),/reentry/);reenter=false;reentryScope.assertCurrent();
const targets=[...new Set([live.bound[0].path,live.bound[1].path,...live.beforeContexts.map(row=>row.report.path),changed.path,added.path,metadataPath,'flake.nix','.github/workflows/ci.yml',...deltaPaths,...continuationPaths,
 latestPath,...latestBodies.keys(),...latest.support.map(ref=>ref.path)])];
assert.equal(new Set(targets).size,targets.length);
for(const target of targets){
 let bad=false;
 const read=path=>{const raw=physical(path);return bad&&path===target?Buffer.concat([raw,Buffer.from(' ')]):raw;};
 const scope=make({root,read});
 scope.bound.length=0;scope.products.length=0;scope.inputs.length=0;scope.beforeContexts[0].products.length=0;
 const metadata=scope.resolveReference(changed);metadata.reference.sha256='0'.repeat(64);
 bad=true;assert.throws(()=>scope.assertCurrent(),undefined,'late '+target);
 assert.throws(()=>make({root,read}),undefined,'cold '+target);
 bad=false;scope.assertCurrent();assert.deepEqual(scope.resolveReference(changed),live.resolveReference(changed));
}

// Use independent copies for physical/membership mutations. The .git pointer
// permits read-only object/index queries; no shared checkout file is changed.
const scratch=mkdtempSync(join(tmpdir(),'retained-context-identity-probe-'));
try{
 const gitdir=execFileSync('git',['rev-parse','--absolute-git-dir'],{cwd:root,encoding:'utf8'}).trim();
 writeFileSync(join(scratch,'.git'),'gitdir: '+gitdir+'\n');
 copyFileSync(join(root,'.gitignore'),join(scratch,'.gitignore'));
 cpSync(join(root,'projects/ngx-material-legacy/node_modules'),join(scratch,'projects/ngx-material-legacy/node_modules'),{recursive:true,verbatimSymlinks:true});
 for(const ref of live.bound){const target=join(scratch,ref.path);mkdirSync(dirname(target),{recursive:true});copyFileSync(join(root,ref.path),target);}
 const read=path=>readFileSync(join(scratch,path));
 const clone=make({root:scratch,read});
 // The repository's real ignore rules must not hide physical members.
 const ignored='projects/ngx-material-legacy/legacy-table/dist/hidden.ts',ignoredFull=join(scratch,ignored);
 mkdirSync(dirname(ignoredFull),{recursive:true});writeFileSync(ignoredFull,'ignored source');
 assert.equal(execFileSync('git',['check-ignore','--no-index',ignored],{cwd:scratch,encoding:'utf8'}).trim(),ignored);
 assert.throws(()=>clone.assertCurrent());assert.throws(()=>make({root:scratch,read}));
 rmSync(dirname(ignoredFull),{recursive:true});clone.assertCurrent();
 // No other node_modules subtree or peer-link substitution is exempted.
 const nested=join(scratch,'projects/ngx-material-legacy/legacy-table/node_modules');mkdirSync(nested);assert.throws(()=>clone.assertCurrent());rmSync(nested,{recursive:true});clone.assertCurrent();
 const peer=join(scratch,'projects/ngx-material-legacy/node_modules/rxjs');const peerSaved=join(scratch,'rxjs-saved');renameSync(peer,peerSaved);symlinkSync('/tmp',peer);assert.throws(()=>clone.assertCurrent());rmSync(peer);renameSync(peerSaved,peer);clone.assertCurrent();
 // Root and ancestor symlinks cannot redirect a source image.
 const alias=scratch+'-alias';symlinkSync(scratch,alias);try{assert.throws(()=>make({root:alias,read:path=>readFileSync(join(alias,path))}));}finally{rmSync(alias);}
 const parentAlias=scratch+'-parent';symlinkSync(dirname(scratch),parentAlias);try{assert.throws(()=>make({root:join(parentAlias,basename(scratch)),read:path=>readFileSync(join(parentAlias,basename(scratch),path))}));}finally{rmSync(parentAlias);}
 const movedRoot=scratch+'-moved';renameSync(scratch,movedRoot);symlinkSync(movedRoot,scratch);try{assert.throws(()=>clone.assertCurrent());}finally{rmSync(scratch);renameSync(movedRoot,scratch);}clone.assertCurrent();
 const directory=join(scratch,'projects/ngx-material-legacy/legacy-table'),saved=scratch+'-saved-table';renameSync(directory,saved);symlinkSync(saved,directory);assert.throws(()=>clone.assertCurrent());rmSync(directory);renameSync(saved,directory);clone.assertCurrent();
 // On non-root Linux, a directory read failure must fail closed.
 if(process.getuid()!==0){const mode=lstatSync(directory).mode&0o777;chmodSync(directory,0);try{assert.throws(()=>clone.assertCurrent());}finally{chmodSync(directory,mode);}clone.assertCurrent();}

 const extra='projects/ngx-material-legacy/context-membership-probe.tmp';
 writeFileSync(join(scratch,extra),'probe',{flag:'wx'});
 assert.throws(()=>clone.assertCurrent());rmSync(join(scratch,extra));clone.assertCurrent();
 const retiredPath=join(scratch,retired.path);assert.equal(existsSync(retiredPath),false);
 mkdirSync(dirname(retiredPath),{recursive:true});writeFileSync(retiredPath,'probe',{flag:'wx'});
 assert.throws(()=>clone.assertCurrent());rmSync(retiredPath);clone.assertCurrent();
 for(const path of deltaPaths){
  const target=join(scratch,path),fresh=read(path),old=oldFrame.get(path);
  if(old){const oldBytes=execFileSync('git',['show',`4e6f608402e99da9fb550bb46040aa68a648440a:${path}`],{cwd:root});writeFileSync(target,oldBytes);}else rmSync(target);
  assert.throws(()=>clone.assertCurrent(),undefined,'physical old/missing '+path);
  assert.throws(()=>make({root:scratch,read}),undefined,'cold old/missing '+path);
  writeFileSync(target,fresh);clone.assertCurrent();
 }
 for(const path of continuationPaths){const target=join(scratch,path),fresh=read(path);writeFileSync(target,intermediateBodies.get(path));assert.throws(()=>clone.assertCurrent(),undefined,'intermediate physical '+path);assert.throws(()=>make({root:scratch,read}),undefined,'cold intermediate physical '+path);writeFileSync(target,fresh);clone.assertCurrent();}
 const metadataFull=join(scratch,metadataPath),metadataFresh=read(metadataPath);writeFileSync(metadataFull,metadataBefore);assert.throws(()=>clone.assertCurrent());assert.throws(()=>make({root:scratch,read}));writeFileSync(metadataFull,metadataFresh);clone.assertCurrent();
 for(const [path,historical] of latestBodies){
  const target=join(scratch,path),fresh=read(path);
  for(const raw of historical){
   try{
    writeFileSync(target,raw);
    assert.throws(()=>clone.assertCurrent(),undefined,'prior product or inventory '+path);
    assert.throws(()=>make({root:scratch,read}),undefined,'cold prior product or inventory '+path);
   }finally{writeFileSync(target,fresh);}
   clone.assertCurrent();
  }
 }
 const changedPath=join(scratch,changed.path),original=read(changed.path);
 rmSync(changedPath);assert.throws(()=>clone.assertCurrent());writeFileSync(changedPath,original);clone.assertCurrent();
 // A callback for the final report changes a member already observed. Only a
 // complete callback-free closing sweep can reject that mixed source image.
 const last=live.bound.at(-1).path;let mutate=false;
 const lateRead=path=>{const raw=read(path);if(mutate&&path===last)writeFileSync(changedPath,Buffer.concat([original,Buffer.from(' ')]));return raw;};
 const late=make({root:scratch,read:lateRead});mutate=true;
 assert.throws(()=>late.assertCurrent());
 mutate=false;writeFileSync(changedPath,original);late.assertCurrent();
}finally{rmSync(scratch,{recursive:true,force:true});}
assert.equal(live.current_source_admission_granted,false);assert.equal(live.source_judgments_requalified,false);
assert.equal(live.current_source_reader_returned,false);assert.equal(live.g11_claim,'not-passed');
console.log(JSON.stringify({result:'pass',products:live.products.length,inputs:68,before_contexts:3,retired_paths:23,
 cold_rejections:targets.length,late_rejections:targets.length,recovery:targets.length,continuation_paths:continuationPaths.length,intermediate_physical_bodies_tested:true,
 late_product_and_inventory_paths:latestBodies.size,
 real_gitignore_ignored_extra_rejected:true,peer_and_ancestor_symlink_rejected:true,walk_error_rejected:process.getuid()!==0,six_successor_paths_tested:true,physical_old_or_missing_rejected_and_recovered:true,reentry_rejected_and_recovered:true,unknown_hash_rejected:true,wrong_length_rejected:true,accessor_not_invoked:true,public_metadata_isolated:true,
 extra_missing_retired_members_rejected:true,cross_member_physical_mutation_rejected:true,source_or_audit_admission_granted:false}));
