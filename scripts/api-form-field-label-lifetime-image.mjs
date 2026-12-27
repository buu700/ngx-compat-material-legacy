/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {combinedTarMembers, verifyExtractedCombinedMembers} from './api-combined-d70-image.mjs';
import {
  API_PACKAGE_DOCUMENTATION_SHA, verifyPackageDocumentationMembers,
} from './api-package-documentation-image.mjs';
import {currentMainFormFieldPeerStateSource} from './current-main-form-field-peer-state-source.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

export const API_FORM_FIELD_LABEL_LIFETIME_SHA =
  '7a97084cfbf595a4617e73a4807c4545592bbe37dc68d59104f2c9bf3d2cf7e5';
export const LABEL_LIFETIME_BUNDLE_SHA =
  'c0ebcbd8e7fec09cfc65e0d5f74f80e65d591a72400d4110197e40ff3eac946d';
export const LABEL_LIFETIME_MAP_SHA =
  '02821410075dfb4d88638fded5d795486b5f232fbf1b08e608b4007c7209f92b';
export const LABEL_LIFETIME_SOURCE_SHA =
  '27aa373c991cf4391e63d19eef460d633864c4dca58f9192f85b34fbdfb5f2ce';
const LABEL_LIFETIME_COMMIT = 'ddc0f75cf2fcd47845529cb29b39e7b6d9225177';
const CONTROL_INVALIDATION_COMMIT = '21fc54a5bad48d416edd8bfbbae4f1c92088ee77';
const CONTROL_INVALIDATION_SOURCE_SHA =
  'baf35eff18c74ab8e66b5ee19ef446394b24093d248db5888d042e8ce4dc6687';

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'compatibility/rc/qualification/api-form-field-label-lifetime-v1';
const bundle = 'fesm2022/ngx-compat-material-legacy-legacy-form-field.mjs';
const declarations = 'types/ngx-compat-material-legacy-legacy-form-field.d.ts';
const source = 'projects/ngx-material-legacy/legacy-form-field/form-field.ts';
const changed = [bundle, bundle + '.map', declarations + '.map'];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const ref = (path, bytes) => ({path, bytes: bytes.length, sha256: hash(bytes)});

function replaceOnce(text, before, after) {
  assert.equal(text.split(before).length, 2);
  return text.replace(before, after);
}

