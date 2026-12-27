/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Current physical source identity. This module grants no CSS or artifact acceptance. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {lstatSync, readFileSync, realpathSync} from 'node:fs';
import {isAbsolute, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {types} from 'node:util';
import {composeCanonicalSourceGuards} from './canonical-source-guard-plan.mjs';
import {selectDialogFiniteSuccessor} from './select-dialog-finite-source-successor.mjs';
import {selectDialogFiniteSuccessor as selectDialogV6,selectDialogFiniteLoadedImage as selectV6Image} from './select-dialog-finite-source-v6.mjs';
import {dialogFocusFiniteSourceSuccessor} from './dialog-focus-finite-source-successor.mjs';
import {selectDialogFiniteSuccessor as selectDialogV8,selectDialogFiniteLoadedImage as selectV8Image} from './select-dialog-finite-source-v8.mjs';
import {dialogFocusFiniteSourceSuccessor as dialogFocusV7,dialogFocusFiniteLoadedImage as focusV7Image} from './dialog-focus-finite-source-v7.mjs';
import {mainSassGraphSuccessor} from './main-sass-graph-successor-v2.mjs';

const SELF = 'scripts/current-sass-source.mjs';
const MAIN_GRAPH_PACKET = Object.freeze({path: 'compatibility/rc/parent-main-sass-domain-source-successor-v1.json',
  sha256: '7b58ac738ab37f636daf1b7a1212a59dcb81f658263b993e6c9a0eed13308a9f', bytes: 17886});
const TOOLTIP_RESOURCE_PACKET = Object.freeze({path: 'compatibility/rc/current-main-tooltip-resource-source-v1.json',
  sha256: '05abc16cda2e5a3fea79f4b054f34586de88b57febc9569185fe9ce00102747e', bytes: 1246});
const FOCUS_STYLE_PACKET=Object.freeze({path:'compatibility/rc/current-main-strong-focus-source-v1.json',sha256:'e4f6c47d595edc21f102a756e3a827d077c0f717f1968b8672c691d4fb336ccb',bytes:1030});
const SIXTH_HELPER = Object.freeze({path: 'scripts/stepper-sixth-source.mjs',
  sha256: 'e14efe828ea074fb1aa61bab093add26e836f238d2f869e49206baf890175657'});
const MAIN_SIXTH_HELPER = Object.freeze({path:'scripts/stepper-current-peer-source-v7.mjs',sha256:'2041295254776d7741d0254a53baa2186c790fba837949e5d2282027cf3f648d'});
const THEME_SET_AFTER = 'c66222e32b44083341f3dc77aa2678abce3e55ce799b8b3d9970c2c18c20314b';
const FOCUS_HELPER = Object.freeze({path: 'scripts/dialog-focus-finite-source-successor.mjs',
  sha256: 'd45ce542f0d8a546d77e1a43fc0385f01ff51f908987871803a3a9fd8cc384d7'});
const compileVerifiedHelper = Function;
// Load this exact builtins-only helper image synchronously, without an ESM cache entry.
// Synchronous loading preserves the existing CommonJS callers of this source authority.
function stepperFactory(root,line) {
  const helper=line==='main'?MAIN_SIXTH_HELPER:SIXTH_HELPER;
  const raw = physical(root, helper.path);
  assert.equal(hash(raw), helper.sha256, 'changed sixth source executable');
  let text = raw.toString();
  const imports = [
    "import assert from 'node:assert/strict';",
    "import {execFileSync} from 'node:child_process';",
    "import {createHash} from 'node:crypto';",
    "import {lstatSync, readFileSync} from 'node:fs';",
    "import {isAbsolute, join, resolve} from 'node:path';",
    "import {fileURLToPath} from 'node:url';",
    "import {types} from 'node:util';",
  ];
  for (const statement of imports) {
    assert.equal(text.split(statement).length, 2);
    text = text.replace(statement, '');
  }
  for (const [before, after] of [
    ['fileURLToPath(import.meta.url)', 'selfFile'],
    [line==='main'?'export const stepperCurrentPeerLoadedImage':'export const stepperSixthLoadedImage', 'const stepperSixthLoadedImage'],
    [line==='main'?'export function createStepperCurrentPeerSourceV4':'export function createStepperSixthSource', 'function createStepperSixthSource'],
  ]) {assert.equal(text.split(before).length, 2); text = text.replace(before, after);}
  assert.doesNotMatch(text, /\bimport\s|\bexport\s|import\.meta/);
  const factory = compileVerifiedHelper('deps', 'selfFile',
    'const {assert, execFileSync, createHash, lstatSync, readFileSync, isAbsolute, join, resolve, fileURLToPath, types} = deps;\n' +
    text + '\nreturn createStepperSixthSource;')(
      {assert, execFileSync, createHash, lstatSync, readFileSync, isAbsolute, join, resolve, fileURLToPath, types},
      join(root, helper.path));
  assert.ok(equalBytes(raw, physical(root, helper.path)), 'sixth helper changed during load');
  return factory;
}
const INPUTS = 'compatibility/rc/current-sass-source-inputs-v2.json';
const INPUTS_SHA = '46e1c8e8657880c1168010c8ec1b5967cbb4aa4c289a4d9b9ae29e3b2182b0a9';
const ADDITIONAL = [
  'projects/ngx-material-legacy/styles/checkbox/_checkbox-theme.scss',
  'projects/ngx-material-legacy/styles/button/_button-theme.scss',
  'projects/ngx-material-legacy/styles/card/_card-theme.scss',
];
const CARD = ADDITIONAL[2];
const image = readFileSync(fileURLToPath(import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const blobHash = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
const bufferEquals = Buffer.prototype.equals;
const equalBytes = (actual, supplied) => Buffer.isBuffer(supplied) && Reflect.apply(bufferEquals, actual, [supplied]);
const reference = (path, bytes) => ({path, sha256: hash(bytes), bytes: bytes.length});
export const currentSassSourceLoadedImage = Object.freeze(reference(SELF,image));
const planner = composeCanonicalSourceGuards;
const plannerFunctionImage = 'fecc474c121931506ce1f0f97e176886957f1504da46e74a085a068910ff9947';
const plannerReference = Object.freeze({path: 'scripts/canonical-source-guard-plan.mjs',
  sha256: '3a3663ce06af2107f55c410fff458100a808593fa9a968e18a94d8490c7fc664', bytes: 5014});
const functionToString = Function.prototype.toString;

function safe(path) {
  assert.equal(typeof path, 'string');
  assert.ok(path && !isAbsolute(path) && !path.includes('\\') && !path.includes('\0'));
  assert.ok(path.split('/').every(part => part && part !== '.' && part !== '..'));
  return path;
}

function physical(root, path) {
  safe(path);
  const regular = (base, parts) => {
    let cursor = base;
    for (const part of parts) {
      cursor = join(cursor, part);
      assert.equal(lstatSync(cursor).isSymbolicLink(), false, 'linked source descendant ' + path);
    }
    assert.ok(lstatSync(cursor).isFile());
    return readFileSync(cursor);
  };
  const peer = /^node_modules\/(@angular\/(?:core|material|cdk)|sass)\/(.+)$/.exec(path);
  if (!peer) return regular(root, path.split('/'));
  const container = join(root, 'node_modules');
  assert.ok(lstatSync(container).isDirectory() && !lstatSync(container).isSymbolicLink());
  if (peer[1].startsWith('@angular/')) {
    const scope = join(container, '@angular');
    assert.ok(lstatSync(scope).isDirectory() && !lstatSync(scope).isSymbolicLink());
  }
  const base = realpathSync(join(container, peer[1]));
  assert.ok(lstatSync(base).isDirectory());
  if (peer[1] === 'sass') assert.ok(['package.json', 'sass.node.js', 'sass.dart.js'].includes(peer[2]));
  assert.equal(JSON.parse(regular(base, ['package.json'])).name, peer[1]);
  return regular(base, peer[2].split('/'));
}

function metadata(value) {
  assert.ok(value && typeof value === 'object' && !types.isProxy(value));
  assert.equal(Object.getPrototypeOf(value), Object.prototype);
  const descriptors = Object.getOwnPropertyDescriptors(value);
  const out = {};
  for (const key of ['path', 'sha256', 'bytes']) {
    const descriptor = descriptors[key];
    if (key === 'bytes' && !descriptor) continue;
    assert.ok(descriptor && Object.hasOwn(descriptor, 'value'), 'source reference accessor');
    out[key] = descriptor.value;
  }
  return out;
}

/** Read authenticated Git blobs as comparison data, never as current source. */
function historicalBlobs(root, source, profile) {
  assert.match(source.before_commit, /^[0-9a-f]{40}$/);
  assert.match(profile.source_parent, /^[0-9a-f]{40}$/);
  assert.deepEqual(profile.source_implementations.map(row => row.path), ['scripts/current-sass-source.mjs', 'scripts/current_sass_source.py']);
  const refs = [...source.modules.map(row => ({path: row.path, ...row.before})), ...source.unchanged_owned_sass_before_inputs,
    ...profile.source_implementations.map(row => ({...row, source_parent: profile.source_parent}))];
  assert.equal(new Set(refs.map(row => row.path)).size, refs.length);
  const env = {PATH: process.env.PATH, LANG: 'C', LC_ALL: 'C', GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_SYSTEM: '/dev/null', GIT_TERMINAL_PROMPT: '0', GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1'};
  const raw = execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
    'cat-file', '--batch'], {cwd: root, env, input: refs.map(row => (row.source_parent ?? source.before_commit) + ':' + safe(row.path)).join('\n') + '\n', maxBuffer: 16 * 1024 * 1024});
  const out = new Map();
  let cursor = 0;
  for (const row of refs) {
    const end = raw.indexOf(10, cursor);
    assert.ok(end > cursor);
    const [blob, kind, sizeText] = raw.subarray(cursor, end).toString().split(' ');
    const size = Number(sizeText), bytes = raw.subarray(end + 1, end + 1 + size);
    assert.equal(kind, 'blob');
    assert.ok(Number.isSafeInteger(size) && size >= 0);
    assert.equal(bytes.length, size);
    assert.equal(raw[end + 1 + size], 10);
    assert.equal(blob, row.blob);
    assert.equal(blobHash(bytes), blob);
    assert.equal(hash(bytes), row.sha256);
    assert.equal(size, row.bytes);
    out.set(row.path, Buffer.from(bytes));
    cursor = end + 2 + size;
  }
  assert.equal(cursor, raw.length);
  return out;
}

/** The current Select V8 helper is exactly one recorded commit after its retained predecessor. */
function assertSelectV8History(root,current){
 const prior={path:'scripts/select-dialog-finite-source-v8.mjs',sha256:'eaf2b742506853c96dd2b54377b100a000b2bf0b4dd023d33d38a619e9b8f396',bytes:24205};
 const commit='e85cda5dc049d1ffc20ed1d7d18ae40729e68d77',parent='2ad38ba1a89a869649eec6c6b993dc896f1fde25';
 const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
 const git=(...args)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,maxBuffer:2*1024*1024});
 assert.equal(git('rev-list','--parents','-n','1',commit).toString().trim(),commit+' '+parent);
 git('merge-base','--is-ancestor',commit,'HEAD');
 assert.equal(git('log','--format=%H',parent+'..HEAD','--',prior.path).toString().trim(),commit,'unrecorded select source successor');
 for(const [revision,expected] of [[parent,prior],[commit,current]]){const raw=git('show',revision+':'+expected.path);assert.deepEqual({path:expected.path,sha256:hash(raw),bytes:raw.length},expected);}
}

