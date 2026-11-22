/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {realpathSync} from 'node:fs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

const proof = Object.freeze({
  path: 'compatibility/f10/authored-use-reviews/current-animation-token-retirements-v1.json',
  sha256: '2010bf69169c489778539b04cc5ca18ad2b0b390511bbec21948b49a6bb5776f',
  bytes: 10933,
});
export const ANIMATION_RETIRED_ROLES = Object.freeze([
  'internal/testing/owned-animation-modules.ts',
  'legacy-core/pseudo-checkbox/pseudo-checkbox.ts',
].map(file => Object.freeze({file, module: '@angular/core', symbol: 'ANIMATION_MODULE_TYPE'})));

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const equals = Buffer.prototype.equals;
const isBuffer = Buffer.isBuffer;
const apply = Reflect.apply;
const same = (actual, supplied) => isBuffer(supplied) && apply(equals, actual, [supplied]);
const active = new Map();
const sameRole = (row, role) => row.file === role.file && row.module === role.module && row.symbol === role.symbol;

function check(bytes, reference) {
  assert.equal(hash(bytes), reference.sha256, reference.path);
  assert.equal(bytes.length, reference.bytes, reference.path);
}

export function qualifyAnimationTokenRetirements({root, current, originals, readMember}) {
  root = realpathSync(root);
  const previous = active.get(root);
  if (previous) {
    previous.reentered = true;
    assert.fail('reentrant animation-token retirement');
  }
  const state = {reentered: false};
  active.set(root, state);
  try {
    const physical = path => readEvidenceMember(root, path);
    const document = physical(proof.path);
    check(document, proof);
    const evidence = JSON.parse(document);
    assert.equal(evidence.schema_version, 1);
    assert.equal(evidence.status, 'reviewed');
    assert.equal(evidence.line, 'main');
    assert.equal(evidence.source_scope_only, true);
    assert.equal(evidence.motion_behavior_admission_granted, false);
    assert.equal(evidence.artifact_or_audit_admission_granted, false);
    assert.equal(evidence.g11_claim, 'not-passed');
    assert.equal(evidence.cases.length, ANIMATION_RETIRED_ROLES.length);
    assert.equal(evidence.reviews.length, ANIMATION_RETIRED_ROLES.length);
    const env = {
      PATH: process.env.PATH, LANG: 'C', LC_ALL: 'C', GIT_CONFIG_GLOBAL: '/dev/null',
      GIT_CONFIG_SYSTEM: '/dev/null', GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1',
      GIT_TERMINAL_PROMPT: '0',
    };
    const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {cwd: root, env});
    const references = [proof, evidence.original_roster];
    const retired = ANIMATION_RETIRED_ROLES.map((role, index) => {
      const entry = evidence.cases[index];
      const review = evidence.reviews[index];
      assert.ok(sameRole(entry, role) && sameRole(review, role));
      assert.deepEqual(originals.filter(row => sameRole(row, role)), [entry.original_obligation]);
      const path = 'projects/ngx-material-legacy/' + role.file;
      assert.equal(path, entry.current.path);
      assert.equal(review.conclusion, 'removed-use');
      assert.equal(review.candidate_source_sha256, entry.current.sha256);
      references.push(...review.independent_evidence, entry.current);
      const {transitions} = entry;
      const commits = transitions.map(step => step.commit);
      assert.deepEqual(commits, index === 0 ? ['ceb5ab6ff0b910436768384a622299f4b01d2da3'] :
        ['ceb5ab6ff0b910436768384a622299f4b01d2da3', 'f9aac126ea70fd83731b62305c07fdb993aa3334']);
      git('merge-base', '--is-ancestor', commits.at(-1), 'HEAD');
      assert.deepEqual(git('log', '--format=%H', '--reverse', transitions[0].parent + '..HEAD', '--', path)
        .toString().trim().split('\n'), commits);
      let prior;
      for (const step of transitions) {
        assert.equal(step.path, path);
        assert.equal(git('rev-parse', step.commit + '^').toString().trim(), step.parent);
        const before = git('show', step.parent + ':' + path);
        const after = git('show', step.commit + ':' + path);
        check(before, step.before);
        check(after, step.after);
        if (prior) assert.ok(same(before, prior));
        else assert.equal(hash(before), entry.original_obligation.candidate_source_sha256);
        assert.equal(hash(git('diff', '--no-color', '--no-ext-diff', '--full-index', step.parent, step.commit, '--', path)),
          step.diff_sha256);
        prior = after;
      }
      assert.ok(same(physical(path), prior));
      return {...role, candidate_source_sha256: entry.current.sha256, occurrences: []};
    });
    const unique = new Map();
    for (const ref of references) {
      if (unique.has(ref.path)) assert.deepEqual(unique.get(ref.path), ref);
      unique.set(ref.path, ref);
    }
    const sweep = () => {
      assert.equal(realpathSync(root), root);
      for (const ref of unique.values()) check(physical(ref.path), ref);
      for (const row of retired) {
        const path = 'projects/ngx-material-legacy/' + row.file;
        assert.equal(current.source_files.filter(ref => ref.path === path && ref.sha256 === row.candidate_source_sha256).length, 1);
        assert.ok(!current.symbol_uses.some(use => sameRole(use, row)));
      }
    };
    sweep();
    for (const ref of unique.values()) {
      const actual = physical(ref.path);
      assert.ok(same(actual, readMember(ref.path)), 'nonphysical animation-token retirement evidence');
      sweep();
    }
    assert.equal(state.reentered, false, 'reentrant animation-token retirement');
    return {retired, qualification: {...proof}};
  } finally {
    active.delete(root);
  }
}
