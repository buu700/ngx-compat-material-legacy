# Form-field control replacement packed regression

Checks that replacing a projected control refreshes the field in the same application tick, before the new control emits a state change:

```sh
node tests/form-field-control-replacement/run.mjs --tarball /path/to/package.tgz --sha256 <sha256> --peer-root /path/to/node_modules --out /path/to/new-output-directory
```

Set `CHROME_BIN` to the pinned Chromium. The peer directory must hold the workspace dependencies for the same release line. The output directory must not exist. The command installs nothing.

The fixture is compiled with strict AOT against the packed library, linked, and run in Chromium with zoneful and zoneless change detection. Seven fields cover the four appearances, input, textarea and select controls, a promoted placeholder label, and a custom control that never emits. Each field is replaced three times. After each tick the probe checks `for`, `aria-owns`, the label element and ID, `mat-empty`, `mat-form-field-empty`, the required marker, `aria-describedby`, the type class and the floating state. It also requires zero reported errors, a working subscription to the last custom control, and change detection that settles.
