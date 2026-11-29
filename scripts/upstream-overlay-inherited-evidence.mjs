/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import {createHash,randomBytes} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {gunzipSync} from 'node:zlib';
import {readEvidenceMember,validatePackedConsumerRun} from './upstream-packed-run-evidence.mjs';
import {faults,verify} from '../testing/overlay-inherited/contracts-fixture.mjs';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
const subjects=new Map([
 ['01cc6f3265903cc6c3a58ea4ae5e03c917597e8f','8f6e7ec15882069bba4b10e5ab483b61c6a4b73098cc43100000d36830c4c964'],
 ['09df51d8ebb86a3ee76614b6775dd62136660567','d1395fc1c377a2483bddef9d3c3f37d22d5bc39b8947c214bfb0e0b39f69fce3'],
 ['0ca0c3112c762f449673f5cc1f3f4d7e8e3c20af','541e6727c4a5a503e9428fcfbef77b4328548432af9e8e8c64991b6c75f7ed62'],
 ['1a92e22eff7728d92b6af8834701f78acbb4d2cc','34aee1bf21f21f4db87cbb3990b91ea085aefe5f1994feeee78de05ebd6cb125'],
 ['332f78607b409c7158e7153ef0ed044a09922a99','1a463d477de46328dd43376f37836e6fe86063ecf98509f8b4cb8757b16d9b30'],
 ['b3e4d576b9f0060bb1110766d74c982e4620b2a6','580dd5f09fe4b95b683372317390e7d584e99202a1540abbffcf7a452af282d9'],
 ['52720a368855b1fd2baaab8263341060a77a7173','d48606a66012b27c5ce537e62f6168f39a41afa5d37f5d847fcd3f2f402481f3'],
]);
const priorRecords={"01cc6f3265903cc6c3a58ea4ae5e03c917597e8f":{"row":"11708f4e0ba678f56a04bb5364a2548089a579cbdf069b2305257834152fbbc1","report":"compatibility/rc/reports/behavior-semantic-one-diff.json","reportHash":"e407a0c71f67a8a85a8dc7b887a5e37349915549e34ac720783072fa7729be19","archiveHash":"3ba3a7488795236f95fe099ec9b6c8dbe9445546e36e06073e1c8396b6391286","fullIndex":null},"09df51d8ebb86a3ee76614b6775dd62136660567":{"row":"be751701969bcf447ecc9cbeca97b35d1e36dd7f3ed045092c4494cba9cad450","report":"compatibility/rc/reports/behavior-semantic-one-diff.json","reportHash":"e407a0c71f67a8a85a8dc7b887a5e37349915549e34ac720783072fa7729be19","archiveHash":"3ba3a7488795236f95fe099ec9b6c8dbe9445546e36e06073e1c8396b6391286","fullIndex":null},"1a92e22eff7728d92b6af8834701f78acbb4d2cc":{"row":"1b11eeae192974d074caa048ff39712f3e9251b9d0f42259610900e0fa6f3a83","report":"compatibility/f10/disposition-ledger/evidence/mechanical/1a92e22eff7728d92b6af8834701f78acbb4d2cc.json","reportHash":"a9007f8ef7362456ae03f36040a306c4ebf8602780a5a3cf15c9b1275939fed7","archiveHash":"5530ec4c4f0b21e1511ddffe79d0239b89f2af666f4ffc3ce9e305a533683b07","fullIndex":"7f40795487c54605b6d5d8ce79c18b91f85a35e9685f1550b5920f586dc81ae5"},"0ca0c3112c762f449673f5cc1f3f4d7e8e3c20af":{"row":"1f5b32698194e39c9515bb202abde49459c9bc32ada5ffd88ba0da8da395f3ce","report":"compatibility/f10/disposition-ledger/evidence/mechanical/0ca0c3112c762f449673f5cc1f3f4d7e8e3c20af.json","reportHash":"39eb2ef1d85fe7d60a05839efccfc812fa3aec79c78d587d74f582da29a8acb6","archiveHash":"13df1f786fb1276427d44eca1a061bd09d55235b68f03161526e9b6e4a6984bc","fullIndex":"5b8935eaf66f279b4b8900a56261fa633f169567834ed73de6f4ddb695aa64b8"},"332f78607b409c7158e7153ef0ed044a09922a99":{"row":"2251eb4f0bea36ed8fa722052761434f3da8efb44bbf34c21a670708cb842bac","report":"compatibility/f10/disposition-ledger/evidence/mechanical/332f78607b409c7158e7153ef0ed044a09922a99.json","reportHash":"d613860761b355b4b1e72581471c6feb02ced6b9da1d83094029d98dab9d77c2","archiveHash":"fccd0a767f936703fc10714fe9f6caf0aab352771a4b0cf17c28ce501fdac071","fullIndex":"d9d7ddeaadbedb1893fe74224c0d3f93737773409d18f7b4a003e74a83a6caef"},
 "b3e4d576b9f0060bb1110766d74c982e4620b2a6":{
   "row": "0d74913f3ecfe67fb259ee225c8925ea810e9e65be01f824160e881b471fe6a7",
   "report": "compatibility/rc/reports/behavior-semantic-one-diff.json",
   "reportHash": "e407a0c71f67a8a85a8dc7b887a5e37349915549e34ac720783072fa7729be19",
   "archiveHash": "3ba3a7488795236f95fe099ec9b6c8dbe9445546e36e06073e1c8396b6391286",
   "fullIndex": null
 },
 "52720a368855b1fd2baaab8263341060a77a7173":{
   "row": "3c6775e2bd4097c4d3bc98a1f606b918cc51708f74a96eb329acfe31ec79f850",
   "report": "compatibility/f10/disposition-ledger/evidence/mechanical/52720a368855b1fd2baaab8263341060a77a7173.json",
   "reportHash": "e93c8cd6c04c39ef0eae6ff5b02b8452b3517ea9faadfda1dfa115eefe1a6370",
   "archiveHash": "6db75f825ab2b4864e6b3276b4fc9bc2224b0f6c0db2c3e193a29e8c1546fdb5",
   "fullIndex": "d48606a66012b27c5ce537e62f6168f39a41afa5d37f5d847fcd3f2f402481f3"
 }
};
const reviewHashes={"01cc6f3265903cc6c3a58ea4ae5e03c917597e8f":"e66aef6f146da66a77f43458ad079027328809503d6bf8d4350b8c7f779d6672","09df51d8ebb86a3ee76614b6775dd62136660567":"f64783c8002853a126a622a48c0df2780d4f6087ae3671c1f9b6a7dcc19fabbc","0ca0c3112c762f449673f5cc1f3f4d7e8e3c20af":"3346b3df732ff536464903bb0f4e13b92582f9c5ff87ac67614d554878d2b4af","1a92e22eff7728d92b6af8834701f78acbb4d2cc":"89857559bbae2fb80eab3b3aa6dd0887dba59cb4477548463d245d4a96259664","332f78607b409c7158e7153ef0ed044a09922a99":"376bc6ddb9fc55199de827f4f680e02c31240b64e44497e24e7985b1cfca6c97",
 "b3e4d576b9f0060bb1110766d74c982e4620b2a6":"5bdd45afd07c08bf161a01abb820e6eb44ff5ffc3ebc805a69272c5906649209",
 "52720a368855b1fd2baaab8263341060a77a7173":"024602c35f8be7915b7173f0310871c94b3e703605c8be84328b4c331391b430"
};
const members=new Map([
 ['scripts/overlay-inherited-archive.mjs','5d88db99d9c6580003d9e3398035a85d4cb333e455203cfee0c2025bfe16c4f4'],
 ['scripts/inherited-native-profiles.mjs','428e745572706118c892b6a298d483943baa112ccb291168105d9eca321110f4'],
 ['compatibility/rc/inherited-native-profiles.json','c7cbff2d8694dcfcf279ed31b72d9e9390b5ed81aedbd2033507224a98ee98a2'],
 ['compatibility/rc/overlay-inherited-toolchain-main-x64-provisional.json','2e7c5d5b11cf001f06dcb8db6714d50e0bef440d63580a8ffa090760461f33f0'],
 ['compatibility/rc/overlay-inherited-toolchain-main-x64-current.json','9bea706e15623e1af2f539a73140618286e5e83ab119ec6543cdf122b26d52ad'],
 ['scripts/overlay-inherited-toolchain.mjs','a5d79febfefe4d3ea92aa33895f4460f48fd7593c147521dbd1ba5a8f498062d'],
 ['compatibility/rc/overlay-inherited-toolchain-main.json','ad74c81bd537a16a7324cd440ad3b36e9788030d21a0ad1bc1ab36772f26e503'],
 ['compatibility/rc/overlay-inherited-hunk-accountability.json','3241e714a8758583f6fe70231de5df5c49034834850ed69ff67b069c27fb8f8e'],
 ['compatibility/rc/overlay-inherited-deps-main.json','ddaada5e1426b6b0025a23a9f21a90bd8b56a84f475bdf0d29d712402a0fb54e'],
 ['compatibility/rc/main-overlay-current-owned-caller-source-v1.json','444d8f2240f9520215ad6385f53b143d90ec7ec3595a02729c81d701b52c4f33'],
 ['compatibility/rc/qualification/select-modal-ownership-source-roles-v1.json','efdfd9a4d5a52f11c9959702bfd8448a595f01e7a6053c4d623e11ec310f1eed'],
 ['scripts/overlay-inherited-native-run.mjs','417002a5e51f72edba1295451856dd110d16cf92fcccca9185f26ed64a00cfce'],
 ['scripts/overlay-inherited-browser.mjs','8719f90c0c9df68f75f1ce1b2e53d87199897f0ea4142a82195c0de403277df4'],
 ['testing/overlay-inherited/consumer.ts','c47adebd574a387e1177109f2bb1bb569e0b11b25c65fc9f25b4f9d6c58948be'],
 ['testing/overlay-inherited/contracts-fixture.mjs','a3174b2536a224bf3754af6a96a5f6c648e221ac14ceba847fc4f35d8715870c'],
 ['projects/ngx-material-legacy/legacy-tooltip/internal/tooltip-base.ts','129840095601268daff0ef401a35841ff2cf84ba4cc89c676bbaeee46048abe9'],
 ['projects/ngx-material-legacy/legacy-select/internal/select-base.ts','3e7d77991fbef900e0e21feaa6b7a3943fc6cc7bf583bfa19cf60ad83f3367de'],
 ['projects/ngx-material-legacy/legacy-select/select.html','9d895bf6cbf1b2da7063acedc1fed7ee4cf7f10ce25bc7a797e8ee32875feec2'],
 ['scripts/upstream-packed-run-evidence.mjs','4ca01cf54f88ddd557556955ce987986a53ad21f95adfaed3fb3686d31bbd5ac'],
]);
const kind='main-overlay-inherited-native';const cache=new Map(), hash=x=>createHash('sha256').update(x).digest('hex');const demand=(x,m)=>{if(!x)throw Error(m)};
const ownedTooltipSubjects=new Map([
 ['fd416a30e8de0e741ac45f3fb45e695abecf5ded',{
  behavior:'tooltip-disabled-aria-native',disposition:'already-adapted',
  patch:'ff1c3cd690931ea8a1ae13696153d3f7256d35339ff3a484c305abb922f9ae33',
  review:'05ca870f2be9d69f01f57f3114e94e9f0a39f1dd185336968b757e07529bc50f',
  folder:'compatibility/rc/tooltip-disabled-aria-original-patch/',
  detail:'The packed legacy Tooltip removed its description when disabled, suppressed message updates while disabled and restored the current description when re-enabled. Withholding re-enable failed the assertion.',
 }],
 ['01540bb924472fd22276b62a9d72b401a13bfe77',{
  behavior:'tooltip-visibility-change-detection',disposition:'already-adapted',
  patch:'87a0cad6189d2ebae89f81e583baf49cce96148dda61fc97b2e2688b0de5d614',
  review:'3cc15b5a23e45ae8d85c18c97d71f07ac236f5a352de5c7b877df84fd19d9135',
  folder:'compatibility/rc/tooltip-owned-original-patches/',
  detail:'The packed OnPush Tooltip marked for check on show and hide and did not mark again on repeated show. Cancelling the first pending show failed the assertion.',
 }],
 ['cdcae54a471906dbccdfbe905520eea855bebc23',{
  behavior:'tooltip-overlay-popover-preference',disposition:'already-present',
  patch:'a873dfa9cd43285ebfb67386dd59bd0f259afa23ec6dcba2ddf26e5fedf714a3',
  review:'ba552b2ff6f2928e0b091462e115dcdad2ddb8dcb633f0ff3bb2fa4a12560f83',
  folder:'compatibility/rc/tooltip-owned-original-patches/',
  detail:'The packed legacy Tooltip honored the injected CDK popover opt-out, rendered in the overlay container and detached when hidden. Changing the injected preference to true failed the assertion.',
 }],
]);
const stable=x=>Array.isArray(x)?'['+x.map(stable).join(',')+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+stable(x[k])).join(',')+'}':JSON.stringify(x);
function verifyCurrentCallers(root){
 const path='compatibility/rc/main-overlay-current-owned-caller-source-v1.json';
 const packet=JSON.parse(readEvidenceMember(root,path));
 demand(packet.schema_version===1&&packet.line==='main'&&packet.source_only===true&&
  packet.actual_runtime_qualified===false,'wrong current Overlay source scope');
 const callerPaths=['projects/ngx-material-legacy/legacy-tooltip/internal/tooltip-base.ts',
  'projects/ngx-material-legacy/legacy-select/internal/select-base.ts'];
 demand(isDeepStrictEqual(packet.callers.map(row=>row.path),callerPaths),'wrong current Overlay caller population');
 const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',
  GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'};
 const git=(...args)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env});
 git('merge-base','--is-ancestor',packet.checked_source,'HEAD');
 const selectContinuation=JSON.parse(readEvidenceMember(root,
  'compatibility/rc/qualification/select-modal-ownership-source-roles-v1.json'));
 demand(selectContinuation.schema_version===1&&selectContinuation.line==='main'&&
  selectContinuation.source_review_only===true&&selectContinuation.release_admission_granted===false&&
  selectContinuation.g11_claim==='not-passed','wrong Select modal ownership source review');
 for(const caller of packet.callers){
  const before=git('show',caller.base+':'+caller.path),reviewed=git('show',packet.checked_source+':'+caller.path);
  demand(hash(before)===caller.before_sha256&&hash(reviewed)===caller.after_sha256,'wrong reviewed Overlay caller identities');
  let expectedCommits=caller.commits;
  let expectedDigest=caller.after_sha256;
  if(caller.path===callerPaths[1]){
   const {source_commit:commit,source_before:prior,source_after:current}=selectContinuation;
   demand(prior.path===caller.path&&current.path===caller.path&&prior.sha256===caller.after_sha256&&
    reviewed.length===prior.bytes&&git('show',commit+'^:'+caller.path).equals(reviewed),
    'wrong Select modal ownership predecessor');
   const next=git('show',commit+':'+caller.path);
   demand(hash(next)===current.sha256&&next.length===current.bytes,
    'wrong Select modal ownership afterimage');
   expectedCommits=[...expectedCommits,commit];
   expectedDigest=current.sha256;
  }
  demand(expectedDigest===members.get(caller.path),'wrong current Overlay caller identity');
  const history=git('log','--format=%H','--reverse',caller.base+'..HEAD','--',caller.path).toString().trim().split('\n');
  demand(isDeepStrictEqual(history,expectedCommits),'wrong current Overlay caller history');
  const diff=git('diff','--full-index','--no-ext-diff','--no-textconv',caller.base,packet.checked_source,'--',caller.path);
  demand(hash(diff)===caller.full_patch_sha256,'wrong current Overlay caller patch');
 }
}
function verifyPrior(root,entry,scope){
 const known=priorRecords[entry.sha],old=entry.prior_disposition_record;
 demand(known&&old&&hash(Buffer.from(stable(old)))===known.row,'prior disposition record changed');
 demand(entry.diff_sha256===scope.patch&&old.evidence_report===known.report,'prior or current digest binding changed');
 const currentPatch='compatibility/rc/overlay-inherited-original-patches/'+entry.sha+'.patch';
 const reviewPath='compatibility/rc/overlay-inherited-original-patches/'+entry.sha+'.json';
 demand(entry.evidence_report===reviewPath&&hash(readEvidenceMember(root,currentPatch))===scope.patch,'current complete patch changed');
 const reviewBytes=readEvidenceMember(root,reviewPath);demand(hash(reviewBytes)===reviewHashes[entry.sha],'current individual review changed');
 const review=JSON.parse(reviewBytes);const src=review.prior_disposition_source,p=src?.prior_source_review,d=review.digest_provenance;
 const archive='compatibility/rc/overlay-inherited-prior/'+known.reportHash+'.json.gz';
 demand(src?.base_commit==='9be00b7baf32477b8e521305efa36273589566b9'&&src.ledger_path==='compatibility/f10/disposition-ledger/ledger.json'&&src.prior_entry_canonical_sha256===known.row&&p?.path===known.report&&p.sha256===known.reportHash&&p.archive_path===archive&&p.archive_sha256===known.archiveHash&&p.compression==='gzip','prior review metadata changed');
 const zipped=readEvidenceMember(root,archive);demand(hash(zipped)===known.archiveHash&&hash(gunzipSync(zipped))===known.reportHash,'prior review archive changed');
 demand(d?.current_complete_patch?.sha256===scope.patch&&d.prior_top_level_ledger_diff?.sha256===(old.diff_sha256??null)&&d.prior_top_level_ledger_diff?.format_or_scope?.includes('unknown'),'digest provenance changed');
 if(known.fullIndex){const diff='compatibility/rc/overlay-inherited-prior/'+entry.sha+'.full-index.diff';demand(d.prior_mechanical_join_diff?.path===diff&&d.prior_mechanical_join_diff.sha256===known.fullIndex&&hash(readEvidenceMember(root,diff))===known.fullIndex,'prior mechanical diff changed');}
 return review;
}
export function overlayInheritedRequirements(sha,line){return line==='main'&&subjects.has(sha)?{sha,kind,patch:subjects.get(sha)}:null;}
export function validateOverlayInherited({root,entry,proof,request,line}){
 try {
  const scope=overlayInheritedRequirements(entry?.sha,line);demand(scope&&proof?.proof_kind===kind&&proof.diff_sha256===scope.patch&&isDeepStrictEqual(proof.affected_branches,['main']),'wrong overlay subject scope');
  const review=verifyPrior(root,entry,scope);
  if(review.individual_proof){
   demand(isDeepStrictEqual(proof,review.individual_proof)&&entry.reason===review.owned_and_peer_reachability&&
    isDeepStrictEqual(entry.files,review.files_and_hunks.map(x=>x.path)),'wrong reviewed overlay lifecycle scope');
  }
  demand(proof.reachable_behavior?.kind==='executed-delegation'&&proof.reachable_behavior.id==='overlay-inherited-native/'+entry.sha,'wrong overlay delegation');
  const live=observePackedOverlay({root,request,sha:entry.sha});
  return {ok:true,detail:'Fixed producer reexecuted on the current packed artifact; bounded Chromium overlay behavior observed. Fixture negatives are not upstream mutations; full browser, security and G11 gates remain separate.',execution:'live-packed-native-overlay',...live};
 }catch(error){return {ok:false,detail:error.message}}
}

