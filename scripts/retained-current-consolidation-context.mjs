/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
/** Current context for the original32 source predicate, not test execution. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {retainedCurrentContextIdentity} from './retained-current-context-identity.mjs';
import {mainTooltipRoutingSource} from './tooltip-material16-routing-epoch.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {buildScopeEvidenceOk} from './upstream-build-scope-evidence.mjs';
import {inspectHarnessPreparation} from './harness-animation-preparation-evidence.mjs';
const SELF='scripts/retained-current-consolidation-context.mjs',image=readFileSync(fileURLToPath(import.meta.url));
const REVIEW={path:'compatibility/rc/main-retained-consolidation-current-review-v1.json',sha256:'7cb43710d9b172892311ce378ae0a6813f0fe928870f7696b725776e5c66fb3d',bytes:4591};
const CONTINUATION={path:'compatibility/rc/retained-main-consolidation-source-continuation-3ac.json',sha256:'f2d830fc2deb31492d9f3756b37478a1c446b4932c4d21465352732b9d26ed1c',bytes:4276};
const PRODUCT_CONTINUATION = {
 path: 'compatibility/rc/retained-current-context-product-continuation-v1.json',
 sha256: '28b681a7aec237d7a8fa89b3398cc60a50456bac20892bbb8d233ec905f9b977', bytes: 7302,
};
const IDENTITY_CONTINUATION = {
 path: 'scripts/retained-current-context-identity.mjs',
 sha256: 'ecf3466ff9e32534cd1c29b31dc249ece50b84f057117a1516ceb78be4088066', bytes: 45815,
 commit: '9b38ba44c9c01166578a19d778518a826d97416c',
};
const CURRENT_IDENTITY = {
 path: IDENTITY_CONTINUATION.path,
 sha256: '2d48235702d1c6fd8510b11076663731502956fce8dd04fe1f92e48ddc48bbd6', bytes: 48381,
 commit: '933952bc90e4dbedbef5a85d42b05c6c2577ef7a',
};
const SELECT_LAYOUT_IDENTITY = {
 path: IDENTITY_CONTINUATION.path,
 sha256: '6ab040eb9af7904fa7306005f469df3b5ae9c7f3f627e106acdf5a99e12e2bd9', bytes: 48916,
 commit: 'c667fd4d3ee5ae07bd62bbb06761ba587964c7a4',
};
const CURRENT_FRAME_COMMIT = 'ac0df3beec6fff0c202b5bc70721268443475686';
const CURRENT_FRAME_IDENTITY = {
 path: IDENTITY_CONTINUATION.path,
 sha256: '5085f1a6e008da6eef4a11b7711dc14bcd4b7ef810e8996fc553bcf0efbdabaf', bytes: 51270,
};
const CURRENT_PACKAGE_AND_LABEL_COMMIT = '67ea248438ab9c47adaa65acacfb1ef2549d215e';
const CURRENT_PACKAGE_MANIFEST_COMMIT = '2332ad515c30d0975dfa63b0316ecf6b0b77484f';
const CURRENT_PACKAGE_AND_LABEL_IDENTITY = {
 path: IDENTITY_CONTINUATION.path,
 sha256: 'e533105ce25703e575ad6159295b36cb2f303b9a90ea33dac56dacda8cd73d6f', bytes: 54439,
};
const CURRENT_IDENTITY_HISTORY = [
 {commit: '5da83fb15087bd75d97ce36f8cd79c31b2b89085',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: 'c9ddf22757ec7bd685f86f1ef4891ed05ac8c83852aea296f9fad742e63db18c', bytes: 54549}},
 {commit: '83efc1f217a00783d09b5318ecde72184b2db6ee',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: 'cd4a17a7bc62931a5494f1d26fe94973ae953b44a2a7e73e4820466496dde57b', bytes: 56180}},
 {commit: '400fe062af600586b91de8c968abf5fa0c6efe91',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '7656e6642e20561ce8b0f5fe54dcf8deabb0e8ea45821ee49f09b9f80d2e6749', bytes: 57745}},
 {commit: '16c5b4316d0f2d982c4a8a4be8625a5c243fecbb',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '88bac9508283aed6c3d6fcd1d7fcc05ffb92a26a0d80c844990ae0f25328c4ba', bytes: 59198}},
 {commit: 'cebb19883a0ad94bcce088b7c725daebe5c0352b',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '297cb3ca6331f49909cc990881824a6e6072b083444be3bc62c7953eedb5af18', bytes: 60752}},
 {commit: '84d66e59239a77d56ddcbb4c9b44975cc9bd8a43',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '4ae7a1d30da88d8d50f62395f45f68c4de1e1d156b96379f69256fb66710e357', bytes: 62108}},
 {commit: '435c84e17a7f29f9f88a9042a0f86b50cc4ef2c7',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '7bb1b91f60e25b1cd4502db442e16d6e0872e18606e6bd323186fd8396843323', bytes: 63064}},
 {commit: '4817b00f3b82ac00ea9b38deb9e533d0b7ead1cf',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '9a16a7604d55bd6d5f028847a57e5419612a0c7644ac3426d77bd36cf202841c', bytes: 63965}},
 {commit: '9ccfe8a22cb29e3ba9e62ffa481fff6c8403fd1e',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '6100e42c993d9081b70d58376ce50472c3e211fe366f2923b5d66776cf79993b', bytes: 64866}},
 {commit: '681c28ad6620f969314a8b8f23770dd63ab43fa2',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '874350a5fe5e3736e7f905c5f78439609563582f10a0d4cdb9373d35d7a8502d', bytes: 66381}},
 {commit: '467a524542d45519100b9d0629e0823cb60dbf3c',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: 'ea42e6dc90709202bb1f4c5521334824369673b74231603ba666dd2106e2b123', bytes: 68314}},
 {commit: 'fc7b650eeb107f8ea0d1841a4a287f87f7b3d92e',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '342cd6d9b951b6cb5d88e4a63f5e677cb4c20d01045899a273e916f4a791f52e', bytes: 70500}},
 {commit: '9e2d154a7b2cee4312fb217d5591fd47464165bc',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: 'cc3a88662ba4a4d28e1dd6e8a0dcebfe6854f8211a1709b120d36ba3f1a7e716', bytes: 73402}},
 {commit: '0a973189c8308b417d8a65b95d4024efc4bd3da3',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '92e0ada26240ab9705cef698f88be9473ab7a13bf258a4d46506ab7a0d81b6de', bytes: 73825}},
 {commit: 'a87576566257f18b288facfe9cc92a2479df92df',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '5c550f46180189fdc194aa33a250a3fbf6d01a099dd764a2fba895830c524a33', bytes: 74936}},
 {commit: '6c43cf266324c7e395a6a8e8ca5b26ad190191b0',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '1a224c4b370923fa03e68ee9b369a59132de2b30cd3473b949151b72874a49bd', bytes: 75540}},
 {commit: 'c9db77fa11f5f13206d1287d7e3c84a77be70330',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '5991d34d85a88b83ea1516317b05f07ef83c8768de79b80d584c4e9156d10967', bytes: 75618}},
 {commit: '1eecd9e28e0c521315aa5146a35f6cb076e006c8',
  ref: {path: IDENTITY_CONTINUATION.path,
   sha256: '69e91a94db1d26791a91f88339292a9208df35a432ed7c6a9ff1809ab25cc39b', bytes: 77628}},
];
const CURRENT_FRAME_BUILD = {
 path: 'scripts/retained-current-build-context.mjs',
 sha256: '1414d5289510904a0ae82fd74b6d3f05baa27c8a6a20397fb2ac0952e6a5bdb1', bytes: 10827,
};
const CURRENT_BUILD = {
 commit: '405c051c6b94e907fa5fff762e091204c466fbff',
 ref: {path: CURRENT_FRAME_BUILD.path,
  sha256: '8225b076fcb37cca1f5744d5286540998dd8f0798fd6839f66aaa2bc94d3fa87', bytes: 10857},
};
const COMMIT='768dfecc21b297e9c4d89940283c63c31a03dab2';
const PROGRAMS=[
 {path:'scripts/upstream-build-scope-evidence.mjs',sha256:'6136c1ec1a83b93086b056c2f73cd533f6f0abab59dd50b642b0579f1b7ad1c8',bytes:18011},
 {path:'scripts/retained-current-build-context.mjs',sha256:'e45168bb5c73f85bfd0ce02318da9099c3f97e950daebec80e36908de8c3294d',bytes:6752},
 {path:'scripts/retained-current-context-identity.mjs',sha256:'f31427e4aab15bff12a2003931d1ef881fdf9c78d7139cc3473326dbc0f7a067',bytes:9540},
];
const REPORTS={
 'compatibility/rc/c04-main32-consolidation-source-v1.json':'ac2ed346e6b1cb72ed27529a356a3e18b85e7a2f5b6c74d2d3db29e814b0f082',
 'compatibility/rc/packed-upstream-source-test-consolidation.json':'075244bfbac4d46cca909863054578ec44cfd2775dc74d407d18bd73379a0755',
 'compatibility/rc/c04-main32-consolidation-prior-rows-v1.json':'953da7d42d8cba426ece39fbdc9d6b15d581549974d32c84e3fa1be13a32ca05',
 'compatibility/rc/c04-main32-consolidation-ledger-delta-v1.json':'fd35ea81eb923efaf5b906cbe7ed0ac74d0d711e5e4d4c423c1ea1b4826841e1',
};
const sha=raw=>createHash('sha256').update(raw).digest('hex');
let consolidationActive=false,consolidationReentered=false;
function consolidationTransaction(fn){if(consolidationActive){consolidationReentered=true;throw new Error('retained consolidation reentry');}consolidationActive=true;consolidationReentered=false;try{const value=fn();assert.equal(consolidationReentered,false,'retained consolidation reentry');return value;}finally{consolidationActive=false;}}
export function retainedCurrentConsolidationContext(options){return consolidationTransaction(()=>createRetainedCurrentConsolidationContext(options));}
function createRetainedCurrentConsolidationContext({root,read,body}){
 const physical=path=>readEvidenceMember(root,path),source=retainedCurrentContextIdentity({root,read}),bound=new Map();
 const member=(path,digest,bytes)=>{const raw=physical(path);assert.equal(sha(raw),digest,path);if(bytes!==undefined)assert.equal(raw.length,bytes);assert.ok(raw.equals(read(path)),'nonphysical current consolidation '+path);assert.ok(raw.equals(physical(path)));const ref={path,sha256:digest,bytes:raw.length};if(bound.has(path))assert.deepEqual(bound.get(path),ref);else bound.set(path,ref);return raw;};
 bound.set(SELF,{path:SELF,sha256:sha(image),bytes:image.length});assert.ok(physical(SELF).equals(image));
 const review=JSON.parse(member(REVIEW.path,REVIEW.sha256,REVIEW.bytes));
 assert.equal(review.role,'finite main current-context revalidation of retained32 consolidation source scope');
 assert.equal(review.source_context_commit,'4e6f608402e99da9fb550bb46040aa68a648440a');assert.equal(review.build_owner_commit,COMMIT);
 assert.equal(review.exact_relocation_subjects,27);assert.equal(review.individual_non_exact_subjects,5);
 for(const field of ['original_dispositions_changed','historical_reports_rewritten','runtime_artifact_floor_or_security_qualification'])assert.equal(review[field],false);
 assert.equal(review.g11_claim,'not-passed');
 for(const [path,digest]of Object.entries(REPORTS))member(path,digest);
 assert.deepEqual(JSON.parse(physical(review.original_report.path)),body);assert.equal(REPORTS[review.original_report.path],review.original_report.sha256);
 assert.deepEqual(review.individual_non_exact_revalidation.map(row=>row.sha).sort(),body.reviews.filter(row=>row.individual_source_review).map(row=>row.sha).sort());
 for(const row of review.individual_non_exact_revalidation){assert.ok(row.reason.length>100);assert.equal(body.reviews.find(r=>r.sha===row.sha).individual_source_review.retained_sources[0].family,row.family);}
 const env={PATH:process.env.PATH,LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'};
 const git=(args,input)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,input,maxBuffer:64*1024*1024});
 git(['merge-base','--is-ancestor',COMMIT,'HEAD']);
 const continuation=JSON.parse(member(CONTINUATION.path,CONTINUATION.sha256,CONTINUATION.bytes));
 for(const [key,value]of Object.entries({schema_version:1,role:'main-consolidation-current-source-continuation',original_testing_commit:'e1848d4e3a04b31cbb616f16b77d80525f6a7a5c',original_review_commit:COMMIT,inventory_metadata_commit:'ce9cd3d0b76e240ad0ffc03e2a05ff41f8f363ab',source_commit:'3ac10c5438c5636504f7dd909bf7c50387c649d7',source_only:true,original_reports_rewritten:false,runtime_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(continuation[key],value,key);
 for(const [a,b]of [[continuation.original_testing_commit,COMMIT],[COMMIT,continuation.inventory_metadata_commit],[continuation.inventory_metadata_commit,continuation.source_commit],[continuation.source_commit,'HEAD']])git(['merge-base','--is-ancestor',a,b]);
 const gitBody=(commit,ref)=>{assert.equal(git(['rev-parse',commit+':'+ref.path]).toString().trim(),ref.blob_oid);const raw=git(['show',commit+':'+ref.path]);assert.equal(sha(raw),ref.sha256,ref.path);assert.equal(raw.length,ref.bytes,ref.path);return raw;};
 const productContinuation = JSON.parse(member(PRODUCT_CONTINUATION.path, PRODUCT_CONTINUATION.sha256, PRODUCT_CONTINUATION.bytes));
 assert.equal(productContinuation.source_base, continuation.inventory_metadata_commit);
 assert.equal(productContinuation.historical_execution_reattributed, false);
 const inventoryPath = 'testing/legacy-runner/historical-inventory.json';
 const lateInventory = productContinuation.transitions.find(row => row.path === inventoryPath);
 assert.deepEqual(lateInventory.steps[0].before, continuation.current_inventory);
 assert.deepEqual(productContinuation.inventory_rows.map(row => row.family), ['core', 'input']);
 const identityHead = IDENTITY_CONTINUATION.commit;
 assert.deepEqual(git(['log', '--format=%H', '--reverse', continuation.source_commit + '..HEAD', '--',
  IDENTITY_CONTINUATION.path]).toString().trim().split('\n'),
  [identityHead, '59d51bc9e708abeb4441a62d1929a768ca46c863', CURRENT_IDENTITY.commit, SELECT_LAYOUT_IDENTITY.commit,
   CURRENT_FRAME_COMMIT, CURRENT_PACKAGE_AND_LABEL_COMMIT, CURRENT_PACKAGE_MANIFEST_COMMIT,
   ...CURRENT_IDENTITY_HISTORY.map(step => step.commit)]);
 assert.deepEqual(source.bound.find(ref => ref.path === IDENTITY_CONTINUATION.path),
  CURRENT_IDENTITY_HISTORY.at(-1).ref);
 const programs = new Map();
 assert.deepEqual(continuation.programs.map(row=>row.path),PROGRAMS.map(ref=>ref.path));
 for(let i=0;i<PROGRAMS.length;i++){
  const old=PROGRAMS[i],row=continuation.programs[i];assert.deepEqual({path:row.before.path,sha256:row.before.sha256,bytes:row.before.bytes},old);assert.equal(row.current.path,row.path);
  gitBody(COMMIT,row.before);const after=gitBody(continuation.source_commit,row.current);
  if (row.path === IDENTITY_CONTINUATION.path) {
   const before = git(['show', identityHead + '^:' + row.path]);
   assert.ok(before.equals(after));
   const reviewed = git(['show', identityHead + ':' + row.path]);
   assert.equal(sha(reviewed), IDENTITY_CONTINUATION.sha256);
   assert.equal(reviewed.length, IDENTITY_CONTINUATION.bytes);
   const priorCurrent = git(['show', CURRENT_IDENTITY.commit + ':' + row.path]);
   assert.equal(sha(priorCurrent),CURRENT_IDENTITY.sha256);
   assert.equal(priorCurrent.length,CURRENT_IDENTITY.bytes);
   assert.ok(git(['show',SELECT_LAYOUT_IDENTITY.commit+'^:'+row.path]).equals(priorCurrent));
   const live = git(['show', SELECT_LAYOUT_IDENTITY.commit + ':' + row.path]);
   assert.equal(sha(live), SELECT_LAYOUT_IDENTITY.sha256);
   assert.equal(live.length, SELECT_LAYOUT_IDENTITY.bytes);
   assert.ok(git(['show',CURRENT_FRAME_COMMIT+'^:'+row.path]).equals(live));
   const prior = git(['show',CURRENT_FRAME_COMMIT+':'+row.path]);
   assert.equal(sha(prior),CURRENT_FRAME_IDENTITY.sha256);
   assert.equal(prior.length,CURRENT_FRAME_IDENTITY.bytes);
   assert.ok(git(['show',CURRENT_PACKAGE_AND_LABEL_COMMIT+'^:'+row.path]).equals(prior));
   const intermediate=git(['show',CURRENT_PACKAGE_AND_LABEL_COMMIT+':'+row.path]);
   assert.equal(sha(intermediate),'38d8fc7726e8a81a498534163d5394c054de8f5e99b6c55551627a8e789bf543');
   assert.ok(git(['show',CURRENT_PACKAGE_MANIFEST_COMMIT+'^:'+row.path]).equals(intermediate));
   let latest = git(['show', CURRENT_PACKAGE_MANIFEST_COMMIT + ':' + row.path]);
   assert.equal(sha(latest), CURRENT_PACKAGE_AND_LABEL_IDENTITY.sha256);
   assert.equal(latest.length, CURRENT_PACKAGE_AND_LABEL_IDENTITY.bytes);
   for (const {commit, ref} of CURRENT_IDENTITY_HISTORY) {
    assert.ok(git(['show', commit + '^:' + row.path]).equals(latest));
    latest = git(['show', commit + ':' + row.path]);
    assert.equal(sha(latest), ref.sha256);
    assert.equal(latest.length, ref.bytes);
   }
   const finalRef = CURRENT_IDENTITY_HISTORY.at(-1).ref;
   assert.ok(member(row.path, finalRef.sha256, finalRef.bytes).equals(latest));
   programs.set(row.path,finalRef);
  } else if (row.path === CURRENT_FRAME_BUILD.path) {
   assert.deepEqual(git(['log', '--format=%H', '--reverse', continuation.source_commit + '..HEAD', '--',
    row.path]).toString().trim().split('\n'), [CURRENT_FRAME_COMMIT, CURRENT_BUILD.commit]);
   assert.ok(git(['show', CURRENT_FRAME_COMMIT + '^:' + row.path]).equals(after));
   const previous = git(['show', CURRENT_FRAME_COMMIT + ':' + row.path]);
   assert.equal(sha(previous), CURRENT_FRAME_BUILD.sha256);
   assert.equal(previous.length, CURRENT_FRAME_BUILD.bytes);
   assert.ok(git(['show', CURRENT_BUILD.commit + '^:' + row.path]).equals(previous));
   const committed = git(['show', CURRENT_BUILD.commit + ':' + row.path]);
   const {path, sha256, bytes} = CURRENT_BUILD.ref;
   assert.ok(member(path, sha256, bytes).equals(committed));
   programs.set(row.path, CURRENT_BUILD.ref);
  } else {
   assert.ok(member(row.path,row.current.sha256,row.current.bytes).equals(after));
   programs.set(row.path, row.current);
  }
  const log=git(['log','--format=%H',COMMIT+'..'+continuation.source_commit,'--',row.path]).toString().trim();assert.deepEqual(log?log.split('\n'):[],row.history);
 }
 const assertBuildChecker=()=>{assert.equal(sha(Buffer.from(buildScopeEvidenceOk.toString())),'586895c06859bafdf46f506f30e1909384f1d452e1e9d13496c18abb338d0080');for(const ref of programs.values())member(ref.path,ref.sha256,ref.bytes);
  // The last callback may change an earlier program; finish without callbacks.
  for(const ref of programs.values()){const raw=physical(ref.path);assert.equal(sha(raw),ref.sha256,ref.path);assert.equal(raw.length,ref.bytes,ref.path);}
 };
 const profile=source.beforeContexts.find(row=>row.report.path===body.main_current_context.build_report.path);assert.ok(profile);
 const current=new Map([...source.products,...source.inputs].map(ref=>[ref.path,ref]));
 const beforeTesting=profile.products.filter(ref=>ref.path.includes('/testing/')),currentTesting=source.products.filter(ref=>ref.path.includes('/testing/'));
 assert.equal(beforeTesting.length,163);assert.equal(currentTesting.length,163);assert.deepEqual(beforeTesting.map(r=>r.path),currentTesting.map(r=>r.path));
 const oldTesting=continuation.original_testing_member,newTesting=continuation.current_testing_member;gitBody(continuation.original_testing_commit,oldTesting);gitBody(continuation.source_commit,newTesting);
 const differences=beforeTesting.filter((ref,i)=>ref.sha256!==currentTesting[i].sha256||ref.bytes!==currentTesting[i].bytes);assert.deepEqual(differences,[{path:oldTesting.path,sha256:oldTesting.sha256,bytes:oldTesting.bytes}]);assert.deepEqual(current.get(newTesting.path),{path:newTesting.path,sha256:newTesting.sha256,bytes:newTesting.bytes});
 // Bind every actual harness read and retain the unchanged original recipe;
 // no historical code body is used as a current physical source.
 const harnessRead=path=>{const raw=physical(path);return member(path,sha(raw),raw.length);},prepared=inspectHarnessPreparation(harnessRead);
 assert.equal(prepared.files,12);assert.equal(prepared.case_callbacks_unchanged,165);assert.equal(prepared.fixture_classes_unchanged,15);
 const oldRef=profile.inputs.find(ref=>ref.path===inventoryPath);assert.ok(oldRef);
 const beforeBytes=gitBody(continuation.original_testing_commit,continuation.original_inventory);assert.equal(sha(beforeBytes),oldRef.sha256);assert.equal(beforeBytes.length,oldRef.bytes);
 const middleBytes=gitBody(COMMIT,continuation.review_inventory),nowBytes=gitBody(continuation.inventory_metadata_commit,continuation.current_inventory);
 const liveRef = lateInventory.steps.at(-1).after;
 const actual=member(inventoryPath,current.get(inventoryPath).sha256,current.get(inventoryPath).bytes);
 const reviewedInventory = gitBody(productContinuation.source_checkpoint,liveRef);
 const tooltip = mainTooltipRoutingSource(root);
 assert.ok(tooltip);
 const inventoryStep = tooltip.transitions.find(step => step.path === inventoryPath);
 assert.equal(inventoryStep.before.sha256, sha(reviewedInventory));
 assert.deepEqual(inventoryStep.after, tooltip.currentInventory.before);
 assert.deepEqual(current.get(inventoryPath), tooltip.currentInventory.after);
 assert.ok(actual.equals(tooltip.currentInventory.currentBytes));
 const {rows: reviewedRows, ...reviewedHeader} = JSON.parse(reviewedInventory);
 const {rows: currentRows, ...currentHeader} = JSON.parse(tooltip.currentInventory.previousBytes);
 assert.deepEqual(currentHeader, reviewedHeader);
 assert.equal(currentRows.length, reviewedRows.length);
 const tooltipSpecPath = 'projects/ngx-material-legacy/legacy-tooltip/tooltip.spec.ts';
 const tooltipSource = tooltip.transitions.find(step => step.path === tooltipSpecPath);
 assert.ok(tooltipSource);
 const tooltipIndex = reviewedRows.findIndex(row => row.candidate === tooltipSpecPath);
 assert.ok(tooltipIndex >= 0);
 const oldTooltip = reviewedRows[tooltipIndex], currentTooltip = currentRows[tooltipIndex];
 assert.equal(oldTooltip.candidate_sha256, tooltipSource.before.sha256);
 assert.equal(currentTooltip.candidate_sha256, tooltipSource.after.sha256);
 assert.deepEqual({...currentTooltip, candidate_sha256: oldTooltip.candidate_sha256,
  execution: oldTooltip.execution, prior_candidate_snapshots: oldTooltip.prior_candidate_snapshots},oldTooltip);
 assert.equal(currentTooltip.execution.bound_to_current_head, false);
 const tooltipHistory = currentTooltip.prior_candidate_snapshots;
 assert.equal(tooltipHistory.length, oldTooltip.prior_candidate_snapshots.length + 1);
 assert.deepEqual(tooltipHistory.slice(0, -1), oldTooltip.prior_candidate_snapshots);
 const archivedTooltip = tooltipHistory.at(-1);
 assert.equal(archivedTooltip.candidate_sha256, oldTooltip.candidate_sha256);
 assert.equal(archivedTooltip.adaptation, oldTooltip.adaptation);
 assert.deepEqual(archivedTooltip.execution, oldTooltip.execution);
 assert.equal(archivedTooltip.current_source_binding, false);
 assert.deepEqual(currentRows.map((row, index) => index === tooltipIndex ? oldTooltip : row), reviewedRows);
 const before=JSON.parse(beforeBytes),middle=JSON.parse(middleBytes),after=JSON.parse(nowBytes);
 const {rows:oldRows,...oldHeader}=before,{rows:middleRows,...middleHeader}=middle,{rows:newRows,...newHeader}=after;assert.deepEqual(middleHeader,oldHeader);assert.deepEqual(newHeader,middleHeader);assert.equal(oldRows.length,57);assert.equal(middleRows.length,57);assert.equal(newRows.length,57);
 // Authenticate all 57 original review-frame candidate bodies in one Git
 // transaction. This is the same whole-byte comparison, without 57 processes.
 const candidateBatch=git(['cat-file','--batch'],Buffer.from(middleRows.map(row=>COMMIT+':'+row.candidate+'\n').join('')));let candidateOffset=0;
 for(const row of middleRows){const end=candidateBatch.indexOf(10,candidateOffset);assert.ok(end>=candidateOffset);const header=candidateBatch.subarray(candidateOffset,end).toString().split(' ');candidateOffset=end+1;assert.equal(header.length,3);assert.equal(header[1],'blob');const size=Number(header[2]);assert.ok(Number.isSafeInteger(size)&&size>=0&&candidateOffset+size<candidateBatch.length);const raw=candidateBatch.subarray(candidateOffset,candidateOffset+size);assert.equal(createHash('sha1').update(Buffer.from('blob '+size+'\0')).update(raw).digest('hex'),header[0]);assert.equal(sha(raw),row.candidate_sha256,row.candidate);candidateOffset+=size;assert.equal(candidateBatch[candidateOffset++],10);}assert.equal(candidateOffset,candidateBatch.length);
 const lateRows = new Map(productContinuation.inventory_rows.map(row => [row.index, row]));
 const {rows:liveRows,...liveHeader}=JSON.parse(reviewedInventory);
 assert.deepEqual(liveHeader,newHeader);
 assert.equal(liveRows.length,newRows.length);
 let changed=0,later=0;const changedLater=[];
 for(let index=0;index<oldRows.length;index++){
  const {candidate_sha256:oldSha,prior_candidate_snapshots:oldHistory,...oldRow}=oldRows[index];
  const {candidate_sha256:middleSha,prior_candidate_snapshots:middleHistory,...middleRow}=middleRows[index];assert.deepEqual(middleRow,oldRow);assert.equal(middleRow.execution.bound_to_current_head,false);
  assert.deepEqual((middleHistory??[]).slice(0,oldHistory?.length??0),oldHistory??[]);
  if(oldSha!==middleSha){changed++;const prior=middleHistory.find(row=>row.candidate_sha256===oldSha);assert.ok(prior);assert.deepEqual(prior.execution,oldRow.execution);assert.equal(prior.adaptation,oldRow.adaptation);}
  const {candidate_sha256:newSha,prior_candidate_snapshots:newHistory,...newRow}=newRows[index];assert.deepEqual(newRow,middleRow);
  const lateRow = lateRows.get(index), live = liveRows[index];
  assert.equal(newSha,lateRow?.before_sha256??live.candidate_sha256,newRow.candidate);
  if(middleSha!==newSha){later++;changedLater.push(newRow.family);assert.deepEqual((newHistory??[]).slice(0,-1),middleHistory??[]);const prior=newHistory.at(-1);assert.equal(prior.candidate_sha256,middleSha);assert.equal(prior.adaptation,middleRow.adaptation);assert.deepEqual(prior.execution,middleRow.execution);assert.equal(prior.current_source_binding,false);}else assert.deepEqual(newRows[index],middleRows[index]);
  if (lateRow) {
   assert.equal(lateRow.family,newRow.family);
   assert.equal(lateRow.candidate,newRow.candidate);
   assert.deepEqual({...live,candidate_sha256:newSha,prior_candidate_snapshots:newHistory},newRows[index]);
   assert.equal(live.candidate_sha256,lateRow.after_sha256);

   assert.deepEqual(live.prior_candidate_snapshots.slice(0,-1),newHistory??[]);
   const prior = live.prior_candidate_snapshots.at(-1);
   assert.equal(prior.candidate_sha256,newSha);
   assert.equal(prior.adaptation,newRow.adaptation);
   assert.deepEqual(prior.execution,newRow.execution);
   assert.equal(prior.current_source_binding,false);
  } else {
   assert.deepEqual(live,newRows[index]);
  }
  const reference = source.resolveReference({path: live.candidate, sha256: live.candidate_sha256});
  assert.deepEqual(reference, {kind:'current', reference:current.get(live.candidate)});
 }
 assert.equal(changed,8);assert.equal(later,7);assert.deepEqual(changedLater,['autocomplete','core','menu','select','table','tabs','tooltip']);
 const runnerReference=ref=>{const result=source.resolveReference(ref);assert.equal(result?.kind,'current');return result.reference;};
 for(const ref of body.main_current_context.historical_runner_inputs){const selected=runnerReference(ref);member(selected.path,selected.sha256,selected.bytes);}
 const assertCurrent=()=>{
  assertBuildChecker();for(const ref of bound.values())member(ref.path,ref.sha256,ref.bytes);
  source.assertCurrent();
  tooltip.assertCurrent();
  // Close proof/program observations without another caller callback.
  for(const ref of bound.values()){const raw=physical(ref.path);assert.equal(sha(raw),ref.sha256,ref.path);assert.equal(raw.length,ref.bytes);}
 };
 assertCurrent();return Object.freeze({runnerReference,assertCurrent:()=>consolidationTransaction(assertCurrent),assertBuildChecker:()=>consolidationTransaction(assertBuildChecker),
  current_testing_files:163,changed_inventory_candidates:8,subsequent_inventory_candidates:7,execution_claims_changed:false,g11_claim:'not-passed'});
}
