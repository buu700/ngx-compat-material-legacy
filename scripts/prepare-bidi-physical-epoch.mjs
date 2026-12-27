/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Read-only provisional census. This never admits a source change or writes DATA. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {lstatSync,readFileSync,readdirSync,realpathSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {mainTooltipRoutingSource} from './tooltip-material16-routing-epoch.mjs';
import {currentMainFormFieldPeerStateSource} from './current-main-form-field-peer-state-source.mjs';
import {lazyMenuSourceTransition} from './main-lazy-menu-historical-source.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),base='7e9ecb0a8fe31d44c1f37b8a509fc58c6ab705ad';
const pinsPath='scripts/bidi-physical-pins.json',expectedPins='fc4f859358f0d2de44677ef377ddfed9b79e1d2a6557582b1ade7aa8b51b87ef';
const hash=b=>createHash('sha256').update(b).digest('hex'),blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const env={...process.env,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'};
for(const k of ['GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_COMMON_DIR','GIT_OBJECT_DIRECTORY','GIT_ALTERNATE_OBJECT_DIRECTORIES','GIT_CONFIG_COUNT','GIT_CONFIG_PARAMETERS','GIT_NAMESPACE','GIT_REPLACE_REF_BASE','GIT_EXEC_PATH','GIT_SHALLOW_FILE'])delete env[k];
const git=(...args)=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,maxBuffer:32*1024*1024});
// Fetch fresh Git objects once per observation, not from a prior transaction.
function batchBlobs(ids){const unique=[...new Set(ids)],input=Buffer.from(unique.join('\n')+'\n');const raw=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','cat-file','--batch'],{cwd:root,env,input,maxBuffer:64*1024*1024}),out=new Map();let pos=0;for(const expected of unique){const end=raw.indexOf(10,pos);assert.ok(end>=0,'missing Git object header');const [id,kind,sizeText]=raw.subarray(pos,end).toString().split(' '),size=Number(sizeText);assert.equal(id,expected);assert.equal(kind,'blob');assert.ok(Number.isSafeInteger(size)&&size>=0);const value=raw.subarray(end+1,end+1+size);assert.equal(value.length,size);assert.equal(raw[end+1+size],10);assert.equal(blob(value),id);out.set(id,Buffer.from(value));pos=end+size+2;}assert.equal(pos,raw.length);return out;}
function physical(p){let q=root;for(const part of p.split('/')){assert.ok(part&&part!=='.'&&part!=='..'&&part!=='.git');q=join(q,part);const s=lstatSync(q);assert.ok(!s.isSymbolicLink(),'linked source '+p);}assert.ok(lstatSync(q).isFile(),'not a file '+p);return readFileSync(q);}
const wrapperCommit = '89acf6a955c6c026f449486b69894b76d8515825';
const wrapperParent = '0ded8e52b799acfe2575468004d9259552ccbc02';
const retainedTest = {
  path: 'tests/test_bidi_module_public.py',
  parent: '166b8a6298a7126250d7cddbca0048780c46fb14',
  commit: '3f710d608556e3984d475b577140f9d41dc9b320',
  sha256: '9ecf8d0fa8a95c6f7b6e9169bd8b87ccb7043dca421c7c0c4c8862ee7800afae',
};
const wrapperMembers = [
  {
    path: 'tests/bidi_module_public_probe.mjs',
    previous: '3a2318dcdd25d379a40b525a3a005d09ed7b31ec84e972dd55928ef64c544fd3',
    current: '7a6bafc7c82da2f1425f965cdecc1a67104de6263bd8211bbbd6f1a51e9cbabb',
  },
  {
    path: 'tests/test_bidi_module_public.py',
    previous: 'e30990e27e26489b3b4df01588d4abad5eacfd4cb0e974f78f40ce46bd7a6b6e',
    current: '3a863a8fcb388f8c5ec8bd6b3d972bf834daedac70a0ff7d8e1f2935348e9087',
  },
  {
    path: 'tests/common-module-evidence/current-bidi-retained-source.mjs',
    previous: null,
    current: '517ee1c71bd4a27ae4600d5e8159fd5ba808b7473529c5bdeea76aacac2d00bf',
  },
];

/** Return the original wrapper images for historical comparisons after checking the live wrapper. */
export function bidiWrapperPredecessors() {
  const historical = new Map();
  try {
    git('merge-base', '--is-ancestor', wrapperCommit, 'HEAD');
  } catch (error) {
    if (error.status === 1) return historical;
    throw error;
  }
  assert.equal(git('rev-list', '--parents', '-n', '1', wrapperCommit).toString().trim(),
    `${wrapperCommit} ${wrapperParent}`);
  const retainedHistory = git('log', '--format=%H', `${wrapperCommit}..HEAD`, '--', retainedTest.path)
    .toString().trim();
  for (const {path, previous, current} of wrapperMembers) {
    const committed = git('show', `${wrapperCommit}:${path}`);
    assert.equal(hash(committed), current, 'unregistered committed Bidi wrapper ' + path);
    let live = committed;
    if (path === retainedTest.path && retainedHistory) {
      assert.equal(retainedHistory, retainedTest.commit, 'unregistered Bidi test history');
      assert.equal(git('rev-list', '--parents', '-n', '1', retainedTest.commit).toString().trim(),
        `${retainedTest.commit} ${retainedTest.parent}`);
      assert.deepEqual(git('show', `${retainedTest.parent}:${path}`), committed);
      live = git('show', `${retainedTest.commit}:${path}`);
      assert.equal(hash(live), retainedTest.sha256, 'unregistered retained Bidi test');
    }
    assert.deepEqual(physical(path), live, 'changed physical Bidi wrapper ' + path);
    if (previous === null) {
      assert.equal(git('ls-tree', wrapperParent, '--', path).length, 0);
    } else {
      const before = git('show', `${wrapperParent}:${path}`);
      assert.equal(hash(before), previous, 'Bidi wrapper predecessor changed ' + path);
      historical.set(path, before);
    }
  }
  return historical;
}
function tree(commit, paths) {
  const args = paths ? ['-z', commit, '--', ...paths] : ['-rz', commit, '--', 'projects/ngx-material-legacy'];
  const members = new Map();
  for (const line of git('ls-tree', ...args).toString('utf8').split('\0').filter(Boolean)) {
    const [meta, path] = line.split('\t');
    if (!path.endsWith('.ts') || path.endsWith('.spec.ts')) continue;
    const [mode, kind, id] = meta.split(' ');
    assert.equal(kind, 'blob');
    assert.equal(mode, '100644');
    assert.ok(!members.has(path));
    members.set(path, id);
  }
  return members;
}
function physicalPaths(){const files=[];const visit=p=>{for(const e of readdirSync(join(root,p),{withFileTypes:true})){if(e.name==='node_modules')continue;const q=p+'/'+e.name;assert.ok(!e.isSymbolicLink(),'linked product route '+q);if(e.isDirectory())visit(q);else{assert.ok(e.isFile(),'non-file product '+q);if(q.endsWith('.ts')&&!q.endsWith('.spec.ts'))files.push(q);}}};visit('projects/ngx-material-legacy');return files.sort();}
function classification(snapshot){const graph=[],bidi=[],core=[];for(const [p,b]of snapshot){const s=b.toString('utf8');if(/\b(?:BidiModule|MatCommonModule|MatLegacyCommonModule)\b/.test(s))graph.push(p);if(s.includes('@angular/cdk/bidi'))bidi.push(p);if(s.includes('@ngx-compat/material-legacy/legacy-core'))core.push(p);}return {graph:graph.sort(),bidi:bidi.sort(),core:core.sort()};}
const retainedEpoch='f9aac126ea70fd83731b62305c07fdb993aa3334';

/** Authenticate the physical successors of the retained Bidi census. */
export function bidiProductSuccessors() {
 const formPath='projects/ngx-material-legacy/legacy-form-field/form-field.ts';
 const formCommit='fb4395c867538ab9bbe01c4b7eaf00b77008d49a';
 const labelCommit='ddc0f75cf2fcd47845529cb29b39e7b6d9225177';
 const controlCommit='21fc54a5bad48d416edd8bfbbae4f1c92088ee77';
 const form=currentMainFormFieldPeerStateSource(root);
 const controlReceiptPath='compatibility/rc/qualification/main-current-autocomplete-control-value-roles-v1.json';
 const controlReceiptBytes=physical(controlReceiptPath);
 assert.equal(hash(controlReceiptBytes),'a8366c45d1367fd0be59389c7e13c8bcaca31fafe7996febf67a3e9e1d87b80c');
 const control=JSON.parse(controlReceiptBytes);
 const controlPath='projects/ngx-material-legacy/legacy-autocomplete/internal/autocomplete-trigger-base.ts';
 assert.equal(control.source_before.path,controlPath);
 assert.equal(control.source_after.path,controlPath);
 const changes=[
  {
   path:formPath,commits:[formCommit,labelCommit,controlCommit],
   before:form.getTransition(formPath).before,after:form.getCurrent(formPath),
  },
  {before:control.source_before,after:control.source_after,path:controlPath,commits:[control.source_commit]},
  {
   path:'projects/ngx-material-legacy/legacy-dialog/dialog-content-directives.ts',
   commits:['abfd4bfaff79cdd4685a070376e9945629534a40'],
   before:{sha256:'07b539ec15bdf207e3db563651f2c0e4875bb63f44f90963c304ca0dcc6eac2a'},
   after:{sha256:'c04d65e32ec9bc90c92d6208458617b0d9ce215bd915cbbcbf0aac28fe7cb26d'},
  },
  {
   path:'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts',
   commits:['e66e6ea437df774b07051f6636155e41fdea8679'],
   before:{sha256:'1e48dbcc48eb84b84f7721802d9d2d52549b5efe3fb1662c2f5045fd7a7c3c8e'},
   after:{sha256:'9108cc71d86cbcf207886d99259dbc4ac8c7766d02305d19641da3f52a9f4bd8'},
  },
  {
   path:'projects/ngx-material-legacy/legacy-dialog/internal/dialog-initial-focus.ts',
   commits:['e66e6ea437df774b07051f6636155e41fdea8679'],
   before:{sha256:'c63b9af0076ce1ae261c0e8529b4c0f496c2b42b3b6edf1e270b3217fdea44e1'},
   after:{sha256:'f76cb1c58f73a4c00d57f6e92278e339dd1739e4f27a794790a8e74f8c0bec0f'},
  },
  {
   path:'projects/ngx-material-legacy/legacy-select/internal/select-base.ts',
   commits:['45becbfb70ec9b599f8d2fd7e63fd25c87cec678'],
   before:{sha256:'66e8e28ad78a5bf18cb2563f95fe8df48be821dddc9e124d13fe821ef0734c00'},
   after:{sha256:'3e7d77991fbef900e0e21feaa6b7a3943fc6cc7bf583bfa19cf60ad83f3367de'},
  },
 ];
 const menuPath='projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts';
 if(git('log','-1','--format=%H',retainedEpoch+'..HEAD','--',menuPath).toString().trim()){
  const menu=lazyMenuSourceTransition({physical,git:args=>git(...args)},menuPath);
  changes.push({path:menuPath,commits:[menu.source_commit],before:menu.before,after:menu.after});
 }
 // Keep the retirement census at f9. Qualify the two later motion
 // edits only for unchanged Bidi and common-module classifications.
 const motionBytes=physical('compatibility/rc/a11y-caller-current-source-continuation-main-v5.json');
 assert.equal(hash(motionBytes),'c638899b112ab4d2da5756ca87f8383671ce00e9377ad41fee3c3fd1131c2beb');
 const motion=JSON.parse(motionBytes);
 assert.equal(motion.line,'main');
 assert.equal(motion.role,'a11y-current-pseudo-checkbox-motion-source-successor');
 assert.deepEqual(motion.transitions.map(row=>row.before.path),[
  'projects/ngx-material-legacy/legacy-core/internal/legacy-animations.ts',
  'projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts',
 ]);
 for(const {before,after,commits} of motion.transitions) {
  assert.equal(before.path,after.path);
  assert.equal(commits.at(-1),motion.source_commit);
  changes.push({path:before.path,commits,before,after});
 }
 for(const {path,commits,before,after} of changes) {
  assert.equal(git('log','--reverse','--format=%H',retainedEpoch+'..HEAD','--',path).toString().trim(),commits.join('\n'));
  assert.equal(hash(git('show',commits[0]+'^:'+path)),before.sha256);
  assert.equal(hash(git('show',commits.at(-1)+':'+path)),after.sha256);
  assert.equal(hash(git('show',retainedEpoch+':'+path)),before.sha256);
  assert.equal(hash(physical(path)),after.sha256);
 }
 return changes;
}

export function inspectBidiEpoch({target,requireHead=true}={}){
assert.match(target??'',/^[0-9a-f]{40}$/);
assert.equal(realpathSync(root),root,'linked root');const anchor=lstatSync(root),head=git('rev-parse','HEAD').toString().trim();if(requireHead)assert.equal(head,target,'target differs from actual HEAD');else git('merge-base','--is-ancestor',target,head);git('merge-base','--is-ancestor',base,target);
const pinBytes=physical(pinsPath);assert.equal(hash(pinBytes),expectedPins,'historic pins changed');const pins=JSON.parse(pinBytes);assert.equal(pins.product_ts_source_commit,base);
const old=tree(base),next=tree(target);assert.equal(old.size,510);assert.deepEqual([...old.keys()].sort(),Object.keys(pins.product_ts_snapshot).sort(),'historic product membership changed');assert.deepEqual([...next.keys()].sort(),[...old.keys()].sort(),'unreviewed product membership transition');
assert.deepEqual(physicalPaths(),[...next.keys()].sort(),'current product physical membership');
const historical=new Map(),current=new Map(),oldDigests={},newDigests={},objects=batchBlobs([...old.values(),...next.values()]);
for(const [p,id]of old){const b=objects.get(id);assert.equal(blob(b),id);assert.equal(hash(b),pins.product_ts_snapshot[p],'historic source mismatch '+p);historical.set(p,b);oldDigests[p]=hash(b);}
// This retained census keeps its original cut and observes the later physical Tooltip
// source separately. Its Bidi and common-module footprints must match that cut.
const retained = !requireHead && target === retainedEpoch;
const routing = retained ? mainTooltipRoutingSource(root) : null;
const tooltip = routing?.transitions[0];
const successors = new Map((retained ? [...(tooltip ? [tooltip] : []), ...bidiProductSuccessors()] : [])
  .map(row => [row.path,row]));
for (const [p,id] of next) {
 const live=physical(p);
 const committed=objects.get(id);
 const successor=successors.get(p);
 if (successor) {
  assert.equal(hash(committed),successor.before.sha256);
  assert.equal(hash(live),successor.after.sha256);
  assert.deepEqual(classification(new Map([[p,live]])),classification(new Map([[p,committed]])));
  current.set(p,committed);
  newDigests[p]=hash(committed);
 } else {
  assert.equal(blob(live),id,'physical differs from committed source '+p);
  assert.equal(hash(live),hash(committed));
  current.set(p,live);
  newDigests[p]=hash(live);
 }
}
const oldClasses=classification(historical),newClasses=classification(current);assert.deepEqual(oldClasses.graph,pins.graph_census);assert.deepEqual(oldClasses.bidi,pins.bidi_import_census);assert.deepEqual(oldClasses.core,pins.core_import_census);
const all=[...new Set([...old.keys(),...next.keys()])].sort(),changed=all.filter(p=>old.get(p)!==next.get(p));
const parents = new Map();
const trees = new Map([[base, old], [target, next]]);
const historicalObjects = new Set();
const entry = (commit, path) => {
  if (!trees.has(commit)) trees.set(commit, tree(commit, changed));
  const id = trees.get(commit).get(path) ?? null;
  if (id !== null) historicalObjects.add(id);
  return id;
};
const histories = changed.map(path => {
  const commits = git('log', '--format=%H', '--reverse', base + '..' + target, '--', path)
    .toString().trim().split('\n').filter(Boolean);
  assert.ok(commits.length, 'missing per-path history ' + path);
  let last = old.get(path) ?? null;
  const history = commits.map(commit => {
    if (!parents.has(commit)) {
      const ancestry = git('rev-list', '--parents', '-n', '1', commit).toString().trim().split(' ');
      assert.equal(ancestry.length, 2, 'merge requires explicit review ' + path);
      assert.equal(ancestry[0], commit);
      parents.set(commit, ancestry[1]);
    }
    const parent = parents.get(commit);
    const before = entry(parent, path);
    const after = entry(commit, path);
    assert.equal(before, last, 'non-contiguous history ' + path);
    assert.notEqual(before, after, 'empty transition ' + path);
    last = after;
    return {commit, parent, before, after};
  });
  assert.equal(last, next.get(path) ?? null, 'last image does not match source cut ' + path);
  return {path, history};
});
const historicalBodies = historicalObjects.size ? batchBlobs([...historicalObjects]) : new Map();
const blobReference = id => {
  if (id === null) return null;
  const bytes = historicalBodies.get(id);
  return {blob: id, sha256: hash(bytes), bytes: bytes.length};
};
const transitions = histories.map(({path, history}) => ({
  path,
  was_bidi_pinned: Object.hasOwn(pins.graph_and_evidence, path),
  history: history.map(({commit, parent, before, after}) => ({
    commit, parent, before: blobReference(before), after: blobReference(after),
  })),
  source_semantic_review: 'required; identity census does not assess behavior',
}));
const wrapperBefore = bidiWrapperPredecessors();
for(const [p,expected]of Object.entries(pins.graph_and_evidence)){if(old.has(p)){assert.equal(oldDigests[p],expected,'old graph preimage mismatch '+p);}else assert.equal(hash(wrapperBefore.get(p) ?? physical(p)),expected,'non-product evidence changed '+p);}
assert.deepEqual(physicalPaths(),[...next.keys()].sort(),'late product membership changed');
for(const [p,b]of current)assert.equal(hash(physical(p)),successors.get(p)?.after.sha256??hash(b),'late physical change '+p);
routing?.assertCurrent();
assert.equal(git('rev-parse','HEAD').toString().trim(),head,'HEAD changed during census');assert.equal(realpathSync(root),root);assert.equal(lstatSync(root).dev,anchor.dev);assert.equal(lstatSync(root).ino,anchor.ino);assert.equal(hash(physical(pinsPath)),expectedPins);
return {schema_version:1,role:'provisional-bidi-product-source-identity-census-not-qualification',old_source:base,current_source:target,old_tree:git('rev-parse',base+'^{tree}').toString().trim(),current_tree:git('rev-parse',target+'^{tree}').toString().trim(),pins:{path:pinsPath,sha256:expectedPins},old_members:old.size,current_members:next.size,old_snapshot:oldDigests,current_snapshot:newDigests,old_census:oldClasses,current_census:newClasses,transitions,limits:['Manual independent per-path source review required before any immutable DATA or pin is created.','No current Bidi, NgModule, runtime, artifact or G11 qualification.']};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){assert.equal(process.argv.length,3,'usage: node scripts/prepare-bidi-physical-epoch.mjs <full-committed-HEAD>');console.log(JSON.stringify(inspectBidiEpoch({target:process.argv[2]}),null,2));}