export function requiresOwnedTooltipNative(entry){
 return ownedTooltipSubjects.has(entry?.sha);
}

export function overlayPinnedMembers(){
 return [...members].map(([path,sha256])=>({path,sha256}));
}

export function overlayToolchainRecord(profile){
 const path=profile.id==='linux-x64-nix-node24.22.3-chromium151'?'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json':
  profile.arch==='arm64'?'compatibility/rc/overlay-inherited-toolchain-main.json':'compatibility/rc/overlay-inherited-toolchain-main-x64-provisional.json';
 return {path,sha256:members.get(path)};
}

export function verifyOverlayObservation(observation,{nonce,library,profile}){
 const expectedCases=['none',...Object.values(faults)].sort();
 demand(observation?.schema_version===1&&observation.kind==='overlay-inherited-live-native'&&
  observation.nonce===nonce&&observation.artifact_sha256===library.sha256&&
  observation.fixture_faults_are_upstream_mutations===false&&observation.toolchain_verified_before_and_after===true&&
  observation.toolchain_profile===profile.id&&observation.toolchain_record_sha256===overlayToolchainRecord(profile).sha256&&
  observation.fixture_sha256===members.get('testing/overlay-inherited/consumer.ts'),'wrong live overlay observation');
 demand(isDeepStrictEqual(Object.keys(observation.results??{}).sort(),expectedCases)&&
  Object.values(observation.results).every(x=>x.result.nonce===nonce&&x.browser.product===profile.browser_product),
  'wrong live overlay browser identity or case roster');
 const verified=verify(observation);
 demand(verified.pass&&isDeepStrictEqual(verified.results,observation.contracts),'wrong live overlay contracts');
 return verified.results;
}

