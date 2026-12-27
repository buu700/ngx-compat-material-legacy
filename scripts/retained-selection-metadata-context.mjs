/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
/** Finite historical/current native-source metadata; no old source reader. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {types} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {lazyMenuCaseId, lazyMenuMatrix, lazyMenuTimingCommit} from './current-historical-spec-inventory.mjs';
import * as judgments from './autocomplete-selection-source-judgment.mjs';

const SELF='scripts/retained-selection-metadata-context.mjs',image=readFileSync(fileURLToPath(import.meta.url));
const PACKET={path:'compatibility/rc/main-retained-selection-metadata-context-v1.json',
  sha256:'a34a3706be3bc0ef6a8a6ac79d3e74da4df1a7526b70a537717a6552f4cdab0d',bytes:25013};
const CURRENT_PACKET={path:'compatibility/rc/main-retained-selection-metadata-context-v2.json',
  sha256:'78f1369c883b6dd8f505878ff557e07d8cacc9108274cb7d153564c6d6cb8147',bytes:8825};
const CURRENT_READERS={path:'compatibility/rc/main-retained-selection-metadata-context-v3.json',
  sha256:'90777ce25b7b5f61ef382e3886406f6e20399a2de1d5a27d2d4a7717dd4172a8',bytes:2234};
const CURRENT_ADMISSION_TEST={path:'compatibility/rc/main-retained-selection-metadata-context-v4.json',
  sha256:'1130b91c806c4654bed75c33ec8f23812e7c4720c7e343cd97092d170e6d762d',bytes:1549};
const CURRENT_REGISTRY_IDENTITY={path:'compatibility/rc/main-retained-selection-metadata-context-v5.json',
  sha256:'4a52e3d16e34d2d78808a561a65308e4f9cf4e37ed82108f2e26484083e735f2',bytes:1035};
const CURRENT_MATRIX={path:'compatibility/rc/main-retained-selection-metadata-context-v6.json',
  sha256:'ac3ea07a398224ce17436723cdcaaffe7d9aa32c1904c78ab08f8449d36410cf',bytes:3535};
const PACKAGE_OUTPUT_STAGE={
  source_commit:'3c28cd15a7c7e580cc5d643a45894ccdc43a341a',
  source_tree:'5b3978e1d4101ce3b1090175e023aa576a864037',
  transitions:[{
    before:{path:'scripts/rc-verify.py',sha256:'48dce1c51f2fc5700e1510457ecb0a4c5f5928eab0bdaeed22f422c555e86abc',bytes:103582},
    after:{path:'scripts/rc-verify.py',sha256:'84dcf38ac6fd7b59709f2341077c987e3bd31bca1fc7f0331eb1e002d69568e1',bytes:103839},
    commits:['3c28cd15a7c7e580cc5d643a45894ccdc43a341a'],
  }],
};
const SASS_ASSERTION_STAGE={
  source_commit:'50734c3ae64a0a1a5945d7e74bc93fef65ffc0eb',
  source_tree:'c4df1732aa09e50cfb6a87cb0e23a57b7f4cc4a5',
  transitions:[{
    before:PACKAGE_OUTPUT_STAGE.transitions[0].after,
    after:{path:'scripts/rc-verify.py',sha256:'21f25874dca4642073eb73b951ef56b893e4cb7cf8a62f1275d1399c67857698',bytes:107231},
    commits:['50734c3ae64a0a1a5945d7e74bc93fef65ffc0eb'],
  }],
};
// Retain the failed upstream admission report without granting a pass.
// The pseudo-checkbox fixture changed provider setup, preserving case IDs.
const AUDIT_AND_FIXTURE_STAGE={
  source_commit:'f1ae3e6a50ea1e1bd8d275640374928e11a79b8c',
  source_tree:'811fd718e8d09ba599d1ac9bc94c8ecab9e671f2',
  transitions:[{
    before:SASS_ASSERTION_STAGE.transitions[0].after,
    after:{path:'scripts/rc-verify.py',sha256:'5ccc218e294b61064fda77da28e20d38380e9e523d3bdeb8870ae549d5ed213b',bytes:107983},
    commits:['e436c7afc61446dd3016818304631a641aeef887'],
  },{
    before:{path:'testing/legacy-runner/historical-inventory.json',sha256:'623bd862352642a9d7a4e775155312cb09a995634972d65943ffbd0f8b455b45',bytes:123263},
    after:{path:'testing/legacy-runner/historical-inventory.json',sha256:'197777129cc3d7574e3b8950a140f880786dca252bcd44cdb0acfce9b84a3ce0',bytes:123861},
    commits:['f1ae3e6a50ea1e1bd8d275640374928e11a79b8c'],
  }],
};
const BASE='92ee0d1cd06a939ed21d790d542fdfeae808c746';
const loaded=judgments.autocompleteSelectionSourceJudgments,toString=Function.prototype.toString;
const FUNCTION_SHA='d6022fba2f9b729749efa3b61fdacd31c8134defae074f0ec3964009b2d23292';
const hash=raw=>createHash('sha256').update(raw).digest('hex');
const clean=ref=>({path:ref.path,sha256:ref.sha256,bytes:ref.bytes});
const check=(raw,ref)=>{assert.ok(Buffer.isBuffer(raw));assert.equal(hash(raw),ref.sha256,ref.path);assert.equal(raw.length,ref.bytes,ref.path);};
const safe=path=>{assert.equal(typeof path,'string');assert.ok(!path.startsWith('/')&&!path.includes('\\')&&path.split('/').every(part=>part&&part!=='.'&&part!=='..'));return path;};

const ORDINARY_ROLES_STAGE={
  source_commit:'2ad778d0b3f6b5a2330f959f86074e34ce6b2142',
  source_tree:'1063ea336775b2e40dd7b11e4fb7b46a3bd4d667',
  transitions:[{
    before:AUDIT_AND_FIXTURE_STAGE.transitions[0].after,
    after:{'path': 'scripts/rc-verify.py', 'sha256': '1ea81f255cc2571bd403eba57504cc46da631e323cde2df2d7bba854cce4ced6', 'bytes': 108241},
    commits:['2ad778d0b3f6b5a2330f959f86074e34ce6b2142'],
  }],
};
export function retainedSelectionMetadataContext({root=process.cwd(),read}={}){
  root=resolve(root);read??=path=>readEvidenceMember(root,path);assert.equal(typeof read,'function');
  const physical=path=>readEvidenceMember(root,safe(path));
  assert.ok(physical(SELF).equals(image));const raw=physical(PACKET.path);check(raw,PACKET);const packet=JSON.parse(raw);
  assert.equal(packet.schema_version,1);assert.equal(packet.role,'finite-main-retained-selection-metadata-context');assert.equal(packet.base_head,BASE);
  for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_bodies_returned_as_current:false,
    original_reports_rewritten:false,source_judgments_changed:0,runtime_artifact_floor_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(packet[key],value,key);
  assert.equal(packet.before_members.length,34);assert.equal(packet.current_source_members.length,40);assert.equal(packet.support.length,3);
  const usageRaw=physical(packet.usage.path);check(usageRaw,packet.usage);const usage=JSON.parse(usageRaw);assert.equal(usage.line,'main');
  assert.equal(packet.usage.path,'compatibility/rc/autocomplete-selection-ledger-successor.json');
  assert.deepEqual(usage.qualification_members,packet.before_members.map(clean));
  const env={PATH:process.env.PATH,LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'};
  const git=(args,input)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,input,maxBuffer:16*1024*1024});
  git(['merge-base','--is-ancestor',BASE,'HEAD']);
  const requests=new Map(),commits=new Set();
  for(const ref of [...packet.before_members,...packet.current_source_members,...packet.support]){
    assert.match(ref.commit,/^[a-f0-9]{40}$/);safe(ref.path);commits.add(ref.commit);
    const key=ref.commit+':'+ref.path,prior=requests.get(key);if(prior)assert.deepEqual(prior,ref);else requests.set(key,ref);
  }
  for(const commit of commits)git(['merge-base','--is-ancestor',commit,BASE]);
  const bodies=git(['cat-file','--batch'],Buffer.from([...requests.keys()].join('\n')+'\n')),matrixImages=new Map();let offset=0;
  // Git bodies are authenticated data only and stay private to this factory.
  // They are never imported, executed, or returned through a source reader.
  for(const ref of requests.values()){
    const end=bodies.indexOf(10,offset);assert.ok(end>=offset);const fields=bodies.subarray(offset,end).toString().split(' ');offset=end+1;
    assert.equal(fields.length,3);assert.equal(fields[0],ref.blob_oid);assert.equal(fields[1],'blob');assert.match(fields[2],/^\d+$/);
    const size=Number(fields[2]);assert.ok(Number.isSafeInteger(size)&&size>=0&&offset+size<bodies.length);
    const body=bodies.subarray(offset,offset+size);check(body,ref);
    if(ref.path==='compatibility/rc/matrices/full-verify.json')matrixImages.set(ref.sha256,JSON.parse(body));
    offset+=size;assert.equal(bodies[offset++],10);
  }
  assert.equal(offset,bodies.length);
  const currentRaw=physical(CURRENT_PACKET.path);check(currentRaw,CURRENT_PACKET);
  const successor=JSON.parse(currentRaw),replacements=new Map();
  assert.equal(successor.schema_version,1);assert.equal(successor.line,'main');
  assert.equal(successor.role,'retained-selection-current-metadata-source-successor');
  assert.equal(successor.source_only,true);assert.equal(successor.artifact_or_audit_admission_granted,false);
  assert.deepEqual(successor.predecessor,PACKET);
  assert.equal(successor.transitions.length,10);
  const readersRaw=physical(CURRENT_READERS.path);check(readersRaw,CURRENT_READERS);
  const readers=JSON.parse(readersRaw);
  assert.equal(readers.schema_version,1);assert.equal(readers.line,'main');
  assert.equal(readers.role,'retained-selection-current-reader-source-successor');
  assert.equal(readers.source_only,true);assert.equal(readers.artifact_or_audit_admission_granted,false);
  assert.deepEqual(readers.predecessor,CURRENT_PACKET);
  assert.equal(readers.previous_function_sha256,FUNCTION_SHA);
  assert.match(readers.current_function_sha256,/^[a-f0-9]{64}$/);
  assert.deepEqual(readers.transitions.map(row=>row.before.path),[
    'scripts/autocomplete-selection-native-subject.mjs','scripts/autocomplete-selection-source-judgment.mjs',
    'scripts/selection-native-registry-source-successor.mjs',
  ]);
  const testRaw=physical(CURRENT_ADMISSION_TEST.path);check(testRaw,CURRENT_ADMISSION_TEST);
  const admissionTest=JSON.parse(testRaw);
  assert.equal(admissionTest.schema_version,1);assert.equal(admissionTest.line,'main');
  assert.equal(admissionTest.role,'retained-selection-current-admission-test-source-successor');
  assert.equal(admissionTest.source_only,true);assert.equal(admissionTest.artifact_or_audit_admission_granted,false);
  assert.deepEqual(admissionTest.predecessor,CURRENT_READERS);
  assert.deepEqual(admissionTest.transitions.map(row=>row.before.path),[
    'scripts/autocomplete-selection-native-subject.mjs','tests/autocomplete_selection_native_contract_probe.mjs',
  ]);
  const identityRaw=physical(CURRENT_REGISTRY_IDENTITY.path);check(identityRaw,CURRENT_REGISTRY_IDENTITY);
  const registryIdentity=JSON.parse(identityRaw);
  assert.equal(registryIdentity.schema_version,1);assert.equal(registryIdentity.line,'main');
  assert.equal(registryIdentity.role,'retained-selection-current-registry-identity-successor');
  assert.equal(registryIdentity.source_only,true);assert.equal(registryIdentity.artifact_or_audit_admission_granted,false);
  assert.deepEqual(registryIdentity.predecessor,CURRENT_ADMISSION_TEST);
  assert.deepEqual(registryIdentity.transitions.map(row=>row.before.path),['scripts/autocomplete-selection-native-subject.mjs']);
  const matrixRaw=physical(CURRENT_MATRIX.path);check(matrixRaw,CURRENT_MATRIX);
  const matrixStage=JSON.parse(matrixRaw);
  assert.equal(matrixStage.schema_version,1);assert.equal(matrixStage.line,'main');
  assert.equal(matrixStage.role,'retained-selection-current-matrix-source-successor');
  assert.equal(matrixStage.source_only,true);assert.equal(matrixStage.artifact_or_audit_admission_granted,false);
  assert.deepEqual(matrixStage.predecessor,CURRENT_REGISTRY_IDENTITY);
  assert.deepEqual(matrixStage.transitions.map(row=>row.before.path),[
    lazyMenuMatrix.path,
    'testing/legacy-runner/historical-inventory.json',
    'scripts/upstream-historical-behavior-evidence.mjs',
    'scripts/selection-native-registry-source-successor.mjs',
    'scripts/autocomplete-selection-native-subject.mjs',
    'tests/autocomplete_selection_native_contract_probe.mjs',
  ]);
  assert.deepEqual(matrixStage.transitions[0].commits,[lazyMenuTimingCommit]);
  assert.deepEqual(matrixStage.transitions[0].after,lazyMenuMatrix);
  const priorMembers=new Map([...packet.current_source_members,...packet.support].map(ref=>[ref.path,clean(ref)]));
  const pathHistories=new Map(),transitionalIdentities=[];
  let start=BASE;
  for(const stage of [successor,readers,admissionTest,registryIdentity,matrixStage,PACKAGE_OUTPUT_STAGE,SASS_ASSERTION_STAGE,AUDIT_AND_FIXTURE_STAGE,ORDINARY_ROLES_STAGE]){
    const terminal=stage.source_commit;
    assert.match(terminal,/^[a-f0-9]{40}$/);
    git(['merge-base','--is-ancestor',start,terminal]);git(['merge-base','--is-ancestor',terminal,'HEAD']);
    assert.equal(git(['rev-parse',terminal+'^{tree}']).toString().trim(),stage.source_tree);
    for(const {before:prior,after,commits} of stage.transitions){
      const path=safe(prior.path);
      assert.deepEqual(replacements.get(path)??priorMembers.get(path),prior);
      assert.equal(after.path,path);assert.notEqual(after.sha256,prior.sha256);
      const history=git(['log','--format=%H','--reverse',start+'..'+terminal,'--',path]).toString().trim().split('\n');
      assert.deepEqual(history,commits);assert.ok(commits.every(commit=>/^[a-f0-9]{40}$/.test(commit)));
      const body=git(['show',terminal+':'+path]);check(body,after);
      if(path==='compatibility/rc/matrices/full-verify.json')matrixImages.set(after.sha256,JSON.parse(body));
      replacements.set(path,after);
      pathHistories.set(path,[...(pathHistories.get(path)??[]),...history]);
      transitionalIdentities.push(after);
    }
    start=terminal;
  }
  const observedHistories=new Map([...pathHistories.keys()].map(path=>[path,[]]));
  const revisions=git(['log','--format=%x1e%H','--name-only','--no-renames','--reverse',BASE+'..HEAD','--',
    ...pathHistories.keys()]).toString().split('\x1e').filter(Boolean);
  for(const revision of revisions){
    const [commit,...changed]=revision.split('\n').filter(Boolean);
    assert.match(commit,/^[a-f0-9]{40}$/);
    // Combined path history can include a merge that only connects the selected histories.
    for(const path of changed){
      assert.ok(observedHistories.has(path));observedHistories.get(path).push(commit);
    }
  }
  assert.deepEqual(observedHistories,pathHistories);
  const before=new Map(),current=new Map(),known=new Map(),bound=new Map();
  const add=ref=>{const value=clean(ref),prior=bound.get(ref.path);if(prior)assert.deepEqual(prior,value);else bound.set(ref.path,value);};
  const identity=ref=>{const values=known.get(ref.path)??new Map(),prior=values.get(ref.sha256);if(prior)assert.deepEqual(prior,clean(ref));else values.set(ref.sha256,clean(ref));known.set(ref.path,values);};
  add({path:SELF,sha256:hash(image),bytes:image.length});add(PACKET);add(CURRENT_PACKET);add(CURRENT_READERS);add(CURRENT_ADMISSION_TEST);add(CURRENT_REGISTRY_IDENTITY);add(CURRENT_MATRIX);add(packet.usage);
  for(const ref of packet.before_members){assert.ok(!before.has(ref.path));before.set(ref.path,clean(ref));identity(ref);}
  for(const ref of packet.current_source_members){
    assert.equal(ref.commit,BASE);assert.ok(!current.has(ref.path));
    const live=replacements.get(ref.path)??ref;
    current.set(ref.path,clean(live));identity(ref);identity(live);add(live);
  }
  for(const path of before.keys())assert.ok(current.has(path),'missing current native metadata member '+path);
  assert.deepEqual([...current.keys()].filter(path=>!before.has(path)),packet.added_current_support_paths);
  assert.deepEqual(packet.added_current_support_paths,[
    'scripts/autocomplete-current-spec-source-successor.mjs','compatibility/rc/main-autocomplete-current-spec-source-successor-v1.json',
    'scripts/selection-native-registry-source-successor.mjs','compatibility/rc/parent-main-historical-pointer-epoch-review-v1.json',
    'projects/ngx-material-legacy/package.json','scripts/autocomplete-selection-native-subject.mjs',
  ]);
  for(const ref of packet.support){assert.equal(ref.commit,BASE);add(replacements.get(ref.path)??ref);}
  for(const ref of transitionalIdentities)identity(ref);
  const caseIds=which=>{
    const ref=which.get('compatibility/rc/matrices/full-verify.json'),matrix=matrixImages.get(ref.sha256);
    const checks=matrix.checks.filter(row=>row.check_id==='historical-legacy-artifact');assert.equal(checks.length,1);
    const groups=checks[0].acceptance.cases_by_line.main;assert.deepEqual(Object.keys(groups),['original-and-shared-cases','discovery-negatives']);
    const ids=Object.values(groups).flat();assert.ok(ids.every(id=>typeof id==='string'&&id));assert.equal(new Set(ids).size,ids.length);return ids;
  };
  const historicalCaseIds=caseIds(before),currentCaseIds=caseIds(current);
  const previousCaseIds=caseIds(new Map(packet.current_source_members.map(ref=>[ref.path,ref])));
  const previousMatrix=matrixImages.get(matrixStage.transitions[0].before.sha256);
  const currentMatrix=structuredClone(matrixImages.get(lazyMenuMatrix.sha256));
  const menuGroup=currentMatrix.checks.find(row=>row.check_id==='historical-legacy-artifact')
    .acceptance.cases_by_line.main['original-and-shared-cases'];
  const menuIndex=menuGroup.indexOf(lazyMenuCaseId);
  assert.ok(menuIndex>0&&menuGroup[menuIndex-1].endsWith('/legacy-menu/menu.spec.ts#159'));
  menuGroup.splice(menuIndex,1);
  assert.deepEqual(currentMatrix,previousMatrix);
  assert.equal(historicalCaseIds.length,2236);assert.equal(previousCaseIds.length,2334);assert.equal(currentCaseIds.length,2348);
  const previousSet=new Set(previousCaseIds);
  assert.deepEqual(currentCaseIds.filter(id=>previousSet.has(id)),previousCaseIds);
  assert.deepEqual(currentCaseIds.filter(id=>id!==lazyMenuCaseId&&!previousSet.has(id)),successor.added_historical_case_ids);
  const required=new Set(currentCaseIds);assert.ok(historicalCaseIds.every(id=>required.has(id)),'historical native matrix obligation dropped');
  const assertLoaded=()=>{assert.equal(judgments.autocompleteSelectionSourceJudgments,loaded);assert.equal(hash(toString.call(loaded)),readers.current_function_sha256);};
  const assertCurrent=()=>{
    assertLoaded();
    for(const ref of bound.values()){
      const actual=physical(ref.path);check(actual,ref);const supplied=read(ref.path);
      assert.ok(Buffer.isBuffer(supplied)&&actual.equals(supplied),'nonphysical retained native metadata '+ref.path);
      assert.ok(actual.equals(physical(ref.path)));
    }
    for(const ref of bound.values())check(physical(ref.path),ref);assertLoaded();
  };
  const select=value=>{
    assert.ok(value&&typeof value==='object'&&!types.isProxy(value)&&Object.getPrototypeOf(value)===Object.prototype);
    const fields=Object.getOwnPropertyDescriptors(value),keys=Reflect.ownKeys(fields),hasBytes=Object.hasOwn(fields,'bytes');
    assert.ok(keys.every(key=>typeof key==='string'));assert.deepEqual(keys.sort(),hasBytes?['bytes','path','sha256']:['path','sha256']);
    for(const field of Object.values(fields))assert.ok(Object.hasOwn(field,'value')&&field.enumerable);
    const path=safe(fields.path.value);assert.match(fields.sha256.value,/^[a-f0-9]{64}$/);const values=known.get(path);if(!values)return null;
    const ref=values.get(fields.sha256.value);assert.ok(ref,'unknown retained native metadata identity '+path);if(hasBytes)assert.equal(fields.bytes.value,ref.bytes);
    return {path,hasBytes};
  };
  const project=(value,which)=>{const selected=select(value);if(!selected)return null;const ref=which.get(selected.path);if(!ref)return null;
    return {path:ref.path,sha256:ref.sha256,...(selected.hasBytes?{bytes:ref.bytes}:{})};};
  assertCurrent();
  return Object.freeze({get bound(){return structuredClone([...bound.values()]);},get currentMembers(){return structuredClone([...current.values()]);},
    get historicalMembers(){return structuredClone([...before.values()]);},
    get historicalCaseIds(){return [...historicalCaseIds];},get currentCaseIds(){return [...currentCaseIds];},
    // These pure selectors provide descriptors only. Callers must bracket
    // actual current consumption with assertCurrent and their own scope guard.
    qualifyMetadata:value=>project(value,current),historicalMetadata:value=>project(value,before),assertCurrent,
    historical_code_executed_or_exposed:false,source_judgments_changed:0,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'});
}
