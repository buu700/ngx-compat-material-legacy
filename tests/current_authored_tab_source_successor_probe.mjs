/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const root=process.cwd(),{currentAuthoredTabSourceSuccessor:make}=await import(pathToFileURL(root+'/scripts/current-authored-tab-source-successor.mjs'));
const first=make({root}),targets=first.bound.map(ref=>ref.path),before={...first.before};
for(const target of targets){let bad=false;const read=path=>{const raw=readFileSync(root+'/'+path);return bad&&path===target?Buffer.concat([raw,Buffer.from(' ')]):raw;};const live=make({root,read});bad=true;assert.throws(()=>live.assertCurrent(),undefined,'late '+target);assert.throws(()=>make({root,read}),undefined,'cold '+target);bad=false;live.assertCurrent();}
assert.throws(()=>first.qualify({...before,sha256:'0'.repeat(64)}));
assert.throws(()=>first.qualify({...before,bytes:before.bytes+1}));
let getterCalls=0;assert.throws(()=>first.qualify({get path(){getterCalls++;return before.path;},sha256:before.sha256}));assert.equal(getterCalls,0);
const current='71136d5c6b7383f2064a66b6be037a98246c8d607366212d5f7fe421834efc6d';
const predecessors=[
 {path:before.path,sha256:'4f22c72f103a55860d542f8b80e20e7f5d7b9384a53c39bd82d63b3a5e394f74',bytes:780868},
 {path:before.path,sha256:'2aa4d39c697ff2753232d46ef697e4c6a85aeec37a926100cfc1ac2c389b4454',bytes:783587},
 {path:before.path,sha256:'54df962fce9eaf405b750045b311c5021703bc3947b00db28d512b6dbd02ba6e',bytes:783587},
];
for(const prior of predecessors)assert.deepEqual(first.qualify(prior),first.after);
assert.ok(targets.includes('compatibility/f10/authored-use-reviews/main-current-lazy-menu-timing-v1.json'));
assert.ok(targets.includes('compatibility/f10/authored-use-reviews/main-current-a11y-common-module-two-v3.json'));
first.bound.length=0;first.before.sha256='0'.repeat(64);first.after.sha256='0'.repeat(64);assert.equal(first.qualify(before).sha256,current);first.assertCurrent();
console.log(JSON.stringify({result:'pass',targets:targets.length,cold_rejections:targets.length,late_rejections:targets.length,recovery:targets.length,unknown_hash_rejected:true,wrong_length_rejected:true,accessor_not_invoked:true,public_metadata_isolated:true}));
