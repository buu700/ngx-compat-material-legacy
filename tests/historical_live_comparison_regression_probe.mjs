/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT license in LICENSE. */
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {currentAuthoredTabSourceSuccessor as make} from '../scripts/current-authored-tab-source-successor.mjs';
import {checkMotionProviderEdits,currentMotionProvider,assertHistoricalLiveSupportComparison,historicalLiveA11yMotion,qualifyHistoricalLiveAuthored} from '../scripts/historical-repair-live-source-successor.mjs';
const source=process.cwd(),base=make({root:source}),fixture=mkdtempSync(join(tmpdir(),'historical-live-comparison-'));
const clean=x=>({path:x.path,sha256:x.sha256,bytes:x.bytes});
const hash=x=>createHash('sha256').update(x).digest('hex');
try {
 writeFileSync(join(fixture,'.git'),'gitdir: '+execFileSync('git',['rev-parse','--absolute-git-dir'],{cwd:source,encoding:'utf8'}).trim()+'\n');
 for(const row of [...base.bound,{path:'projects/ngx-material-legacy/package.json'}]){const dest=join(fixture,row.path);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,readFileSync(resolve(source,row.path)));}
 const physical=p=>readFileSync(join(fixture,p)),owner=make({root:fixture,read:physical});
 const packet=JSON.parse(readFileSync('compatibility/rc/historical-repair-live-physical-continuation-v1.json'));
 const group=packet.groups.find(g=>g.path==='compatibility/rc/api/export-name-allowlist.json'),step=group.steps[0];
 const historical=execFileSync('git',['show',step.parent+':'+step.path],{cwd:source}),current=execFileSync('git',['show',step.commit+':'+step.path],{cwd:source});
 assert.equal(hash(historical),step.before.sha256);assert.equal(hash(current),step.after.sha256);assert.deepEqual(current,readFileSync(step.path));
 const allowlist=join(fixture,step.path);mkdirSync(dirname(allowlist),{recursive:true});writeFileSync(allowlist,current);
 const compare=ref=>{assert.deepEqual(ref,step.before);assert.equal(hash(readFileSync(allowlist)),step.after.sha256);return historical;};
 assertHistoricalLiveSupportComparison(historical,step.before,compare);
 assert.throws(()=>assertHistoricalLiveSupportComparison(historical,step.before,()=>current),/historical live support comparison mismatch/);
 try{writeFileSync(allowlist,Buffer.concat([current,Buffer.from('x')]));assert.throws(()=>assertHistoricalLiveSupportComparison(historical,step.before,compare));}finally{writeFileSync(allowlist,current);}
 assertHistoricalLiveSupportComparison(historical,step.before,compare);
 const epoch=JSON.parse(readFileSync('compatibility/rc/historical-repair-current-authored-epoch-v2.json')),oldest=epoch.transitions[1].before;
 const data=JSON.parse(physical('compatibility/rc/current-authored-tab-dispositions-continuation-v1.json'));
 const beforeA796=clean(owner.before),afterA796=clean(data.transitions[0].before);
 for(const ref of [oldest,beforeA796,afterA796,...data.transitions.map(row=>row.after)]){
  let sweeps=0;assert.deepEqual(qualifyHistoricalLiveAuthored(clean(ref),owner,oldest,()=>{sweeps++;owner.assertCurrent()}),owner.after);assert.equal(sweeps,1);
  const noBytes={path:ref.path,sha256:ref.sha256};assert.deepEqual(qualifyHistoricalLiveAuthored(noBytes,owner,oldest,()=>owner.assertCurrent()),{path:owner.after.path,sha256:owner.after.sha256});
 }
 assert.throws(()=>qualifyHistoricalLiveAuthored({...afterA796,sha256:'0'.repeat(64)},owner,oldest,()=>{}));
 assert.throws(()=>qualifyHistoricalLiveAuthored({...afterA796,bytes:1},owner,oldest,()=>{}));
 const mutate=clean(afterA796);assert.throws(()=>qualifyHistoricalLiveAuthored(mutate,owner,oldest,()=>{mutate.bytes=1}),/reference changed/);
 let armed=false,watched;watched=make({root:fixture,read:p=>{if(armed){try{watched.assertCurrent()}catch{}}return physical(p)}});armed=true;assert.throws(()=>qualifyHistoricalLiveAuthored(clean(afterA796),watched,oldest,()=>{}),/reentrant/);armed=false;watched.assertCurrent();
 const git=args=>execFileSync('git',['--no-replace-objects',...args],
  {cwd:source,env:{...process.env,GIT_NO_LAZY_FETCH:'1'}});
 const previous = new Map([
  ['scripts/a11y-caller-contracts.mjs','3c2c33aec3a0bbdb80f876135f68e5db286786b4'],
  ['scripts/a11y-caller-reviews.mjs','a8a636f152f36f9263a5dc05f1cdfaef5f1de2f6'],
  ['scripts/a11y-caller-runtime-evidence.mjs','a8a636f152f36f9263a5dc05f1cdfaef5f1de2f6'],
  ['scripts/a11y-caller-type-evidence.mjs','6a0a40af6fd1844ab3fa68e54602af6d2d9088f9'],
 ].map(([path,commit])=>{
  const bytes=git(['show',commit+':'+path]);
  return [path,{path,commit,sha256:hash(bytes),bytes:bytes.length}];
 }));
 const sourceBytes=path=>readFileSync(join(source,path));
 const providerPath='projects/ngx-material-legacy/legacy-core/internal/legacy-animations.ts';
 const commit='ceb5ab6ff0b910436768384a622299f4b01d2da3';
 const oldProvider=git(['show',commit+':'+providerPath]);
 const archived={path:providerPath,sha256:hash(oldProvider),bytes:oldProvider.length};
 const providerArgs={git,physical:sourceBytes,commit,archived};
 const liveProvider=sourceBytes(providerPath);
 checkMotionProviderEdits(oldProvider,liveProvider);
 for(const token of ['inject(MediaMatcher)','prefers-reduced-motion','includeModeToken && ']){
  const changed=Buffer.from(liveProvider.toString().replace(token,''));
  assert.throws(()=>checkMotionProviderEdits(oldProvider,changed),/unexpected legacy motion edit/);
 }
 assert.deepEqual(currentMotionProvider(providerArgs),{path:providerPath,sha256:hash(liveProvider),bytes:liveProvider.length});
 assert.throws(()=>currentMotionProvider({...providerArgs,archived:{...archived,bytes:1}}));
 assert.throws(()=>currentMotionProvider({...providerArgs,physical:p=>p===providerPath?oldProvider:sourceBytes(p)}));
 assert.throws(()=>currentMotionProvider({...providerArgs,git:a=>a[0]==='log'?Buffer.from(commit):git(a)}));
 const motion=historicalLiveA11yMotion({git,physical:sourceBytes,previous});
 assert.deepEqual([...motion.after.keys()],[...previous.keys()]);
 const changedPath=previous.keys().next().value;
 const beforeMotion=git(['show',previous.get(changedPath).commit+':'+changedPath]);
 const packetPath=motion.support[0].path;
 assert.throws(()=>historicalLiveA11yMotion({git,previous,
  physical:path=>path===changedPath?beforeMotion:sourceBytes(path)}),{message:new RegExp(changedPath)});
 assert.throws(()=>historicalLiveA11yMotion({git,previous,
  physical:path=>path===packetPath?Buffer.concat([sourceBytes(path),Buffer.from('\n')]):sourceBytes(path)}),
  {message:new RegExp(packetPath)});
 const excessHistory=args=>args[0]==='log'&&args.at(-1)===changedPath
  ? Buffer.concat([git(args),Buffer.from('0'.repeat(40)+'\n')]) : git(args);
 assert.throws(()=>historicalLiveA11yMotion({git:excessHistory,previous,physical:sourceBytes}),
  /expected one committed a11y motion transition/);
 console.log('PASS historical allowlist comparison and authored identity delegation controls');
} finally {rmSync(fixture,{recursive:true,force:true});}
