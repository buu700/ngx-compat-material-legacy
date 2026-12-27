#!/usr/bin/env node
/**
 * Peer-light pre-upgrade CLI for migrate-legacy Sass/TS rewrites.
 *
 * Shares the same transformation modules as the Angular schematic
 * (`projects/ngx-material-legacy/schematics/migrate-legacy/{sass,ts}-rewrite.js`).
 * No @angular/* runtime peers are required to run this CLI.
 *
 * Default mode is dry-run (report only). Pass --apply to write edits.
 * Companion/aggregate/current-component cases require explicit acknowledgement
 * flags (same semantics as the schematic options).
 *
 * Usage:
 *   node scripts/migrate-legacy-cli.mjs <path> [--apply | --dry-run] [--json]
 *     [--acknowledge-companion-bridges]
 *     [--acknowledge-aggregates]
 *     [--acknowledge-current-components]
 *   node scripts/migrate-legacy-cli.mjs --help
 *
 * Exit codes:
 *   0  completed; safe edits reported (and applied if --apply); no blocking diagnostics
 *   1  blocking diagnostics and/or I/O errors (no partial apply for a file that blocks)
 *   2  usage / invalid arguments
 */

import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync,
  statSync,
} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const engineDir = join(
  root,
  'projects/ngx-material-legacy/schematics/migrate-legacy',
);

const {applyFileTransaction} = require(join(here, 'migrate-cli-bundle/transaction-write.js'));
const {rewriteSassModuleSource} = require(join(engineDir, 'sass-rewrite.js'));
const {rewriteLegacyTypescriptImports, hasLegacyMigrationTarget} = require(join(engineDir, 'ts-rewrite.js'));

const SCSS_RE = /\.(scss|sass)$/i;
const TS_RE = /\.tsx?$/i;
const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  '.angular',
  'coverage',
  '.yarn',
  '.pnpm-store',
]);

function printHelp() {
  console.log(`migrate-legacy-cli — peer-light pre-upgrade rewriter

Shares the migrate-legacy Sass/TS transformation engine with the Angular
schematic. Does not load the target workspace's Angular runtime.

Usage:
  node scripts/migrate-legacy-cli.mjs <path> [--apply | --dry-run] [--json]
    [--acknowledge-companion-bridges]
    [--acknowledge-aggregates]
    [--acknowledge-current-components]
  node scripts/migrate-legacy-cli.mjs --help

Options:
  <path>     File or directory to scan (scss/sass/ts/tsx).
  --dry-run  Report proposed edits without writing files (default).
  --apply    Write safe edits.
  --json     Emit a machine-readable summary on stdout.
  --acknowledge-companion-bridges
             Allow safe @use rewrite when ordinary-current companions
             (e.g. expansion-theme) are present; records acknowledgement.
  --acknowledge-aggregates
             Allow safe @use rewrite when all-legacy-component-themes is
             present; does not substitute owned-only aggregates.
  --acknowledge-current-components
             Record acknowledgement of ordinary (non-legacy) Material
             imports for readiness; does not rewrite those imports.
  --help     Show this help.

Exit codes:
  0  ok (safe edits only / nothing to do; acknowledgements satisfied)
  1  blocking diagnostics, unacknowledged risks, or errors
  2  bad usage

See migration/README.md for schematic vs CLI distribution notes.
`);
}

function walk(dir, out = []) {
  let entries;
  try {
    if (lstatSync(dir).isSymbolicLink()) throw new Error('symbolic link directories are not scanned');
    entries = readdirSync(dir, {withFileTypes: true});
  } catch (err) {
    throw new Error(`Cannot read directory ${dir}: ${err.message}`);
  }
  for (const ent of entries) {
    const full = join(dir, ent.name);
    if (ent.isDirectory()) {
      if (SKIP_DIRS.has(ent.name)) continue;
      walk(full, out);
    } else if (ent.isFile()) {
      if (SCSS_RE.test(ent.name) || TS_RE.test(ent.name)) {
        out.push(full);
      }
    }
  }
  return out;
}

