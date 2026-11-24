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
import {focusTrapModes, verifyFocusTrapReadiness, verifyFocusTrapControls} from '../testing/focus-traps/assertions.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixture = relative(root, fileURLToPath(new URL('../testing/focus-traps/consumer.mjs', import.meta.url)));
const toolchainPath = 'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json';
const toolchainDigest = '9bea706e15623e1af2f539a73140618286e5e83ab119ec6543cdf122b26d52ad';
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
  for (const name of ['core', 'compiler', 'forms', 'cdk', 'material']) {
    const module = realpathSync(join(modules, '@angular', name));
    assert.ok(within(module, modules), 'peer file resolved outside node_modules');
    const manifest = JSON.parse(readEvidenceMember(module, 'package.json'));
    assert.equal(manifest.name, '@angular/' + name);
    assert.equal(manifest.version, '22.1.7');
  }
}

verifyInputs();
mkdirSync(outputDir, {recursive: true});
const stage = mkdtempSync(join(realpathSync(outputDir), 'focus-traps-'));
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
const typescript = require('typescript');
const cdk = realpathSync(join(modules, '@angular/cdk'));
function declarations() {
  const reports = ['types/a11y.d.ts', 'types/_a11y-module-chunk.d.ts'].map(path => {
    const raw = readEvidenceMember(cdk, path);
    const file = typescript.createSourceFile(path, raw.toString(), typescript.ScriptTarget.Latest, true);
    assert.equal(file.parseDiagnostics.length, 0);
    const classes = file.statements.filter(node => typescript.isClassDeclaration(node) &&
      /^(?:Configurable)?FocusTrap(?:Factory)?$/.test(node.name?.text));
    const symbols = classes.map(node => ({
      name: node.name.text,
      tags: typescript.getJSDocTags(node).map(tag => tag.tagName.text),
    }));
    for (const {tags} of symbols) {
      assert.ok(tags.every(tag => !['deprecated', 'breaking-change'].includes(tag)));
    }
    if (path === 'types/a11y.d.ts') {
      const exports = file.statements.filter(typescript.isExportDeclaration)
        .flatMap(node => node.exportClause?.elements?.map(element => element.name.text) ?? []);
      for (const symbol of ['FocusTrap', 'FocusTrapFactory']) assert.ok(exports.includes(symbol));
    }
    return {path: 'node_modules/' + relative(modules, join(cdk, path)),
      bytes: raw.length, sha256: hash(raw), symbols};
  });
  assert.deepEqual(reports.flatMap(row => row.symbols.map(symbol => symbol.name)).sort(),
    ['ConfigurableFocusTrap', 'ConfigurableFocusTrapFactory', 'FocusTrap', 'FocusTrapFactory']);
  return {typescript: typescript.version, files: reports};
}
const types = declarations();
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
for (const name of ['./legacy-dialog', './legacy-radio']) {
  assert.ok(bundleInputs.some(row => row.path === 'package/' + manifest.exports[name].default.slice(2)));
}
for (const [peer, name] of [['cdk', 'a11y'], ['cdk', 'dialog'], ['material', 'dialog'], ['material', 'radio']]) {
  assert.ok(bundleInputs.some(row => row.path.endsWith('/@angular/' + peer + '/fesm2022/' + name + '.mjs')));
}
const reportedInputs = bundleInputs.map(({path, sha256}) => ({path, sha256}));
writeFileSync(join(dist, 'index.html'), page, {flag: 'wx'});

const {browser, observations} = await withChromium(dist, async ({send, evaluate, browser, port}) => {
  assert.equal(browser, profile.browser_product);
  const observations = [];
  for (const [index, mode] of focusTrapModes.entries()) {
    const id = nonce + '-' + index;
    const parameters = new URLSearchParams({id, mode});
    await send('Page.navigate', {url: 'http://127.0.0.1:' + port + '/index.html?' + parameters});
    let observation;
    for (let attempt = 0; attempt < 160; attempt++) {
      const row = await evaluate('window.focusTrapObservation ?? null');
      if (row?.id === id) {
        observation = row;
        break;
      }
      await pause(50);
    }
    assert.ok(observation, 'Focus trap fixture did not return ' + id);
    assert.equal(observation.error, undefined);
    const pressTab = async (modifiers = 0) => {
      const event = {key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9, modifiers};
      await send('Input.dispatchKeyEvent', {type: 'rawKeyDown', ...event});
      await send('Input.dispatchKeyEvent', {type: 'keyUp', ...event});
      return evaluate('window.focusTrapFixture.active()');
    };
    await evaluate("document.getElementById('dialog-last').focus(); true");
    const fromLast = await evaluate('window.focusTrapFixture.active()');
    const forward = await pressTab();
    const backward = await pressTab(8);
    const close = await evaluate('window.focusTrapFixture.close()');
    const inertOpened = await evaluate('window.focusTrapFixture.openInert()');
    await evaluate("document.getElementById('usable-last').focus(); true");
    const inertFromLast = await evaluate('window.focusTrapFixture.active()');
    const inertForward = await pressTab();
    const inertBackward = await pressTab(8);
    const inertClose = await evaluate('window.focusTrapFixture.close()');
    const inert = {
      opened: inertOpened,
      keyboard: {fromLast: inertFromLast, forward: inertForward, backward: inertBackward},
      close: inertClose,
    };
    observations.push({...observation, keyboard: {fromLast, forward, backward}, close, inert});
  }
  return {browser, observations};
}, {debugPort: 0, requireAnnouncedEndpoint: true});

const contracts = verifyFocusTrapReadiness(observations, nonce);
const controls = verifyFocusTrapControls(observations, nonce);
assert.deepEqual(declarations(), types);
verifyArchive(profile.python, archive, stage);
verifyInputs();
assert.ok(readEvidenceMember(root, fixture).equals(installedFixture));
for (const {absolute, sha256} of bundleInputs) assert.equal(fileHash(absolute), sha256, 'browser bundle input changed');
console.log(JSON.stringify({
  schema_version: 1,
  kind: 'focus-traps-live-native',
  nonce,
  artifact_sha256: expectedDigest,
  browser,
  profile: profile.id,
  stage: basename(stage),
  toolchain_sha256: toolchainDigest,
  types,
  fixture_sha256: hash(installedFixture),
  bundle_sha256: fileHash(join(dist, 'app.js')),
  html_sha256: hash(page),
  bundle_inputs: reportedInputs,
  extracted_paths: members.length,
  observations,
  contracts,
  controls,
}));
