/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {hostedBrowserRuntimeSource} from '../scripts/hosted-browser-runtime-source.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const self = 'scripts/hosted-browser-runtime-source.mjs';
const pointer = 'scripts/browser-pointer-input.mjs';
const probe = 'tests/browser_pointer_input_probe.mjs';
const matrix = 'scripts/browser-matrix-acceptance.mjs';
const cells = 'scripts/browser-required-cells.mjs';
const framePath = 'compatibility/rc/main-current-hosted-browser-runtime-source-v1.json';
const base = 'deab32dd4fd15af8c4dc4cd2a1c974ff02a51940';
const first = '8c41244031a1144d0792cc9bc4d882bb4b182a66';
const parent = '42a2f2b0afd8e3f525d3f0d04b09b96a3cd0bb04';
const commit = '152933131bee03f84830a420c47b05bc455378f1';
const read = path => readFileSync(root + path);
const git = args => execFileSync('git', ['--no-replace-objects', ...args], {
  cwd: root, env: {PATH: process.env.PATH, GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1'},
  maxBuffer: 8 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'],
});
const identity = (path, bytes) => ({
  path, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length,
});
const at = (revision, path) => identity(path, git(['show', revision + ':' + path]));
const readerHash = identity(self, read(self)).sha256;
const run = ({reader = read, source = git, pin = readerHash} = {}) =>
  hostedBrowserRuntimeSource(reader, source, pin);

const subject = run();
const frame = JSON.parse(read(framePath));
const members = git(['diff', '--name-only', '--no-renames', parent, commit]).toString().trim().split('\n');
assert.equal(members.length, 7);

// Every step is exact at its own commit, in order, and starts with the unchanged frame.
const frameSteps = frame.transitions.flatMap(step =>
  step.members.map(row => ({...row, commit: step.source_commit})));
assert.deepEqual(subject.steps.slice(0, frameSteps.length), frameSteps);
assert.deepEqual(subject.steps.slice(frameSteps.length),
  members.map(path => ({before: at(parent, path), after: at(commit, path), commit})));

// Twice-changed paths keep the historical starting identity and reach the current bytes.
for (const path of [pointer, probe]) {
  assert.deepEqual(subject.transitions.get(path),
    {before: at(base, path), after: at(commit, path), commits: [first, commit]});
}
for (const {before, after, commit: only} of frameSteps.filter(row => !members.includes(row.after.path))) {
  assert.deepEqual(subject.transitions.get(after.path), {before, after, commit: only});
}
assert.equal(subject.transitions.size, new Set(subject.steps.map(row => row.after.path)).size);
for (const {path, sha256, bytes} of subject.bound) {
  assert.deepEqual(identity(path, read(path)), {path, sha256, bytes});
}
assert.equal(new Set(subject.bound.map(row => row.path)).size, subject.bound.length);

const rejects = (options, name) =>
  assert.throws(() => run(options), error => error?.code === 'ERR_ASSERTION', name);
const substitute = (path, bytes) => ({
  reader: name => name === path ? bytes : read(name),
});
let rejected = 0;
const reject = (options, name) => { rejects(options, name); rejected++; };
reject({pin: '0'.repeat(64)}, 'wrong reader pin');
for (const path of [self, framePath, matrix, ...members]) {
  reject(substitute(path, Buffer.concat([read(path), Buffer.from('\n')])), 'changed ' + path);
}
reject(substitute(pointer, git(['show', first + ':' + pointer])), 'superseded pointer bytes');

// Changed history: an extra, missing or reordered commit, a changed parent or member set, or old blob.
const answer = (match, change) => ({
  source: args => match(args) ? Buffer.from(change(git(args).toString())) : git(args),
});
const log = path => args => args[0] === 'log' && args.at(-1) === path;
for (const path of [pointer, cells, matrix]) {
  reject(answer(log(path), text => 'f'.repeat(40) + '\n' + text), 'later commit ' + path);
}
reject(answer(log(pointer), () => first + '\n'), 'missing successor');
reject(answer(log(pointer), () => commit + '\n'), 'missing frame commit');
reject(answer(log(pointer), text => text.trim().split('\n').reverse().join('\n')), 'reordered history');
for (const revision of [first, commit]) {
  reject(answer(args => args[0] === 'rev-list' && args.at(-1) === revision,
    text => text.trim() + ' ' + base), 'merge parent ' + revision);
  reject(answer(args => args[0] === 'diff' && args.at(-1) === revision,
    text => text + 'M\tunreviewed.mjs\n'), 'extra member ' + revision);
}
for (const revision of [base, first, parent, commit]) {
  const path = revision === base ? 'testing/legacy-runner/owned-chrome-lifecycle.cjs' : pointer;
  reject(answer(args => args[0] === 'show' && args[1] === revision + ':' + path,
    text => text + '\n'), 'changed historical blob ' + revision);
}
const notAncestor = new Error('not an ancestor');
for (const pair of [[first, 'HEAD'], [first, parent], [commit, 'HEAD']]) {
  assert.throws(() => run({source: args => {
    if (args[0] === 'merge-base' && args[2] === pair[0] && args[3] === pair[1]) throw notAncestor;
    return git(args);
  }}), error => error === notAncestor);
  rejected++;
}
console.log(JSON.stringify({result: 'pass', steps: subject.steps.length,
  transitions: subject.transitions.size, bound: subject.bound.length, rejected, reader: identity(self, read(self))}));
