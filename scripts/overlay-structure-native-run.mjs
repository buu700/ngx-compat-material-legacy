/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, readFileSync, realpathSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {basename, dirname, join, relative, resolve, sep} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';
import {withChromium} from './check-companion-computed-styles.mjs';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {extractArchive, verifyArchive} from './overlay-inherited-archive.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {structureCases, verifyOverlayStructure} from '../testing/overlay-inherited/structure-assertions.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fixture = 'testing/overlay-inherited/structure-consumer.mjs';
const profileCatalog = 'compatibility/rc/inherited-native-profiles.json';
const installedGraph = 'f92452edc52b2f000780e96898d3e99d89a1181be685dadc894a204a9c9f7b38';
const page = '<!doctype html><html><head><script defer src="/app.js"></script></head><body></body></html>';
const toolchainRecords = {
  'linux-x64-nix-node24.22.3-chromium151': [
    'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json',
    '9bea706e15623e1af2f539a73140618286e5e83ab119ec6543cdf122b26d52ad',
  ],
};
const peers = {
  '@angular/core/package.json': 'fd7e79e557a78aa4ac6617a6056dbb461b07286ee5915bceec9af9e07742acbf',
  '@angular/cdk/package.json': 'ec60a5803a214c9b9d8bcdc2de0b0c294ecdd420d680d0e95e686f7aa4d46933',
  '@angular/cdk/fesm2022/_overlay-module-chunk.mjs': '19811e7834a48d0a7358b5489487d8c025e51d0efe2f14c7881a0d91be736c8b',
  '@angular/cdk/fesm2022/portal.mjs': '3a6fef548d07cebf7e4f7a86ea703016e4acc5d1e897765ad6e7b528671dfa3c',
  '@angular/material/package.json': '5d33c35b56f9834d36a3be0ce4dc37892e689bceb1727de0cf223f10ab8f28af',
  'zone.js/package.json': '8195927048e4864e8aa1d01f9b24b423c0d8e5fc430b64bfa9b851e247f38b6e',
};

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const hashFile = path => hash(readFileSync(path));
const within = (path, directory) => path.startsWith(directory + sep);
const [archive, expectedDigest, outputDir, nonce] = process.argv.slice(2);
assert.equal(process.argv.length, 6, 'expected archive, digest, output directory, and nonce');
assert.match(expectedDigest, /^[a-f0-9]{64}$/);
assert.match(nonce, /^[a-f0-9]{32}$/);

assert.equal(hash(readEvidenceMember(root, profileCatalog)), 'c7cbff2d8694dcfcf279ed31b72d9e9390b5ed81aedbd2033507224a98ee98a2');
const profile = selectInheritedNativeProfile(root);
const toolchainRecord = toolchainRecords[profile.id];
assert.ok(toolchainRecord, 'the overlay structure fixture requires the reviewed main native profile');
const [toolchainPath, toolchainDigest] = toolchainRecord;
const modules = realpathSync(join(root, 'node_modules'));

function verifyInputs() {
  assert.equal(hashFile(archive), expectedDigest, 'packed library changed');
  for (const [path, digest] of Object.entries(peers)) {
    const absolute = realpathSync(join(modules, path));
    assert.ok(within(absolute, modules), 'peer file resolved outside node_modules');
    assert.equal(hashFile(absolute), digest, 'reviewed minimum peer changed ' + path);
  }
  const toolchain = readEvidenceMember(root, toolchainPath);
  assert.equal(hash(toolchain), toolchainDigest);
  assert.deepEqual(captureToolchain(root), JSON.parse(toolchain).identity);
  profile.check();
}

