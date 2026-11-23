# @ngx-compat/material-legacy

A community continuation of the legacy component APIs from Angular Material
16.2.14. This release candidate targets Angular, Angular Material and CDK
22.1.7 or later within major version 22.

## Install

```sh
npm install @ngx-compat/material-legacy@22.0.0-rc.0
```

Import legacy modules from this package and current components from their
official Angular Material entry points.

```ts
import {MatLegacySelectModule} from '@ngx-compat/material-legacy/legacy-select';
import {MatDatepickerModule} from '@angular/material/datepicker';
```

## Migrate an existing app

For a supported historical M2 stylesheet, update the Sass module URL and
keep its existing namespace, palettes and theme calls.

```scss
@use '@ngx-compat/material-legacy' as mat;
```

In a workspace that has upgraded its Angular peers and installed this package,
preview the schematic's edits and review the diagnostics before applying them.

```sh
ng generate @ngx-compat/material-legacy:migrate-legacy --dry-run
```

The separate [migration CLI](https://github.com/buu700/ngx-compat-material-legacy/tree/main/migration)
can prepare an older workspace before the Angular upgrade. See the
[compatibility notes](https://github.com/buu700/ngx-compat-material-legacy#compatibility-and-contribution)
for supported usage and constructor changes, and the
[migration guide](https://github.com/buu700/ngx-compat-material-legacy/blob/main/docs/05-migration.md)
for theming and animation configuration.

## License

The library is MIT licensed. See [LICENSE](LICENSE) and the
[vendored Sass notices](styles/vendor/mdc/README.md).
