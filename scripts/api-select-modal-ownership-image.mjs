/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {combinedTarMembers, verifyExtractedCombinedMembers} from './api-combined-d70-image.mjs';
import {priorReleasePackageMetadata} from './api-input-harness-contract.mjs';
import {API_DIALOG_INERT_FOCUS_SHA, verifyDialogInertFocusMembers} from './api-dialog-inert-focus-image.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {CYPH_ANIMATION_REEXPORT_TAR_SHA, MENU_LAZY_EXIT_ARCHIVE_BYTES,
  menuLazyExitPredecessor, hasMenuLazyExitImage, cyphAnimationReexportArchiveSize, cyphAnimationReexportPredecessor}
  from './api-menu-lazy-exit-image.mjs';
import {MOTION_API_ARCHIVE_SHA, MOTION_API_ARCHIVE_BYTES,
  pseudoCheckboxMotionPredecessor} from './api-pseudo-checkbox-motion-image.mjs';

export const API_SELECT_MODAL_OWNERSHIP_SHA =
  '3bb3e21401039b3467c9a6ecc4a80d8321c4f5bf31df285b403b0faf22cc9189';
export const API_RC_METADATA_SHA =
  '5ff6b139f302d4c0eac5ab4e0e0ea88fbc560f04433542a50ac3344f77450ca8';
export const SELECT_MODAL_OWNERSHIP_BUNDLE_SHA =
  'd982d8e399e8676c03031bf7a10dc093a4532a9caeef56fc0e5e7f9b56e92973';
export const SELECT_MODAL_OWNERSHIP_SOURCE_SHA =
  '3e7d77991fbef900e0e21feaa6b7a3943fc6cc7bf583bfa19cf60ad83f3367de';

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'compatibility/rc/qualification/api-select-modal-ownership-v1';
const source = 'projects/ngx-material-legacy/legacy-select/internal/select-base.ts';
const bundle = 'fesm2022/ngx-compat-material-legacy-legacy-select.mjs';
const declaration = 'types/ngx-compat-material-legacy-legacy-select.d.ts';
const changed = [bundle, bundle + '.map', declaration + '.map'];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const reference = (path, bytes) => ({path, bytes: bytes.length, sha256: hash(bytes)});

function isSelectModalOwnershipImage(artifactHash) {
  return artifactHash === API_SELECT_MODAL_OWNERSHIP_SHA || artifactHash === API_RC_METADATA_SHA ||
    hasMenuLazyExitImage(artifactHash);
}

export function hasDialogInertFocusImage(artifactHash) {
  return artifactHash === API_DIALOG_INERT_FOCUS_SHA || isSelectModalOwnershipImage(artifactHash);
}

export function selectModalBundleForArtifact(family, artifactHash, predecessorBundle) {
  return family === 'legacy-select' && isSelectModalOwnershipImage(artifactHash)
    ? SELECT_MODAL_OWNERSHIP_BUNDLE_SHA : predecessorBundle;
}

function verifyReleaseMetadata(files) {
  const bytes = files.get('package.json');
  const predecessor = priorReleasePackageMetadata(bytes);
  const release = JSON.parse(readEvidenceMember(root, 'compatibility/library-package-metadata.json'));
  assert.equal(release.description, JSON.parse(bytes).description);
  files.set('package.json', predecessor);
}

function verifySourceMaps(prior, current, sources) {
  const {sourcesContent: oldContents, mappings: oldMappings, ...before} = JSON.parse(prior.get(bundle + '.map'));
  const {sourcesContent: newContents, mappings: newMappings, ...after} = JSON.parse(current.get(bundle + '.map'));
  assert.deepEqual(after, before);
  assert.notEqual(newMappings, oldMappings);
  assert.equal(oldContents.length, before.sources.length);
  assert.equal(newContents.length, before.sources.length);
  const sourceIndex = before.sources.indexOf('../../../' + source);
  assert.ok(sourceIndex >= 0);
  assert.equal(before.sources.lastIndexOf('../../../' + source), sourceIndex);
  assert.deepEqual(reference(source, Buffer.from(oldContents[sourceIndex])), sources.before);
  assert.deepEqual(reference(source, Buffer.from(newContents[sourceIndex])), sources.after);
  newContents[sourceIndex] = oldContents[sourceIndex];
  assert.deepEqual(newContents, oldContents);

  const {mappings: oldTypes, ...oldMap} = JSON.parse(prior.get(declaration + '.map'));
  const {mappings: newTypes, ...newMap} = JSON.parse(current.get(declaration + '.map'));
  assert.deepEqual(newMap, oldMap);
  assert.notEqual(newTypes, oldTypes);
}

