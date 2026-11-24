/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {combinedTarMembers, verifyExtractedCombinedMembers} from './api-combined-d70-image.mjs';
import {API_DIALOG_CLOSE_ARIA_SHA, verifyDialogCloseAriaMembers} from './api-dialog-close-aria-image.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

export const API_DIALOG_INERT_FOCUS_SHA =
  'fc9f7e8a60d98ada49e069d26db33ab4ccf8b94e82bdcc4eabc7b52bdd4efe10';
export const DIALOG_INERT_FOCUS_IMAGE = Object.freeze({
  bundle: '5758f438d77fb9c541ed2819e793e4d9d12faa09c7cd9bcae7e7c08424b63716',
  sourceMap: '0f355998df4ce51028abd4e2ce6abb93af79275d6e7b72f9f8df0107b30dc046',
});
export const DIALOG_INERT_FOCUS_SOURCES = Object.freeze({
  'internal/dialog-container-base.ts': Object.freeze({
    before: '1e48dbcc48eb84b84f7721802d9d2d52549b5efe3fb1662c2f5045fd7a7c3c8e',
    after: '9108cc71d86cbcf207886d99259dbc4ac8c7766d02305d19641da3f52a9f4bd8',
  }),
  'internal/dialog-initial-focus.ts': Object.freeze({
    before: 'c63b9af0076ce1ae261c0e8529b4c0f496c2b42b3b6edf1e270b3217fdea44e1',
    after: 'f76cb1c58f73a4c00d57f6e92278e339dd1739e4f27a794790a8e74f8c0bec0f',
  }),
});

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'compatibility/rc/qualification/api-dialog-inert-focus-v1';
const sourcePaths = [
  'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts',
  'projects/ngx-material-legacy/legacy-dialog/internal/dialog-initial-focus.ts',
];
const bundle = 'fesm2022/ngx-compat-material-legacy-legacy-dialog.mjs';
const declaration = 'types/ngx-compat-material-legacy-legacy-dialog.d.ts';
const changed = [bundle, bundle + '.map', declaration, declaration + '.map'];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const reference = (path, bytes) => ({path, sha256: hash(bytes), bytes: bytes.length});

function replaceOnce(text, before, after) {
  assert.equal(text.split(before).length, 2);
  return text.replace(before, after);
}

function verifyBundle(before, after) {
  const prior = before.get(bundle).toString();
  let current = after.get(bundle).toString();
  const factory = /^\/\*\* Apply the current CDK inert rule[^\n]*\nfunction legacyDialogFocusTrapFactory\([\s\S]+?^}\n/m.exec(current);
  assert.ok(factory);
  const effectiveFactory = /^    _effectiveFocusTrapFactory\(\) \{[\s\S]+?^    }\n/m.exec(current);
  assert.ok(effectiveFactory);
  current = replaceOnce(current, factory[0], '');
  current = replaceOnce(current, effectiveFactory[0], '');
  current = replaceOnce(current,
    "import { FocusTrapFactory, InteractivityChecker, FocusTrap } from '@angular/cdk/a11y';\n", '');
  current = replaceOnce(current,
    'this._effectiveFocusTrapFactory().create(this._elementRef.nativeElement)',
    'this._focusTrapFactory.create(this._elementRef.nativeElement)');
  current = replaceOnce(current, 'factory: this._effectiveFocusTrapFactory(),', 'factory: this._focusTrapFactory,');
  assert.equal(current, prior);
}

function verifySourceMaps(before, after, sources) {
  const {sourcesContent: oldContents, mappings: oldMappings, ...prior} = JSON.parse(before.get(bundle + '.map'));
  const {sourcesContent: newContents, mappings: newMappings, ...current} = JSON.parse(after.get(bundle + '.map'));
  assert.deepEqual(current, prior);
  assert.notEqual(newMappings, oldMappings);
  assert.equal(oldContents.length, prior.sources.length);
  assert.equal(newContents.length, prior.sources.length);
  const mapped = new Set();
  for (const [index, path] of prior.sources.entries()) {
    const source = sources.find(candidate => path === '../../../' + candidate.before.path);
    if (source) {
      assert.ok(!mapped.has(path));
      mapped.add(path);
      assert.deepEqual(reference(source.before.path, Buffer.from(oldContents[index])), source.before);
      assert.deepEqual(reference(source.after.path, Buffer.from(newContents[index])), source.after);
    } else {
      assert.equal(newContents[index], oldContents[index]);
    }
  }
  assert.equal(mapped.size, sourcePaths.length);

  const oldDeclaration = before.get(declaration).toString();
  const newDeclaration = after.get(declaration).toString();
  assert.equal(replaceOnce(newDeclaration, '    private _effectiveFocusTrapFactory;\n', ''), oldDeclaration);
  const {mappings: oldTypes, ...oldMap} = JSON.parse(before.get(declaration + '.map'));
  const {mappings: newTypes, ...newMap} = JSON.parse(after.get(declaration + '.map'));
  assert.deepEqual(newMap, oldMap);
  assert.notEqual(newTypes, oldTypes);
}

/** Verify a complete member set and its transition from the qualified close-control image. */
export function verifyDialogInertFocusMembers(files) {
  try {
    const raw = readEvidenceMember(root, directory + '/transition.json');
    assert.equal(hash(raw), '9b4af26811095c4ec5e64965da019785f7b640e019274e4b5ca85d0fcdf1868b');
    const packet = JSON.parse(raw);
    assert.equal(packet.schema_version, 1);
    assert.equal(packet.line, 'main');
    assert.equal(packet.role, 'finite-packed-dialog-inert-focus-successor');
    assert.equal(packet.identity_only, true);
    assert.equal(packet.release_admission_granted, false);
    assert.deepEqual(packet.predecessor, {sha256: API_DIALOG_CLOSE_ARIA_SHA, bytes: 1167394, members: 550});
    assert.deepEqual(packet.current, {sha256: API_DIALOG_INERT_FOCUS_SHA, bytes: 1168654, members: 550});
    assert.deepEqual(packet.changed.map(row => row.path), changed);
    assert.equal(packet.unchanged_members, packet.current.members - changed.length);
    assert.deepEqual(packet.sources.map(row => row.before.path), sourcePaths);
    for (const [index, path] of sourcePaths.entries()) {
      const {before, after} = packet.sources[index];
      const expected = DIALOG_INERT_FOCUS_SOURCES[path.split('/legacy-dialog/')[1]];
      assert.equal(before.sha256, expected.before);
      assert.equal(after.sha256, expected.after);
      assert.deepEqual(reference(path, readEvidenceMember(root, path)), after);
    }

    assert.equal(files.size, packet.current.members);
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
    assert.equal(verifyDialogCloseAriaMembers(prior), true);
    verifyBundle(prior, files);
    verifySourceMaps(prior, files, packet.sources);
    return true;
  } catch {
    return false;
  }
}

export function qualifyDialogInertFocusArchive(archive, packageRoot) {
  try {
    assert.ok(Buffer.isBuffer(archive));
    assert.equal(hash(archive), API_DIALOG_INERT_FOCUS_SHA);
    assert.equal(archive.length, 1168654);
    const files = combinedTarMembers(archive, 550);
    if (packageRoot) verifyExtractedCombinedMembers(files, packageRoot);
    return verifyDialogInertFocusMembers(files);
  } catch {
    return false;
  }
}
