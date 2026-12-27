/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Run with the two original caller files at ../../../../cyph and set
 * CYPH_RETAINED_CALLER_ROOT to that directory's absolute path. The checkout
 * contains metadata for these external members, never their source bodies. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {readBrowserOwnerMember} from '../scripts/browser-owner-source.mjs';
import {readCheckerOwnerMember} from '../scripts/checker-owner-source.mjs';
import {prepareCheckerReferenceSourceMetadata} from '../scripts/checker-reference-proposal.mjs';
import {gunzipSync} from 'node:zlib';
import {historicalContractRepairSourceSubject, readHistoricalContractRepairMember}
  from '../scripts/historical-contract-repair-source.mjs';
import {applyBaseClassRemovalCanonicalStage} from '../scripts/base-class-removal-canonical-stage.mjs';
import admission from '../scripts/upstream-base-class-removal-admission.cjs';

const root = process.cwd();
// Each downstream owner rereads these inherited declarations independently.
const declarations = [
  'core.d.ts', '_discovery-chunk.d.ts', '_chrome_dev_tools_performance-chunk.d.ts',
];
const linked = mkdtempSync(join(tmpdir(), 'retained-declarations-'));
try {
  const angular = join(linked, 'node_modules/@angular'), core = join(linked, 'core');
  mkdirSync(angular, {recursive: true});
  mkdirSync(join(core, 'types'), {recursive: true});
  symlinkSync(core, join(angular, 'core'), 'dir');
  for (const file of [...declarations, 'other.d.ts']) {
    writeFileSync(join(core, 'types', file), file);
  }
  for (const readOwner of [readBrowserOwnerMember, readCheckerOwnerMember]) {
    for (const file of declarations) {
      const path = 'node_modules/@angular/core/types/' + file;
      assert.deepEqual(readOwner(linked, path), Buffer.from(file));
      assert.deepEqual(readOwner(root, path), readFileSync(path));
    }
    assert.throws(() => readOwner(linked, 'node_modules/@angular/core/types/other.d.ts'), /symlink member/);
    for (const path of ['node_modules/typescript/lib/typescript.js', 'node_modules/typescript/package.json']) {
      assert.deepEqual(readOwner(root, path), readFileSync(path));
    }
  }
  const declaration = join(core, 'types/core.d.ts');
  rmSync(declaration);
  symlinkSync('other.d.ts', declaration);
  for (const readOwner of [readBrowserOwnerMember, readCheckerOwnerMember]) {
    assert.throws(() => readOwner(linked, 'node_modules/@angular/core/types/core.d.ts'));
  }
} finally {
  rmSync(linked, {recursive: true});
}

const paths = [
  'compatibility/rc/api/signature-differences.json',
  'scripts/api-surface.mjs',
  'testing/legacy-runner/historical-inventory.json',
  ...[
    'legacy-autocomplete/internal/autocomplete-base.ts',
    'legacy-autocomplete/internal/after-legacy-render.ts',
    'legacy-form-field/form-field.ts',
    'legacy-menu/menu.html',
    'README.md', 'ng-package.json', 'legacy-autocomplete/autocomplete.spec.ts',
    'legacy-autocomplete/internal/autocomplete-trigger-base.ts', 'legacy-chips/chip-list.spec.ts',
    'legacy-core/internal/legacy-animations.ts', 'legacy-core/option/option.spec.ts',
    'legacy-core/pseudo-checkbox/pseudo-checkbox.ts', 'legacy-input/input.spec.ts',
    'legacy-radio/internal/radio-base.ts', 'legacy-table/table.spec.ts',
    'legacy-tabs/tab-group.spec.ts', 'schematics/migrate-legacy/ts-rewrite.js',
    'schematics/migrate-legacy/index.js', 'schematics/migrate-legacy/sass-rewrite.js',
  ].map(path => 'projects/ngx-material-legacy/' + path),
];
const external = [
  '../../../../cyph/shared/js/cyph/services/material-dialog.service.ts',
  '../../../../cyph/shared/js/cyph/modules/cyph-web.module.ts',
];
const ref = (path, bytes) => ({
  path, sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length,
});
const original = path => execFileSync('git', ['--no-replace-objects', 'show',
  'c44772b4e5419262170ab35dec2951949291ee96:' + path]);
