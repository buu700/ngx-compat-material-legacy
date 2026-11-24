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
import {treeFocusFamilies, treeFocusModes, verifyTreeFocus, verifyTreeFocusControls} from '../testing/tree-roving-focus/assertions.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixture = relative(root, fileURLToPath(new URL('../testing/tree-roving-focus/consumer.mjs', import.meta.url)));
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
  for (const name of ['core', 'compiler', 'platform-browser', 'cdk', 'material']) {
    const module = realpathSync(join(modules, '@angular', name));
    assert.ok(within(module, modules), 'peer file resolved outside node_modules');
    const manifest = JSON.parse(readEvidenceMember(module, 'package.json'));
    assert.equal(manifest.name, '@angular/' + name);
    assert.equal(manifest.version, '22.1.7');
  }
}

verifyInputs();
mkdirSync(outputDir, {recursive: true});
const stage = mkdtempSync(join(realpathSync(outputDir), 'tree-roving-focus-'));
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
const declarations = [
  ['cdk', 'types/tree.d.ts', 'CdkTreeNode', 'makeFocusable', 'makeFocusable(): void;'],
  ['cdk', 'types/_tree-key-manager-strategy-chunk.d.ts', 'TreeKeyManagerItem', 'makeFocusable', 'makeFocusable?(): void;'],
  ['material', 'types/tree.d.ts', 'MatTreeNode', '_getTabindexAttribute', 'protected _getTabindexAttribute(): number | null;'],
];
function inspectTypes() {
  assert.equal(ts.version, '6.0.3');
  return declarations.map(([peer, path, type, member, signature]) => {
    const directory = realpathSync(join(modules, '@angular', peer));
    const raw = readEvidenceMember(directory, path);
    const file = ts.createSourceFile(path, raw.toString(), ts.ScriptTarget.Latest, true);
    assert.equal(file.parseDiagnostics.length, 0);
    const definitions = file.statements.filter(statement =>
      (ts.isClassDeclaration(statement) || ts.isInterfaceDeclaration(statement)) && statement.name?.text === type);
    assert.equal(definitions.length, 1);
    const methods = definitions[0].members.filter(method => method.name?.getText(file) === member);
    assert.equal(methods.length, 1);
    assert.equal(methods[0].getText(file), signature);
    return {path: 'node_modules/' + relative(modules, join(directory, path)), sha256: hash(raw),
      bytes: raw.length, type, member, signature};
  });
}
const types = inspectTypes();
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
const button = 'package/' + manifest.exports['./legacy-button'].default.slice(2);
assert.ok(bundleInputs.some(row => row.path === button));
for (const [peer, name] of [['cdk', 'tree'], ['cdk', '_tree-key-manager-chunk'], ['material', 'tree']]) {
  assert.ok(bundleInputs.some(row => row.path.endsWith('/@angular/' + peer + '/fesm2022/' + name + '.mjs')));
}
const reportedInputs = bundleInputs.map(({path, sha256}) => ({path, sha256}));
writeFileSync(join(dist, 'index.html'), page, {flag: 'wx'});

const {browser, observations} = await withChromium(dist, async ({send, evaluate, browser, port}) => {
  assert.equal(browser, profile.browser_product);
  const observations = [];
  for (const [index, mode] of treeFocusModes.entries()) {
    const id = nonce + '-' + index;
    const parameters = new URLSearchParams({id, mode});
    await send('Page.navigate', {url: 'http://127.0.0.1:' + port + '/index.html?' + parameters});
    const deadline = performance.now() + 30_000;
    let initial;
    do {
      const row = await evaluate('window.treeFocusObservation ?? null');
      if (row?.id === id) {
        initial = row;
        break;
      }
      await pause(100);
    } while (performance.now() < deadline);
    assert.ok(initial, 'Tree focus fixture did not return ' + id);
    assert.equal(initial.error, undefined);

    const snapshot = family => evaluate('window.treeFocusFixture.snapshot(' + JSON.stringify(family) + ')');
    const focus = selector => evaluate('document.querySelector(' + JSON.stringify(selector) + ').focus(); true');
    const press = async (key, code, virtualKey) => {
      const params = {key, code, windowsVirtualKeyCode: virtualKey, nativeVirtualKeyCode: virtualKey};
      await send('Input.dispatchKeyEvent', {type: 'rawKeyDown', ...params});
      await send('Input.dispatchKeyEvent', {type: 'keyUp', ...params});
      await evaluate('window.treeFocusFixture.settle()');
    };
    const families = {};
    for (const [family, prefix, opener] of treeFocusFamilies) {
      await focus('#' + opener);
      await press('Tab', 'Tab', 9);
      const first = await snapshot(family);
      await focus('[data-node="' + prefix + '-alpha"]');
      const parent = await snapshot(family);
      await press('ArrowRight', 'ArrowRight', 39);
      const expanded = await snapshot(family);
      await press('ArrowDown', 'ArrowDown', 40);
      const down = await snapshot(family);
      await press('Enter', 'Enter', 13);
      const activated = await evaluate('window.treeFocusFixture.activations()');
      const replaced = await evaluate('window.treeFocusFixture.replace(' + JSON.stringify(family) + ')');
      await focus('#' + opener);
      await press('Tab', 'Tab', 9);
      const enteredReplacement = await snapshot(family);
      await press('d', 'KeyD', 68);
      let typeahead = await snapshot(family);
      const typeaheadDeadline = performance.now() + 5_000;
      while (typeahead.active !== prefix + '-delta' && performance.now() < typeaheadDeadline) {
        await pause(50);
        typeahead = await snapshot(family);
      }
      families[family] = {first, parent, expanded, down, activated, replaced, enteredReplacement, typeahead};
    }
    const closed = await evaluate('window.treeFocusFixture.close()');
    observations.push({initial, families, closed});
  }
  return {browser, observations};
}, {debugPort: 0, requireAnnouncedEndpoint: true});

const contracts = verifyTreeFocus(observations, nonce);
const controls = verifyTreeFocusControls(observations, nonce);
assert.deepEqual(inspectTypes(), types);
verifyArchive(profile.python, archive, stage);
verifyInputs();
assert.ok(readEvidenceMember(root, fixture).equals(installedFixture));
for (const {absolute, sha256} of bundleInputs) assert.equal(fileHash(absolute), sha256, 'browser bundle input changed');
console.log(JSON.stringify({
  schema_version: 1,
  kind: 'tree-roving-focus-live-native',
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
