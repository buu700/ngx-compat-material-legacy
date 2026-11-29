/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {basename, dirname, join, relative, resolve, sep} from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
import {fileURLToPath} from 'node:url';
import {withChromium} from './check-companion-computed-styles.mjs';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {extractArchive, verifyArchive} from './overlay-inherited-archive.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {collectionsCases, collectionsFaultControls} from '../testing/peer-collections/contracts.mjs';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const [archive, expectedDigest, outputDir, nonce] = process.argv.slice(2);
assert.equal(process.argv.length, 6);
assert.match(expectedDigest, /^[a-f0-9]{64}$/);
assert.match(nonce, /^[a-f0-9]{32}$/);

const consumerPath = 'testing/peer-collections/consumer.ts';
const consumer = readEvidenceMember(root, consumerPath);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const fileDigest = path => hash(readFileSync(path));
const within = (root, path) => path.startsWith(root + sep);
const modeNames = ['zoneful', 'zoneless'];
const packageExports = ['legacy-chips', 'legacy-form-field', 'legacy-list', 'legacy-radio', 'legacy-select'];
const require = createRequire(join(root, 'package.json'));
const profile = selectInheritedNativeProfile(root);
const modules = realpathSync(join(root, 'node_modules'));
const peer = realpathSync(join(modules, '@angular/cdk'));
assert.ok(within(modules, peer));

const peerMembers = {
  'package.json': 'ec60a5803a214c9b9d8bcdc2de0b0c294ecdd420d680d0e95e686f7aa4d46933',
  'fesm2022/collections.mjs': '6606304e6fdfb161997bb3835f2f01b132cc9d8776c6ab941aa6495629fe5624',
  'fesm2022/_selection-model-chunk.mjs': '50b8f7f87988cb7688ec24e672a603feefdfeeb667db63f37d1ff76c332b2c79',
  'fesm2022/_unique-selection-dispatcher-chunk.mjs': '257ec72a8f6840fe9a9d0e2233dc5274f5131088ec36a8d03e61a7015792be2c',
  'types/collections.d.ts': '19bbd91064ebe0469f554155572a0b4bb4713ad7cafbc0af9d31cbafdbf223bb',
  'types/_selection-model-chunk.d.ts': '49a973c9bf6f3cf5ca945ebd76a663b66f31c99867deccff5063df5d7000303b',
  'types/_unique-selection-dispatcher-chunk.d.ts': '9d6a5b625752af00cccc5dbcd1df2a65c2a5b6791b2543a7cae6121bede71952',
};
const toolchainPath = profile.id === 'linux-x64-nix-node24.22.3-chromium151'
  ? 'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json'
  : profile.arch === 'arm64' ? 'compatibility/rc/overlay-inherited-toolchain-main.json'
    : 'compatibility/rc/overlay-inherited-toolchain-main-x64-provisional.json';
const toolchainRecord = readEvidenceMember(root, toolchainPath);
function verifyInputs() {
  assert.equal(fileDigest(archive), expectedDigest, 'packed library changed');
  assert.deepEqual(captureToolchain(root), JSON.parse(toolchainRecord).identity);
  profile.check();
  assert.deepEqual(readEvidenceMember(root, toolchainPath), toolchainRecord);
  assert.deepEqual(readEvidenceMember(root, consumerPath), consumer);
  for (const [path, digest] of Object.entries(peerMembers)) {
    assert.equal(hash(readEvidenceMember(peer, path)), digest, 'collections peer member ' + path);
  }
}
verifyInputs();

const stage = mkdtempSync(join(realpathSync(outputDir), 'peer-collections-'));
const dependencyLinks = join(stage, 'node_modules');
process.once('exit', () => rmSync(dependencyLinks, {recursive: true, force: true}));
const paths = extractArchive(profile.python, archive, stage);
verifyArchive(profile.python, archive, stage);
const packed = join(stage, 'package');
const manifest = JSON.parse(readEvidenceMember(packed, 'package.json'));
assert.equal(manifest.name, '@ngx-compat/material-legacy');
assert.match(manifest.version, /^22\./);
mkdirSync(join(dependencyLinks, '@ngx-compat'), {recursive: true});
symlinkSync(packed, join(dependencyLinks, '@ngx-compat/material-legacy'));
for (const dependency of ['@angular', 'rxjs', 'tslib', 'zone.js']) {
  symlinkSync(join(modules, dependency), join(dependencyLinks, dependency));
}
mkdirSync(join(stage, 'src'));
mkdirSync(join(stage, 'dist'));
writeFileSync(join(stage, 'src/main.ts'), consumer);
writeFileSync(join(stage, 'src/zoneful.ts'), "import 'zone.js';\nimport './main';\n");
const config = {
  compilerOptions: {
    target: 'ES2022', module: 'ES2022', moduleResolution: 'bundler', experimentalDecorators: true,
    strict: true, skipLibCheck: false, lib: ['ES2022', 'DOM'], rootDir: 'src', outDir: 'out',
    types: [], ignoreDeprecations: '6.0',
  },
  angularCompilerOptions: {compilationMode: 'full', strictTemplates: true},
  files: ['src/main.ts', 'src/zoneful.ts'],
};
writeFileSync(join(stage, 'tsconfig.json'), JSON.stringify(config) + '\n');
const buildInputs = Object.fromEntries(['src/main.ts', 'src/zoneful.ts', 'tsconfig.json'].map(path =>
  [path, fileDigest(join(stage, path))]));
