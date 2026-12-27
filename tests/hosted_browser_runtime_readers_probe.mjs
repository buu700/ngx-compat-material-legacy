/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/**
 * Check how both source readers consume the hosted browser steps. Their complete entry points
 * need the installed workspace, so this evaluates their exact step-handling source on its own.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {hostedBrowserRuntimeSource} from '../scripts/hosted-browser-runtime-source.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = path => readFileSync(root + path);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const git = args => execFileSync('git', ['--no-replace-objects', ...args], {
  cwd: root, env: {PATH: process.env.PATH, GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1'},
  maxBuffer: 8 * 1024 * 1024,
});
const original = (_root, commit, path) => git(['show', commit + ':' + path]);
const reference = read('scripts/browser-reference-source.mjs').toString();
const inventory = read('scripts/current-inventory-source-subject.mjs').toString();
const section = (text, start, end) => {
  assert.equal(text.split(start).length, 2, start);
  const from = text.indexOf(start), to = text.indexOf(end, from);
  assert.ok(to > from, end);
  return text.slice(from, to);
};

// Both readers pin the physical hosted reader.
const readerHash = hash(read('scripts/hosted-browser-runtime-source.mjs'));
for (const text of [reference, inventory]) {
  const pins = [...text.matchAll(/=hostedBrowserRuntimeSource\([^']*'([0-9a-f]{64})'\);/g)];
  assert.deepEqual(pins.map(match => match[1]), [readerHash]);
}
const runtime = hostedBrowserRuntimeSource(read, git, readerHash);
const twice = [...runtime.transitions].filter(([, row]) => row.commits).map(([path]) => path);
assert.deepEqual(twice.sort(), ['scripts/browser-pointer-input.mjs', 'tests/browser_pointer_input_probe.mjs']);

const rejects = action => assert.throws(action, {code: 'ERR_ASSERTION'});
let rejected = 0;
const reject = action => { rejects(action); rejected++; };

// The browser reference reader maps every recorded identity to the current one.
const auxiliarySource = section(reference, 'function currentBrowserAuxiliarySources(',
  'export const BROWSER_REFERENCE_PACKET');
const auxiliary = (source = hostedBrowserRuntimeSource) => new Function('assert', 'execFileSync', 'hash', 'original',
  'readCheckerOwnerMember', 'hostedBrowserRuntimeSource', auxiliarySource + 'return currentBrowserAuxiliarySources;')(
  assert, execFileSync, hash, original, (_root, path) => read(path), source);
const {qualify, bound} = auxiliary()(root, 'main', read);
for (const {before, after} of runtime.steps) {
  const current = runtime.transitions.get(after.path).after;
  for (const ref of [before, after]) {
    assert.deepEqual(qualify(ref), current);
    assert.deepEqual(qualify({path: ref.path, sha256: ref.sha256}), {path: ref.path, sha256: current.sha256});
    reject(() => qualify({...ref, bytes: ref.bytes + 1}));
  }
  reject(() => qualify({...after, sha256: '0'.repeat(64)}));
}
for (const ref of runtime.bound) assert.ok(bound.some(row => row.path === ref.path && row.sha256 === ref.sha256));
assert.equal(qualify({path: 'scripts/unlisted.mjs', sha256: '0'.repeat(64)}), null);
const altered = change => () => auxiliary((...args) => {
  const subject = hostedBrowserRuntimeSource(...args);
  return {...subject, steps: change(subject.steps)};
})(root, 'main', read);
const matrix = 'scripts/browser-matrix-acceptance.mjs';
for (const path of [matrix, ...twice]) {
  reject(altered(steps => steps.filter(step => step.after.path !== path)));
}
reject(altered(steps => steps.slice().reverse()));

// The inventory applies each step at its own commit and keeps all comparison bytes.
const apply = new Function('assert', 'equal', 'git', 'rows', 'browserRuntime',
  section(inventory, ' for(const {before,after,commit} of browserRuntime.steps){', ' const unique=new Map(browserRuntime.bound'));
const fold = (rows, subject = runtime) => {
  apply(assert, (a, b) => a.equals(b), git, rows, subject);
  return rows;
};
const seed = (ref, bytes) => new Map([[ref.path, {before: ref, after: ref,
  images: new Map([[ref.sha256, {ref, bytes}]])}]]);
const checkRows = rows => {
  assert.deepEqual([...rows.keys()].sort(), [...runtime.transitions.keys()].sort());
  for (const [path, {before, after}] of runtime.transitions) {
    const row = rows.get(path);
    assert.deepEqual([row.before, row.after], [before, after]);
    const steps = runtime.steps.filter(step => step.after.path === path);
    assert.deepEqual([...row.images.keys()], [before.sha256, ...steps.map(step => step.after.sha256)]);
    for (const [sha256, {ref, bytes}] of row.images) {
      assert.deepEqual({path, sha256: hash(bytes), bytes: bytes.length}, ref);
      assert.equal(ref.sha256, sha256);
    }
    assert.ok(row.images.get(after.sha256).bytes.equals(read(path)));
  }
};
checkRows(fold(new Map()));
const first = runtime.steps.find(step => step.after.path === twice[0]);
const prior = original(root, first.commit + '^', twice[0]);
checkRows(fold(seed(first.before, prior)));
reject(() => fold(seed(first.after, original(root, first.commit, twice[0]))));
reject(() => fold(seed(first.before, Buffer.concat([prior, Buffer.from('\n')]))));
reject(() => fold(new Map(), {...runtime, steps: runtime.steps.slice().reverse()}));

console.log(JSON.stringify({result: 'pass', steps: runtime.steps.length, twice_changed: twice.length, rejected}));
