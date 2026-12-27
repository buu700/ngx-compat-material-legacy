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
// The one reviewed change to these inputs after the frame: trusted pointer releases.
const pointerSuccessor = {
  source_parent: '42a2f2b0afd8e3f525d3f0d04b09b96a3cd0bb04',
  source_commit: '152933131bee03f84830a420c47b05bc455378f1',
  members: [
    ['scripts/browser-pointer-input.mjs',
      '506bba4b0387dac9695a2518857d57270350a29baa5240021dd930344ba44370', 3586,
      'aef4b06ed18c435033e3146ac7ad6c7e0c1c8e67a151fd30b9c069ee57c78eb9', 4452],
    ['scripts/browser-required-cells.mjs',
      '5a1500be2ace98a96d2d785c2e612638e422b5c152c9cf71495fbecf116258a6', 68792,
      'ebc6979ec17128a48726003e4cffab84593e54c95df70b60f1840d35cb5681b4', 69512],
    ['scripts/browser-required-probe.js',
      '40a9d04fae67a16a5eab7cc9c4dc4ff4a0ddc9994dcaa9ab0cdebc5ca4f2182f', 35696,
      'b7d529e09c1819656b21e882a380a463eb0a022b96b1797e8854d2e858c89dba', 36889],
    ['scripts/browser-webkit-session.py',
      'c38f402592824ce7658a354a13fd5432c974de089ac4c8b89905b69eb0c04aa9', 6757,
      '67ca3aac9905552ee8d90053252a98a74bb7add817d7d42fe223f86bce7e9a93', 6798],
    ['scripts/ripple-delegation-lifetime-fixture.mjs',
      '8294d5885abdea29763b597864da09eb1063d160ea11801de9e4bec4a1fe677d', 16434,
      '9fbd9bc2587cfee82edbc8007fc1c596f1a08344127b8382809ca92b1604f489', 17031],
    ['tests/browser_pointer_input_probe.mjs',
      '675d344742ebf766014206ff6d025f4a9f746119b610312946c2e66a7376887b', 4242,
      '52ab7e4daff5fb73527d0721903a80dfe71a54f8868dff961c0bc61202bbf150', 7273],
    ['tests/ripple_delegation_fixture_subject.mjs',
      'f2a0142aac681bbdae2fd888477821647a373ad0000f7ad09771fae8fa9144cd', 10619,
      'd3834169468e7c40ad746fff03303bb8dd237467de98d039101c4b90a89679a8', 11371],
  ].map(([path, beforeHash, beforeBytes, afterHash, afterBytes]) => ({
    before: {path, sha256: beforeHash, bytes: beforeBytes},
    after: {path, sha256: afterHash, bytes: afterBytes},
  })),
};
const selfPath = 'scripts/hosted-browser-runtime-source.mjs';
const image = readFileSync(new URL(import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function checkImage(bytes, ref) {
  assert.equal(bytes.length, ref.bytes, ref.path);
  assert.equal(hash(bytes), ref.sha256, ref.path);
  return bytes;
}

/**
 * `steps` lists every exact single-commit change in order. `transitions` maps each path from
 * its frame-era identity to its current one; a path changed twice carries `commits` and no
 * `commit`, because no single commit spans its before and after bytes.
 */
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
  const steps = [];
  const succeeded = new Map(pointerSuccessor.members.map(row => [row.after.path, row]));
  const verifyCommit = ({source_parent: parent, source_commit: commit, members}) => {
    assert.equal(text(['rev-list', '--parents', '-n', '1', commit]), commit + ' ' + parent);
    const names = members.map(row => 'M\t' + row.after.path);
    assert.deepEqual(text(['diff', '--name-status', '--no-renames', parent, commit]).split('\n'), names);
  };
  const history = path => text(['log', '--format=%H', frame.source_base + '..HEAD', '--', path]).split('\n');
  let parent = frame.source_base;
  for (const step of frame.transitions) {
    assert.equal(step.source_parent, parent);
    const commit = step.source_commit;
    verifyCommit(step);
    for (const {before, after} of step.members) {
      assert.equal(before.path, after.path);
      assert.ok(!transitions.has(after.path));
      const next = succeeded.get(after.path);
      assert.deepEqual(history(after.path), next ? [pointerSuccessor.source_commit, commit] : [commit]);
      checkImage(git(['show', parent + ':' + before.path]), before);
      checkImage(git(['show', commit + ':' + after.path]), after);
      if (next) assert.deepEqual(next.before, after);
      else checkImage(read(after.path), after);
      transitions.set(after.path, {before, after, commit});
      steps.push({before, after, commit});
    }
    parent = commit;
  }
  assert.equal(parent, frame.source_tip);
  git(['merge-base', '--is-ancestor', parent, 'HEAD']);
  const {source_parent: successorParent, source_commit: commit} = pointerSuccessor;
  git(['merge-base', '--is-ancestor', parent, successorParent]);
  git(['merge-base', '--is-ancestor', commit, 'HEAD']);
  verifyCommit(pointerSuccessor);
  for (const {before, after} of pointerSuccessor.members) {
    const prior = transitions.get(after.path);
    assert.deepEqual(history(after.path), prior ? [commit, prior.commit] : [commit]);
    checkImage(git(['show', successorParent + ':' + before.path]), before);
    checkImage(git(['show', commit + ':' + after.path]), after);
    checkImage(read(after.path), after);
    transitions.set(after.path, prior
      ? {before: prior.before, after, commits: [prior.commit, commit]}
      : {before, after, commit});
    steps.push({before, after, commit});
  }
  return {transitions, steps, bound: [self, frameRef, ...Array.from(transitions.values(), row => row.after)]};
}