export function createCurrentSassSource({root = process.cwd(), read: providedRead} = {}) {
  root = resolve(root);
  assert.ok(lstatSync(root).isDirectory() && !lstatSync(root).isSymbolicLink());
  assert.ok(providedRead === undefined || typeof providedRead === 'function');
  const bound = new Map();
  const assertPlanner = () => {
    assert.equal(composeCanonicalSourceGuards, planner);
    assert.equal(hash(Reflect.apply(functionToString, planner, [])), plannerFunctionImage);
    assert.deepEqual(reference(plannerReference.path, physical(root, plannerReference.path)), plannerReference,
      'changed current Sass guard planner');
  };
  // Authenticate executable policy before the first supplied callback.
  assertPlanner();
  let graphSuccessor=null,graphResourceTransitions=[];
  const assertPhysical = () => {
    for (const row of bound.values()) assert.deepEqual(reference(row.path, physical(root, row.path)), row, 'changed final physical source ' + row.path);
    product.assertPhysical();
    focus.assertPhysical();
    sixth.assertPhysical();
    graphSuccessor?.assertPhysical();
  };
  const read = path => {
    const actual = physical(root, path);
    const row = reference(path, actual);
    if (bound.has(path)) assert.deepEqual(row, bound.get(path));
    else bound.set(path, row);
    if (providedRead !== undefined) assert.ok(equalBytes(actual, providedRead(path)), 'nonphysical current source ' + path);
    assert.ok(equalBytes(physical(root, path), actual), 'source changed during read ' + path);
    return actual;
  };
  const initialVersion = JSON.parse(physical(root, 'projects/ngx-material-legacy/package.json')).version;
  const initialLine = initialVersion.startsWith('21.') ? '21.x' : initialVersion.startsWith('22.') ? 'main' : null;
  const productRead=providedRead ?? (path => physical(root,path));
  let product;
  if(initialLine==='main'){
    assert.deepEqual(selectV8Image,{path:'scripts/select-dialog-finite-source-v8.mjs',sha256:'e597e8f6b939a3c8ee0c8230561c42cbde84d5497471726f8b75075e096ff1f9',bytes:25935});
    assert.deepEqual(reference(selectV8Image.path,physical(root,selectV8Image.path)),selectV8Image);
    assertSelectV8History(root,selectV8Image);
    product=selectDialogV8({root,read:productRead,line:initialLine});
  }else product=selectDialogFiniteSuccessor({root,read:productRead,line:initialLine});
  assert.equal(hash(physical(root, FOCUS_HELPER.path)), FOCUS_HELPER.sha256);
  if(initialLine==='main')assert.deepEqual(focusV7Image,{path:'scripts/dialog-focus-finite-source-v7.mjs',sha256:'05f934b5309c86d25f363c7c76992df5eacc09262587910bbb108b68c2ace253',bytes:15202});
  const focus = (initialLine==='main'?dialogFocusV7:dialogFocusFiniteSourceSuccessor)({root, read: providedRead ?? (path => physical(root,path)), line: initialLine});
  const sixth = stepperFactory(root,initialLine)({root, read: providedRead});
  for (const owner of [product, focus, sixth]) for (const ref of owner.bound) {
    if (bound.has(ref.path)) assert.deepEqual(bound.get(ref.path), ref);
    else bound.set(ref.path, {...ref});
  }
  if(initialLine==='main'){assert.equal(hash(physical(root,'scripts/main-sass-graph-successor-v2.mjs')),'d93fb989f4cc0b1cdfee86e1c80f16300b28a356652f883118bff91106c14263');read('scripts/main-sass-graph-successor-v2.mjs');graphSuccessor=mainSassGraphSuccessor({root,read:providedRead});for(const r of graphSuccessor.bound){if(bound.has(r.path))assert.deepEqual(bound.get(r.path),r);else bound.set(r.path,r);}}
  if (initialLine === 'main') {
    const graphRaw = read(MAIN_GRAPH_PACKET.path);
    assert.deepEqual(reference(MAIN_GRAPH_PACKET.path, graphRaw), MAIN_GRAPH_PACKET);
    const graph = JSON.parse(graphRaw);
    const resources = graph.transitions.filter(row => /\.(?:html|scss)$/.test(row.path));
    assert.deepEqual(resources.map(row => row.path), ['projects/ngx-material-legacy/legacy-form-field/form-field.html',
      'projects/ngx-material-legacy/legacy-form-field/form-field.scss', 'projects/ngx-material-legacy/legacy-menu/menu.scss']);
    graphResourceTransitions = resources.map(row => ({path: row.path,
      before: metadata(row.before), current: graphSuccessor.qualify(metadata(row.after))}));
  }
  // The Stepper helper authenticated these eight themes and the Menu template against Git and physical bytes.
  const themes = sixth.continuation?.theme_transitions ?? [], themeResources = sixth.continuation?.resource_transitions ?? [];
  assert.deepEqual([themes.length, themeResources.length], initialLine === 'main' ? [8, 1] : [0, 0]);
  let focusStyle=null,gitStyleBefore=null,tooltipResource=null,gitTooltipBefore=null,formField=[],protectedTransitions=[];
  if(initialLine==='main'){const path='compatibility/rc/current-main-form-field-source-successor-v1.json',raw=read(path);assert.equal(hash(raw),'5fc17325433fbc76a15993fa33fa14958d04362eb1e7093bde3466b709996e1c');assert.equal(raw.length,3868);formField=JSON.parse(raw).transitions.map(row=>({path:row.path,before:metadata(row.before),current:metadata(row.after)}));assert.equal(formField.length,2);}
  if(initialLine==='main'){
    const path='compatibility/rc/current-main-sass-protected-product-v1.json',raw=read(path);assert.equal(hash(raw),'870d7bec6c0c786275edb4a0dbb16a53cad2466b62a462066693b09a5338686a');assert.equal(raw.length,9253);const packet=JSON.parse(raw);
    assert.equal(packet.schema_version,1);assert.equal(packet.role,'finite-main-sass-protected-product-source-successor');assert.equal(packet.source_scope_only,true);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.css_or_artifact_admission_granted,false);
    assert.deepEqual(packet.transitions.map(r=>r.path),['projects/ngx-material-legacy/legacy-progress-spinner/progress-spinner.ts','projects/ngx-material-legacy/legacy-snack-bar/internal/snack-bar-base.ts','projects/ngx-material-legacy/legacy-snack-bar/snack-bar-container.ts','projects/ngx-material-legacy/legacy-snack-bar/snack-bar.spec.ts']);
    const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};const git=(...args)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env});
    for(const t of packet.transitions){assert.ok([['c72d0ed6b9bbb918eb08b4c4efb37bcf89894707','ceb5ab6ff0b910436768384a622299f4b01d2da3'],['ed2cb5f984f67d60febcefa3a032899038e000a1','d7d9eb02c1eabae1b14ad1e7ce331c58ee333286']].some(pair=>pair[0]===t.parent&&pair[1]===t.commit));assert.equal(git('rev-list','--parents','-n','1',t.commit).toString().trim(),t.commit+' '+t.parent);git('merge-base','--is-ancestor',t.commit,'HEAD');const before=git('show',t.parent+':'+t.path),after=git('show',t.commit+':'+t.path);for(const [raw,ref] of [[before,t.before],[after,t.after]]){assert.deepEqual(reference(t.path,raw),metadata(ref));assert.equal(blobHash(raw),ref.git_blob);}let at=0,parts=[];for(const e of t.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&at<=e.offset&&e.offset<=before.length);const old=Buffer.from(e.before);assert.ok(equalBytes(before.subarray(e.offset,e.offset+old.length),old));parts.push(before.subarray(at,e.offset),Buffer.from(e.after));at=e.offset+old.length;}assert.ok(equalBytes(Buffer.concat([...parts,before.subarray(at)]),after));assert.ok(equalBytes(read(t.path),after));protectedTransitions.push({path:t.path,before:metadata(t.before),current:metadata(t.after)});}
  }
  const toolchainInputs = new Map();
  if (initialLine === 'main') {
    const packet = read('compatibility/rc/main-sass-toolchain-inputs-v1.json');
    assert.equal(hash(packet), '272d66b13009aa10e50d1702931149bc729b6bc43dfeef4ae4bed71dfd4d40d9');
    assert.equal(packet.length, 1667);
    const transition = JSON.parse(packet);
    assert.equal(transition.role, 'main-sass-toolchain-inputs');
    assert.equal(transition.line, 'main');
    assert.equal(transition.source_only, true);
    assert.equal(transition.css_or_artifact_admission_granted, false);
    assert.deepEqual(transition.inputs.map(row => row.before.path),
      ['.node-version', '.npm-version', 'package.json', 'toolchain-lock.json']);
    const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {cwd:root,
      env:{PATH:process.env.PATH,LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_LAZY_FETCH:'1'}});
    assert.equal(git('rev-list','--parents','-n','1',transition.commit).toString().trim(),
      transition.commit+' '+transition.parent);
    git('merge-base','--is-ancestor',transition.commit,'HEAD');
    for (const {before,after} of transition.inputs) {
      assert.equal(after.path,before.path);
      for (const [revision,expected] of [[transition.parent,before],[transition.commit,after]]) {
        assert.deepEqual(reference(expected.path,git('show',revision+':'+expected.path)),expected);
      }
      assert.deepEqual(reference(after.path,read(after.path)),after);
      toolchainInputs.set(before.path,{before,after});
    }
  }
  const member = row => {
    const protectedRow=protectedTransitions.find(item=>item.path===row.path && item.before.sha256===row.sha256);if(protectedRow)assert.equal(row.bytes,protectedRow.before.bytes);
    const ff = formField.find(item => item.path===row.path && item.before.sha256===row.sha256);
    if(ff)assert.equal(row.bytes,ff.before.bytes);
    const theme = [...themes, ...themeResources].find(item => item.path===row.path && item.before.sha256===row.sha256);
    if(theme)assert.equal(row.bytes,theme.before.bytes);
    const projected = [focusStyle, tooltipResource].find(style => style &&
      row.path === style.before.path && row.sha256 === style.before.sha256);
    if(projected)assert.equal(row.bytes,projected.before.bytes);
    const toolchain = toolchainInputs.get(row.path);
    if (toolchain && row.sha256 === toolchain.before.sha256) {
      assert.equal(row.bytes,toolchain.before.bytes);
      row = toolchain.after;
    }
    const expected = protectedRow ? protectedRow.current : ff ? ff.current : theme ? theme.current : projected ? projected.after : sixth.qualify(row) ?? focus.qualify(row) ?? product.qualify(row) ?? graphSuccessor?.qualify(row) ?? row;
    const bytes = read(row.path);
    assert.equal(hash(bytes), expected.sha256, 'changed current Sass source ' + row.path);
    assert.equal(bytes.length, expected.bytes);
    return bytes;
  };
  if(initialLine==='main'){
    member({path:'scripts/select_dialog_finite_source_successor_v6.py',sha256:'f93437e3315e03f8ae60944625f4ad46f60874f345d72b7f70afc3b195d85b31',bytes:18527});
    member({path:'scripts/select_dialog_finite_source_successor_v4.py',sha256:'ddaaada77d28cdcfe7482770adf8eec3f1e47413de70b08ee8d98201768d6855',bytes:13849});
    member({path:MAIN_SIXTH_HELPER.path,sha256:MAIN_SIXTH_HELPER.sha256,bytes:28397});
    member({path:'scripts/stepper_current_peer_source_v7.py',sha256:'086850f6f4733fc120c47631ec8b776dec395e040739b91c5ca2af99095ce516',bytes:29580});
    member({path:'scripts/stepper-current-peer-source-v6.mjs',sha256:'efbe775f61a089259dcefb1160991909f57bedefab816b2c43f8c9fc704c6905',bytes:19519});
    member({path:'scripts/stepper_current_peer_source_v6.py',sha256:'3947f31b4fc9c2f129ca3492bb9c8f79ac63316ea475631f9648669014057ed1',bytes:20149});
    member({path:'scripts/stepper_current_peer_source_v4.py',sha256:'e94a50ceae847413bb80538bd19dd5afcd3f2fa212cd8c1c4e296236f625b1fa',bytes:15375});
  }
  if(initialLine==='main'){
    const packetRaw=read(FOCUS_STYLE_PACKET.path);assert.deepEqual(reference(FOCUS_STYLE_PACKET.path,packetRaw),FOCUS_STYLE_PACKET);const fp=JSON.parse(packetRaw);
    assert.equal(fp.schema_version,1);assert.equal(fp.role,'finite-current-main-strong-focus-source');assert.equal(fp.source_scope_only,true);
    assert.equal(fp.parent,'d74c0d083077f227ea237aff33f42f6c75e76214');assert.equal(fp.commit,'e1848d4e3a04b31cbb616f16b77d80525f6a7a5c');
    assert.equal(fp.before.path,'projects/ngx-material-legacy/styles/core/focus-indicators/_focus-indicators.scss');assert.equal(fp.after.path,fp.before.path);
    const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
    const git=(...args)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env});
    assert.equal(git('rev-list','--parents','-n','1',fp.commit).toString().trim(),fp.commit+' '+fp.parent);
    const before=git('show',fp.parent+':'+fp.before.path),after=git('show',fp.commit+':'+fp.after.path);
    assert.deepEqual(reference(fp.before.path,before),fp.before);gitStyleBefore=before;assert.deepEqual(reference(fp.after.path,after),fp.after);assert.ok(equalBytes(read(fp.after.path),after));
    assert.deepEqual(reference(fp.review.path,read(fp.review.path)),fp.review);focusStyle=fp;
  }
  if (initialLine === 'main') {
    const resourceRaw = read(TOOLTIP_RESOURCE_PACKET.path);
    assert.deepEqual(reference(TOOLTIP_RESOURCE_PACKET.path, resourceRaw), TOOLTIP_RESOURCE_PACKET);
    const resource = JSON.parse(resourceRaw);
    assert.equal(resource.schema_version, 1);
    assert.equal(resource.role, 'finite-current-main-tooltip-resource-source');
    assert.equal(resource.line, 'main');
    for (const [key, expected] of Object.entries({source_scope_only: true, historical_programs_executed: false,
      historical_packets_rewritten: false, loaded_theme_source_sets_changed: false,
      css_or_artifact_admission_granted: false, g11_claim: 'not-passed'})) assert.equal(resource[key], expected);
    assert.equal(resource.parent, '8d7903126c07b90df0cb2bb12aba4020d38324fd');
    assert.equal(resource.commit, 'c394ef616bfae381e0676c8f84af01e0553cad1d');
    assert.equal(resource.before.path, 'projects/ngx-material-legacy/legacy-tooltip/tooltip.scss');
    assert.equal(resource.after.path, resource.before.path);
    const env = {PATH: process.env.PATH, LANG: 'C', LC_ALL: 'C', GIT_CONFIG_GLOBAL: '/dev/null',
      GIT_CONFIG_SYSTEM: '/dev/null', GIT_TERMINAL_PROMPT: '0', GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1'};
    const git = (...args) => execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0',
      '-c', 'maintenance.auto=0', ...args], {cwd: root, env});
    assert.equal(git('rev-list', '--parents', '-n', '1', resource.commit).toString().trim(),
      resource.commit + ' ' + resource.parent);
    git('merge-base', '--is-ancestor', resource.commit, 'HEAD');
    gitTooltipBefore = git('show', resource.parent + ':' + resource.before.path);
    const after = git('show', resource.commit + ':' + resource.after.path);
    assert.deepEqual(reference(resource.before.path, gitTooltipBefore), resource.before);
    assert.deepEqual(reference(resource.after.path, after), resource.after);
    assert.ok(equalBytes(read(resource.after.path), after));
    for (const review of resource.reviews) assert.deepEqual(reference(review.path, read(review.path)), review);
    tooltipResource = resource;
  }
  member(plannerReference);
  assert.ok(equalBytes(read(SELF), image));
  const raw = read(INPUTS);
  assert.equal(hash(raw), INPUTS_SHA);
  const packet = JSON.parse(raw);
  assert.equal(packet.schema_version, 2);
  assert.deepEqual(packet.additional_modules.map(row => row.path), ADDITIONAL);
  assert.equal(packet.css_admission_granted, false);
  const priorProfile = packet.prior_four_module_profile;
  const priorPacket = JSON.parse(member(priorProfile.packet));
  assert.equal(priorPacket.schema_version, 1);
  assert.deepEqual(priorPacket.product_paths, packet.product_paths.slice(0, 4));
  assert.deepEqual(priorPacket.additional_modules, packet.additional_modules.slice(0, 2));
  assert.deepEqual(packet.historical_non_target_reclassified_as_target, [CARD]);
  const base = JSON.parse(member(packet.historical_source_packet));
  member(packet.historical_source_subject); // Authenticated data; the old constructor never runs.
  const css = JSON.parse(member(packet.historical_css_packet));
  for (const name of ['oracle', 'catalog', 'provenance', 'reference_lock']) member(css[name]);
  for (const row of css.compiler_inputs) member(row);
  member(packet.proposal);
  const protectedPacket = JSON.parse(member(packet.protected_input_packet));
  const census = JSON.parse(member(packet.style_template_census));
  const version = JSON.parse(read('projects/ngx-material-legacy/package.json')).version;
  const line = version.startsWith('21.') ? '21.x' : version.startsWith('22.') ? 'main' : null;
  assert.ok(line);
  const source = base.branches[line], branch = packet.branches[line];
  member(css.branches[line].observation);
  assert.equal(process.versions.node, '24.22.3');
  assert.deepEqual(branch.minimum_versions, source.minimum_versions);
  assert.equal(source.inputs.length, branch.historical_loaded_input_count);
  assert.equal(source.unchanged_owned_sass_before_inputs.length, branch.unchanged_owned_before_count);
  assert.deepEqual(branch.new_loaded_edges, []);
  assert.deepEqual(packet.product_paths, [...source.modules.map(row => row.path), ...ADDITIONAL]);
  assert.equal(branch.current_unchanged_owned_before_count, source.unchanged_owned_sass_before_inputs.length - ADDITIONAL.length);
  const historical = historicalBlobs(root, source, priorProfile.branches[line]);
  if (tooltipResource) {
    assert.equal(historical.has(tooltipResource.before.path), false);
    historical.set(tooltipResource.before.path, Buffer.from(gitTooltipBefore));
  }
  for (const row of graphResourceTransitions) {
    assert.equal(historical.has(row.path), false);
    const env = {PATH: process.env.PATH, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
      GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0'};
    const before = execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
      'show', '8baa761eca624c9d71293c3d31750a2b3fdeebf0:' + row.path], {cwd: root, env});
    assert.deepEqual(reference(row.path, before), row.before);
    historical.set(row.path, Buffer.from(before));
  }
  for (const row of themeResources) {
    assert.equal(historical.has(row.path), false);
    const env = {PATH: process.env.PATH, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
      GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0'};
    const before = execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
      'show', source.before_commit + ':' + row.path], {cwd: root, env});
    assert.deepEqual(reference(row.path, before), row.before);
    historical.set(row.path, Buffer.from(before));
  }
  const changes = new Map(packet.additional_modules.map(row => [row.path, row]));
  for (const row of changes.values()) {
    const before = historical.get(row.path);
    assert.ok(before);
    assert.deepEqual(reference(row.path, before), row.before);
    const lines = before.toString().split(/(?<=\n)/);
    let cursor = 0, expected = '';
    for (const insertion of row.insertions) {
      assert.ok(Number.isSafeInteger(insertion.before_line) && insertion.before_line >= cursor && insertion.before_line <= lines.length);
      assert.equal(typeof insertion.text, 'string');
      assert.ok(insertion.text);
      expected += lines.slice(cursor, insertion.before_line).join('') + insertion.text;
      cursor = insertion.before_line;
    }
    expected += lines.slice(cursor).join('');
    assert.deepEqual(reference(row.path, Buffer.from(expected)), row.current);
    assert.ok(equalBytes(member(row.afterimage), Buffer.from(expected)));
  }
  assert.ok(!changes.has(sixth.transition.path));
  changes.set(sixth.transition.path, structuredClone(sixth.transition));
  if(focusStyle){assert.ok(equalBytes(historical.get(focusStyle.before.path),gitStyleBefore));changes.set(focusStyle.before.path,{path:focusStyle.before.path,before:focusStyle.before,current:focusStyle.after});}
  for (const row of source.inputs) if(!graphSuccessor?.removed.includes(row.path)) member(changes.get(row.path)?.current ?? row);
  member(source.semantic_receipt);
  for (const row of source.unchanged_owned_sass_before_inputs) {
    const actual = member(changes.get(row.path)?.current ?? row);
    const successor = [...formField, ...themes].find(item => item.path === row.path);
    if (!changes.has(row.path) && !successor) assert.ok(equalBytes(actual, historical.get(row.path)));
    if (successor) assert.deepEqual(reference(row.path, historical.get(row.path)), successor.before);
  }
  for (const row of protectedPacket.branches[line].protected_inputs) if(!graphSuccessor?.removed.includes(row.path)) member(row);
  const graph = census.lines.find(row => row.line === line);
  assert.ok(graph);
  assert.equal(graph.non_target_owned_style_template_graph.length, graph.non_target_graph_count);
  assert.equal(graph.non_target_graph_count, branch.historical_non_target_graph_count);
  assert.equal(branch.current_non_target_graph_count, graph.non_target_graph_count - 1);
  assert.deepEqual(graph.non_target_owned_style_template_graph.filter(row => row.path === CARD), [changes.get(CARD).before]);
  for (const row of graph.non_target_owned_style_template_graph) member(row.path === CARD ? changes.get(CARD).current : row);
  const transitions = [...source.modules.map(row => ({path: row.path, before: row.before, current: row.current})),
    ...packet.additional_modules.map(row => ({path: row.path, before: row.before, current: row.current})), sixth.transition,...(focusStyle?[{path:focusStyle.before.path,before:focusStyle.before,current:focusStyle.after}]:[]),...formField, ...themes];
  // Component resources are outside the finite theme module/source-set contract.
  const resourceTransitions = [...(tooltipResource ? [{path: tooltipResource.before.path,
    before: tooltipResource.before, current: tooltipResource.after}] : []), ...graphResourceTransitions, ...themeResources];
  const allTransitions = [...transitions, ...resourceTransitions];
  for (const row of transitions) member(row.current);
  const sourceSets = {}, sourceSetSuccessors = [];
  for (const [historicalHash, rows] of Object.entries(css.branches[line].source_sets)) {
    assert.equal(hash(JSON.stringify(rows)), historicalHash);
    for (const resource of resourceTransitions) assert.equal(rows.some(row => row.root === 0 &&
      'projects/ngx-material-legacy/' + row.path === resource.path), false, 'resource entered loaded theme source set');
    const current = rows.map(row => {
    const path='projects/ngx-material-legacy/' + row.path;
    const changed = row.root === 0 && path!==focusStyle?.before.path && changes.get(path);
    return changed ? {...row, sha256: changed.current.sha256, bytes: changed.current.bytes} : {...row};
    });
    const currentHash = hash(JSON.stringify(current));
    assert.equal(historicalHash, sixth.source_set.historical_sha256);
    assert.equal(currentHash, sixth.source_set.current_sha256 ?? sixth.source_set.v3_current_sha256);
    assert.deepEqual(current, sixth.source_set.rows);
    let finalRows=current,finalHash=currentHash;
    if(focusStyle){assert.equal(currentHash,focusStyle.source_set_before);let seen=0;finalRows=current.map(row=>{if(row.root===0&&'projects/ngx-material-legacy/'+row.path===focusStyle.before.path){seen++;assert.equal(row.sha256,focusStyle.before.sha256);assert.equal(row.bytes,focusStyle.before.bytes);return {...row,sha256:focusStyle.after.sha256,bytes:focusStyle.after.bytes};}return row;});assert.equal(seen,1);finalHash=hash(JSON.stringify(finalRows));assert.equal(finalHash,focusStyle.source_set_after);}
    if(formField.length){assert.equal(finalHash,'107fbea0ce4c8529c98cd243232ba833787e18cfc99b22300083d5a9f6b62eb0');for(const t of formField){let seen=0;finalRows=finalRows.map(row=>{if(row.root===0&&'projects/ngx-material-legacy/'+row.path===t.path){seen++;assert.equal(row.sha256,t.before.sha256);assert.equal(row.bytes,t.before.bytes);return {...row,sha256:t.current.sha256,bytes:t.current.bytes};}return row;});assert.equal(seen,1);}finalHash=hash(JSON.stringify(finalRows));assert.equal(finalHash,'9e9644112b2451b42b1f91d84fc00c963714e433d5b0c03fe3c1a9f2c6c2b56f');}
    if (themes.length) {
      assert.equal(finalHash, sixth.continuation.source_set_before);
      for (const theme of themes) {
        let seen = 0;
        finalRows = finalRows.map(row => {
          if (row.root !== 0 || 'projects/ngx-material-legacy/' + row.path !== theme.path) return row;
          seen++;
          assert.equal(row.sha256, theme.before.sha256); assert.equal(row.bytes, theme.before.bytes);
          return {...row, sha256: theme.current.sha256, bytes: theme.current.bytes};
        });
        assert.equal(seen, 1);
      }
      finalHash = hash(JSON.stringify(finalRows));
      assert.equal(finalHash, THEME_SET_AFTER); assert.equal(finalHash, sixth.continuation.source_set_after);
    }
    sourceSets[finalHash] = finalRows;
    sourceSetSuccessors.push({historical_sha256: historicalHash, current_sha256: finalHash});
  }
  let active = false;
  const idle = () => assert.equal(active, false, 'reentrant current Sass source');
  const phase = operation => () => {
    idle(); active = true;
    try { assertPlanner(); operation(); assertPlanner(); }
    finally { active = false; }
  };
  const guardNode = Object.freeze({dependencies: Object.freeze([]),
    preflight: phase(assertPhysical),
    consume: phase(() => {for (const row of bound.values()) member(row);}),
    final: phase(assertPhysical)});
  const composed = planner(Object.freeze([guardNode]));
  const assertCurrent = () => {idle(); composed();};
  const guardPlan = Object.freeze({assertCurrent, node: guardNode});
  const qualify = incoming => {
    idle();
    const original = metadata(incoming), row = allTransitions.find(row => row.path === original.path);
    if (!row) return null;
    const sixthMatch = row.path===sixth.transition.path ? sixth.qualify(original) : null;
    const graphMatch = graphResourceTransitions.some(resource => resource.path === row.path)
      ? graphSuccessor.qualify(original) : null;
    const selected = sixthMatch ?? graphMatch ?? [row.before, row.current].find(value => value.sha256 === original.sha256);
    assert.ok(selected, 'unknown owned source hash');
    if (!sixthMatch && !graphMatch && Object.hasOwn(original, 'bytes')) assert.equal(original.bytes, selected.bytes);
    assertCurrent();
    assert.deepEqual(metadata(incoming), original, 'source reference mutated');
    const result = {path: row.path, sha256: row.current.sha256, ...(Object.hasOwn(original, 'bytes') ? {bytes: row.current.bytes} : {})};
    assertPhysical();
    return result;
  };
  const assertHistoricalSource = (path, expected) => {
    idle();
    const row = allTransitions.find(row => row.path === safe(path));
    assert.ok(row && (typeof expected === 'string' || Buffer.isBuffer(expected)));
    const copy = Buffer.from(expected);
    assert.ok(equalBytes(copy, historical.get(path)));
    assert.equal(hash(copy), row.before.sha256);
    assertCurrent();
    assert.ok(typeof expected === 'string' || equalBytes(copy, expected), 'historical comparison changed during source guards');
    assertPhysical();
    return {path, before_sha256: row.before.sha256, current_sha256: row.current.sha256, exact_historical_comparison: true, current_physical_source_guarded: true};
  };
  const result = {root, line, assertCurrent, guardNode, guardPlan, qualify, assertHistoricalSource, bound: structuredClone([...bound.values()]),
    transitions: structuredClone(transitions), resource_transitions: structuredClone(resourceTransitions),
    source_sets: structuredClone(sourceSets), source_set_successors: structuredClone(sourceSetSuccessors),
    descriptor: structuredClone({source_subject: reference(SELF, image), source_packet: reference(INPUTS, raw), source_modules: transitions.map(row => row.current)}),
    source_scope_only: true, metadata_refs_qualified: 6, current_source_reads_are_physical: true,
    historical_source_bytes_exposed: false, historical_constructor_executed: false, fresh_sass_compilation_this_call: false,
    css_or_artifact_admission_granted: false, current_native_packed_browser_floor_or_full_audit_qualified: false, g11_claim: 'not-passed'};
  assertCurrent();
  return result;
}