function collectFiles(target) {
  const st = statSync(target);
  if (st.isFile()) {
    if (!(SCSS_RE.test(target) || TS_RE.test(target))) {
      throw new Error(`Not a .scss/.sass/.ts/.tsx file: ${target}`);
    }
    return [target];
  }
  if (st.isDirectory()) {
    return walk(target);
  }
  throw new Error(`Not a file or directory: ${target}`);
}

function processFile(absPath, rewriteOptions, snapshot) {
  const content = snapshot === undefined ? readFileSync(absPath, 'utf8') : snapshot;
  const indented = /\.sass$/i.test(absPath);
  const kind = indented ? 'sass' : SCSS_RE.test(absPath) ? 'scss' : 'ts';
  const result =
    kind === 'ts'
      ? rewriteLegacyTypescriptImports(content, rewriteOptions)
      : rewriteSassModuleSource(content, indented ? {...rewriteOptions, syntax: 'indented'} : rewriteOptions);

  const record = {
    path: absPath,
    kind,
    ok: result.ok,
    changed: Boolean(result.changed),
    diagnostics: result.diagnostics || [],
    acknowledgements: result.acknowledgements || [],
    content: result.ok && result.changed ? result.content : null,
    original: content,
    applied: false,
  };

  return record;
}

function main(argv) {
  const args = argv.slice(2);
  if (args.includes('--help') || args.includes('-h') || args.length === 0) {
    printHelp();
    process.exit(args.length === 0 ? 2 : 0);
  }

  const allowed = new Set([
    '--apply', '--dry-run', '--json', '--acknowledge-companion-bridges',
    '--acknowledge-aggregates', '--acknowledge-current-components',
  ]);
  const unknown = args.find(arg => arg.startsWith('-') && !allowed.has(arg));
  if (unknown) {
    console.error('Unknown option ' + unknown);
    process.exit(2);
  }
  if (args.includes('--apply') && args.includes('--dry-run')) {
    console.error('Choose either --apply or --dry-run.');
    process.exit(2);
  }

  const apply = args.includes('--apply');
  const asJson = args.includes('--json');
  const rewriteOptions = {
    acknowledgeCompanionBridges: args.includes('--acknowledge-companion-bridges'),
    acknowledgeAggregates: args.includes('--acknowledge-aggregates'),
    acknowledgeCurrentComponents: args.includes('--acknowledge-current-components'),
  };
  const positional = args.filter((a) => !a.startsWith('--'));
  if (positional.length !== 1) {
    console.error('Expected exactly one <path> argument.');
    printHelp();
    process.exit(2);
  }

  const target = resolve(positional[0]);
  if (!existsSync(target)) {
    console.error(`Path does not exist: ${target}`);
    process.exit(2);
  }

  let files;
  try {
    files = collectFiles(target);
  } catch (err) {
    console.error(String(err.message || err));
    process.exit(1);
  }

  const records = [];
  let blocking = 0;
  let safeEdits = 0;
  let applied = 0;
  /** @type {string[]} */
  const allAcks = [];

  for (const file of files) {
    let record;
    try {
      record = processFile(file, rewriteOptions);
    } catch (err) {
      record = {
        path: file,
        kind: SCSS_RE.test(file) ? 'scss' : 'ts',
        ok: false,
        changed: false,
        diagnostics: [`io-error: ${err.message || err}`],
        acknowledgements: [],
        applied: false,
      };
    }
    records.push(record);
    if (!record.ok) {
      blocking += 1;
    }
    if (record.changed && record.ok) {
      safeEdits += 1;
    }
    if (record.applied) {
      applied += 1;
    }
    for (const a of record.acknowledgements || []) {
      if (!allAcks.includes(a)) allAcks.push(a);
    }
  }

  // Infer the requested target's legacy scope from the same snapshots used for
  // planning. No Angular or TypeScript runtime is loaded from the workspace.
  const legacyAnimationWorkspace = records.some(r => r.kind === 'ts' && typeof r.original === 'string' && hasLegacyMigrationTarget(r.original));
  if (legacyAnimationWorkspace) {
    blocking = 0; safeEdits = 0;
    for (let i=0;i<records.length;i++) {
      if(records[i].kind==='ts' && typeof records[i].original==='string')
        records[i]=processFile(records[i].path,{...rewriteOptions,legacyAnimationWorkspace:true},records[i].original);
      if(!records[i].ok)blocking++;
      if(records[i].changed && records[i].ok)safeEdits++;
    }
  }
  let concurrentEdit = false;
  let transaction = null;
  if (apply && blocking === 0) {
    const hook = process.env.MIGRATE_LEGACY_BEFORE_WRITE;
    if (hook) {
      const injected = spawnSync(hook, {shell: true, encoding: 'utf8'});
      if (injected.status !== 0) {
        console.error(injected.stderr || injected.stdout || 'before-write hook failed');
        process.exit(1);
      }
    }
    const conflicts = [];
    for (const record of records) {
      if ((!legacyAnimationWorkspace && record.content == null) || typeof record.original !== 'string') continue;
      let current;
      try {
        current = readFileSync(record.path, 'utf8');
      } catch (err) {
        record.diagnostics.push(`concurrent-edit: ${err.message || err}`);
        conflicts.push(record);
        continue;
      }
      if (current !== record.original) {
        record.diagnostics.push('concurrent-edit: file changed after it was read');
        conflicts.push(record);
      }
    }
    if (conflicts.length) {
      concurrentEdit = true;
      blocking += conflicts.length;
      for (const record of conflicts) record.ok = false;
    } else {
      transaction = applyFileTransaction(records);
      applied = transaction.applied;
      if (transaction.status !== 'committed') {
        blocking += 1;
        concurrentEdit = /concurrent-edit/.test(transaction.error || '') || transaction.recovery_files.some(item => /concurrent-edit/.test(item.error));
        const failed = records.find(record => record.path === transaction.failed_path);
        if (failed) {failed.ok = false;failed.diagnostics.push('io-error: ' + transaction.error);}
      }
    }
  }

  const summary = {
    target,
    mode: apply ? 'apply' : 'dry-run',
    files_scanned: files.length,
    safe_edits: safeEdits,
    applied,
    blocking,
    concurrent_edit: concurrentEdit,
    transaction,
    acknowledgements: allAcks,
    options: rewriteOptions,
    engine: {
      sass: 'projects/ngx-material-legacy/schematics/migrate-legacy/sass-rewrite.js',
      ts: 'projects/ngx-material-legacy/schematics/migrate-legacy/ts-rewrite.js',
      note: 'Same modules as ng generate @ngx-compat/material-legacy:migrate-legacy',
    },
    records: records
      .filter((r) => r.changed || !r.ok || r.diagnostics.length)
      .map((r) => ({
        path: relative(process.cwd(), r.path) || r.path,
        kind: r.kind,
        ok: r.ok,
        changed: r.changed,
        applied: r.applied,
        diagnostics: r.diagnostics,
        acknowledgements: r.acknowledgements,
      })),
  };

  if (asJson) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(
      `migrate-legacy-cli (${summary.mode}): scanned ${summary.files_scanned} file(s); ` +
        `safe edits ${safeEdits}${apply ? ` (applied ${applied})` : ' (dry-run)'}; ` +
        `blocking ${blocking}` +
        (allAcks.length ? `; acknowledgements ${allAcks.join(',')}` : ''),
    );
    for (const r of summary.records) {
      const tag = !r.ok ? 'BLOCK' : r.changed ? (r.applied ? 'APPLY' : 'WOULD') : 'NOTE';
      console.log(`  ${tag}  ${r.path}`);
      for (const d of r.diagnostics) {
        console.log(`         ${d}`);
      }
    }
    if (transaction && transaction.status !== 'committed') {
      console.error('File transaction ' + transaction.status + ': ' + transaction.error);
      for (const recovery of transaction.recovery_files) {
        console.error('Manual recovery: ' + JSON.stringify(recovery));
      }
    }
    if (!apply && safeEdits) {
      console.log('\nRe-run with --apply to write safe edits.');
    }
  }

  process.exitCode = blocking ? 1 : 0;
}

main(process.argv);
