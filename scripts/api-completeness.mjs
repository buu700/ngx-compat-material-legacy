#!/usr/bin/env node
import {prepareHistoricalCdk16Reference} from './api-historical-cdk-reference.mjs';
import {qualifyCombinedArtifactSubject} from './api-combined-d70-image.mjs';
import {combinedFullViewportObservationProblems} from './api-full-combined-viewport-successor.mjs';
import {DIALOG_SERVICE_MODE_SYMBOL,dialogServiceModeProblems} from './api-dialog-service-mode-context.mjs';
import {attributeOwnedModeProfile,attributeOwnedModeReceiptProblems} from './api-attribute-owned-mode-successor.mjs';
import {attributeModePartitionProblems,combinedTablinkParentProblems} from './api-attribute-mode-partition.mjs';
import {tablinkViewportObservationProblems} from './api-tablink-viewport-contract.mjs';
import {autocompleteViewportObservationProblems} from './api-autocomplete-viewport-contract.mjs';
import {spinnerViewportObservationProblems} from './api-spinner-viewport-contract.mjs';
import {combinedSpinnerViewportObservationProblems} from './api-spinner-combined-row.mjs';
/**
 * Packed primary/testing export completeness vs authentic Material 16.2.14
 * legacy public-api barrels, plus structural member-name signature evidence.
 *
 *   node scripts/api-completeness.mjs --tarball <path>
 *   node scripts/api-completeness.mjs --run <run.json>
 *
 * Applies F04 recipe-removal exceptions and the reviewed export-name allowlist.
 * Does not claim G02.
 */
import {menuTriggerObservationProblems} from './api-menu-trigger-token.mjs';
import {existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync, lstatSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {dirname, join, relative, resolve} from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {parseLegacyArgs, resolveLibraryFromRun, sha256File} from './resolve-run-library.mjs';
import {extractLibraryPackage} from './resolve-run-library.mjs';
import {
  deriveSurface,
  caseGroups,
  readDts,
  observeDeclarations,
  loadDifferences,
  summarizeDiscrepancies,
  negativeResults,
  bindingProblems,
  originalFactoryContract,
  tokenIdentityControlPassed,
} from './api-surface.mjs';
import {originalCompilerFactoryContext} from './api-original-factory-contexts.mjs';
import {observeRuntimeDi, expectedFactoryDi, loadRuntimeModule, runtimeTokenIdentity} from './api-di-observe.mjs';
import {attributeConstructorObservationProblems} from './api-attribute-factory.mjs';
import {publicConstructorPartitionProblems} from './api-public-constructor-internals.mjs';
import {INPUT_SYMBOL,inputObservationProblems} from './api-input-context.mjs';
import {tableDefinitionContract,tableDefinitionObservationProblems} from './api-table-definition-context.mjs';
import {TAB_PORTAL_SYMBOL,tabPortalObservationProblems} from './api-tab-portal-context.mjs';
import {tabBodyObservationProblems} from './api-tab-body-context.mjs';
import {tabHeaderProfile,tabHeaderObservationProblems} from './api-tab-header-context.mjs';
import {ownedMotionProfile,ownedSelectMotionProblems} from './api-owned-motion-context.mjs';
import {directOwnedModeProfile,directOwnedModeRowProblems} from './api-direct-owned-mode-context.mjs';
import {MENU_ITEM_SYMBOL, approvedMenuItemContract} from './menu-item-construction-contract.mjs';
import {TABLE_SYMBOL, approvedTableContract, tableConstructionObservationComplete} from './table-construction-contract.mjs';
import {RIPPLE_SYMBOL,approvedRippleContract} from './ripple-construction-contract.mjs';
import {rippleFactoryObservationProblems} from './api-ripple-factory.mjs';
import {publicParentTokenRoleObservationProblems} from './api-public-parent-token-role.mjs';
import {requiredParentContextObservationProblems} from './api-required-parent-context.mjs';
import {callerConfigObservationProblems} from './api-caller-config-context.mjs';
import {ownedDialogFocusObservationProblems} from './api-owned-dialog-focus-context.mjs';
import {MENU_CONTENT_SYMBOL,menuContentObservationProblems} from './api-menu-content-context.mjs';
import {simpleSnackObservationProblems} from './api-simple-snack-context.mjs';
import {dialogOpenerObservationProblems} from './api-dialog-opener-context.mjs';
import {autocompleteObservationProblems} from './api-autocomplete-context.mjs';

// verify-lite imports this module before node_modules exists. Load the parser
// on first use so compareContracts can be unit-tested without typescript.
const require = createRequire(import.meta.url);
let typescriptModule;
function loadTypescript() {
  if (!typescriptModule) typescriptModule = require('typescript');
  return typescriptModule;
}
const ts = new Proxy({}, {
  get(_target, property) {
    const loaded = loadTypescript();
    const value = loaded[property];
    return typeof value === 'function' ? value.bind(loaded) : value;
  },
});

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const exceptionsPath = join(root, 'compatibility/compatibility-exceptions.json');
const allowlistPath = join(root, 'compatibility/rc/api/export-name-allowlist.json');
const reportPath = join(root, 'compatibility/rc/reports/api-completeness.json');
const baselineTag = process.env.REFERENCE_BASELINE_TAG || 'baseline/angular-components-16.2.x';

function resolveReferenceRoot() {
  const envRoot = process.env.REFERENCE_MATERIAL_SRC;
  if (envRoot && existsSync(envRoot)) return resolve(envRoot);
  const sibling = join(root, '../reference/angular-components/src/material');
  if (existsSync(sibling)) return sibling;
  // CI / hosts without the sibling checkout: export legacy barrels from the
  // immutable baseline tag preserved in this repository.
  const cache = join(root, 'artifacts/local/ref-material-16.2.14');
  const marker = join(cache, '.baseline-tag');
  const materialRoot = join(cache, 'src/material');
  if (!(existsSync(marker) && readFileSync(marker, 'utf8').trim() === baselineTag
    && existsSync(join(materialRoot, 'legacy-button/public-api.ts')))) {
    rmSync(cache, {recursive: true, force: true});
    mkdirSync(cache, {recursive: true});
    const archived = spawnSync('git', ['archive', baselineTag, 'src/material'], {
      cwd: root,
      encoding: 'buffer',
      maxBuffer: 64 * 1024 * 1024,
    });
    if (archived.status !== 0) {
      fail(2, `Unable to export ${baselineTag}:src/material (${archived.stderr?.toString() || 'git archive failed'})`);
    }
    const extracted = spawnSync('tar', ['-x', '-C', cache], {input: archived.stdout, cwd: root});
    if (extracted.status !== 0) fail(2, 'Failed to extract baseline material sources');
    writeFileSync(marker, baselineTag + '\n');
  }
  return materialRoot;
}

function fail(code, message) {
  console.error(message);
  process.exit(code);
}

function resolveSpecifier(fromFile, spec) {
  const base = resolve(dirname(fromFile), spec);
  for (const candidate of [`${base}.ts`, join(base, 'index.ts'), base]) {
    if (existsSync(candidate)) return candidate;
  }
  return null;
}

function collectExports(file, seen = new Set()) {
  const real = resolve(file);
  if (seen.has(real) || !existsSync(real)) return new Set();
  seen.add(real);
  const text = readFileSync(real, 'utf8');
  const source = ts.createSourceFile(real, text, ts.ScriptTarget.Latest, true);
  const names = new Set();
  for (const st of source.statements) {
    if (ts.isExportDeclaration(st)) {
      if (st.exportClause && ts.isNamedExports(st.exportClause)) {
        for (const el of st.exportClause.elements) {
          names.add((el.name ?? el.propertyName).text);
        }
        // Named re-exports do not pull sibling exports from the target module.
        continue;
      }
      if (st.moduleSpecifier && !st.exportClause) {
        // export * from './mod'
        const spec = st.moduleSpecifier.text;
        if (!spec.startsWith('.')) continue;
        const next = resolveSpecifier(real, spec);
        if (next) {
          for (const n of collectExports(next, seen)) names.add(n);
        }
      }
      continue;
    }
    const mods = st.modifiers ?? [];
    const isExport = mods.some(m => m.kind === ts.SyntaxKind.ExportKeyword);
    if (!isExport) continue;
    if (st.name && (ts.isClassDeclaration(st) || ts.isFunctionDeclaration(st)
      || ts.isInterfaceDeclaration(st) || ts.isEnumDeclaration(st)
      || ts.isTypeAliasDeclaration(st))) {
      names.add(st.name.text);
    }
    if (ts.isVariableStatement(st)) {
      for (const decl of st.declarationList.declarations) {
        if (ts.isIdentifier(decl.name)) names.add(decl.name.text);
      }
    }
  }
  return names;
}

function packExportNames(dtsText) {
  const names = new Set();
  for (const m of dtsText.matchAll(/\bexport\s+(?:declare\s+)?(?:abstract\s+)?(?:class|interface|type|const|function|enum)\s+(\w+)/g)) {
    names.add(m[1]);
  }
  for (const block of dtsText.matchAll(/\bexport\s+(?:type\s+)?\{([^}]+)\}/gs)) {
    for (const token of block[1].split(',')) {
      const t = token.replace(/^\s*type\s+/, '').trim();
      if (!t) continue;
      names.add(t.split(/\s+as\s+/).pop().trim());
    }
  }
  return names;
}

