/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {copyFileSync, mkdirSync, readFileSync, readdirSync, realpathSync, symlinkSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const names = ['--tarball', '--sha256', '--peer-root', '--out'];
const args = process.argv.slice(2);
const options = {};
for (let i = 0; i < args.length; i += 2) {
  if (!names.includes(args[i]) || options[args[i]] || !args[i + 1]) throw Error(`Invalid option: ${args[i]}`);
  options[args[i]] = args[i + 1];
}
for (const name of names) if (!options[name]) throw Error(`Missing ${name}`);

const here = dirname(fileURLToPath(import.meta.url));
const tarball = resolve(options['--tarball']);
const peer = resolve(options['--peer-root']);
const out = resolve(options['--out']);
const hash = () => createHash('sha256').update(readFileSync(tarball)).digest('hex');
if (hash() !== options['--sha256']) throw Error('Packed artifact hash mismatch');

function run(command, argv, cwd) {
  const result = spawnSync(command, argv, {cwd, stdio: 'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(`${command} failed: ${result.status ?? result.signal}`);
}

mkdirSync(out);
run('tar', ['-xzf', tarball, '-C', out], out);
const subject = join(out, 'package');
symlinkSync(peer, join(subject, 'node_modules'), 'dir');

const peerRequire = createRequire(join(realpathSync(peer), 'package.json'));
const esbuild = peerRequire('esbuild');
const compilerRequire = createRequire(realpathSync(join(peer, '@angular/compiler-cli/package.json')));
const {transformSync} = compilerRequire('@babel/core');
const linker = compilerRequire('@angular/compiler-cli/linker/babel').default;
const {needsLinking} = compilerRequire('@angular/compiler-cli/linker');
const {withChromium} = await import('../../scripts/check-companion-computed-styles.mjs');

async function build(variant, entry) {
  const root = join(out, variant);
  for (const path of ['', 'src', 'dist', 'node_modules', 'node_modules/@ngx-compat']) mkdirSync(join(root, path));
  for (const name of readdirSync(peer)) {
    if (!name.startsWith('.') && name !== '@ngx-compat') symlinkSync(join(peer, name), join(root, 'node_modules', name));
  }
  symlinkSync(subject, join(root, 'node_modules/@ngx-compat/material-legacy'), 'dir');
  copyFileSync(join(here, 'fixture.ts'), join(root, 'src/fixture.ts'));
  writeFileSync(join(root, 'src/main.ts'), entry);
  writeFileSync(join(root, 'dist/index.html'),
    '<!doctype html><html><body><lab-root></lab-root><script src="/app.js"></script></body></html>\n');
  writeFileSync(join(root, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2022', module: 'ES2022', moduleResolution: 'bundler', lib: ['ES2022', 'DOM'],
      experimentalDecorators: true, strict: true, rootDir: 'src', outDir: 'out', types: [],
    },
    files: ['src/main.ts'],
    angularCompilerOptions: {compilationMode: 'full', strictTemplates: true},
  }, null, 2));
  run(process.execPath, [join(peer, '@angular/compiler-cli/bundles/src/bin/ngc.js'), '-p', 'tsconfig.json'], root);
  const result = await esbuild.build({
    absWorkingDir: root, entryPoints: ['out/main.js'], outfile: 'dist/app.js', bundle: true,
    format: 'iife', platform: 'browser', metafile: true, logLevel: 'warning',
    plugins: [{name: 'angular-linker', setup(build) {
      build.onLoad({filter: /\.m?js$/}, ({path}) => {
        const source = readFileSync(path, 'utf8');
        if (!needsLinking(path, source)) return null;
        const {code} = transformSync(source, {
          filename: path, configFile: false, babelrc: false, plugins: [[linker, {linkerJitMode: false}]],
        });
        return {contents: code, loader: 'js'};
      });
    }}],
  });
  if (!Object.keys(result.metafile.inputs).some(path => path.endsWith('legacy-form-field.mjs'))) {
    throw Error('The packed form field is not in the bundle');
  }
  return join(root, 'dist');
}

/** Runs in the page. Reads happen before any timer, frame or microtask can intervene. */
function probe() {
  const lab = window.lab;
  const failures = [];
  const rows = [];
  const fields = [...document.querySelectorAll('mat-form-field')];
  const read = field => {
    const control = field.querySelector('.control');
    const label = field.querySelector('label');
    return {control, label, state: {
      control: control.id,
      describedBy: control.getAttribute('aria-describedby'),
      hint: field.querySelector('mat-hint').id,
      typeClasses: [...field.classList].filter(name => name.startsWith('mat-form-field-type-')).join(' '),
      floating: field.classList.contains('mat-form-field-should-float'),
      label: label && {
        id: label.id,
        for: label.htmlFor,
        ariaOwns: label.getAttribute('aria-owns'),
        matEmpty: label.classList.contains('mat-empty'),
        fieldEmpty: label.classList.contains('mat-form-field-empty'),
        required: !!label.querySelector('.mat-form-field-required-marker'),
        text: label.textContent.replace('*', '').trim(),
      },
    }};
  };
  const check = (field, step, second, before) => {
    const {control, label, state} = read(field);
    const expect = (name, actual, expected) => {
      if (actual !== expected) failures.push({step, field: field.id, name, actual: actual instanceof Node ? actual.nodeName : actual, expected});
    };
    // The replacement select has no value. Every other replacement is filled.
    const filled = second && field.id !== 'input-select';
    const type = field.id.startsWith('silent') ? 'silent' :
      second && field.id === 'input-select' ? 'mat-select' : 'mat-input';
    rows.push({step, field: field.id, ...state});
    expect('describedby', state.describedBy, state.hint);
    expect('type class', state.typeClasses, `mat-form-field-type-${type}`);
    expect('floating', state.floating, filled);
    if (before) expect('control element replaced', control !== before.control, true);
    if (field.id === 'silent-no-label' && second) {
      expect('label removed', label, null);
      return;
    }
    expect('label present', !!label, true);
    if (!label) return;
    expect('for', state.label.for, control.id);
    expect('aria-owns', state.label.ariaOwns, control.id);
    expect('label target', document.getElementById(state.label.for) === control, true);
    if (control.matches('input, textarea')) expect('native label association', label.control === control, true);
    expect('mat-empty', state.label.matEmpty, !filled);
    expect('mat-form-field-empty', state.label.fieldEmpty, !filled);
    expect('required marker', state.label.required, second);
    expect('label text', state.label.text, field.querySelector('mat-label') ? 'Label' : second ? 'Second' : 'First');
    if (before?.label) {
      expect('label element retained', label === before.label, true);
      expect('label id retained', state.label.id, before.state.label.id);
    }
  };
  for (const field of fields) check(field, 'initial', false);
  for (const [step, second] of [['replace', true], ['replace back', false], ['replace again', true]]) {
    const before = fields.map(read);
    lab.swap(second);
    fields.forEach((field, i) => check(field, step, second, before[i]));
  }
  for (const [id, count] of Object.entries(lab.emissions())) {
    if (count) failures.push({step: 'control', name: `${id} emitted before the observation`, actual: count, expected: 0});
  }
  // The replacement remains subscribed after the immediate refresh. The last silent
  // control belongs to the unlabelled field, so observe its host state.
  const last = document.querySelector('#silent-no-label');
  const id = lab.emit('');
  if (last.querySelector('.control').id !== id || last.classList.contains('mat-form-field-should-float')) {
    failures.push({step: 'later emission', name: 'state followed the new control', actual: false, expected: true});
  }
  const checks = lab.checks();
  const frames = count => new Promise(done => {
    const next = () => (count-- ? requestAnimationFrame(next) : done());
    next();
  });
  // Replacement must settle rather than schedule checks indefinitely.
  return frames(10).then(async () => {
    const settled = lab.checks();
    await frames(10);
    if (lab.checks() !== settled) {
      failures.push({step: 'settle', name: 'checks after settling', actual: lab.checks(), expected: settled});
    }
    for (const error of lab.errors) failures.push({step: 'errors', name: 'reported error', actual: error, expected: null});
    return {fields: fields.length, assertedRows: rows.length, checks, settled, failures, rows};
  });
}

const variants = {
  zoneful: `import 'zone.js';
import {provideZoneChangeDetection} from '@angular/core';
import {start} from './fixture';
start([provideZoneChangeDetection()]);
`,
  zoneless: `import {provideZonelessChangeDetection} from '@angular/core';
import {start} from './fixture';
start([provideZonelessChangeDetection()]);
`,
};
const report = {tarball, sha256: hash(), variants: {}};
for (const [variant, entry] of Object.entries(variants)) {
  const dist = await build(variant, entry);
  await withChromium(dist, async ({evaluate, browser}) => {
    let ready = false;
    for (let i = 0; i < 100 && !ready; i++) {
      const failed = await evaluate('window.labFailed || null');
      if (failed) throw Error(failed);
      ready = await evaluate('!!window.labReady');
      if (!ready) await new Promise(done => setTimeout(done, 100));
    }
    if (!ready) throw Error('The fixture did not start');
    report.browser = browser;
    report.variants[variant] = await evaluate(`(${probe})()`);
  }, {debugPort: 0, requireAnnouncedEndpoint: true});
}
if (hash() !== options['--sha256']) throw Error('Packed artifact changed during test');
report.passed = Object.values(report.variants).every(({failures, assertedRows}) => !failures.length && assertedRows === 28);
writeFileSync(join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n');
for (const [variant, {assertedRows, checks, settled, failures}] of Object.entries(report.variants)) {
  console.log(`${variant}: ${assertedRows} field states, ${failures.length} failures, checks ${checks} -> ${settled}`);
  for (const failure of failures) console.log(`  ${JSON.stringify(failure)}`);
}
console.log(report.passed ? 'PASS' : 'FAIL');
process.exitCode = report.passed ? 0 : 1;
