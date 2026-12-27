/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
'use strict';

const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const {mkdtempSync, readFileSync, rmSync, writeFileSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');
const {test} = require('node:test');

for (const bin of ['scripts/migrate-legacy-cli.mjs', 'migration/dist/package/bin/migrate-legacy.js']) {
  test(bin + ' validates every option before applying edits', t => {
    const root = mkdtempSync(join(tmpdir(), 'migration options '));
    t.after(() => rmSync(root, {recursive: true, force: true}));
    const target = join(root, 'consumer.ts');
    const source = "import {MatLegacyButtonModule} from '@angular/material/legacy-button';";
    writeFileSync(target, source);
    const run = (...args) => spawnSync(process.execPath, [join(__dirname, '../..', bin), target, ...args],
      {encoding: 'utf8', cwd: root, timeout: 15000});
    for (const args of [['--apply', '--dry-run'], ['--dry-run', '--apply'],
      ['--apply', '--dryrun'], ['--apply', '--json=false'], ['-x'], ['--aply']]) {
      const result = run(...args);
      assert.equal(result.status, 2, result.stderr);
      assert.equal(readFileSync(target, 'utf8'), source);
    }
    for (const args of [[], ['--dry-run']]) {
      const result = run(...args, '--json');
      assert.equal(result.status, 0, result.stderr);
      assert.equal(JSON.parse(result.stdout).mode, 'dry-run');
      assert.equal(readFileSync(target, 'utf8'), source);
    }
    const result = run('--apply');
    assert.equal(result.status, 0, result.stderr);
    assert.equal(readFileSync(target, 'utf8'), source.replace('@angular/material', '@ngx-compat/material-legacy'));
  });
}
