/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester. MIT.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const sourceBase = '87ac0205e07bfb55a4faafab1ad198aec3aace52';
const lockPath = 'pnpm-lock.yaml';
const buildPaths = ['nix/tool-sources.json', 'package.json', lockPath, 'toolchain-lock.json'];
const updates = [
  ['compatibility/toolchain-advisory-subjects.json', '7d8b2cb09a8b99a9bc0314b8816fc7e184fc472ec6c0e3cf3874a9bb5fd9f79e', 3078],
  ['compatibility/tooling-release-evidence.json', 'af1a71afea833e25ed397316fde372193bb973e10c53cbfac9e1945a46edd04b', 3380],
  ['nix/tool-sources.json', '51cd6e11b73b418848ad7120d2b4d2b31d4cd1df4ae39c73bd51a890a6e06bf1', 1128],
  ['package.json', '612759e5039ae8ed275ffc479a121891f001888b03bd83dab2b85be832da524c', 1815],
  [lockPath, '5473034b846a8cd68e3e220d99e14ff365f973c7c5e25c28c1a88eb0791931c3', 162119],
  ['toolchain-lock.json', 'bc43543f90b543cd56ac0ef79ffa4afa4030a75cb1fd960a864dc7e854efe368', 2081],
];
const additions = [
  ['reference/toolchain/pnpm-12.28.0/Cargo.lock', '2c555d5c83c4ab1b2a3c01105710ca85422f433b9e6aa0c65a85cae8b2c39716', 262353],
  ['reference/toolchain/pnpm-12.28.0/registry-attestations.json', '8ca43d765ea444b1abb23b8f05e2e793ddea49af7d898ebade077cba3d9d2aaa', 16115],
];

/** Return the reviewed Main build-input references for the optional pnpm-only source change. */
export function mainPnpmBootstrapTransition(git) {
  git(['merge-base', '--is-ancestor', sourceBase, 'HEAD']);
  const history = git(['log', '--format=%H', '--reverse', sourceBase + '..HEAD', '--', lockPath])
    .toString().trim();
  if (!history) return null;

  assert.match(history, /^[a-f0-9]{40}$/, 'unexpected pnpm bootstrap lock history');
  const [commit, parent, ...otherParents] = git(['rev-list', '--parents', '-n', '1', history])
    .toString().trim().split(' ');
  assert.equal(commit, history);
  assert.match(parent, /^[a-f0-9]{40}$/);
  assert.deepEqual(otherParents, []);
  git(['merge-base', '--is-ancestor', sourceBase, parent]);
  assert.deepEqual(git(['diff', '--name-status', '--no-renames', parent, commit])
    .toString().trim().split('\n').sort(), [
    ...updates.map(([path]) => 'M\t' + path),
    ...additions.map(([path]) => 'A\t' + path),
  ].sort(), 'unexpected pnpm bootstrap source changes');

  for (const [path] of updates) {
    assert.ok(git(['show', parent + ':' + path]).equals(git(['show', sourceBase + ':' + path])),
      'unexpected pnpm bootstrap predecessor ' + path);
  }
  const references = new Map();
  for (const [path, sha256, bytes] of [...updates, ...additions]) {
    assert.match(git(['ls-tree', commit, '--', path]).toString(), /^100644 blob [a-f0-9]{40}\t/,
      'invalid pnpm bootstrap source member ' + path);
    const raw = git(['show', commit + ':' + path]);
    assert.equal(raw.length, bytes, path);
    assert.equal(createHash('sha256').update(raw).digest('hex'), sha256, path);
    references.set(path, {path, sha256, bytes});
  }
  return {commit, inputs: new Map(buildPaths.map(path => [path, references.get(path)])), references};
}
