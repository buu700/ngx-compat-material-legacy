/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
// Ordinary menu-theme spacing: Sass output, and with --browser the rendered peer and legacy menus.
// ORDINARY_MENU_DEPENDENCIES  directory holding node_modules (default: repository root)
// ORDINARY_MENU_SASS          library Sass root (default: projects/ngx-material-legacy)
// ORDINARY_MENU_PACKAGE       built library with fesm2022, browser mode only
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dependencies = resolve(process.env.ORDINARY_MENU_DEPENDENCIES ?? root);
const sassRoot = resolve(process.env.ORDINARY_MENU_SASS ?? join(root, 'projects/ngx-material-legacy'));
const packageRoot = resolve(process.env.ORDINARY_MENU_PACKAGE ?? join(root, 'dist/ngx-material-legacy'));
const modules = join(dependencies, 'node_modules');
const require = createRequire(join(dependencies, 'package.json'));
const sass = require('sass');

const prelude = `
@use '@angular/material' as current;
@use ${JSON.stringify(pathToFileURL(join(sassRoot, '_index.scss')).href)} as m;
$parts: (primary: m.define-palette(m.$indigo-palette), accent: m.define-palette(m.$pink-palette));
$light: m.define-light-theme((color: $parts, typography: m.define-typography-config(), density: 0));
$dark: m.define-dark-theme((color: $parts, typography: m.define-typography-config(), density: -2));
$color-only: m.define-light-theme((color: $parts));
$m3: (color: current.$violet-palette, typography: Roboto, density: 0);
`;
const compile = body => sass.compileString(prelude + body, {
  loadPaths: [modules], logger: sass.Logger.silent,
}).css;

// Material 16.2.14 geometry: $side-padding is 16px and its menus add no divider margin.
const SPACING = {
  '--mat-menu-item-leading-spacing': '16px',
  '--mat-menu-item-trailing-spacing': '16px',
  '--mat-menu-item-with-icon-leading-spacing': '16px',
  '--mat-menu-item-with-icon-trailing-spacing': '16px',
  '--mat-menu-item-spacing': '16px',
  '--mat-menu-divider-top-spacing': '0',
  '--mat-menu-divider-bottom-spacing': '0',
};
const spacing = css => Object.fromEntries([...css.matchAll(/(--mat-menu-[\w-]*spacing):\s*([^;}]+)/g)]
  .map(([, name, value]) => [name, value.trim()]));

let sassCases = 0;
const expectSpacing = (body, expected) => {
  assert.deepEqual(spacing(compile(body)), expected, body);
  sassCases++;
};
for (const theme of ['$light', '$dark', '$color-only']) {
  expectSpacing(`.x { @include m.menu-theme(${theme}); }`, SPACING);
  expectSpacing(`.x { @include current.menu-theme(current.m2-define-light-theme((color: (
    primary: current.m2-define-palette(current.$m2-indigo-palette),
    accent: current.m2-define-palette(current.$m2-pink-palette))))); }`, SPACING);
  // The partial historical mixins and every legacy-owned entry point add no modern spacing.
  expectSpacing(`.x { @include m.menu-color(${theme}); }`, {});
  expectSpacing(`.x { @include m.legacy-menu-theme(${theme}); }`, {});
  expectSpacing(`.x { @include m.all-owned-component-themes(${theme}); }`, {});
}
expectSpacing('.x { @include m.menu-typography($light); @include m.menu-density($light); }', {});
// Existing declarations retain their order after the new prefix.
{
  const body = css => css.slice(css.indexOf('{') + 1);
  const whole = compile('.x { @include m.menu-theme($light); }');
  const parts = compile('.x { @include m.menu-color($light); } .x { @include m.menu-typography($light); }');
  const declarations = css => [...css.matchAll(/--mat-menu-[\w-]+:[^;}]+/g)].map(([row]) => row);
  assert.deepEqual(declarations(body(whole)).slice(Object.keys(SPACING).length), declarations(parts));
  assert.match(compile('@include m.menu-theme($light);'), /^html \{\n  --mat-menu-item-leading-spacing: 16px;/m);
  compile('$before: $light; .x { @include m.menu-theme($light); } @if $before != $light { @error "mutated"; }');
  sassCases += 3;
}

