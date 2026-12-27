/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Current source identity with the frozen direct15 CSS model. No compiler is invoked. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {lstatSync, readFileSync, realpathSync} from 'node:fs';
import {isAbsolute, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual, types} from 'node:util';
import {createCurrentSassSource} from './current-sass-source.mjs';
import {SPINNER_SNACK_BRIDGE_CASES, SPINNER_SNACK_BRIDGE_CONTRACT, spinnerSnackBridgeResultsMatch} from './sass-spinner-snack-bridge-contract.mjs';

export {SPINNER_SNACK_BRIDGE_CASES, SPINNER_SNACK_BRIDGE_CONTRACT};
const SELF = 'scripts/current-sass-spinner-snack-contract.mjs';
const INPUTS = 'compatibility/rc/parallel-spinner-snack-css-contract-inputs-v1.json';
const SOURCE_INPUTS = 'compatibility/rc/current-sass-source-inputs-v2.json';
const SIXTH_PACKET = 'compatibility/rc/current-sass-stepper-sixth-source-inputs-v1.json';
const PINS = [
  ['scripts/current-sass-source.mjs', '5422358f5dfda6cbcd6826fc1d3e887a294d9d5e34ea7093623d71dcb1087d15', 19266],
  [SOURCE_INPUTS, '46e1c8e8657880c1168010c8ec1b5967cbb4aa4c289a4d9b9ae29e3b2182b0a9', 20239],
  ['scripts/sass-spinner-snack-bridge-contract.mjs', '5fe7386872355fa2261856a64392433b29e332d40446c4c03a95db4a5d36ba46', 15205],
  [SIXTH_PACKET, '1d566395c25e3569cee1031526ec05508e40cb866d7d5fda008cb6a325a9caec', 7504],
  [INPUTS, 'fd78f8c7f6e072fb7393c61aef782ccdf3a1c8d009227d08b29921ea2809e0a8', 237068],
];
const image = readFileSync(fileURLToPath(import.meta.url));
const hash = value => createHash('sha256').update(value).digest('hex');
const functionText = Function.prototype.toString, bufferEquals = Buffer.prototype.equals;
const equalBytes = (a, b) => Buffer.isBuffer(b) && Reflect.apply(bufferEquals, a, [b]);
const states = new WeakMap();
const order = (a, b) => a.root - b.root || (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
const ref = (path, raw) => ({path, sha256: hash(raw), bytes: raw.length});

function safe(path) {
  assert.equal(typeof path, 'string');
  assert.ok(path && !isAbsolute(path) && !path.includes('\\') && !path.includes('\0') && path.split('/').every(p => p && p !== '.' && p !== '..'));
}
function physical(root, path) {
  safe(path);
  const regular = (base, parts) => {
    let cursor = base;
    for (const part of parts) {cursor = join(cursor, part); assert.equal(lstatSync(cursor).isSymbolicLink(), false);}
    assert.ok(lstatSync(cursor).isFile()); return readFileSync(cursor);
  };
  const peer = /^node_modules\/(@angular\/(?:core|material|cdk)|sass)\/(.+)$/.exec(path);
  if (!peer) return regular(root, path.split('/'));
  const container = join(root, 'node_modules');
  assert.ok(lstatSync(container).isDirectory() && !lstatSync(container).isSymbolicLink());
  if (peer[1].startsWith('@angular/')) assert.ok(lstatSync(join(container, '@angular')).isDirectory() && !lstatSync(join(container, '@angular')).isSymbolicLink());
  const base = realpathSync(join(container, peer[1])); assert.ok(lstatSync(base).isDirectory());
  if (peer[1] === 'sass') assert.ok(['package.json', 'sass.node.js', 'sass.dart.js'].includes(peer[2]));
  assert.equal(JSON.parse(regular(base, ['package.json'])).name, peer[1]);
  return regular(base, peer[2].split('/'));
}
/** Copy JSON without evaluating accessors, proxies, symbols or custom prototypes. */
function plain(value) {
  if (value === null || ['string', 'boolean'].includes(typeof value)) return value;
  if (typeof value === 'number') {assert.ok(Number.isSafeInteger(value)); return value;}
  assert.ok(value && typeof value === 'object' && !types.isProxy(value));
  const array = Array.isArray(value); assert.equal(Object.getPrototypeOf(value), array ? Array.prototype : Object.prototype);
  const descriptors = Object.getOwnPropertyDescriptors(value), out = array ? [] : {};
  for (const key of Reflect.ownKeys(descriptors)) {
    assert.equal(typeof key, 'string'); if (array && key === 'length') continue;
    const d = descriptors[key]; assert.ok(Object.hasOwn(d, 'value') && d.enumerable);
    if (array) assert.match(key, /^(?:0|[1-9][0-9]*)$/);
    Object.defineProperty(out, key, {value: plain(d.value), enumerable: true, writable: true, configurable: true});
  }
  if (array) {assert.equal(out.length, descriptors.length.value); assert.equal(Object.keys(out).length, out.length);}
  return out;
}
function capture(args, allowed) {
  assert.ok(args && typeof args === 'object' && !types.isProxy(args)); assert.equal(Object.getPrototypeOf(args), Object.prototype);
  const descriptors = Object.getOwnPropertyDescriptors(args), values = {};
  for (const key of Reflect.ownKeys(descriptors)) {
    assert.equal(typeof key, 'string'); assert.ok(allowed.includes(key)); const d = descriptors[key];
    assert.ok(Object.hasOwn(d, 'value') && d.enumerable);
    Object.defineProperty(values, key, {value: d.value, enumerable: true});
  }
  return {args, allowed, descriptors, values};
}
function sameArgs(before) {
  const after = capture(before.args, before.allowed);
  assert.deepEqual(Reflect.ownKeys(after.descriptors), Reflect.ownKeys(before.descriptors));
  for (const key of Reflect.ownKeys(before.descriptors)) {
    assert.equal(after.descriptors[key].value, before.descriptors[key].value);
    for (const flag of ['enumerable', 'writable', 'configurable']) assert.equal(after.descriptors[key][flag], before.descriptors[key][flag]);
  }
}
function sourcesOk(rows) {
  assert.ok(Array.isArray(rows) && rows.length);
  for (const r of rows) {safe(r.path); assert.ok(Number.isSafeInteger(r.root) && [0, 1, 2].includes(r.root)); assert.match(r.sha256, /^[0-9a-f]{64}$/); assert.ok(Number.isSafeInteger(r.bytes) && r.bytes > 0);}
  assert.equal(new Set(rows.map(r => r.root + '\0' + r.path)).size, rows.length);
}
function canonical(v) {
  if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(k => canonical(k) + ':' + canonical(v[k])).join(',') + '}';
  return JSON.stringify(v).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}

export function createCurrentSpinnerSnackContract(args = {}) {
  const captured = capture(args, ['root', 'read']);
  const root = resolve(captured.values.root ?? process.cwd()), providedRead = captured.values.read;
  assert.ok(lstatSync(root).isDirectory() && !lstatSync(root).isSymbolicLink()); assert.ok(providedRead === undefined || typeof providedRead === 'function');
  const bound = new Map();
  const read = path => {
    const raw = physical(root, path), current = ref(path, raw);
    if (bound.has(path)) assert.deepEqual(current, bound.get(path)); else bound.set(path, current);
    if (providedRead !== undefined) assert.ok(equalBytes(raw, providedRead(path)), 'nonphysical direct contract input ' + path);
    assert.ok(equalBytes(raw, physical(root, path)), 'input changed during callback ' + path); return raw;
  };
  const member = expected => {const raw = read(expected.path); assert.deepEqual(ref(expected.path, raw), expected); return raw;};
  const assertPhysical = () => {for (const expected of bound.values()) assert.deepEqual(ref(expected.path, physical(root, expected.path)), expected);};
  assert.ok(equalBytes(read(SELF), image));
  const version=JSON.parse(read('projects/ngx-material-legacy/package.json')).version, main=version.startsWith('22.');
  let successor=null,selectSuccessor=null,domainSuccessor=null,resourceSourceSuccessor=null,sourceImageSuccessor=null,formSourceSuccessor=null;
  const layoutPrograms = new Map();
  if(main){
   const path='compatibility/rc/current-sass-stepper-source-executables-v1.json',raw=read(path);
   assert.equal(hash(raw),'577ca8a935a6f431ed282769be29d84686c109a94faef9174de0091754e59d61');successor=JSON.parse(raw);
   assert.equal(successor.schema_version,1);assert.equal(successor.role,'main-stepper-current-source-executable-successor');assert.equal(successor.line,'main');assert.equal(successor.source_parent,'42d02491648097656ccb3c590dbaaea066c3e603');assert.equal(successor.source_scope_only,true);assert.equal(successor.artifact_or_audit_admission_granted,false);
   assert.deepEqual(successor.updates.map(row=>row.path),['scripts/current-sass-source.mjs','scripts/current_sass_source.py']);
   const nextRaw=read('compatibility/rc/current-sass-select-source-executables-v2.json');assert.equal(hash(nextRaw),'ca173498329ead35221ef603bcb751699dd18e041cc002eca97c644f87e980a0');selectSuccessor=JSON.parse(nextRaw);
   assert.equal(selectSuccessor.schema_version,2);assert.equal(selectSuccessor.role,'main-select-current-source-executable-successor');assert.equal(selectSuccessor.line,'main');assert.deepEqual(selectSuccessor.previous_packet,ref(path,raw));assert.equal(selectSuccessor.source_scope_only,true);assert.equal(selectSuccessor.artifact_or_audit_admission_granted,false);
   assert.deepEqual(selectSuccessor.updates.map(row=>row.path),successor.updates.map(row=>row.path));assert.deepEqual(selectSuccessor.authored_support.map(row=>row.path),['scripts/select-dialog-finite-source-v6.mjs','scripts/select_dialog_finite_source_successor_v6.py','compatibility/rc/parent-select-dialog-menu-reviewed-repair-source-v6.json']);
   for(const refValue of selectSuccessor.authored_support)assert.deepEqual(ref(refValue.path,read(refValue.path)),refValue);

   const domainPath='compatibility/rc/current-sass-domain-source-executables-v1.json',domainRaw=read(domainPath);assert.equal(hash(domainRaw),'0567094315d8816f0d9205ce62a200a5dd0ac18ac10f335f5837a6441054092c');assert.equal(domainRaw.length,70524);domainSuccessor=JSON.parse(domainRaw);assert.equal(domainSuccessor.schema_version,1);assert.equal(domainSuccessor.role,'main-current-sass-domain-executable-successor');assert.equal(domainSuccessor.line,'main');assert.equal(domainSuccessor.source_scope_only,true);assert.equal(domainSuccessor.artifact_or_audit_admission_granted,false);assert.deepEqual(domainSuccessor.previous_packet,ref('compatibility/rc/current-sass-select-source-executables-v2.json',nextRaw));assert.deepEqual(domainSuccessor.updates.map(r=>r.path),successor.updates.map(r=>r.path));assert.deepEqual(domainSuccessor.authored_support.map(r=>r.path),['scripts/select-dialog-finite-source-v7.mjs','scripts/select_dialog_finite_source_successor_v7.py','scripts/dialog-focus-finite-source-v6.mjs','scripts/dialog_focus_finite_source_successor_v6.py','scripts/main-sass-graph-successor.mjs','scripts/main_sass_graph_successor.py','compatibility/rc/parent-main-select-menu-sass-source-v7.json','compatibility/rc/parent-main-dialog-focus-sass-source-v6.json','compatibility/rc/parent-main-sass-domain-source-successor-v1.json']);for(const r of domainSuccessor.authored_support)assert.deepEqual(ref(r.path,read(r.path)),r);
   const resourceRaw = member({path: 'compatibility/rc/main-tooltip-resource-source-programs-v1.json',
    sha256: 'b7c7ef0e2a3a7b0f8d471983751e87155b7880b61a097c5f9254cf17fa0ec211', bytes: 15324});
   resourceSourceSuccessor = JSON.parse(resourceRaw);
   assert.equal(resourceSourceSuccessor.schema_version, 1);
   assert.equal(resourceSourceSuccessor.role, 'main-tooltip-resource-source-program-continuation');
   assert.equal(resourceSourceSuccessor.base_head, '8fe95564c981a9dd73605d27beaa0496824e8444');
   for (const [key, value] of Object.entries({source_scope_only: true, historical_programs_executed: false,
    historical_packets_rewritten: false, theme_module_contract_changed: false,
    css_or_artifact_admission_granted: false, g11_claim: 'not-passed'})) assert.equal(resourceSourceSuccessor[key], value);
   assert.deepEqual(resourceSourceSuccessor.updates.map(row => row.path), [...successor.updates.map(row => row.path), 'scripts/sass-spinner-snack-c04-source.mjs']);
   for (const support of resourceSourceSuccessor.support) member(support);
   sourceImageSuccessor = JSON.parse(member({path: 'compatibility/rc/main-sass-graph-resource-source-programs-v2.json',
    sha256: 'e5a02ae6f0f4532dbc550e9e8e436fce69b9592dd81eb06a28ed1e8a689f1a98', bytes: 6928}));
   assert.equal(sourceImageSuccessor.schema_version, 1);
   assert.equal(sourceImageSuccessor.role, 'main-sass-graph-resource-source-program-continuation');
   assert.equal(sourceImageSuccessor.base_head, 'ecc1051cfb829f0b67ba9cb50e4b733d6684ebff');
   assert.deepEqual(sourceImageSuccessor.previous_packet, ref('compatibility/rc/main-tooltip-resource-source-programs-v1.json', resourceRaw));
   assert.deepEqual(sourceImageSuccessor.updates.map(row => row.path), successor.updates.map(row => row.path));
   for (const [key, value] of Object.entries({source_scope_only: true, historical_programs_executed: false,
    historical_packets_rewritten: false, theme_module_contract_changed: false,
    css_or_artifact_admission_granted: false, g11_claim: 'not-passed'})) assert.equal(sourceImageSuccessor[key], value);
   for (const support of sourceImageSuccessor.support) member(support);
   const formPath='compatibility/rc/current-main-sass-form-field-executable-source-v1.json',formRaw=read(formPath);assert.equal(hash(formRaw),'647204a1fa07e975e4a5548e1fa375f510743665cc6724203bc46d5555ba5604');assert.equal(formRaw.length,22092);formSourceSuccessor=JSON.parse(formRaw);
   assert.equal(formSourceSuccessor.schema_version,1);assert.equal(formSourceSuccessor.role,'main-sass-form-field-executable-source-continuation');assert.equal(formSourceSuccessor.source_scope_only,true);assert.equal(formSourceSuccessor.historical_programs_executed,false);assert.equal(formSourceSuccessor.historical_packets_rewritten,false);assert.equal(formSourceSuccessor.css_or_artifact_admission_granted,false);assert.equal(formSourceSuccessor.g11_claim,'not-passed');
   assert.equal(formSourceSuccessor.parent,'e819975bc28c4d3a7d05beb81f2eb1202448384f');assert.equal(formSourceSuccessor.commit,'48e2448cc5ce3e6c7b1d6b53a3681bca655f7cd1');assert.deepEqual(formSourceSuccessor.previous_packet,{path:'compatibility/rc/main-sass-graph-resource-source-programs-v2.json',sha256:'e5a02ae6f0f4532dbc550e9e8e436fce69b9592dd81eb06a28ed1e8a689f1a98',bytes:6928});assert.deepEqual(formSourceSuccessor.updates.map(r=>r.path),successor.updates.map(r=>r.path));
   assert.deepEqual(formSourceSuccessor.support.map(r=>r.path),['scripts/select-dialog-finite-source-v8.mjs','scripts/select_dialog_finite_source_successor_v8.py','compatibility/rc/parent-main-menu-animation-mode-source-v8.json','compatibility/rc/parent-main-select-escape-lifecycle-source-v8.json','scripts/main-sass-graph-successor-v2.mjs','scripts/main_sass_graph_successor_v2.py','scripts/stepper-current-peer-source-v6.mjs','scripts/stepper_current_peer_source_v6.py','compatibility/rc/current-main-form-field-source-successor-v1.json','compatibility/rc/current-main-sass-core-animation-export-v1.json','compatibility/rc/current-main-sass-protected-product-v1.json']);
   const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
   const git=(...args)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env});
   assert.equal(git('rev-list','--parents','-n','1',formSourceSuccessor.commit).toString().trim(),formSourceSuccessor.commit+' '+formSourceSuccessor.parent);git('merge-base','--is-ancestor',formSourceSuccessor.commit,'HEAD');
   const layout = JSON.parse(member({path:'compatibility/rc/current-main-select-layout-program-source-v1.json',
    sha256:'177066a7ef155438b817401983c7793fb3986c79c5e6c1e5a8bdea02230abedb',bytes:6617}));
   assert.equal(layout.role,'current-main-select-layout-program-source');
   assert.equal(layout.line,'main');
   const expectedLayout = ['scripts/select-dialog-finite-source-v8.mjs','scripts/select_dialog_finite_source_successor_v8.py',
    'scripts/current-sass-source.mjs','scripts/current_sass_source.py'];
   const peer = JSON.parse(member({path:'compatibility/rc/current-main-form-field-peer-state-programs-v1.json',
    sha256:'a61bbfbbcb93ec2d046bf2e79b44d2d7e32999070cb8d95d9117f10a06bf34c4',bytes:3748}));
   assert.equal(peer.role, 'main-current-form-field-peer-state-programs');
   assert.equal(peer.line, 'main');
   assert.equal(peer.source_only, true);
   assert.equal(peer.release_admission_granted, false);
   assert.equal(git('rev-list','--parents','-n','1',peer.commit).toString().trim(),peer.commit+' '+peer.parent);
   const peerPrograms = ['scripts/current-sass-source.mjs','scripts/current_sass_source.py',
    'scripts/main-sass-graph-successor-v2.mjs','scripts/main_sass_graph_successor_v2.py'];
   const peerSteps = new Map(peer.transitions.filter(row => peerPrograms.includes(row.path)).map(row => [row.path, row]));
   assert.deepEqual([...peerSteps.keys()], peerPrograms);
   const simple = ({path,sha256,bytes}) => ({path,sha256,bytes});
   const runtime = JSON.parse(member({path:'compatibility/rc/main-sass-current-runtime-source-readers-v1.json',
    sha256:'f267463889fd131d36b09c3e248d46b97a4fbee8ce43e8bdb9f5562dd0210319',bytes:4476}));
   assert.equal(runtime.role, 'main-sass-current-runtime-source-readers');
   assert.equal(runtime.line, 'main');
   assert.equal(runtime.source_only, true);
   assert.equal(runtime.artifact_or_audit_admission_granted, false);
   assert.deepEqual(runtime.readers.map(row=>row.path),[peerPrograms[0],peerPrograms[1],'scripts/sass_spinner_snack_bridge_admission.py']);
   const runtimeReaders = new Map(runtime.readers.map(row => [row.path,row]));
   const labelReaders=JSON.parse(member({path:'compatibility/rc/main-sass-form-field-label-current-runtime-source-v1.json',
    sha256:'496478a2bf031a36dc2cddcced44a32400305a57ac3f3b2fa4a1c958462f7242',bytes:2453}));
   assert.equal(labelReaders.schema_version,1);
   assert.equal(labelReaders.line,'main');
   assert.equal(labelReaders.role,'main Sass readers after the Form Field label repair');
   assert.equal(labelReaders.source_only,true);
   assert.equal(labelReaders.release_admission_granted,false);
   assert.deepEqual(labelReaders.readers.map(row=>row.path),peerPrograms);
   for (const {path,...step} of labelReaders.readers) {
    const prior=runtimeReaders.get(path)??{start:peerSteps.get(path).after,steps:[]};
    assert.deepEqual(step.before,prior.steps.at(-1)?.after??prior.start);
    runtimeReaders.set(path,{start:prior.start,steps:[...prior.steps,step]});
   }
   const dialogReaders = JSON.parse(member({path:'compatibility/rc/main-current-dialog-historical-sass-source-v1.json',
    sha256:'86d5a0744850dea83c26fac3b0781dc3dce5953e86b6a4c6b4e3c7a1042abf28',bytes:3554}));
   assert.equal(dialogReaders.role,'main current Dialog historical Sass source owners');
   assert.equal(dialogReaders.line,'main');
   assert.equal(dialogReaders.source_only,true);
   assert.equal(dialogReaders.release_admission_granted,false);
   for (const path of expectedLayout) {
    const transition = dialogReaders.transitions.find(row=>row.path===path);
    const {before,after} = transition;
    const prior = runtimeReaders.get(path) ?? {start:before,steps:[]};
    assert.deepEqual(before,prior.steps.at(-1)?.after ?? prior.start);
    runtimeReaders.set(path,{start:prior.start,steps:[...prior.steps,
     {parent:dialogReaders.parent,commit:dialogReaders.commit,before,after}]});
   }
   const inertReaders=JSON.parse(member({path:'compatibility/rc/main-current-dialog-inert-sass-source-v1.json',
    sha256:'75f048d398b336b9ce0e438ce30f1ece980bf49f22971f402b0e321c944d3688',bytes:2038}));
   assert.equal(inertReaders.schema_version,1);
   assert.equal(inertReaders.role,'main current Dialog inert focus source owners');
   assert.equal(inertReaders.line,'main');
   assert.equal(inertReaders.source_scope_only,true);
   assert.equal(inertReaders.artifact_or_audit_admission_granted,false);
   assert.deepEqual(inertReaders.transitions.map(row=>row.path),[...expectedLayout.slice(2),'scripts/historical-contract-repair-source.mjs']);
   assert.deepEqual(inertReaders.support.map(row=>row.path),['scripts/dialog-focus-finite-source-v7.mjs','scripts/dialog_focus_finite_source_successor_v7.py']);
   for(const support of inertReaders.support){
    assert.deepEqual(ref(support.path,git('show',inertReaders.commit+':'+support.path)),support);
    member(support);
   }
   for(const {path,before,after} of inertReaders.transitions.slice(0,2)){
    const previous=runtimeReaders.get(path);
    assert.deepEqual(before,previous.steps.at(-1).after);
    previous.steps.push({parent:inertReaders.parent,commit:inertReaders.commit,before,after});
   }
   const selectReaders = JSON.parse(member({
    path:'compatibility/rc/main-current-select-retained-source-review-v1.json',
    sha256:'64246d9d51ad46174c68eaae5d5b4d1f789feabb4d963f017dcdf7fc113e718e',bytes:11642,
   }));
   assert.equal(selectReaders.line,'main');
   assert.equal(selectReaders.role,'main current Select retained source reviews');
   assert.equal(selectReaders.source_scope_only,true);
   assert.equal(selectReaders.artifact_or_audit_admission_granted,false);
   const selectStep = selectReaders.steps.at(-1);
   for (const path of expectedLayout) {
    const {before,after} = selectStep.updates.find(row => row.path === path);
    const prior = runtimeReaders.get(path);
    assert.deepEqual(before,prior.steps.at(-1).after);
    prior.steps.push({parent:selectStep.parent,commit:selectStep.commit,before,after});
   }
   const menuReaders = JSON.parse(member({
    path:'compatibility/rc/main-lazy-menu-sass-source-readers-v1.json',
    sha256:'8f040d383e4414b94f898e0905dcd0e9383ddab4816cd6fd9a1d51fc4f8a8f63',bytes:2563,
   }));
   assert.equal(menuReaders.schema_version,1);
   assert.equal(menuReaders.line,'main');
   assert.equal(menuReaders.role,'Sass source readers after the lazy Menu repair');
   assert.equal(menuReaders.source_scope_only,true);
   assert.equal(menuReaders.artifact_or_audit_admission_granted,false);
   assert.deepEqual(menuReaders.programs.map(step=>step.path),expectedLayout);
   for (const {path,source_parent:parent,source_commit:commit,before,after} of menuReaders.programs) {
    const prior=runtimeReaders.get(path);
    assert.deepEqual(before,prior.steps.at(-1).after);
    prior.steps.push({parent,commit,before,after});
   }
   const lifecycle = JSON.parse(member({"path": "compatibility/rc/main-lifecycle-source-readers-v1.json", "sha256": "58db1b6ed81f4604419b1825952b80d6ff80dcfb81a2c16fc2c22ee7b8184d00", "bytes": 6061}));
   assert.equal(lifecycle.line, 'main');
   assert.equal(lifecycle.source_scope_only, true);
   assert.equal(lifecycle.artifact_or_audit_admission_granted, false);
   for (const {path,source_parent:parent,source_commit:commit,before,after} of lifecycle.programs) {
    const prior = runtimeReaders.get(path);
    if (!prior) continue;
    assert.deepEqual(before,prior.steps.at(-1).after);
    prior.steps.push({parent,commit,before,after});
   }
   const currentRuntimeReader = (path, initial) => {
    const history = runtimeReaders.get(path);
    if (!history) return initial;
    assert.deepEqual(history.start,initial);
    let expected = initial;
    for (const step of history.steps) {
     assert.deepEqual(step.before,expected);
     assert.equal(git('rev-list','--parents','-n','1',step.commit).toString().trim(),step.commit+' '+step.parent);
     assert.deepEqual(ref(path,git('show',step.parent+':'+path)),step.before);
     assert.deepEqual(ref(path,git('show',step.commit+':'+path)),step.after);
     expected = step.after;
    }
    return expected;
   };
   for (const step of layout.transitions.filter(row=>expectedLayout.includes(row.path))) {
    const {path,source_parent:parent,source_commit:commit} = step;
    const continuation = peerSteps.get(path);
    assert.equal(git('rev-list','--parents','-n','1',commit).toString().trim(),commit+' '+parent);
    const history = continuation ? [commit, peer.commit] : [commit];
    history.push(...(runtimeReaders.get(path)?.steps.map(step=>step.commit) ?? []));
    assert.deepEqual(git('log','--reverse','--format=%H',parent+'..HEAD','--',path).toString().trim().split('\n'),history);
    assert.deepEqual(ref(path,git('show',parent+':'+path)),simple(step.before));
    const current = git('show',commit+':'+path);
    assert.deepEqual(ref(path,current),simple(step.after));
    let after = simple(step.after);
    if (continuation) assert.deepEqual(simple(continuation.before),after);
    else {
     after = currentRuntimeReader(path,after);
     member(after);
    }
    layoutPrograms.set(path,{before:simple(step.before),after});
   }
   assert.deepEqual([...layoutPrograms.keys()],expectedLayout);
   for (const [path, step] of peerSteps) {
    const previous = layoutPrograms.get(path);
    if (!previous) {
     const commits=[peer.commit,...(runtimeReaders.get(path)?.steps.map(step=>step.commit)??[])];
     assert.deepEqual(git('log','--format=%H','--reverse',peer.parent+'..HEAD','--',path)
      .toString().trim().split('\n'),commits);
    }
    assert.deepEqual(ref(path,git('show',peer.parent+':'+path)),step.before);
    const current = git('show',peer.commit+':'+path);
    assert.deepEqual(ref(path,current),step.after);
    const after = currentRuntimeReader(path,step.after);
    member(after);
    layoutPrograms.set(path,{before:previous?.before ?? step.before,after});
   }
   for(const support of formSourceSuccessor.support){
    const committed=git('show',formSourceSuccessor.commit+':'+support.path);
    assert.deepEqual(ref(support.path,committed),support);
    const current=layoutPrograms.get(support.path);
    if(current)assert.deepEqual(current.before,support);
    else assert.ok(equalBytes(read(support.path),committed));
   }
   execFileSync('git', ['--no-replace-objects', 'merge-base', '--is-ancestor', resourceSourceSuccessor.base_head, 'HEAD'], {cwd: root, env});
   execFileSync('git', ['--no-replace-objects', 'merge-base', '--is-ancestor', sourceImageSuccessor.base_head, 'HEAD'], {cwd: root, env});
   for(const row of successor.updates){
    const before=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',successor.source_parent+':'+row.path],{cwd:root,env});
    assert.deepEqual(ref(row.path,before),row.before);let cursor=0;const parts=[];
    for(const edit of row.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor);const old=Buffer.from(edit.before),after=Buffer.from(edit.after);assert.ok(equalBytes(before.subarray(edit.offset,edit.offset+old.length),old));parts.push(before.subarray(cursor,edit.offset),after);cursor=edit.offset+old.length;}
    const after=Buffer.concat([...parts,before.subarray(cursor)]);assert.deepEqual(ref(row.path,after),row.after);
    const next=selectSuccessor.updates.find(item=>item.path===row.path);assert.deepEqual(next.before,row.after);let nextCursor=0;const nextParts=[];
    for(const edit of next.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=nextCursor);const old=Buffer.from(edit.before),value=Buffer.from(edit.after);assert.ok(equalBytes(after.subarray(edit.offset,edit.offset+old.length),old));nextParts.push(after.subarray(nextCursor,edit.offset),value);nextCursor=edit.offset+old.length;}
    const physicalAfter=Buffer.concat([...nextParts,after.subarray(nextCursor)]);assert.deepEqual(ref(row.path,physicalAfter),next.after);const end=domainSuccessor.updates.find(item=>item.path===row.path);assert.deepEqual(end.before,next.after);let at=0;const finalParts=[];for(const e of end.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=at);const old=Buffer.from(e.before);assert.ok(equalBytes(physicalAfter.subarray(e.offset,e.offset+old.length),old));finalParts.push(physicalAfter.subarray(at,e.offset),Buffer.from(e.after));at=e.offset+old.length;}const final=Buffer.concat([...finalParts,physicalAfter.subarray(at)]);assert.deepEqual(ref(row.path,final),end.after);
    let current = final, expected = end.after;
    for (const continuation of [resourceSourceSuccessor, sourceImageSuccessor]) {
     const resource = continuation.updates.find(item => item.path === row.path);
     assert.deepEqual(resource.before, expected); let cursorResource = 0; const resourceParts = [];
     const committed = execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
      'show', continuation.base_head + ':' + row.path], {cwd: root, env});
     assert.ok(equalBytes(committed, current));
     for (const edit of resource.edits) {
      assert.deepEqual(Object.keys(edit).sort(), ['after', 'before', 'offset']);
      assert.ok(Number.isSafeInteger(edit.offset) && edit.offset >= cursorResource && edit.offset <= current.length);
      const old = Buffer.from(edit.before); assert.ok(equalBytes(current.subarray(edit.offset, edit.offset + old.length), old));
      resourceParts.push(current.subarray(cursorResource, edit.offset), Buffer.from(edit.after)); cursorResource = edit.offset + old.length;
     }
     current = Buffer.concat([...resourceParts, current.subarray(cursorResource)]);
     assert.deepEqual(ref(row.path, current), resource.after); expected = resource.after;
    }
    const form=formSourceSuccessor.updates.find(item=>item.path===row.path);assert.deepEqual(form.before,expected);assert.ok(equalBytes(git('show',formSourceSuccessor.parent+':'+row.path),current));let formAt=0;const formParts=[];
    for(const edit of form.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&formAt<=edit.offset&&edit.offset<=current.length);const old=Buffer.from(edit.before);assert.ok(equalBytes(current.subarray(edit.offset,edit.offset+old.length),old));formParts.push(current.subarray(formAt,edit.offset),Buffer.from(edit.after));formAt=edit.offset+old.length;}
    const updated=Buffer.concat([...formParts,current.subarray(formAt)]);assert.deepEqual(ref(row.path,updated),form.after);assert.ok(equalBytes(git('show',formSourceSuccessor.commit+':'+row.path),updated));current=updated;
    const layoutProgram = layoutPrograms.get(row.path);
    if(layoutProgram) assert.deepEqual(layoutProgram.before,form.after);
    else assert.ok(equalBytes(read(row.path), current));
   }
  }
  for (const [path, sha256, bytes] of PINS) {
   const update=formSourceSuccessor?.updates.find(row=>row.path===path);
   member(layoutPrograms.get(path)?.after??update?.after??{path,sha256,bytes});
  }

  assert.equal(hash(Reflect.apply(functionText, spinnerSnackBridgeResultsMatch, [])), '3007197d9ad6a38056a79ea56cb375a3e44db830af95fa34e6d70c1bd2855538');
  const packet = JSON.parse(read(INPUTS)), currentPacket = JSON.parse(read(SOURCE_INPUTS));
  const source_context = createCurrentSassSource({root, read});
  const line = source_context.line, branch = packet.branches[line]; assert.ok(branch);assert.equal(main,line==='main');
  for (const key of ['oracle', 'catalog', 'provenance', 'reference_lock', 'source_subject', 'source_packet']) member(packet[key]);
  for (const r of packet.compiler_inputs) member(r); member(branch.observation);
  const base = JSON.parse(read(packet.source_packet.path));
  const sixth = JSON.parse(read(SIXTH_PACKET));
  const expectedDescriptor = {source_subject: main?layoutPrograms.get(formSourceSuccessor.updates[0].path).after:{path: PINS[0][0], sha256: PINS[0][1], bytes: PINS[0][2]}, source_packet: {path: SOURCE_INPUTS, sha256: PINS[1][1], bytes: PINS[1][2]}, source_modules: [...base.branches[line].modules.map(r => r.current), ...currentPacket.additional_modules.map(r => r.current), main?JSON.parse(read('compatibility/rc/current-sass-stepper-current-peer-source-inputs-v4.json')).transition.after:sixth.branches[line].reviewed_after,...(main?[JSON.parse(read('compatibility/rc/current-main-strong-focus-source-v1.json')).after,...JSON.parse(read('compatibility/rc/current-main-form-field-source-successor-v1.json')).transitions.map(row=>({path:row.path,sha256:row.after.sha256,bytes:row.after.bytes}))]:[])]};
  if (main) expectedDescriptor.source_modules.push(...JSON.parse(member({"path": "compatibility/rc/main-lifecycle-theme-modules-v1.json", "sha256": "d6b48b66cf255b6b6290286b322d2a6c2bc411c15b1cd753a7d976c024576998", "bytes": 1476})));
  assert.deepEqual(source_context.descriptor, expectedDescriptor);
  const oracle = JSON.parse(read(packet.oracle.path)), catalog = JSON.parse(read(packet.catalog.path)), provenance = JSON.parse(read(packet.provenance.path)), lock = JSON.parse(read(packet.reference_lock.path));
  assert.equal(branch.compiler, provenance.sass_info); assert.deepEqual(branch.cases.map(r => r.case_id), SPINNER_SNACK_BRIDGE_CASES);
  const successors = plain(source_context.source_set_successors), currentSets = plain(source_context.source_sets), transitions = new Map(source_context.transitions.map(r => [r.path, r.current]));
  assert.equal(successors.length, Object.keys(branch.source_sets).length);
  assert.equal(new Set(successors.map(r => r.historical_sha256)).size, successors.length);
  assert.equal(new Set(successors.map(r => r.current_sha256)).size, successors.length);
  assert.equal(Object.keys(currentSets).length, successors.length);
  const setKeys = new Map();
  for (const [historicalHash, rows] of Object.entries(branch.source_sets)) {
    assert.equal(hash(JSON.stringify(rows)), historicalHash);
    const expected = rows.map(r => {const current = r.root === 0 && transitions.get('projects/ngx-material-legacy/' + r.path); return current ? {...r, sha256: current.sha256, bytes: current.bytes} : {...r};});
    const currentHash = hash(JSON.stringify(expected)); assert.deepEqual(successors.find(r => r.historical_sha256 === historicalHash), {historical_sha256: historicalHash, current_sha256: currentHash});
    assert.deepEqual(currentSets[currentHash], expected); sourcesOk(expected); setKeys.set(historicalHash, currentHash);
    for (const r of expected) member({path: ['projects/ngx-material-legacy/', 'node_modules/@angular/material/', 'node_modules/@angular/cdk/'][r.root] + r.path, sha256: r.sha256, bytes: r.bytes});
  }
  for (const r of branch.cases) {
    const isDefault = r.case_id.startsWith('mixin-css/'), setup = isDefault ? oracle.standard_theme : catalog.setup;
    assert.equal(hash(setup), r.setup_sha256); assert.equal(hash("@use '__entry__' as m;\n" + setup + '\n' + r.call + '\n'), r.program_sha256);
    if (isDefault) assert.equal(oracle.members.mixins[r.mixin].invocation.css_sha256, r.original_sha256);
    else {const p = catalog.cases.find(p => p.case_id === r.case_id); assert.ok(p); assert.deepEqual({mixin: p.mixin, variant: p.variant, call: p.call}, {mixin: r.mixin, variant: r.variant, call: r.call});}
    assert.ok(setKeys.has(r.source_set_sha256));
  }
  let active=false,nested=false;
  const assertCurrent = () => {
    if(active){nested=true;assert.fail('reentrant spinner/snack source guard');}
    active=true;nested=false;
    try {source_context.assertCurrent();for (const r of [...bound.values()]) member(r);assert.equal(nested,false,'nested spinner/snack source attempt');assertPhysical();}
    finally {active=false;}
  };
  const descriptor = plain({contract: SPINNER_SNACK_BRIDGE_CONTRACT, source_line: line, ...expectedDescriptor, compiler_inputs: packet.compiler_inputs});
  const context = Object.freeze({root, line, assertCurrent, get bound() {return structuredClone([...bound.values()]);}, get descriptor() {return structuredClone(descriptor);}, get source_sets() {return structuredClone(currentSets);}, get source_set_successors() {return structuredClone(successors);}, source_scope_only: true, gate_or_artifact_admission_granted: false});
  states.set(context, {source_context, packet, line, branch, setKeys, currentSets, descriptor, oracle, catalog, provenance, lock, assertCurrent, assertPhysical});
  assertCurrent(); sameArgs(captured); assertPhysical(); return context;
}

