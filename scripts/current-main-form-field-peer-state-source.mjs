/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync} from 'node:fs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {join} from 'node:path';

const path = 'compatibility/rc/current-main-form-field-peer-state-source-v1.json';
const selfPath = 'scripts/current-main-form-field-peer-state-source.mjs';
const selfImage = readFileSync(new URL(import.meta.url));
const labelSource = {
  path: 'compatibility/rc/current-main-form-field-label-lifetime-source-v1.json',
  sha256: '41bfe05abd0b264d32c95c667bb039413804227e3a9e3e48c83633df90e2910c', bytes: 1723,
};
const parent = 'adac06a848dae9e39412f6f321b70379b555c7d1';
const commit = 'fb4395c867538ab9bbe01c4b7eaf00b77008d49a';
const sourcePaths = [
  'projects/ngx-material-legacy/legacy-form-field/form-field.ts',
  'projects/ngx-material-legacy/legacy-form-field/form-field.html',
];
const controlSource = {
  parent: '656409dc465f24ab15d09149ddf6480b78b25254',
  commit: '21fc54a5bad48d416edd8bfbbae4f1c92088ee77',
  changed: [
    sourcePaths[0],
    'tests/form-field-control-replacement/README.md',
    'tests/form-field-control-replacement/fixture.ts',
    'tests/form-field-control-replacement/run.mjs',
  ],
  after: {
    path: sourcePaths[0],
    sha256: 'baf35eff18c74ab8e66b5ee19ef446394b24093d248db5888d042e8ce4dc6687', bytes: 30233,
    git_blob: 'f74303f683d447702f5ce319cbe9584f2253f367',
  },
  edits: [{
    offset: 15877,
    before: '',
    after: '      // The OnPush template also reads the label identity and empty state from the control.\n' +
      '      this._changeDetectorRef.markForCheck();\n',
  }],
};
const sha = raw => createHash('sha256').update(raw).digest('hex');
const ref = (path, raw) => ({path, sha256: sha(raw), bytes: raw.length});
const gitRef = (path, raw) => ({
  ...ref(path, raw),
  git_blob: createHash('sha1').update('blob ' + raw.length + '\0').update(raw).digest('hex'),
});

function verifyEdits(edits, before, after) {
  const pieces = [];
  let cursor = 0;
  for (const {offset, before: deleted, after: inserted} of edits) {
    assert.ok(Number.isSafeInteger(offset) && offset >= cursor && offset <= before.length);
    assert.ok(typeof deleted === 'string' && typeof inserted === 'string' && deleted !== inserted);
    const old = Buffer.from(deleted);
    assert.ok(before.subarray(offset, offset + old.length).equals(old));
    pieces.push(before.subarray(cursor, offset), Buffer.from(inserted));
    cursor = offset + old.length;
  }
  pieces.push(before.subarray(cursor));
  assert.ok(Buffer.concat(pieces).equals(after));
}

