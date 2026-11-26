/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {basename, join, relative, resolve, sep} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {buildLab, installConsumer, readPackedPackage, versionsFor, withChromium} from './check-companion-computed-styles.mjs';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {extractArchive, verifyArchive} from './overlay-inherited-archive.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {observePeerInteractiveStyles} from '../testing/peer-interactive-styles/observe.mjs';
import {evaluatePeerStyleModes} from '../testing/peer-interactive-styles/contracts.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const fixture = 'testing/peer-interactive-styles/';
const modes = ['zoneless', 'zoneful'];
const [archive, expected, outputDir, nonce, ...extra] = process.argv.slice(2);
assert.equal(extra.length, 0);
assert.match(expected, /^[a-f0-9]{64}$/);
assert.match(nonce, /^[a-f0-9]{32}$/);
const afterRoot = resolve(root);
const hash = raw => createHash('sha256').update(raw).digest('hex');
const repo = path => readEvidenceMember(afterRoot, path);
const readManifest = (workspace, name) => JSON.parse(readEvidenceMember(workspace, 'node_modules/' + name + '/package.json'));
const git = args => execFileSync('git', ['--no-replace-objects', '-c', 'gc.auto=0', '-c',
  'maintenance.auto=0', ...args], {cwd:afterRoot, encoding:'utf8'}).trim();
const commit = git(['rev-parse', 'HEAD']);
const tree = git(['rev-parse', 'HEAD^{tree}']);
const profile = selectInheritedNativeProfile(afterRoot);
const require = createRequire(join(afterRoot, 'package.json'));
const sass = require('sass');
const fixtureSource = repo(fixture + 'consumer.ts');
const themeSource = repo(fixture + 'theme.scss');

function verifySource() {
  assert.equal(git(['rev-parse', 'HEAD']), commit);
  assert.equal(git(['rev-parse', 'HEAD^{tree}']), tree);
  assert.equal(git(['status', '--porcelain', '--untracked-files=all', '--', '.', ':(exclude)compatibility/rc/reports']), '');
  assert.ok(repo(fixture + 'consumer.ts').equals(fixtureSource));
  assert.ok(repo(fixture + 'theme.scss').equals(themeSource));
  assert.equal(hash(readFileSync(archive)), expected);
  profile.check();
}
verifySource();

