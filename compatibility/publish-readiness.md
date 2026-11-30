# Publish readiness (owner-run; no automated publish)

This checklist covers the owner-run publication of
`@ngx-compat/material-legacy@22.0.0-rc.0` from
`buu700/ngx-compat-material-legacy`. The owner separately approves any registry
release of `@ngx-compat/material-legacy-migrate-cli@22.0.0-rc.0`. Publication
requires approval of the package, version, dist-tag, source commit, and tested
tarball digest.

## Manifest gates

| Check | Expected | Evidence |
| --- | --- | --- |
| Package name | `@ngx-compat/material-legacy` | `projects/ngx-material-legacy/package.json` |
| Version | `22.0.0-rc.0` (first RC) | Packed library manifest |
| License | MIT with the Google notice followed by `Copyright (c) 2026 Ryan Lester.` | Packed `LICENSE` |
| `repository.url` | `git+https://github.com/buu700/ngx-compat-material-legacy.git` | package.json |
| `publishConfig.access` | `public` | package.json |
| Engines (Node) | `^22.22.3 \|\| ^24.15.0 \|\| ^26.0.0` | Packed library manifest |
| Peer floor | Angular/Material/CDK `^22.1.7` (security/tested) | package.json + `advisory-triage.md` |
| Optional peer | `@angular/forms` | Packed `peerDependenciesMeta` |
| Exports | Finite legacy entries + root Sass | packed exports / inspector |
| Schematics | `schematics/collection.json` → `migrate-legacy` | pack-proof |

## Prepare the exact release

1. Read the release npm pin from [`.npm-version`](../.npm-version) and workspace
   tool pins from [`toolchain-lock.json`](../toolchain-lock.json). Verify the
   actual npm CLI version before using it.
2. Use the exact tarballs from the completed, sealed verification run. Confirm
   source commit, package names and versions, archive hashes, file inventories,
   and the intended dist-tags. Fresh build and packed-consumer evidence must
   refer to those same bytes.
3. Immediately before publication, verify npm access, version availability,
   current dist-tags, fresh advisory and dependency results, and any active
   exception's expiry. Check each approved package separately.

## Publish and verify

For a first-ever npm release, the owner can publish the tested tarball directly
with explicit public access and the approved prerelease tag. npm staging for a
new package creates a public `0.0.0-stage` placeholder. This project uses the
actual release candidate for first publication. [npm staged publishing](https://docs.npmjs.com/staged-publishing/)

For an existing package, the owner may enable stage-only npm Trusted Publishing
for an approved release workflow. Verify the exact staged archive before the
owner approves it with 2FA. The repository's CI runs verification. Publication
and approval are owner operations.

After publication, fetch the registry tarball for each approved version, verify
its bytes against the sealed artifact, and check the exact dist-tag and
provenance when applicable. Run an install and consumer smoke test against the
registry artifact.

## Dist-tags

| Line | RC tag | Stable tag |
| --- | --- | --- |
| 22.x (`main`) | `next` | `latest` |
| 21.x maintenance | `lts-21-next` | `lts-21` |

Never let a 21.x publish move `latest` backwards.

## Related evidence

- [Release verification commands](../AGENTS.md#rc-commands)
- [Peer security floor](advisory-triage.md)
- [Separate migration CLI](migrate-legacy-cli-artifact.json)
- [Audit and release handoff](handoff/codex-closeout/FINALIZATION.md)
