/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {types} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {currentSelectModalTestSource, lazyMenuTimingCommit} from './current-historical-spec-inventory.mjs';
import {mainSelectPositioningTestSource} from './select-positioning-test-source-successor.mjs';
import {lazyMenuSourcePacket, lazyMenuSourceTransition} from './main-lazy-menu-historical-source.mjs';

const SELF = 'scripts/select-dialog-finite-source-v8.mjs';
const PREVIOUS = ['scripts/select-dialog-finite-source-successor.mjs', '1f58566ca39877ed180af58172aa040851a1f992f039f16ec9de7ea10809d929', 12305];
const NEXT = ['compatibility/rc/parent-select-dialog-menu-reviewed-repair-source-v6.json','41895ea4a056e083a68e88532a506092b0f6c7a3191f91092a073c600300d2a1',12202];
const PACKETS = [
  ['compatibility/rc/parent-select-dialog-finite-source-v1.json', 'fe029afba0dbf7b1d9ecf51661cdc98240b6b0c2ee70a352dfdf99fd48ce27a6', 17132],
  ['compatibility/rc/parent-select-dialog-menu-finite-source-v2.json', '67f279d9631a48a4cf69ef41c3ae4c3ab3446bca457d023b7e22e323506c6d88', 34319],
  ['compatibility/rc/parent-select-dialog-menu-snack-finite-source-v3.json', 'bb2be03706f10cc22029facdb916d3527bf40cef120f0746d4ddd8794371159d', 49370],
  ['compatibility/rc/parent-select-dialog-menu-snack-d61-menu-finite-source-v4.json', 'f8f9423c7dff2ffd5ee72fa812f137bb5db8e59a4b88b7c1868086e3bdb28777', 112277],
];
const RESTORED = ['compatibility/rc/parent-restored-select-dialog-test-source-v5.json', 'da132dcf22e68076a4378f5ed2bc3b67cfb4705764107530b40cfb6734b79186', 17761];
const TESTS = ['projects/ngx-material-legacy/legacy-select/select.spec.ts', 'projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts'];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const blob = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
const eq = Buffer.prototype.equals, apply = Reflect.apply;
const same = (a, b) => Buffer.isBuffer(b) && apply(eq, a, [b]);
const ref = (path, bytes) => ({path, sha256: hash(bytes), bytes: bytes.length});
const image = readFileSync(fileURLToPath(import.meta.url));
export const selectDialogFiniteLoadedImage = Object.freeze(ref(SELF, image));

