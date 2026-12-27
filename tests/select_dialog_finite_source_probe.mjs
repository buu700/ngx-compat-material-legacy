import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {selectDialogFiniteSuccessor as make} from '../scripts/select-dialog-finite-source-successor.mjs';
const root=resolve(process.argv[2]),line=process.argv[3],read=p=>readFileSync(resolve(root,p));
const packet=JSON.parse(read('compatibility/rc/parent-select-dialog-menu-snack-d61-menu-finite-source-v4.json'));
const {transitions, d61_menu_transitions}=packet.branches[line];
const rows=new Map(transitions.map(row=>[row.path,[row.before,row.after]]));
for(const row of d61_menu_transitions) rows.set(row.path,[...(rows.get(row.path)??[row.before]),row.after]);
const build=reader=>make({root,line,read:reader});
const s=build(read);
assert.equal(rows.size,9);
assert.equal(s.bound.length,14);
const repairedTests = new Map([
  ['projects/ngx-material-legacy/legacy-select/select.spec.ts','f8a3abee85162d6b4cc44f844da62b63bfaff1ea2ef6904bc78eaf21fb733359'],
  ['projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts','ec5cf53abd8346f7cbd56a4bc7a2c779d5b5faa64d353f8cdb72dd16f4f9b2d9'],
  ['projects/ngx-material-legacy/legacy-menu/menu.spec.ts','86c8e3dd7916fcf8e218110efb65e36414ed2586055d47261b35db42da4dc79a'],
]);
for(const [path, history] of rows) {
  const current=read(path), terminal=history.at(-1);
  const expected=line==='21.x'&&repairedTests.has(path)?repairedTests.get(path):terminal.sha256;
  const digest=createHash('sha256').update(current).digest('hex');
  assert.equal(digest,expected);
  for(const row of [...history,{path,sha256:digest,bytes:current.length}]) {
    assert.equal(s.qualify(row).sha256,expected);
    assert.equal(s.historicalReference(row).sha256,history[0].sha256);
    assert.throws(()=>s.qualify({...row,bytes:row.bytes+1}));
  }
  assert.throws(()=>s.qualify({path,sha256:'a'.repeat(64)}),/unknown select predecessor/);
}
if (line === '21.x') {
  const path = 'projects/ngx-material-legacy/legacy-select/select.spec.ts';
  const previous = {path, sha256: '77981e163c313e7ba32db44478e1783043ef6c9974d70f5a3a7d38aacc026109'};
  assert.equal(s.qualify(previous).sha256, repairedTests.get(path));
  for (const [path, sha256, bytes, parent] of [
    ['projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts','d1938bb0ab51a94fc7dc1e4d0f28d9e08f5280492565a9577f0db08b39b4b985',100431,'35bc4bfd11e41076e3bee55dcfb8c105a5c68b2b'],
    ['projects/ngx-material-legacy/legacy-menu/menu.spec.ts','fefc0509a3c6597aa78b68ec885a14f9c4eae5f8d0742d8055b1fdc4e5f4ce0a',127882,'aaaddf3f182b920edaddc3f9ccd4e519e8714fdd'],
  ]) {
    const current = read(path), previous = {path, sha256, bytes};
    assert.deepEqual(s.qualify(previous), {path, sha256: repairedTests.get(path), bytes: current.length});
    assert.equal(s.historicalReference(previous).sha256, rows.get(path)[0].sha256);
    // The registered predecessor is a known reference, never an acceptable current image.
    const stale = execFileSync('git', ['--no-replace-objects', 'show', `${parent}:${path}`], {cwd: root, maxBuffer: 2 * 1024 * 1024});
    assert.equal(createHash('sha256').update(stale).digest('hex'), sha256);
    try {
      writeFileSync(resolve(root, path), stale);
      assert.throws(() => build(read), /changed physical select successor/);
      assert.throws(() => s.assertCurrent(), /changed physical select successor/);
    } finally {
      writeFileSync(resolve(root, path), current);
    }
    s.assertCurrent();
  }
}
assert.equal(s.qualify({path:'elsewhere',sha256:'a'.repeat(64)}),null);
assert.throws(()=>make({root,line:line==='main'?'21.x':'main',read}),/wrong select line/);
for(const ref of s.bound){let attacked=false;assert.throws(()=>build(p=>{const b=read(p);if(p===ref.path&&!attacked){attacked=true;return Buffer.from('wrong');}return b;}),/nonphysical select successor/);assert.ok(attacked);}
for(const ref of s.bound){let attacking=false;const subject=build(p=>{const b=read(p);return attacking&&p===ref.path?Buffer.from('wrong'):b;});attacking=true;assert.throws(()=>subject.assertCurrent(),/nonphysical select successor/);}
for(const ref of s.bound){const path=resolve(root,ref.path),original=read(ref.path);try{writeFileSync(path,Buffer.concat([original,Buffer.from('x')]));assert.throws(()=>s.assertPhysical(),/changed physical select successor/);}finally{writeFileSync(path,original);}}
let inside=false,subject;subject=build(p=>{if(inside){inside=false;subject.assertCurrent();}return read(p);});inside=true;assert.throws(()=>subject.assertCurrent(),/reentrant select successor/);s.assertCurrent();console.log('PASS: exact transitions, wrong line/hash/size, cold and late callback/physical tampering, reentrancy');
