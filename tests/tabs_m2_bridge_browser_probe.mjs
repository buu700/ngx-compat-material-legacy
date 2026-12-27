/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
// Renders the installed tabs and the packed legacy tabs with this tree's Sass in one Chromium page.
//   node tests/tabs_m2_bridge_browser_probe.mjs --chrome <binary> --library <unpacked package>
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync, rmSync} from 'node:fs';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';

const {values: args} = parseArgs({options: {chrome: {type: 'string'}, library: {type: 'string'}}});
assert.ok(args.chrome && args.library, '--chrome and --library are required');
const root = process.cwd();
const require = createRequire(resolve(root, 'package.json'));

const css = require('sass').compileString(`
@use '@angular/material' as current;
@use 'projects/ngx-material-legacy' as m;
@function config($density) {
  @return (color: (
      primary: m.define-palette(m.$indigo-palette),
      accent: m.define-palette(m.$pink-palette, A200, A100, A400)
    ), typography: m.define-typography-config($font-family: monospace), density: $density);
}
$m2: m.define-light-theme(config(0));
$dark: m.define-dark-theme(config(-2));
@mixin m3 {
  @include current.theme((color: current.$violet-palette, typography: serif, density: 0));
}
.ordinary { @include m.tabs-theme($m2); }
.ordinary .dark { @include m.tabs-theme($dark); }
.ordinary .divided { @include current.tabs-overrides((divider-height: 3px, divider-color: rgb(1, 2, 3))); }
.split { @include m3; @include m.all-owned-component-themes($m2); }
.mixed { @include m3; }
.mixed .m2 { @include m.tabs-theme($m2); }
.m3 { @include m3; }
`, {loadPaths: [root, resolve(root, 'node_modules')], logger: {warn() {}}}).css;

const group = (id, attrs = '') => `<mat-tab-group id="${id}" animationDuration="0" ${attrs}>
  <mat-tab label="One">1</mat-tab><mat-tab label="Two">2</mat-tab></mat-tab-group>`;
const nav = (id, attrs = '') => `<nav id="${id}" mat-tab-nav-bar [tabPanel]="panel" ${attrs}>
  <a mat-tab-link active>One</a><a mat-tab-link>Two</a></nav>`;
const legacy = (id, attrs = '') => group(id, attrs);
const current = `
<div class="ordinary">
  ${group('primary')}${group('accent', 'color="accent"')}${group('below', 'headerPosition="below"')}
  ${group('bg', 'backgroundColor="primary"')}${group('bg-accent', 'color="accent" backgroundColor="primary"')}
  ${nav('nav')}${nav('nav-bg', 'backgroundColor="accent"')}
  <div class="dark">${group('dark')}</div><div class="divided">${group('divided')}</div>
</div>
<div class="split">${group('split')}</div>
<div class="mixed">${group('mixed-m3')}<div class="m2">${group('mixed-m2')}</div></div>
<div class="m3">${group('m3')}</div>
<mat-tab-nav-panel #panel></mat-tab-nav-panel>`;

const entry = `
import '@angular/compiler';
import {Component, provideZonelessChangeDetection} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {MatTabsModule} from '@angular/material/tabs';
import {MatLegacyTabsModule} from ${JSON.stringify(pathToFileURL(resolve(args.library, 'fesm2022/ngx-compat-material-legacy-legacy-tabs.mjs')).pathname)};
const Current = Component({selector: 'app-current', imports: [MatTabsModule], template: ${JSON.stringify(current)}})(class {});
const Legacy = Component({selector: 'app-legacy', imports: [MatLegacyTabsModule],
  template: ${JSON.stringify(`<div class="split">${legacy('legacy')}${legacy('legacy-bg', 'backgroundColor="primary"')}</div>`)}})(class {});
const read = id => {
  const host = document.getElementById(id), one = s => host.querySelector(s);
  const style = (s, pseudo) => getComputedStyle(one(s), pseudo);
  if (host.classList.contains('mat-tab-group')) {
    return {
      header: style('.mat-tab-header').backgroundColor,
      line: style('.mat-tab-header').borderBottomWidth + ' ' + style('.mat-tab-header').borderBottomColor,
      label: style('.mat-tab-label').color,
      ink: style('.mat-ink-bar').backgroundColor,
      height: style('.mat-tab-label').height,
    };
  }
  const isNav = host.matches('nav');
  const container = getComputedStyle(one(isNav ? '.mat-mdc-tab-link-container' : '.mat-mdc-tab-label-container'));
  const side = id === 'below' ? 'Top' : 'Bottom';
  const tab = isNav ? '.mat-mdc-tab-link' : '.mat-mdc-tab';
  const box = getComputedStyle(one(tab));
  return {
    divider: container['border' + side + 'Width'] + ' ' + container['border' + side + 'Color'],
    header: isNav ? container.backgroundColor : style('.mat-mdc-tab-header').backgroundColor,
    active: style(tab + '.mdc-tab--active .mdc-tab__text-label').color,
    inactive: style(tab + ':not(.mdc-tab--active) .mdc-tab__text-label').color,
    indicator: style('.mdc-tab--active .mdc-tab-indicator__content--underline').borderTopColor,
    ripple: style('.mdc-tab--active .mdc-tab__ripple', '::before').backgroundColor,
    chevron: style('.mat-mdc-tab-header-pagination-chevron').borderTopColor,
    height: box.height, font: [box.fontFamily, box.fontSize, box.fontWeight, box.lineHeight].join(' '),
  };
};
const report = value => fetch('/result', {method: 'POST', body: JSON.stringify(value)});
addEventListener('error', event => report({error: event.message}));
(async () => {
  for (const type of [Current, Legacy]) {
    await (await bootstrapApplication(type, {providers: [provideZonelessChangeDetection()]})).whenStable();
  }
  document.getAnimations().forEach(animation => animation.finish());
  report(Object.fromEntries([...document.querySelectorAll('.mat-mdc-tab-group,.mat-mdc-tab-nav-bar,.mat-tab-group')]
    .map(host => [host.id, read(host.id)])));
})().catch(error => report({error: String(error && error.stack || error)}));
`;