export function overlayOutputRecords(rows,runId,invocation){
 const records=new Map();
 for(const row of rows){
  if(row?.execution!=='live-packed-native-overlay'&&row?.execution!=='live-packed-native-owned-tooltip')continue;
  demand(typeof row.nonce==='string'&&/^[a-f0-9]{32}$/.test(row.nonce)&&row.output==='overlay-live-'+row.nonce+'.json'&&
   row.run_id===runId&&row.invocation_id===invocation&&typeof row.sha256==='string'&&/^[a-f0-9]{64}$/.test(row.sha256)&&
   Number.isSafeInteger(row.bytes)&&row.bytes>0,'wrong live overlay output identity');
  const path='evidence/upstream-audit-disposition/'+invocation+'/'+row.output;
  const record={path,sha256:row.sha256,bytes:row.bytes}, prior=records.get(path);
  demand(!prior||isDeepStrictEqual(prior,record),'conflicting live overlay output');
  records.set(path,record);
 }
 return [...records.values()];
}

export function validateOwnedTooltipNative({root,entry,proof,request}){
 try {
  const subject=ownedTooltipSubjects.get(entry?.sha);
  demand(subject&&(request?.line??proof?.affected_branches?.[0])==='main'&&
   proof?.proof_kind==='artifact-required-individual-behavior'&&entry.final_disposition===subject.disposition&&
   entry.diff_sha256===subject.patch&&proof.diff_sha256===subject.patch&&
   isDeepStrictEqual(proof.affected_branches,['main']),'wrong owned Tooltip subject scope');
  const id=subject.behavior+'/'+entry.sha;
  demand(isDeepStrictEqual(proof.reachable_behavior,{kind:'executed-owned-behavior',id}),'wrong owned Tooltip behavior');
  const reviewBase=subject.folder+entry.sha;
  demand(entry.evidence_report===reviewBase+'.json'&&
   hash(readEvidenceMember(root,reviewBase+'.patch'))===subject.patch,'wrong complete owned Tooltip patch');
  const bytes=readEvidenceMember(root,entry.evidence_report);
  demand(hash(bytes)===subject.review,'wrong owned Tooltip review');
  const review=JSON.parse(bytes);
  demand(entry.prior_disposition_record&&hash(Buffer.from(stable(entry.prior_disposition_record)))===
   review.prior_entry_canonical_sha256&&isDeepStrictEqual(proof,review.individual_proof)&&
   isDeepStrictEqual(entry.files,review.upstream_paths)&&entry.reason===review.decision,'wrong owned Tooltip ledger binding');
  demand(members.get(review.source_member.path)===review.source_member.sha256,'wrong owned Tooltip source identity');
  const live=observePackedOverlay({root,request,sha:entry.sha});
  return {ok:true,detail:subject.detail,execution:'live-packed-native-owned-tooltip',...live};
 }catch(error){return {ok:false,detail:error.message}}
}