/** Public member names from a class/interface declaration via the TS parser. */
function memberNamesFromDeclare(block) {
  const wrapped = block.startsWith('declare ') ? block : `declare ${block}`;
  const source = ts.createSourceFile('pack-shape.d.ts', wrapped, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const members = new Set();
  for (const st of source.statements) {
    if (!ts.isClassDeclaration(st) && !ts.isInterfaceDeclaration(st)) continue;
    for (const member of st.members || []) {
      if (!member.name) continue;
      let name = null;
      if (ts.isIdentifier(member.name)) name = member.name.text;
      else if (ts.isStringLiteral(member.name)) name = member.name.text;
      if (!name || name.startsWith('ɵ') || name === 'constructor') continue;
      const mods = member.modifiers ?? [];
      if (mods.some(m => m.kind === ts.SyntaxKind.PrivateKeyword)) continue;
      members.add(name);
    }
  }
  return [...members].sort();
}

function extractDeclareBlock(dtsText, name) {
  const patterns = [
    new RegExp(`declare\\s+abstract\\s+class\\s+${name}\\b[\\s\\S]*?\\n\\}`, 'm'),
    new RegExp(`declare\\s+class\\s+${name}\\b[\\s\\S]*?\\n\\}`, 'm'),
    new RegExp(`declare\\s+interface\\s+${name}\\b[\\s\\S]*?\\n\\}`, 'm'),
    new RegExp(`declare\\s+function\\s+${name}\\b[\\s\\S]*?;`, 'm'),
    new RegExp(`declare\\s+const\\s+${name}\\b[\\s\\S]*?;`, 'm'),
    new RegExp(`(?:export\\s+)?type\\s+${name}\\b[\\s\\S]*?;`, 'm'),
  ];
  for (const re of patterns) {
    const m = dtsText.match(re);
    if (m) return m[0];
  }
  return null;
}

function sourceSymbolShape(file, symbolName, seen = new Set()) {
  const real = resolve(file);
  if (seen.has(real) || !existsSync(real)) return null;
  seen.add(real);
  const text = readFileSync(real, 'utf8');
  const source = ts.createSourceFile(real, text, ts.ScriptTarget.Latest, true);

  function shapeFromNode(node) {
    if (ts.isFunctionDeclaration(node) || ts.isVariableStatement(node)) {
      return {kind: 'function-or-const', members: [symbolName]};
    }
    if (ts.isTypeAliasDeclaration(node) || ts.isEnumDeclaration(node)) {
      return {kind: 'type-or-enum', members: [symbolName]};
    }
    if (ts.isClassDeclaration(node) || ts.isInterfaceDeclaration(node)) {
      const members = [];
      for (const member of node.members || []) {
        if (!member.name || !ts.isIdentifier(member.name)) continue;
        const n = member.name.text;
        if (n.startsWith('ɵ')) continue;
        const mods = member.modifiers ?? [];
        if (mods.some(m => m.kind === ts.SyntaxKind.PrivateKeyword)) continue;
        members.push(n);
      }
      return {
        kind: ts.isClassDeclaration(node) ? 'class' : 'interface',
        members: [...new Set(members)].sort(),
      };
    }
    return null;
  }

  for (const st of source.statements) {
    if (st.name && st.name.text === symbolName) {
      const shape = shapeFromNode(st);
      if (shape) return shape;
    }
    if (ts.isVariableStatement(st)) {
      for (const decl of st.declarationList.declarations) {
        if (ts.isIdentifier(decl.name) && decl.name.text === symbolName) {
          return {kind: 'function-or-const', members: [symbolName]};
        }
      }
    }
    if (ts.isExportDeclaration(st) && st.moduleSpecifier && st.exportClause
      && ts.isNamedExports(st.exportClause)) {
      for (const el of st.exportClause.elements) {
        const exported = (el.name ?? el.propertyName).text;
        if (exported !== symbolName) continue;
        const spec = st.moduleSpecifier.text;
        if (!spec.startsWith('.')) {
          return {kind: 'peer-reexport', members: [symbolName]};
        }
        const localName = (el.propertyName ?? el.name).text;
        const next = resolveSpecifier(real, spec);
        if (!next) return {kind: 'unresolved', members: [symbolName]};
        // Search the target file for localName.
        const nested = sourceSymbolShape(next, localName, seen);
        return nested;
      }
    }
    if (ts.isExportDeclaration(st) && st.moduleSpecifier && !st.exportClause) {
      const spec = st.moduleSpecifier.text;
      if (!spec.startsWith('.')) continue;
      const next = resolveSpecifier(real, spec);
      if (!next) continue;
      const nested = sourceSymbolShape(next, symbolName, seen);
      if (nested) return nested;
    }
  }
  return null;
}

export function normalizeType(type) {
  return String(type || '')
    .replace(/import\([^)]*\)\./g, '')
    .replace(/\s+/g, '');
}

