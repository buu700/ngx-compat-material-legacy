/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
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
import {portalLifecycleCases, verifyPortalLifecycle} from '../testing/portal-inherited/lifecycle-assertions.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixture = relative(root, fileURLToPath(new URL('../testing/portal-inherited/lifecycle-consumer.mjs', import.meta.url)));
const toolchainPath = 'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json';
const toolchainDigest = '9bea706e15623e1af2f539a73140618286e5e83ab119ec6543cdf122b26d52ad';
const portalPeerFile = 'fesm2022/portal.mjs';
const portalPeerDigest = '3a6fef548d07cebf7e4f7a86ea703016e4acc5d1e897765ad6e7b528671dfa3c';
const graphDigest = 'df1db6cf106e022b8cb5f65816d0e02e05f08dd127e5c50c45427b5b5716b773';
const page = '<!doctype html><html><head><script defer src="/app.js"></script></head><body></body></html>';
const hash = data => createHash('sha256').update(data).digest('hex');
const fileHash = file => hash(readFileSync(file));
const within = (file, directory) => file.startsWith(directory + sep);

const [archive, expectedDigest, outputDir, nonce] = process.argv.slice(2);
assert.equal(process.argv.length, 6, 'expected archive, digest, output directory, and nonce');
assert.match(expectedDigest, /^[a-f0-9]{64}$/);
assert.match(nonce, /^[a-f0-9]{32}$/);

const profile = selectInheritedNativeProfile(root);
assert.equal(profile.id, 'linux-x64-nix-node24.22.3-chromium151');
const modules = realpathSync(join(root, 'node_modules'));

function verifyInputs() {
  assert.equal(fileHash(archive), expectedDigest, 'packed library changed');
  const toolchain = readEvidenceMember(root, toolchainPath);
  assert.equal(hash(toolchain), toolchainDigest);
  assert.deepEqual(captureToolchain(root), JSON.parse(toolchain).identity);
  profile.check();
  for (const name of ['core', 'compiler', 'cdk', 'material']) {
    const module = realpathSync(join(modules, '@angular', name));
    assert.ok(within(module, modules), 'peer file resolved outside node_modules');
    const manifest = JSON.parse(readEvidenceMember(module, 'package.json'));
    assert.equal(manifest.name, '@angular/' + name);
    assert.equal(manifest.version, '22.1.7');
    if (name === 'cdk') assert.equal(hash(readEvidenceMember(module, portalPeerFile)), portalPeerDigest);
  }
}

verifyInputs();
mkdirSync(outputDir, {recursive: true});
const stage = mkdtempSync(join(realpathSync(outputDir), 'portal-lifecycle-'));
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
for (const name of ['./legacy-dialog', './legacy-snack-bar']) {
  assert.ok(bundleInputs.some(row => row.path === 'package/' + manifest.exports[name].default.slice(2)), name);
}
assert.ok(bundleInputs.some(row => row.path.endsWith('/@angular/cdk/' + portalPeerFile) &&
  row.sha256 === portalPeerDigest));
const reportedInputs = bundleInputs.map(({path, sha256}) => ({path, sha256}));
const installed = reportedInputs.filter(row => row.path.startsWith('node_modules/'));
assert.equal(hash(JSON.stringify(installed)), graphDigest, 'installed Portal bundle graph changed');
writeFileSync(join(dist, 'index.html'), page, {flag: 'wx'});

const {browser, observations} = await withChromium(dist, async ({send, evaluate, browser, port}) => {
  assert.equal(browser, profile.browser_product);
  const observations = [];
  for (const [index, {mode, fault}] of portalLifecycleCases.entries()) {
    const id = nonce + '-' + index;
    const parameters = new URLSearchParams({id, mode});
    if (fault !== null) parameters.set('fault', fault);
    await send('Page.navigate', {url: 'http://127.0.0.1:' + port + '/index.html?' + parameters});
    let observation;
    for (let attempt = 0; attempt < 160; attempt++) {
      const row = await evaluate('window.portalObservation ?? null');
      if (row?.id === id) {
        observation = row;
        break;
      }
      await pause(50);
    }
    assert.ok(observation, 'Portal browser fixture did not return ' + id);
    assert.equal(observation.error, undefined);
    observations.push(observation);
  }
  return {browser, observations};
}, {debugPort: 0, requireAnnouncedEndpoint: true});

const contracts = verifyPortalLifecycle(observations, nonce);
verifyArchive(profile.python, archive, stage);
verifyInputs();
assert.ok(readEvidenceMember(root, fixture).equals(installedFixture));
for (const {absolute, sha256} of bundleInputs) assert.equal(fileHash(absolute), sha256, 'browser bundle input changed');
console.log(JSON.stringify({
  schema_version: 1,
  kind: 'portal-lifecycle-live-native',
  nonce,
  artifact_sha256: expectedDigest,
  browser,
  profile: profile.id,
  stage: basename(stage),
  toolchain_sha256: toolchainDigest,
  peer_sha256: portalPeerDigest,
  fixture_sha256: hash(installedFixture),
  bundle_sha256: fileHash(join(dist, 'app.js')),
  html_sha256: hash(page),
  bundle_inputs: reportedInputs,
  extracted_paths: members.length,
  observations,
  contracts,
}));
