/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, readFileSync, realpathSync, symlinkSync, unlinkSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {basename, join, relative, resolve, sep} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';
import {withChromium} from './check-companion-computed-styles.mjs';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {extractArchive, verifyArchive} from './overlay-inherited-archive.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {keyManagerModes, verifyKeyManagerObservations, verifyKeyManagerControls} from '../testing/key-manager-inherited/assertions.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixture = relative(root, fileURLToPath(new URL('../testing/key-manager-inherited/consumer.mjs', import.meta.url)));
const typesFixture = relative(root, fileURLToPath(new URL('../testing/key-manager-inherited/public-types.mts', import.meta.url)));
const toolchainPath = 'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json';
const toolchainDigest = '9bea706e15623e1af2f539a73140618286e5e83ab119ec6543cdf122b26d52ad';
const peerFile = 'fesm2022/_list-key-manager-chunk.mjs';
const peerDigest = '63042ad0a8264bfedfaac1c03d2b0eee450bcd7890a09792dc83256195e00057';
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
    if (name === 'cdk') assert.equal(hash(readEvidenceMember(module, peerFile)), peerDigest);
  }
}

verifyInputs();
mkdirSync(outputDir, {recursive: true});
const stage = mkdtempSync(join(realpathSync(outputDir), 'key-manager-'));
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
const ts = require('typescript');
const typeSource = readEvidenceMember(root, typesFixture);
const typePositive = join(stage, 'public-types.mts');
const typeNegative = join(stage, 'public-types-negative.mts');
const removedSuppressions = typeSource.toString().replaceAll('@ts-expect-error', 'Expected type error');
assert.equal(typeSource.toString().split('@ts-expect-error').length - 1, 4);
writeFileSync(typePositive, typeSource, {flag: 'wx'});
writeFileSync(typeNegative, removedSuppressions, {flag: 'wx'});
const typeModuleLink = join(stage, 'node_modules');
symlinkSync(modules, typeModuleLink);
let diagnostics, typeInputs;
try {
  const compilerOptions = {strict: true, noEmit: true, module: ts.ModuleKind.NodeNext,
    target: ts.ScriptTarget.ES2022, types: []};
  const program = ts.createProgram([typePositive], compilerOptions);
  assert.deepEqual(ts.getPreEmitDiagnostics(program), []);
  const negative = ts.createProgram([typeNegative], compilerOptions);
  diagnostics = ts.getPreEmitDiagnostics(negative).map(problem => {
    assert.equal(problem.file?.fileName, typeNegative);
    const {line} = problem.file.getLineAndCharacterOfPosition(problem.start);
    return {code: problem.code, line: line + 1};
  });
  assert.deepEqual(diagnostics, [
    {code: 2322, line: 23}, {code: 2345, line: 27}, {code: 2769, line: 29}, {code: 2769, line: 31},
  ]);
  typeInputs = program.getSourceFiles().flatMap(file => {
    const absolute = realpathSync(file.fileName);
    return within(absolute, modules)
      ? [{path: 'node_modules/' + relative(modules, absolute), sha256: fileHash(absolute), absolute}]
      : [];
  }).sort((a,b) => a.path.localeCompare(b.path));
  assert.ok(typeInputs.some(item => item.path.endsWith('/@angular/cdk/types/a11y.d.ts')));
} finally {
  unlinkSync(typeModuleLink);
}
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
assert.ok(bundleInputs.some(row => row.path === 'package/' + manifest.exports['./legacy-tabs'].default.slice(2)));
assert.ok(bundleInputs.some(row => row.path.endsWith('/@angular/cdk/' + peerFile) &&
  row.sha256 === peerDigest));
const reportedInputs = bundleInputs.map(({path, sha256}) => ({path, sha256}));
writeFileSync(join(dist, 'index.html'), page, {flag: 'wx'});

