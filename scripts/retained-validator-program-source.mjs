/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
/** Three finite program identities. Historical code is data, never a reader. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {types} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
const SELF='scripts/retained-validator-program-source.mjs',image=readFileSync(fileURLToPath(import.meta.url));
const PACKET={path:'compatibility/rc/main-retained-validator-programs-v1.json',sha256:'e26a11ac20146aa41e5b2a540606cf659c627b5235ae09687a0bb3cea4b2780d',bytes:6968};
const CONTEXT_SUCCESSOR={path:'compatibility/rc/retained-validator-context-successor-4015.json',sha256:'55543fe7a1c7621e516b0ddde32711445b463ba47dcdeda0f2fa51bd33d0e1eb',bytes:2286};
const CONTEXT_CONTINUATION={path:'compatibility/rc/retained-validator-context-successor-149de.json',sha256:'ed55cab51218c54b292a1f33adef1d84edd68941e59b6fdfecd977546a8b9575',bytes:2591};
const METADATA_CONTINUATION={path:'compatibility/rc/retained-validator-context-successor-a0b77.json',sha256:'3b212875082485079b0def1efbb881bf0cbab2de6a4302ea69f3f6c2074d13fa',bytes:2524};
const BUILD_CONTINUATION={path:'compatibility/rc/retained-validator-build-context-successor-3ac.json',sha256:'44477a92abc7e9edc3a91722d846450d3a7c0719ee80c24b80208d87a8f76cf6',bytes:937};
const CONSOLIDATION_CONTINUATION={path:'compatibility/rc/retained-validator-consolidation-source-fd55-v1.json',sha256:'27300dcc8c0fd1f71855de34a35b6727bcda7e6f9980ac33b160db00d6144715',bytes:4098};
const LATEST_CONTEXT = {path: 'compatibility/rc/retained-validator-current-input-option-sources-v1.json',
 sha256: '0b55741f0e74ec293144259510d7dfe7e7a26051d27b7eaa1e342e800862b656', bytes: 6647};
const TEST_LEDGER = {path: 'compatibility/rc/main-test-ledger-program-continuation-v1.json',
 sha256: '495231d7037258e50bb7f62aa5343e2a514cd324a303133ef1dd070b6ef893f1', bytes: 3270};
const SELECT_LAYOUT = {path: 'compatibility/rc/current-main-select-layout-program-source-v1.json',
 sha256: '177066a7ef155438b817401983c7793fb3986c79c5e6c1e5a8bdea02230abedb', bytes: 6617};
const CURRENT_BUILD_TEST_PROGRAMS = {path:'compatibility/rc/main-current-build-and-test-review-programs-v1.json',
 sha256:'b0fe032e386f8fb3d52070c222d84bc9392c5678f42b6d0a0e7e44a8d6a0ae71',bytes:3455};
const AUTHORITY='1c4ace0fa7a0e7cc4d3e919f415e05ca5e46f3c0',INTERMEDIATE='4e6f608402e99da9fb550bb46040aa68a648440a',CURRENT='1b81670bc1390da94e7928c0fb24f361e1af08e8';
const PATHS=['scripts/upstream-build-scope-evidence.mjs','scripts/upstream-test-consolidation-evidence.mjs','scripts/upstream-bazel-build-scope.mjs'];
const sha=raw=>createHash('sha256').update(raw).digest('hex'),clean=ref=>({path:ref.path,sha256:ref.sha256,bytes:ref.bytes});
const safePath=path=>{assert.equal(typeof path,'string');assert.ok(!path.startsWith('/')&&!path.includes('\\')&&path.split('/').every(part=>part&&part!=='.'&&part!=='..'));return path;};
const exact=(raw,ref)=>{assert.ok(Buffer.isBuffer(raw));assert.equal(sha(raw),ref.sha256,ref.path);assert.equal(raw.length,ref.bytes,ref.path);};
export function retainedValidatorProgramSource({root=process.cwd(),read}={}){
 root=resolve(root);read??=path=>readEvidenceMember(root,path);assert.equal(typeof read,'function');
 const physical=path=>readEvidenceMember(root,safePath(path));assert.ok(physical(SELF).equals(image));
 const packetRaw=physical(PACKET.path);exact(packetRaw,PACKET);const packet=JSON.parse(packetRaw);
 assert.equal(packet.schema_version,1);assert.equal(packet.role,'finite-main-retained-validator-program-identities');
 assert.equal(packet.authority,AUTHORITY);assert.equal(packet.intermediate_commit,INTERMEDIATE);assert.equal(packet.current_commit,CURRENT);
 for(const [key,value]of Object.entries({historical_programs_executed:false,historical_program_bytes_returned_as_current:false,original_source_pins_rewritten:false,source_judgments_changed:0,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(packet[key],value,key);
 assert.deepEqual(packet.programs.map(row=>row.path),PATHS);assert.equal(packet.support.length,14);
 assert.equal(packet.source_input.path,'compatibility/rc/packed-upstream-source-inputs.json');assert.equal(packet.source_input.sha256,'971a35dd5a3f6007b419e333f7972ba676635822a833f5445021aa58445e2b27');
 const env={PATH:process.env.PATH,LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'};
 const git=(args,input)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,input,maxBuffer:8*1024*1024});
 for(const [before,after]of [[AUTHORITY,INTERMEDIATE],[INTERMEDIATE,CURRENT],[CURRENT,'HEAD']])git(['merge-base','--is-ancestor',before,after]);
 const verifyGit=(commit,refs)=>{
  const raw=git(['cat-file','--batch'],Buffer.from(refs.map(ref=>commit+':'+safePath(ref.path)+'\n').join('')));let offset=0;
  for(const ref of refs){const end=raw.indexOf(10,offset);assert.ok(end>=offset);const header=raw.subarray(offset,end).toString().split(' ');offset=end+1;assert.equal(header.length,3);assert.equal(header[0],ref.blob_oid);assert.equal(header[1],'blob');assert.match(header[2],/^\d+$/);const size=Number(header[2]);assert.ok(Number.isSafeInteger(size)&&size>=0&&offset+size<raw.length);exact(raw.subarray(offset,offset+size),ref);offset+=size;assert.equal(raw[offset++],10);}
  assert.equal(offset,raw.length);
 };
 verifyGit(AUTHORITY,[packet.source_input,...packet.programs.map(row=>row.before)]);
 verifyGit(INTERMEDIATE,packet.programs.map(row=>row.intermediate));
 verifyGit(CURRENT,[...packet.programs.map(row=>row.current),...packet.support]);
 // Preserve the original support identities as Git-authenticated history. The
 // physical guard consumes only the two exact, committed successor images.
 const successorRaw=physical(CONTEXT_SUCCESSOR.path);exact(successorRaw,CONTEXT_SUCCESSOR);
 const successor=JSON.parse(successorRaw),parent='011db05858d10a4f9725b4ad8f9fbe148b90ed52',commit='4015b7002997bb18d20d0b2fb2d6a99c223dab3c';
 assert.equal(successor.schema_version,1);assert.equal(successor.role,'retained-validator-retained-context-source-successor');
 assert.equal(successor.source_parent,parent);assert.equal(successor.source_commit,commit);
 for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(successor[key],value,key);
 const successorPaths=['scripts/retained-current-context-identity.mjs','tests/retained_current_context_identity_probe.mjs'];
 assert.deepEqual(successor.transitions.map(row=>row.path),successorPaths);
 assert.equal(git(['rev-parse',commit+'^']).toString().trim(),parent);git(['merge-base','--is-ancestor',CURRENT,parent]);git(['merge-base','--is-ancestor',commit,'HEAD']);
 assert.deepEqual(git(['diff','--name-only','--no-renames',parent,commit]).toString().trim().split('\n'),successorPaths);
 for(const row of successor.transitions)for(const side of ['before','after'])assert.equal(row[side].path,row.path);
 assert.deepEqual(packet.support.find(row=>row.path===successorPaths[0]),successor.transitions[0].before);
 verifyGit(parent,successor.transitions.map(row=>row.before));verifyGit(commit,successor.transitions.map(row=>row.after));
 // Authenticate the complete committed follow-on, including the Python test
 // harness, as Git data. Neither historical body is a current reader.
 const continuationRaw=physical(CONTEXT_CONTINUATION.path);exact(continuationRaw,CONTEXT_CONTINUATION);
 const continuation=JSON.parse(continuationRaw),continuationParent='d443a7671cb7c5bbbd20211e5806a5de61b4af9e',continuationCommit='149de9c37bdf99050e4b5e8b9096ce7892c22ef1';
 const continuationPaths=[...successorPaths,'tests/test_current_reader_source_successors.py'];
 assert.equal(continuation.schema_version,1);assert.equal(continuation.role,'retained-validator-current-context-source-continuation');
 assert.equal(continuation.source_parent,continuationParent);assert.equal(continuation.source_commit,continuationCommit);
 for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(continuation[key],value,key);
 assert.equal(git(['rev-parse',continuationCommit+'^']).toString().trim(),continuationParent);
 git(['merge-base','--is-ancestor',commit,continuationParent]);git(['merge-base','--is-ancestor',continuationCommit,'HEAD']);
 assert.deepEqual(continuation.transitions.map(row=>row.path),continuationPaths);
 assert.deepEqual(git(['diff','--name-status','--no-renames',continuationParent,continuationCommit]).toString().trim().split('\n'),continuationPaths.map(path=>'M\t'+path));
 for(const row of continuation.transitions)for(const side of ['before','after'])assert.equal(row[side].path,row.path);
 for(let i=0;i<successorPaths.length;i++)assert.deepEqual(continuation.transitions[i].before,successor.transitions[i].after);
 verifyGit(continuationParent,continuation.transitions.map(row=>row.before));verifyGit(continuationCommit,continuation.transitions.map(row=>row.after));
 // Authenticate the committed metadata context source and its exact test cut.
 const metadataRaw=physical(METADATA_CONTINUATION.path);exact(metadataRaw,METADATA_CONTINUATION);const metadata=JSON.parse(metadataRaw),metadataParent='42d16b15d9e852a9c959506f67046cf531faa6f4',metadataCommit='a0b778d5b3268bb6cb218f0487b7ce5e28d6ac1f';
 assert.equal(metadata.schema_version,1);assert.equal(metadata.role,'retained-validator-metadata-context-source-continuation');assert.equal(metadata.source_parent,metadataParent);assert.equal(metadata.source_commit,metadataCommit);for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(metadata[key],value,key);
 assert.equal(git(['rev-list','--parents','-n','1',metadataCommit]).toString().trim(),metadataCommit+' '+metadataParent);git(['merge-base','--is-ancestor',continuationCommit,metadataParent]);git(['merge-base','--is-ancestor',metadataCommit,'HEAD']);assert.deepEqual(metadata.transitions.map(row=>row.path),continuationPaths);assert.deepEqual(git(['diff','--name-status','--no-renames',metadataParent,metadataCommit]).toString().trim().split('\n'),continuationPaths.map(path=>'M\t'+path));for(let i=0;i<continuationPaths.length;i++){const row=metadata.transitions[i];assert.equal(row.before.path,row.path);assert.equal(row.after.path,row.path);assert.deepEqual(row.before,continuation.transitions[i].after);}verifyGit(metadataParent,metadata.transitions.map(row=>row.before));verifyGit(metadataCommit,metadata.transitions.map(row=>row.after));
 const buildRaw=physical(BUILD_CONTINUATION.path);exact(buildRaw,BUILD_CONTINUATION);const build=JSON.parse(buildRaw),buildParent='6f134e962163d84257468e6539f1f2e4c9f539e2',buildCommit='3ac10c5438c5636504f7dd909bf7c50387c649d7';assert.equal(build.schema_version,1);assert.equal(build.role,'retained-validator-build-context-source-continuation');assert.equal(build.source_parent,buildParent);assert.equal(build.source_commit,buildCommit);for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(build[key],value,key);assert.equal(git(['rev-list','--parents','-n','1',buildCommit]).toString().trim(),buildCommit+' '+buildParent);git(['merge-base','--is-ancestor',buildCommit,'HEAD']);assert.equal(build.transition.path,'scripts/retained-current-build-context.mjs');assert.deepEqual(build.transition.before,packet.support.find(ref=>ref.path===build.transition.path));assert.equal(build.transition.after.path,build.transition.path);verifyGit(buildParent,[build.transition.before]);verifyGit(buildCommit,[build.transition.after]);
 const consolidationRaw=physical(CONSOLIDATION_CONTINUATION.path);exact(consolidationRaw,CONSOLIDATION_CONTINUATION);const consolidation=JSON.parse(consolidationRaw),consolidationParent='e74f9b96f0ea8b25d3455d7447602d32bdbd838d',consolidationCommit='fd55b5545d229783e9a95d1a6fbac55510674685';assert.equal(consolidation.schema_version,1);assert.equal(consolidation.role,'retained-validator-consolidation-source-continuation');assert.equal(consolidation.source_parent,consolidationParent);assert.equal(consolidation.source_commit,consolidationCommit);for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(consolidation[key],value,key);assert.equal(git(['rev-list','--parents','-n','1',consolidationCommit]).toString().trim(),consolidationCommit+' '+consolidationParent);git(['merge-base','--is-ancestor',consolidationCommit,'HEAD']);assert.deepEqual(consolidation.transitions.map(row=>row.path),['scripts/upstream-test-consolidation-evidence.mjs','scripts/retained-current-consolidation-context.mjs']);assert.deepEqual(consolidation.transitions[0].before,packet.programs[1].current);assert.deepEqual(consolidation.transitions[1].before,packet.support.find(ref=>ref.path===consolidation.transitions[1].path));for(const row of consolidation.transitions){assert.equal(row.before.path,row.path);assert.equal(row.after.path,row.path);}verifyGit(consolidationParent,consolidation.transitions.map(row=>row.before));verifyGit(consolidationCommit,consolidation.transitions.map(row=>row.after));assert.deepEqual(consolidation.support.map(row=>row.reference.path),['scripts/retained-f10-build-source-context.mjs','compatibility/rc/retained-f10-build-source-context-696.json','scripts/harness-animation-preparation-evidence.mjs','compatibility/rc/harness-animation-preparation-owned-mode-2c51.json','scripts/retained-f10-inventory-source-context.mjs','compatibility/rc/retained-f10-inventory-source-context-ce9.json','compatibility/rc/retained-main-consolidation-source-continuation-3ac.json']);assert.deepEqual(consolidation.support.map(row=>row.commit),[...Array(4).fill(buildCommit),...Array(3).fill(consolidationCommit)]);for(const row of consolidation.support)verifyGit(row.commit,[row.reference]);
 const latestRaw=physical(LATEST_CONTEXT.path);
 exact(latestRaw,LATEST_CONTEXT);
 const latest=JSON.parse(latestRaw);
 assert.equal(latest.schema_version,1);
 assert.equal(latest.role,'retained-validator-current-input-option-sources');
 for(const [key,value] of Object.entries({source_only:true,historical_programs_executed:false,
  historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'})) assert.equal(latest[key],value);
 assert.deepEqual(latest.previous,[METADATA_CONTINUATION,CONSOLIDATION_CONTINUATION]);
 const testImportPath='scripts/upstream-test-import-cleanup-evidence.mjs';
 assert.deepEqual(latest.programs.map(row=>row.path),
  [successorPaths[0],consolidation.transitions[1].path,testImportPath,...continuationPaths.slice(1)]);
 assert.deepEqual(latest.programs.map(row=>row.steps.length),[1,1,2,1,2]);
 const testLedgerRaw = physical(TEST_LEDGER.path);
 exact(testLedgerRaw, TEST_LEDGER);
 const testLedger = JSON.parse(testLedgerRaw);
 assert.equal(testLedger.role, 'main-current-test-ledger-program-continuation');
 assert.equal(testLedger.line, 'main');
 const testLedgerPaths = [successorPaths[0],consolidation.transitions[1].path,testImportPath];
 assert.deepEqual(testLedger.programs.map(row=>row.path),testLedgerPaths);
 assert.equal(testLedger.tooltip_identity.path,testLedgerPaths[0]);
 assert.equal(testLedger.tooltip_identity.source_commit,'59d51bc9e708abeb4441a62d1929a768ca46c863');
 const layoutRaw = physical(SELECT_LAYOUT.path);
 exact(layoutRaw,SELECT_LAYOUT);
 const layout = JSON.parse(layoutRaw);
 assert.equal(layout.role,'current-main-select-layout-program-source');
 assert.equal(layout.line,'main');
 const currentReviewBytes=physical(CURRENT_BUILD_TEST_PROGRAMS.path);
 exact(currentReviewBytes,CURRENT_BUILD_TEST_PROGRAMS);
 const currentReview=JSON.parse(currentReviewBytes);
 assert.equal(currentReview.schema_version,1);
 assert.equal(currentReview.role,'main-current-build-and-test-review-program-continuation');
 assert.equal(currentReview.line,'main');
 assert.equal(currentReview.source_only,true);
 assert.equal(currentReview.artifact_or_audit_admission_granted,false);
 const [buildContext,...currentSteps]=currentReview.programs;
 assert.equal(buildContext.path,build.transition.path);
 assert.deepEqual(currentSteps.map(row=>row.path),[testLedgerPaths[1],testLedgerPaths[0],testImportPath]);
 assert.deepEqual(buildContext.before,build.transition.after);
 assert.equal(git(['rev-list','--parents','-n','1',buildContext.source_commit]).toString().trim(),
  buildContext.source_commit+' '+buildContext.source_parent);
 const reviewedBuildCommit='405c051c6b94e907fa5fff762e091204c466fbff';
 const reviewedBuild={path:buildContext.path,sha256:'8225b076fcb37cca1f5744d5286540998dd8f0798fd6839f66aaa2bc94d3fa87',
  bytes:10857,blob_oid:'d20eca5c83348d29231e81c493456adf688c325d'};
 assert.deepEqual(git(['log','--format=%H','--reverse',buildCommit+'..HEAD','--',buildContext.path]).toString().trim().split('\n'),
  [buildContext.source_commit,reviewedBuildCommit]);
 verifyGit(buildContext.source_parent,[buildContext.before]);
 verifyGit(buildContext.source_commit,[buildContext.after,...currentReview.support]);
 verifyGit(reviewedBuildCommit+'^',[buildContext.after]);
 verifyGit(reviewedBuildCommit,[reviewedBuild]);
 const archivedBefore=new Map([...metadata.transitions,consolidation.transitions[1]].map(row=>[row.path,row.after]));
 const latestRefs=new Map([[buildContext.path,reviewedBuild]]);
 const [identityPath, consolidationPath]=testLedgerPaths;
 const laterProgramImages=new Map([
  ['tests/retained_current_context_identity_probe.mjs',[
   ['132867b5b1330cfbc77bc5f24685aee2826311cb','f0f17c12e3cc887e8f5a8bddc819e77e8eb46622',
    '6e665a9ca2eb95822c0de108529462b9a1254fe4afb88db5fef273a39fd04af9',14224,'1f6a0968cea1644a6a1ae255c3d894b65d898426'],
  ]],
  ['tests/test_current_reader_source_successors.py',[
   ['132867b5b1330cfbc77bc5f24685aee2826311cb','f0f17c12e3cc887e8f5a8bddc819e77e8eb46622',
    '05fcf19ad50d328abb70e3f448bd5cde83d39ec7df5c1fce94d977de9c92dfb8',4526,'c65b498899339ef64843a44581b58c644fcc74d0'],
   ['dc6d502a430388db4a300f0a11d5dc94c1885549','86220b4040a6df1af16dbbea2fe0bcdcb09ca652',
    'dbddd96e48cf29781c725b2edfb94a2737e3f159acbb1267718115425c8514ef',4648,'319252ba3b7e73d167e1f2d4f42073bdf7b7512e'],
   ['f193dd2f9adb020689015799b6d053c3b48d6a5c','7320fb0795214c7a4078d0796cdff4b9b278b0e1',
    'ff08ce17d70ec49e0a42d99151229e0972f5737a256d0fdae946ffa32e645f43',4755,'6979d9177c8abd3148a331c88961230198178ab3'],
  ]],
  [identityPath,[
   ['05018c417c5aa897886b4c935db5c34771bab62b','67ea248438ab9c47adaa65acacfb1ef2549d215e',
    '38d8fc7726e8a81a498534163d5394c054de8f5e99b6c55551627a8e789bf543',54409,'959537d4bcfc5cfb8e2b36652c7b6dad27b62bed'],
   ['66bb51eb2e93462e6b1981d4949081b2bdbcfa05','2332ad515c30d0975dfa63b0316ecf6b0b77484f',
    'e533105ce25703e575ad6159295b36cb2f303b9a90ea33dac56dacda8cd73d6f',54439,'a5fbac98d2cf1491f9403559154a4e9747e801d1'],
   ['e7b6696e8dc79df68561699e942cd045ff2d701f','5da83fb15087bd75d97ce36f8cd79c31b2b89085',
    'c9ddf22757ec7bd685f86f1ef4891ed05ac8c83852aea296f9fad742e63db18c',54549,'9de636be01d28097aa14736e57fcc2319f10c3e8'],
   ['5d65d87382e933b3a89f2e3d6bb7bb619a087d6e','83efc1f217a00783d09b5318ecde72184b2db6ee',
    'cd4a17a7bc62931a5494f1d26fe94973ae953b44a2a7e73e4820466496dde57b',56180,'b7dc43edaca9388f902b6a44f3ea5ac3b8834436'],
   ['5148dbb65b604581cf80797ed2ae72d7e037de22','400fe062af600586b91de8c968abf5fa0c6efe91',
    '7656e6642e20561ce8b0f5fe54dcf8deabb0e8ea45821ee49f09b9f80d2e6749',57745,'51f7e715770f605c9472b02a329b1e6cf3b4b157'],
   ['20799d47ebf678e2f5e7950350e6213a50ce1a22','16c5b4316d0f2d982c4a8a4be8625a5c243fecbb',
    '88bac9508283aed6c3d6fcd1d7fcc05ffb92a26a0d80c844990ae0f25328c4ba',59198,'c67bdc86c526d98fd9f2adf36c6b82ede64e52ef'],
   ['1bd478f0932ab1d458016445f51a8ace08dfb761','cebb19883a0ad94bcce088b7c725daebe5c0352b',
    '297cb3ca6331f49909cc990881824a6e6072b083444be3bc62c7953eedb5af18',60752,'d0a295bcc9be86277da82b459f9e8d09e55eb7cc'],
   ['c192ceed4040eb36fe433daf9d6a3c511c895a55','84d66e59239a77d56ddcbb4c9b44975cc9bd8a43',
    '4ae7a1d30da88d8d50f62395f45f68c4de1e1d156b96379f69256fb66710e357',62108,'4c3969ec39bcf51d0cdde237aa48297d98e2057d'],
   ['84d66e59239a77d56ddcbb4c9b44975cc9bd8a43','435c84e17a7f29f9f88a9042a0f86b50cc4ef2c7',
    '7bb1b91f60e25b1cd4502db442e16d6e0872e18606e6bd323186fd8396843323',63064,'38ae58f6f461ef005f9c365cdc7b48a19d88aae2'],
   ['cad4384d31a8f61938056ca7bf574f3a340d8ab7','4817b00f3b82ac00ea9b38deb9e533d0b7ead1cf',
    '9a16a7604d55bd6d5f028847a57e5419612a0c7644ac3426d77bd36cf202841c',63965,'8d7fb891606e9368ddd4145afabac1d468b371b4'],
   ['f8e71c9fe27ef159240be03b17ed69c714bea642','9ccfe8a22cb29e3ba9e62ffa481fff6c8403fd1e',
    '6100e42c993d9081b70d58376ce50472c3e211fe366f2923b5d66776cf79993b',64866,'5da5a7f0ab33344638410a66e3d8dd8c4dd8a605'],
   ['3c28cd15a7c7e580cc5d643a45894ccdc43a341a','681c28ad6620f969314a8b8f23770dd63ab43fa2',
    '874350a5fe5e3736e7f905c5f78439609563582f10a0d4cdb9373d35d7a8502d',66381,'3a1e58a6160877afab9b1ead064274f537c9fba2'],
   ['99983e39142ab1846ebcc1a09f89acb351a5ef93','467a524542d45519100b9d0629e0823cb60dbf3c',
    'ea42e6dc90709202bb1f4c5521334824369673b74231603ba666dd2106e2b123',68314,'80aa5482e709d6cf6e3420601627b127e691f20a'],
   ['114b1d25dbc974c2bf9fc7798572b350e67d1844','fc7b650eeb107f8ea0d1841a4a287f87f7b3d92e',
    '342cd6d9b951b6cb5d88e4a63f5e677cb4c20d01045899a273e916f4a791f52e',70500,'e2f526b988f924c171bde2ab59cac57b3bc88a62'],
   ['8ba82baed963cc7eae6a30ff052d9f80928aba17','9e2d154a7b2cee4312fb217d5591fd47464165bc',
    'cc3a88662ba4a4d28e1dd6e8a0dcebfe6854f8211a1709b120d36ba3f1a7e716',73402,'4bf1318731ca9f837112baf86166d2f9255705cc'],
   ['45ef9f0143fd226b1a1ecc7b474fcd55e3802336','0a973189c8308b417d8a65b95d4024efc4bd3da3',
    '92e0ada26240ab9705cef698f88be9473ab7a13bf258a4d46506ab7a0d81b6de',73825,'a94b0968e86f74e7123c4d437febc59500ca9ac3'],
   ['b529eb49172a92981ca9488dbcb49c39faaabb90','a87576566257f18b288facfe9cc92a2479df92df',
    '5c550f46180189fdc194aa33a250a3fbf6d01a099dd764a2fba895830c524a33',74936,'8aa2d29b5cef40fb91372bcea288b2d59f968707'],
   ['87ac0205e07bfb55a4faafab1ad198aec3aace52','6c43cf266324c7e395a6a8e8ca5b26ad190191b0',
    '1a224c4b370923fa03e68ee9b369a59132de2b30cd3473b949151b72874a49bd',75540,'22eb641792735854a4dc4b0ae2c5c71b0ae73a3f'],
   ['6c43cf266324c7e395a6a8e8ca5b26ad190191b0','c9db77fa11f5f13206d1287d7e3c84a77be70330',
    '5991d34d85a88b83ea1516317b05f07ef83c8768de79b80d584c4e9156d10967',75618,'eceac8f690b7a9c088a10debdcf89691a9884aea'],
   ['b9e63606d7e4df87193e4ca71ea108e225413142','1eecd9e28e0c521315aa5146a35f6cb076e006c8',
    '69e91a94db1d26791a91f88339292a9208df35a432ed7c6a9ff1809ab25cc39b',77628,'00f374c09e649939b3b187f930dcefcf97b548c2'],
  ]],
  [consolidationPath,[
   ['67ea248438ab9c47adaa65acacfb1ef2549d215e','66bb51eb2e93462e6b1981d4949081b2bdbcfa05',
    '3a61d34ff0ceb9f46e90cedf96963624ade3e57be02db428205eecbbacf6b558',21839,'f67ce0e37714fe0f249dafc9492cf82e24445967'],
   ['2332ad515c30d0975dfa63b0316ecf6b0b77484f','0834de0ce554cdfa21be5716a07c97505f9f4cf5',
    'e4e4afc3d6d46740b87d155d79d7fa35182c3214d691264d0fbb1821eaf99507',22236,'22bebc55b7312b981d75b8c953d1a711e5a924ed'],
   ['5beddf1a0a0dc1a066e2f528972d4d5b023980f3','c97b0954ca32b41738835eafb058e888405293df',
    'e201742da7f7b5fae478378a6cf97890261de1a26ff1d581b294fdd721709fd6',23160,'3b957d18483ea1b374b5f1dadb51e90df83bb0e0'],
   ['400fe062af600586b91de8c968abf5fa0c6efe91','7d3e8cf8e28db15e7f77615996587d1e08be8ef7',
    '64b01b468ddc13873b8c838da64dab929e3926a2bd33a4b05df8a4afc0bbe8d0',23356,'15414bcbb24da8b9d45ee7e7a419c0a36358661c'],
   ['16c5b4316d0f2d982c4a8a4be8625a5c243fecbb','4a9f67046b90b51eb28f7739d990c236675fdc92',
    'cafb96abe72917cae53bb667f8955cf28829ab8555ce982d4195733d8dc990ec',23547,'fbf04314057193483393c4e70f9873a64de1c7b0'],
   [reviewedBuildCommit,'66e76226380d4036fdaa46a71d0e8d040fa45cb3',
    '2d18aa933abbb7ffe9c8087ebbc2b46693848219e1978422d362f37d154172ad',24240,'03f48353ffa7c6bdd556f47a9fb0239423b15f87'],
   ['23fe4b4f9bb6d46b3f90a7b76220fe8042b63bcc','9af1fb6474943709f51fda0038d1782f897cd89b',
    '04b8a9c9632b0637b2e013770eb1fbb83da04f01c0a499662f9cdf51fbaa89d1',24813,'f60c68daea8628c5b030dfe9456f7006cc6e419b'],
   ['9ccfe8a22cb29e3ba9e62ffa481fff6c8403fd1e','3a36c33aaed1f882bf236c163ab1a94d4db665a1',
    '6d8b81502fa99a02e195df3c7fe7b7107eaf715f23b442b843463cf44c58715a',25004,'1e201b016052812cb849eb9dcecde0db18cb0984'],
   ['681c28ad6620f969314a8b8f23770dd63ab43fa2','d01f1ab8016844253173bdb2e69d7f5883c250f6',
    '02ba6161118b09d52232cbfbec46f12185e8456ce29cc22cf6caeeaf2194893d',25195,'b2eefacbfb544beb0a6dbf04bab7d1a68fb20a08'],
   ['467a524542d45519100b9d0629e0823cb60dbf3c','d8e63356d7d8ca65d954b2c0bba654ac6eb9b932',
    '10a7b07cff49e035e118eee72297ca58f7e39d9e1d1dddebb2bb7a8cf22d9ff9',25386,'2bb022e0d67c3fdb8428d51f1c71aa80374779ca'],
   ['fc7b650eeb107f8ea0d1841a4a287f87f7b3d92e','05eaf2674a30071e2a9504c866023ce808d48a09',
    '5b2910c5c0a2b0a98d848baf4959966623ba3ca09deb183b47f4d73330850b75',25577,'377991777efe7c9f5a5006a84b6a0a021e4f3e7d'],
   ['9e2d154a7b2cee4312fb217d5591fd47464165bc','9c47acacb9278630a1d622977ac237640c63f655',
    '81a6e756a61b5ce46a76a5836cd3926cd4b1fbf8407b8091c7f55c54eedfb057',25768,'ca9f293ed3ccf8976d727e5911485913bdfda15a'],
   ['0a973189c8308b417d8a65b95d4024efc4bd3da3','329aef4630019414546a4a3733860691dd9dcdbf',
    'fc19ec28b5e23f5d449a4f58729063c1aa3fde00d9f2ca273b60d9792560123e',25959,'6d07ff79adb95f2230afdf7297aa941e3bf703d3'],
   ['95f93924fb2c33c03fdd48a520c1c7693e4c5e15','9e96b417379b8b7e5b661815cf3738c0cbe6e287',
    'fa47c808e2006ad2c86b27b3310a3556b8bd8cf6a5c9a88384d57127e8ca8d6f',26150,'bc7fe5a2b0773f5198401352bcf7390c3330442f'],
   ['c9db77fa11f5f13206d1287d7e3c84a77be70330','d3e92fc3b9d592432ea7359680b26178bd6a01bd',
    '320dbf64c5b553a473542474c50ab2aee9a36f8b4a3a9b27f938fe8c462f84db',26532,'6f8b576acc4c36c92337f900a00cb9845f30ad6a'],
   ['1eecd9e28e0c521315aa5146a35f6cb076e006c8','5bd32448d97e4c33e759e3598440f15dfba9791d',
    'db92f74c958ca252b9196ceee81fa3e40b04e5c15c560413735fe93e5f3f3965',26723,'6ad2a1a16a00724de92ebd72219bb15dfef052c2'],
  ]],
  [testImportPath,[
   ['05018c417c5aa897886b4c935db5c34771bab62b','67ea248438ab9c47adaa65acacfb1ef2549d215e',
    'd3fae7499c00e616b4a3724d55a0febc8de452fc25891bf95282ae75a6b41a53',21813,'2c4916508aaac930b429c2a6998c057cc8155e4f'],
   ['e7b6696e8dc79df68561699e942cd045ff2d701f','5da83fb15087bd75d97ce36f8cd79c31b2b89085',
    '86f418b0bf1168fbbbbde3413f2a3b8c5635b340b51327f57bbbfd6ff291c4ce',21875,'c8f59fae5fedc0ad8f7bd0a3ba2ffed886b54d0b'],
   ['20799d47ebf678e2f5e7950350e6213a50ce1a22','16c5b4316d0f2d982c4a8a4be8625a5c243fecbb',
    'c4feff3bd72f660f3eab959dc62506727de9ceeebf4d8075aad917e446d58faf',21936,'ab3f20f36ce2348a0aadf2370a7875b5f2c8605b'],
   ['973b70af989d521fa5ba629a172abcd54f24b733',reviewedBuildCommit,
    '633716a79151867ecb383a870db3698e8789aa10673eb46885f1b0b5f761222d',21982,'9eaa28a092fc91c689038c9ba0fe3ac80bb64089'],
  ]],
 ]);
 for(const {path,steps:previousSteps} of latest.programs){
  const isIdentity = path === testLedgerPaths[0];
  const next = testLedger.programs.find(row=>row.path===path);
  const layoutUpdate = layout.transitions.find(row=>row.path===path);
  const currentUpdate = currentSteps.find(row=>row.path===path);
  const steps = [...previousSteps, ...(isIdentity ? [testLedger.tooltip_identity] : []), ...(next ? [next] : []),
   ...(layoutUpdate ? [layoutUpdate] : []), ...(currentUpdate ? [currentUpdate] : [])];
  for(const [parent,commit,sha256,bytes,blob_oid] of laterProgramImages.get(path) ?? []){
   steps.push({source_parent:parent,source_commit:commit,before:steps.at(-1).after,
    after:{path,sha256,bytes,blob_oid}});
  }
  const start=steps[0].source_parent;
  assert.deepEqual(git(['log','--format=%H','--reverse',start+'..HEAD','--',path]).toString().trim().split('\n'),
   steps.map(step=>step.source_commit));
  let previous=archivedBefore.get(path)??steps[0].before;
  for(const {source_parent:parent,source_commit:commit,before,after} of steps){
   assert.deepEqual(before,previous);
   assert.equal(after.path,path);
   assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
   verifyGit(parent,[before]);
   verifyGit(commit,[after]);
   previous=after;
  }
  latestRefs.set(path,previous);
 }
 const bazelPath=PATHS[2],bazelPrevious=packet.programs.find(row=>row.path===bazelPath).current;
 const bazelCurrent={path:bazelPath,sha256:'7883bcc390bd35e4ae4027aaf1a94df777f21243d79cb8865bdeaf2d1f8135fb',
  bytes:19154,blob_oid:'324a7a57f826f6e42f8fa2def33a40f40ad78f16'};
 assert.equal(git(['log','--format=%H',CURRENT+'..HEAD','--',bazelPath]).toString().trim(),reviewedBuildCommit);
 verifyGit(reviewedBuildCommit+'^',[bazelPrevious]);
 verifyGit(reviewedBuildCommit,[bazelCurrent]);

 const bound=new Map(),identities=new Map();
 const add=ref=>{const normalized=clean(ref),prior=bound.get(ref.path);if(prior)assert.deepEqual(prior,normalized);else bound.set(ref.path,normalized);};
 add({path:SELF,sha256:sha(image),bytes:image.length});add(PACKET);add(packet.source_input);
 const input=JSON.parse(physical(packet.source_input.path));exact(physical(packet.source_input.path),packet.source_input);assert.equal(input.line,'main');
 for(const row of packet.programs){
  for(const role of ['before','intermediate','current'])assert.equal(row[role].path,row.path);
  const old=input.validation_code_subjects.filter(ref=>ref.path===row.path);assert.equal(old.length,1);assert.equal(old[0].sha256,row.before.sha256);
  const current = row.path === bazelPath ? bazelCurrent :
   row.path === consolidation.transitions[0].path ? consolidation.transitions[0].after : row.current;
  const known=new Map();
  for(const ref of [row.before,row.intermediate,row.current,current]){
   const prior=known.get(ref.sha256);
   if(prior)assert.deepEqual(prior,clean(ref));else known.set(ref.sha256,clean(ref));
  }
  identities.set(row.path,{known,current:clean(current)});add(current);
 }
 for(const ref of packet.support)add(latestRefs.get(ref.path)??(ref.path===build.transition.path?build.transition.after:ref));
 add(CONTEXT_SUCCESSOR);add(CONTEXT_CONTINUATION);add(METADATA_CONTINUATION);add(BUILD_CONTINUATION);add(CONSOLIDATION_CONTINUATION);
 const harnessCommit = '132867b5b1330cfbc77bc5f24685aee2826311cb';
 const harnessBefore = consolidation.support[2].reference;
 const harnessAfter = {path:harnessBefore.path,
  sha256:'df151a6a48da33b0da975896f78cbb948c70e07e08f6938a51d16b00f1558a6b', bytes:19008, blob_oid:'757383e6c9845d90517e5ed33c2a9f48eb84d23d'};
 assert.equal(git(['log','--format=%H',buildCommit+'..HEAD','--',harnessBefore.path])
  .toString().trim(),harnessCommit);
 verifyGit(harnessCommit+'^',[harnessBefore]);
 verifyGit(harnessCommit,[harnessAfter]);
 for(const row of consolidation.support)add(row.reference===harnessBefore ? harnessAfter : row.reference);
 for(const row of metadata.transitions.slice(1))add(latestRefs.get(row.path));
 add(LATEST_CONTEXT);add(latest.product_context);add(latestRefs.get(testImportPath));add(TEST_LEDGER);add(SELECT_LAYOUT);
 add(CURRENT_BUILD_TEST_PROGRAMS);for(const ref of currentReview.support)add(ref);
 let checking=false,reentered=false;
 const assertCurrent=()=>{
  if(checking){reentered=true;throw new Error('retained validator program reentry');}
  checking=true;reentered=false;
  try{
  for(const ref of bound.values()){
   const raw=physical(ref.path);exact(raw,ref);const supplied=read(ref.path);
   assert.ok(Buffer.isBuffer(supplied)&&raw.equals(supplied),'nonphysical retained validator program '+ref.path);
   assert.ok(raw.equals(physical(ref.path)),'retained validator input changed during callback '+ref.path);
  }
  // No callback may leave an earlier source or receipt changed at settlement.
  for(const ref of bound.values())exact(physical(ref.path),ref);
  assert.equal(reentered,false,'retained validator program reentry');
  }finally{checking=false;}
 };
 const qualifyMetadata=value=>{
  assert.ok(value&&typeof value==='object'&&!types.isProxy(value)&&Object.getPrototypeOf(value)===Object.prototype);
  const fields=Object.getOwnPropertyDescriptors(value),keys=Reflect.ownKeys(fields);assert.ok(keys.every(key=>typeof key==='string'));
  const hasBytes=Object.hasOwn(fields,'bytes');assert.deepEqual(keys.sort(),hasBytes?['bytes','path','sha256']:['path','sha256']);
  for(const field of Object.values(fields))assert.ok(Object.hasOwn(field,'value')&&field.enumerable);
  const path=safePath(fields.path.value);assert.match(fields.sha256.value,/^[a-f0-9]{64}$/);
  const row=identities.get(path);if(!row)return null;const known=row.known.get(fields.sha256.value);assert.ok(known,'unknown retained validator identity');if(hasBytes)assert.equal(fields.bytes.value,known.bytes);
  return {path:row.current.path,sha256:row.current.sha256,...(hasBytes?{bytes:row.current.bytes}:{})};
 };
 assertCurrent();return Object.freeze({
  get bound(){return structuredClone([...bound.values()]);},get transitions(){return structuredClone(packet.programs.map(row=>({path:row.path,before:clean(row.before),intermediate:clean(row.intermediate),current:identities.get(row.path).current})));},
  // Pure metadata selection only. The consumer must guard before and after
  // actual current reads. No historical code body/read capability is exposed.
  qualifyMetadata,assertCurrent,source_judgments_changed:0,current_read_route_returned:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed',
 });
}
