/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join, posix} from 'node:path';
import {gunzipSync} from 'node:zlib';

const capsulePath = 'compatibility/rc/main-hydration-server-runtime-22.2.1.json';
const memberDirectory = 'compatibility/rc/main-hydration-server-runtime-members';
const capsuleSha256 = '3d34d63ec1caeb7b2cac7d4f910685ba7532acc52f0b7065c3415a0b4c57e666';
const frameworkVersion = '22.2.1';
const packageNames = [
  '@angular/core', '@angular/common', '@angular/compiler', '@angular/platform-browser',
  '@angular/platform-server', 'xhr2',
];
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function writeModule(directory, filename, bytes) {
  assert.ok(!posix.isAbsolute(filename) && !filename.split('/').includes('..'));
  const destination = join(directory, 'node_modules', filename);
  mkdirSync(dirname(destination), {recursive: true});
  writeFileSync(destination, bytes, {flag: 'wx'});
}

/** Prepare a separate Main JIT fixture with matching patched framework packages. */
export function prepareMainHydrationServerRuntime(model, repository) {
  assert.equal(model.line, 'main');
  const bytes = readFileSync(join(repository, capsulePath));
  assert.equal(sha256(bytes), capsuleSha256, 'Main hydration runtime capsule changed');
  const capsule = JSON.parse(bytes);
  assert.equal(capsule.schema_version, 1);
  assert.equal(capsule.line, 'main');
  assert.equal(capsule.framework_version, frameworkVersion);
  assert.deepEqual(capsule.packages.map(record => record.name), packageNames);

  const directory = mkdtempSync(join(tmpdir(), 'main-hydration-runtime-'));
  const dispose = () => rmSync(directory, {recursive: true, force: true});
  const installed = [];
  try {
    for (const record of capsule.packages) {
      assert.equal(record.version, record.name === 'xhr2' ? '0.2.1' : frameworkVersion);
      for (const member of record.members) {
        assert.equal(member.archive_member, 'package/' + member.module_path);
        assert.match(member.sha256, /^[0-9a-f]{64}$/);
        const stored = readFileSync(join(repository, memberDirectory, member.sha256 + '.gz'));
        assert.equal(sha256(stored), member.stored_sha256);
        const raw = gunzipSync(stored);
        assert.equal(sha256(raw), member.sha256);
        assert.equal(raw.length, member.bytes);
        if (member.module_path === 'package.json') {
          const manifest = JSON.parse(raw);
          assert.equal(manifest.name, record.name);
          assert.equal(manifest.version, record.version);
        }
        writeModule(directory, record.name + '/' + member.module_path, raw);
      }
      installed.push({name: record.name, version: record.version, archive_sha256: record.archive_sha256,
        integrity: record.integrity, archive_sri_verified: true, runtime_members: record.members.length});
    }
    for (const [path, source] of model.sources) {
      if (path.startsWith('@angular/cdk/') || path.startsWith('@angular/material/')) {
        writeModule(directory, path, source);
      }
    }
    for (const name of ['rxjs', 'tslib']) {
      symlinkSync(model.borrowed[name].root, join(directory, 'node_modules', name), 'dir');
    }
    return {line: model.line, root: directory, borrowed: model.borrowed, dispose,
      server: {capsule_sha256: capsuleSha256, installed, platform_server_version: frameworkVersion,
        scope: 'Patched Main public framework runtime with the retained Material and CDK reference packages.'}};
  } catch (error) {
    dispose();
    throw error;
  }
}
