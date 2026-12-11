/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */

import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {realpathSync} from 'node:fs';

function sourceHead(root) {
  return execFileSync('git', ['--no-replace-objects', 'rev-parse', 'HEAD'], {
    cwd: root,
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      GIT_NO_LAZY_FETCH: '1',
      GIT_NO_REPLACE_OBJECTS: '1',
      GIT_TERMINAL_PROMPT: '0',
    },
  }).trim();
}

/** Reject callback mismatches before replaying history. A passing preflight
 * still leaves the caller responsible for a complete, fresh inspection. */
export function createSourceReaderPreflight(readPhysical) {
  const knownReaders = new WeakMap();
  const activeRoots = new Map();

  function assertPhysical(root, read) {
    root = realpathSync(root);
    const active = activeRoots.get(root);
    if (active) {
      active.reentered = true;
      assert.fail('reentrant source reader preflight');
    }

    const known = knownReaders.get(read);
    if (!known || known.root !== root || known.head !== sourceHead(root)) {
      return;
    }

    const state = {reentered: false};
    activeRoots.set(root, state);
    try {
      const check = path => {
        const physical = readPhysical(root, path);
        const supplied = read(path);
        assert.equal(state.reentered, false, 'reentrant source reader preflight');
        if (!Buffer.isBuffer(supplied) || !physical.equals(supplied)) {
          known.lastMismatch = path;
          assert.fail('nonphysical source reader input ' + path);
        }
        assert.ok(physical.equals(readPhysical(root, path)),
          'source reader input changed during callback ' + path);
      };
      // Recheck a recently rejected member first. Recovery still checks every
      // member before any caller can use the source again.
      const lastMismatch = known.lastMismatch;
      if (lastMismatch !== undefined) check(lastMismatch);
      known.lastMismatch = undefined;
      for (const path of known.paths) {
        if (path !== lastMismatch) check(path);
      }
    } finally {
      activeRoots.delete(root);
    }
  }

  function remember(root, read, bound) {
    root = realpathSync(root);
    // Try smaller members first so a mismatch can avoid reading large evidence
    // files. A successful preflight still checks every member.
    const paths = [...bound].sort((left, right) => left.bytes - right.bytes).map(ref => ref.path);
    knownReaders.set(read, {root, head: sourceHead(root), paths});
  }

  return Object.freeze({assertPhysical, remember});
}
