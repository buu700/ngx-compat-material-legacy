/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Exact current tool references. Historical programs are authenticated as data. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,lstatSync,realpathSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {types} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {composeCanonicalSourceGuards} from './canonical-source-guard-plan.mjs';

const SELF='scripts/current-sass-tool-references.mjs';
const GUARD_PLAN=Object.freeze({path:'scripts/canonical-source-guard-plan.mjs',sha256:'4f632a3fe97975804edf5b89c1cc5abadc002ef78fe16c3a40edbadde460fc9f',bytes:4609});
const GUARD_PLAN_FUNCTION_SHA256='fecc474c121931506ce1f0f97e176886957f1504da46e74a085a068910ff9947';
const loadedComposeCanonicalSourceGuards=composeCanonicalSourceGuards, functionToString=Function.prototype.toString;
const INPUTS='compatibility/rc/parent-base-class-tool-successor-inputs-v3.json';
const V2_INPUTS={path:'compatibility/rc/current-sass-tool-reference-inputs-v2.json',sha256:'d25ef6684992ececd518f7932bc68f5d43d433df23868d7a376ebf0a9e56a770',bytes:625566};
const V3_CHECKPOINTS={'21.x':'d8ab97315b6c77b83f42c2bebcf63b2984fff255',main:'59ba0e2aa8b76f71b472ea2831273e44e44b5b57'};
const V3_SOURCE_ANCHORS={
 'scripts/upstream-base-class-removal-admission.cjs':{before:{path:'scripts/upstream-base-class-removal-admission.cjs',sha256:'013cbe4ae44ebebcf8331d2aedca972f15c824dd4e61bc795f0efa188d35b69a',bytes:14322},packet:{path:'compatibility/rc/21x-base-class-removal-admission-canonical-proposal-v6.json',sha256:'720a4fcd0c9d0d67afbeddd106fc9741d7ab34a0848edc1a0f2e6a25019b9881',bytes:3578},member_key:'handler'},
 'scripts/legacy-removal-canonical-stage.mjs':{packet:{path:'compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json',sha256:'1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b',bytes:184121},transition_index:1},
 'tests/test_packed_upstream_ledger_epoch.py':{packet:{path:'compatibility/rc/c04-inventory-owner-inputs.json',sha256:'0d9dfac3813a6dc60644a090a2173ce56eaed1bcbdb32c2be29ce53f32413cdc',bytes:12144},source_member_index:9},
 'scripts/browser-reference-source.mjs':{packet:{path:'compatibility/rc/c04-browser-owner-inputs.json',sha256:'710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a',bytes:15193},transition_index:2},
 'tests/checker_reference_source_probe.mjs':{packet:{path:'compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json',sha256:'1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b',bytes:184121},transition_index:4},
 'scripts/browser-owner-source.mjs':{packet:{path:'compatibility/rc/21x-legacy-removal-admission-owner-inputs.json',sha256:'f64114770b458614c1251e8aae33b245999e64fee8ffa9216324e0f253bd4e0f',bytes:40975},transition_index:2},
 'scripts/checker-owner-source.mjs':{packet:{path:'compatibility/rc/c04-browser-owner-inputs.json',sha256:'710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a',bytes:15193},transition_index:1},
 'scripts/checker-reference-proposal.mjs':{packet:{path:'compatibility/rc/c04-checker-owner-inputs.json',sha256:'3ae63a5b436eab901a7ff22cb8ecc9043a5aea8d2fb89ebd9e7f396ea3105bf3',bytes:12073},transition_index:2},
 'tests/browser_reference_owner_probe.mjs':{packet:{path:'compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json',sha256:'1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b',bytes:184121},transition_index:9},
 'tests/test_browser_reference_owner.py':{packet:{path:'compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json',sha256:'1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b',bytes:184121},transition_index:10},
};
const V3_REGRESSION_SOURCE_ANCHORS={"21.x":{"tests/browser_reference_source_probe.mjs":{"before":{"path":"tests/browser_reference_source_probe.mjs","sha256":"cca4093034ebb6932fc7e822e70e684413b55d8fff12b40dcccbfdc07713a0e7","bytes":7558},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"5a8bd910e0d9a64a73558b5da0f48abdf8546b455d8db0fcb921678a0ee0a5ae","bytes":115478},"source_member_index":50},"scripts/browser-reference-proposal.mjs":{"before":{"path":"scripts/browser-reference-proposal.mjs","sha256":"600a430a33955755561f018f46288acd4beed4b9ad4ca6b4daf8aa7cb5bf1d50","bytes":13492},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a","bytes":15193},"transition_index":3}},"main":{"tests/browser_reference_source_probe.mjs":{"before":{"path":"tests/browser_reference_source_probe.mjs","sha256":"cca4093034ebb6932fc7e822e70e684413b55d8fff12b40dcccbfdc07713a0e7","bytes":7558},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"4b0167af85263a3fb652806e25186e8500e02424749adb860610519d28817e6c","bytes":115393},"source_member_index":48},"tests/checker_reference_source_probe.mjs":{"before":{"path":"tests/checker_reference_source_probe.mjs","sha256":"0c1158d9c1dcbe5a33f6d8f7660e8ad0435b031020a9610f76655f4648f211a8","bytes":15116},"packet":{"path":"compatibility/rc/c04-checker-owner-inputs.json","sha256":"f909f0a47fa49c1c3ba9e84718ad7ba461216cb7da12b61b972be87aa3ba7afc","bytes":12073},"transition_index":0},"scripts/browser-reference-proposal.mjs":{"before":{"path":"scripts/browser-reference-proposal.mjs","sha256":"600a430a33955755561f018f46288acd4beed4b9ad4ca6b4daf8aa7cb5bf1d50","bytes":13492},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb","bytes":15192},"transition_index":3},"scripts/checker-reference-proposal.mjs":{"before":{"path":"scripts/checker-reference-proposal.mjs","sha256":"22c49ba434ee0b1253ad2815b77510adb8259cc3f307005f6b66b73e522502ac","bytes":13095},"packet":{"path":"compatibility/rc/c04-checker-owner-inputs.json","sha256":"f909f0a47fa49c1c3ba9e84718ad7ba461216cb7da12b61b972be87aa3ba7afc","bytes":12073},"transition_index":2},"scripts/browser-reference-source.mjs":{"before":{"path":"scripts/browser-reference-source.mjs","sha256":"59f2ac538149e0d9b2176c231a97147862881fb19b46768a5a4e450d66f9fe38","bytes":10443},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb","bytes":15192},"transition_index":2}}};
// Exact Git predecessors anchored by the untouched T14 source-input rows.
Object.assign(V3_REGRESSION_SOURCE_ANCHORS['21.x'], {"scripts/companion-bridge-peer-oracle.mjs":{"before":{"path":"scripts/companion-bridge-peer-oracle.mjs","sha256":"0bb0c5bc31c6e00b7e60346a008d0ce1a7c1a649c9c64bff504d14ac08554838","bytes":13994},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":174},"scripts/sass-companion-addition-contract.mjs":{"before":{"path":"scripts/sass-companion-addition-contract.mjs","sha256":"6ebac00c6000aeade23d08d25b9bb3679b3497cfc8986fe51df1bc753befaf44","bytes":3002},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":530}});
const PREVIOUS_INPUTS={path:'compatibility/rc/current-sass-tool-reference-inputs-v1.json',sha256:'ffb8fb98babb084a86e4d49f13ef17069f784eb732365c566f6c764efd62e64f',bytes:478008};
const CHECKPOINTS={'21.x':'b25aedd02f7b53e8cd8dfcdad369a806a1301619',main:'5e9f8e51fd53b63500ce9f292a3b0bd9e8b4e2d8'};
for(const [line,anchor] of Object.entries({"21.x":{"before":{"path":"scripts/browser-reference-owner.mjs","sha256":"7f0ae434273c4d19aa1b533bfbe3a61d8ffd4e4d9eb9959ab40f31d441db28e5","bytes":3026},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a","bytes":15193},"source_member_index":0},"main":{"before":{"path":"scripts/browser-reference-owner.mjs","sha256":"7f0ae434273c4d19aa1b533bfbe3a61d8ffd4e4d9eb9959ab40f31d441db28e5","bytes":3026},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb","bytes":15192},"source_member_index":0}})) V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/browser-reference-owner.mjs']=anchor;
for(const [line,anchors] of Object.entries({"21.x":{"tests/test_checker_reference_source.py":{"before":{"path":"tests/test_checker_reference_source.py","sha256":"96a98e5f871d6c2bc586938a08fbcd11205df6b10df9ce14395b38f73ed8c23c","bytes":4657},"packet":{"path":"compatibility/rc/c04-checker-owner-inputs.json","sha256":"3ae63a5b436eab901a7ff22cb8ecc9043a5aea8d2fb89ebd9e7f396ea3105bf3","bytes":12073},"transition_index":1},"tests/test_browser_reference_source.py":{"before":{"path":"tests/test_browser_reference_source.py","sha256":"e5fadb22854af2a821b0a7b21a296eb2cb3c133054e515716ebfa5594747b677","bytes":2926},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a","bytes":15193},"transition_index":4},"tests/test_browser_reference_proposal.py":{"before":{"path":"tests/test_browser_reference_proposal.py","sha256":"3abdbc8221cc4609dfef856affdc790f1b4848815049ab8ec34d50b9a6313c07","bytes":3283},"packet":{"path":"compatibility/rc/c04-browser-reference-proposal.json","sha256":"52d231aca902638226f5065c6622a6f857745990cdd23ee9df211aaf5e5ee56e","bytes":18691},"source_member_index":8}},"main":{"tests/test_checker_reference_source.py":{"before":{"path":"tests/test_checker_reference_source.py","sha256":"96a98e5f871d6c2bc586938a08fbcd11205df6b10df9ce14395b38f73ed8c23c","bytes":4657},"packet":{"path":"compatibility/rc/c04-checker-owner-inputs.json","sha256":"f909f0a47fa49c1c3ba9e84718ad7ba461216cb7da12b61b972be87aa3ba7afc","bytes":12073},"transition_index":1},"tests/test_browser_reference_source.py":{"before":{"path":"tests/test_browser_reference_source.py","sha256":"e5fadb22854af2a821b0a7b21a296eb2cb3c133054e515716ebfa5594747b677","bytes":2926},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb","bytes":15192},"transition_index":4},"tests/test_browser_reference_proposal.py":{"before":{"path":"tests/test_browser_reference_proposal.py","sha256":"3abdbc8221cc4609dfef856affdc790f1b4848815049ab8ec34d50b9a6313c07","bytes":3283},"packet":{"path":"compatibility/rc/c04-browser-reference-proposal.json","sha256":"6a5ed7a82947ac170e3a051c3f7801ee1a72797fc0d679e78f959fe483255c07","bytes":20093},"source_member_index":8}}})) Object.assign(V3_REGRESSION_SOURCE_ANCHORS[line],anchors);
for(const [line,anchor] of Object.entries({"21.x":{"before":{"path":"compatibility/rc/consumer-floor-plan.json","sha256":"93f50163001b16d9aea5df9fe381bae7518cebbea229896d66ac139ad011327b","bytes":5273},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"5a8bd910e0d9a64a73558b5da0f48abdf8546b455d8db0fcb921678a0ee0a5ae","bytes":115478},"source_member_index":4},"main":{"before":{"path":"compatibility/rc/consumer-floor-plan.json","sha256":"93f50163001b16d9aea5df9fe381bae7518cebbea229896d66ac139ad011327b","bytes":5273},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"4b0167af85263a3fb652806e25186e8500e02424749adb860610519d28817e6c","bytes":115393},"source_member_index":4}})) V3_REGRESSION_SOURCE_ANCHORS[line]['compatibility/rc/consumer-floor-plan.json']=anchor;
for(const [line,anchor] of Object.entries({"21.x":{"before":{"path":"scripts/consumer-floor-roster.mjs","sha256":"a715032338cbeb1a51ad72799281c29697cfc1bc4f0d414a26333371d56c2b84","bytes":3317},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"5a8bd910e0d9a64a73558b5da0f48abdf8546b455d8db0fcb921678a0ee0a5ae","bytes":115478},"source_member_index":21},"main":{"before":{"path":"scripts/consumer-floor-roster.mjs","sha256":"a715032338cbeb1a51ad72799281c29697cfc1bc4f0d414a26333371d56c2b84","bytes":3317},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"4b0167af85263a3fb652806e25186e8500e02424749adb860610519d28817e6c","bytes":115393},"source_member_index":21}})) V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/consumer-floor-roster.mjs']=anchor;
for(const [line,anchor] of Object.entries({"21.x":{"before":{"path":"scripts/upstream-chip-lifecycle-admission.mjs","sha256":"492d8a39f326e1af47eb0bf04c1c8b6d3505738a2161a1f50ecc34900dde21ab","bytes":13489},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":690},"main":{"before":{"path":"scripts/upstream-chip-lifecycle-admission.mjs","sha256":"492d8a39f326e1af47eb0bf04c1c8b6d3505738a2161a1f50ecc34900dde21ab","bytes":13489},"packet":{"path":"compatibility/rc/parent-t14-focused-main-final-compat-v1.json","sha256":"b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090","bytes":346656},"source_input_index":664}})) V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/upstream-chip-lifecycle-admission.mjs']=anchor;
for(const [line,anchor]of Object.entries({"21.x":{"before":{"path":"scripts/current-sass-inspection-scope.mjs","sha256":"23cb0ecaa69b6e7e606498a59d390a57c83e8e8132d31f59b9f68343121461e4","bytes":17456},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":211},"main":{"before":{"path":"scripts/current-sass-inspection-scope.mjs","sha256":"23cb0ecaa69b6e7e606498a59d390a57c83e8e8132d31f59b9f68343121461e4","bytes":17456},"packet":{"path":"compatibility/rc/parent-t14-focused-main-final-compat-v1.json","sha256":"b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090","bytes":346656},"source_input_index":206}}))V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/current-sass-inspection-scope.mjs']=anchor;
for(const [line,anchors]of Object.entries({"21.x":{"scripts/sass-ordinary-card-gate.mjs":{"before":{"path":"scripts/sass-ordinary-card-gate.mjs","sha256":"39ad6a5a0d0d43748ef14fed2cb716af7f4cd05149c16f287856fbbb01f14633","bytes":24949},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":545},"scripts/sass_ordinary_card_gate.py":{"before":{"path":"scripts/sass_ordinary_card_gate.py","sha256":"979d3a33c0a60ea77240a2614b0b78fa447f737a72052d99916b5330eadfc165","bytes":15552},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":577}},"main":{"scripts/sass-ordinary-card-gate.mjs":{"before":{"path":"scripts/sass-ordinary-card-gate.mjs","sha256":"39ad6a5a0d0d43748ef14fed2cb716af7f4cd05149c16f287856fbbb01f14633","bytes":24949},"packet":{"path":"compatibility/rc/parent-t14-focused-main-final-compat-v1.json","sha256":"b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090","bytes":346656},"source_input_index":526},"scripts/sass_ordinary_card_gate.py":{"before":{"path":"scripts/sass_ordinary_card_gate.py","sha256":"979d3a33c0a60ea77240a2614b0b78fa447f737a72052d99916b5330eadfc165","bytes":15552},"packet":{"path":"compatibility/rc/parent-t14-focused-main-final-compat-v1.json","sha256":"b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090","bytes":346656},"source_input_index":560}}}))Object.assign(V3_REGRESSION_SOURCE_ANCHORS[line],anchors);
const INPUTS_SHA='51dd68c4a501f1994e2db726abcac3844b08b27bec7cb076ec079c7193cb5c24';
const image=readFileSync(fileURLToPath(import.meta.url));
const hash=raw=>createHash('sha256').update(raw).digest('hex');
const reference=(path,raw)=>({path,sha256:hash(raw),bytes:raw.length});
const bufferEquals=Buffer.prototype.equals;
const equalBytes=(a,b)=>Buffer.isBuffer(b)&&Reflect.apply(bufferEquals,a,[b]);
const toolPath=path=>typeof path==='string'&&/^(?:scripts|tests)\/[a-zA-Z0-9_.-]+\.(?:mjs|cjs|py)$/.test(path);

function plain(value){
 if(value===null||['string','boolean'].includes(typeof value))return value;
 if(typeof value==='number'){assert.ok(Number.isSafeInteger(value));return value;}
 assert.ok(value&&typeof value==='object'&&!types.isProxy(value));const array=Array.isArray(value);assert.equal(Object.getPrototypeOf(value),array?Array.prototype:Object.prototype);
 const descriptors=Object.getOwnPropertyDescriptors(value),out=array?[]:{};
 for(const key of Reflect.ownKeys(descriptors)){
  assert.equal(typeof key,'string');if(array&&key==='length')continue;const d=descriptors[key];assert.ok(Object.hasOwn(d,'value')&&d.enumerable);
  if(array)assert.match(key,/^(?:0|[1-9][0-9]*)$/);Object.defineProperty(out,key,{value:plain(d.value),enumerable:true,writable:true,configurable:true});
 }
 if(array){assert.equal(out.length,descriptors.length.value);assert.equal(Object.keys(out).length,out.length);}return out;
}

function metadata(value){
 assert.ok(value&&typeof value==='object'&&!types.isProxy(value));assert.equal(Object.getPrototypeOf(value),Object.prototype);
 const descriptors=Object.getOwnPropertyDescriptors(value),out={};
 for(const key of ['path','sha256','bytes']){
  const d=descriptors[key];if(key==='bytes'&&!d)continue;
  assert.ok(d&&Object.hasOwn(d,'value')&&d.enumerable,'tool reference requires data properties');out[key]=d.value;
 }
 assert.equal(typeof out.path,'string');assert.match(out.sha256,/^[0-9a-f]{64}$/);
 if(Object.hasOwn(out,'bytes'))assert.ok(Number.isSafeInteger(out.bytes)&&out.bytes>=0);
 return out;
}
function matches(raw,ref){assert.equal(hash(raw),ref.sha256);if(ref.bytes!==undefined)assert.equal(raw.length,ref.bytes);}
// Process-local authenticated immutable Git blobs only; current inputs are never cached.
const immutableGitImages=new Map();
function gitImages(root,requests){
 const unique=new Map();
 for(const r of requests){
  const commit=r.commit,path=r.path;assert.match(commit,/^[0-9a-f]{40}$/);assert.ok(typeof path==='string'&&path&&!path.includes('..')&&!path.includes('\n')&&!path.includes('\0')&&!path.startsWith('/'));
  unique.set(commit+':'+path,{commit,path});
 }
 if(unique.size===0)return new Map();
 const resolvedRoot=realpathSync(resolve(root)),cached=immutableGitImages.get(resolvedRoot)??new Map();
 const missing=[...unique].filter(([key])=>!cached.has(key));
 if(missing.length){
  const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
  const raw=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','cat-file','--batch'],{cwd:resolvedRoot,env,input:missing.map(([,r])=>r.commit+':'+r.path).join('\n')+'\n',maxBuffer:32*1024*1024});
  const verified=new Map();let cursor=0;
  for(const [key] of missing){
   const end=raw.indexOf(10,cursor);assert.ok(end>cursor);const fields=raw.subarray(cursor,end).toString().split(' ');assert.equal(fields.length,3);
   const [blob,kind,sizeText]=fields;assert.match(blob,/^[0-9a-f]{40}$/);assert.equal(kind,'blob');assert.match(sizeText,/^(?:0|[1-9][0-9]*)$/);
   const size=Number(sizeText);assert.ok(Number.isSafeInteger(size)&&size>=0);const bytes=raw.subarray(end+1,end+1+size);
   assert.equal(bytes.length,size);assert.equal(raw[end+1+size],10);assert.equal(createHash('sha1').update('blob '+size+'\0').update(bytes).digest('hex'),blob);
   verified.set(key,Buffer.from(bytes));cursor=end+size+2;
  }
  assert.equal(cursor,raw.length);
  for(const [key,value] of verified)cached.set(key,value);
  immutableGitImages.set(resolvedRoot,cached);
 }
 return new Map([...unique.keys()].map(key=>[key,Buffer.from(cached.get(key))]));
}
function edited(before,edits){
 assert.ok(Array.isArray(edits));let cursor=0;const parts=[];
 for(const edit of edits){
  assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor);
  assert.equal(typeof edit.before,'string');assert.equal(typeof edit.after,'string');assert.ok(edit.before!==edit.after);
  const old=Buffer.from(edit.before),next=Buffer.from(edit.after);assert.ok(equalBytes(before.subarray(edit.offset,edit.offset+old.length),old));
  parts.push(before.subarray(cursor,edit.offset),next);cursor=edit.offset+old.length;
 }
 parts.push(before.subarray(cursor));return Buffer.concat(parts);
}

function current21xVerificationTools(root, member) {
 const input = {path:'compatibility/rc/21x-verification-tool-reference-continuation-v1.json',
  sha256:'adb2d47c5af923b596f7a10cabda853355295f2b5ee0d8477b2e1dae37dbd322', bytes:7249};
 const packet = JSON.parse(member(input));
 assert.equal(packet.schema_version, 1);
 assert.equal(packet.line, '21.x');
 assert.equal(packet.role, 'current-21x-verification-tool-reference-continuation');
 assert.equal(packet.historical_programs_executed, false);
 assert.equal(packet.historical_reports_rewritten, 0);
 assert.equal(packet.artifact_or_audit_admission_granted, false);
 assert.deepEqual(packet.product_paths, []);
 const {source_parent: parent, source_commit: commit, source_tree: tree, transitions, additional_inputs: inputs} = packet;
 const env = {PATH:process.env.PATH, LC_ALL:'C', GIT_CONFIG_GLOBAL:'/dev/null', GIT_CONFIG_SYSTEM:'/dev/null',
  GIT_TERMINAL_PROMPT:'0', GIT_NO_REPLACE_OBJECTS:'1', GIT_NO_LAZY_FETCH:'1'};
 const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {cwd:root, env, encoding:'utf8'}).trim();
 git('merge-base', '--is-ancestor', parent, commit);
 git('merge-base', '--is-ancestor', commit, 'HEAD');
 assert.equal(git('rev-parse', commit + '^{tree}'), tree);
 assert.equal(new Set(transitions.map(({before}) => before.path)).size, 12);
 assert.deepEqual(inputs.map(ref => ref.path), [
  'compatibility/rc/fixed-report-catalog.json', 'scripts/sass-ordered-legacy-button-contract.mjs',
  'scripts/sass_ordered_legacy_button_admission.py', 'tests/test_sass_ordered_legacy_button_contract.py',
 ]);
 const nextRef = {path:'compatibility/rc/21x-verification-tool-reference-continuation-v2.json',
  sha256:'62f2e06643ad794ac854ad43556fee020d93df188fa1c05aa72813622cd8105f', bytes:5049};
 const next = JSON.parse(member(nextRef));
 assert.equal(next.schema_version, 2);
 assert.equal(next.line, packet.line);
 assert.equal(next.role, packet.role);
 assert.deepEqual(next.previous, input);
 assert.equal(next.source_parent, commit);
 assert.equal(next.artifact_or_audit_admission_granted, false);
 const tip = next.source_commit;
 git('merge-base', '--is-ancestor', commit, tip);
 git('merge-base', '--is-ancestor', tip, 'HEAD');
 assert.equal(git('rev-parse', tip + '^{tree}'), next.source_tree);
 const updates = new Map(next.transitions.map(row => [row.before.path, row]));
 assert.equal(updates.size, next.transitions.length);
 for (const [path, row] of updates) {
  const registered = transitions.find(item => item.after.path === path);
  if (registered) assert.deepEqual(row.before, registered.after);
  else {
   assert.equal(path, 'scripts/select_dialog_finite_source_successor_v4.py');
   transitions.push({before:row.before, after:row.before, commits:[]});
  }
  assert.equal(row.after.path, path);
  assert.ok(row.commits.length);
 }
 const finalRef = {path:'compatibility/rc/21x-verification-tool-reference-continuation-v3.json',
  sha256:'c1dcb425b53e2af58cb79c0537997452a9e449bba69115ec44e285f31afd5bb9', bytes:5601};
 const final = JSON.parse(member(finalRef));
 assert.equal(final.schema_version, 3);
 assert.equal(final.line, packet.line);
 assert.equal(final.role, packet.role);
 assert.equal(final.artifact_or_audit_admission_granted, false);
 assert.deepEqual(final.previous, nextRef);
 assert.equal(final.source_parent, tip);
 const sourceOwnerPaths = [
  'scripts/upstream-base-class-removal-admission.cjs',
  'scripts/base-class-removal-owner-source.mjs',
  'scripts/base-class-removal-canonical-stage.mjs',
  'scripts/browser-zone-source-successor.mjs',
  'scripts/browser-surface-source-successor.mjs',
  'scripts/browser-reference-source.mjs',
  'scripts/check-source-contract-regressions.py',
  'tests/test_source_contract_regression_gate.py',
 ];
 assert.deepEqual(final.transitions.map(row => row.before.path), [
  'scripts/rc-verify.py', 'scripts/browser-required-cells.mjs', ...sourceOwnerPaths,
 ]);
 const finalCommit = final.source_commit;
 git('merge-base', '--is-ancestor', tip, finalCommit);
 git('merge-base', '--is-ancestor', finalCommit, 'HEAD');
 assert.equal(git('rev-parse', finalCommit + '^{tree}'), final.source_tree);
 const continuations = new Map(final.transitions.map(row=>[row.before.path,row]));
 for (const path of sourceOwnerPaths) {
  const {before} = continuations.get(path);
  transitions.push({before, after: before, commits: []});
 }
 for (const [path,row] of continuations) {
  assert.deepEqual(row.before, updates.get(path)?.after ?? transitions.find(item=>item.after.path===path).after);
  assert.equal(row.after.path,path);
  assert.ok(row.commits.length);
 }
 const requests = [...transitions.flatMap(({before, commits}) => [parent, commit, ...commits].map(id => ({commit:id,path:before.path}))),
  ...inputs.map(ref => ({commit,path:ref.path})),
  ...transitions.flatMap(({before: {path}}) => [tip, ...(updates.get(path)?.commits ?? []),finalCommit,...(continuations.get(path)?.commits ?? [])].map(id => ({commit:id,path})))];
 const images = gitImages(root, requests);
 for (const ref of inputs) assert.ok(equalBytes(member(ref), images.get(commit + ':' + ref.path)));
 const result = new Map(transitions.map(({before, after, commits}) => {
  assert.equal(before.path, after.path);
  const {path} = before, archived = images.get(parent + ':' + path), live = images.get(commit + ':' + path);
  matches(archived, before);
  matches(live, after);
  assert.deepEqual(git('log', '--format=%H', '--reverse', parent + '..' + commit, '--', path).split('\n').filter(Boolean), commits);
  const intermediate = commits.map(id => images.get(id + ':' + path));
  assert.ok(equalBytes(intermediate.at(-1) ?? archived, live));
  const update = updates.get(path);
  const commitsSince = update?.commits ?? [];
  assert.deepEqual(git('log', '--format=%H', '--reverse', commit + '..' + tip, '--', path).split('\n').filter(Boolean), commitsSince);
  const previous = images.get(tip + ':' + path);
  matches(previous, update?.after ?? after);
  intermediate.push(...commitsSince.map(id => images.get(id + ':' + path)));
  assert.ok(equalBytes(intermediate.at(-1) ?? archived, previous));
  const continuation = continuations.get(path);
  const finalCommits = continuation?.commits ?? [];
  assert.deepEqual(git('log','--format=%H','--reverse',tip+'..'+finalCommit,'--',path).split('\n').filter(Boolean),finalCommits);
  const latest = continuation?.after ?? update?.after ?? after;
  const current = images.get(finalCommit + ':' + path);
  matches(current, latest);
  intermediate.push(...finalCommits.map(id=>images.get(id+':'+path)));
  assert.ok(equalBytes(intermediate.at(-1) ?? archived, current));
  return [path, {before, after:latest, archived, live:current, intermediate}];
 }));
 let previous=finalRef, previousCommit=finalCommit;
 for (const [version,ref,paths] of [
  [4, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v4.json',
   sha256:'c7be2cd04880eefffadc56f0422237a792350e08cba9cc6f251e1c263831e2c4', bytes:4990}, [...sourceOwnerPaths.slice(0, 3), 'scripts/historical-contract-repair-source.mjs',
        'scripts/table-local-compilation-owner-source.mjs', 'scripts/legacy-removal-owner-source.mjs', 'scripts/upstream-legacy-removal-admission.cjs',
        'tests/current_sass_tool_reference_probe.mjs', 'tests/test_current_sass_tool_references.py']],
  [5, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v5.json',
   sha256:'1b39c8f88ce7e50a51774be0c9ec991465da00ebc66c96282d3c7dc034e7f7cc', bytes:2550}, [
    'scripts/inventory-reference-owner.mjs', 'scripts/inventory-reference-proposal.mjs',
    'scripts/inventory-finite-tool-successor.mjs', 'tests/inventory_finite_source_probe.mjs']],
  [6, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v6.json',
   sha256:'1aab464690fee6370f51d8b624171b457e4114d5cb047426224262f62e3a9aa9', bytes:2948}, [
    'scripts/browser-owner-source.mjs', 'scripts/checker-owner-source.mjs',
    'tests/retained_21x_sources_probe.mjs', 'tests/current_sass_tool_reference_probe.mjs',
    'tests/test_current_sass_tool_references.py']],
  [7, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v7.json',
   sha256:'fded03761f2ecdc5e21390835e0b6a14322a956ddbe3479b99a816dfa5847123', bytes:2498}, [
    'scripts/checker-reference-proposal.mjs',
    'tests/retained_21x_sources_probe.mjs', 'tests/current_sass_tool_reference_probe.mjs',
    'tests/test_current_sass_tool_references.py']],
  [8, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v8.json',
   sha256:'261137cc87b4b148ff057d629bd7fbbd6e3cfbc7cd61be2ba9e7023219c5a809', bytes:1548}, [
    'tests/current_sass_tool_reference_probe.mjs', 'tests/test_current_sass_tool_references.py']],
  [9, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v9.json',
   sha256:'8d09e10356fb6e755b21bc5fbe628c56175848397e8d24ddd279f397d4c0fe12', bytes:1052}, [
    'scripts/browser-reference-proposal.mjs']],
  [10, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v10.json',
   sha256:'fde81b7867c0fa27c25e1d737fb6c2eb8022a795f0e00375e5d41d088d1c9c35', bytes:6243}, [
    '.github/workflows/ci.yml',
    'flake.nix',
    'scripts/base-class-removal-canonical-stage.mjs',
    'scripts/base-class-removal-owner-source.mjs',
    'scripts/browser-reference-source.mjs',
    'scripts/historical-contract-repair-source.mjs',
    'scripts/migrate-cli-bundle/bin-template.js',
    'scripts/migrate-cli-bundle/package-README.md',
    'scripts/migrate-legacy-cli.mjs',
    'scripts/upstream-base-class-removal-admission.cjs',
    'tests/retained_21x_sources_probe.mjs',
    'tests/test_helper_ci.py']],
  [11, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v11.json',
   sha256:'6221f400623a3e00a10a52c87f1d4ea01206e4828ecdd2cdbbb6b242b35c210b', bytes:1052}, [
    'tests/test_browser_reference_source.py']],
  [12, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v12.json',
   sha256:'bcb4015e0fd083a62d9a4ff78fad268527ebe32f6367ddced7beabd92e600809', bytes:1052}, [
    'tests/test_browser_reference_source.py']],
  [13, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v13.json',
   sha256:'8d0a51f73c82eb737106c822987fccadd0e71f64758d54da5a10d2729af12586', bytes:1034}, [
    'scripts/api-exact-package.mjs']],
  [14, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v14.json',
   sha256:'fad76010587c6984dc9f338828e2dde19f54cb26bd635a93b64e4fd80cd28fac', bytes:1034}, [
    'scripts/api-exact-package.mjs']],
  [15, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v15.json',
   sha256:'28b3f88ff5fe02640a124eb012d97a30c2ad2963aa7c315d752e1fe554ced07d', bytes:1540}, [
    'scripts/historical-contract-repair-source.mjs',
    'tests/retained_21x_sources_probe.mjs']],
  [16, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v16.json',
   sha256:'96c5f9e17ed33e1006d815745b6144abb197b623dd3720feec588edebfa46f33', bytes:2056}, [
    'scripts/base-class-removal-canonical-stage.mjs',
    'scripts/base-class-removal-owner-source.mjs',
    'scripts/upstream-base-class-removal-admission.cjs']],
  [17, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v17.json',
   sha256:'273a978f0db55870f87d8c7a70ad62cd93d4782ea1ddd8d56b6c6161ed37fe8d', bytes:1052}, [
    'tests/test_historical_source_replay.py']],
  [18, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v18.json',
   sha256:'8b56c664af2fa8ede85f477b68176952d9663ec2d224e787768c0cad8e720622', bytes:1538}, [
    'tests/browser_pointer_input_probe.mjs',
    'tests/ripple_delegation_fixture_subject.mjs']],
  [19, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v19.json',
   sha256:'319780635792a6c6a76e1ed3580f6c73087b3bf327e5b55c51c9a894edd9b131', bytes:3048}, [
    'scripts/base-class-removal-owner-source.mjs',
    'scripts/select-dialog-finite-source-successor.mjs',
    'scripts/select_dialog_finite_source_successor.py',
    'scripts/select_dialog_finite_source_successor_v4.py',
    'tests/select_dialog_finite_source_probe.mjs']],
  [20, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v20.json',
   sha256:'8b1048ac1400c744d16ca778145b9e9aba1890af6df19961fa5553156b81b109', bytes:19342}, [
    'compatibility/rc/matrices/full-verify.json',
    'scripts/api-completeness.mjs',
    'scripts/api-exact-package.mjs',
    'scripts/api-form-injector-21x.mjs',
    'scripts/api-owned-dialog-focus-context.mjs',
    'scripts/api-owned-token-declarations-21x.mjs',
    'scripts/api-tab-header-render-injector-21x.mjs',
    'scripts/api-tab-portal-context.mjs',
    'scripts/base-class-removal-canonical-stage.mjs',
    'scripts/base-class-removal-owner-source.mjs',
    'scripts/current-sass-source.mjs',
    'scripts/current-sass-spinner-snack-contract.mjs',
    'scripts/current_sass_source.py',
    'scripts/current_sass_spinner_snack_admission.py',
    'scripts/dialog-focus-finite-source-successor.mjs',
    'scripts/dialog_focus_finite_source_successor_v5.py',
    'scripts/historical-contract-repair-source.mjs',
    'scripts/sass-ordinary-card-gate.mjs',
    'scripts/sass-ordinary-control-gate.mjs',
    'scripts/sass-ordinary-density-gate.mjs',
    'scripts/sass-private-card-gate.mjs',
    'scripts/sass-spinner-snack-gate-integration.mjs',
    'scripts/sass_ordinary_card_gate.py',
    'scripts/sass_ordinary_control_gate.py',
    'scripts/sass_ordinary_density_gate.py',
    'scripts/sass_private_card_gate.py',
    'scripts/sass_spinner_snack_gate_integration.py',
    'scripts/stepper-sixth-source.mjs',
    'scripts/stepper_sixth_source.py',
    'scripts/tabs-finite-source-successor.mjs',
    'scripts/upstream-base-class-removal-admission.cjs',
    'tests/current_sass_source_probe.mjs',
    'tests/dialog_focus_finite_source_successor_probe.mjs',
    'tests/dialog_focus_late_physical_probe.mjs',
    'tests/retained_21x_sources_probe.mjs',
    'tests/test_current_sass_source.py',
    'tests/test_dialog_focus_finite_source_successor.py',
    'tests/test_stepper_sixth_source.py']],
  [21, {path:'compatibility/rc/21x-verification-tool-reference-continuation-v21.json',
   sha256:'6550c5ea4d4cab3bc3a3b20a537ad97e499baf02c6b01388e0bfbb514a8585c5', bytes:6865}, [
    'scripts/rc-verify.py',
    'scripts/sass-api-inventory.mjs',
    'scripts/sass-mixin-arguments.mjs',
    'scripts/sass-ordered-aggregate-contract.mjs',
    'scripts/sass-ordered-button-source-guard.mjs',
    'scripts/sass-ordinary-density-gate.mjs',
    'scripts/sass-seal.mjs',
    'scripts/sass-spinner-snack-gate-integration.mjs',
    'scripts/sass_mixin_argument_admission.py',
    'scripts/sass_ordered_aggregate_admission.py',
    'scripts/sass_ordered_button_source_guard.py',
    'scripts/sass_ordinary_density_gate.py',
    'scripts/sass_spinner_snack_gate_integration.py']],
 ]) {
  const retained = JSON.parse(member(ref));
  assert.equal(retained.schema_version, version);
  assert.equal(retained.line, packet.line);
  assert.equal(retained.role, packet.role);
  assert.equal(retained.artifact_or_audit_admission_granted, false);
  assert.deepEqual(retained.previous, previous);
  assert.equal(retained.source_parent, previousCommit);
  assert.deepEqual(retained.transitions.map(row => row.before.path),paths);
  const revision = retained.source_commit;
  git('merge-base', '--is-ancestor', previousCommit, revision);
  git('merge-base', '--is-ancestor', revision, 'HEAD');
  assert.equal(git('rev-parse', revision + '^{tree}'), retained.source_tree);
  const retainedImages = gitImages(root, retained.transitions.flatMap(({before: {path}, commits}) =>
   [previousCommit, ...commits, revision].map(commit => ({commit, path}))));
  for (const {before, after, commits} of retained.transitions) {
   const {path} = before, archived = retainedImages.get(previousCommit + ':' + path);
   matches(archived, before);
   assert.equal(after.path, path);
   assert.ok(commits.length);
   assert.deepEqual(git('log', '--format=%H', '--reverse', previousCommit + '..' + revision, '--', path).split('\n'), commits);
   const change = result.get(path) ?? {before, archived, after:before, intermediate:[]};
   assert.deepEqual(change.after, before);
   const live = retainedImages.get(revision + ':' + path);
   matches(live, after);
   change.intermediate.push(...commits.map(id => retainedImages.get(id + ':' + path)));
   assert.ok(equalBytes(change.intermediate.at(-1), live));
   result.set(path, {...change, after, live});
  }
  previous=ref;
  previousCommit=revision;
 }
 for (const {after, live} of result.values()) assert.ok(equalBytes(member(after), live));
 return result;
}

