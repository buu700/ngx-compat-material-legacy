/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const dep = resolve(process.env.ORDINARY_DEPENDENCIES ?? '.'),
  root = resolve(process.env.ORDINARY_SASS ?? 'projects/ngx-material-legacy');
const sass = createRequire(join(dep, 'package.json'))('sass');
const css = (b) =>
  sass.compileString(
    `@use ${JSON.stringify(pathToFileURL(join(root, '_index.scss')).href)} as m;
$p:(primary:m.define-palette(m.$indigo-palette),accent:m.define-palette(m.$pink-palette));
$light:m.define-light-theme((color:$p,typography:m.define-typography-config($font-family:Arial),density:0));
$dark:m.define-dark-theme((color:$p,typography:m.define-typography-config($font-family:Arial),density:-2));
.x{${b}}`,
    { loadPaths: [join(dep, 'node_modules')], logger: sass.Logger.silent },
  ).css;
// Last declaration of a property inside the exact selector.
const at = (text, sel, prop) =>
  [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter((m) => m[1].trim().split(/,\s*/).includes(sel))
    .flatMap((m) => [...m[2].matchAll(/(--[\w-]+):\s*([^;]+)/g)])
    .filter((m) => m[1] === prop)
    .at(-1)?.[2];
const cases = [
  [
    'm.tooltip-theme($light)',
    '.x .mat-mdc-tooltip',
    {
      '--mat-tooltip-container-color': '#616161',
      '--mat-tooltip-supporting-text-color': '#fff',
      '--mat-tooltip-supporting-text-size': '12px',
    },
  ],
  [
    'm.tooltip-theme($light)',
    '.x',
    { '--mat-tooltip-container-shape': '4px', '--mat-tooltip-supporting-text-line-height': '16px' },
  ],
  [
    'm.slider-theme($light)',
    '.x .mat-mdc-slider.mat-primary',
    {
      '--mat-slider-handle-color': '#3f51b5',
      '--mat-slider-inactive-track-color': '#3f51b5',
      '--mat-slider-focus-state-layer-color': 'rgba(63, 81, 181, 0.2)',
    },
  ],
  [
    'm.slider-color($light)',
    '.x .mat-mdc-slider.mat-accent',
    { '--mat-slider-active-track-color': '#e91e63' },
  ],
  [
    'm.slider-theme($light)',
    '.x .mat-mdc-slider',
    { '--mat-slider-value-indicator-opacity': '0.6', '--mat-slider-label-label-text-size': '14px' },
  ],
  [
    'm.slider-theme($dark)',
    '.x .mat-mdc-slider',
    {
      '--mat-slider-value-indicator-opacity': '0.9',
      '--mat-slider-label-container-color': 'white',
    },
  ],
  [
    'm.slider-theme($light)',
    '.x',
    { '--mat-slider-active-track-height': '6px', '--mat-slider-handle-shape': '50%' },
  ],
  [
    'm.list-theme($light)',
    '.x .mat-mdc-list-base',
    {
      '--mat-list-list-item-label-text-color': 'rgba(0, 0, 0, 0.87)',
      '--mat-list-list-item-supporting-text-size': '14px',
    },
  ],
  [
    'm.list-density($dark)',
    '.x .mat-mdc-list-base',
    { '--mat-list-list-item-one-line-container-height': '40px' },
  ],
  [
    'm.list-theme($light)',
    '.x',
    {
      '--mat-list-list-item-leading-icon-end-space': '32px',
      '--mat-list-active-indicator-color': 'transparent',
    },
  ],
  [
    'm.list-color($light)',
    '.x .mat-mdc-list-option.mat-accent',
    { '--mat-checkbox-selected-icon-color': '#e91e63' },
  ],
  [
    'm.list-color($light)',
    '.x .mdc-list-item__start',
    { '--mat-radio-selected-icon-color': '#3f51b5' },
  ],
];
const bad = [];
for (const [mx, sel, want] of cases) {
  const t = css(`@include ${mx};`);
  for (const [k, v] of Object.entries(want)) {
    const got = at(t, sel, k);
    if (got !== v) bad.push(`${mx} ${sel} ${k}: expected ${v}, got ${got}`);
  }
}
// Legacy-owned entry points must not reach the current components.
for (const mx of [
  'legacy-list-theme',
  'legacy-slider-theme',
  'legacy-tooltip-theme',
  'all-owned-component-themes',
])
  if (/--mat-(list|slider|tooltip)-/.test(css(`@include m.${mx}($light);`)))
    bad.push(`${mx} emits current tokens`);
assert.deepEqual(bad, [], bad.join('\n'));
console.log('ok');