mkdirSync(outputDir, {recursive:true});
const stage = mkdtempSync(join(realpathSync(outputDir), 'peer-interactive-styles-'));
const packageFiles = extractArchive(profile.python, archive, stage);
verifyArchive(profile.python, archive, stage);
const archiveManifest = readPackedPackage(archive);
assert.equal(archiveManifest.name, '@ngx-compat/material-legacy');
assert.match(archiveManifest.version, /^22\./);
const versions = versionsFor(archiveManifest);
assert.deepEqual([versions.core, versions.cdk, versions.material], ['22.1.7', '22.1.7', '22.1.7']);
const {consumer, installed, env} = installConsumer(archive, versions);
const members = packageFiles.map(path => ({
  path,
  sha256:hash(readEvidenceMember(stage, path)),
}));
const stageFile = (path, value) => writeFileSync(join(stage,path),value,{flag:'wx'});
const verifyInstalled = () => {
  for (const {path, sha256} of members) {
    assert.equal(hash(readEvidenceMember(installed, path.slice('package/'.length))), sha256,
      'Installed library member changed: ' + path);
  }
  for (const name of ['cdk','material','core','common','compiler','compiler-cli','forms','platform-browser']) {
    const manifest = readManifest(consumer,'@angular/' + name);
    assert.equal(manifest.name,'@angular/' + name);
    assert.equal(manifest.version,'22.1.7');
  }
};
try {
  verifyInstalled();
  const nodeModules = join(consumer,'node_modules');
  const entry = pathToFileURL(join(consumer,'fixture-theme.scss'));
  const theme = sass.compileString(themeSource.toString('utf8'),
    {loadPaths:[nodeModules], url:entry, logger:sass.Logger.silent});
  const sassInputs = theme.loadedUrls.filter(url=>url.href!==entry.href).map(url=>{
    const path = relative(consumer, realpathSync(fileURLToPath(url))).split(sep).join('/');
    assert.ok(path.startsWith('node_modules/'), 'Sass used files outside the current consumer');
    return {path, sha256:hash(readEvidenceMember(consumer,path))};
  }).sort((a,b)=>a.path.localeCompare(b.path));
  assert.ok(sassInputs.some(item=>item.path.startsWith('node_modules/@angular/material/')));
  assert.ok(sassInputs.some(item=>item.path.startsWith('node_modules/@ngx-compat/material-legacy/')));
  const peerCssPath = 'node_modules/@angular/material/prebuilt-themes/indigo-pink.css';
  const peerCss = readEvidenceMember(consumer,peerCssPath);
  const build = await buildLab(consumer,env,versions,fixtureSource.toString('utf8'),
    {strictDeclarations:true,engineFree:true});
  const bundle = readEvidenceMember(consumer, 'dist/app.js');
  assert.equal(build.bundle_sha256,hash(bundle));
  for (const path of [
    ...['radio','list','slide-toggle','sort'].map(name=>'node_modules/@angular/material/fesm2022/' + name + '.mjs'),
    ...['legacy-input','legacy-radio','legacy-slide-toggle'].map(name=>'node_modules/@ngx-compat/material-legacy/fesm2022/ngx-compat-material-legacy-' + name + '.mjs'),
  ]) {
    assert.ok(build.inputs.some(item=>item.path===path), 'The linked fixture did not consume ' + path);
  }
  const stageInputs = [];
  const keep = (path, value) => {
    const bytes = Buffer.isBuffer(value) ? value : Buffer.from(value);
    stageFile(path,bytes);
    stageInputs.push({path,sha256:hash(bytes),bytes:bytes.length});
  };
  keep('consumer.ts',fixtureSource);
  keep('theme.scss',themeSource);
  keep('build.json',JSON.stringify({build,sassInputs,peerCss:{path:peerCssPath,sha256:hash(peerCss)}})+'\n');
  const observations = [];
  for (const mode of modes) {
    mkdirSync(join(stage,mode));
    keep(mode + '/app.js',bundle);
    keep(mode + '/legacy.css',theme.css);
    keep(mode + '/peer.css',peerCss);
    keep(mode + '/index.html',`<!doctype html><html data-mode="${mode}"><head>
  <meta charset="utf-8"><style>*{border:0 solid} #current-option{cursor:crosshair}</style>
  <link rel="stylesheet" href="/peer.css"><link rel="stylesheet" href="/legacy.css">
  <script>
    window.fixturePageErrors = [];
    addEventListener('error', event => window.fixturePageErrors.push(event.message || 'Resource failed: ' + event.target.src), true);
    addEventListener('unhandledrejection', event => window.fixturePageErrors.push(String(event.reason)));
  </script>
  </head><body><style-probes></style-probes><script src="/app.js"></script></body></html>`);
    const observation = await withChromium(join(stage,mode), cdp=>{
      assert.equal(cdp.browser,profile.browser_product);
      return observePeerInteractiveStyles(cdp,mode);
    }, {debugPort:0,requireAnnouncedEndpoint:true});
    observations.push(observation);
  }
  for (const ref of [...build.inputs, ...sassInputs, {path:peerCssPath,sha256:hash(peerCss)}]) {
    assert.equal(hash(readEvidenceMember(consumer,ref.path)),ref.sha256,'Consumer input changed: ' + ref.path);
  }
  for (const ref of stageInputs) assert.equal(hash(readEvidenceMember(stage,ref.path)),ref.sha256);
  verifyInstalled();
  verifyArchive(profile.python,archive,stage);
  verifySource();
  console.log(JSON.stringify({schema_version:1,kind:'peer-interactive-styles-native',stage:basename(stage),
    source_commit:commit,source_tree:tree,nonce,versions,artifact_sha256:expected,
    native_profile:profile.id,stageInputs,observations,cases:evaluatePeerStyleModes(observations)}));
} finally {
  rmSync(consumer,{recursive:true,force:true});
}
