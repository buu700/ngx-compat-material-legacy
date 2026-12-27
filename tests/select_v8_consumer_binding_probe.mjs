/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Source-only controls for the direct JavaScript consumers of the Select V8 helper. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {createCurrentSassSource} from '../scripts/current-sass-source.mjs';
import {historicalRepairSelectSourceOwner} from '../scripts/historical-contract-repair-source.mjs';
import {prepareInventoryReferenceSourceMetadata} from '../scripts/inventory-reference-proposal.mjs';
import {selectDialogFiniteSuccessor} from '../scripts/select-dialog-finite-source-v8.mjs';

const source = resolve('.'), helper = 'scripts/select-dialog-finite-source-v8.mjs';
const parent = '2ad38ba1a89a869649eec6c6b993dc896f1fde25', commit = 'e85cda5dc049d1ffc20ed1d7d18ae40729e68d77';
const prior = {path: helper, sha256: 'eaf2b742506853c96dd2b54377b100a000b2bf0b4dd023d33d38a619e9b8f396', bytes: 24205};
const current = {path: helper, sha256: 'e597e8f6b939a3c8ee0c8230561c42cbde84d5497471726f8b75075e096ff1f9', bytes: 25935};
const functionImage = 'e20335d806df5516e3faac54f134208836b010b9989583e45e3acecca913afd6';
const hash = raw => createHash('sha256').update(raw).digest('hex');
const literal = row => `sha256:'${row.sha256}',bytes:${row.bytes}`;
const root = mkdtempSync(join(tmpdir(), 'select-v8-consumers-'));
const git = (args, options = {}) => execFileSync('git', args, {cwd: root, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024, ...options}).trim();
try {
  execFileSync('git', ['clone', '-q', '--shared', '--no-checkout', source, root]);
  const head = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: source, encoding: 'utf8'}).trim();
  const at = revision => git(['update-ref', '--no-deref', 'HEAD', revision]);
  at(head);
  assert.equal(hash(Function.prototype.toString.call(selectDialogFiniteSuccessor)), functionImage);

  const owner = historicalRepairSelectSourceOwner({root: source, line: 'main'});
  const paths = new Set([...owner.bound.map(row => row.path), 'projects/ngx-material-legacy/package.json',
    'scripts/canonical-source-guard-plan.mjs', 'scripts/upstream-packed-run-evidence.mjs']);
  for (const path of paths) {
    mkdirSync(dirname(join(root, path)), {recursive: true});
    copyFileSync(join(source, path), join(root, path));
  }
  const read = path => readFileSync(join(root, path));
  const consumers = {
    'scripts/current-sass-source.mjs': () => createCurrentSassSource({root}),
    'scripts/historical-contract-repair-source.mjs': () => historicalRepairSelectSourceOwner({root, line: 'main'}),
    'scripts/inventory-reference-proposal.mjs': () => prepareInventoryReferenceSourceMetadata({root, read}),
  };
  const histories = Object.keys(consumers).map(path => {
    const text = readFileSync(join(source, path), 'utf8');
    for (const row of [prior, current]) assert.equal(text.split(literal(row)).length, 2, path + ' pins each version once');
    const body = text.match(/^function assertSelectV8History\(root,current\)\{\n[\s\S]*?^\}$/m)[0];
    return new Function('assert', 'execFileSync', 'hash', 'process', 'return ' + body)(assert, execFileSync, hash, process);
  });

  // Exact recorded history is accepted; any other current identity is not.
  assert.deepEqual(historicalRepairSelectSourceOwner({root, line: 'main'}).bound, owner.bound);
  for (const history of histories) {
    history(root, current);
    for (const wrong of [prior, {...current, bytes: current.bytes + 1}, {...current, sha256: '0'.repeat(64)}]) {
      assert.throws(() => history(root, wrong), {code: 'ERR_ASSERTION'});
    }
  }

  // The predecessor is retained as history, never accepted as the current helper.
  const saved = read(helper), old = execFileSync('git', ['show', parent + ':' + helper], {cwd: source});
  assert.deepEqual({path: helper, sha256: hash(old), bytes: old.length}, prior);
  for (const bytes of [old, Buffer.concat([saved, Buffer.from('\n')])]) {
    try {
      writeFileSync(join(root, helper), bytes);
      for (const create of Object.values(consumers)) assert.throws(create, {code: 'ERR_ASSERTION'});
    } finally { writeFileSync(join(root, helper), saved); }
  }

  // A checkout that lacks the recorded commit is rejected by every consumer.
  at(parent);
  for (const create of Object.values(consumers)) assert.throws(create, /merge-base/);

  // So is one with a later, unrecorded change to the helper.
  const env = {...process.env, GIT_INDEX_FILE: join(root, '.git', 'control-index'),
    GIT_AUTHOR_NAME: 'fixture', GIT_AUTHOR_EMAIL: 'fixture@invalid', GIT_COMMITTER_NAME: 'fixture', GIT_COMMITTER_EMAIL: 'fixture@invalid'};
  git(['read-tree', head], {env});
  const blob = git(['hash-object', '-w', '--stdin'], {input: Buffer.concat([saved, Buffer.from('\n')])});
  git(['update-index', '--cacheinfo', '100644,' + blob + ',' + helper], {env});
  at(git(['commit-tree', git(['write-tree'], {env}), '-p', head, '-m', 'fixture'], {env}));
  for (const create of Object.values(consumers)) assert.throws(create, /unrecorded select source successor/);

  at(head);
  for (const history of histories) history(root, current);
  consumers['scripts/historical-contract-repair-source.mjs']();
  console.log('PASS: Select V8 JavaScript consumer bindings and history controls at ' + commit.slice(0, 9));
} finally { rmSync(root, {recursive: true, force: true}); }