let corrupt;
const read = path => {
  const bytes = readHistoricalContractRepairMember(root, path);
  return path === corrupt ? Buffer.concat([bytes, Buffer.from(' ')]) : bytes;
};
const subject = historicalContractRepairSourceSubject({root, read});
assert.equal(subject.line, '21.x');
for (const path of paths) {
  const before = ref(path, original(path)), after = ref(path, read(path));
  assert.notEqual(before.sha256, after.sha256);
  assert.deepEqual(subject.qualify(before), after);
  assert.deepEqual(subject.qualify(after), after);
  assert.deepEqual(subject.bound.find(row => row.path === path), after);
  assert.throws(() => subject.qualify({...before, bytes: before.bytes + 1}));
  assert.throws(() => subject.qualify({...before, sha256: '0'.repeat(64)}));
  corrupt = path;
  assert.throws(() => subject.qualify(before), /nonphysical/);
  corrupt = undefined;
}
const originalBoundary = JSON.parse(readFileSync('compatibility/rc/21x-legacy-removal-source-boundary-reviewed.json'));
const projected = structuredClone(originalBoundary);
projected.current_members = projected.current_members.map(row => subject.qualify(row) ?? row);
assert.equal(subject.compareSourceReport(projected, originalBoundary).changed_source_references, 14 + 16 + 4);
const unrelated = structuredClone(projected);
unrelated.current_members[0].sha256 = '0'.repeat(64);
assert.throws(() => subject.compareSourceReport(unrelated, originalBoundary));
const priorAPI = subject.images.find(row => row.path === paths[0]);
assert.deepEqual({path: paths[0], ...priorAPI.after}, ref(paths[0], original(paths[0])));
assert.deepEqual(subject.qualify({path: paths[0], ...priorAPI.before}), ref(paths[0], read(paths[0])));
for (const path of external) {
  assert.deepEqual(subject.bound.find(row => row.path === path), ref(path, read(path)));
  corrupt = path;
  assert.throws(() => subject.assertCurrent(), /nonphysical/);
  corrupt = undefined;
}
subject.assertCurrent();
const body = JSON.parse(readFileSync(admission.BASE_CLASS_REMOVAL_REVIEW));
const before = gunzipSync(readFileSync('compatibility/rc/21x-base-class-removal-admission-canonical-proposal-v2-ledger-before.json.gz'));
const {entries} = applyBaseClassRemovalCanonicalStage({body, before});
const admitted = admission.inspectCanonicalSource({root, entries, body});
admitted.assertCurrent();
for (const path of [...paths, ...external]) {
  assert.deepEqual(admitted.bound.find(row => row.path === path), ref(path, read(path)));
}
assert.equal(admitted.facts.qualified_repair_successors, 5);
assert.equal(admitted.facts.historical_source_bindings_revalidated, 715);
assert.equal(admitted.current_native_packed_floor_or_G11_credit, false);
// The checker proposal independently rechecks all inherited owner bindings.
const proposal = prepareCheckerReferenceSourceMetadata({root});
proposal.assertCurrent();
for (const file of declarations) {
  const path = 'node_modules/@angular/core/types/' + file;
  assert.deepEqual(proposal.bound.find(row => row.path === path), ref(path, readFileSync(path)));
}
assert.equal(proposal.metadata_reference_updates, 5);
assert.equal(proposal.canonical_owner_integration_complete, false);
console.log(JSON.stringify({result:'pass', successors:paths.length, external:external.length, bound:admitted.bound.length}));
