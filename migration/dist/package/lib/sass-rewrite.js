/**
 * Conservative Sass @use rewrite for migrate-legacy.
 * Rewrites `@use '@angular/material' ...` → `@use '@ngx-compat/material-legacy' ...`
 * without renaming palette/mixin calls. Ambiguous/mixed/current-generation files
 * produce diagnostics and are left unchanged. Companion/aggregate bridge hits
 * require explicit acknowledgement before the safe module-source rewrite proceeds.
 */

'use strict';

const FROM = '@angular/material';
const TO = '@ngx-compat/material-legacy';

/** @typedef {{ok: boolean, content?: string, diagnostics: string[], changed: boolean, acknowledgements?: string[]}} RewriteResult */
/** @typedef {{acknowledgeCompanionBridges?: boolean, acknowledgeAggregates?: boolean, acknowledgeCurrentComponents?: boolean}} RewriteOptions */

/**
 * @param {RewriteOptions|undefined} options
 * @returns {Required<RewriteOptions>}
 */
function normalizeOptions(options) {
  const o = options || {};
  return {
    acknowledgeCompanionBridges: Boolean(o.acknowledgeCompanionBridges),
    acknowledgeAggregates: Boolean(o.acknowledgeAggregates),
    acknowledgeCurrentComponents: Boolean(o.acknowledgeCurrentComponents),
  };
}

