/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import {createHash,randomBytes} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {lstatSync,readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual as eq} from 'node:util';
import {readEvidenceMember,validatePackedConsumerRun} from './upstream-packed-run-evidence.mjs';
import {datepickerInheritedRequirements,checkOriginalPatch,checkSourceProposals} from './datepicker-inherited-identities.mjs';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {evaluateDatepickerRows} from '../testing/datepicker-inherited/contracts-fixture.mjs';
import {datepickerCaseResults} from './datepicker-inherited-live-evidence.mjs';
import {datepickerRangeEndReleaseException} from './datepicker-range-end-release-exception.mjs';
const image=readFileSync(fileURLToPath(import.meta.url));
const prior=Object.freeze({
 '29a8a2fddcc67ac82fbc9c6d744959945f5ae139':'9c16b61ee3e65b498ddc6c448cfc3d9af4a2cfa21bdd671dbfff772693923c1c',
 '4cc5880d42eacf4d0793e2f84d925f4b7cabd29e':'92874b1b6398eebc9e4430d8bb8f14e96354836a9b06562040568e112fd1bba5',
 '3665b433ea3c30c0ad612ee717cde67d5b73e103':'2feeb5659b43f1c743b6ca436265d6d81d69b282d3fd34e5e57a59284033ebc7',
 '8010c7cde8e05661a978023dfd3c8c01a2861f97':'265d25a7e9189ed2cbc4714dff67b36b1f42e0fc7f02e6cf39e1f8e02dc7d7cb',
 '9c018d16fd0f7cf0c9fe64fc8e398ba38a3d6926':'721c96f6f7eb03a6a7a87838e70753609b5d3be68c8be47998fd99a3eafecf73',
 'b9fedfe9f900111d749262b2e25cc2fff8aac01f':'b3d89290c9ec1042c0a54601173f4aa4b155545b7650f601a6ad5cf19c52d389',
 'e8d009fe9a888ec6c1a61cc3dae69b2eaa239cd5':'4c39aacb5ef0b8251ed1ac2aeace8ae458bdbd96d72928b41da0b951c35667ac',
 'f15a9395a89b00b74a973f65f3c323d56462879a':'829f33f30e3f743faeab6b51a2a2c302882d6dec538ecb37e9f6ad5a88d347ea',
 'bc7b351a4fd9354553411f5ca1f95acb7d93ec0b':'b641e07bf44dfca1e60cc9b12fb02839fd346d4563f2a02d85f3a63664082f82',
 '9a247a8da23f2c9d5ed03c68d21659f814ae29c6':'da82303164c38e3e7e6d39f80fe58e8077d8efab33a8e34f7fda51b5c946a013',
 '0d36e863ba6752596b6cee5810b5d953d536a9a9':'8e6aa4f0a4db8289c5eaac8fec682cc28a168f45c33e777f49875000781e8f0d',
 '2d5942cb0fe86f9c3d26b1925b1d4390cfc6613b':'d7b66e9e7cca9f60e151dc430b7232f5a05bf28caf49cebf1cb201d581ffe8b2',
 '5db8dca18b5967c203a5898dfa713ff03d9e7134':'b7690b2926974219224396e1bbb3a99ddf7c1efd36c38c5f36baf9e8c8f2fe81',
 'e8b28fa6ba15f536e72d13c0b22765924efaf1f6':'ad4407ba7328d17e0ef9bfb09b0ff2cc4cd3f9793cb62b2dee4dc068821a0c01',
});
const cache=new Map(),hash=x=>createHash('sha256').update(x).digest('hex'),need=(v,m)=>{if(!v)throw Error(m)};
const stable=x=>Array.isArray(x)?'['+x.map(stable).join(',')+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}':JSON.stringify(x);

