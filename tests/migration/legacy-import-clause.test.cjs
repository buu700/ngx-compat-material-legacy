/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
'use strict';

const assert = require('node:assert/strict');
const {test} = require('node:test');
const engines = [
  require('../../projects/ngx-material-legacy/schematics/migrate-legacy/ts-rewrite.js'),
  require('../../migration/dist/package/lib/ts-rewrite.js'),
];

for (const [index, engine] of engines.entries()) {
  const label = index === 0 ? 'schematic' : 'CLI';
  test(label + ' keeps comment keywords from swallowing the next import', () => {
    const source = [
      '/* eslint-disable-next-line import/no-unassigned-import */',
      "import './bootstrap';",
      "import {CommonModule} from '@angular/common';",
      "import {MatLegacyButtonModule as Button} from '@angular/material/legacy-button';",
    ].join('\n');
    const result = engine.rewriteLegacyTypescriptImports(source);
    assert.equal(result.ok, true);
    assert.equal(result.content, source.replace('@angular/material/', '@ngx-compat/material-legacy/'));
    assert.equal(engine.rewriteLegacyTypescriptImports(result.content).changed, false);
  });

  test(label + ' leaves examples alone and handles a following multiline re-export', () => {
    const source = [
      "// import {Example} from '@angular/material/legacy-input';",
      "const example = \"export {A} from '@angular/material/legacy-menu'\";",
      '/* import */',
      'export {',
      '  MatLegacyButtonModule,',
      "} from '@angular/material/legacy-button';",
    ].join('\n');
    const result = engine.rewriteLegacyTypescriptImports(source);
    assert.equal(result.content, source.replace('@angular/material/legacy-button', '@ngx-compat/material-legacy/legacy-button'));
  });
}