// Public names from the library's finite Sass facade. The migration tests compare
// this list to Dart Sass on each line. Consumers need no compiler to run the CLI.
const facade = new Set([
  '$amber-palette', '$blue-gray-palette', '$blue-grey-palette', '$blue-palette', '$brown-palette',
  '$cyan-palette', '$dark-theme-background-palette', '$dark-theme-foreground-palette',
  '$deep-orange-palette', '$deep-purple-palette', '$gray-palette', '$green-palette',
  '$grey-palette', '$indigo-palette', '$light-blue-palette', '$light-green-palette',
  '$light-theme-background-palette', '$light-theme-foreground-palette', '$lime-palette',
  '$orange-palette', '$pink-palette', '$purple-palette', '$red-palette', '$teal-palette',
  '$theme-ignore-duplication-warnings', '$yellow-palette', 'all-component-colors',
  'all-component-densities', 'all-component-themes', 'all-component-typographies',
  'all-current-companion-bridges', 'all-legacy-component-colors', 'all-legacy-component-themes',
  'all-legacy-component-typographies', 'all-owned-component-colors',
  'all-owned-component-densities', 'all-owned-component-themes',
  'all-owned-component-typographies', 'autocomplete-color', 'autocomplete-density',
  'autocomplete-theme', 'autocomplete-typography', 'badge-color', 'badge-density', 'badge-theme',
  'badge-typography', 'bottom-sheet-color', 'bottom-sheet-density', 'bottom-sheet-theme',
  'bottom-sheet-typography', 'button-color', 'button-density', 'button-theme',
  'button-toggle-color', 'button-toggle-density', 'button-toggle-theme',
  'button-toggle-typography', 'button-typography', 'card-color', 'card-density', 'card-theme',
  'card-typography', 'checkbox-color', 'checkbox-density', 'checkbox-theme',
  'checkbox-typography', 'chips-color', 'chips-density', 'chips-theme', 'chips-typography',
  'core', 'core-color', 'core-density', 'core-theme', 'core-typography', 'datepicker-color',
  'datepicker-date-range-colors', 'datepicker-density', 'datepicker-theme',
  'datepicker-typography', 'define-dark-theme', 'define-legacy-typography-config',
  'define-light-theme', 'define-palette', 'define-rem-typography-config',
  'define-typography-config', 'define-typography-level', 'dialog-color', 'dialog-density',
  'dialog-legacy-padding', 'dialog-theme', 'dialog-typography', 'divider-color',
  'divider-density', 'divider-theme', 'divider-typography', 'elevation', 'elevation-transition',
  'expansion-color', 'expansion-density', 'expansion-theme', 'expansion-typography', 'fab-color',
  'fab-density', 'fab-theme', 'fab-typography', 'font-family', 'font-shorthand', 'font-size',
  'font-weight', 'form-field-color', 'form-field-density', 'form-field-theme',
  'form-field-typography', 'get-color-config', 'get-color-from-palette',
  'get-contrast-color-from-palette', 'get-density-config', 'get-typography-config',
  'grid-list-color', 'grid-list-density', 'grid-list-theme', 'grid-list-typography',
  'icon-button-color', 'icon-button-density', 'icon-button-theme', 'icon-button-typography',
  'icon-color', 'icon-density', 'icon-theme', 'icon-typography', 'input-color', 'input-density',
  'input-theme', 'input-typography', 'legacy-autocomplete-color', 'legacy-autocomplete-theme',
  'legacy-autocomplete-typography', 'legacy-button-color', 'legacy-button-theme',
  'legacy-button-typography', 'legacy-card-color', 'legacy-card-theme', 'legacy-card-typography',
  'legacy-checkbox-color', 'legacy-checkbox-theme', 'legacy-checkbox-typography',
  'legacy-chips-color', 'legacy-chips-theme', 'legacy-chips-typography', 'legacy-core',
  'legacy-core-color', 'legacy-core-theme', 'legacy-dialog-color', 'legacy-dialog-theme',
  'legacy-dialog-typography', 'legacy-form-field-color', 'legacy-form-field-theme',
  'legacy-form-field-typography', 'legacy-input-color', 'legacy-input-theme',
  'legacy-input-typography', 'legacy-list-color', 'legacy-list-theme', 'legacy-list-typography',
  'legacy-menu-color', 'legacy-menu-theme', 'legacy-menu-typography', 'legacy-optgroup-color',
  'legacy-optgroup-theme', 'legacy-optgroup-typography', 'legacy-option-color',
  'legacy-option-theme', 'legacy-option-typography', 'legacy-paginator-color',
  'legacy-paginator-theme', 'legacy-paginator-typography', 'legacy-progress-bar-color',
  'legacy-progress-bar-theme', 'legacy-progress-bar-typography', 'legacy-progress-spinner-color',
  'legacy-progress-spinner-theme', 'legacy-progress-spinner-typography', 'legacy-radio-color',
  'legacy-radio-theme', 'legacy-radio-typography', 'legacy-select-color', 'legacy-select-theme',
  'legacy-select-typography', 'legacy-slide-toggle-color', 'legacy-slide-toggle-theme',
  'legacy-slide-toggle-typography', 'legacy-slider-color', 'legacy-slider-theme',
  'legacy-slider-typography', 'legacy-snack-bar-color', 'legacy-snack-bar-theme',
  'legacy-snack-bar-typography', 'legacy-table-color', 'legacy-table-theme',
  'legacy-table-typography', 'legacy-tabs-color', 'legacy-tabs-theme', 'legacy-tabs-typography',
  'legacy-tooltip-color', 'legacy-tooltip-theme', 'legacy-tooltip-typography',
  'legacy-typography-hierarchy', 'letter-spacing', 'line-height', 'list-color', 'list-density',
  'list-theme', 'list-typography', 'm2-tokens-from-theme', 'menu-color', 'menu-density',
  'menu-theme', 'menu-typography', 'optgroup-color', 'optgroup-density', 'optgroup-theme',
  'optgroup-typography', 'option-color', 'option-density', 'option-theme', 'option-typography',
  'overridable-elevation', 'paginator-color', 'paginator-density', 'paginator-theme',
  'paginator-typography', 'progress-bar-color', 'progress-bar-density', 'progress-bar-theme',
  'progress-bar-typography', 'progress-spinner-color', 'progress-spinner-density',
  'progress-spinner-theme', 'progress-spinner-typography', 'pseudo-checkbox-color',
  'pseudo-checkbox-legacy-size', 'pseudo-checkbox-theme', 'pseudo-checkbox-typography',
  'radio-color', 'radio-density', 'radio-theme', 'radio-typography', 'ripple', 'ripple-color',
  'ripple-theme', 'select-color', 'select-density', 'select-theme', 'select-typography',
  'sidenav-color', 'sidenav-density', 'sidenav-theme', 'sidenav-typography', 'slide-toggle-color',
  'slide-toggle-density', 'slide-toggle-theme', 'slide-toggle-typography', 'slider-color',
  'slider-density', 'slider-theme', 'slider-typography', 'snack-bar-color', 'snack-bar-density',
  'snack-bar-theme', 'snack-bar-typography', 'sort-color', 'sort-density', 'sort-theme',
  'sort-typography', 'stepper-color', 'stepper-density', 'stepper-theme', 'stepper-typography',
  'strong-focus-indicators', 'strong-focus-indicators-color', 'strong-focus-indicators-theme',
  'table-color', 'table-density', 'table-theme', 'table-typography', 'tabs-color', 'tabs-density',
  'tabs-theme', 'tabs-typography', 'toolbar-color', 'toolbar-density', 'toolbar-theme',
  'toolbar-typography', 'tooltip-color', 'tooltip-density', 'tooltip-theme', 'tooltip-typography',
  'tree-color', 'tree-density', 'tree-theme', 'tree-typography', 'typography-hierarchy',
  'typography-level',
]);
const companion = /^(badge|bottom-sheet|button-toggle|datepicker|divider|expansion|grid-list|icon|sidenav|stepper|sort|toolbar|tree)-(theme|color|typography|density)$/;

