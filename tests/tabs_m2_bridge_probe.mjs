/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
// The ordinary tabs mixins must reach every custom property the installed tabs read, with the
// Material 16 values. Expected values are written out here and are not taken from the candidate.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';

const root = process.cwd();
const sass = createRequire(resolve(root, 'package.json'))('sass');
const compile = source => sass.compileString(source, {
  loadPaths: [root, resolve(root, 'node_modules')], logger: {warn() {}},
}).css;
const theme = density => `(
  color: (
    primary: m.define-palette(m.$indigo-palette),
    accent: m.define-palette(m.$pink-palette, A200, A100, A400),
    warn: m.define-palette(m.$red-palette),
  ),
  typography: m.define-typography-config($font-family: 'Tabs Font'),
  density: ${density},
)`;
const program = body => `@use 'projects/ngx-material-legacy' as m;
$light: m.define-light-theme(${theme(0)});
$dark: m.define-dark-theme(${theme(-2)});
$before: $light;
${body}
@if $light != $before { @error 'consumer theme was mutated'; }`;

/** selector -> final custom property values, in source order. */
function parse(css) {
  const out = {};
  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const selector of selectors.split(',').map(s => s.trim())) {
      for (const [, key, value] of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
        (out[selector] ||= {})[key] = value.trim();
      }
    }
  }
  return out;
}
/** Only the properties current tabs read. The Material 16 names are checked separately. */
const current = values => Object.fromEntries(Object.entries(values || {})
  .filter(([key]) => /^--mat-tab-(?!header-)/.test(key))
  .map(([key, value]) => [key.slice('--mat-tab-'.length), value]));

const divider = {'divider-color': 'transparent', 'divider-height': '0'};
const colors = (color, dark) => {
  const inactive = dark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)';
  return {
    'disabled-ripple-color': dark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.38)',
    'pagination-icon-color': dark ? '#fff' : '#000',
    'inactive-label-text-color': inactive,
    'inactive-focus-label-text-color': inactive,
    'inactive-hover-label-text-color': inactive,
    'inactive-ripple-color': color,
    'active-label-text-color': color,
    'active-ripple-color': color,
    'active-focus-label-text-color': color,
    'active-hover-label-text-color': color,
    'active-focus-indicator-color': color,
    'active-hover-indicator-color': color,
    'active-indicator-color': color,
  };
};
const typography = {
  'label-text-font': 'Tabs Font',
  'label-text-size': '14px',
  'label-text-tracking': '0.0892857143em',
  'label-text-line-height': '36px',
  'label-text-weight': '500',
};
const palettes = {primary: '#3f51b5', accent: '#ff4081', warn: '#f44336'};

const css = parse(compile(program(`
@include m.tabs-theme($light);
.dark { @include m.tabs-theme($dark); }
.color { @include m.tabs-color($dark); }
.raw-color { @include m.tabs-theme(m.get-color-config($light)); }
.typography { @include m.tabs-typography($light); }
.no-color { @include m.tabs-theme((typography: m.get-typography-config($light), density: -1)); }
@each $scale in (0, -1, -2, -3, -4) {
  .density#{$scale} { @include m.tabs-density($scale); }
}`)));

for (const [scope, dark] of [['', false], ['.dark', true], ['.color', true], ['.raw-color', false]]) {
  const at = selector => current(css[scope ? `${scope} ${selector}` : selector]);
  assert.deepEqual(current(css[scope || 'html']), divider, `${scope} divider`);
  for (const host of ['.mat-mdc-tab-group', '.mat-mdc-tab-nav-bar']) {
    for (const [name, color] of Object.entries(palettes)) {
      const variant = name === 'primary' ? host : `${host}.mat-${name}`;
      assert.deepEqual(at(variant), colors(color, dark), `${scope} ${variant}`);
      assert.deepEqual(at(`${host}.mat-background-${name}`),
        {'background-color': color, 'foreground-color': 'white'}, `${scope} ${host} ${name} background`);
    }
  }
}
assert.deepEqual(current(css['.mat-mdc-tab-header']), {...typography, 'container-height': '48px'});
assert.deepEqual(current(css['.dark .mat-mdc-tab-header']), {...typography, 'container-height': '40px'});
assert.deepEqual(current(css['.typography .mat-mdc-tab-header']), typography);
assert.deepEqual(current(css['.no-color']), divider, 'a theme without color still has no divider');
assert.equal(css['.no-color .mat-mdc-tab-group'], undefined);
['48px', '44px', '40px', '36px', '32px'].forEach((height, scale) =>
  assert.deepEqual(current(css[`.density${scale ? -scale : 0} .mat-mdc-tab-header`]), {'container-height': height}));

// Consumers may read the Material 16 names, so they stay and agree with the current ones.
const old = css['.mat-mdc-tab-group'];
for (const [key, value] of Object.entries(colors(palettes.primary, false))) {
  const name = key === 'active-indicator-color' ? '--mdc-tab-indicator-active-indicator-color' : `--mat-tab-header-${key}`;
  assert.equal(old[name], value, name);
}
assert.equal(css['.mat-mdc-tab-group.mat-background-warn']['--mat-tab-header-with-background-background-color'], '#f44336');
assert.equal(css['.mat-mdc-tab-header']['--mdc-secondary-navigation-tab-container-height'], '48px');

// Every tabs property the installed peer reads is themed, apart from motion set by the component and
// two whose defaults (2px and 0) already match Material 16.
const runtime = readFileSync(resolve(root, 'node_modules/@angular/material/fesm2022/tabs.mjs'), 'utf8');
const read = new Set([...runtime.matchAll(/var\(--mat-tab-([\w-]+)/g)].map(match => match[1]));
const themed = new Set(Object.values(css).flatMap(values => Object.keys(current(values))));
assert.deepEqual([...themed].filter(key => !read.has(key)), [], 'property is not read by the peer');
assert.deepEqual([...read].filter(key => !themed.has(key) && !key.endsWith('animation-duration')).sort(),
  ['active-indicator-height', 'active-indicator-shape']);

// Legacy tabs, and both aggregates that contain them, must not theme the current tabs.
for (const mixin of ['legacy-tabs-theme', 'all-owned-component-themes', 'all-legacy-component-themes']) {
  const legacy = compile(program(`@include m.${mixin}($light);`));
  assert.ok(legacy.includes('.mat-tab-group'), mixin);
  assert.doesNotMatch(legacy, /--mat-tab-|\.mat-mdc-tab/, mixin);
}
console.log('Tabs M2 bridge: values, coverage and legacy isolation passed');