function decoratorsOf(node) {
  if (typeof ts.getDecorators === 'function') return ts.getDecorators(node) || [];
  return node.decorators || [];
}

function paramFact(param, sourceFile) {
  let inject = '';
  for (const decorator of decoratorsOf(param)) {
    const expr = decorator.expression;
    if (!ts.isCallExpression(expr)) continue;
    const called = expr.expression.getText(sourceFile);
    if (called === 'Inject' || called.endsWith('.Inject')) {
      inject = expr.arguments[0] ? normalizeType(expr.arguments[0].getText(sourceFile)) : '';
    }
  }
  return {
    type: normalizeType(param.type ? param.type.getText(sourceFile) : ''),
    inject,
    optional: Boolean(param.questionToken),
  };
}

export function contractFromText(text, fileName, name) {
  const sourceFile = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  let node = null;
  for (const statement of sourceFile.statements) {
    if ((ts.isClassDeclaration(statement) || ts.isInterfaceDeclaration(statement))
      && statement.name && statement.name.text === name) {
      node = statement;
      break;
    }
  }
  if (!node) return null;
  const ctor = (node.members || []).find(member => ts.isConstructorDeclaration(member));
  const methods = [];
  for (const member of node.members || []) {
    if (!ts.isMethodDeclaration(member) && !ts.isMethodSignature(member)) continue;
    if (!member.name || !ts.isIdentifier(member.name)) continue;
    const methodName = member.name.text;
    if (methodName.startsWith('_') || methodName.startsWith('ɵ')) continue;
    const mods = member.modifiers ?? [];
    if (mods.some(mod => mod.kind === ts.SyntaxKind.PrivateKeyword || mod.kind === ts.SyntaxKind.ProtectedKeyword)) continue;
    methods.push({
      name: methodName,
      params: (member.parameters || []).map(param => normalizeType(param.type ? param.type.getText(sourceFile) : '')),
    });
  }
  methods.sort((a, b) => a.name.localeCompare(b.name) || a.params.join().localeCompare(b.params.join()));
  return {
    kind: ts.isInterfaceDeclaration(node) ? 'interface' : 'class',
    constructor: ctor ? ctor.parameters.map(param => paramFact(param, sourceFile)) : null,
    methods,
  };
}

export function compareContracts(refContract, packContract) {
  if (!refContract || !packContract) {
    return {di_status: 'skipped', method_status: 'skipped', missing_methods: [], extra_methods: []};
  }
  const refCtor = refContract.constructor;
  const packCtor = packContract.constructor;
  let diStatus = 'absent';
  if (refCtor && packCtor) {
    const same = refCtor.length === packCtor.length
      && refCtor.every((param, index) => param.type === packCtor[index].type);
    diStatus = same ? 'match' : 'mismatch';
  } else if (refCtor || packCtor) {
    diStatus = 'one-sided';
  }
  const refMethods = refContract.methods.map(method => `${method.name}(${method.params.join(',')})`);
  const packMethods = packContract.methods.map(method => `${method.name}(${method.params.join(',')})`);
  const missing = refMethods.filter(method => !packMethods.includes(method));
  const extra = packMethods.filter(method => !refMethods.includes(method));
  return {
    di_status: diStatus,
    ref_constructor: refCtor,
    pack_constructor: packCtor,
    method_status: missing.length || extra.length ? 'mismatch' : 'match',
    missing_methods: missing,
    extra_methods: extra,
  };
}

function loadRefContract(file, symbolName, seen = new Set()) {
  const real = resolve(file);
  if (seen.has(real) || !existsSync(real)) return null;
  seen.add(real);
  const text = readFileSync(real, 'utf8');
  const direct = contractFromText(text, real, symbolName);
  if (direct) return direct;
  const source = ts.createSourceFile(real, text, ts.ScriptTarget.Latest, true);
  for (const statement of source.statements) {
    if (!ts.isExportDeclaration(statement) || !statement.moduleSpecifier) continue;
    const spec = statement.moduleSpecifier.text;
    if (!spec.startsWith('.')) continue;
    const next = resolveSpecifier(real, spec);
    if (!next) continue;
    if (statement.exportClause && ts.isNamedExports(statement.exportClause)) {
      for (const element of statement.exportClause.elements) {
        const exported = (element.name ?? element.propertyName).text;
        if (exported !== symbolName) continue;
        const localName = (element.propertyName ?? element.name).text;
        return loadRefContract(next, localName, seen);
      }
    } else if (!statement.exportClause) {
      const nested = loadRefContract(next, symbolName, seen);
      if (nested) return nested;
    }
  }
  return null;
}