// Keep offsets in UTF-16 units so edits can be spliced into the original text.
// Ignore quoted examples and comments, retaining module URLs in directives.
function codeOnly(source, interpolations) {
  return source.replace(/\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\r\n]*|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/g,
    part => {
      if (part[0] !== '/') {
        // Keep literal Material URLs so the caller can inspect the complete
        // import list and load-css calls, including after masked comments.
        if (/^~?@angular\/material(?:\/|$)/.test(part.slice(1, -1))) return part;
        const text = part.replace(/\\[\s\S]/g, '  ');
        for (const match of text.matchAll(/#\{([^}]*)/g)) interpolations.push(match[1]);
      }
      return part.replace(/[^\r\n]/g, ' ');
    });
}

function rewriteSassModuleSource(content, options) {
  const opts = normalizeOptions(options);
  const diagnostics = [];
  const acknowledgements = [];
  const unchanged = {content, diagnostics, changed: false, acknowledgements};
  const block = message => {
    diagnostics.push(message);
    return {...unchanged, ok: false};
  };
  if (!content.includes(FROM)) return {...unchanged, ok: true};
  // An indented Sass comment ends at a dedent, unlike a SCSS block
  // comment. Do not guess indentation or silently overlook an import.
  if (options && options.syntax === 'indented') {
    if (/(?:@(?:use|import|forward)\b|\bload[-_]css\s*\()[^\r\n]*@angular\/material\b/.test(content)) {
      return block('indented-sass: convert this Material stylesheet to SCSS before migration.');
    }
    return {...unchanged, ok: true};
  }
  const interpolations = [];
  const code = codeOnly(content, interpolations);
  if (/@import\b[^;{}]*['"]~?@angular\/material(?=\/|['"])/.test(code)) {
    return block('old-import: migrate deprecated Material imports manually.');
  }
  if (/\bload[-_]css\s*\(\s*(?:\$url\s*:\s*)?['"]~?@angular\/material(?=\/|['"])/.test(code)) {
    return block('load-css: review dynamically loaded Material styles manually.');
  }
  const directives = [...code.matchAll(/@(use|forward|import)\s+(['"])(~?@angular\/material(?:\/[^'"]*)?)\2/g)];
  if (!directives.length) return {...unchanged, ok: true};
  const edits = [];
  const namespaces = new Set();
  for (const [index, directive] of directives.entries()) {
    const [prefix, kind, , url] = directive;
    if (kind === 'import') return block('old-import: migrate deprecated Material imports manually.');
    if (kind === 'forward') return block('forward-hide: review forwarded Material members manually.');
    if (url !== FROM) return block('unsupported-use: review this Material module path manually.');
    const end = directive.index + prefix.length;
    const clause = code.slice(end, directives[index + 1]?.index);
    const match = /^\s*(?:as\s+([A-Za-z_][\w-]*|\*)\s*)?(?:with\s*\([^;]*\)\s*)?;/.exec(clause);
    if (!match) return block('unrecognized-use: review this Material namespace or configuration manually.');
    if (match[1] === '*') return block('wildcard-namespace: ambiguous Material namespace.');
    namespaces.add((match[1] || 'material').replace(/_/g, '-'));
    edits.push({start: end - FROM.length - 1, end, alias: match[1]});
  }

  // An interpolated expression runs even inside a quoted CSS value.
  // Leave its syntax to Sass instead of treating it as a literal example.
  for (const expression of interpolations) {
    for (const match of expression.matchAll(/(?<![\w-])([\w-]+)\s*\./g)) {
      if (namespaces.has(match[1].replace(/_/g, '-'))) {
        return block('quoted-interpolation: review interpolated Material expressions manually.');
      }
    }
  }
  const used = new Set();
  for (const match of code.matchAll(/(?<![\w$.-])([\w-]+)\s*\.\s*(\$?[\w-]+)(?![\w-])/g)) {
    const [expression, namespace, member] = match;
    if (!member.startsWith('$') &&
        !/^\s*\(/.test(code.slice(match.index + expression.length)) &&
        !/@include\s+$/.test(code.slice(0, match.index))) continue;
    if (namespaces.has(namespace.replace(/_/g, '-'))) used.add(member.replace(/_/g, '-'));
  }
  for (const member of used) {
    if (facade.has(member)) continue;
    if (/^\$?private-/.test(member)) {
      return block('private-member: review private Material API ' + member + ' manually.');
    }
    const reason = member.startsWith('m2-') || member.startsWith('$m2-') ? 'mixed-generation' :
      ['theme', 'define-theme', '$azure-palette'].includes(member) ? 'current-m3' : 'unsupported-member';
    return block(reason + ': the legacy facade does not export ' + member + '. Review this stylesheet manually.');
  }
  const bridges = [...used].filter(name => companion.test(name) ||
    name === 'datepicker-date-range-colors' || name === 'all-current-companion-bridges');
  if (bridges.length) {
    const names = bridges.join(', ');
    if (!opts.acknowledgeCompanionBridges) {
      return block('companion-bridge: review ' + names + ' before using --acknowledge-companion-bridges.');
    }
    acknowledgements.push('companion-bridges');
    diagnostics.push('companion-bridge-acknowledged: retaining ' + names + '.');
  }
  const aggregates = [...used].filter(name => /^all-(?:legacy-)?component-/.test(name));
  if (aggregates.length) {
    const names = aggregates.join(', ');
    if (!opts.acknowledgeAggregates) {
      return block('aggregate-bridge: review ' + names + ' before using --acknowledge-aggregates.');
    }
    acknowledgements.push('aggregates');
    diagnostics.push('aggregate-bridge-acknowledged: retaining ' + names + '.');
  }

  let next = content;
  for (const {start, end, alias} of edits.reverse()) {
    next = next.slice(0, start) + TO + next[end - 1] + (alias ? '' : ' as material') + next.slice(end);
  }
  return {ok: true, content: next, diagnostics, changed: true, acknowledgements};
}

/**
 * Apply fixture-case expectations for helper/CI tests.
 * @param {{before: string, expected_after: string|null, outcome: string, id: string, options?: RewriteOptions, expect_ok?: boolean, expect_acknowledgements?: string[]}} testCase
 * @returns {{pass: boolean, detail: string, result: RewriteResult}}
 */
function applyFixtureCase(testCase) {
  const result = rewriteSassModuleSource(testCase.before, testCase.options);
  if (testCase.expected_after == null) {
    const pass = result.changed === false;
    let detail = pass
      ? `unchanged as required (${testCase.outcome})`
      : `expected no edit but content changed`;
    if (pass && testCase.expect_ok === false && result.ok !== false) {
      return {
        pass: false,
        detail: `expected ok:false (blocking/ack-required) but ok=${result.ok}`,
        result,
      };
    }
    if (
      pass &&
      Array.isArray(testCase.expect_acknowledgements) &&
      JSON.stringify(result.acknowledgements || []) !==
        JSON.stringify(testCase.expect_acknowledgements)
    ) {
      return {
        pass: false,
        detail: `acknowledgements mismatch: ${JSON.stringify(result.acknowledgements)}`,
        result,
      };
    }
    if (pass && testCase.expect_diagnostic && !diagnosticMatches(result, testCase.expect_diagnostic)) {
      return {pass: false, detail: `diagnostic mismatch: ${JSON.stringify(result.diagnostics)}`, result};
    }
    return {pass, detail, result};
  }
  const pass =
    result.ok && result.changed && result.content === testCase.expected_after;
  let detail = pass
    ? 'safe edit matched expected_after'
    : `mismatch: ok=${result.ok} changed=${result.changed} diagnostics=${JSON.stringify(result.diagnostics)}`;
  if (
    pass &&
    Array.isArray(testCase.expect_acknowledgements) &&
    JSON.stringify(result.acknowledgements || []) !==
      JSON.stringify(testCase.expect_acknowledgements)
  ) {
    return {
      pass: false,
      detail: `acknowledgements mismatch: ${JSON.stringify(result.acknowledgements)}`,
      result,
    };
  }
  if (pass && testCase.expect_diagnostic && !diagnosticMatches(result, testCase.expect_diagnostic)) {
    return {pass: false, detail: `diagnostic mismatch: ${JSON.stringify(result.diagnostics)}`, result};
  }
  return {pass, detail, result};
}

function diagnosticMatches(result, needle) {
  return (result.diagnostics || []).some(item => item.includes(needle));
}

module.exports = {
  FROM,
  TO,
  normalizeOptions,
  rewriteSassModuleSource,
  applyFixtureCase,
};
