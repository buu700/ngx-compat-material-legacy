/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {basename, join, relative, resolve, sep} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';
import {withChromium} from './check-companion-computed-styles.mjs';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {extractArchive, verifyArchive} from './overlay-inherited-archive.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {verifyOverlayLifecycle} from '../testing/overlay-inherited/lifecycle-assertions.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixture = 'testing/overlay-inherited/lifecycle-consumer.mjs';
const assertions = 'testing/overlay-inherited/lifecycle-assertions.mjs';
const toolchainPath = 'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json';
const toolchainDigest = '9bea706e15623e1af2f539a73140618286e5e83ab119ec6543cdf122b26d52ad';
const page = '<!doctype html><meta charset="utf-8"><script defer src="/app.js"></script>';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const fileHash = path => hash(readFileSync(path));
const within = (path, parent) => path.startsWith(parent + sep);
const [archive, expectedDigest, outputDir, nonce] = process.argv.slice(2);

assert.equal(process.argv.length, 6, 'expected archive, digest, output directory, and nonce');
assert.match(expectedDigest, /^[a-f0-9]{64}$/);
assert.match(nonce, /^[a-f0-9]{32}$/);

const profile = selectInheritedNativeProfile(root);
assert.equal(profile.id, 'linux-x64-nix-node24.22.3-chromium151');
const modules = realpathSync(join(root, 'node_modules'));
const fixtureBytes = readEvidenceMember(root, fixture);
const assertionBytes = readEvidenceMember(root, assertions);

function verifyInputs() {
  assert.equal(fileHash(archive), expectedDigest, 'packed library changed');
  assert.ok(readEvidenceMember(root, fixture).equals(fixtureBytes));
  assert.ok(readEvidenceMember(root, assertions).equals(assertionBytes));
  const toolchain = readEvidenceMember(root, toolchainPath);
  assert.equal(hash(toolchain), toolchainDigest);
  assert.deepEqual(captureToolchain(root), JSON.parse(toolchain).identity);
  profile.check();
  for (const name of ['core', 'compiler', 'cdk']) {
    const installed = realpathSync(join(modules, '@angular', name));
    assert.ok(within(installed, modules));
    const manifest = JSON.parse(readEvidenceMember(installed, 'package.json'));
    assert.equal(manifest.name, '@angular/' + name);
    assert.equal(manifest.version, '22.1.7');
  }
}

verifyInputs();
mkdirSync(outputDir, {recursive: true});
const stage = mkdtempSync(join(realpathSync(outputDir), 'overlay-lifecycle-'));
const members = extractArchive(profile.python, archive, stage);
verifyArchive(profile.python, archive, stage);
const packed = join(stage, 'package');
const manifest = JSON.parse(readEvidenceMember(packed, 'package.json'));
assert.equal(manifest.name, '@ngx-compat/material-legacy');
assert.ok(manifest.version.startsWith('22.'));
const fixtureFile = join(stage, 'consumer.mjs');
writeFileSync(fixtureFile, fixtureBytes, {flag: 'wx'});

const dist = join(stage, 'dist');
mkdirSync(dist);
const require = createRequire(join(root, 'package.json'));
const build = await require('esbuild').build({
  absWorkingDir: root,
  entryPoints: [fixtureFile],
  outfile: join(dist, 'app.js'),
  nodePaths: [modules],
  bundle: true,
  platform: 'browser',
  format: 'iife',
  metafile: true,
  logLevel: 'silent',
  plugins: [{
    name: 'packed Legacy Select entry point',
    setup(builder) {
      builder.onResolve({filter: /^@ngx-compat\/material-legacy(?:\/|$)/}, ({path}) => {
        const name = '.' + path.slice(manifest.name.length);
        const file = manifest.exports[name]?.default;
        assert.equal(typeof file, 'string', 'unrecognized packed export ' + name);
        assert.ok(file.startsWith('./'));
        readEvidenceMember(packed, file.slice(2));
        return {path: join(packed, file)};
      });
    },
  }],
});

const bundleInputs = Object.keys(build.metafile.inputs).map(name => {
  const absolute = realpathSync(resolve(root, name));
  assert.ok(within(absolute, stage) || within(absolute, modules), 'unexpected bundle input ' + name);
  const path = within(absolute, stage) ? relative(stage, absolute) : 'node_modules/' + relative(modules, absolute);
  return {path, sha256: fileHash(absolute), absolute};
}).sort((a, b) => a.path.localeCompare(b.path));
assert.ok(bundleInputs.some(row => row.path === 'package/' + manifest.exports['./legacy-select'].default.slice(2)));
assert.ok(bundleInputs.some(row => row.path.endsWith('/@angular/cdk/fesm2022/overlay.mjs')));
assert.equal(new Set(bundleInputs.map(row => row.path)).size, bundleInputs.length);
writeFileSync(join(dist, 'index.html'), page, {flag: 'wx'});

const {browser, observations} = await withChromium(dist, async ({send, evaluate, browser, port}) => {
  assert.equal(browser, profile.browser_product);
  const observations = [];
  for (const observer of ['native', 'unavailable']) {
    for (const mode of ['zoneful', 'zoneless']) {
      const id = nonce + '-' + observations.length;
      const parameters = new URLSearchParams({id, mode, observer});
      await send('Page.navigate', {url: 'http://127.0.0.1:' + port + '/index.html?' + parameters});
      const deadline = performance.now() + 30000;
      let observation;
      do {
        observation = await evaluate('window.overlayRemovalObservation ?? null');
        if (observation?.id === id) break;
        await pause(100);
      } while (performance.now() < deadline);
      assert.equal(observation?.id, id, 'overlay lifecycle fixture did not complete');
      assert.equal(observation.error, undefined);
      assert.equal(observation.mode, mode);
      assert.equal(observation.observer, observer);
      observations.push(observation);
    }
  }
  return {browser, observations};
}, {debugPort: 0, requireAnnouncedEndpoint: true});

const contracts = verifyOverlayLifecycle(observations);
verifyArchive(profile.python, archive, stage);
for (const {absolute, sha256} of bundleInputs) assert.equal(fileHash(absolute), sha256);
verifyInputs();
const bundleInputPath = join(stage, 'bundle-inputs.json');
const reportedInputs = bundleInputs.map(({path, sha256}) => ({path, sha256}));
writeFileSync(bundleInputPath, JSON.stringify(reportedInputs) + '\n', {flag: 'wx'});
const stagedFiles = ['consumer.mjs', 'dist/index.html', 'dist/app.js', 'bundle-inputs.json'].map(path => {
  const bytes = readEvidenceMember(stage, path);
  return {path, sha256: hash(bytes), bytes: bytes.length};
});

console.log(JSON.stringify({
  schema_version: 1,
  kind: 'overlay-lifecycle-live-native',
  nonce,
  artifact_sha256: expectedDigest,
  artifact_members: members.length,
  stage: basename(stage),
  profile: profile.id,
  browser,
  observations,
  contracts,
  staged_files: stagedFiles,
}));
