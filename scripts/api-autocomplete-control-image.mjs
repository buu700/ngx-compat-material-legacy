/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {combinedTarMembers, verifyExtractedCombinedMembers} from './api-combined-d70-image.mjs';
import {
  API_COMBINED_FORM_FIELD_PEER_STATE_SHA,
  verifyCombinedFormFieldPeerStateMembers,
} from './api-form-field-peer-state-image.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

export const API_COMBINED_AUTOCOMPLETE_CONTROL_SHA =
  '0948f899d6836280ec7da276c0392a6210d95d66427f6a7a37b467a5b32279b1';
export const AUTOCOMPLETE_CONTROL_BUNDLE_SHA =
  '0d6b72d67d85a6d609ace4ad270de34cbd22a7dd28cde6b8f4edc7c40840c926';
export const AUTOCOMPLETE_CONTROL_MAP_SHA =
  '9d0c70e5999dc8c065d935c19764deecb8323876a937c8f92f352865776ae4f3';
export const AUTOCOMPLETE_CONTROL_SOURCE_SHA =
  '70256b1e4303e423279729a0b6bb65a488fd7891c64087fa92d46dc0bc59289f';
const root = fileURLToPath(new URL('..', import.meta.url));
const directory = join(root, 'compatibility/rc/qualification/api-autocomplete-control-state-v1');
const source = 'projects/ngx-material-legacy/legacy-autocomplete/internal/autocomplete-trigger-base.ts';
const bundle = 'fesm2022/ngx-compat-material-legacy-legacy-autocomplete.mjs';
const declaration = 'types/ngx-compat-material-legacy-legacy-autocomplete.d.ts';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const identity = bytes => ({sha256: digest(bytes), bytes: bytes.length});

function replaceOnce(text, before, after) {
  assert.equal(text.split(before).length, 2);
  return text.replace(before, after);
}

function verifyBundle(old, current) {
  const addedImport = replaceOnce(old.toString(), 'afterNextRender, Optional, Host,',
    'afterNextRender, isWritableSignal, Optional, Host,');
  const changedBody = replaceOnce(addedImport, '            this._formField._control.value = value;',
    [
      '            const control = this._formField._control;',
      '            if (isWritableSignal(control.value)) {',
      '                control.value.set(value);',
      '            }',
      '            else {',
      '                control.value = value;',
      '            }',
    ].join('\n'));
  assert.equal(current.toString(), changedBody);
}

function verifyMaps(prior, current, sourceRef) {
  const {sourcesContent: before, mappings: oldMappings, ...oldMap} = JSON.parse(prior.get(bundle + '.map'));
  const {sourcesContent: after, mappings: newMappings, ...newMap} = JSON.parse(current.get(bundle + '.map'));
  assert.deepEqual(newMap, oldMap);
  assert.notEqual(newMappings, oldMappings);
  assert.equal(before.length, oldMap.sources.length);
  assert.equal(after.length, before.length);
  const indexes = oldMap.sources.map((path, index) => path === '../../../' + source ? index : -1)
    .filter(index => index >= 0);
  assert.equal(indexes.length, 1);
  for (const [index, previous] of before.entries()) {
    const next = after[index];
    if (index === indexes[0]) {
      assert.deepEqual(identity(Buffer.from(previous)), sourceRef.before);
      assert.deepEqual(identity(Buffer.from(next)), sourceRef.after);
    } else {
      assert.equal(next, previous);
    }
  }
  const {mappings: oldTypes, ...oldTypeMap} = JSON.parse(prior.get(declaration + '.map'));
  const {mappings: newTypes, ...newTypeMap} = JSON.parse(current.get(declaration + '.map'));
  assert.deepEqual(newTypeMap, oldTypeMap);
  assert.notEqual(newTypes, oldTypes);
}

export function verifyCombinedAutocompleteControlMembers(members, packageRoot) {
  try {
    const raw = readFileSync(join(directory, 'transition.json'));
    assert.equal(digest(raw), '73ae712bb60c5e1a16bce099cbf553ab6f32d8ca1a6c7f808fbb7231b83e8d31');
    const packet = JSON.parse(raw);
    assert.equal(packet.schema_version, 1);
    assert.equal(packet.role, 'Exact legacy Autocomplete writable control API artifact transition');
    assert.equal(packet.line, 'main');
    assert.equal(packet.source.path, source);
    assert.equal(packet.source_or_artifact_identity_only, true);
    assert.equal(packet.full_release_admission_granted, false);
    assert.equal(packet.predecessor_archive_sha256, API_COMBINED_FORM_FIELD_PEER_STATE_SHA);
    assert.equal(packet.candidate_archive_sha256, API_COMBINED_AUTOCOMPLETE_CONTROL_SHA);
    assert.equal(packet.member_count, 512);
    assert.equal(packet.unchanged_members, 509);
    assert.deepEqual(packet.changes.map(row => row.path), [bundle, bundle + '.map', declaration + '.map']);
    assert.deepEqual(identity(readEvidenceMember(root, source)), packet.source.after);

    assert.equal(members.size, packet.member_count);
    assert.deepEqual(identity(members.get(declaration)), packet.declaration_unchanged);
    const prior = new Map(members);
    for (const {path, before, after, compressed_before: compressed} of packet.changes) {
      const compressedBytes = readFileSync(join(directory, compressed.name));
      assert.deepEqual(identity(compressedBytes), {sha256: compressed.sha256, bytes: compressed.bytes});
      const previous = gunzipSync(compressedBytes, {maxOutputLength: 1024 * 1024});
      assert.deepEqual(identity(previous), before);
      assert.deepEqual(identity(members.get(path)), after);
      prior.set(path, previous);
    }
    assert.ok(verifyCombinedFormFieldPeerStateMembers(prior));
    verifyBundle(prior.get(bundle), members.get(bundle));
    verifyMaps(prior, members, packet.source);
    if (packageRoot) verifyExtractedCombinedMembers(members, packageRoot);
    assert.deepEqual(identity(readEvidenceMember(root, source)), packet.source.after);
    return true;
  } catch {
    return false;
  }
}

export function qualifyCombinedAutocompleteControlArchive(archive, packageRoot) {
  try {
    assert.ok(Buffer.isBuffer(archive));
    assert.equal(digest(archive), API_COMBINED_AUTOCOMPLETE_CONTROL_SHA);
    return verifyCombinedAutocompleteControlMembers(combinedTarMembers(archive), packageRoot);
  } catch {
    return false;
  }
}