const M2 = {side: '16px', icon: '16px', divider: '0px'};
const M3 = {side: '12px', icon: '12px', divider: '8px'};
const SCENARIOS = {
  'ordinary-theme': {css: '@include m.core(); @include m.menu-theme($light); @include m.legacy-menu-theme($light);', ordinary: M2, scoped: M2},
  'ordinary-dark-color-only': {css: '@include m.menu-theme($color-only); @include m.menu-color($dark); @include m.legacy-menu-theme($light);', ordinary: M2, scoped: M2},
  'm3-then-owned': {css: 'html { @include current.theme($m3); @include m.all-owned-component-themes($light); }', ordinary: M3, scoped: M3},
  'owned-then-m3': {css: 'html { @include m.all-owned-component-themes($light); @include current.theme($m3); }', ordinary: M3, scoped: M3},
  'm3-with-scoped-ordinary': {css: 'html { @include current.theme($m3); @include m.all-owned-component-themes($light); } .scoped { @include m.menu-theme($light); }', ordinary: M3, scoped: M2},
  'consumer-override-after': {css: 'html { @include m.menu-theme($light); @include m.legacy-menu-theme($light); @include current.menu-overrides((item-leading-spacing: 12px, item-trailing-spacing: 12px, item-with-icon-leading-spacing: 12px, item-with-icon-trailing-spacing: 12px, item-spacing: 12px, divider-top-spacing: 8px, divider-bottom-spacing: 8px)); }', ordinary: M3, scoped: M3},
};

const application = `
import '@angular/compiler';
import {Component, provideZonelessChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {provideNoopAnimations} from '@angular/platform-browser/animations';
import {MatMenuModule} from '@angular/material/menu';
import {MatDividerModule} from '@angular/material/divider';
import {MatIconModule} from '@angular/material/icon';
import {MatLegacyMenuModule} from ${JSON.stringify(join(packageRoot, 'fesm2022/ngx-compat-material-legacy-legacy-menu.mjs'))};
const items = \`
  <button mat-menu-item class="enabled">Enabled</button>
  <button mat-menu-item class="disabled" disabled>Disabled</button>
  <mat-divider></mat-divider>
  <button mat-menu-item class="icon"><mat-icon>x</mat-icon><span>Icon</span></button>
  <button mat-menu-item class="icon-disabled" disabled><mat-icon>x</mat-icon><span>Icon disabled</span></button>\`;
const menu = (name, panel) => \`<button id="\${name}" [matMenuTriggerFor]="\${name}">t</button>
  <mat-menu #\${name}="matMenu" class="\${panel} probe-\${name}">\${items}</mat-menu>\`;
const Ordinary = Component({selector: 'ordinary-menus', imports: [MatMenuModule, MatDividerModule, MatIconModule],
  template: menu('ordinary', '') + menu('scoped', 'scoped')})(class {});
const Legacy = Component({selector: 'legacy-menus', imports: [MatLegacyMenuModule, MatDividerModule, MatIconModule],
  template: menu('legacy', '')})(class {});
const App = Component({selector: 'app-root', imports: [Ordinary, Legacy],
  template: '<ordinary-menus></ordinary-menus><legacy-menus></legacy-menus>'})(class {});
const frame = () => new Promise(done => setTimeout(done, 50));
(async () => {
  const app = await bootstrapApplication(App, {providers: [provideZonelessChangeDetection(), provideNoopAnimations()]});
  await app.whenStable();
  const out = {};
  for (const name of ['ordinary', 'scoped', 'legacy']) {
    document.getElementById(name).click();
    await frame(); await app.whenStable(); await frame();
    const panel = document.querySelector('.probe-' + name);
    const css = selector => getComputedStyle(panel.querySelector(selector));
    const side = selector => [css(selector).paddingLeft, css(selector).paddingRight];
    out[name] = {
      enabled: side('.enabled'), disabled: side('.disabled'),
      icon: side('.icon'), iconDisabled: side('.icon-disabled'),
      iconMargin: css('.icon mat-icon').marginRight, iconDisabledMargin: css('.icon-disabled mat-icon').marginRight,
      divider: [css('mat-divider').marginTop, css('mat-divider').marginBottom],
      isDisabled: panel.querySelector('.disabled').disabled,
      cursor: css('.disabled').cursor,
    };
    panel.querySelector('.enabled').click();
    await frame();
  }
  return out;
})().then(value => ({value}), error => ({error: String(error?.stack ?? error)})).then(result => {
  return fetch('/result', {method: 'POST', body: JSON.stringify(result)});
});`;

