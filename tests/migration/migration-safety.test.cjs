/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const {join} = require('node:path');
const sass = require('sass');

const schematic = '../../projects/ngx-material-legacy/schematics/migrate-legacy/';
const cli = '../../migration/dist/package/lib/';
const ack = {acknowledgeCompanionBridges: true, acknowledgeAggregates: true};
const use = "@use '@angular/material' as mat;\n";
for (const [name, path] of [['schematic', schematic], ['CLI', cli]]) {
  const {rewriteSassModuleSource: rewrite} = require(path + 'sass-rewrite.js');
  const {rewriteLegacyTypescriptImports: ts} = require(path + 'ts-rewrite.js');
  test(name + ' leaves unrelated styles, quoted examples and comments alone', () => {
    const other = ".a\n  color: red";
    assert.equal(rewrite(other, {syntax:'indented'}).ok, true);
    assert.equal(rewrite(use, {syntax:'indented'}).ok, false);
    assert.equal(rewrite('/* note\n@import @angular/material', {syntax:'indented'}).ok, false);
    const examples = '// ' + use + '/* ' + use + ' */\n$example: "' + use.trim() + '";\n';
    assert.equal(rewrite(examples).changed, false);
    const suffix = ' // mat.define-theme(())\n@include another.theme(());';
    assert.equal(rewrite(use + 'mat.foo, .mat.bar, main .mat.card { color: red; }').ok, true);
    assert.equal(rewrite(use + '@include mat.future;').ok, false);
    const real = '@use  "@angular/material" /*url*/ as mat;';
    const input = examples + real + suffix;
    const result = rewrite(input);
    assert.equal(result.content, examples + real.replace('@angular/material', '@ngx-compat/material-legacy') + suffix);
    assert.equal(rewrite(result.content).changed, false);
  });
  test(name + ' rejects unsupported Sass members even after acknowledgements', () => {
    for (const member of ['theme(())', 'define-theme(())', 'define_theme(())', '$azure-palette',
      'm2-define-palette($p)', '$m2-red-palette', 'private-fill()', 'future-api()']) {
      const input = use + '$x: mat.' + member + ';';
      const result = rewrite(input, ack);
      assert.equal(result.ok, false, member);
      assert.equal(result.content, input);
    }
    for (const path of ['~@angular/material', '@angular/material/core', '@angular/material/prebuilt-themes/indigo-pink.css']) {
      assert.equal(rewrite("@use '" + path + "';", ack).ok, false);
    }
    assert.equal(rewrite(use + "@use '@angular/material' as other\n", ack).ok, false);
    assert.equal(rewrite("@use '@angular/material'; $x: material.$azure-palette;", ack).ok, false);
  });
  test(name + ' refuses unsupported imports and interpolation before editing', () => {
    for (const [suffix,reason] of [
      ['@import "reset", /* comment */ "@angular/material";', 'old-import'],
      ['@include meta.load-css("@angular/material");', 'load-css'],
      ['@include m.load_css($url: "@angular/material/core");', 'load-css'],
      ['.a { content: "#{mat.future()}"; }', 'quoted-interpolation'],
      ["$x: '#{mat.$future}';", 'quoted-interpolation'],
      ['@include mat.private-future();', 'private-member'],
    ]) {
      const input = use + suffix;
      const result = rewrite(input, ack);
      assert.equal(result.ok, false, input);
      assert.equal(result.changed, false);
      assert.equal(result.content, input);
      assert.ok(result.diagnostics.some(d => d.startsWith(reason + ':')), input);
    }
    const allowed = use + '// @import "reset", "@angular/material";\n' +
      '$example: "mat.future()"; $x: "#{other.future()}"; $y: "\\#{mat.future()}";';
    assert.equal(rewrite(allowed).ok, true);
  });
  test(name + ' requires acknowledgement of date range colors', () => {
    const input = use + '@include mat.datepicker-date-range-colors($theme);';
    const denied = rewrite(input);
    assert.equal(denied.ok, false);
    assert.equal(denied.content, input);
    assert.match(denied.diagnostics.join(' '), /companion-bridge/);
    const accepted = rewrite(input, {acknowledgeCompanionBridges:true});
    assert.equal(accepted.ok, true);
    assert.equal(accepted.content, input.replace('@angular/material', '@ngx-compat/material-legacy'));
    assert.deepEqual(accepted.acknowledgements, ['companion-bridges']);
  });
  test(name + ' requests the relevant bridge acknowledgements', () => {
    for (const family of ['badge','bottom-sheet','button-toggle','datepicker','divider','expansion',
      'grid-list','icon','sidenav','stepper','sort','toolbar','tree']) {
      const input = use + '@include mat.' + family + '-theme($theme);';
      assert.equal(rewrite(input).ok, false);
      assert.deepEqual(rewrite(input, ack).acknowledgements, ['companion-bridges'], family);
    }
    for (const type of ['themes','colors','typographies']) {
      const input = use + '@include mat.all-legacy-component-' + type + '($theme);';
      assert.equal(rewrite(input).ok, false);
      assert.deepEqual(rewrite(input, ack).acknowledgements, ['aggregates']);
    }
  });
  test(name + ' distinguishes computed module paths from examples', () => {
    const example = "import('@angular/material/' + name)";
    assert.equal(ts('// ' + example).ok, true);
    assert.equal(ts('const text = "' + example + '";').ok, true);
    const input = "import {A} from '@angular/material/legacy-button';\n" + example;
    const result = ts(input);
    assert.equal(result.ok, false);
    assert.match(result.diagnostics.join(' '), /computed-import/);
    assert.equal(result.content, input);
    const commented = "import {A} from /* comment */ '@angular/material/legacy-button';";
    assert.equal(ts(commented).ok, false);
  });
}

test('migration recognizes the public members of the actual Sass facade', () => {
  const exports = [];
  sass.compileString([
    '@use "sass:meta"; @use "sass:map"; @use "projects/ngx-material-legacy" as m;',
    ...['mixins', 'functions', 'variables'].map(kind =>
      '@debug map.keys(meta.module-' + kind + '(m));'),
  ].join('\n'), {
    loadPaths: [join(__dirname, '../..'), join(__dirname, '../../node_modules')],
    logger: {warn() {}, debug(names) { exports.push(JSON.parse('[' + names + ']')); }},
  });
  assert.equal(exports.length, 3);
  const {rewriteSassModuleSource: rewrite} = require(schematic + 'sass-rewrite.js');
  for (const [index, names] of exports.entries()) {
    for (const member of names.filter(m => !m.startsWith('private-'))) {
      const ref = index === 2 ? '$' + member : member + '()';
      assert.equal(rewrite(use + '$x: mat.' + ref + ';', ack).ok, true, member);
    }
  }
});
