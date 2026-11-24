/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {combinedTarMembers, verifyExtractedCombinedMembers} from './api-combined-d70-image.mjs';
import {
  API_FORM_FIELD_LABEL_LIFETIME_SHA, verifyFormFieldLabelLifetimeMembers,
} from './api-form-field-label-lifetime-image.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

export const API_DIALOG_CLOSE_ARIA_SHA =
  'fe315f02396be246764ff31b6fcb8c15434e89ad52e9818dfd4f63386e3c05ad';
export const DIALOG_CLOSE_ARIA_IMAGE = Object.freeze({
  bundle: 'c1ec7a4cb30ce0b9e5174f0aec072bd6a2a10dd2becdba90c794b880a71b44d8',
  sourceMap: '96b9a1fb751abcd6ccfddc7308106381ca633b7c7d6312f3581f24c93f9c4539',
  sourceBefore: '07b539ec15bdf207e3db563651f2c0e4875bb63f44f90963c304ca0dcc6eac2a',
  sourceAfter: 'c04d65e32ec9bc90c92d6208458617b0d9ce215bd915cbbcbf0aac28fe7cb26d',
});

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'compatibility/rc/qualification/api-dialog-close-aria-v1';
const source = 'projects/ngx-material-legacy/legacy-dialog/dialog-content-directives.ts';
const bundle = 'fesm2022/ngx-compat-material-legacy-legacy-dialog.mjs';
const declaration = 'types/ngx-compat-material-legacy-legacy-dialog.d.ts';
const changed = [bundle, bundle + '.map', declaration + '.map'];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const reference = (path, bytes) => ({path, sha256: hash(bytes), bytes: bytes.length});

function verifyDialogMembers(before, after, sourceReferences) {
  const anchor = '    _onButtonClick(event) {\n';
  const oldBundle = before.get(bundle).toString();
  assert.equal(oldBundle.split(anchor).length, 2);
  const change = [
    '        // An aria-disabled control can still receive click events while remaining focusable.',
    "        if (this._elementRef.nativeElement.getAttribute('aria-disabled') === 'true') {",
    '            return;',
    '        }',
    '',
  ].join('\n');
  assert.equal(after.get(bundle).toString(), oldBundle.replace(anchor, anchor + change));

  const {sourcesContent: oldContents, mappings: oldMappings, ...oldMap} = JSON.parse(before.get(bundle + '.map'));
  const {sourcesContent: newContents, mappings: newMappings, ...newMap} = JSON.parse(after.get(bundle + '.map'));
  assert.deepEqual(newMap, oldMap);
  assert.notEqual(newMappings, oldMappings);
  const sourceIndex = oldMap.sources.indexOf('../../../' + source);
  assert.ok(sourceIndex >= 0);
  assert.equal(oldMap.sources.lastIndexOf('../../../' + source), sourceIndex);
  assert.equal(oldContents.length, oldMap.sources.length);
  assert.equal(newContents.length, oldContents.length);
  for (const [index, content] of oldContents.entries()) {
    if (index === sourceIndex) {
      assert.deepEqual(reference(source, Buffer.from(content)), sourceReferences.before);
      assert.deepEqual(reference(source, Buffer.from(newContents[index])), sourceReferences.after);
    } else {
      assert.equal(newContents[index], content);
    }
  }

  const {mappings: oldTypes, ...oldDeclarationMap} = JSON.parse(before.get(declaration + '.map'));
  const {mappings: newTypes, ...newDeclarationMap} = JSON.parse(after.get(declaration + '.map'));
  assert.deepEqual(newDeclarationMap, oldDeclarationMap);
  assert.notEqual(oldTypes, newTypes);
  assert.ok(after.get(declaration).equals(before.get(declaration)));
}

/** Verify the exact prior package members before and after the Dialog close edit. */
export function verifyDialogCloseAriaMembers(files, packageRoot) {
  try {
    assert.ok(files instanceof Map);
    const raw = readEvidenceMember(root, directory + '/transition.json');
    assert.equal(hash(raw), '2580c905e5a851ce6a6a4cd79180d0792d9d174f5ba13984952f9e649c3e0a23');
    const packet = JSON.parse(raw);
    assert.equal(packet.schema_version, 1);
    assert.equal(packet.line, 'main');
    assert.equal(packet.role, 'finite-packed-dialog-close-aria-successor');
    assert.equal(packet.identity_only, true);
    assert.equal(packet.release_admission_granted, false);
    assert.deepEqual(packet.predecessor, {sha256: API_FORM_FIELD_LABEL_LIFETIME_SHA, bytes: 1167248, members: 550});
    assert.deepEqual(packet.current, {sha256: API_DIALOG_CLOSE_ARIA_SHA, bytes: 1167394, members: 550});
    assert.equal(packet.unchanged_members, 547);
    assert.deepEqual(packet.changed.map(row => row.path), changed);
    assert.equal(files.size, packet.current.members);
    if (packageRoot) verifyExtractedCombinedMembers(files, packageRoot);
    const prior = new Map(files);
    for (const [index, row] of packet.changed.entries()) {
      const path = directory + '/prior-' + (index + 1) + '.gz';
      const compressed = readEvidenceMember(root, path);
      assert.deepEqual(reference(path, compressed), row.predecessor_image);
      const previous = gunzipSync(compressed, {maxOutputLength: 1024 * 1024});
      assert.deepEqual(reference(row.path, previous), row.before);
      assert.deepEqual(reference(row.path, files.get(row.path)), row.after);
      prior.set(row.path, previous);
    }
    assert.equal(verifyFormFieldLabelLifetimeMembers(prior), true);
    verifyDialogMembers(prior, files, packet.source);
    assert.deepEqual(reference(source, readEvidenceMember(root, source)), packet.source.after);
    return true;
  } catch {
    return false;
  }
}

/** Verify the archive, its extraction and the exact prior package members. */
export function qualifyDialogCloseAriaArchive(archive, packageRoot) {
  try {
    assert.ok(Buffer.isBuffer(archive));
    assert.equal(hash(archive), API_DIALOG_CLOSE_ARIA_SHA);
    assert.equal(archive.length, 1167394);
    return verifyDialogCloseAriaMembers(combinedTarMembers(archive, 550), packageRoot);
  } catch {
    return false;
  }
}
