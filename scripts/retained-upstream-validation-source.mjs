/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execSourceGit} from './source-verification-git.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

const authority = '1c4ace0fa7a0e7cc4d3e919f415e05ca5e46f3c0';
const reviewed = 'bac135e392fecd8c77f116b11319ba845f9a2801';
const path = 'scripts/retained-upstream-validation-source.mjs';
const image = readFileSync(fileURLToPath(import.meta.url));
const digest = raw => createHash('sha256').update(raw).digest('hex');

// Identities from the retained Main validation packet and the corresponding
// reviewed Main checkout. Report readers still compare the original judgments.
const successors = [
  ['scripts/upstream-slider-input-scope.mjs',
   '6735ca26cac333041f0e8ccbe00849fb37ac9354ef5ba8802507e783a79a6f9e', 8695,
   '86a41ecc16b6a6754f6cf2578c4f8a77909239a7a352ac857099bcb4707f4a47', 12727],
  ['scripts/upstream-slider-range-followups.mjs',
   'f64e76e7fd672f27233f8428967b7a4ed0f8ae64ceb6ef6555a249591375e603', 35621,
   '76599f62e723a616884763e6c4c22af766c6778d3a46ff10e8472459505a24bd', 39656],
  ['scripts/upstream-slider-thumb-destroy-scope.mjs',
   '50681d50f2c40524bf2e7d4899d245f3a22c54ebc4fff611bfb212b036dff2b3', 11186,
   '4bdabd3f89b4a96c50780a661c5b69cdd45094aca47a4e370b4e3a97f828f61e', 11441],
  ['scripts/upstream-modern-chip-scope.mjs',
   'fd438e8b08f7dc5ee8dddc9dfb53eb88de8510bfd2bd1ee882aacec8ee7653e9', 19763,
   '7cf06ef01bc45d00916caa68122c435a2963d1a06569a9ba310242eab9ea8033', 23505],
  ['scripts/upstream-chip-edit-scope.mjs',
   '77f6aa5d8832e83751b258c3e3be17a1bca07619a57f7048461697cd40444c46', 20119,
   'a3865a691193d9a02c85586868d8258e3284ba74c6beb7f32b18614178b00f23', 20167],
  ['scripts/upstream-chip-input-api-scope.mjs',
   '0b2ee99460b1fd5de471720a63fb768366f9149afbfda89c1d94137c302719c5', 18301,
   'b9e57894057baa4dee0455369175ea112ca37f5d931ffff4036fbc01d4edc8e8', 18349],
  ['scripts/upstream-chip-modernization-scope.mjs',
   'fc8f11ab2b549ef646893f3d452701e1b38ef22f931c0dc773b0a65aa40cb2a8', 28691,
   'd82a9b77e3698b76c3e3ca78857a68a2b762729169d4b92ad94a576dae37840e', 28739],
  ['scripts/upstream-chip-lifecycle-admission.mjs',
   '492d8a39f326e1af47eb0bf04c1c8b6d3505738a2161a1f50ecc34900dde21ab', 13489,
   'b0cc61725ee6e53e1a20fbcbb3208365d3734f1b7c2d0a61e0a12a695842c807', 19575],
  ['scripts/upstream-historical-behavior-evidence.mjs',
   '7e04af26527d8520bdf3ae4b5ce7bfc861b642877c714708193bc87a8c7948f0', 18370,
   '26a05199052efd86b17f6ceaddd83f70625d68a712066df2226b1a554fbd93af', 27507],
  ['scripts/chip-focus-source-epoch.mjs',
   'aeba3d8dbb262e950695427416d8d5ddf4ee1620f0cf855b4af216f673108d55', 2508,
   '4e83be75351f39a4e2fb76d23592828a4fd8ab5b11b773180fc8ab431b535ed7', 9367],
  ['compatibility/rc/packed-upstream-source-slider-input.json',
   '42aa25119673aa3b799ffce12c28694daad88713d834f5264f29d979e8c03152', 38017,
   '770a800a95f4730cbabeb5f1d1d00da69dbd1a2e7e2df9a246ca1dab669f10a6', 44306],
  ['compatibility/rc/packed-upstream-source-slider-destroy.json',
   '22d5af954d1fc034ce6e573be2099bbebcf494bd6cc4b2098bcf795ad48bc2fe', 40231,
   '32df6d8a0689be506a90c29bf585e7a47b1f56a8227b61ff44077186bb62432c', 51226],
];

function check(raw, {path, sha256, bytes}) {
  assert.equal(raw.length, bytes, 'changed retained validation size ' + path);
  assert.equal(digest(raw), sha256, 'changed retained validation digest ' + path);
}

/** Resolve only the retained Main validator and successor-report references. */
export function retainedUpstreamValidationSource({root, read}) {
  const physical = path => readEvidenceMember(root, path);
  const env = {PATH: process.env.PATH, LC_ALL: 'C', GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_SYSTEM: '/dev/null', GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1',
    GIT_TERMINAL_PROMPT: '0'};
  const git = (...args) => execSourceGit(['--no-replace-objects', '-c', 'gc.auto=0',
    '-c', 'maintenance.auto=0', ...args], {cwd: root, env, maxBuffer: 4 * 1024 * 1024});
  git('merge-base', '--is-ancestor', authority, reviewed);
  git('merge-base', '--is-ancestor', reviewed, 'HEAD');
  assert.equal(git('log', '--format=%H', reviewed + '..HEAD', '--',
    ...successors.map(([path]) => path)).length, 0, 'unreviewed retained validation source history');

  const rows = new Map();
  for (const [path, oldHash, oldSize, newHash, newSize] of successors) {
    const before = {path, sha256: oldHash, bytes: oldSize};
    const after = {path, sha256: newHash, bytes: newSize};
    check(git('show', authority + ':' + path), before);
    check(git('show', reviewed + ':' + path), after);
    rows.set(path, {before, after});
  }
  const bound = [{path, sha256: digest(image), bytes: image.length},
    ...[...rows.values()].map(row => row.after)];

  let checking = false;
  let reentered = false;
  const assertCurrent = () => {
    if (checking) {
      reentered = true;
      throw new Error('reentrant retained validation source check');
    }
    checking = true;
    reentered = false;
    try {
      for (const ref of bound) {
        const actual = physical(ref.path);
        check(actual, ref);
        const supplied = read(ref.path);
        assert.ok(Buffer.isBuffer(supplied) && Buffer.prototype.equals.call(actual, supplied),
          'nonphysical retained validation source ' + ref.path);
        assert.ok(actual.equals(physical(ref.path)),
          'retained validation source changed during callback ' + ref.path);
      }
      for (const ref of bound) check(physical(ref.path), ref);
      assert.equal(reentered, false, 'reentrant retained validation source check');
    } finally {
      checking = false;
    }
  };

  // The ledger passes authenticated packet descriptors. Expose current metadata
  // only and keep the original packet and Git objects outside the read route.
  const qualify = ref => {
    const row = rows.get(ref.path);
    if (!row) return null;
    assert.equal(ref.sha256, row.before.sha256, 'unknown retained validation source ' + ref.path);
    if (ref.bytes !== undefined) assert.equal(ref.bytes, row.before.bytes, ref.path);
    return {...row.after};
  };

  assertCurrent();
  return Object.freeze({
    get bound() { return structuredClone(bound); },
    qualify,
    assertCurrent,
  });
}
