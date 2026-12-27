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

const SELF = 'scripts/stepper-sixth-source.mjs';
const PACKET = 'compatibility/rc/current-sass-stepper-sixth-source-inputs-v1.json';
const PACKET_SHA = '1d566395c25e3569cee1031526ec05508e40cb866d7d5fda008cb6a325a9caec';
const BRIDGE = 'projects/ngx-material-legacy/styles/bridges/_companion-overrides.scss';
const SHORT = 'styles/bridges/_companion-overrides.scss';
/** Later exact committed theme edits. The packet and its v3 source set stay the unchanged historical record. */
const CONTINUATIONS = {'21.x': [
  {path: 'projects/ngx-material-legacy/styles/button/_fab-theme.scss',
   source_parent: '8c6da91f59cb5f90c006536e1fed669dece3ab8b', source_commit: '2053500aa9806b2774a301a417716fa583bfa0d0',
   before: {sha256: '90e592f3533807ea23509a82a4976d9fa15a1a2fb9d855a3e1cb66eabb2737b1', bytes: 3606, git_blob: '6ed79edec24778ed6a8729d19b1272e40208a9bf'},
   current: {sha256: '6008d2273854fa4417c0e898a716e784e07019b5008e6307e9e3ba8a539ad195', bytes: 6891, git_blob: '684b902106e2ca011629a01311cc2d02b6d2e2f6'}},
  {path: 'projects/ngx-material-legacy/styles/chips/_chips-theme.scss',
   source_parent: '8c6da91f59cb5f90c006536e1fed669dece3ab8b', source_commit: '2053500aa9806b2774a301a417716fa583bfa0d0',
   before: {sha256: '04835046a2991c17be7e81962257dab57bd25882b3804e8e815d427bb583af08', bytes: 3212, git_blob: 'bc585df3b911458108f674b1d3623a8710d8417b'},
   current: {sha256: '675d18f4bdad1297c8cf1f38417f7c0e859547c7d15c95214404e9955d91be02', bytes: 6123, git_blob: '52f67a78472e2142c85155ebe8481635cf8e4f3d'}},
  {path: 'projects/ngx-material-legacy/styles/dialog/_dialog-theme.scss',
   source_parent: '8c6da91f59cb5f90c006536e1fed669dece3ab8b', source_commit: '2053500aa9806b2774a301a417716fa583bfa0d0',
   before: {sha256: 'bbd63bc2b103786eb4209e083a01f6fc60120a63e21f6bcf1fb88c6effd34af8', bytes: 1327, git_blob: '1d9c7b0b42940cdf065452f6200f5cb637c9dd60'},
   current: {sha256: '875de092198a9b286409337ccd875ac661cb91890a6752e644007343a2325f9b', bytes: 2217, git_blob: 'bd3be872839e1a2d9d2b72782b26c9d34df92ff4'}},
  {path: 'projects/ngx-material-legacy/styles/list/_list-theme.scss',
   source_parent: '8c6da91f59cb5f90c006536e1fed669dece3ab8b', source_commit: '2053500aa9806b2774a301a417716fa583bfa0d0',
   before: {sha256: 'd46fdf03a1ad4a374e5b47215dc0dee386078298b198255de4efbea8a627321e', bytes: 5085, git_blob: 'b1dd4558dde22c39f74991508082407bfc542d54'},
   current: {sha256: '9498075d011db75d9453dc796ab4732052efe70c4dab1c854b70165a0603988e', bytes: 7409, git_blob: '23c81b9118c49f5f36b2dc6fd63a83a8301a4fc0'}},
  {path: 'projects/ngx-material-legacy/styles/menu/_menu-theme.scss',
   source_parent: '6ac410a137566eda28d1b901eb45309c24334564', source_commit: '4532393c1ea49825dc4d29f9b347519b323767d1',
   before: {sha256: 'c160628755a4ede3805c7c58d9f4c6d7680bf30890f4ee42df75e6e2e764aaec', bytes: 1381, git_blob: 'bc0d4fe382f5f5daf2df96e280f9ef79a2721457'},
   current: {sha256: 'd9d203a0cd50999b2219c9812dc5d9e6bfce37d39b35560e4c82f15120301240', bytes: 1933, git_blob: '93467b23d0ef093afb61f0c30f4c116a478865da'}},
  {path: 'projects/ngx-material-legacy/styles/slider/_slider-theme.scss',
   source_parent: '8c6da91f59cb5f90c006536e1fed669dece3ab8b', source_commit: '2053500aa9806b2774a301a417716fa583bfa0d0',
   before: {sha256: 'e3147c5ad0689799c17ed1588c67be87fe4dfaff60dff6c7ab0a10169249f101', bytes: 3649, git_blob: '94158955023a48fca9997835d3d75464d3f4430b'},
   current: {sha256: 'b170451fa818fdc8d8140507eb79e85ec07e2366526dd2d1fbe323e9f076ae23', bytes: 5275, git_blob: 'fbb816328d954fa28e254733b835eea8534e80f8'}},
  {path: 'projects/ngx-material-legacy/styles/tabs/_tabs-theme.scss',
   source_parent: '70c78a0b302d7b2050d99c4fff5c64fa08dd6b5a', source_commit: '635838da0a3d1ef1a4e1b6398c929aabdf724fef',
   before: {sha256: '95129e9ba413439589c4ef341fd81dfafc6e9ad4017ca0260e38f596c885ae70', bytes: 3855, git_blob: '54302ab222be4caef0a359edc33bfcf870c2db06'},
   current: {sha256: 'fc834e77b3199b089ce56dc9880d14f454687dcef245ebc4db69890af50f4c5f', bytes: 6151, git_blob: 'b2badfa06a352a4c50af0bacb4a43fc825e139c7'}},
  {path: 'projects/ngx-material-legacy/styles/tooltip/_tooltip-theme.scss',
   source_parent: '8c6da91f59cb5f90c006536e1fed669dece3ab8b', source_commit: '2053500aa9806b2774a301a417716fa583bfa0d0',
   before: {sha256: '71de982631421fb0f488cee8a04f475f11e2c54fbc1c689af98fad79476a2733', bytes: 1788, git_blob: 'dc868b48d7afaad33023c8011a84288c077bef71'},
   current: {sha256: '59c443572ed77fd5efa7e7a4da88ac59975f512ab20813b88bfc58ec38c9034c', bytes: 2202, git_blob: 'a9f6b2ee832bd84553436893cb50ace7f3230c7e'}},
], main: []};
const loadedImage = readFileSync(fileURLToPath(import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const blob = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
const descriptor = (path, bytes) => ({path, sha256: hash(bytes), bytes: bytes.length});
const equals = Buffer.prototype.equals;
const same = (a, b) => Buffer.isBuffer(b) && Reflect.apply(equals, a, [b]);
export const stepperSixthLoadedImage = Object.freeze(descriptor(SELF, loadedImage));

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

export function createStepperSixthSource({root = process.cwd(), read: providedRead} = {}) {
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
  const version = JSON.parse(physical(root, 'projects/ngx-material-legacy/package.json')).version;
  const line = version.startsWith('21.') ? '21.x' : version.startsWith('22.') ? 'main' : null;
  assert.ok(line);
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
  assert.ok(same(physical(root, BRIDGE), expected), 'nonreviewed Stepper afterimage');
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
  const continuations = CONTINUATIONS[line], continued = new Map(continuations.map(row => [row.path, row]));
  assert.equal(continued.size, continuations.length, 'repeated Stepper source continuation');
  for (const row of continuations) {
    assert.ok(row.path !== BRIDGE && !fiveMap.has(row.path), 'continued Stepper transition ' + row.path);
    const members = owned.filter(value => 'projects/ngx-material-legacy/' + value.path === row.path);
    assert.equal(members.length, 1, 'unowned Stepper source continuation ' + row.path);
    assert.deepEqual({sha256: members[0].sha256, bytes: members[0].bytes},
      {sha256: row.before.sha256, bytes: row.before.bytes}, 'detached Stepper source continuation ' + row.path);
    assert.notEqual(row.before.sha256, row.current.sha256);
    identity(historical(root, row.source_parent, row.path), {path: row.path, ...row.before});
    identity(historical(root, row.source_commit, row.path), {path: row.path, ...row.current});
  }
  const currentRows = rows.map(row => {
    const next = row.root === 0 && continued.get('projects/ngx-material-legacy/' + row.path);
    return next ? {...row, sha256: next.current.sha256, bytes: next.current.bytes} : {...row};
  });
  assert.equal(currentRows.filter((row, i) => row.sha256 !== rows[i].sha256).length, continuations.length);
  const bound = [self, descriptor(PACKET, packetBytes), prior, v2.historical_source_packet,
    v2.historical_css_packet, v2.protected_input_packet, v2.style_template_census,
    ...currentRows.filter(row => row.root === 0).map(row => ({path:'projects/ngx-material-legacy/' + row.path,
      sha256:row.sha256, bytes:row.bytes}))];
  assert.equal(new Set(bound.map(row => row.path)).size, bound.length);
  const assertPhysical = () => {
    assert.ok(same(physical(root, SELF), loadedImage), 'changed loaded Stepper helper');
    for (const row of bound) identity(physical(root, row.path), row);
  };
  let active = false;
  const assertCurrent = () => {
    assert.equal(active, false, 'reentrant Stepper source guard');
    active = true;
    try {
      assertPhysical();
      for (const row of bound) {
        const actual = physical(root, row.path);
        const supplied = providedRead === undefined ? actual : providedRead(row.path);
        assert.ok(same(actual, supplied), 'nonphysical Stepper callback ' + row.path);
        assert.ok(same(actual, physical(root, row.path)), 'Stepper source changed during callback ' + row.path);
      }
      assertPhysical();
    } finally {active = false;}
  };
  const qualify = incoming => {
    assert.equal(active, false, 'reentrant Stepper source qualification');
    const original = metadata(incoming);
    if (original.path !== BRIDGE) return null;
    const selected = [branch.before_git, branch.reviewed_after].find(x => x.sha256 === original.sha256);
    assert.ok(selected, 'unknown Stepper source predecessor');
    if (Object.hasOwn(original, 'bytes')) assert.equal(original.bytes, selected.bytes);
    assertCurrent();
    assert.deepEqual(metadata(incoming), original, 'Stepper source reference mutated');
    const result = {path:BRIDGE, sha256:branch.reviewed_after.sha256};
    if (Object.hasOwn(original, 'bytes')) result.bytes = branch.reviewed_after.bytes;
    assertPhysical();
    return result;
  };
  assertCurrent();
  return {line, root, bound:structuredClone(bound), transition:structuredClone({path:BRIDGE,before:branch.before_git,current:branch.reviewed_after}),
    source_set:structuredClone({historical_sha256:historicalKey,v2_current_sha256:branch.source_set.v2_current_sha256,
      v3_current_sha256:branch.source_set.v3_current_sha256,rows,
      current_sha256:hash(JSON.stringify(currentRows)),current_rows:currentRows}),
    continuations:structuredClone(continuations),
    assertPhysical, assertCurrent, qualify, source_scope_only:true, css_or_artifact_admission_granted:false};
}