verifyInputs();
mkdirSync(outputDir, {recursive: true});
const stage = mkdtempSync(join(realpathSync(outputDir), 'overlay-structure-'));
const members = extractArchive(profile.python, archive, stage);
verifyArchive(profile.python, archive, stage);
const packed = join(stage, 'package');
const manifest = JSON.parse(readEvidenceMember(packed, 'package.json'));
assert.equal(manifest.name, '@ngx-compat/material-legacy');
assert.ok(manifest.version.startsWith('22.'));
const installedFixture = readEvidenceMember(root, fixture);
const fixtureFile = join(stage, 'consumer.mjs');
writeFileSync(fixtureFile, installedFixture, {flag: 'wx'});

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
    name: 'packed legacy public entry points',
    setup(builder) {
      builder.onResolve({filter: /^@ngx-compat\/material-legacy(?:\/|$)/}, ({path}) => {
        const name = '.' + path.slice(manifest.name.length);
        const file = manifest.exports[name]?.default;
        assert.equal(typeof file, 'string', 'unrecognized packed export ' + name);
        assert.ok(file.startsWith('./'));
        assert.ok(readEvidenceMember(packed, file.slice(2)));
        return {path: join(packed, file)};
      });
    },
  }],
});
const bundleInputs = Object.keys(build.metafile.inputs).map(name => {
  const absolute = realpathSync(resolve(root, name));
  assert.ok(within(absolute, stage) || within(absolute, modules), 'unexpected bundle input ' + name);
  const path = within(absolute, stage) ? relative(stage, absolute) : 'node_modules/' + relative(modules, absolute);
  return {path, sha256: hashFile(absolute), absolute};
}).sort((a, b) => a.path.localeCompare(b.path));
assert.ok(bundleInputs.some(row => row.path === 'package/' + manifest.exports['./legacy-select'].default.slice(2)));
assert.ok(bundleInputs.some(row => row.path.endsWith('/@angular/cdk/fesm2022/_overlay-module-chunk.mjs') &&
  row.sha256 === peers['@angular/cdk/fesm2022/_overlay-module-chunk.mjs']));
const reportedInputs = bundleInputs.map(({path, sha256}) => ({path, sha256}));
const installedInputs = reportedInputs.filter(row => row.path.startsWith('node_modules/'));
assert.equal(hash(JSON.stringify(installedInputs)), installedGraph, 'unexpected installed overlay bundle graph');
writeFileSync(join(dist, 'index.html'), page);

const {browser, observations} = await withChromium(dist, async ({send, evaluate, browser, port}) => {
  assert.equal(browser, profile.browser_product);
  const observations = [];
  for (const [index, test] of structureCases.entries()) {
    const id = nonce + '-' + index;
    const parameters = new URLSearchParams({id, mode: test.mode});
    if (test.fault !== null) parameters.set('fault', test.fault);
    await send('Emulation.setEmulatedMedia', {features: [{
      name: 'prefers-reduced-motion',
      value: test.reducedMotion ? 'reduce' : 'no-preference',
    }]});
    await send('Page.navigate', {url: 'http://127.0.0.1:' + port + '/index.html?' + parameters});
    let observation;
    for (let attempt = 0; attempt < 160; attempt++) {
      const row = await evaluate('window.structureObservation ?? null');
      if (row?.id === id) {
        observation = row;
        break;
      }
      await pause(50);
    }
    assert.ok(observation, 'overlay browser fixture did not return ' + id);
    assert.equal(observation.error, undefined);
    observations.push(observation);
  }
  return {browser, observations};
}, {debugPort: 0, requireAnnouncedEndpoint: true});

const contracts = verifyOverlayStructure(observations, nonce);
verifyArchive(profile.python, archive, stage);
verifyInputs();
assert.ok(readEvidenceMember(root, fixture).equals(installedFixture));
for (const {absolute, sha256} of bundleInputs) assert.equal(hashFile(absolute), sha256, 'browser bundle input changed');
console.log(JSON.stringify({
  schema_version: 1,
  kind: 'overlay-structure-live-native',
  nonce,
  artifact_sha256: expectedDigest,
  browser,
  profile: profile.id,
  stage: basename(stage),
  toolchain_sha256: toolchainDigest,
  fixture_sha256: hash(installedFixture),
  bundle_sha256: hashFile(join(dist, 'app.js')),
  html_sha256: hash(page),
  bundle_inputs: reportedInputs,
  extracted_paths: members.length,
  peers,
  observations,
  contracts,
}));