export function currentSassToolReferenceSubject({root=process.cwd(),read:providedRead}={}){
 root=resolve(root);assert.ok(lstatSync(root).isDirectory()&&!lstatSync(root).isSymbolicLink());assert.ok(providedRead===undefined||typeof providedRead==='function');const bound=new Map();
 const read=path=>{
  const actual=readEvidenceMember(root,path),ref=reference(path,actual);
  if(bound.has(path))assert.deepEqual(ref,bound.get(path));else bound.set(path,ref);
  if(providedRead!==undefined)assert.ok(equalBytes(actual,providedRead(path)),'nonphysical current tool input '+path);
  assert.ok(equalBytes(actual,readEvidenceMember(root,path)),'current tool changed during callback '+path);return actual;
 };
 const member=ref=>{const raw=read(ref.path);matches(raw,ref);return raw;};
 const assertPhysical=()=>{for(const ref of bound.values())assert.deepEqual(reference(ref.path,readEvidenceMember(root,ref.path)),ref,'late physical current tool input '+ref.path);};
 const assertPlanner=()=>{
  assert.equal(composeCanonicalSourceGuards,loadedComposeCanonicalSourceGuards,'changed current tool guard planner');
  assert.equal(hash(functionToString.call(loadedComposeCanonicalSourceGuards)),GUARD_PLAN_FUNCTION_SHA256,'unauthenticated current tool guard planner');
  const raw=readEvidenceMember(root,GUARD_PLAN.path);matches(raw,GUARD_PLAN);
 };
 // Authenticate the loaded planner and its physical image before caller reads.
 assertPlanner();
 assert.ok(equalBytes(read(SELF),image));const successor=JSON.parse(member({path:INPUTS,sha256:INPUTS_SHA}));
 assert.equal(successor.schema_version,3);assert.equal(successor.role,'finite-current-sass-tool-reference-successor');
 assert.deepEqual(successor.previous_epoch,V2_INPUTS);assert.deepEqual(successor.product_paths,[]);
 assert.equal(successor.historical_programs_executed,false);assert.equal(successor.historical_reports_rewritten,0);assert.equal(successor.artifact_or_audit_admission_granted,false);
 const raw=member(V2_INPUTS),packet=JSON.parse(raw);
 assert.equal(packet.schema_version,2);assert.equal(packet.role,'finite-current-sass-tool-reference-successor');
 assert.deepEqual(packet.previous_epoch,PREVIOUS_INPUTS);const previousRaw=member(PREVIOUS_INPUTS),previous=JSON.parse(previousRaw);
 assert.equal(previous.schema_version,1);assert.equal(previous.role,packet.role);
 assert.deepEqual(packet.product_paths,[]);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.historical_reports_rewritten,0);assert.equal(packet.artifact_or_audit_admission_granted,false);
 const version=JSON.parse(read('projects/ngx-material-legacy/package.json')).version,line=version.startsWith('21.')?'21.x':version.startsWith('22.')?'main':null;assert.ok(line);
 const continued = line === '21.x' ? current21xVerificationTools(root, member) : new Map();
 const v3Member = ref => {
  const change = continued.get(ref.path);
  if (!change) return member(ref);
  assert.deepEqual(metadata(ref), change.before);
  assert.ok(equalBytes(member(change.after), change.live));
  return Buffer.from(change.archived);
 };
 const branch=packet.branches[line],priorBranch=previous.branches[line];assert.ok(branch&&priorBranch);const archived=branch.historical_registry;
 const nextBranch=successor.branches[line];assert.ok(nextBranch);assert.equal(nextBranch.source_parent,V3_CHECKPOINTS[line]);
 const previousGitV2=gitImages(root,[{commit:V3_CHECKPOINTS[line],path:V2_INPUTS.path}]).get(V3_CHECKPOINTS[line]+':'+V2_INPUTS.path);
 assert.ok(equalBytes(raw,previousGitV2),'V2 packet differs from committed comparison data');
 assert.equal(new Set(nextBranch.updates.map(r=>r.path)).size,nextBranch.updates.length);
 assert.equal(new Set(nextBranch.additional_inputs.map(r=>r.path)).size,nextBranch.additional_inputs.length);
 const successorImages=gitImages(root,nextBranch.updates.map(r=>({commit:V3_CHECKPOINTS[line],path:r.path}))),overlays=new Map();
 for(const update of nextBranch.updates){
  assert.deepEqual(Object.keys(update).sort(),['after','before','edits','path']);assert.ok((toolPath(update.path)||update.path==='compatibility/rc/consumer-floor-plan.json')&&update.path!==SELF&&update.path!=='scripts/current_sass_tool_references.py');
  assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);assert.ok(Number.isSafeInteger(update.before.bytes));assert.ok(Number.isSafeInteger(update.after.bytes));
  const before=successorImages.get(V3_CHECKPOINTS[line]+':'+update.path);matches(before,update.before);
  const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(v3Member(update.after),after));
  overlays.set(update.path,{update,before,after});
 }
 // Only complete, authenticated predecessor identities select private comparison
 // DATA. Every physical read above/below remains the exact latest source image.
 const v2Member=ref=>{
  const overlay=overlays.get(ref.path);if(!overlay)return v3Member(ref);
  assert.deepEqual(metadata(ref),overlay.update.before,'unknown V2 predecessor identity '+ref.path);
  assert.ok(equalBytes(v3Member(overlay.update.after),overlay.after));return Buffer.from(overlay.before);
 };
 assert.equal(branch.previous_epoch_source_parent,CHECKPOINTS[line]);assert.deepEqual(archived,priorBranch.historical_registry);
 assert.deepEqual(branch.intermediate_inputs,priorBranch.intermediate_inputs);
 const previousGit=gitImages(root,[{commit:CHECKPOINTS[line],path:PREVIOUS_INPUTS.path}]).get(CHECKPOINTS[line]+':'+PREVIOUS_INPUTS.path);
 assert.ok(equalBytes(previousRaw,previousGit),'V1 epoch differs from committed comparison data');
 assert.equal(new Set(branch.updates.map(r=>r.path)).size,branch.updates.length);assert.equal(new Set(branch.additional_inputs.map(r=>r.path)).size,branch.additional_inputs.length);
 const registryBytes=gitImages(root,[{commit:archived.source_parent,path:archived.path}]).get(archived.source_parent+':'+archived.path);matches(registryBytes,archived);
 // The unchanged registry remains physically present. Its source programs are never run.
 assert.ok(equalBytes(member(archived),registryBytes));const historical=JSON.parse(registryBytes);
 assert.equal(historical.line,line);assert.equal(historical.extension_kind,'spinner-snack-c04-source');assert.ok(historical.gate_tool_successor);
 assert.equal(historical.tool_transitions.length,line==='21.x'?45:17);
 assert.equal(historical.canonical_dispositions_changed,0);assert.equal(historical.product_changes,0);assert.equal(historical.old_programs_executed,false);assert.equal(historical.g11_claim,'not-passed');
 const originalRequests=historical.tool_transitions.map(r=>({commit:r.source_parent??historical.source_parent,path:r.path}));
 originalRequests.push(...branch.intermediate_inputs.map(r=>({commit:r.source_parent,path:r.path})),...branch.updates.map(r=>({commit:r.source_parent??archived.source_parent,path:r.path})),...priorBranch.updates.map(r=>({commit:CHECKPOINTS[line],path:r.path})));
 for(const old of priorBranch.updates){const latest=branch.updates.find(r=>r.path===old.path);assert.ok(latest,'missing V1 current tool '+old.path);assert.deepEqual(latest.before,old.before);assert.equal(latest.source_parent??archived.source_parent,archived.source_parent);}
 const originals=gitImages(root,originalRequests),rows=new Map();
 const addIdentity=(row,ref,bytes)=>{matches(bytes,ref);const prior=row.identities.get(ref.sha256);if(prior)assert.ok(equalBytes(prior,bytes));else row.identities.set(ref.sha256,Buffer.from(bytes));};
 for(const input of historical.tool_transitions){
  assert.ok(toolPath(input.path));assert.equal(rows.has(input.path),false);
  const before=originals.get((input.source_parent??historical.source_parent)+':'+input.path);matches(before,input.before);
  let after=before.toString();assert.ok(input.literal_edits.length);
  for(const edit of input.literal_edits){assert.equal(after.split(edit.before).length,2);after=after.replace(edit.before,edit.after);}
  const row={path:input.path,before:{...input.before},after:{...input.after},identities:new Map()};
  addIdentity(row,input.before,before);addIdentity(row,input.after,Buffer.from(after));rows.set(input.path,row);
 }
 const baselineSupport=new Map(historical.support_inputs.map(r=>[r.path,r]));
 for(const update of branch.updates){
  assert.ok(toolPath(update.path));const parent=update.source_parent??archived.source_parent;assert.ok(parent===archived.source_parent||parent===CHECKPOINTS[line]);
  const before=originals.get(parent+':'+update.path);matches(before,update.before);
  const prior=rows.get(update.path);if(prior)assert.deepEqual(update.before,{path:update.path,...prior.after});
  else if(baselineSupport.has(update.path))assert.deepEqual(update.before,baselineSupport.get(update.path));
  const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(v2Member(update.after),after));
  const row=prior??{path:update.path,before:{sha256:update.before.sha256,bytes:update.before.bytes},identities:new Map()};
  addIdentity(row,update.before,before);addIdentity(row,update.after,after);row.after={sha256:update.after.sha256,bytes:update.after.bytes};rows.set(update.path,row);
 }
 // Register old accepted identities only after cumulative/latest rows exist.
 // Several V1 current tools were not in the original 45/17-row registry.
 for(const input of branch.intermediate_inputs){
  const row=rows.get(input.path);assert.ok(row);addIdentity(row,input,originals.get(input.source_parent+':'+input.path));
 }
 for(const input of priorBranch.updates){
  const row=rows.get(input.path);assert.ok(row);addIdentity(row,input.after,originals.get(CHECKPOINTS[line]+':'+input.path));
 }
 v2Member(historical.unchanged_source_subject);
 for(const input of historical.support_inputs)if(!branch.updates.some(r=>r.path===input.path))v2Member(input);
 for(const input of branch.additional_inputs){assert.ok(toolPath(input.path)||input.path.startsWith('compatibility/rc/'));v2Member(input);}
 for(const {update,before,after} of overlays.values()){
  let row=rows.get(update.path);
  if(row)assert.deepEqual(update.before,{path:row.path,...row.after},'V3 overlay does not follow exact V2 current row');
  else{
   assert.ok(line==='21.x'||update.path==='scripts/historical-contract-repair-source.mjs'||Object.hasOwn(V3_REGRESSION_SOURCE_ANCHORS[line],update.path),'unknown non-21.x V3 new-row path');
   const finiteBefore={
    'scripts/upstream-base-class-removal-admission.cjs':{path:update.path,sha256:'013cbe4ae44ebebcf8331d2aedca972f15c824dd4e61bc795f0efa188d35b69a',bytes:14322},
    'scripts/historical-contract-repair-source.mjs':{path:update.path,sha256:'d4870c2cc12609da71b03c1745996693dd26444b2dfd848260cfda1ac3514da5',bytes:13052},
    'scripts/legacy-removal-canonical-stage.mjs':{path:update.path,sha256:'9b5021340fcab66f2c2b45447b5162f0e25b002b45c7ea7c062c8087dfb80d6c',bytes:8412},
    'tests/test_packed_upstream_ledger_epoch.py':{path:update.path,sha256:'f7b3ae0ede9bd62fb033c49017a84d5b4ca81ce8b7920d72a105b1df1393e6df',bytes:17868},
    'scripts/browser-reference-source.mjs':{path:update.path,sha256:'59f2ac538149e0d9b2176c231a97147862881fb19b46768a5a4e450d66f9fe38',bytes:10443},
    'tests/checker_reference_source_probe.mjs':{path:update.path,sha256:'d15e169d07033f25f089c2f50d78aa77f924879256674431d9c1cfa20660fe47',bytes:17054},
    'scripts/table-local-compilation-canonical-stage.mjs':{path:update.path,sha256:'bdb3137f6db42ed2611ac3a41e400478defed7f0076d203061d1e12d03f63b7c',bytes:8231},
    'scripts/legacy-removal-owner-source.mjs':{path:update.path,sha256:'b88708bb7ed441e24c6ed623371330426d6a947df83452ca343487767d2c9122',bytes:6628},
    'scripts/browser-owner-source.mjs':{path:update.path,sha256:'f3eed08c7bc7d385a53ba2cabfeb35e4656e7f41871fab08b685104b1f0f84ad',bytes:6019},
    'scripts/checker-owner-source.mjs':{path:update.path,sha256:'0788290595d4c776ae958ebf8e0c110b281c3840f349d1be93b7e5b988a3567c',bytes:5220},
    'scripts/checker-reference-proposal.mjs':{path:update.path,sha256:'22c49ba434ee0b1253ad2815b77510adb8259cc3f307005f6b66b73e522502ac',bytes:13095},
    'tests/browser_reference_owner_probe.mjs':{path:update.path,sha256:'4f5d024bfd072129ec819374131795fb3d77e3e6e419d5d1617eade28ff25463',bytes:13406},
    'tests/test_browser_reference_owner.py':{path:update.path,sha256:'ffa0cb70dddc77825e971788b271a6caf6c3ad126f65c41e6b53d321fba50e64',bytes:4074},
   };
   for(const [path,anchor]of Object.entries(V3_REGRESSION_SOURCE_ANCHORS[line]))finiteBefore[path]=anchor.before;
   assert.ok(Object.hasOwn(finiteBefore,update.path),'unknown V3 new-row path');assert.deepEqual(update.before,finiteBefore[update.path]);
   if(update.path==='scripts/historical-contract-repair-source.mjs')assert.deepEqual(update.before,historical.unchanged_source_subject,'historical repair overlay must follow the immutable source identity');
   const anchor=V3_REGRESSION_SOURCE_ANCHORS[line][update.path]??V3_SOURCE_ANCHORS[update.path];
   if(anchor){
    const packet=JSON.parse(member(anchor.packet));
    const expected=Object.hasOwn(anchor,'source_input_index')?packet.source_inputs[anchor.source_input_index]:(Object.hasOwn(anchor,'source_member_index')?packet.source_members[anchor.source_member_index]:(Object.hasOwn(anchor,'member_key')?packet[anchor.member_key]:packet.code_transitions[anchor.transition_index].after));
    assert.deepEqual(expected,update.before,'V3 new source row differs from immutable owner anchor');
   }
   row={path:update.path,before:{sha256:update.before.sha256,bytes:update.before.bytes},identities:new Map()};rows.set(update.path,row);
  }
  addIdentity(row,update.before,before);addIdentity(row,update.after,after);row.after={sha256:update.after.sha256,bytes:update.after.bytes};
 }
 for(const input of nextBranch.additional_inputs){assert.ok(toolPath(input.path)||input.path.startsWith('compatibility/rc/'));assert.ok(input.path!==SELF&&input.path!=='scripts/current_sass_tool_references.py');v3Member(input);}
 for (const [path, change] of continued) {
  let row = rows.get(path);
  if (!row) {
   row = {path, before:{sha256:change.before.sha256,bytes:change.before.bytes}, identities:new Map()};
   addIdentity(row, change.before, change.archived);
   rows.set(path, row);
  } else assert.deepEqual(change.before, {path, ...row.after});
  for (const image of change.intermediate) addIdentity(row, reference(path,image), image);
  addIdentity(row, change.after, change.live);
  row.after = {sha256: change.after.sha256, bytes: change.after.bytes};
 }
 for(const row of rows.values())member({path:row.path,...row.after});
 assert.deepEqual(bound.get(GUARD_PLAN.path),GUARD_PLAN,'current tool guard planner missing from finite bound');
 let consuming=false,batching=false;
 const assertIdle=()=>{assert.equal(consuming,false,'reentrant current tool guard consumption');assert.equal(batching,false,'reentrant current tool reference batch');};
 const guardNode=Object.freeze({
  dependencies:Object.freeze([]),
  preflight:()=>{assertIdle();assertPlanner();assertPhysical();},
  consume:()=>{assertIdle();consuming=true;try{for(const ref of [...bound.values()])member(ref);}finally{consuming=false;}},
  final:()=>{assertPhysical();assertPlanner();},
 });
 const composedGuard=loadedComposeCanonicalSourceGuards(Object.freeze([guardNode]));
 const assertCurrent=()=>{assertIdle();composedGuard();};
 const guardPlan=Object.freeze({assertCurrent,node:guardNode});
 const ownsReference=incoming=>{try{const ref=metadata(incoming),row=rows.get(ref.path),raw=row?.identities.get(ref.sha256);return Boolean(raw&&(ref.bytes===undefined||ref.bytes===raw.length));}catch{return false;}};
 const sideCore=(incoming,target)=>{
  const snapshot=plain(incoming),ref=metadata(snapshot),row=rows.get(ref.path);if(!row)return null;
  const prior=row.identities.get(ref.sha256);if(!prior)return null;matches(prior,ref);member({path:row.path,...row.after});
  const result={...snapshot,sha256:row[target].sha256,...(ref.bytes===undefined?{}:{bytes:row[target].bytes})};
  assert.deepEqual(plain(incoming),snapshot);return result;
 };
 const side=(incoming,target)=>{assert.equal(batching,false,'reentrant current tool reference batch');const result=sideCore(incoming,target);if(result!==null)assertPhysical();return result;};
 const comparisonCore=incoming=>{
  const snapshot=plain(incoming),ref=metadata(snapshot),row=rows.get(ref.path);assert.ok(row&&row.identities.has(ref.sha256));const result=Buffer.from(row.identities.get(ref.sha256));matches(result,ref);
  member({path:row.path,...row.after});assert.deepEqual(plain(incoming),snapshot);return result;
 };
 const comparisonBytes=incoming=>{assert.equal(batching,false,'reentrant current tool reference batch');const result=comparisonCore(incoming);assertPhysical();return result;};
 // One finite metadata operation on this actual subject. Every request still
 // consumes its own fresh current member; only the enclosing physical scope
 // is shared. Independent public operations retain their original sweeps.
 const referenceBatch=incoming=>{
  assertIdle();const snapshot=plain(incoming);
  assert.ok(Array.isArray(snapshot)&&snapshot.length>0,'reference batch requires nonempty requests');
  for(const request of snapshot){
   assert.ok(request&&typeof request==='object'&&!Array.isArray(request));
   assert.deepEqual(Object.keys(request).sort(),['kind','reference']);
   assert.ok(['qualify','predecessor','comparison'].includes(request.kind),'unknown reference batch operation');
   const ref=metadata(request.reference),row=rows.get(ref.path),prior=row?.identities.get(ref.sha256);
   if(request.kind==='comparison')assert.ok(prior,'unknown reference batch comparison');
   if(prior)matches(prior,ref);
  }
  batching=true;
  try{
   assertPlanner();assertPhysical();const result=[];
   for(let index=0;index<snapshot.length;index++){
    assert.deepEqual(plain(incoming),snapshot,'changed reference batch input');
    const request=incoming[index];
    result.push(request.kind==='comparison'?comparisonCore(request.reference):sideCore(request.reference,request.kind==='qualify'?'after':'before'));
   }
   assert.deepEqual(plain(incoming),snapshot,'changed reference batch input');assertPhysical();assertPlanner();return result;
  }finally{batching=false;}
 };
 const transitions=[...rows.values()].map(r=>({path:r.path,before:{...r.before},after:{...r.after}}));
 const result=Object.freeze({line,epoch:3,get bound(){return structuredClone([...bound.values()]);},get transitions(){return structuredClone(transitions);},ownsReference,qualify:ref=>side(ref,'after'),predecessorReference:ref=>side(ref,'before'),comparisonBytes,referenceBatch,assertCurrent,guardNode,guardPlan,
  old_code_executed:false,old_product_bytes_exposed:false,old_tool_bytes_exposed_as_current:false,current_read_route_returned:false,canonical_admission_granted:false,current_native_packed_browser_floor_or_full_audit_qualified:false,g11_claim:'not-passed'});
 assertCurrent();return result;
}
