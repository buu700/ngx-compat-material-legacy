/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import {runInIsolatedCheckout} from './isolated-retained-source-probe.mjs';
import assert from 'node:assert/strict';import {readFileSync,writeFileSync} from 'node:fs';
import {retainedCurrentBuildContext as make} from '../scripts/retained-current-build-context.mjs';import {retainedCurrentContextIdentity} from '../scripts/retained-current-context-identity.mjs';
if(runInIsolatedCheckout('build','tests/retained_build_context_input_successor_probe.mjs'))process.exit(0);
const root=process.cwd(),read=p=>readFileSync(p),source=retainedCurrentContextIdentity({root,read}),body=JSON.parse(read('compatibility/rc/packed-upstream-source-build-main-e184.json')),currentProductPaths=source.products.map(r=>r.path),scope=make({root,read,body,currentProductPaths});assert.equal(scope.records.length,1191);scope.assertCurrent();
const targets=[
 'compatibility/rc/retained-build-context-input-continuation-2c51.json',
 'scripts/retained-current-build-context.mjs',
 'flake.nix',
 'scripts/packed-consumer-aot-smoke.mjs',
 'scripts/run-legacy-tests.mjs',
 'testing/legacy-runner/karma.conf.cjs',
 'compatibility/rc/main-retained-build-scope-current-review-v1.json',
 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts',
 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-initial-focus.ts',
 'scripts/rc-verify-lite.py',
];
let alteredPath;
const alteredRead = path => path === alteredPath ? Buffer.concat([read(path), Buffer.from(' ')]) : read(path);
const rechecked = make({root, read: alteredRead, body, currentProductPaths});
for (const path of targets) {
 alteredPath = path;
 assert.throws(() => rechecked.assertCurrent(), undefined, 'late '+path);
 assert.throws(() => make({root, read: alteredRead, body, currentProductPaths}), undefined, 'cold '+path);
 alteredPath = undefined;
 rechecked.assertCurrent();
}
let initializing=false,caught=0;const initializingRead=p=>{const b=read(p);if(initializing&&p==='projects/ngx-material-legacy/package.json'){try{make({root,read:initializingRead,body,currentProductPaths});}catch{caught++;}}return b;};initializing=true;assert.throws(()=>make({root,read:initializingRead,body,currentProductPaths}),/reentry/);assert.ok(caught>0);initializing=false;make({root,read:initializingRead,body,currentProductPaths}).assertCurrent();
let attempt=false,s;const callback=p=>{const raw=read(p);if(attempt&&p===targets[1]){try{s.assertCurrent();}catch{}}return raw;};s=make({root,read:callback,body,currentProductPaths});attempt=true;assert.throws(()=>s.assertCurrent(),/reentry/);attempt=false;s.assertCurrent();
const review=targets[6],saved=read(review),last=source.bound.at(-1).path;let mutate=false;const late=p=>{const raw=read(p);if(mutate&&p===last)writeFileSync(review,Buffer.concat([saved,Buffer.from(' ')]));return raw;};
const closing=make({root,read:late,body,currentProductPaths});try{mutate=true;assert.throws(()=>closing.assertCurrent());mutate=false;writeFileSync(review,saved);closing.assertCurrent();}finally{writeFileSync(review,saved);}
console.log(JSON.stringify({result:'pass',records:scope.records.length,cold_rejections:targets.length,late_rejections:targets.length,recovery:targets.length,reentry_rejected_and_recovered:true,cold_reentry_rejected_and_recovered:true,closing_sweep_rejected_and_recovered:true,runtime_or_audit_admission_granted:false}));
