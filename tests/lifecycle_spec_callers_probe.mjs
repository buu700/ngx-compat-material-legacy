/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Source-only check of the direct lifecycle inventory callers. It grants no execution or admission claim. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {autocompleteCurrentSpecSourceSuccessor, verifyAutocompleteNoopTestSource}
  from '../scripts/autocomplete-current-spec-source-successor.mjs';
import {lifecycleSpecInventoryCommit} from '../scripts/current-historical-spec-inventory.mjs';
import {currentToolMatrixSource} from '../scripts/current-tool-matrix-source.mjs';
import {mainTooltipRoutingSource} from '../scripts/tooltip-material16-routing-epoch.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const specRoot = 'projects/ngx-material-legacy/';
const autocompletePath = specRoot + 'legacy-autocomplete/autocomplete.spec.ts';
const inventoryPath = 'testing/legacy-runner/historical-inventory.json';
const helperPath = 'scripts/current-historical-spec-inventory.mjs';
const lifecyclePaths = [autocompletePath, specRoot + 'legacy-menu/menu.spec.ts', specRoot + 'legacy-tabs/tab-group.spec.ts'];
const noopAfter = {path: autocompletePath,
  sha256: 'f4e466e6054d23a3786ba3714afa33926eda5747709a3b1306cf720105d33732', bytes: 168129};
const laterCommits = ['275afd171500a40212be1dedf7a2b9bb22230fec', 'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0'];
const env = {PATH: process.env.PATH, LC_ALL: 'C', GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1',
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null'};
const git = args => execFileSync('git', ['--no-replace-objects', ...args], {cwd: root, env, maxBuffer: 1 << 24});
const reference = (path, bytes) =>
  ({path, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length});
const physical = path => readFileSync(join(root, path));

const callers = {
  tooltip: base => mainTooltipRoutingSource(base),
  autocomplete: base => autocompleteCurrentSpecSourceSuccessor(
    {root: base, line: 'main', read: path => readFileSync(join(base, path))}),
  matrix: base => currentToolMatrixSource({root: base}),
};
const boundRefs = source => source.bound ?? source.refs;
const live = Object.fromEntries(Object.entries(callers).map(([name, make]) => [name, make(root)]));
for (const [name, source] of Object.entries(live)) {
  source.assertCurrent();
  const paths = name === 'autocomplete' ? [autocompletePath, helperPath]
    : [...lifecyclePaths, inventoryPath, helperPath];
  for (const path of paths) {
    assert.deepEqual(boundRefs(source).filter(ref => ref.path === path), [reference(path, physical(path))], name + ' ' + path);
  }
}
assert.deepEqual(live.autocomplete.noop_after, noopAfter);
assert.deepEqual(live.autocomplete.after, reference(autocompletePath, physical(autocompletePath)));

// The no-op identity stays historical while the working file is named separately.
const expected = live.autocomplete.motion_after;
const verify = (overrides = {}) => verifyAutocompleteNoopTestSource({physical, git, expected, ...overrides});
const noop = verify();
assert.deepEqual(noop.after, noopAfter);
assert.deepEqual(reference(autocompletePath, noop.bytes), noopAfter);
assert.deepEqual(noop.current, live.autocomplete.after);
assert.ok(noop.currentBytes.equals(physical(autocompletePath)));
assert.deepEqual(noop.laterCommits, laterCommits);

let rejected = 0;
const rejects = (label, operation) => {
  assert.throws(operation, {code: 'ERR_ASSERTION'}, label);
  rejected++;
};
rejects('no-op spec as the working file', () =>
  verify({physical: path => path === autocompletePath ? noop.bytes : physical(path)}));
rejects('changed helper', () =>
  verify({physical: path => path === helperPath ? Buffer.from('changed') : physical(path)}));
const isHistory = args => args[0] === 'log' && args.at(-1) === autocompletePath;
rejects('unregistered later commit', () => verify({git: args =>
  isHistory(args) ? Buffer.concat([git(args), Buffer.from('0'.repeat(40) + '\n')]) : git(args)}));
rejects('missing later commit', () => verify({git: args =>
  isHistory(args) ? Buffer.from(laterCommits[0] + '\n') : git(args)}));

const scratch = mkdtempSync(join(tmpdir(), 'lifecycle-spec-callers-'));
try {
  const paths = new Set(Object.values(live).flatMap(source => boundRefs(source).map(ref => ref.path)));
  for (const path of paths) {
    mkdirSync(dirname(join(scratch, path)), {recursive: true});
    copyFileSync(join(root, path), join(scratch, path));
  }
  // Read the existing objects through a separate HEAD. Nothing is written to the source repository.
  execFileSync('git', ['init', '-q', '--template=', scratch], {env});
  const objects = resolve(root, git(['rev-parse', '--git-path', 'objects']).toString().trim());
  mkdirSync(join(scratch, '.git/objects/info'), {recursive: true});
  writeFileSync(join(scratch, '.git/objects/info/alternates'), objects + '\n');
  const setHead = commit => writeFileSync(join(scratch, '.git/HEAD'), commit + '\n');
  const head = git(['rev-parse', 'HEAD']).toString().trim();
  setHead(head);
  for (const [name, make] of Object.entries(callers)) {
    const source = make(scratch);
    source.assertCurrent();
    const targets = name === 'autocomplete' ? [...lifecyclePaths, helperPath]
      : [...lifecyclePaths, inventoryPath, helperPath];
    for (const path of targets) {
      const file = join(scratch, path), saved = readFileSync(file);
      writeFileSync(file, Buffer.concat([saved, Buffer.from('\n')]));
      rejects(name + ' cold ' + path, () => make(scratch));
      if (boundRefs(source).some(ref => ref.path === path)) {
        rejects(name + ' late ' + path, () => source.assertCurrent());
      }
      writeFileSync(file, saved);
      source.assertCurrent();
    }
    // A history that ends before the recorded commit cannot supply the current identity.
    setHead(git(['rev-parse', (name === 'autocomplete' ? laterCommits[1] : lifecycleSpecInventoryCommit) + '^'])
      .toString().trim());
    rejects(name + ' earlier history', () => make(scratch));
    setHead(head);
    make(scratch).assertCurrent();
  }
} finally {
  rmSync(scratch, {recursive: true, force: true});
}
console.log(JSON.stringify({result: 'pass', callers: Object.keys(callers), rejected}));
