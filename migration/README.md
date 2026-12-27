# Migration: schematic + peer-light CLI

One transformation engine, two front-ends (handoff W08 / `docs/05-migration.md`).

## Shared engine

| Module | Role |
| --- | --- |
| `projects/ngx-material-legacy/schematics/migrate-legacy/sass-rewrite.js` | Default Sass `@use '@angular/material'` → `@use '@ngx-compat/material-legacy'` (namespace/bindings preserved; ambiguous/mixed/current-generation cases diagnose and refuse) |
| `projects/ngx-material-legacy/schematics/migrate-legacy/ts-rewrite.js` | Safe TypeScript `@angular/material/legacy-*` module specifier updates (including `/testing`) |

Both the Angular schematic and the filesystem CLI `require()` these modules. Do not fork the rewrite rules.

### Acknowledgement (companion / aggregate / current-component)

When a stylesheet uses ordinary-current companions (e.g. `expansion-theme`) or the
historical `all-legacy-component-themes` aggregate, or when TypeScript still imports
ordinary (non-legacy) `@angular/material/...` modules, the engine emits **explicit
diagnostics requiring acknowledgement**. There is no silent rewrite and no silent skip
without a report.

| Flag (CLI) | Schematic option | Effect when set |
| --- | --- | --- |
| `--acknowledge-companion-bridges` | `acknowledgeCompanionBridges` | Record acknowledgement; allow **safe `@use` module-source edit only**. Does **not** rewrite companion mixin calls. |
| `--acknowledge-aggregates` | `acknowledgeAggregates` | Record acknowledgement; allow safe `@use` edit only. Does **not** substitute an owned-only aggregate. |
| `--acknowledge-current-components` | `acknowledgeCurrentComponents` | Record acknowledgement for readiness. Does **not** rewrite ordinary Material imports or waive parity tests. |

Unacknowledged companion/aggregate/current-component hits are blocking (exit `1`).
Generation mismatches (`current-m3`, `mixed-generation`) and unsupported syntax remain
blocking even with acknowledgement flags.

Fixture coverage: `node scripts/schematics/test-migrate-legacy-fixtures.mjs` (25/25).

## Angular schematic (modern workspaces)

Install `@ngx-compat/material-legacy@21.0.0-rc.0` in a workspace with Angular
21.2.23 or later and Angular Material and CDK 21.2.14 or later, all on major
version 21. Preview the changes before applying them.

```bash
ng generate @ngx-compat/material-legacy:migrate-legacy --dry-run
ng generate @ngx-compat/material-legacy:migrate-legacy
ng generate @ngx-compat/material-legacy:migrate-legacy \
  --acknowledge-companion-bridges \
  --acknowledge-aggregates \
  --acknowledge-current-components
```

Collection: `schematics/collection.json` → `migrate-legacy`.

## Peer-light pre-upgrade CLI (old workspaces)

Old Angular-16 workspaces may not install current Angular peers. Prefer the
**bundled CLI artifact** (no `@angular/*` runtime required):

### Bundled artifact (recommended for download)

| Field | Value |
| --- | --- |
| Tarball | `migration/dist/ngx-compat-material-legacy-migrate-cli-21.0.0-rc.0.tgz` |
| Hash record | `compatibility/migrate-legacy-cli-artifact.json` |
| Node engines | `>=18.0.0` |
| Angular peers | **none** |
| Build | `node scripts/build-migrate-legacy-cli.mjs` |
| Verify | `node scripts/build-migrate-legacy-cli.mjs --verify` (committed tarball sha256 + rebuilt `content_sha256`) |

```bash
# Review published sha256 in compatibility/migrate-legacy-cli-artifact.json first
sha256sum migration/dist/ngx-compat-material-legacy-migrate-cli-21.0.0-rc.0.tgz

mkdir -p /tmp/migrate-cli
tar -xzf migration/dist/ngx-compat-material-legacy-migrate-cli-21.0.0-rc.0.tgz -C /tmp/migrate-cli
node /tmp/migrate-cli/package/bin/migrate-legacy.js /path/to/old-workspace
node /tmp/migrate-cli/package/bin/migrate-legacy.js /path/to/old-workspace --apply
```

Do **not** advertise `npx @ngx-compat/material-legacy` as peer-light — npm may
resolve library peers. Do not pipe downloads to a shell.

### Repository CLI stub (maintainer / checkout path)

```bash
node scripts/migrate-legacy-cli.mjs /path/to/old-workspace          # dry-run
node scripts/migrate-legacy-cli.mjs /path/to/old-workspace --apply
node scripts/migrate-legacy-cli.mjs /path/to/file.scss --json \
  --acknowledge-companion-bridges
```

- Default is **dry-run**; `--apply` is required to write.
- Scans `.scss` / `.sass` / `.ts` / `.tsx`; skips `node_modules`, `dist`, `.git`, etc.
- Exit `0` when only safe edits / nothing to do; exit `1` when any file has blocking
  diagnostics or unacknowledged risks; exit `2` on bad usage.

## Motion on 21.x

Keep the application's existing animation providers during migration. The
legacy dialog, menu and select implement their own transitions. Review imports
of historical trigger recipes manually. The shared motion helper respects
`MATERIAL_ANIMATIONS` with `{animationsDisabled: true}` and Angular's
`NoopAnimations` mode. Some components, including the legacy button,
checkbox and progress bar, read the Angular animation mode directly. Test
these controls and their ripples in the application's actual injector.
The CLI does not convert those providers on 21.x.

Apply stages all edits before replacing source files. A replacement error restores completed replacements when their bytes and file identities still match this invocation. If recovery encounters a newer edit or cannot restore a file, the CLI exits nonzero and `--json` reports `transaction.recovery_files`, including retained backups and original SHA256 hashes. Inspect those files before restoring a backup manually. Do not retry an unresolved recovery blindly.

This provides recoverable application after ordinary I/O errors; it is not crash-atomic storage and cannot exclude a noncooperating writer between a check and file replacement. Read-only files, symlink targets and multiply-linked files are refused.
