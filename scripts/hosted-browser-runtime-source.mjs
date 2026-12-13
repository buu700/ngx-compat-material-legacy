/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';

const frameRef = {
  path: 'compatibility/rc/main-current-hosted-browser-runtime-source-v1.json',
  sha256: '8befac2827908be835d28cb34316fe9c53fd99fc816f6b49d38358e5ad7ce26a',
  bytes: 3267,
};
const selfPath = 'scripts/hosted-browser-runtime-source.mjs';
const image = readFileSync(new URL(import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function checkImage(bytes, ref) {
  assert.equal(bytes.length, ref.bytes, ref.path);
  assert.equal(hash(bytes), ref.sha256, ref.path);
  return bytes;
}

export function hostedBrowserRuntimeSource(read, git, expectedReaderHash) {
  const self = {path: selfPath, sha256: expectedReaderHash, bytes: image.length};
  checkImage(image, self);
  checkImage(read(selfPath), self);
  const frame = JSON.parse(checkImage(read(frameRef.path), frameRef));
  assert.equal(frame.schema_version, 1);
  assert.equal(frame.line, 'main');
  assert.equal(frame.source_scope_only, true);
  const text = args => git(args).toString().trim();
  const transitions = new Map();
  let parent = frame.source_base;
  for (const step of frame.transitions) {
    assert.equal(step.source_parent, parent);
    const commit = step.source_commit;
    assert.equal(text(['rev-list', '--parents', '-n', '1', commit]), commit + ' ' + parent);
    const names = step.members.map(row => 'M\t' + row.after.path);
    assert.deepEqual(text(['diff', '--name-status', '--no-renames', parent, commit]).split('\n'), names);
    for (const {before, after} of step.members) {
      assert.equal(before.path, after.path);
      assert.ok(!transitions.has(after.path));
      assert.equal(text(['log', '--format=%H', frame.source_base + '..HEAD', '--', after.path]), commit);
      checkImage(git(['show', parent + ':' + before.path]), before);
      checkImage(git(['show', commit + ':' + after.path]), after);
      checkImage(read(after.path), after);
      transitions.set(after.path, {before, after, commit});
    }
    parent = commit;
  }
  assert.equal(parent, frame.source_tip);
  git(['merge-base', '--is-ancestor', parent, 'HEAD']);
  return {transitions, bound: [self, frameRef, ...Array.from(transitions.values(), row => row.after)]};
}