function committedSource(commit) {
  return execFileSync('git', ['--no-replace-objects', 'show', commit + ':' + source], {
    cwd: root,
    env: {PATH: process.env.PATH, GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0'},
    maxBuffer: 1024 * 1024,
  });
}

/** Return the archived label source after tying it to the later control invalidation in the checkout. */
function verifyLabelSource(sourceProof) {
  const label = committedSource(LABEL_LIFETIME_COMMIT);
  assert.equal(hash(label), LABEL_LIFETIME_SOURCE_SHA);
  const current = committedSource(CONTROL_INVALIDATION_COMMIT);
  assert.equal(hash(current), CONTROL_INVALIDATION_SOURCE_SHA);
  const anchor = '      this._initializeControl(this._previousControl);\n';
  assert.equal(current.toString(), replaceOnce(label.toString(), anchor, anchor +
    '      // The OnPush template also reads the label identity and empty state from the control.\n' +
    '      this._changeDetectorRef.markForCheck();\n'));
  assert.deepEqual(sourceProof.getCurrent(source), ref(source, current),
    'current Form Field source differs from the control invalidation commit');
  return label;
}

function verifyBundle(previous, current) {
  let expected = replaceOnce(previous.toString(), '    _placeholderChild;\n',
    '    _placeholderChild;\n    #previousProjectedLabel;\n');
  const anchor = '    ngAfterContentChecked() {\n        this._validateControlChild();\n';
  expected = replaceOnce(expected, anchor, anchor + [
    '        const hasProjectedLabel = this._hasLabel();',
    '        if (hasProjectedLabel !== this.#previousProjectedLabel) {',
    '            this.#previousProjectedLabel = hasProjectedLabel;',
    '            // Changes to projected queries also affect the OnPush template and outline.',
    '            this._outlineGapCalculationNeededOnStable = true;',
    '            this._changeDetectorRef.markForCheck();',
    '        }',
    '',
  ].join('\n'));
  assert.equal(current.toString(), expected);
  assert.equal(hash(current), LABEL_LIFETIME_BUNDLE_SHA);
}

/** Verify the packed maps against the label commit, which predates the control invalidation. */
export function verifyFormFieldLabelLifetimeMaps(previous, current, sourceProof) {
  const {sourcesContent: oldContents, mappings: oldMappings, ...oldMap} = JSON.parse(previous.get(bundle + '.map'));
  const {sourcesContent: newContents, mappings: newMappings, ...newMap} = JSON.parse(current.get(bundle + '.map'));
  assert.deepEqual(newMap, oldMap);
  assert.notEqual(newMappings, oldMappings);
  assert.equal(newContents.length, oldContents.length);
  assert.equal(oldContents.length, oldMap.sources.length);
  const indices = oldMap.sources.flatMap((path, index) => path === '../../../' + source ? [index] : []);
  assert.equal(indices.length, 1);
  const [field] = indices;
  const identities = oldContents.flatMap((value, index) => value === newContents[index] ? [] : [index]);
  assert.deepEqual(identities, indices);
  assert.deepEqual(ref(source, Buffer.from(oldContents[field])), sourceProof.getTransition(source).after);
  const labelSource = verifyLabelSource(sourceProof);
  assert.ok(Buffer.from(newContents[field]).equals(labelSource),
    'packed Form Field source differs from the label commit');
  assert.equal(hash(current.get(bundle + '.map')), LABEL_LIFETIME_MAP_SHA);

  const {mappings: oldTypesMappings, ...oldTypesMap} = JSON.parse(previous.get(declarations + '.map'));
  const {mappings: newTypesMappings, ...newTypesMap} = JSON.parse(current.get(declarations + '.map'));
  assert.deepEqual(newTypesMap, oldTypesMap);
  assert.notEqual(newTypesMappings, oldTypesMappings);
  assert.ok(current.get(declarations).equals(previous.get(declarations)));
}

/** Authenticate the Form Field successor and its three changed members. */
export function verifyFormFieldLabelLifetimeMembers(files) {
  try {
    const raw = readEvidenceMember(root, directory + '/transition.json');
    assert.equal(hash(raw), '74c70fd3c68f331ea0d3ff50e21ff2a0bc6bdc0964496769ac4f175bc36135e9');
    const packet = JSON.parse(raw);
    assert.equal(packet.schema_version, 1);
    assert.equal(packet.line, 'main');
    assert.equal(packet.role, 'finite-packed-form-field-label-lifetime-successor');
    assert.equal(packet.identity_only, true);
    assert.equal(packet.release_admission_granted, false);
    assert.deepEqual(packet.predecessor, {sha256: API_PACKAGE_DOCUMENTATION_SHA, bytes: 1167037, members: 550});
    assert.deepEqual(packet.current, {sha256: API_FORM_FIELD_LABEL_LIFETIME_SHA, bytes: 1167248, members: 550});
    assert.equal(packet.unchanged_members, 547);
    assert.deepEqual(packet.changed.map(row => row.path), changed);
    assert.equal(files.size, packet.current.members);
    const previous = new Map(files);
    for (const [index, row] of packet.changed.entries()) {
      assert.equal(row.predecessor_image.path, directory + '/prior-' + (index + 1) + '.gz');
      const raw = readEvidenceMember(root, row.predecessor_image.path);
      assert.deepEqual(ref(row.predecessor_image.path, raw), row.predecessor_image);
      const bytes = gunzipSync(raw, {maxOutputLength: 1024 * 1024});
      assert.deepEqual(ref(row.path, bytes), row.before);
      assert.deepEqual(ref(row.path, files.get(row.path)), row.after);
      previous.set(row.path, bytes);
    }
    const field = currentMainFormFieldPeerStateSource(root);
    assert.deepEqual(field.bound.find(row => row.path === packet.source.path), packet.source);
    verifyBundle(previous.get(bundle), files.get(bundle));
    verifyFormFieldLabelLifetimeMaps(previous, files, field);
    assert.equal(verifyPackageDocumentationMembers(previous), true);
    field.assertPhysical();
    return true;
  } catch {
    return false;
  }
}

export function qualifyFormFieldLabelLifetimeArchive(archive, packageRoot) {
  try {
    assert.ok(Buffer.isBuffer(archive));
    assert.equal(hash(archive), API_FORM_FIELD_LABEL_LIFETIME_SHA);
    assert.equal(archive.length, 1167248);
    const files = combinedTarMembers(archive, 550);
    if (packageRoot) verifyExtractedCombinedMembers(files, packageRoot);
    return verifyFormFieldLabelLifetimeMembers(files);
  } catch {
    return false;
  }
}
