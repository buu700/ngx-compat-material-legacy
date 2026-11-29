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

Run the migration fixtures with `node scripts/schematics/test-migrate-legacy-fixtures.mjs`.

## Angular schematic (modern workspaces)

After installing `@ngx-compat/material-legacy` into a workspace within the library's declared Angular peer range, run the schematic:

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
| Tarball | `migration/dist/ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz` |
| Hash record | `compatibility/migrate-legacy-cli-artifact.json` |
| Node engines | `>=18.0.0` |
| Angular peers | **none** |
| Build | `node scripts/build-migrate-legacy-cli.mjs` |
| Verify | `node scripts/build-migrate-legacy-cli.mjs --verify` (committed tarball sha256 + rebuilt `content_sha256`) |

```bash
# Review published sha256 in compatibility/migrate-legacy-cli-artifact.json first
sha256sum migration/dist/ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz

mkdir -p /tmp/migrate-cli
tar -xzf migration/dist/ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz -C /tmp/migrate-cli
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

Apply stages all edits before replacing source files. A replacement error restores completed replacements when their bytes and file identities still match this invocation. If recovery encounters a newer edit or cannot restore a file, the CLI exits nonzero and `--json` reports `transaction.recovery_files`, including retained backups and original SHA256 hashes. Inspect those files before restoring a backup manually. Do not retry an unresolved recovery blindly.

This provides recoverable application after ordinary I/O errors; it is not crash-atomic storage and cannot exclude a noncooperating writer between a check and file replacement. Read-only files, symlink targets and multiply-linked files are refused.

## Legacy noop motion configuration

The legacy components implement motion without the Angular Animations engine. Direct imports of historical trigger recipes require manual migration. See [the migration guide](../docs/05-migration.md) for supported scope and diagnostics.

Owned legacy motion no longer reads Angular's animation-module hint. Supply `{provide: LEGACY_ANIMATION_MODE, useValue: 'NoopAnimations'}` from `@ngx-compat/material-legacy/legacy-core` in the appropriate injector to disable that motion. Embedded public Material effects, including the ripple in legacy buttons and anchors, follow Material’s own policy and are not disabled by the owned token alone. Provide `MATERIAL_ANIMATIONS` with `{animationsDisabled: true}` to disable both owned legacy motion and shared Material effects. The migration retains existing Angular Noop providers, preserving their effect on public Material ripples. Retain any Angular animation providers used elsewhere in the application. The migration handles directly bound noop module, standalone-provider and TestBed literal forms in the selected legacy application target, but conflicting animation providers and dynamic or opaque configurations require manual review. In a multi-application workspace scan each application separately.
