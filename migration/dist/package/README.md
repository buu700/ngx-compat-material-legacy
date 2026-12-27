# @ngx-compat/material-legacy-migrate-cli

Peer-light pre-upgrade CLI for migrating Sass `@use '@angular/material'` and
historical TypeScript `@angular/material/legacy-*` module specifiers to
`@ngx-compat/material-legacy`.

**No Angular runtime peers.** Node `>=18.0.0`.

## Run from the packed tarball

After publication, download this exact version with
`npm pack @ngx-compat/material-legacy-migrate-cli@22.0.0-rc.0`.
Compare its SHA-256 digest to the release record before extracting it into a
fresh directory. Use `--dry-run` to preview changes and review all diagnostics.
The CLI rejects unknown flags and refuses to combine `--dry-run` with `--apply`.

```bash
# Verify identity before extracting/executing (use the published sha256)
sha256sum ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz

mkdir -p /tmp/migrate-cli
tar -xzf ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz -C /tmp/migrate-cli
node /tmp/migrate-cli/package/bin/migrate-legacy.js /path/to/old-workspace          # dry-run
node /tmp/migrate-cli/package/bin/migrate-legacy.js /path/to/old-workspace --apply
```

Optional: `npm install ./ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz`
then use the `ngx-material-legacy-migrate` bin.

Do **not** use `npx @ngx-compat/material-legacy` for peer-light pre-upgrade —
npm may resolve library Angular peers. Do not pipe downloads to a shell.

Acknowledgement flags (`--acknowledge-companion-bridges`,
`--acknowledge-aggregates`, `--acknowledge-current-components`) match the
Angular schematic options. See repository `migration/README.md`.

Apply stages all edits before replacing source files. A replacement error restores completed replacements when their bytes and file identities still match this invocation. If recovery encounters a newer edit or cannot restore a file, the CLI exits nonzero and `--json` reports `transaction.recovery_files`, including retained backups and original SHA256 hashes. Inspect those files before restoring a backup manually. Do not retry an unresolved recovery blindly.

This provides recoverable application after ordinary I/O errors; it is not crash-atomic storage and cannot exclude a noncooperating writer between a check and file replacement. Read-only files, symlink targets and multiply-linked files are refused.
