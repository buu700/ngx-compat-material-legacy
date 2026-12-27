/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Run on a disposable Git-backed copy; every physical mutation restores bytes. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {baseClassRemovalCanonicalFrameSubject, baseClassRemovalOwnerSourceSubject} from '../scripts/base-class-removal-owner-source.mjs';

const root = process.cwd(), helper = 'scripts/dialog-focus-finite-source-successor.mjs', file = join(root, helper);
const transition = JSON.parse(readFileSync(join(root,
  'compatibility/rc/parent-base-admission-dialog-focus-historical-repair-successor-v5.json')));
const current = readFileSync(file);
const ref = {path: helper, sha256: createHash('sha256').update(current).digest('hex'), bytes: current.length};

// The packet still names the reviewed image, which Git must still supply.
const reviewed = execFileSync('git', ['show', 'cfba3744a523b4c91ff987cc1533d7cfd82a2d73:' + helper], {cwd: root});
assert.deepEqual(transition.focus_helper,
  {path: helper, sha256: createHash('sha256').update(reviewed).digest('hex'), bytes: reviewed.length});
assert.notEqual(ref.sha256, transition.focus_helper.sha256);

// Neither the historical image nor an unreviewed edit is a current helper.
for (const bytes of [reviewed, Buffer.concat([current, Buffer.from('\n')])]) {
  try {
    writeFileSync(file, bytes);
    for (const subject of [baseClassRemovalCanonicalFrameSubject, baseClassRemovalOwnerSourceSubject]) {
      assert.throws(() => subject({root}), /changed current focus helper/);
    }
  } finally {
    writeFileSync(file, current);
  }
}

const frame = baseClassRemovalCanonicalFrameSubject({root});
assert.deepEqual(frame.bound.filter(row => row.path === helper), [ref]);
frame.assertCurrent();
try {
  writeFileSync(file, reviewed);
  assert.throws(() => frame.assertCurrent(), 'late historical focus helper');
} finally {
  writeFileSync(file, current);
}
frame.assertCurrent();
console.log('focus helper history and current binding pass');