/** Bind the reviewed Form Field transition while preserving both historical Git images. */
export function currentMainFormFieldPeerStateSource(root) {
  const raw = readEvidenceMember(root, path);
  const packetRef = ref(path, raw);
  assert.deepEqual(packetRef, {path,
    sha256: 'eb60d2315581378f403773c217e85139f6b021424a67d3623bbb63cec8a3125b', bytes: 6316});
  const packet = JSON.parse(raw);
  assert.equal(packet.schema_version, 1);
  assert.equal(packet.role, 'finite-current-main-form-field-peer-state-source');
  assert.equal(packet.line, 'main');
  assert.equal(packet.source_only, true);
  assert.equal(packet.historical_programs_executed, false);
  assert.equal(packet.release_admission_granted, false);
  assert.equal(packet.g11_claim, 'not-passed');
  assert.equal(packet.parent, parent);
  assert.equal(packet.commit, commit);
  assert.deepEqual(packet.transitions.map(row => row.path), sourcePaths);

  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_')));
  Object.assign(env, {
    GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0',
    GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
  });
  const git = (...args) => execFileSync('git',
    ['--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0', ...args],
    {cwd: root, env});
  assert.equal(git('rev-list', '--parents', '-n', '1', commit).toString().trim(), commit + ' ' + parent);
  git('merge-base', '--is-ancestor', commit, 'HEAD');

  const sources = new Map();
  const bound = [packetRef, ref(selfPath, selfImage)];
  for (const row of packet.transitions) {
    const before = git('show', parent + ':' + row.path);
    const after = git('show', commit + ':' + row.path);
    assert.deepEqual(gitRef(row.path, before), row.before);
    assert.deepEqual(gitRef(row.path, after), row.after);
    verifyEdits(row.edits, before, after);
    sources.set(row.path, {before: ref(row.path, before), after: ref(row.path, after)});
    bound.push(ref(row.path, after));
  }

  if (existsSync(join(root, labelSource.path))) {
    const raw = readEvidenceMember(root, labelSource.path);
    assert.deepEqual(ref(labelSource.path, raw), labelSource);
    const label = JSON.parse(raw);
    assert.equal(label.schema_version, 1);
    assert.equal(label.line, 'main');
    assert.equal(label.role, 'finite-current-main-form-field-label-lifetime-source');
    assert.equal(label.source_only, true);
    assert.equal(label.release_admission_granted, false);
    assert.deepEqual(label.previous, packetRef);
    assert.equal(label.parent, '783944041ed607e2c50d3aa9d9da08acb1fe64ea');
    assert.equal(label.commit, 'ddc0f75cf2fcd47845529cb29b39e7b6d9225177');
    const [field] = sourcePaths;
    assert.equal(label.transition.path, field);
    assert.equal(label.transition.edits.length, 2);
    assert.equal(git('rev-list', '--parents', '-n', '1', label.commit).toString().trim(),
      label.commit + ' ' + label.parent);
    git('merge-base', '--is-ancestor', commit, label.parent);
    git('merge-base', '--is-ancestor', label.commit, 'HEAD');
    assert.equal(git('diff', '--name-only', '--no-renames', label.parent, label.commit).toString().trim(), field);
    assert.deepEqual(git('log', '--format=%H', label.parent + '..HEAD', '--', field).toString().trim().split('\n'),
      [controlSource.commit, label.commit]);
    const before = git('show', label.parent + ':' + field);
    const after = git('show', label.commit + ':' + field);
    assert.deepEqual(ref(field, before), sources.get(field).after);
    assert.deepEqual(gitRef(field, before), label.transition.before);
    assert.deepEqual(gitRef(field, after), label.transition.after);
    verifyEdits(label.transition.edits, before, after);

    assert.equal(git('rev-list', '--parents', '-n', '1', controlSource.commit).toString().trim(),
      controlSource.commit + ' ' + controlSource.parent);
    git('merge-base', '--is-ancestor', label.commit, controlSource.parent);
    git('merge-base', '--is-ancestor', controlSource.commit, 'HEAD');
    assert.deepEqual(git('diff', '--name-only', '--no-renames', controlSource.parent, controlSource.commit)
      .toString().trim().split('\n'), controlSource.changed);
    const controlBefore = git('show', controlSource.parent + ':' + field);
    const controlAfter = git('show', controlSource.commit + ':' + field);
    assert.deepEqual(gitRef(field, controlBefore), label.transition.after);
    assert.deepEqual(gitRef(field, controlAfter), controlSource.after);
    verifyEdits(controlSource.edits, controlBefore, controlAfter);
    bound.splice(bound.findIndex(row => row.path === field), 1, ref(field, controlAfter));
    bound.push(labelSource);
  }

  const assertPhysical = () => {
    for (const row of bound) assert.deepEqual(ref(row.path, readEvidenceMember(root, row.path)), row);
  };
  assertPhysical();
  return Object.freeze({
    get bound() { return structuredClone(bound); },
    getTransition: path => structuredClone(sources.get(path)),
    getCurrent: path => structuredClone(bound.find(row => row.path === path)),
    assertPhysical,
  });
}