export function currentSpinnerSnackAssertionOk(args = {}) {
  try {
    const captured = capture(args, ['context', 'body', 'active', 'invocation']), state = states.get(captured.values.context); assert.ok(state);
    const live = () => plain({body: captured.values.body, active: captured.values.active, invocation: captured.values.invocation});
    const snapshot = live(), b = snapshot.body, a = snapshot.active, invocation = snapshot.invocation;
    const row = state.branch.cases.find(r => r.case_id === b.case_id); assert.ok(row);
    const envelope = {kind: 'assertion', check_id: 'sass-seal', group: 'sass-api-and-values', result: 'pass', exit_code: 0, line: state.line, run_id: a.manifest.run_id, invocation_id: invocation, binding: a.binding, mutation_rejected: true, error: null};
    for (const [key, value] of Object.entries(envelope)) assert.deepEqual(b[key], value);
    assert.equal(a.binding.source_line, state.line); assert.equal(a.binding.run_id, a.manifest.run_id); assert.equal(a.manifest.source.line, state.line);
    for (const [key, name] of [['source_commit', 'commit'], ['source_tree', 'git_tree_sha'], ['source_content_sha256', 'content_sha256']]) {assert.equal(a.binding[key], a.manifest.source[name]); assert.match(a.binding[key], key === 'source_content_sha256' ? /^[0-9a-f]{64}$/ : /^[0-9a-f]{40}$/);}
    assert.equal(typeof a.manifest.run_id, 'string'); assert.ok(a.manifest.run_id); assert.equal(typeof invocation, 'string'); assert.ok(invocation);
    assert.equal(a.binding.artifacts_sha256, hash(canonical(a.manifest.artifacts)));
    const library = a.manifest.artifacts.filter(r => r.id === 'library'); assert.equal(library.length, 1); assert.match(library[0].sha256, /^[0-9a-f]{64}$/); assert.equal(b.tarball_sha256, library[0].sha256);
    assert.equal(b.comparison, SPINNER_SNACK_BRIDGE_CONTRACT); for (const key of ['call', 'mixin', 'variant']) assert.equal(b[key], row[key]);
    const isDefault = b.case_id.startsWith('mixin-css/'), packet = state.packet;
    assert.deepEqual(b.identity, {material_version: '16.2.14', material_manifest_sha256: state.provenance.isolated_environment.material_manifest_sha256, lock_sha256: packet.reference_lock.sha256, material_integrity: state.lock.packages['node_modules/@angular/material'].integrity, catalog: packet[isDefault ? 'oracle' : 'catalog'].path, catalog_sha256: packet[isDefault ? 'oracle' : 'catalog'].sha256, expected_source: 'untouched-installed-material16', candidate_source: 'packed-facade', sass_version: state.branch.compiler});
    assert.deepEqual(b.current_spinner_snack_bridge, state.descriptor);
    assert.equal(b.expected.program_sha256, row.program_sha256); assert.equal(b.actual.program_sha256, row.program_sha256);
    sourcesOk(b.expected.sources); assert.ok(b.expected.sources.every(r => r.root === 0)); assert.ok(b.expected.sources.some(r => isDeepStrictEqual(r, {root: 0, ...state.catalog.original_entry_identity})));
    sourcesOk(b.actual.sources); assert.deepEqual([...b.actual.sources].sort(order), state.currentSets[state.setKeys.get(row.source_set_sha256)]);
    if (Object.hasOwn(b.actual, 'line')) assert.equal(b.actual.line, state.line); if (Object.hasOwn(b.actual, 'sass_version')) assert.equal(b.actual.sass_version, state.branch.compiler);
    assert.ok(spinnerSnackBridgeResultsMatch({caseId: b.case_id, line: state.line, original: b.expected, actual: b.actual}));
    for (const key of ['current_companion', 'current_peer_alias', 'current_infrastructure']) assert.equal(Object.hasOwn(b, key), false);
    const wrong = b.actual.css + '\n.wrong-nonempty-mixin { color: red; }\n'; assert.deepEqual(b.mutation, {css: wrong, css_sha256: hash(wrong), css_bytes: Buffer.byteLength(wrong)});
    state.assertCurrent(); sameArgs(captured); assert.deepEqual(live(), snapshot, 'live assertion changed during source guards'); state.assertPhysical(); return true;
  } catch {return false;}
}
