/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

export const API_MENU_LAZY_EXIT_SHA =
  '04d4c0ae89d09937efc765de4b7a7bdd10ebdabd61301fe6ed88403d4234602f';
export const MENU_LAZY_EXIT_ARCHIVE_BYTES = 1169068;
export const MENU_LAZY_EXIT_BUNDLE_SHA =
  'a945cf5ff9665e337dbcabbbb899e289fb9baa77595b90b2d34fd3d26aad583c';
export const MENU_DECLARATION = 'types/ngx-compat-material-legacy-legacy-menu.d.ts';
export const MENU_PRIOR_DECLARATION_SHA =
  'b4a2b1f9ee08d6efb047d2a8a1622c9d112d66de44ba693dd8cf3862c291c88a';
export const MENU_LAZY_EXIT_DECLARATION_SHA =
  '3ca5ca4fe7b8a80f8c36acc8366c19c9332c22765b3dc0ce947c562323b25b8a';

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'compatibility/rc/qualification/api-menu-lazy-exit-timing-v1';
const source = 'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts';
const bundle = 'fesm2022/ngx-compat-material-legacy-legacy-menu.mjs';
const changed = [bundle, bundle + '.map', MENU_DECLARATION, MENU_DECLARATION + '.map'];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const reference = (path, bytes) => ({path, sha256: hash(bytes), bytes: bytes.length});

function verifyMaps(before, after, sources) {
  const {sourcesContent: oldContents, mappings: oldMappings, ...oldMetadata} =
    JSON.parse(before.get(bundle + '.map'));
  const {sourcesContent: newContents, mappings: newMappings, ...newMetadata} =
    JSON.parse(after.get(bundle + '.map'));
  assert.deepEqual(newMetadata, oldMetadata);
  assert.notEqual(newMappings, oldMappings);
  const sourcePath = '../../../' + source;
  const index = oldMetadata.sources.indexOf(sourcePath);
  assert.ok(index >= 0);
  assert.equal(oldMetadata.sources.lastIndexOf(sourcePath), index);
  assert.equal(oldContents.length, oldMetadata.sources.length);
  assert.equal(newContents.length, oldContents.length);
  assert.deepEqual(reference(source, Buffer.from(oldContents[index])), sources.before);
  assert.deepEqual(reference(source, Buffer.from(newContents[index])), sources.after);
  newContents[index] = oldContents[index];
  assert.deepEqual(newContents, oldContents);

  const {mappings: oldTypes, ...oldMap} = JSON.parse(before.get(MENU_DECLARATION + '.map'));
  const {mappings: newTypes, ...newMap} = JSON.parse(after.get(MENU_DECLARATION + '.map'));
  assert.deepEqual(newMap, oldMap);
  assert.notEqual(newTypes, oldTypes);
}

/** Recover the predecessor file set for full release-metadata image validation. */
export function menuLazyExitPredecessor(files, metadataSha) {
  const raw = readEvidenceMember(root, directory + '/transition.json');
  assert.equal(hash(raw), 'a9742793b2508e027df72231651d9f21ddfa5eaccc9b187473698f03ad17502d');
  const packet = JSON.parse(raw);
  assert.equal(packet.schema_version, 1);
  assert.equal(packet.line, 'main');
  assert.equal(packet.role, 'finite-packed-menu-lazy-exit-timing-successor');
  assert.equal(packet.identity_only, true);
  assert.equal(packet.release_admission_granted, false);
  assert.deepEqual(packet.predecessor, {sha256: metadataSha, bytes: 1168679, members: 550});
  assert.deepEqual(packet.current, {sha256: API_MENU_LAZY_EXIT_SHA, bytes: MENU_LAZY_EXIT_ARCHIVE_BYTES, members: 550});
  assert.equal(packet.unchanged_members, files.size - changed.length);
  assert.deepEqual(packet.changed.map(row => row.path), changed);
  assert.deepEqual(reference(source, readEvidenceMember(root, source)), packet.source.after);
  const prior = new Map(files);
  for (const [index, row] of packet.changed.entries()) {
    const path = directory + '/prior-' + (index + 1) + '.gz';
    const compressed = readEvidenceMember(root, path);
    assert.deepEqual(reference(path, compressed), row.predecessor_image);
    const bytes = gunzipSync(compressed, {maxOutputLength: 1024 * 1024});
    assert.deepEqual(reference(row.path, bytes), row.before);
    assert.deepEqual(reference(row.path, files.get(row.path)), row.after);
    prior.set(row.path, bytes);
  }
  const original = prior.get(MENU_DECLARATION);
  const current = files.get(MENU_DECLARATION);
  assert.equal(hash(original), MENU_PRIOR_DECLARATION_SHA);
  assert.equal(hash(current), MENU_LAZY_EXIT_DECLARATION_SHA);
  const anchor = '    private _destroyMenu;\n';
  assert.equal(original.toString().split(anchor).length, 2);
  assert.equal(current.toString(), original.toString().replace(anchor, anchor + '    private _finishMenuExit;\n'));
  verifyMaps(prior, files, packet.source);
  return prior;
}