const {browser, observations} = await withChromium(dist, async ({send, evaluate, browser, port}) => {
  assert.equal(browser, profile.browser_product);
  const observations = [];
  for (const [index, mode] of keyManagerModes.entries()) {
    const id = nonce + '-' + index;
    const parameters = new URLSearchParams({id, mode});
    await send('Page.navigate', {url: 'http://127.0.0.1:' + port + '/index.html?' + parameters});
    let observation;
    for (let attempt = 0; attempt < 160; attempt++) {
      const row = await evaluate('window.keyManagerObservation ?? null');
      if (row?.id === id) {
        observation = row;
        break;
      }
      await pause(50);
    }
    assert.ok(observation, 'Key manager fixture did not return ' + id);
    assert.equal(observation.error, undefined);
    const tabState = () => evaluate(`({
      activeElement: document.activeElement?.getAttribute('role') === 'tab' ? document.activeElement.textContent.trim() : null,
      selected: [...document.querySelectorAll('[role="tab"][aria-selected="true"]')].map(element => element.textContent.trim()),
    })`);
    await evaluate(`document.querySelector('[role="tab"]').focus(); true`);
    const before = await tabState();
    const key = async (name, code) => {
      const event = {key: name, code: name, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code};
      await send('Input.dispatchKeyEvent', {type: 'rawKeyDown', ...event});
      await send('Input.dispatchKeyEvent', {type: 'keyUp', ...event});
    };
    await key('ArrowRight', 39);
    const afterArrow = await tabState();
    await key('Enter', 13);
    await evaluate('window.keyManagerFixture.settle()');
    const afterEnter = {...await tabState(), selectedIndex: await evaluate('window.keyManagerFixture.tabSelection()')};
    const listbox = {};
    for (const strategy of ['roving', 'descendant']) {
      const defaultFocus = strategy === 'roving' ? 'roving-first' : 'descendant';
      const configure = (index, disabled) => evaluate(
        'window.keyManagerFixture.configureListbox(' + index + ',' + disabled + ')');
      const state = () => evaluate(`(() => {
        const list = document.getElementById(${JSON.stringify(strategy)});
        const options = [...list.querySelectorAll('[role="option"]')];
        return {
          focused:document.activeElement.id, active:list.getAttribute('aria-activedescendant'),
          listTabIndex:list.tabIndex, optionTabIndexes:options.map(option => option.tabIndex),
          optionDisabled:options.map(option => option.getAttribute('aria-disabled')),
          selected:options.map(option => option.getAttribute('aria-selected')),
        };
      })()`);
      await configure(2, false);
      await evaluate('document.getElementById(' + JSON.stringify(defaultFocus) + ').focus()');
      await evaluate('window.keyManagerFixture.settle()');
      const initial = await state();
      await key('ArrowDown', 40);
      if (strategy === 'descendant') await key('ArrowDown', 40);
      await evaluate('window.keyManagerFixture.settle()');
      const moved = await state();
      await configure(4, false);
      const configured = await state();
      await configure(4, true);
      await key('Enter', 13);
      await evaluate('window.keyManagerFixture.settle()');
      listbox[strategy] = {initial,moved,configured,disabled:await state()};
    }
    observations.push({...observation, packedTab: {before, afterArrow, afterEnter}, listbox});
  }
  return {browser, observations};
}, {debugPort: 0, requireAnnouncedEndpoint: true});

const contracts = verifyKeyManagerObservations(observations, nonce);
const controls = verifyKeyManagerControls(observations, nonce);
verifyArchive(profile.python, archive, stage);
verifyInputs();
assert.ok(readEvidenceMember(root, fixture).equals(installedFixture));
for (const {absolute, sha256} of bundleInputs) assert.equal(fileHash(absolute), sha256, 'browser bundle input changed');
assert.ok(readEvidenceMember(root, typesFixture).equals(typeSource));
assert.equal(fileHash(typePositive), hash(typeSource));
assert.equal(fileHash(typeNegative), hash(removedSuppressions));
for (const {absolute, sha256} of typeInputs) assert.equal(fileHash(absolute), sha256, 'type declaration input changed');
console.log(JSON.stringify({
  schema_version: 1,
  kind: 'key-manager-live-native',
  nonce,
  artifact_sha256: expectedDigest,
  browser,
  profile: profile.id,
  stage: basename(stage),
  toolchain_sha256: toolchainDigest,
  peer_sha256: peerDigest,
  fixture_sha256: hash(installedFixture),
  bundle_sha256: fileHash(join(dist, 'app.js')),
  html_sha256: hash(page),
  bundle_inputs: reportedInputs,
  extracted_paths: members.length,
  types: {
    compiler_version: ts.version,
    positive_sha256: hash(typeSource),
    negative_sha256: hash(removedSuppressions),
    diagnostics,
    inputs: typeInputs.map(({path, sha256}) => ({path, sha256})),
  },
  observations,
  contracts,
  controls,
}));