// Serves one page on loopback, waits for its single report and stops the browser.
async function render(chrome, bundle, css) {
  // Chromium puts a Unix socket below TMPDIR, so an overlong TMPDIR aborts its startup.
  const scratch = mkdtempSync(join(tmpdir(), 'menu-'));
  let report;
  const reported = new Promise(done => report = done);
  const server = createServer((request, response) => {
    if (request.url === '/result') {
      let text = '';
      request.on('data', chunk => text += chunk).on('end', () => { response.end(); report(JSON.parse(text)); });
    } else if (request.url === '/app.js') {
      response.setHeader('content-type', 'text/javascript;charset=utf-8').end(bundle);
    } else if (request.url === '/') {
      response.setHeader('content-type', 'text/html;charset=utf-8').end(`<!doctype html><html><head><style>${css}</style></head>
<body><app-root></app-root><script src="/app.js"></script></body></html>`);
    } else response.writeHead(404).end();
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  let stderr = '';
  const browser = spawn(chrome, ['--headless', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--no-first-run', '--disable-background-networking', '--disable-component-update', '--disable-sync',
    '--user-data-dir=' + join(scratch, 'profile'), `http://127.0.0.1:${server.address().port}/`],
    {stdio: ['ignore', 'ignore', 'pipe']});
  browser.stderr.on('data', chunk => stderr = (stderr + chunk).slice(-4000));
  const exited = new Promise(done => browser.once('close', done).once('error', done));
  let timer;
  try {
    return await Promise.race([
      reported,
      exited.then(reason => { throw new Error(`Chromium exited early: ${reason}\n${stderr}`); }),
      new Promise((_, fail) => timer = setTimeout(() => fail(new Error(`No browser report\n${stderr}`)), 60000)),
    ]);
  } finally {
    clearTimeout(timer);
    browser.kill('SIGKILL');
    await exited;
    server.closeAllConnections();
    server.close();
    rmSync(scratch, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
  }
}

const rendered = {};
if (process.argv.includes('--browser')) {
  const chrome = process.env.CHROME_BIN;
  assert.ok(chrome, 'CHROME_BIN is required for --browser');
  const bundle = require('esbuild').buildSync({
    stdin: {contents: application, resolveDir: dependencies, loader: 'js'}, nodePaths: [modules],
    bundle: true, write: false, format: 'iife', target: 'es2022', logLevel: 'error',
  }).outputFiles[0].text;
  for (const [name, scenario] of Object.entries(SCENARIOS)) {
    const {value, error} = await render(chrome, bundle, compile(scenario.css));
    assert.equal(error, undefined, name);
    rendered[name] = value;
  }
  const failures = [];
  const check = (label, actual, expected) => {
    try { assert.deepEqual(actual, expected); } catch {
      failures.push(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
    }
  };
  for (const [name, scenario] of Object.entries(SCENARIOS)) {
    for (const menu of ['ordinary', 'scoped']) {
      const actual = rendered[name][menu], expected = scenario[menu];
      for (const item of ['enabled', 'disabled', 'icon', 'iconDisabled']) {
        check(`${name} ${menu} ${item}`, actual[item], [expected.side, expected.side]);
      }
      check(`${name} ${menu} iconMargin`, actual.iconMargin, expected.icon);
      check(`${name} ${menu} iconDisabledMargin`, actual.iconDisabledMargin, expected.icon);
      check(`${name} ${menu} divider`, actual.divider, [expected.divider, expected.divider]);
      check(`${name} ${menu} disabled state`, [actual.isDisabled, actual.cursor], [true, 'default']);
    }
    // The legacy menu keeps its own 16px geometry under every composition.
    const legacy = rendered[name].legacy;
    for (const item of ['enabled', 'disabled', 'icon', 'iconDisabled']) {
      check(`${name} legacy ${item}`, legacy[item], ['16px', '16px']);
    }
    check(`${name} legacy icon margins`, [legacy.iconMargin, legacy.iconDisabledMargin], ['16px', '16px']);
    check(`${name} legacy divider`, legacy.divider, ['0px', '0px']);
  }
  assert.deepEqual(failures, [], failures.join('\n'));
}
console.log(JSON.stringify({
  material: JSON.parse(readFileSync(join(modules, '@angular/material/package.json'))).version,
  sass_cases: sassCases, browser_scenarios: Object.keys(rendered).length, rendered,
}));