function observePackedOverlay({root,request,sha}){
  for(const [path,digest] of members)demand(hash(readEvidenceMember(root,path))===digest,'overlay source identity changed: '+path);
  verifyCurrentCallers(root);
  const runtime=validatePackedConsumerRun({root,request});demand(runtime.ok,'packed run not accepted: '+runtime.detail);
  const profile=selectInheritedNativeProfile(root);
  const key=JSON.stringify([profile.id,request.runDir,request.runId,runtime.library.sha256,request.invocation]);let live=cache.get(key);
  if(!live){const run=JSON.parse(readEvidenceMember(request.runDir,'run.json'));const lib=run.artifacts.find(x=>x.id==='library');const nonce=randomBytes(16).toString('hex');const archive=join(request.runDir,lib.path);
   const env={PATH:process.env.PATH,HOME:process.env.HOME,CHROME_BIN:process.env.CHROME_BIN,NODE_OPTIONS:'',LANG:'C.UTF-8'};
   const child=spawnSync(process.execPath,[join(root,'scripts/overlay-inherited-native-run.mjs'),archive,runtime.library.sha256,request.outputDir,nonce],{cwd:root,env,encoding:'utf8',timeout:180000,maxBuffer:16*1024*1024});
   demand(child.status===0&&!child.error&&!child.signal,'overlay producer failed: '+String(child.error?.message||child.stderr||child.status).slice(-800));
   const observation=JSON.parse(child.stdout);
   const contracts=verifyOverlayObservation(observation,{nonce,library:runtime.library,profile});
   const output=`overlay-live-${nonce}.json`;
   const bytes=Buffer.from(JSON.stringify({...observation,run_id:request.runId,invocation_id:request.invocation,binding:request.binding})+'\n');
   writeFileSync(join(request.outputDir,output),bytes,{flag:'wx'});
   live={output,sha256:hash(bytes),bytes:bytes.length,nonce,run_id:request.runId,invocation_id:request.invocation,library:runtime.library,contracts};
   cache.set(key,live);
  }
  const selected=live.contracts.find(x=>x.sha===sha);demand(selected?.baseline===true&&selected.fault_accepted===false,'overlay contract failed');
  return live;
}
