/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {MOTION_API_ARCHIVE_SHA} from './api-pseudo-checkbox-motion-image.mjs';

export const API_MENU_LAZY_EXIT_SHA =
  '04d4c0ae89d09937efc765de4b7a7bdd10ebdabd61301fe6ed88403d4234602f';
export const MENU_LAZY_EXIT_ARCHIVE_BYTES = 1169068;
export const API_CYPH_ANIMATION_REEXPORT_SHA =
  '8590a41f17bd2ff63600be46bf1e8ad413e7bac332475612c14114452fdcfce2';
export const CYPH_ANIMATION_REEXPORT_ARCHIVE_BYTES = 1167293;
export const CYPH_ANIMATION_REEXPORT_TAR_SHA =
  '6bf133d67fdcfc17ef6579d50dea01a73932cd12e71a63129aa5477227f554a4';
// The publisher's pinned Node binary and the retained build use different zlib
// implementations. Both known gzip streams contain byte-identical tar data.
const cyphAnimationReexportArchives = new Map([
  [API_CYPH_ANIMATION_REEXPORT_SHA, CYPH_ANIMATION_REEXPORT_ARCHIVE_BYTES],
  ['05239404107a9ed83656386bd1949272f625e2d1862b389a23febe0d1d993452', 1169220],
]);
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

export function hasMenuLazyExitImage(artifactHash) {
  return artifactHash === API_MENU_LAZY_EXIT_SHA || artifactHash === MOTION_API_ARCHIVE_SHA ||
    cyphAnimationReexportArchives.has(artifactHash);
}

export function cyphAnimationReexportArchiveSize(artifactHash) {
  return cyphAnimationReexportArchives.get(artifactHash);
}

/** Restore only the earlier schematic for the complete predecessor check. */
export function cyphAnimationReexportPredecessor(files) {
  const raw = readEvidenceMember(root, 'compatibility/rc/qualification/api-cyph-animation-reexport-v1/transition.json');
  assert.equal(hash(raw), '192c55fd30d36731cdbdde883cae15dad5b43e0c5dbd7ee15e0c97aa2beed190');
  const packet = JSON.parse(raw);
  assert.equal(packet.schema_version, 1);
  assert.equal(packet.line, 'main');
  assert.equal(packet.role, 'finite-packed-cyph-animation-schematic-successor');
  assert.equal(packet.identity_only, true);
  assert.equal(packet.release_admission_granted, false);
  assert.deepEqual(packet.predecessor, {sha256: API_MENU_LAZY_EXIT_SHA, bytes: MENU_LAZY_EXIT_ARCHIVE_BYTES, members: 550});
  assert.deepEqual(packet.current, {sha256: API_CYPH_ANIMATION_REEXPORT_SHA,
    bytes: CYPH_ANIMATION_REEXPORT_ARCHIVE_BYTES, members: 550});
  assert.equal(files.size, packet.current.members);
  assert.equal(packet.unchanged_members, files.size - 1);
  const member = 'schematics/migrate-legacy/ts-rewrite.js';
  const sourcePath = 'projects/ngx-material-legacy/' + member;
  assert.equal(packet.archive_member, member);
  assert.equal(packet.source.path, sourcePath);
  const git = (...args) => execFileSync('git', ['--no-replace-objects','-c','gc.auto=0',...args],
    {cwd:root,env:{...process.env,GIT_NO_LAZY_FETCH:'1'}});
  const {commit, parent, before, after} = packet.source;
  assert.equal(git('rev-list','--parents','-n','1',commit).toString().trim(), commit + ' ' + parent);
  git('merge-base','--is-ancestor',commit,'HEAD');
  const prior = git('show',parent + ':' + sourcePath);
  const current = readEvidenceMember(root, sourcePath);
  assert.deepEqual({sha256:hash(prior),bytes:prior.length}, before);
  assert.deepEqual({sha256:hash(current),bytes:current.length}, after);
  assert.ok(git('show',commit + ':' + sourcePath).equals(current));
  assert.ok(files.get(member)?.equals(current));
  return new Map(files).set(member, prior);
}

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
