/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Run the archived wrapper assertions with the Node runtime recorded in the fixture. */
import assert from 'node:assert/strict';
import {execFileSync, spawnSync} from 'node:child_process';
import {closeSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import {
  downloadRuntimeArchive, runtimeProfile, verifyRuntimeArchive, verifyRuntimeExecutable,
} from '../scripts/consumer-floor-runtime.mjs';

const [root] = process.argv.slice(2);
const readSubject = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
const version = readSubject('toolchain-lock.json').repository.node;
const plan = JSON.parse(readFileSync(new URL('../compatibility/rc/consumer-floor-plan.json', import.meta.url), 'utf8'));
const {platform, pin} = runtimeProfile(plan, process.platform, process.arch, version);
const source = readSubject('nix/tool-sources.json').node;
const sourceArch = process.arch === 'x64' ? 'x86_64-linux' : 'aarch64-linux';
assert.equal(source.version, version);
assert.equal(source[sourceArch].url, pin.url);
assert.equal(source[sourceArch].hash, `sha256-${Buffer.from(pin.sha256, 'hex').toString('base64')}`);

const env = {...process.env};
delete env.NODE_OPTIONS;
delete env.NODE_PATH;
function runProbe(executable) {
  process.stdout.write(execFileSync(executable, ['tests/historical_consumer_wrapper_metadata_probe.mjs'], {
    cwd: root, timeout: 180000, env: {...env, PATH: `${dirname(executable)}:${env.PATH}`},
  }));
}

if (process.versions.node === version) {
  runProbe(process.execPath);
} else {
  const directory = mkdtempSync(join(tmpdir(), 'ngx-wrapper-runtime-'));
  try {
    const archive = join(directory, 'node.tar.xz');
    const cached = process.env.FLOOR_NODE_ARCHIVE;
    const bytes = cached ? readFileSync(cached) : await downloadRuntimeArchive(pin, version);
    verifyRuntimeArchive(bytes, pin);
    writeFileSync(archive, bytes, {flag: 'wx'});
    const executable = join(directory, 'node');
    const destination = openSync(executable, 'wx', 0o700);
    try {
      const result = spawnSync('tar', ['-xJOf', archive, `node-v${version}-${platform}/bin/node`], {
        stdio: ['ignore', destination, 'pipe'], encoding: 'utf8', timeout: 30000,
      });
      if (result.error) throw result.error;
      assert.equal(result.status, 0, result.stderr);
    } finally {
      closeSync(destination);
    }
    verifyRuntimeExecutable(executable, version, platform, (command, args) => ({
      stdout: execFileSync(command, args, {encoding: 'utf8', env, timeout: 10000}),
    }));
    runProbe(executable);
  } finally {
    rmSync(directory, {recursive: true, force: true});
  }
}