function packSymbolShape(dtsText, name) {
  const block = extractDeclareBlock(dtsText, name);
  if (!block) {
    // May only appear in export { Name } as a re-export without local declare.
    if (new RegExp(`\\b${name}\\b`).test(dtsText)) {
      return {kind: 'reexport-or-alias', members: [name]};
    }
    return null;
  }
  if (block.startsWith('declare function') || block.startsWith('declare const')
    || block.startsWith('type ') || block.startsWith('export type')) {
    return {kind: 'function-const-or-type', members: [name]};
  }
  return {
    kind: block.includes('interface') ? 'interface' : 'class',
    members: memberNamesFromDeclare(block),
  };
}


export async function observePackedTokenIdentityControl(packageRoot) {
  const {InjectionToken} = await import('@angular/core');
  const family = 'legacy-progress-bar';
  const loaded = await loadRuntimeModule(packageRoot, family, 'primary');
  const packed = loaded?.MAT_LEGACY_PROGRESS_BAR_DEFAULT_OPTIONS;
  if (!(packed instanceof InjectionToken)) {
    return {packed_match: false, same_label_match: null};
  }
  const label = String(packed);
  const sameLabel = new InjectionToken(label.slice('InjectionToken '.length));
  const param = {ident: 'MAT_PROGRESS_BAR_DEFAULT_OPTIONS'};
  return {
    packed_match: await runtimeTokenIdentity(family, param, loaded, {}, packed),
    same_label_match: String(sameLabel) === label
      ? await runtimeTokenIdentity(family, param, loaded, {}, sameLabel)
      : null,
  };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const {runPath, tarball: tarballArg, unknown} = parseLegacyArgs(process.argv.slice(2));
  if (unknown.length) fail(2, `Unknown argument: ${unknown[0]}`);
  const refRoot = resolveReferenceRoot();
  const surface = deriveSurface(refRoot);
  const groups = caseGroups(surface);
  const derivedCount = groups['export-contract'].length + groups['typescript-signatures'].length + groups['runtime-di-identity'].length;
  console.log(`api-completeness: derived ${derivedCount} cases from the historical public API before reading the packed artifact`);

  let tarball;
  let library = null;
  if (runPath) {
    const resolved = resolveLibraryFromRun(runPath);
    tarball = resolved.tarball;
    library = {sha256: resolved.digest, bytes: resolved.bytes, runId: resolved.runId};
  } else if (tarballArg) {
    tarball = tarballArg;
    if (!existsSync(tarball)) fail(2, `Missing tarball: ${tarball}`);
    const bytes = lstatSync(tarball).size;
    library = {sha256: sha256File(tarball), bytes, runId: null};
  } else {
    fail(2, '--tarball or --run is required');
  }
  const extracted = extractLibraryPackage(tarball, {parentDir: join(root, 'artifacts/local/api-di-consumer')});
  const differences = loadDifferences();
  const allowlist = JSON.parse(readFileSync(allowlistPath, 'utf8'));
  const declared = observeDeclarations(surface, readDts(extracted.packageRoot), differences, allowlist,
    {tarball, packageRoot: extracted.packageRoot, referenceRoot: refRoot});
  const historical = qualifyCombinedArtifactSubject(readFileSync(tarball), extracted.packageRoot) ? await prepareHistoricalCdk16Reference() : null;
  const artifactContext = {tarball, packageRoot: extracted.packageRoot, referenceRoot: refRoot, ...historical};
  let diRows, diSettled, tokenIdentityControl;
  try {
    diRows = await observeRuntimeDi(extracted.packageRoot, surface.symbols, [], undefined, artifactContext);
    const diRecords = JSON.parse(readFileSync(join(root, 'compatibility/rc/api/di-differences.json'), 'utf8')).differences || [];
    diSettled = diRows.map(row => settleDi(row, diRecords, artifactContext));
    tokenIdentityControl = await observePackedTokenIdentityControl(extracted.packageRoot);
  } finally {
    historical?.cleanup();
  }
  const summary = summarizeDiscrepancies(declared.observations);
  const exportFails = [
    ...declared.entryResults.filter(item => item.result !== 'pass'),
    ...declared.observations.filter(item => item.export_result !== 'pass'),
  ];
  const signatureFails = declared.observations.filter(item => item.signature_result !== 'pass');
  const diFails = diSettled.filter(item => item.result !== 'pass');
  const sealed = exportFails.length === 0 && signatureFails.length === 0 && diFails.length === 0
    && summary.open.length === 0 && tokenIdentityControlPassed(tokenIdentityControl);
  const detail = {
    schema_version: 1,
    check_id: 'api-completeness',
    role: 'diagnostic api-completeness detail; acceptance is the coordinator report',
    result: sealed ? 'pass' : 'fail',
    g02_claim: 'not-passed',
    derived_cases: derivedCount,
    open_discrepancies: summary.open.length,
    recorded_differences: summary.recorded.length + diSettled.filter(item => item.status === 'intentional-legacy-difference').length,
    export_failures: exportFails.slice(0, 20),
    signature_failures: signatureFails.slice(0, 20).map(item => item.symbol.symbol_id),
    di_failure_count: diFails.length,
    token_identity_control: tokenIdentityControl,
    di_failure_symbols: diFails.map(item => item.symbol.symbol_id),
    di_failures: diFails.slice(0, 20).map(item => ({
      symbol_id: item.symbol.symbol_id,
      problems: item.problems,
      observation_context: item.approved_construction?.context || item.factory_context || 'factory context unavailable',
      ...(item.approved_construction ? {approved_construction:item.approved_construction} : {}),
      factory_outcome: item.factory_outcome ?? null,
      factory_error: item.factory_error ?? null,
      caller_modules: item.factory_context_modules || [],
      node_kind: item.factory_node_kind || null,
      runtime_requests: item.runtime_requests || [],
      required_parent_context: item.factory_required_parent_context || null,
      caller_config_context: item.factory_caller_config_context || null,
      constructor_attributes: item.constructor_attributes || [],
      observed: item.observed,
      original_factory_kind: item.original_factory_kind ?? null,
      effective_original_factory_kind: item.effective_original_factory_kind ?? null,
      original_inherited_factory: item.original_inherited_factory ?? null,
    })),
  };
  mkdirSync(dirname(reportPath), {recursive: true});
  writeFileSync(reportPath, `${JSON.stringify(detail, null, 2)}\n`);
  console.log(JSON.stringify({
    ok: sealed,
    open_discrepancies: summary.open.length,
    export_failures: exportFails.length,
    signature_failures: signatureFails.length,
    di_failures: diFails.length,
    token_identity_control: tokenIdentityControl,
    di_mismatches: detail.di_failures,
    signature_failure_symbols: detail.signature_failures,
    open_discrepancy_details: summary.open.slice(0,20),
  }, null, 2));
  const request = coordinatorRequest();
  if (request && request.error) fail(2, `api-completeness: refusing acceptance report: ${request.error}`);
  if (request) {
    const accepted = writeAcceptance(request, groups, declared, diSettled, summary, library, sealed, tokenIdentityControl);
    if (!accepted) fail(1, 'api-completeness observations were not accepted');
  } else if (!sealed) {
    fail(1, 'api-completeness not sealed');
  }
}

