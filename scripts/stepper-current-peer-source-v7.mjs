/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Finite Stepper source identity only. No CSS, artifact, or historical program admission. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {lstatSync, readFileSync} from 'node:fs';
import {isAbsolute, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {types} from 'node:util';

const SELF = 'scripts/stepper-current-peer-source-v7.mjs';
const V6_HELPER={path:'scripts/stepper-current-peer-source-v6.mjs',sha256:'efbe775f61a089259dcefb1160991909f57bedefab816b2c43f8c9fc704c6905',bytes:19519};
const FOCUS_PACKET={path:'compatibility/rc/current-main-strong-focus-source-v1.json',sha256:'e4f6c47d595edc21f102a756e3a827d077c0f717f1968b8672c691d4fb336ccb',bytes:1030};
const V4_HELPER={path:'scripts/stepper-current-peer-source-v4.mjs',sha256:'9ed4857d9f5235f36d652284a3bf435dc8cf545500f314e3189f5f743c08d6a1',bytes:14887};
const PRIOR_HELPER = {path:'scripts/stepper-sixth-source.mjs',sha256:'e14efe828ea074fb1aa61bab093add26e836f238d2f869e49206baf890175657'};
const NEXT_PACKET = 'compatibility/rc/current-sass-stepper-current-peer-source-inputs-v4.json';
const NEXT_SHA = 'aa44e7c00521373e6c05f63717e38688af0ebbff4eee95bd06e5dfac127d482c';
const PACKET = 'compatibility/rc/current-sass-stepper-sixth-source-inputs-v1.json';
const PACKET_SHA = '1d566395c25e3569cee1031526ec05508e40cb866d7d5fda008cb6a325a9caec';
const BRIDGE = 'projects/ngx-material-legacy/styles/bridges/_companion-overrides.scss';
const SHORT = 'styles/bridges/_companion-overrides.scss';
// Finite source successors after the form-field change. Each file has exactly one
// recorded commit between THEME_BASE and the current checkout.
const THEME_BASE = '656409dc465f24ab15d09149ddf6480b78b25254';
const THEME_SET_BEFORE = '9e9644112b2451b42b1f91d84fc00c963714e433d5b0c03fe3c1a9f2c6c2b56f';
const THEME_SET_AFTER = 'c66222e32b44083341f3dc77aa2678abce3e55ce799b8b3d9970c2c18c20314b';
const THEME_SUCCESSORS = [
  {path:'projects/ngx-material-legacy/styles/button/_fab-theme.scss',
   parent:'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0',commit:'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
   before:{path:'projects/ngx-material-legacy/styles/button/_fab-theme.scss',sha256:'90e592f3533807ea23509a82a4976d9fa15a1a2fb9d855a3e1cb66eabb2737b1',bytes:3606,git_blob:'6ed79edec24778ed6a8729d19b1272e40208a9bf'},
   after:{path:'projects/ngx-material-legacy/styles/button/_fab-theme.scss',sha256:'6008d2273854fa4417c0e898a716e784e07019b5008e6307e9e3ba8a539ad195',bytes:6891,git_blob:'684b902106e2ca011629a01311cc2d02b6d2e2f6'}},
  {path:'projects/ngx-material-legacy/styles/chips/_chips-theme.scss',
   parent:'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0',commit:'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
   before:{path:'projects/ngx-material-legacy/styles/chips/_chips-theme.scss',sha256:'04835046a2991c17be7e81962257dab57bd25882b3804e8e815d427bb583af08',bytes:3212,git_blob:'bc585df3b911458108f674b1d3623a8710d8417b'},
   after:{path:'projects/ngx-material-legacy/styles/chips/_chips-theme.scss',sha256:'675d18f4bdad1297c8cf1f38417f7c0e859547c7d15c95214404e9955d91be02',bytes:6123,git_blob:'52f67a78472e2142c85155ebe8481635cf8e4f3d'}},
  {path:'projects/ngx-material-legacy/styles/dialog/_dialog-theme.scss',
   parent:'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0',commit:'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
   before:{path:'projects/ngx-material-legacy/styles/dialog/_dialog-theme.scss',sha256:'bbd63bc2b103786eb4209e083a01f6fc60120a63e21f6bcf1fb88c6effd34af8',bytes:1327,git_blob:'1d9c7b0b42940cdf065452f6200f5cb637c9dd60'},
   after:{path:'projects/ngx-material-legacy/styles/dialog/_dialog-theme.scss',sha256:'875de092198a9b286409337ccd875ac661cb91890a6752e644007343a2325f9b',bytes:2217,git_blob:'bd3be872839e1a2d9d2b72782b26c9d34df92ff4'}},
  {path:'projects/ngx-material-legacy/styles/list/_list-theme.scss',
   parent:'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0',commit:'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
   before:{path:'projects/ngx-material-legacy/styles/list/_list-theme.scss',sha256:'d46fdf03a1ad4a374e5b47215dc0dee386078298b198255de4efbea8a627321e',bytes:5085,git_blob:'b1dd4558dde22c39f74991508082407bfc542d54'},
   after:{path:'projects/ngx-material-legacy/styles/list/_list-theme.scss',sha256:'9498075d011db75d9453dc796ab4732052efe70c4dab1c854b70165a0603988e',bytes:7409,git_blob:'23c81b9118c49f5f36b2dc6fd63a83a8301a4fc0'}},
  {path:'projects/ngx-material-legacy/styles/menu/_menu-theme.scss',
   parent:'c3db06ad0f51348fb1cd7caddfdcae3cf31dd07f',commit:'42a2f2b0afd8e3f525d3f0d04b09b96a3cd0bb04',
   before:{path:'projects/ngx-material-legacy/styles/menu/_menu-theme.scss',sha256:'c160628755a4ede3805c7c58d9f4c6d7680bf30890f4ee42df75e6e2e764aaec',bytes:1381,git_blob:'bc0d4fe382f5f5daf2df96e280f9ef79a2721457'},
   after:{path:'projects/ngx-material-legacy/styles/menu/_menu-theme.scss',sha256:'d9d203a0cd50999b2219c9812dc5d9e6bfce37d39b35560e4c82f15120301240',bytes:1933,git_blob:'93467b23d0ef093afb61f0c30f4c116a478865da'}},
  {path:'projects/ngx-material-legacy/styles/slider/_slider-theme.scss',
   parent:'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0',commit:'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
   before:{path:'projects/ngx-material-legacy/styles/slider/_slider-theme.scss',sha256:'e3147c5ad0689799c17ed1588c67be87fe4dfaff60dff6c7ab0a10169249f101',bytes:3649,git_blob:'94158955023a48fca9997835d3d75464d3f4430b'},
   after:{path:'projects/ngx-material-legacy/styles/slider/_slider-theme.scss',sha256:'b170451fa818fdc8d8140507eb79e85ec07e2366526dd2d1fbe323e9f076ae23',bytes:5275,git_blob:'fbb816328d954fa28e254733b835eea8534e80f8'}},
  {path:'projects/ngx-material-legacy/styles/tabs/_tabs-theme.scss',
   parent:'21fc54a5bad48d416edd8bfbbae4f1c92088ee77',commit:'3392d8995ef51554b22b4a341306faf1b4f85e76',
   before:{path:'projects/ngx-material-legacy/styles/tabs/_tabs-theme.scss',sha256:'95129e9ba413439589c4ef341fd81dfafc6e9ad4017ca0260e38f596c885ae70',bytes:3855,git_blob:'54302ab222be4caef0a359edc33bfcf870c2db06'},
   after:{path:'projects/ngx-material-legacy/styles/tabs/_tabs-theme.scss',sha256:'fc834e77b3199b089ce56dc9880d14f454687dcef245ebc4db69890af50f4c5f',bytes:6151,git_blob:'b2badfa06a352a4c50af0bacb4a43fc825e139c7'}},
  {path:'projects/ngx-material-legacy/styles/tooltip/_tooltip-theme.scss',
   parent:'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0',commit:'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
   before:{path:'projects/ngx-material-legacy/styles/tooltip/_tooltip-theme.scss',sha256:'71de982631421fb0f488cee8a04f475f11e2c54fbc1c689af98fad79476a2733',bytes:1788,git_blob:'dc868b48d7afaad33023c8011a84288c077bef71'},
   after:{path:'projects/ngx-material-legacy/styles/tooltip/_tooltip-theme.scss',sha256:'59c443572ed77fd5efa7e7a4da88ac59975f512ab20813b88bfc58ec38c9034c',bytes:2202,git_blob:'a9f6b2ee832bd84553436893cb50ace7f3230c7e'}},
];
// The Menu template is a component resource. It is not a member of the loaded theme source set.
const RESOURCE_SUCCESSORS = [
  {path:'projects/ngx-material-legacy/legacy-menu/menu.html',
   parent:'edbb6d0caa48c78f8c9b3cb0b438dd9e4d7543f4',commit:'a8f6c6b080bf79974a00b2320d059882349ff83c',
   before:{path:'projects/ngx-material-legacy/legacy-menu/menu.html',sha256:'c0de05010295b38649dec59fa3c54b9aa6dc4c88f20d18ea78053e0f7e102a47',bytes:710,git_blob:'af381c279eafb55d2b1ac5fd436ee540bc4b13db'},
   after:{path:'projects/ngx-material-legacy/legacy-menu/menu.html',sha256:'e01a5ddacdeb3f2b5f3de1cd16d8e4853bf9ab568990cf598e5b2b8e3f7a2da2',bytes:762,git_blob:'4cd81e797964d13291326b4cccf27773da4d6c20'}},
];
const loadedImage = readFileSync(fileURLToPath(import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const blob = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
const descriptor = (path, bytes) => ({path, sha256: hash(bytes), bytes: bytes.length});
const equals = Buffer.prototype.equals;
const same = (a, b) => Buffer.isBuffer(b) && Reflect.apply(equals, a, [b]);
export const stepperCurrentPeerLoadedImage = Object.freeze(descriptor(SELF, loadedImage));

function safe(path) {
  assert.equal(typeof path, 'string');
  assert.ok(path && !isAbsolute(path) && !path.includes('\\') && !path.includes('\0'));
  assert.ok(path.split('/').every(part => part && part !== '.' && part !== '..'));
  return path;
}
function physical(root, path) {
  let cursor = root;
  for (const part of safe(path).split('/')) {
    cursor = join(cursor, part);
    assert.equal(lstatSync(cursor).isSymbolicLink(), false, 'linked Stepper source ' + path);
  }
  assert.ok(lstatSync(cursor).isFile(), 'nonfile Stepper source ' + path);
  return readFileSync(cursor);
}
function identity(bytes, ref) {
  assert.equal(hash(bytes), ref.sha256, 'changed Stepper source ' + ref.path);
  assert.equal(bytes.length, ref.bytes, 'changed Stepper source size ' + ref.path);
  if (Object.hasOwn(ref, 'git_blob')) assert.equal(blob(bytes), ref.git_blob);
}
function historical(root, commit, path) {
  assert.match(commit, /^[a-f0-9]{40}$/);
  const env = {PATH: process.env.PATH, LANG: 'C', LC_ALL: 'C', GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_SYSTEM: '/dev/null', GIT_TERMINAL_PROMPT: '0', GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1'};
  return execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
    'show', commit + ':' + safe(path)], {cwd: root, env, maxBuffer: 2 * 1024 * 1024});
}
/** Exact old and new Git bytes, one recorded commit, and the exact physical successor. */
function assertRecordedSuccessor(root, row) {
  const env = {PATH: process.env.PATH, LANG: 'C', LC_ALL: 'C', GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_SYSTEM: '/dev/null', GIT_TERMINAL_PROMPT: '0', GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1'};
  const git = (...args) => execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
    ...args], {cwd: root, env, encoding: 'utf8'}).trim();
  assert.equal(row.before.path, row.path); assert.equal(row.after.path, row.path);
  assert.equal(git('rev-list', '--parents', '-n', '1', row.commit), row.commit + ' ' + row.parent);
  git('merge-base', '--is-ancestor', THEME_BASE, row.parent);
  git('merge-base', '--is-ancestor', row.commit, 'HEAD');
  assert.equal(git('log', '--format=%H', THEME_BASE + '..HEAD', '--', row.path), row.commit,
    'unrecorded source successor ' + row.path);
  for (const [revision, expected] of [[THEME_BASE, row.before], [row.parent, row.before], [row.commit, row.after]]) {
    identity(historical(root, revision, row.path), expected);
  }
  identity(physical(root, row.path), row.after);
}
function metadata(ref) {
  assert.ok(ref && typeof ref === 'object' && !types.isProxy(ref));
  assert.equal(Object.getPrototypeOf(ref), Object.prototype);
  const descriptors = Object.getOwnPropertyDescriptors(ref), out = {};
  for (const key of ['path', 'sha256', 'bytes']) {
    const value = descriptors[key];
    if (key === 'bytes' && !value) continue;
    assert.ok(value && Object.hasOwn(value, 'value'), 'source reference accessor');
    out[key] = value.value;
  }
  return out;
}

export function createStepperCurrentPeerSourceV4({root = process.cwd(), read: providedRead} = {}) {
  assert.ok(isAbsolute(root), 'absolute Stepper root required');
  assert.equal(lstatSync(root).isSymbolicLink(), false, 'linked Stepper root');
  root = resolve(root);
  assert.ok(lstatSync(root).isDirectory());
  assert.ok(providedRead === undefined || typeof providedRead === 'function');
  const self = descriptor(SELF, loadedImage);
  assert.ok(same(physical(root, SELF), loadedImage), 'changed loaded Stepper helper');
  const packetBytes = physical(root, PACKET);
  assert.equal(hash(packetBytes), PACKET_SHA, 'changed Stepper packet');
  const packet = JSON.parse(packetBytes);
  assert.equal(packet.schema_version, 3);
  assert.equal(packet.role, 'finite-sixth-Stepper-M2-bridge-current-source-successor');
  assert.equal(packet.sixth_module_path, BRIDGE);
  assert.equal(packet.source_scope_only, true);
  assert.equal(packet.css_or_artifact_admission_granted, false);
  assert.equal(packet.historical_bytes_exposed_as_current, false);
  const versionPath='projects/ngx-material-legacy/package.json',versionBytes=physical(root,versionPath);
  const version = JSON.parse(versionBytes).version;
  const line = version.startsWith('21.') ? '21.x' : version.startsWith('22.') ? 'main' : null;
  assert.ok(line);
  assert.equal(line, 'main', 'Stepper current peer source successor is main-only');
  const oldHelper = physical(root, PRIOR_HELPER.path);
  assert.equal(hash(oldHelper), PRIOR_HELPER.sha256, 'changed frozen sixth reader');
  const nextBytes = physical(root, NEXT_PACKET);assert.equal(hash(nextBytes), NEXT_SHA, 'changed Stepper peer packet');
  const next = JSON.parse(nextBytes);
  assert.equal(next.schema_version,4);assert.equal(next.role,'finite-main-stepper-current-peer-source-successor');assert.equal(next.line,'main');
  assert.deepEqual(next.previous_packet,descriptor(PACKET,packetBytes));assert.equal(next.source_parent,'42d02491648097656ccb3c590dbaaea066c3e603');
  assert.equal(next.source_scope_only,true);assert.equal(next.css_or_artifact_admission_granted,false);assert.equal(next.historical_bytes_exposed_as_current,false);
  assert.deepEqual(next.semantic_scope,{historical_prefix:'unchanged-material-16',current_companion:'independent-current-peer-m2',stepper_tokens:['header-focus-state-layer-shape','header-hover-state-layer-shape','header-error-state-label-text-color','header-error-state-icon-foreground-color','header-hover-state-layer-color','header-focus-state-layer-color']});
  const branch = packet.branches[line], prior = packet.previous_packet;
  assert.deepEqual(prior, {path:'compatibility/rc/current-sass-source-inputs-v2.json',
    sha256:'46e1c8e8657880c1168010c8ec1b5967cbb4aa4c289a4d9b9ae29e3b2182b0a9',bytes:prior.bytes});
  const priorBytes = physical(root, prior.path); identity(priorBytes, prior);
  const v2 = JSON.parse(priorBytes);
  assert.equal(v2.schema_version, 2);
  const sourceBytes = physical(root, v2.historical_source_packet.path);
  identity(sourceBytes, v2.historical_source_packet);
  const source = JSON.parse(sourceBytes).branches[line];
  const cssBytes = physical(root, v2.historical_css_packet.path);
  identity(cssBytes, v2.historical_css_packet);
  const css = JSON.parse(cssBytes);
  const protectedBytes = physical(root, v2.protected_input_packet.path);
  identity(protectedBytes, v2.protected_input_packet);
  const protectedPacket = JSON.parse(protectedBytes);
  const censusBytes = physical(root, v2.style_template_census.path);
  identity(censusBytes, v2.style_template_census);
  const census = JSON.parse(censusBytes);
  assert.equal(source.before_commit, branch.source_parent);
  const old = source.unchanged_owned_sass_before_inputs.filter(x => x.path === BRIDGE);
  assert.equal(old.length, 1);
  assert.equal(old[0].sha256, branch.before_git.sha256);
  assert.equal(old[0].bytes, branch.before_git.bytes);
  assert.equal(old[0].blob, branch.before_git.git_blob);
  for (const list of [source.inputs, protectedPacket.branches[line].protected_inputs,
    census.lines.find(x => x.line === line).non_target_owned_style_template_graph]) {
    assert.equal(list.filter(x => x.path === BRIDGE).length, 1);
  }
  const before = historical(root, branch.source_parent, BRIDGE);
  identity(before, branch.before_git);
  let cursor = 0;
  const pieces = [];
  for (const edit of branch.literal_edits) {
    assert.ok(Number.isSafeInteger(edit.offset) && edit.offset >= cursor);
    assert.equal(typeof edit.before, 'string');
    assert.equal(typeof edit.after, 'string');
    const oldBytes = Buffer.from(edit.before), newBytes = Buffer.from(edit.after);
    assert.ok(same(before.subarray(edit.offset, edit.offset + oldBytes.length), oldBytes));
    pieces.push(before.subarray(cursor, edit.offset), newBytes);
    cursor = edit.offset + oldBytes.length;
  }
  pieces.push(before.subarray(cursor));
  const expected = Buffer.concat(pieces);
  identity(expected, branch.reviewed_after);
  assert.deepEqual(next.transition.before,branch.reviewed_after);
  assert.ok(same(historical(root,next.source_parent,BRIDGE),expected),'V4 committed predecessor differs');
  let v4Cursor=0;const v4Pieces=[];
  for(const edit of next.transition.literal_edits){
    assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=v4Cursor);
    const oldBytes=Buffer.from(edit.before),newBytes=Buffer.from(edit.after);assert.ok(same(expected.subarray(edit.offset,edit.offset+oldBytes.length),oldBytes));
    v4Pieces.push(expected.subarray(v4Cursor,edit.offset),newBytes);v4Cursor=edit.offset+oldBytes.length;
  }
  const current=Buffer.concat([...v4Pieces,expected.subarray(v4Cursor)]);identity(current,next.transition.after);
  assert.ok(same(physical(root,BRIDGE),current),'nonreviewed Stepper current afterimage');

  const five = [...source.modules.map(x => ({path:x.path, current:x.current})),
    ...v2.additional_modules.map(x => ({path:x.path, current:x.current}))];
  assert.equal(five.length, 5);
  assert.deepEqual(five.map(x => x.path), v2.product_paths);
  const fiveMap = new Map(five.map(x => [x.path, x.current]));
  const entries = Object.entries(css.branches[line].source_sets);
  assert.equal(entries.length, 1);
  const [historicalKey, historicalRows] = entries[0];
  assert.equal(hash(JSON.stringify(historicalRows)), historicalKey);
  assert.equal(historicalKey, branch.source_set.historical_sha256);
  const v2Rows = historicalRows.map(row => {
    const target = row.root === 0 && fiveMap.get('projects/ngx-material-legacy/' + row.path);
    return target ? {...row, sha256: target.sha256, bytes: target.bytes} : {...row};
  });
  assert.equal(hash(JSON.stringify(v2Rows)), branch.source_set.v2_current_sha256);
  const rows = v2Rows.map(row => row.root === 0 && row.path === SHORT ?
    {...row, sha256: branch.reviewed_after.sha256, bytes: branch.reviewed_after.bytes} : {...row});
  assert.equal(hash(JSON.stringify(rows)), branch.source_set.v3_current_sha256);
  assert.equal(next.source_set.v3_current_sha256,branch.source_set.v3_current_sha256);
  const currentRows=rows.map(row=>row.root===0&&row.path===SHORT?{...row,sha256:next.transition.after.sha256,bytes:next.transition.after.bytes}:{...row});
  assert.equal(hash(JSON.stringify(currentRows)),next.source_set.v4_current_sha256);
  assert.equal(currentRows.length,next.source_set.all_source_count);assert.deepEqual(next.source_set.changed_paths,[SHORT]);
  assert.deepEqual(currentRows.filter((row,i)=>JSON.stringify(row)!==JSON.stringify(rows[i])).map(row=>row.path),[SHORT]);

  assert.equal(rows.length, branch.source_set.all_source_count);
  const owned = rows.filter(row => row.root === 0);
  assert.equal(owned.length, 286);
  assert.equal(owned.length, branch.source_set.owned_sass_count);
  assert.equal(rows.length - owned.length, branch.source_set.source_set_nonowned_count);
  const changed = rows.filter((row, i) => JSON.stringify(row) !== JSON.stringify(v2Rows[i]));
  assert.deepEqual(changed.map(row => row.path), branch.source_set.changed_owned_sass_paths);
  assert.deepEqual(changed.map(row => row.path), [SHORT]);
  assert.equal(owned.length - changed.length, branch.source_set.unchanged_owned_sass_count);
  for (const anchor of branch.owned_m2_anchors) {
    const row = owned.find(x => 'projects/ngx-material-legacy/' + x.path === anchor.path);
    assert.ok(row);
    assert.equal(row.sha256, anchor.sha256);
    assert.equal(row.bytes, anchor.bytes);
  }
  const fpRaw=physical(root,FOCUS_PACKET.path);identity(fpRaw,FOCUS_PACKET);const fp=JSON.parse(fpRaw);
  assert.equal(fp.schema_version,1);assert.equal(fp.role,'finite-current-main-strong-focus-source');assert.equal(fp.source_scope_only,true);
  assert.equal(fp.parent,'d74c0d083077f227ea237aff33f42f6c75e76214');assert.equal(fp.commit,'e1848d4e3a04b31cbb616f16b77d80525f6a7a5c');
  assert.equal(fp.before.path,'projects/ngx-material-legacy/styles/core/focus-indicators/_focus-indicators.scss');assert.equal(fp.after.path,fp.before.path);
  const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
  assert.equal(execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','rev-list','--parents','-n','1',fp.commit],{cwd:root,env,encoding:'utf8'}).trim(),fp.commit+' '+fp.parent);
  identity(historical(root,fp.parent,fp.before.path),fp.before);const focusAfter=historical(root,fp.commit,fp.after.path);identity(focusAfter,fp.after);assert.ok(same(physical(root,fp.after.path),focusAfter));
  identity(physical(root,fp.review.path),fp.review);identity(physical(root,V4_HELPER.path),V4_HELPER);assert.equal(hash(JSON.stringify(currentRows)),fp.source_set_before);
  let focusCount=0;const boundRows=currentRows.map(row=>{if(row.root===0&&'projects/ngx-material-legacy/'+row.path===fp.before.path){focusCount++;assert.equal(row.sha256,fp.before.sha256);assert.equal(row.bytes,fp.before.bytes);return {...row,sha256:fp.after.sha256,bytes:fp.after.bytes};}return row;});assert.equal(focusCount,1);assert.equal(hash(JSON.stringify(boundRows)),fp.source_set_after);
  // Continue the focus source set through the exact committed form-field change.
  const ffPath='compatibility/rc/current-main-form-field-source-successor-v1.json';
  const ffRaw=physical(root,ffPath);assert.equal(hash(ffRaw),'5fc17325433fbc76a15993fa33fa14958d04362eb1e7093bde3466b709996e1c');assert.equal(ffRaw.length,3868);
  const ff=JSON.parse(ffRaw);assert.equal(ff.schema_version,1);assert.equal(ff.role,'finite-main-form-field-sass-source-successor');assert.equal(ff.source_scope_only,true);assert.equal(ff.historical_programs_executed,false);assert.equal(ff.css_or_artifact_admission_granted,false);
  assert.equal(ff.parent,'1be59db586c17b30d1953dbd081f39a0559b7911');assert.equal(ff.commit,'a5ddb3296c103aa2d0745348e6c7446490576b5a');
  assert.equal(execFileSync('git',['--no-replace-objects','rev-list','--parents','-n','1',ff.commit],{cwd:root,env,encoding:'utf8'}).trim(),ff.commit+' '+ff.parent);
  execFileSync('git',['--no-replace-objects','merge-base','--is-ancestor',ff.commit,'HEAD'],{cwd:root,env});
  assert.equal(ff.source_set_before,fp.source_set_after);assert.equal(ff.source_set_rows,472);
  assert.deepEqual(ff.transitions.map(x=>x.path),['projects/ngx-material-legacy/styles/bridges/_form-field-state-overrides.scss','projects/ngx-material-legacy/styles/form-field/_form-field-theme.scss']);
  for(const t of ff.transitions){assert.equal(t.before.path,t.path);assert.equal(t.after.path,t.path);const before=historical(root,ff.parent,t.path),after=historical(root,ff.commit,t.path);identity(before,t.before);identity(after,t.after);let at=0;const parts=[];for(const e of t.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=at&&e.offset<=before.length);const old=Buffer.from(e.before);assert.ok(same(before.subarray(e.offset,e.offset+old.length),old));parts.push(before.subarray(at,e.offset),Buffer.from(e.after));at=e.offset+old.length;}assert.ok(same(Buffer.concat([...parts,before.subarray(at)]),after));assert.ok(same(physical(root,t.path),after));let count=0;for(let i=0;i<boundRows.length;i++){const r=boundRows[i];if(r.root===0&&'projects/ngx-material-legacy/'+r.path===t.path){count++;assert.equal(r.sha256,t.before.sha256);assert.equal(r.bytes,t.before.bytes);boundRows[i]={...r,sha256:t.after.sha256,bytes:t.after.bytes};}}assert.equal(count,1);}
  assert.equal(hash(JSON.stringify(boundRows)),ff.source_set_after);assert.equal(ff.source_set_after,'9e9644112b2451b42b1f91d84fc00c963714e433d5b0c03fe3c1a9f2c6c2b56f');
  // Continue the form-field source set through the eight recorded theme changes.
  assert.equal(ff.source_set_after,THEME_SET_BEFORE);
  for (const row of [...THEME_SUCCESSORS, ...RESOURCE_SUCCESSORS]) assertRecordedSuccessor(root, row);
  for (const row of THEME_SUCCESSORS) {
    let count = 0;
    for (const [i, member] of boundRows.entries()) {
      if (member.root !== 0 || 'projects/ngx-material-legacy/' + member.path !== row.path) continue;
      count++;
      assert.equal(member.sha256, row.before.sha256); assert.equal(member.bytes, row.before.bytes);
      boundRows[i] = {...member, sha256: row.after.sha256, bytes: row.after.bytes};
    }
    assert.equal(count, 1, 'theme source set membership ' + row.path);
  }
  for (const row of RESOURCE_SUCCESSORS) {
    assert.equal(boundRows.some(member => member.root === 0 && 'projects/ngx-material-legacy/' + member.path === row.path), false,
      'resource entered loaded theme source set');
  }
  assert.equal(hash(JSON.stringify(boundRows)), THEME_SET_AFTER);
  identity(physical(root, V6_HELPER.path), V6_HELPER);
  const successor = row => ({path: row.path, before: metadata(row.before), current: metadata(row.after)});
  const continuation = {source_set_before: THEME_SET_BEFORE, source_set_after: THEME_SET_AFTER,
    theme_transitions: THEME_SUCCESSORS.map(successor), resource_transitions: RESOURCE_SUCCESSORS.map(successor)};
  const bound = [self,V6_HELPER,...RESOURCE_SUCCESSORS.map(row => metadata(row.after)),descriptor(ffPath,ffRaw),FOCUS_PACKET,fp.review,V4_HELPER, descriptor(versionPath,versionBytes), descriptor(PRIOR_HELPER.path,oldHelper), descriptor(NEXT_PACKET,nextBytes), descriptor(PACKET, packetBytes), prior, v2.historical_source_packet,
    v2.historical_css_packet, v2.protected_input_packet, v2.style_template_census,
    ...boundRows.filter(row=>row.root===0).map(row => ({path:'projects/ngx-material-legacy/' + row.path,
      sha256:row.sha256, bytes:row.bytes}))];
  assert.equal(new Set(bound.map(row => row.path)).size, bound.length);
  const assertPhysical = () => {
    assert.ok(same(physical(root, SELF), loadedImage), 'changed loaded Stepper helper');
    for (const row of bound) identity(physical(root, row.path), row);
  };
  let active = false, nestedAttempt = false;
  const idle = () => {if(active){nestedAttempt=true;assert.fail('reentrant Stepper source guard');}};
  const assertCurrent = () => {
    idle();
    active = true;nestedAttempt=false;
    try {
      assertPhysical();
      for (const row of bound) {
        const actual = physical(root, row.path);
        const supplied = providedRead === undefined ? actual : providedRead(row.path);
        assert.ok(same(actual, supplied), 'nonphysical Stepper callback ' + row.path);
        assert.ok(same(actual, physical(root, row.path)), 'Stepper source changed during callback ' + row.path);
      }
      assertPhysical();
      assert.equal(nestedAttempt,false,'nested Stepper source attempt');
    } finally {active = false;}
  };
  const qualify = incoming => {
    idle();
    const original = metadata(incoming);
    if (original.path !== BRIDGE) return null;
    const selected = [branch.before_git, branch.reviewed_after, next.transition.after].find(x => x.sha256 === original.sha256);
    assert.ok(selected, 'unknown Stepper source predecessor');
    if (Object.hasOwn(original, 'bytes')) assert.equal(original.bytes, selected.bytes);
    assertCurrent();
    assert.deepEqual(metadata(incoming), original, 'Stepper source reference mutated');
    const result = {path:BRIDGE, sha256:next.transition.after.sha256};
    if (Object.hasOwn(original, 'bytes')) result.bytes = next.transition.after.bytes;
    assertPhysical();
    return result;
  };
  assertCurrent();
  return {line, root, bound:structuredClone(bound), transition:structuredClone({path:BRIDGE,before:branch.before_git,current:next.transition.after}),
    source_set:structuredClone({historical_sha256:historicalKey,v2_current_sha256:branch.source_set.v2_current_sha256,
      v3_current_sha256:branch.source_set.v3_current_sha256,current_sha256:next.source_set.v4_current_sha256,rows:currentRows}),
    continuation:structuredClone(continuation), assertPhysical, assertCurrent, qualify, source_scope_only:true, css_or_artifact_admission_granted:false};
}