function historical(root, commit, path) {
  assert.match(commit, /^[0-9a-f]{40}$/);
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')));
  Object.assign(env, {GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0'});
  return execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0', 'show', commit + ':' + path], {cwd: root, env, maxBuffer: 2 * 1024 * 1024});
}

function replay(row, before) {
  assert.equal(row.before.path, row.path);
  assert.equal(row.after.path, row.path);
  assert.deepEqual(ref(row.path, before), {path: row.path, sha256: row.before.sha256, bytes: row.before.bytes});
  assert.equal(blob(before), row.before.git_blob);
  let cursor = 0;
  const chunks = [];
  for (const edit of row.edits) {
    assert.deepEqual(Object.keys(edit).sort(), ['after', 'before', 'offset']);
    assert.ok(Number.isSafeInteger(edit.offset) && edit.offset >= cursor && edit.offset <= before.length);
    assert.equal(typeof edit.before, 'string');
    assert.equal(typeof edit.after, 'string');
    const old = Buffer.from(edit.before);
    assert.ok(same(before.subarray(edit.offset, edit.offset + old.length), old));
    chunks.push(before.subarray(cursor, edit.offset), Buffer.from(edit.after));
    cursor = edit.offset + old.length;
  }
  chunks.push(before.subarray(cursor));
  const after = Buffer.concat(chunks);
  assert.deepEqual(ref(row.path, after), {path: row.path, sha256: row.after.sha256, bytes: row.after.bytes});
  assert.equal(blob(after), row.after.git_blob);
  return after;
}

export function selectDialogFiniteSuccessor({root, read, line}) {
  assert.equal(line, 'main', 'select V6 source successor is main-only');
  assert.equal(typeof read, 'function');
  const physical = path => readEvidenceMember(root, path);
  const packagePath = 'projects/ngx-material-legacy/package.json', packageRaw = physical(packagePath);
  const version = JSON.parse(packageRaw).version;
  assert.equal(line, version.startsWith('21.') ? '21.x' : version.startsWith('22.') ? 'main' : null, 'wrong select line');
  assert.ok(same(physical(SELF), image), 'changed loaded select successor');
  const oldImage=physical(PREVIOUS[0]);assert.deepEqual(ref(PREVIOUS[0],oldImage),{path:PREVIOUS[0],sha256:PREVIOUS[1],bytes:PREVIOUS[2]},'changed historical select owner');
  const bound = [ref(SELF, image), ref(PREVIOUS[0],oldImage), ref(packagePath, packageRaw)];
  const packetAt = ([path, sha256, bytes]) => {
    const raw = physical(path);
    assert.deepEqual(ref(path, raw), {path, sha256, bytes}, 'changed select successor packet');
    bound.push({path, sha256, bytes});
    return JSON.parse(raw);
  };
  const packets = PACKETS.map(packetAt), [older, old, preceding, packet] = packets;
  const roles = ['finite-select-dialog-current-source-successor', 'finite-select-dialog-menu-current-source-successor', 'finite-select-dialog-menu-snack-current-source-successor', 'finite-select-dialog-menu-snack-d61-menu-current-source-successor'];
  for (const [index, item] of packets.entries()) {
    assert.equal(item.schema_version, 1);
    assert.equal(item.role, roles[index]);
    if (index) {
      const [path, sha256, bytes] = PACKETS[index - 1];
      assert.deepEqual(item.previous_packet, {path, sha256, bytes});
    }
  }
  assert.equal(packet.source_scope_only, true);
  assert.equal(packet.historical_programs_executed, false);
  assert.equal(packet.canonical_admission_granted, false);
  assert.equal(packet.g11_claim, 'not-passed');
  const rows = packet.branches[line].transitions, latest = packet.branches[line].d61_menu_transitions;
  assert.deepEqual(rows.map(x => x.path), ['projects/ngx-material-legacy/legacy-select/select.html', TESTS[0], 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-base.ts', 'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts', 'projects/ngx-material-legacy/legacy-menu/menu.spec.ts', 'projects/ngx-material-legacy/legacy-snack-bar/snack-bar-container.ts', 'projects/ngx-material-legacy/legacy-snack-bar/internal/snack-bar-base.ts', 'projects/ngx-material-legacy/legacy-snack-bar/snack-bar.spec.ts']);
  assert.deepEqual(rows.slice(0, 3), older.branches[line].transitions);
  assert.deepEqual(rows.slice(0, 5), old.branches[line].transitions);
  assert.deepEqual(rows, preceding.branches[line].transitions);
  assert.deepEqual(latest.map(x => x.path), ['projects/ngx-material-legacy/legacy-dialog/internal/dialog-base.ts', TESTS[1], 'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts', 'projects/ngx-material-legacy/legacy-menu/menu.spec.ts']);
  for (const next of latest) {
    const prior = rows.find(row => row.path === next.path);
    if (prior) assert.deepEqual(next.before, prior.after);
  }
  const rendered = new Map();
  for (const row of [...rows, ...latest]) rendered.set(row.path, replay(row, historical(root, row.source_parent, row.path)));
  const effective = rows.map(row => ({...row, after: latest.find(item => item.path === row.path)?.after ?? row.after})).concat(latest.filter(next => !rows.some(row => row.path === next.path)));
  const intermediates = [...latest.map(row => row.before)];
  // Accept only the frozen v4 shape or the exact paired, reviewed test restorations.
  // Git programs are never loaded; their file bytes are comparison inputs to replay.
  if (TESTS.some(path => hash(physical(path)) !== effective.find(row => row.path === path).after.sha256)) {
    const restored = packetAt(RESTORED);
    assert.equal(restored.schema_version, 1);
    assert.equal(restored.role, 'finite-restored-select-dialog-test-source-v5');
    assert.equal(restored.source_scope_only, true);
    assert.equal(restored.historical_programs_executed, false);
    assert.equal(restored.canonical_admission_granted, false);
    assert.equal(restored.g11_claim, 'not-passed');
    const [path, sha256, bytes] = PACKETS[3];
    assert.deepEqual(restored.prior_packet, {path, sha256, bytes});
    const branch = restored.branches[line];
    assert.deepEqual(branch.repairs.map(row => row.path), TESTS);
    for (const row of branch.repairs) {
      const prior = effective.find(item => item.path === row.path);
      assert.deepEqual(row.before, prior.after);
      const after = replay(row, rendered.get(row.path));
      assert.ok(same(after, historical(root, row.after_source_parent, row.path)), 'restored test Git source mismatch');
      intermediates.push(prior.after);
      prior.after = row.after;
      rendered.set(row.path, after);
    }
    assert.deepEqual(branch.receipts.map(row => row.path), ['compatibility/rc/parent-input-select-historical-repair-v1.json', 'compatibility/rc/parent-four-historical-fixture-repairs-v1.json']);
    const receipts = branch.receipts.map(row => packetAt([row.path, row.sha256, row.bytes]));
    const key = line === '21.x' ? '21' : 'main';
    assert.equal(receipts[0].proposal_manifest.lines[key].original_spec_sha256.select, branch.repairs[0].before.sha256);
    assert.equal(receipts[0].proposal_manifest.lines[key].patched_spec_sha256.select, branch.repairs[0].after.sha256);
    assert.equal(receipts[1].source_afterimages[key][TESTS[1]], branch.repairs[1].after.sha256);
  }
  if (line === 'main') {
    const next=packetAt(NEXT);
    assert.equal(next.schema_version,1);assert.equal(next.role,'finite-select-dialog-menu-reviewed-repair-source-v6');
    assert.equal(next.source_scope_only,true);assert.equal(next.historical_programs_executed,false);assert.equal(next.canonical_admission_granted,false);assert.equal(next.g11_claim,'not-passed');
    assert.deepEqual(next.previous_packet,{path:RESTORED[0],sha256:RESTORED[1],bytes:RESTORED[2]});
    const expectedCommits=[
      {commit:'4e605d28d6cbb0a321bc42e97a326f0d8b745649',parent:'33d7d9e31fd96cbfa6c4e1f592c0bade985c0878',product_paths:['projects/ngx-material-legacy/legacy-core/option/optgroup-base.ts','projects/ngx-material-legacy/legacy-select/internal/select-base.ts',TESTS[0]]},
      {commit:'b4f75d6044a61e28504afd9a018fdaf7dd2ca4b4',parent:'4e605d28d6cbb0a321bc42e97a326f0d8b745649',product_paths:['projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts','projects/ngx-material-legacy/legacy-menu/menu.spec.ts']},
    ];
    assert.deepEqual(next.commits,expectedCommits);assert.equal(next.line,'main');
    const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>!key.startsWith('GIT_')));Object.assign(env,{GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'});
    const git=(args)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,maxBuffer:2*1024*1024});
    for(const c of expectedCommits){assert.equal(git(['rev-parse',c.commit+'^']).toString().trim(),c.parent);assert.deepEqual(git(['diff-tree','--no-commit-id','--name-only','-r',c.commit,'--','projects/ngx-material-legacy']).toString().trim().split('\n'),c.product_paths);assert.doesNotThrow(()=>git(['merge-base','--is-ancestor',c.commit,'HEAD']));}
    assert.deepEqual(next.repairs.map(row=>row.path),[TESTS[0],'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts','projects/ngx-material-legacy/legacy-menu/menu.spec.ts']);
    for(const row of next.repairs){const prior=effective.find(item=>item.path===row.path);assert.ok(prior);assert.deepEqual(row.before,prior.after);const predecessor=rendered.get(row.path);assert.ok(same(predecessor,historical(root,row.source_parent,row.path)),'repair Git predecessor mismatch');const after=replay(row,predecessor);assert.ok(same(after,historical(root,row.after_source_parent,row.path)),'repair Git afterimage mismatch');intermediates.push(prior.after);prior.after=row.after;rendered.set(row.path,after);}
  }
  const current=packetAt(['compatibility/rc/parent-main-select-menu-sass-source-v7.json','89b1fef2400ea55ed50d51ba6b29eb19421b1a835670206d1091b826a020e1de',308087]);
  assert.equal(current.schema_version,1);assert.equal(current.role,'finite-select-dialog-menu-current-sass-source-v7');assert.equal(current.line,'main');assert.equal(current.source_scope_only,true);assert.equal(current.historical_programs_executed,false);assert.equal(current.canonical_admission_granted,false);assert.equal(current.g11_claim,'not-passed');assert.deepEqual(current.prior_packet,{path:NEXT[0],sha256:NEXT[1],bytes:NEXT[2]});
  assert.equal(current.predecessor_commit,'8baa761eca624c9d71293c3d31750a2b3fdeebf0');assert.equal(current.source_commit,'767bcbcc484722759f667dbe709ade31f5040b82');
  const env=Object.fromEntries(Object.entries(process.env).filter(([key])=>!key.startsWith('GIT_')));Object.assign(env,{GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'});const git=(...args)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env});git('merge-base','--is-ancestor',current.predecessor_commit,current.source_commit);git('merge-base','--is-ancestor',current.source_commit,'HEAD');
  assert.deepEqual(current.reviews.map(x=>x.path),['compatibility/rc/parent-main-option-disabled-notification-review-v1.json','compatibility/rc/parent-main-menu-item-di-ownership-review-v1.json','compatibility/rc/parent-main-menu-empty-motion-integration-review-v1.json']);for(const r of current.reviews){assert.deepEqual(ref(r.path,physical(r.path)),r);bound.push({...r});}
  assert.deepEqual(current.repairs.map(r=>r.path),[TESTS[0],'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts','projects/ngx-material-legacy/legacy-menu/menu.spec.ts']);for(const row of current.repairs){const prior=effective.find(x=>x.path===row.path);assert.deepEqual(prior.after,row.before);const before=rendered.get(row.path);assert.ok(same(before,historical(root,current.predecessor_commit,row.path)));const after=replay(row,before);assert.ok(same(after,historical(root,current.source_commit,row.path)));intermediates.push(prior.after);prior.after=row.after;rendered.set(row.path,after);}
  const escape=packetAt(['compatibility/rc/parent-main-select-escape-lifecycle-source-v8.json','89a81bbb9be8e64013f285abcab1532b88617e6c0bca6d9c653978d5fd85e701',7559]);
  assert.equal(escape.schema_version,1);assert.equal(escape.role,'finite-main-select-escape-lifecycle-source-v8');assert.equal(escape.line,'main');assert.equal(escape.source_scope_only,true);assert.equal(escape.historical_programs_executed,false);assert.equal(escape.canonical_admission_granted,false);assert.equal(escape.g11_claim,'not-passed');
  assert.deepEqual(escape.previous_packet,{path:'compatibility/rc/parent-main-select-menu-sass-source-v7.json',sha256:'89b1fef2400ea55ed50d51ba6b29eb19421b1a835670206d1091b826a020e1de',bytes:308087});
  assert.equal(escape.commit,'5afaffe9dabb7a2e314b73b7e535a718edef70dc');assert.equal(escape.parent,'92c2af0c41c4c89408f807a5c1d697dda5b48f09');
  assert.deepEqual(escape.product_paths,['projects/ngx-material-legacy/legacy-select/internal/select-base.ts',TESTS[0]]);
  assert.equal(git('rev-list','--parents','-n','1',escape.commit).toString().trim(),escape.commit+' '+escape.parent);
  assert.deepEqual(git('diff-tree','--no-commit-id','--name-only','-r',escape.commit,'--','projects/ngx-material-legacy').toString().trim().split('\n'),escape.product_paths);
  git('merge-base','--is-ancestor',current.source_commit,escape.parent);git('merge-base','--is-ancestor',escape.commit,'HEAD');
  const repair=escape.repair;assert.equal(repair.path,TESTS[0]);const prior=effective.find(x=>x.path===repair.path);assert.deepEqual(prior.after,repair.before);
  const before=rendered.get(repair.path);assert.ok(same(before,historical(root,escape.parent,repair.path)),'Escape Git predecessor mismatch');
  const after=replay(repair,before);assert.ok(same(after,historical(root,escape.commit,repair.path)),'Escape Git afterimage mismatch');
  intermediates.push(prior.after);prior.after=repair.after;rendered.set(repair.path,after);
  const mode=packetAt(['compatibility/rc/parent-main-menu-animation-mode-source-v8.json','90f925b318983f5211a7201d01f8e9a5e4af305119b81b0775dc6ffa5f0b1f9f',2437]);
  assert.equal(mode.schema_version,1);assert.equal(mode.role,'finite-main-menu-animation-mode-source-v8');assert.equal(mode.line,'main');assert.equal(mode.source_scope_only,true);assert.equal(mode.historical_programs_executed,false);assert.equal(mode.canonical_admission_granted,false);assert.equal(mode.g11_claim,'not-passed');
  assert.equal(mode.commit,'ceb5ab6ff0b910436768384a622299f4b01d2da3');assert.equal(mode.parent,'c72d0ed6b9bbb918eb08b4c4efb37bcf89894707');assert.equal(git('rev-list','--parents','-n','1',mode.commit).toString().trim(),mode.commit+' '+mode.parent);
  git('merge-base','--is-ancestor',current.source_commit,mode.parent);git('merge-base','--is-ancestor',mode.commit,'HEAD');
  const menu=mode.repair;assert.equal(menu.path,'projects/ngx-material-legacy/legacy-menu/menu.spec.ts');const menuPrior=effective.find(x=>x.path===menu.path);assert.deepEqual(menuPrior.after,menu.before);
  const menuBefore=rendered.get(menu.path);assert.ok(same(menuBefore,historical(root,mode.parent,menu.path)),'menu mode Git predecessor mismatch');
  const menuAfter=replay(menu,menuBefore);assert.ok(same(menuAfter,historical(root,mode.commit,menu.path)),'menu mode Git afterimage mismatch');
  intermediates.push(menuPrior.after);menuPrior.after=menu.after;rendered.set(menu.path,menuAfter);
  const positioning = mainSelectPositioningTestSource(root);
  if (positioning) {
    const {transition,refs} = positioning;
    const previous = effective.find(row => row.path === transition.path);
    assert.deepEqual(ref(transition.path,rendered.get(transition.path)),transition.before);
    const {before, current, ref: currentRef} = currentSelectModalTestSource({physical, git: args => git(...args)});
    assert.deepEqual(ref(transition.path,before),transition.after);
    intermediates.push(previous.after,transition.after);
    previous.after = {...currentRef,git_blob:blob(current)};
    rendered.set(transition.path,current);
    bound.push(...refs.filter(row=>row.path!==transition.path));
  }
  const dialogPath = TESTS[1];
  const dialogCommit = '028e2e0476d38b714d5b12fd691bc195aa41476d';
  const dialogParent = '57c10b738d545551ad6cd6088d449f9d04b90df7';
  const dialogHistory = git('log', '--format=%H', 'HEAD', '--', dialogPath).toString().trim().split('\n');
  if (dialogHistory.includes(dialogCommit)) {
    assert.equal(git('rev-list', '--parents', '-n', '1', dialogCommit).toString().trim(),
      dialogCommit + ' ' + dialogParent);
    assert.equal(git('log', '--format=%H', dialogParent + '..HEAD', '--', dialogPath).toString().trim(), dialogCommit);
    assert.equal(git('diff', '--name-only', '--no-renames', dialogParent, dialogCommit).toString().trim(), dialogPath);
    const before = historical(root, dialogParent, dialogPath);
    const after = historical(root, dialogCommit, dialogPath);
    assert.ok(same(rendered.get(dialogPath), before));
    assert.deepEqual(ref(dialogPath, after), {path: dialogPath,
      sha256: 'd061329c48e4ca089fadb060d60d3e780f28a5c4ec6008ab818ccfd2168f9eb7', bytes: 100736});
    const previous = effective.find(row => row.path === dialogPath);
    intermediates.push(previous.after);
    previous.after = {...ref(dialogPath, after), git_blob: blob(after)};
    rendered.set(dialogPath, after);
  }
  const menuCancelCommit = 'a8f6c6b080bf79974a00b2320d059882349ff83c';
  const menuCancelParent = 'edbb6d0caa48c78f8c9b3cb0b438dd9e4d7543f4';
  const menuTip = git('log','-1','--format=%H','HEAD','--',menu.path).toString().trim();
  if (menuTip === lazyMenuTimingCommit || menuTip === menuCancelCommit) {
    const menuPaths = ['projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts', menu.path];
    for (const path of menuPaths) {
      // Once the cancellation change follows it, the lazy spec step is checked at that change's parent.
      const superseded = path === menu.path && menuTip === menuCancelCommit;
      const context = superseded ? {
        physical: name => name === path ? historical(root,menuCancelParent,name) : physical(name),
        git: args => git(...args.map(arg => arg.replace(/(^|\.\.)HEAD$/, '$1' + menuCancelParent))),
      } : {physical,git:args=>git(...args)};
      const transition = lazyMenuSourceTransition(context,path);
      assert.equal(transition.source_commit,lazyMenuTimingCommit);
      assert.ok(same(rendered.get(path),transition.old));
      const previous = effective.find(row=>row.path===path);
      assert.deepEqual(ref(path,transition.old),transition.before);
      intermediates.push(previous.after);
      previous.after = {...transition.after,git_blob:blob(transition.current)};
      rendered.set(path,transition.current);
    }
    bound.push({...lazyMenuSourcePacket});
  }
  if (menuTip === menuCancelCommit) {
    assert.equal(git('rev-list','--parents','-n','1',menuCancelCommit).toString().trim(),
      menuCancelCommit + ' ' + menuCancelParent);
    assert.equal(git('log','--format=%H',lazyMenuTimingCommit + '..HEAD','--',menu.path).toString().trim(), menuCancelCommit);
    assert.deepEqual(git('diff','--name-only','--no-renames',menuCancelParent,menuCancelCommit).toString().trim().split('\n'),
      ['projects/ngx-material-legacy/legacy-menu/menu.html',menu.path]);
    const before = historical(root,menuCancelParent,menu.path), after = historical(root,menuCancelCommit,menu.path);
    assert.ok(same(rendered.get(menu.path),before),'menu cancellation Git predecessor mismatch');
    assert.deepEqual(ref(menu.path,after),{path:menu.path,
      sha256:'8470b5925bc198bc27bd158bb04cdb2303c6377e59f9e19c208f85389cca6172',bytes:147054});
    const previous = effective.find(row => row.path === menu.path);
    intermediates.push(previous.after);
    previous.after = {...ref(menu.path,after),git_blob:blob(after)};
    rendered.set(menu.path,after);
  }
  bound.push(...effective.map(row => ({path: row.path, sha256: row.after.sha256, bytes: row.after.bytes})));
  assert.equal(new Set(bound.map(row => row.path)).size, bound.length);
  let active = false, nestedAttempt = false;
  const idle = () => {
    if (active) { nestedAttempt = true; assert.fail('reentrant select successor consumption'); }
  };
  const sweep = () => {
    for (const row of bound) assert.deepEqual(ref(row.path, physical(row.path)), row, 'changed physical select successor ' + row.path);
    assert.ok(same(physical(SELF), image), 'changed loaded select successor');
  };
  const consume = () => {
    sweep();
    for (const row of bound) {
      const before = physical(row.path);
      assert.deepEqual(ref(row.path, before), row);
      assert.ok(same(before, read(row.path)), 'nonphysical select successor ' + row.path);
      assert.ok(same(before, physical(row.path)), 'select successor changed during callback ' + row.path);
    }
    assert.equal(nestedAttempt, false, 'reentrant select successor consumption');
    sweep();
  };
  const assertCurrent = () => {
    idle(); active = true; nestedAttempt = false;
    try { consume(); } finally { active = false; }
  };
  const select = (incoming, side) => {
    idle();
    if (incoming === null || typeof incoming !== 'object') return null;
    assert.equal(types.isProxy(incoming), false, 'reference must not be a proxy');
    const descriptors = Object.getOwnPropertyDescriptors(incoming);
    if (!Object.hasOwn(descriptors, 'path')) return null;
    assert.ok(Object.hasOwn(descriptors.path, 'value'), 'reference path must be data');
    assert.equal(typeof descriptors.path.value, 'string');
    const row = effective.find(item => item.path === descriptors.path.value);
    // An unowned plain path consumes no reference. Data descriptors cannot
    // invoke supplied getters or proxy traps while determining ownership.
    if (!row) return null;
    for (const descriptor of Object.values(descriptors)) assert.ok(Object.hasOwn(descriptor, 'value'), 'reference must contain data properties');
    const value = Object.fromEntries(Object.entries(descriptors).map(([key, descriptor]) => [key, descriptor.value]));
    active = true; nestedAttempt = false;
    try {
      sweep();
      assert.deepEqual(Object.keys(value).sort(), value.bytes === undefined ? ['path', 'sha256'] : ['bytes', 'path', 'sha256']);
      assert.equal(typeof value.sha256, 'string');
      if (value.bytes !== undefined) assert.ok(Number.isSafeInteger(value.bytes));
      const expected = [row.before, ...intermediates.filter(item => item.path === row.path), row.after].find(candidate => candidate.sha256 === value.sha256);
      assert.ok(expected, 'unknown select predecessor');
      if (value.bytes !== undefined) assert.equal(value.bytes, expected.bytes);
      const result = {path: row.path, sha256: row[side].sha256, ...(value.bytes === undefined ? {} : {bytes: row[side].bytes})};
      consume();
      assert.deepEqual(Object.getOwnPropertyDescriptors(incoming), descriptors, 'select reference mutated during source callback');
      return result;
    } finally { active = false; }
  };
  assertCurrent();
  return {bound: structuredClone(bound), qualify: incoming => select(incoming, 'after'), historicalReference: incoming => select(incoming, 'before'), assertCurrent, assertPhysical: () => {idle(); sweep();}};
}