export function settleDi(row, records, artifactContext = null, dialogFocusProblems = ownedDialogFocusObservationProblems) {
  row={...row,problems:[...row.problems,...directOwnedModeRowProblems(row,artifactContext),...publicParentTokenRoleObservationProblems(row,artifactContext),...requiredParentContextObservationProblems(row),...callerConfigObservationProblems(row),...dialogFocusProblems(row,artifactContext),...menuContentObservationProblems(row),...simpleSnackObservationProblems(row),...dialogOpenerObservationProblems(row),...autocompleteObservationProblems(row),...tabBodyObservationProblems(row),...tabHeaderObservationProblems(row,artifactContext),...tabPortalObservationProblems(row,artifactContext),...tableDefinitionObservationProblems(row),...inputObservationProblems(row,artifactContext),...menuTriggerObservationProblems(row),...(row.factory_combined_spinner_viewport_context?combinedSpinnerViewportObservationProblems(row,artifactContext):spinnerViewportObservationProblems(row,artifactContext)),...(row.runtime_requests?.[9]?.intentional_token_difference?.proof?.kind==='combined-full-viewport-v1'?combinedFullViewportObservationProblems(row,artifactContext):autocompleteViewportObservationProblems(row,artifactContext)),...(row.factory_parent_construction?.combined_viewport?combinedTablinkParentProblems(row,artifactContext||{}):tablinkViewportObservationProblems(row,artifactContext))]};
  if(row.symbol.symbol_id===DIALOG_SERVICE_MODE_SYMBOL)row={...row,problems:[...row.problems,...dialogServiceModeProblems(row,artifactContext)]};
  const attributeMode=row.factory_attribute_owned_mode_context;
  if(!attributeMode && attributeOwnedModeProfile(row.symbol) && row.runtime_requests?.some(r=>r.intentional_token_difference?.actual==='@ngx-compat/material-legacy/legacy-core#LEGACY_ANIMATION_MODE'))row={...row,problems:[...row.problems,'attribute owned-mode receipt missing']};
  if(attributeMode){
    const profile=attributeOwnedModeProfile(row.symbol),requests=row.runtime_requests,params=row.symbol.shape.originalFactoryContext.factory_parameters.filter(p=>!p.attribute),difference={historical:'@angular/core#ANIMATION_MODULE_TYPE',actual:'@ngx-compat/material-legacy/legacy-core#LEGACY_ANIMATION_MODE',historical_provider_selects_actual:false,classification:'distinct owned legacy motion configuration'};
    const valid=profile&&!attributeOwnedModeReceiptProblems(attributeMode,row.symbol,artifactContext||{}).length&&row.factory_outcome==='returned'&&row.factory_returned_owned_instance===true&&row.factory_node_kind==='element'&&Array.isArray(requests)&&requests.length===params.length&&params.every((p,i)=>{const r=requests[i],mode=i===attributeMode.di_index;return r&&r.expected_ident===p.ident&&r.expected_spec===p.spec&&r.unresolved===false&&r.identity_matched===!mode&&(!mode||r.observed_label==='LEGACY_ANIMATION_MODE'&&JSON.stringify(r.intentional_token_difference)===JSON.stringify(difference))&&['optional','self','skipSelf','host'].every(f=>r[f]===Boolean(p[f])&&r['expected_'+f]===Boolean(p[f]));});
    row={...row,problems:[...row.problems,...attributeModePartitionProblems(row),...(!valid?['attribute owned-mode row identity/execution evidence incomplete']:[])]};
  }
  if(row.symbol.symbol_id===RIPPLE_SYMBOL){
    const contract=approvedRippleContract(row.symbol),problems=[...row.problems,...rippleFactoryObservationProblems(row,contract)];
    return {...row,problems,result:problems.length?'fail':'pass',status:problems.length?'mismatch':'intentional-legacy-difference',
      historical:expectedFactoryDi(row.symbol.shape,row.runtime_context||{}).map(p=>p.ident+(p.optional?'?':'')).join('|'),
      owned:row.observed.join('|'),rationale:'Exact maintainer-delegated construction change with actual owned factory/public-parent controls. Original five dependencies stay authenticated. Native/packed/minimum and full Sass/API qualification remain separate.'};
  }
  if(ownedMotionProfile(row.symbol.symbol_id))
    row={...row,problems:[...row.problems,...ownedSelectMotionProblems(row.factory_owned_motion_context,row.symbol.symbol_id)]};
  if(['legacy-tabs/primary/MatLegacyTabLink','legacy-tabs/primary/_MatLegacyTabLinkBase'].includes(row.symbol.symbol_id)){
    const parent=row.factory_parent_construction;
    const original=originalFactoryContract('/original/src/material/legacy-tabs/tab-nav-bar/tab-nav-bar.ts','MatLegacyTabNav');
    const problems=!parent||parent.symbol_id!=='legacy-tabs/primary/MatLegacyTabNav'
      ||parent.returned_owned_instance!==true||parent.parent_node!=='actual parent Angular element'
      ?['tab-nav parent construction evidence incomplete']
      :attributeConstructorObservationProblems({symbol:{shape:{originalFactoryContext:originalCompilerFactoryContext(original)}},
        factory_constructor_evidence:parent.constructor_evidence,factory_compiler_observation:parent.compiler_observation,
        factory_peer_constructor_partition:parent.public_constructor_partition},{force:true});
    row={...row,problems:[...row.problems,...problems]};
  }
  if (!approvedMenuItemContract(row.symbol) && row.symbol.symbol_id!==TABLE_SYMBOL)
    row={...row,problems:[...row.problems,...attributeConstructorObservationProblems(row,{artifactContext})]};
  if(!approvedMenuItemContract(row.symbol)&&row.symbol.symbol_id!==TABLE_SYMBOL
    &&row.factory_context?.startsWith('actual Angular')&&row.factory_outcome==='returned')
    row={...row,problems:[...row.problems,...publicConstructorPartitionProblems(row.factory_peer_constructor_partition)]};
  const historical = row.symbol.shape.token
    ? `token ${row.symbol.shape.tokenDescription || ''}`
    : (row.symbol.shape.originalFactoryContext?.effective_factory_kind || row.symbol.shape.originalFactory?.deps_kind) === 'invalid' ? 'original-non-injectable-factory'
    : (row.symbol.shape.originalFactoryContext || row.symbol.shape.originalFactory?.inherited_factory
        ? expectedFactoryDi(row.symbol.shape,row.runtime_context || {})
        : (row.symbol.shape.diParams || []).filter(param=>!param.attribute))
        .map(param => `${param.ident}${param.optional ? '?' : ''}`).join('|');
  const owned = row.observed.join('|');
  if(['legacy-tabs/primary/MatLegacyTabLink','legacy-tabs/primary/_MatLegacyTabLinkBase'].includes(row.symbol.symbol_id)&&!row.problems.length)return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:'The actual parent node receives a distinct owned docs-private viewport token, not the historical or minimum peer token; artifact, parent binding, source and provider evidence apply only to the two recorded link contexts.'};
  if(row.symbol.symbol_id==='legacy-autocomplete/primary/MatLegacyAutocompleteTrigger'&&!row.problems.length)return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:'The actual node uses an independently owned docs-private viewport token, distinct from the historical and minimum-peer tokens; exact source, artifact, type and provider evidence are bounded to the recorded images.'};
  if(row.symbol.symbol_id==='legacy-select/primary/MatLegacySelect'&&!row.problems.length)return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:'The original fourteen constructor inputs remain correlated. The current trailing public node Injector is separately proved, and the owned viewport is intentionally distinct from the historical/minimum peer token, with exact artifact, constructor typing, source and actual node/provider evidence.'};
  if(row.symbol.symbol_id==='legacy-form-field/primary/MatLegacyFormField'&&!row.problems.length)return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:'The original seven constructor positions and flags remain correlated; the animation mode token is a separately proved distinct owned replacement. The separately reported trailing public node Injector is an additional current dependency with actual stored input, node, application and child/parent scope proof.'};
  if(row.symbol.symbol_id==='legacy-progress-spinner/primary/MatLegacyProgressSpinner'&&!row.problems.length)return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:'The owned docs-private viewport is a distinct injection token; exact artifact, source, actual node, historical provider negative, and manual type evidence are bounded to the recorded minimum peer.'};
  if (row.symbol.symbol_id===TABLE_SYMBOL) {
    const contract=approvedTableContract(row.symbol);
    if (!tableConstructionObservationComplete(row.approved_construction,contract,row))
      return {...row,result:'fail',status:'mismatch',historical,owned,
        problems:[...row.problems,'delegated table construction observation incomplete']};
    if (!row.problems.length) return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,
      rationale:'Maintainer delegated conservative TypeScript decisions subject to unchanged required consumer styles and a Cyph sanity check. Only the original table manual dependency path is retired. The actual zero-argument factory, genuine public parent, all node/root token identities/options, roles, borrowed lifetime and subclass behavior execute; original eleven dependencies and role remain authenticated evidence.'};
  }
  if (row.symbol.symbol_id === MENU_ITEM_SYMBOL) {
    const contract = approvedMenuItemContract(row.symbol);
    const observation = row.approved_construction;
    const complete = observation?.profile_id === contract.profile_id
      && observation.contract_sha256 === contract.contract_sha256
      && row.factory_outcome === 'returned'
      && row.observed.length === contract.runtime_requests.length
      && row.factory_returned_owned_instance === true
      && Array.isArray(row.runtime_requests) && row.runtime_requests.length === contract.runtime_requests.length
      && row.runtime_requests.every((request, index) => request.identity_matched === true
        && request.unresolved === false && request.expected_ident === contract.runtime_requests[index].ident
        && ['optional', 'self', 'skipSelf', 'host'].every(flag =>
          request[flag] === Boolean(contract.runtime_requests[index][flag])))
      && Array.isArray(observation.behavior_problems) && observation.behavior_problems.length === 0
      && observation.root_requests?.length === 0
      && observation.counts?.borrowedDestroyed === 0
      && observation.counts.requiredProviderControls === 4
      && observation.counts.optionalPanelControls === 1
      && observation.counts.manualOverloads === 2 && observation.counts.subclassControls === 1;
    if (!complete) return {...row, result: 'fail', status: 'mismatch', historical, owned,
      problems: [...row.problems, 'authorized menu construction observation incomplete']};
    if (!row.problems.length) return {...row, result: 'pass', status: 'intentional-legacy-difference', historical, owned,
      rationale: 'Owner explicitly approved the historical item implementation and current-parent subtype change. Original one/five-argument manual construction and inherited five-service factory execute without an application; exact public/owned token objects, flags, missing required providers, optional panel, behavior, subclassing and borrowed lifetime remain enforced. Native/AOT/packed and unchanged Material16 markup/styles are separate gates.'};
  }
  if (!row.problems.length) {
    if(row.symbol.symbol_id===DIALOG_SERVICE_MODE_SYMBOL)return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:'The eighth optional constructor token is the distinct owned mode token; actual factory input and stored raw mode, per-open injector selection and manual construction are qualified separately.'};
    if(directOwnedModeProfile(row.symbol.symbol_id)&&row.factory_direct_owned_mode_context)return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:'The historical animation token is replaced by a distinct owned legacy configuration token. Exact constructor positions, node inputs, helper source and the retained ambient requests are checked; the historical provider does not select the owned token.'};
    if(row.symbol.symbol_id==='legacy-menu/primary/MatLegacyMenuTrigger')return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:'The authenticated historical optional self MatMenuItem token is replaced by the approved owned item base token. Runtime token objects and flags remain separately recorded; exact packed source binds both item providers. Nested menu node behavior is qualified independently.'};
    if(tabHeaderProfile(row.symbol))return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:row.factory_tab_header_context?.owned_motion?.protocol==='header-owned-mode-v1'?'The seven historical constructor positions are retained for comparison. The docs-private viewport and animation-mode DI tokens are distinct owned replacements; the original providers do not select them. Actual node, ambient motion and render injector controls run under a synthetic server renderer; native rendering and packed lifecycle remain separate.':'The original seven constructor inputs remain; the upstream docs-private viewport token is replaced with the owned docs-private helper, so historical ViewportRuler providers do not select it. One source-scoped Injector request supports owned render scheduling. Node scope and token controls execute under a synthetic server renderer; native rendering and packed lifecycle remain separate.'};
    if(row.symbol.symbol_id===MENU_CONTENT_SYMBOL)return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:'Maintainer delegated conservative TypeScript changes with unchanged required consumer styles and Cyph sanity. Only the authenticated unused resolver slot is removed; all other token objects/options remain checked. Actual public template/outlet identities, contexts, reattachment, movement, detach, owned teardown and borrowed caller view/lifetime execute. Original seven dependencies remain visible.'};
    if(row.symbol.symbol_id===INPUT_SYMBOL)return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:row.factory_input_context?.owned_element_ref ? 'The current public parent requests are replayed by object, flags and source identity. The original owned legacy token remains distinct; the separately reported owned ElementRef is an additional required public-core request for the reviewed native-disabled repair, bound to the actual native node and exact artifact. Historical manual construction is retired; native browser/AOT and broader API/peer qualification remain separate.' : 'The historical inherited ten-argument dependency path is retired in favor of the genuine current public MatInput parent. Every parent request is independently replayed by object/flag/source identity, the original owned legacy token stays distinct and checked, and native-node behavior/teardown execute. No stylesheet changes; complete signatures/native/packed/floors remain separate.'};
    if(tableDefinitionContract(row.symbol))return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:'Only the authenticated optional private table token is replaced with the exact public CdkTable object. Original constructor arguments, manual/subclass construction, genuine parent scope, definition behavior and borrowed lifetime are proved; styles/signatures are unchanged and native/packed/minimum checks remain separate.'};
    if(row.symbol.symbol_id===TAB_PORTAL_SYMBOL)return {...row,result:'pass',status:'intentional-legacy-difference',historical,owned,rationale:'Only the authenticated removed resolver slot is retired. Genuine original parent/input scope and public CdkPortalOutlet identity/source/request controls execute with actual Angular template views, attach/detach/preserve/teardown. Original four dependencies remain authenticated; native/packed/minimum qualification is separate.'};
    return {...row, result: 'pass', status: 'match', historical, owned};
  }
  const record = records.find(item => item.symbol_id === row.symbol.symbol_id
    && item.historical === historical
    && item.owned === owned
    && item.classification === 'intentional-legacy-difference'
    && item.rationale);
  // A tuple of token names and a rationale cannot discharge an actual identity,
  // flag, count or factory-execution problem. Preserve proposed differences for
  // review, while genuine observations remain failed until independently proved.
  return {...row, result: 'fail', status: 'mismatch', historical, owned,
    ...(record ? {proposed_difference: record.rationale} : {})};
}