/** Verify the Select and release-metadata images against their complete predecessor. */
export function qualifySelectModalOwnershipArchive(archive, packageRoot) {
  try {
    assert.ok(Buffer.isBuffer(archive));
    const artifactHash = hash(archive);
    if (artifactHash === MOTION_API_ARCHIVE_SHA) {
      assert.equal(archive.length, MOTION_API_ARCHIVE_BYTES);
      const files = combinedTarMembers(archive, 550);
      if (packageRoot) verifyExtractedCombinedMembers(files, packageRoot);
      pseudoCheckboxMotionPredecessor(files);
      return true;
    }
    assert.ok(isSelectModalOwnershipImage(artifactHash));
    const cyphArchiveSize = cyphAnimationReexportArchiveSize(artifactHash);
    const menuTiming = hasMenuLazyExitImage(artifactHash);
    const releaseMetadata = menuTiming || artifactHash === API_RC_METADATA_SHA;
    const expectedLength = cyphArchiveSize ??
      (menuTiming ? MENU_LAZY_EXIT_ARCHIVE_BYTES : releaseMetadata ? 1168679 : 1168715);
    assert.equal(archive.length, expectedLength);
    if (cyphArchiveSize !== undefined) {
      const tarball = gunzipSync(archive, {maxOutputLength: 100 * 1024 * 1024});
      assert.equal(hash(tarball), CYPH_ANIMATION_REEXPORT_TAR_SHA);
    }
    const raw = readEvidenceMember(root, directory + '/transition.json');
    assert.equal(hash(raw), 'd5f3dcbb696eff118e458fc39e052911fb969756857d7905896d8b22641f362b');
    const packet = JSON.parse(raw);
    assert.equal(packet.schema_version, 1);
    assert.equal(packet.line, 'main');
    assert.equal(packet.role, 'finite-packed-select-modal-ownership-successor');
    assert.equal(packet.identity_only, true);
    assert.equal(packet.release_admission_granted, false);
    assert.deepEqual(packet.predecessor, {sha256: API_DIALOG_INERT_FOCUS_SHA, bytes: 1168654, members: 550});
    assert.deepEqual(packet.current, {sha256: API_SELECT_MODAL_OWNERSHIP_SHA, bytes: 1168715, members: 550});
    assert.equal(packet.unchanged_members, packet.current.members - changed.length);
    assert.deepEqual(packet.changed.map(row => row.path), changed);
    assert.equal(packet.source.before.path, source);
    assert.equal(packet.source.after.sha256, SELECT_MODAL_OWNERSHIP_SOURCE_SHA);
    assert.deepEqual(reference(source, readEvidenceMember(root, source)), packet.source.after);

    let files = combinedTarMembers(archive, packet.current.members);
    if (packageRoot) verifyExtractedCombinedMembers(files, packageRoot);
    if (cyphArchiveSize !== undefined) files = cyphAnimationReexportPredecessor(files);
    if (menuTiming) files = menuLazyExitPredecessor(files, API_RC_METADATA_SHA);
    if (releaseMetadata) verifyReleaseMetadata(files);
    assert.deepEqual(reference(declaration, files.get(declaration)), packet.unchanged_declaration);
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
    assert.equal(hash(files.get(bundle)), SELECT_MODAL_OWNERSHIP_BUNDLE_SHA);
    assert.equal(verifyDialogInertFocusMembers(prior), true);
    verifySourceMaps(prior, files, packet.source);
    return true;
  } catch {
    return false;
  }
}