const bundle = require('esbuild').buildSync({
  stdin: {contents: entry, resolveDir: root}, bundle: true, write: false, format: 'iife', target: 'es2022',
  nodePaths: [resolve(root, 'node_modules')], logLevel: 'error',
}).outputFiles[0].text;
const page = `<!doctype html><meta charset="utf-8"><style>${css}</style>
<body><app-current></app-current><app-legacy></app-legacy><script src="/app.js"></script></body>`;

const result = Promise.withResolvers();
const server = createServer(async (request, response) => {
  if (request.url === '/result') {
    result.resolve(JSON.parse(Buffer.concat(await request.toArray()).toString()));
  }
  const script = request.url === '/app.js';
  response.setHeader('content-type', script ? 'text/javascript' : 'text/html');
  response.end(script ? bundle : request.url === '/' ? page : '');
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const profile = mkdtempSync(join(tmpdir(), 'tabs-m2-'));
const browser = spawn(args.chrome, ['--headless', '--no-sandbox', '--disable-gpu', '--no-first-run',
  '--disable-background-networking', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  `http://127.0.0.1:${server.address().port}/`], {stdio: ['ignore', 'ignore', 'pipe']});
let log = '';
browser.stderr.on('data', data => { log += data; });
browser.on('error', result.reject);
browser.on('exit', code => result.reject(new Error(`Chromium exited with ${code}: ${log}`)));
const timer = setTimeout(() => result.reject(new Error(`no result from Chromium: ${log}`)), 45000);
let seen;
try {
  seen = await result.promise;
} finally {
  clearTimeout(timer);
  if (browser.pid && browser.exitCode === null) {
    browser.kill();
    await once(browser, 'exit');
  }
  server.closeAllConnections();
  server.close();
  rmSync(profile, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
}
assert.equal(seen.error, undefined, seen.error);
console.log(JSON.stringify(seen, null, 1));

const indigo = 'rgb(63, 81, 181)', pink = 'rgb(255, 64, 129)', white = 'rgb(255, 255, 255)';
const black = 'rgb(0, 0, 0)', dim = 'rgba(0, 0, 0, 0.6)', clear = 'rgba(0, 0, 0, 0)';
const none = `0px ${clear}`, font = 'monospace 14px 500 36px';
const plain = color => ({divider: none, header: clear, active: color, inactive: dim, indicator: color,
  ripple: color, chevron: black, height: '48px', font});
const filled = (background, active) => ({divider: none, header: background, active, inactive: white,
  indicator: active, ripple: white, chevron: white, height: '48px', font});
const failures = [];
const check = (id, expected) => {
  for (const [key, value] of Object.entries(expected)) {
    if (seen[id][key] !== value) failures.push(`${id}.${key}: expected ${value}, got ${seen[id][key]}`);
  }
};
check('primary', plain(indigo));
check('below', plain(indigo));
check('nav', plain(indigo));
check('mixed-m2', plain(indigo));
check('accent', plain(pink));
check('bg', filled(indigo, white));
check('bg-accent', filled(indigo, pink));
check('nav-bg', filled(pink, white));
check('dark', {...plain(indigo), inactive: 'rgba(255, 255, 255, 0.6)', chevron: white, height: '40px'});
check('divided', {...plain(indigo), divider: '3px rgb(1, 2, 3)'});
// M3 tabs keep their own look next to the legacy theme and outside a nested M2 scope.
assert.match(seen.m3.divider, /^1px /);
check('split', seen.m3);
check('mixed-m3', seen.m3);
check('legacy', {header: clear, line: '1px rgba(0, 0, 0, 0.12)', label: 'rgba(0, 0, 0, 0.87)', ink: indigo, height: '48px'});
check('legacy-bg', {header: indigo, label: white, ink: white});
assert.deepEqual(failures, [], failures.join('\n'));
console.log('Tabs M2 bridge rendering passed');