function runDatepickerFixture(root, archive, artifactDigest, outputDir, browser) {
 const invoke = () => {
  const nonce = randomBytes(32).toString('hex');
  const child = spawnSync(process.execPath, [
   join(root, 'scripts/datepicker-inherited-native-run.mjs'), archive, artifactDigest, outputDir, nonce,
  ], {
   cwd: root,
   env: {PATH: process.env.PATH, HOME: process.env.HOME, CHROME_BIN: browser, NODE_PATH: '', NODE_OPTIONS: '', LANG: 'C.UTF-8'},
   encoding: 'utf8', timeout: 720000, maxBuffer: 24 * 1024 * 1024,
  });
  return {nonce, child};
 };
 const first = invoke();
 const {child} = first;
 // The supervised fixture has cleaned up its browser process group before
 // returning this startup error. The next producer uses a fresh stage.
 const noDebugger = /^Error: Chromium did not open debugging port 0\r?\n\r?\n[ \t]+at withChromium \(/m;
 if (child.status === 1 && child.signal === null && !child.error && noDebugger.test(child.stderr)) {
  console.error('Datepicker Chromium debugger did not start. Retrying the fixture once.');
  return invoke();
 }
 return first;
}

export {datepickerInheritedRequirements};
export function validateDatepickerInherited({root,entry,proof,request,line}){
 try{
  const subject=datepickerInheritedRequirements(entry?.sha,line);need(subject,'unknown datepicker SHA or line');
  need(proof?.proof_kind==='main-datepicker-inherited-native'&&eq(proof.affected_branches,['main'])&&proof.diff_sha256===subject.patch&&entry.diff_sha256===subject.patch,'wrong finite proof');
  need(proof.reachable_behavior?.kind==='executed-delegation'&&proof.reachable_behavior.id==='datepicker-inherited-native/'+entry.sha,'wrong case delegation');
  need(hash(Buffer.from(stable(entry.prior_disposition_record)))===prior[entry.sha],'prior source judgment changed');
  checkOriginalPatch(root,entry.sha,line,readEvidenceMember);checkSourceProposals(root,readEvidenceMember);
  need(readEvidenceMember(root,'scripts/upstream-datepicker-inherited-evidence.mjs').equals(image),'loaded validator changed');
  const runtime=validatePackedConsumerRun({root,request});need(runtime.ok,'current packed run rejected: '+runtime.detail);
  need(typeof request.invocation==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,191}$/.test(request.invocation),'invalid coordinator invocation');
  const runDir=resolve(request.runDir),outDir=join(runDir,'evidence','upstream-audit-disposition',request.invocation);need(realpathSync(runDir)===runDir&&resolve(request.outputDir)===outDir,'wrong coordinator output directory');for(const p of [runDir,join(runDir,'evidence'),join(runDir,'evidence','upstream-audit-disposition'),outDir]){const st=lstatSync(p);need(st.isDirectory()&&!st.isSymbolicLink(),'invalid coordinator output directory');}
  const profile=selectInheritedNativeProfile(root),key=JSON.stringify([runDir,request.runId,request.invocation,request.binding,runtime.library,profile.id]);let live=cache.get(key);
  if(!live){
   const run=JSON.parse(readEvidenceMember(runDir,'run.json')),lib=run.artifacts.find(x=>x.id==='library');
   const {nonce,child}=runDatepickerFixture(root,join(runDir,lib.path),runtime.library.sha256,outDir,profile.browser);
   need(child.status===0&&!child.signal&&!child.error,'datepicker producer failed: '+String(child.error?.message||child.stderr||child.status).slice(-1500));const observation=JSON.parse(child.stdout);
   need(observation.kind==='datepicker-inherited-live-native'&&observation.nonce===nonce&&observation.artifact_sha256===runtime.library.sha256&&observation.source_commit===request.binding.source_commit&&observation.source_tree===request.binding.source_tree&&observation.toolchain_profile===profile.id&&observation.fixture_exit_code===0&&observation.fixture_signal===null,'wrong producer/run binding');
   need(eq(Object.keys(observation.results).sort(),['zoneful','zoneless'])&&Object.values(observation.results).every(r=>r.browser===profile.browser_product&&r.rows?.nonce===nonce),'wrong browser observations');
   const all_cases=datepickerCaseResults(observation.results,nonce);
   const output=`datepicker-live-${nonce}.json`,bytes=Buffer.from(JSON.stringify({run_id:request.runId,invocation_id:request.invocation,binding:request.binding,...observation,all_cases})+'\n');writeFileSync(join(outDir,output),bytes,{flag:'wx'});
   live={output,sha256:hash(bytes),bytes:bytes.length,nonce,run_id:request.runId,invocation_id:request.invocation,library:runtime.library,results:observation.results,all_cases};cache.set(key,live);
  }
  need(hash(readFileSync(join(outDir,live.output)))===live.sha256,'live evidence changed');
  // Only this subject is decided: a failed range cell must not fan out.
  const cases=Object.fromEntries(['zoneless','zoneful'].map(mode=>[mode,evaluateDatepickerRows(entry.sha,live.results[mode].rows,live.nonce)]));
  const passed=Object.values(cases).every(x=>x.baseline===true&&x.negative===true);
  const exception=passed?null:datepickerRangeEndReleaseException({root,binding:request.binding,sha:entry.sha,results:live.results,nonce:live.nonce});
  need(readEvidenceMember(root,'scripts/upstream-datepicker-inherited-evidence.mjs').equals(image),'loaded validator changed');
  const detail=passed?'Named Datepicker observations passed in this packed run.':exception?
   'The original end-date filter assertion failed in both modes. The exact main RC0 exception applies and explicit end-control revalidation passed.':
   'Subject-specific browser or type contract failed. Raw evidence retained.';
  return {ok:passed||exception!==null,execution:'live-packed-native-datepicker',detail,output:live.output,sha256:live.sha256,
   bytes:live.bytes,nonce:live.nonce,run_id:live.run_id,invocation_id:live.invocation_id,library:live.library,cases,
   ...(exception ? {release_exception:exception} : {})};
 }catch(error){return {ok:false,detail:error.message};}
}