function gitValue(args) {
  const result = spawnSync(gitBin(), args, {cwd: root, encoding: 'utf8'});
  return result.status === 0 ? result.stdout.trim() : '';
}

function gitBin() {
  return 'git';
}

function coordinatorRequest() {
  const names = ['RC_CHECK_ID', 'RC_RUN_ID', 'RC_INVOCATION_ID', 'RC_EVIDENCE_BINDING', 'RC_ASSERTION_OUTPUT_DIR'];
  const present = names.filter(name => process.env[name]);
  if (present.length === 0) return null;
  if (present.length !== names.length) return {error: `incomplete coordinator environment: ${present.join(', ')}`};
  if (process.env.RC_CHECK_ID !== 'api-completeness') return {error: 'RC_CHECK_ID is not api-completeness'};
  const invocation = process.env.RC_INVOCATION_ID;
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,191}$/.test(invocation)) return {error: 'invalid invocation identity'};
  let binding;
  try {
    binding = JSON.parse(process.env.RC_EVIDENCE_BINDING);
  } catch {
    return {error: 'RC_EVIDENCE_BINDING is not JSON'};
  }
  if (!binding || typeof binding !== 'object' || Array.isArray(binding)) return {error: 'binding is not an object'};
  if (binding.run_id !== process.env.RC_RUN_ID) return {error: 'binding run_id does not match RC_RUN_ID'};
  const outputDir = process.env.RC_ASSERTION_OUTPUT_DIR;
  if (!outputDir || !existsSync(outputDir)) return {error: 'assertion output directory is missing'};
  const stat = lstatSync(outputDir);
  if (!stat.isDirectory() || stat.isSymbolicLink()) return {error: 'assertion output directory is not a real directory'};
  if (!outputDir.endsWith(join('evidence', 'api-completeness', invocation))) return {error: 'assertion directory is not check-owned'};
  return {
    binding,
    invocation,
    runId: process.env.RC_RUN_ID,
    outputDir,
    runDir: resolve(outputDir, '..', '..', '..'),
    line: binding.source_line,
  };
}

