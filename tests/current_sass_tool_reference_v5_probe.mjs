/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {currentSassToolReferenceSubject} from '../scripts/current-sass-tool-references.mjs';
const [, , root, stage, target] = process.argv;
const packetPath = 'compatibility/rc/parent-base-class-tool-successor-inputs-v5.json';
const packet = JSON.parse(readFileSync(join(root, packetPath)));
const paths = [...packet.updates.map(row => row.path), packet.additional_inputs[0].path, packetPath];
const current = read => currentSassToolReferenceSubject({root, ...(read ? {read} : {})});
const hash = raw => createHash('sha256').update(raw).digest('hex');

function compare() {
  const subject = current();
  assert.equal(subject.epoch, 7);
  for (const row of packet.updates) {
    const latest = subject.transitions.find(item => item.path === row.path);
    assert.deepEqual(subject.qualify(row.before), {path: row.path, ...latest.after});
    assert.equal(hash(subject.comparisonBytes(row.before)), row.before.sha256);
    assert.equal(hash(subject.comparisonBytes(row.after)), row.after.sha256);
    assert.equal(subject.qualify({...row.before, sha256: '0'.repeat(64)}), null);
  }
  return {epoch: subject.epoch, transitions: subject.transitions, bound: subject.bound,
    compared: packet.updates.map(row => row.path)};
}

function rejectHistoricalCallback() {
  const row = packet.updates.find(update => update.path === target);
  assert.ok(row, 'missing V5 callback path');
  const historical = current().comparisonBytes(row.before);
  let reached = false;
  assert.throws(() => current(path => {
    if (path === target) {
      reached = true;
      return historical;
    }
    return readFileSync(join(root, path));
  }), /nonphysical current tool input/);
  assert.equal(reached, true);
  return {rejected: target};
}

function rejectPhysicalChanges() {
  const subject = current();
  const passed = [];
  for (const path of paths) {
    const file = join(root, path);
    const original = readFileSync(file);
    try {
      writeFileSync(file, Buffer.concat([original, Buffer.from('\n// unknown mutation')]));
      assert.throws(() => current());
      assert.throws(() => subject.assertCurrent());
    } finally {
      writeFileSync(file, original);
    }
    subject.assertCurrent();
    passed.push(path);
  }
  return {cold: passed, late: passed};
}

function rejectLateCallbackChanges() {
  let mutation, last;
  const subject = current(path => {
    const raw = readFileSync(join(root, path));
    if (mutation && path === last) {
      writeFileSync(mutation.file, Buffer.concat([mutation.original, Buffer.from(' late')]));
      mutation = undefined;
    }
    return raw;
  });
  last = subject.bound.at(-1).path;
  const passed = [];
  for (const path of paths) {
    const file = join(root, path);
    const original = readFileSync(file);
    try {
      mutation = {file, original};
      assert.throws(() => subject.assertCurrent());
      assert.equal(mutation, undefined, 'last physical callback did not run');
    } finally {
      writeFileSync(file, original);
    }
    subject.assertCurrent();
    passed.push(path);
  }
  return {callback: passed};
}

const stages = new Map([
  ['compare', compare],
  ['historical-callback', rejectHistoricalCallback],
  ['physical', rejectPhysicalChanges],
  ['late-callback', rejectLateCallbackChanges],
]);
assert.ok(stages.has(stage), 'unknown V5 test stage');
console.log(JSON.stringify(stages.get(stage)()));
