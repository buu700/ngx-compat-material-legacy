# @ngx-compat/material-legacy

A community continuation of the legacy component APIs from Angular Material
16.2.14. This release candidate requires Angular 21.2.23 or later and
Angular Material and CDK 21.2.14 or later within major version 21.

## Install

```sh
npm install @ngx-compat/material-legacy@21.0.0-rc.0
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

Use the separate CLI to prepare an older workspace before the Angular upgrade.
[Migration CLI](https://github.com/buu700/ngx-compat-material-legacy/tree/21.x/migration)

Review constructor changes, theming and animation configuration as you upgrade.
[Compatibility notes](https://github.com/buu700/ngx-compat-material-legacy/tree/21.x#compatibility-and-contribution)
· [Migration guide](https://github.com/buu700/ngx-compat-material-legacy/blob/21.x/docs/05-migration.md)

## License

The library is MIT licensed. The package also includes the required notices
for the vendored Sass in `styles/vendor/mdc/`. [Library license](LICENSE)