function writeAcceptance(request, groups, declared, diSettled, summary, library, sealed, tokenIdentityControl) {
  const commit = gitValue(['rev-parse', 'HEAD']);
  const tree = gitValue(['rev-parse', 'HEAD^{tree}']);
  const context = {
    source_clean: request.binding.source_clean === true,
    source_commit: request.binding.source_commit,
    source_tree: request.binding.source_tree,
    observed_commit: commit,
    observed_tree: tree,
    library_sha256: library.sha256,
    library_bytes: library.bytes,
    artifact_sha256: library.sha256,
    artifact_bytes: library.bytes,
    line: request.line,
  };
  const identity = bindingProblems(context);
  const sampleSignature = declared.observations.find(item => item.signature && item.signature.reported_signatures) || declared.observations[0];
  const negatives = negativeResults({
    symbol: sampleSignature.symbol,
    signature: sampleSignature.signature,
    context,
    tokenIdentity: tokenIdentityControl,
  });
  const cases = [];
  for (const entry of declared.entryResults) cases.push({case_id: entry.case_id, result: entry.result, detail: entry.problems || []});
  for (const item of declared.observations) {
    cases.push({case_id: item.symbol.export_id, result: item.export_result, detail: item.export_problems});
    cases.push({
      case_id: item.symbol.signature_id,
      result: item.signature_result,
      detail: item.signature.rows || [],
      comparison: item.signature.comparison,
    });
    if (item.symbol.di_id) {
      const di = diSettled.find(row => row.symbol.symbol_id === item.symbol.symbol_id);
      cases.push({case_id: item.symbol.di_id, result: di ? di.result : 'fail', detail: di ? di.problems : ['missing di observation'], status: di && di.status,
        execution:di?{context:di.factory_context||null,outcome:di.factory_outcome||null,error:di.factory_error||null,
          returned_owned_instance:di.factory_returned_owned_instance??null,node_kind:di.factory_node_kind||null,
          caller_modules:di.factory_context_modules||[],requests:di.runtime_requests||[],
          constructor_evidence:di.factory_constructor_evidence||[],compiler_observation:di.factory_compiler_observation||null,
          peer_constructor_partition:di.factory_peer_constructor_partition||null,
          parent_construction:di.factory_parent_construction||null,
          required_parent_context:di.factory_required_parent_context||null,
          caller_config_context:di.factory_caller_config_context||null,
          owned_dialog_focus_context:di.factory_owned_dialog_focus_context||null,
          menu_content_context:di.factory_menu_content_context||null,
          simple_snack_context:di.factory_simple_snack_context||null,
          dialog_opener_context:di.factory_dialog_opener_context||null,
          autocomplete_context:di.factory_autocomplete_context||null,
          owned_motion_context:di.factory_owned_motion_context||null,
          tab_body_context:di.factory_tab_body_context||null,
          tab_portal_context:di.factory_tab_portal_context||null,
          table_definition_context:di.factory_table_definition_context||null,
          input_context:di.factory_input_context||null,
          historical:di.historical,owned:di.owned,constructor_attributes:di.constructor_attributes||[],
          ...(di.approved_construction?{approved_construction:di.approved_construction}:{})}:null});
    }
  }
  cases.push(...negatives.map(({problems, ...item}) => ({...item, detail: problems})));
  const expected = [
    ...groups['export-contract'],
    ...groups['typescript-signatures'],
    ...groups['runtime-di-identity'],
  ];
  const byId = new Map(cases.map(item => [item.case_id, item]));
  const coverageMismatch = expected.length !== byId.size || expected.some(id => !byId.has(id));
  const matrix = JSON.parse(readFileSync(join(root, 'compatibility/rc/matrices/full-verify.json'), 'utf8'));
  const row = matrix.checks.find(item => item.check_id === 'api-completeness');
  const matrixMismatch = JSON.stringify(row.acceptance.cases_by_line.main) !== JSON.stringify(groups)
    || row.acceptance.cases_by_line['21.x']['export-contract'] !== null
    || row.acceptance.cases_by_line['21.x']['typescript-signatures'] !== null
    || row.acceptance.cases_by_line['21.x']['runtime-di-identity'] !== null;
  const failed = cases.filter(item => item.result !== 'pass').map(item => item.case_id);
  const accepted = sealed && identity.length === 0 && !coverageMismatch && !matrixMismatch && failed.length === 0 && request.line === 'main';
  const assertion = {
    kind: 'api-completeness-observations',
    check_id: 'api-completeness',
    run_id: request.runId,
    invocation_id: request.invocation,
    library_sha256: library.sha256,
    source_clean: context.source_clean,
    open_discrepancies: summary.open,
    recorded_signature_differences: summary.recorded,
    recorded_di_differences: diSettled.filter(item => item.status === 'intentional-legacy-difference').map(item => ({
      symbol_id: item.symbol.symbol_id,
      historical: item.historical,
      owned: item.owned,
      rationale: item.rationale,
    })),
    note: 'Cases were derived from historical public-api barrels before this tarball was read. Name-only comparison is rejected. Discrepancy rows are intentional-legacy-difference records, not matches.',
    cases,
  };
  const assertionPath = join(request.outputDir, 'api-observations.json');
  const assertionBytes = Buffer.from(`${JSON.stringify(assertion, null, 2)}\n`);
  writeFileSync(assertionPath, assertionBytes);
  const {createHash} = require('node:crypto');
  const relativeAssertion = relative(request.runDir, assertionPath).split('\\').join('/');
  const output = {path: relativeAssertion, sha256: createHash('sha256').update(assertionBytes).digest('hex'), bytes: assertionBytes.length};
  const ordered = expected.map(id => byId.get(id)).filter(Boolean);
  const report = {
    schema_version: 1,
    template: false,
    run_id: request.runId,
    check_id: 'api-completeness',
    line: request.line,
    invocation_id: request.invocation,
    binding: request.binding,
    coverage: accepted ? 'complete' : 'incomplete',
    result: accepted ? 'pass' : 'fail',
    exit_code: accepted ? 0 : 1,
    subject_kind: 'artifact',
    subject_ids: ['library'],
    artifacts: {library: {sha256: library.sha256, bytes: library.bytes}},
    expected_case_ids: expected,
    discovered_case_ids: expected,
    executed_case_ids: expected,
    passed_case_ids: ordered.filter(item => item.result === 'pass').map(item => item.case_id),
    failed_case_ids: failed,
    skipped_case_ids: [],
    unresolved_case_ids: [],
    exceptions: [],
    passed: ordered.filter(item => item.result === 'pass').length,
    failed: failed.length,
    skipped: 0,
    outputs: [output],
    case_results: ordered.map(item => ({
      case_id: item.case_id,
      result: item.result,
      kind: 'assertion',
      output_paths: [relativeAssertion],
    })),
    command: ['node', 'scripts/api-completeness.mjs', '--run', request.runId],
    limitations: accepted ? [] : [
      coverageMismatch ? 'observations did not cover the derived roster' : '',
      matrixMismatch ? 'matrix roster is not the derived roster' : '',
      identity.join('; '),
    ].filter(Boolean),
  };
  if (!accepted) report.coverage = 'incomplete';
  mkdirSync(join(request.runDir, 'reports'), {recursive: true});
  writeFileSync(join(request.runDir, 'reports', 'api-completeness.json'), `${JSON.stringify(report, null, 2)}\n`);
  console.log(`api-completeness: bound ${expected.length} cases; open discrepancies ${summary.open.length}; accepted=${accepted}`);
  return accepted;
}