const compilerPackage = require.resolve('@angular/compiler-cli/package.json');
const compiler = join(dirname(compilerPackage), 'bundles/src/bin/ngc.js');
execFileSync(process.execPath, [compiler, '-p', 'tsconfig.json'], {
  cwd: stage, encoding: 'utf8', maxBuffer: 1024 * 1024, timeout: 120_000,
});

const angularRequire = createRequire(compilerPackage);
const {transformSync} = angularRequire('@babel/core');
const {needsLinking} = angularRequire('@angular/compiler-cli/linker');
const linker = angularRequire('@angular/compiler-cli/linker/babel').default;
const linkAngular = {
  name: 'Angular linker',
  setup(build) {
    build.onLoad({filter: /\.m?js$/}, ({path}) => {
      const source = readFileSync(path, 'utf8');
      if (!source.includes('ɵɵngDeclare') || !needsLinking(path, source)) return null;
      const {code} = transformSync(source, {
        filename: path, configFile: false, babelrc: false, plugins: [[linker, {linkerJitMode: false}]],
      });
      return {contents: code, loader: 'js'};
    });
  },
};

const bundleInputs = new Map();
const bundleGraph = {};
for (const mode of modeNames) {
  const entry = mode === 'zoneful' ? 'out/zoneful.js' : 'out/main.js';
  const {metafile} = await require('esbuild').build({
    absWorkingDir: stage, entryPoints: [entry], outfile: 'dist/' + mode + '.js',
    bundle: true, format: 'iife', platform: 'browser', metafile: true, plugins: [linkAngular],
  });
  const inputs = Object.keys(metafile.inputs).map(input => {
    const absolute = realpathSync(resolve(stage, input));
    assert.ok(within(stage, absolute) || within(modules, absolute), 'unexpected bundle input ' + input);
    const path = within(modules, absolute) ? 'node_modules/' + relative(modules, absolute)
      : relative(stage, absolute);
    bundleInputs.set(path, {absolute, sha256: fileDigest(absolute)});
    return path;
  }).sort();
  assert.equal(new Set(inputs).size, inputs.length);
  const hasZone = inputs.some(path => path.includes('/node_modules/zone.js/'));
  assert.equal(hasZone, mode === 'zoneful');
  for (const name of packageExports) {
    const member = manifest.exports['./' + name]?.default;
    assert.equal(typeof member, 'string');
    assert.ok(member.startsWith('./'));
    readEvidenceMember(packed, member.slice(2));
    assert.ok(inputs.includes('package/' + member.slice(2)), 'packed runtime absent ' + name);
  }
  for (const path of Object.keys(peerMembers).filter(path => path.startsWith('fesm2022/'))) {
    assert.ok(inputs.includes('node_modules/' + relative(modules, peer) + '/' + path));
  }
  bundleGraph[mode] = inputs;
  writeFileSync(join(stage, 'dist', mode + '.html'),
    '<!doctype html><meta charset="utf-8"><script defer src="/' + mode + '.js"></script>\n');
}

const modes = await withChromium(join(stage, 'dist'), async ({browser, port, send, evaluate}) => {
  assert.equal(browser, profile.browser_product);
  const results = {};
  for (const mode of modeNames) {
    const parameters = new URLSearchParams({mode, nonce});
    await send('Page.navigate', {url: 'http://127.0.0.1:' + port + '/' + mode + '.html?' + parameters});
    let row;
    for (let attempts = 0; attempts < 250; attempts++) {
      row = await evaluate('window.peerCollectionsObservation ?? null');
      if (row?.mode === mode && row?.nonce === nonce) break;
      await pause(80);
    }
    assert.equal(row?.nonce, nonce);
    assert.equal(row?.mode, mode);
    assert.equal(row?.error, undefined);
    assert.equal(row?.zoneActive, mode === 'zoneful');
    const cases = collectionsCases(row);
    assert.ok(Object.values(cases).every(Boolean), JSON.stringify({mode, cases, row}));
    const controls = collectionsFaultControls(row);
    assert.ok(controls.every(result => result.rejected));
    results[mode] = {browser, observation: row, cases, controls,
      bundle_sha256: fileDigest(join(stage, 'dist', mode + '.js')),
      html_sha256: fileDigest(join(stage, 'dist', mode + '.html'))};
  }
  return results;
}, {debugPort: 0, requireAnnouncedEndpoint: true});

verifyInputs();
verifyArchive(profile.python, archive, stage);
for (const [path, digest] of Object.entries(buildInputs)) assert.equal(fileDigest(join(stage, path)), digest);
for (const [path, input] of bundleInputs) assert.equal(fileDigest(input.absolute), input.sha256, path);
console.log(JSON.stringify({
  schema_version: 1, kind: 'peer-collections-live-native', nonce, artifact_sha256: expectedDigest,
  stage: basename(stage), profile: profile.id, toolchain_path: toolchainPath,
  toolchain_sha256: hash(toolchainRecord), consumer_sha256: hash(consumer), extracted_paths: paths.length,
  peer_members: peerMembers, bundle_graph: bundleGraph, build_inputs: buildInputs,
  bundle_inputs: Object.fromEntries([...bundleInputs].sort(([a], [b]) => a.localeCompare(b))
    .map(([path, file]) => [path, file.sha256])),
  modes,
}));
