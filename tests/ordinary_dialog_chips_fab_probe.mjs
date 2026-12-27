/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const deps = resolve(process.env.ORDINARY_DEPENDENCIES ?? '.');
const root = resolve(process.env.ORDINARY_SASS ?? 'projects/ngx-material-legacy');
const sass = createRequire(join(deps, 'package.json'))('sass');
const compile = (body) =>
  sass.compileString(
    `@use ${JSON.stringify(pathToFileURL(join(root, '_index.scss')).href)} as m;
$parts: (primary: m.define-palette(m.$indigo-palette), accent: m.define-palette(m.$pink-palette));
$light: m.define-light-theme((color: $parts, typography: m.define-typography-config(), density: 0));
$dark: m.define-dark-theme((color: $parts, typography: m.define-typography-config(), density: -2));
${body}`,
    { loadPaths: [join(deps, 'node_modules')], logger: sass.Logger.silent },
  ).css;
const fesm = join(deps, 'node_modules/@angular/material/fesm2022');
const consumed = new Set(
  readdirSync(fesm)
    .filter((f) => f.endsWith('.mjs'))
    .flatMap((f) =>
      [...readFileSync(join(fesm, f), 'utf8').matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]),
    ),
);
const values = (css) =>
  Object.fromEntries(
    [...css.matchAll(/(--mat-(?:dialog|chip|fab)-[\w-]+):\s*([^;}]+)/g)].map((m) => [
      m[1],
      m[2].trim(),
    ]),
  );
let cases = 0;
const expect = (body, expected) => {
  const actual = values(compile(body));
  for (const [name, value] of Object.entries(expected)) {
    assert.ok(consumed.has(name), `${name} is not read by the peer`);
    assert.equal(actual[name], value, `${body} ${name}`);
  }
  cases++;
};
expect('.x { @include m.dialog-theme($light); }', {
  '--mat-dialog-container-color': 'white',
  '--mat-dialog-container-max-width': '80vw',
  '--mat-dialog-actions-alignment': 'start',
  '--mat-dialog-subhead-size': '20px',
});
expect('.x { @include m.dialog-color($dark); }', {
  '--mat-dialog-container-color': '#424242',
  '--mat-dialog-subhead-color': 'rgba(255, 255, 255, 0.87)',
});
expect('.x { @include m.dialog-typography($light); }', {
  '--mat-dialog-supporting-text-font': 'Roboto, sans-serif',
});
expect('.x { @include m.chips-theme($light); }', {
  '--mat-chip-container-shape-radius': '16px',
  '--mat-chip-outline-width': '0',
  '--mat-chip-label-text-size': '14px',
  '--mat-chip-container-height': '32px',
  '--mat-chip-elevated-selected-container-color': '#f44336',
});
expect('.x { @include m.chips-density($dark); }', { '--mat-chip-container-height': '24px' });
expect('.x { @include m.fab-theme($light); }', {
  '--mat-fab-container-shape': '50%',
  '--mat-fab-container-color': '#f44336',
  '--mat-fab-small-foreground-color': '#fff',
  '--mat-fab-extended-container-height': '48px',
  '--mat-fab-extended-label-text-weight': '500',
});
// The partial and legacy-owned entry points must not gain current geometry or current-component roles.
for (const body of ['dialog-color', 'chips-color', 'fab-color']) {
  const actual = values(compile(`.x { @include m.${body}($light); }`));
  assert.ok(
    !Object.keys(actual).some((k) => /shape|padding|max-width|elevation-shadow/.test(k)),
    body,
  );
  cases++;
}
assert.deepEqual(
  values(
    compile(
      '.x { @include m.legacy-dialog-theme($light); @include m.legacy-chips-theme($light); @include m.legacy-button-theme($light); @include m.all-owned-component-themes($light); }',
    ),
  ),
  {},
);
cases++;
console.log(JSON.stringify({ sass_cases: cases }));
