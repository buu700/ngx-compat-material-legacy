/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import {lifecycleImage} from './api-main-lifecycle-image.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {isDeepStrictEqual} from 'node:util';
import {combinedTarMembers, isAutocompleteControlApiArtifact, verifyExtractedCombinedMembers} from './api-combined-d70-image.mjs';
import {API_COMBINED_TOOLTIP_ROUTING_SHA, verifyCombinedTooltipRoutingMembers} from
  './api-combined-pseudo-disabled-image.mjs';
import {currentMainFormFieldPeerStateSource} from './current-main-form-field-peer-state-source.mjs';
import {
  API_FORM_FIELD_LABEL_LIFETIME_SHA, LABEL_LIFETIME_BUNDLE_SHA,
  LABEL_LIFETIME_MAP_SHA, LABEL_LIFETIME_SOURCE_SHA,
} from './api-form-field-label-lifetime-image.mjs';
import {API_DIALOG_CLOSE_ARIA_SHA} from './api-dialog-close-aria-image.mjs';
import {hasDialogInertFocusImage} from './api-select-modal-ownership-image.mjs';

export const API_COMBINED_FORM_FIELD_PEER_STATE_SHA =
  '2ee8c6cc4c85034def2071a2b345b50dd9dcc594ddc6d6549522142ec01bab7e';
export const FORM_FIELD_PEER_BUNDLE_SHA =
  '56d33378d13033d0a2b7588dc40141ef9b5d04685cd08b8f3814805f70d7de29';
export const FORM_FIELD_PEER_MAP_SHA =
  '53412925c4b56ed393ac6154a670d90800090934a256554569dd28120e66346e';
export const FORM_FIELD_PEER_DECLARATION_SHA =
  '721dd56b219aa13310d1d9e879e4621c082ce18ecc5a69f2b07e5739335abc56';
export const FORM_FIELD_PEER_SOURCE_SHA =
  '7fe6a5df75c3b8e48a1d3fc81fb0dccd22af8cf215c14e66fe7fbb3b096d99aa';
const root = fileURLToPath(new URL('..', import.meta.url));
const directory = join(root, 'compatibility/rc/qualification/api-form-field-peer-state-v1');
const bundle = 'fesm2022/ngx-compat-material-legacy-legacy-form-field.mjs';
const declaration = 'types/ngx-compat-material-legacy-legacy-form-field.d.ts';
const changed = [bundle, bundle + '.map', declaration, declaration + '.map'];
const product = [
  'projects/ngx-material-legacy/legacy-form-field/form-field.ts',
  'projects/ngx-material-legacy/legacy-form-field/form-field.html',
];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const identity = bytes => ({sha256: hash(bytes), bytes: bytes.length});

function insertOnce(text, anchor, replacement) {
  assert.equal(text.split(anchor).length, 2);
  return text.replace(anchor, replacement);
}

function verifyDeclarations(before, after) {
  let expected = before.toString();
  expected = insertOnce(expected, "NgZone, Injector } from '@angular/core';",
    "NgZone, Injector, Signal } from '@angular/core';");
  expected = insertOnce(expected, '    private _stateChanges;\n',
    '    private _stateChanges;\n    private _controlDescriptionEffect;\n');
  const anchor = '    _hasLabel(): boolean;\n';
  expected = insertOnce(expected, anchor, anchor +
    '    /** Newer peers allow controls to expose their state as signals. */\n' +
    '    protected _readControlValue<T>(value: T | Signal<T>): T;\n');
  assert.equal(after.toString(), expected);
}

function verifyMaps(before, after, fieldSource) {
  const oldMap = JSON.parse(before.get(bundle + '.map'));
  const newMap = JSON.parse(after.get(bundle + '.map'));
  const {sourcesContent: oldSources, mappings: oldMappings, ...oldMetadata} = oldMap;
  const {sourcesContent: newSources, mappings: newMappings, ...newMetadata} = newMap;
  assert.deepEqual(newMetadata, oldMetadata);
  assert.notEqual(newMappings, oldMappings);
  assert.equal(oldSources.length, oldMap.sources.length);
  assert.equal(newSources.length, oldSources.length);
  const touched = [];
  for (const [index, relative] of oldMap.sources.entries()) {
    if (oldSources[index] === newSources[index]) continue;
    const path = product.find(path => relative === '../../../' + path);
    assert.ok(path, 'unexpected updated Form Field source map input');
    const transition = fieldSource.getTransition(path);
    assert.deepEqual(identity(Buffer.from(oldSources[index])),
      {sha256: transition.before.sha256, bytes: transition.before.bytes});
    assert.deepEqual(identity(Buffer.from(newSources[index])),
      {sha256: transition.after.sha256, bytes: transition.after.bytes});
    touched.push(path);
  }
  assert.deepEqual(touched.sort(), [...product].sort());
  const {mappings: oldDeclarationMappings, ...oldDeclaration} = JSON.parse(before.get(declaration + '.map'));
  const {mappings: newDeclarationMappings, ...newDeclaration} = JSON.parse(after.get(declaration + '.map'));
  assert.deepEqual(newDeclaration, oldDeclaration);
  assert.notEqual(newDeclarationMappings, oldDeclarationMappings);
}

export function isFormFieldPeerStateArtifact(sha256) {
  return sha256 === API_COMBINED_FORM_FIELD_PEER_STATE_SHA ||
    isAutocompleteControlApiArtifact(sha256);
}

export function formFieldPeerArtifactImage(sha256) {
  const image = lifecycleImage(sha256, 'form-field');
  if (image) return image;
  if (sha256 === API_FORM_FIELD_LABEL_LIFETIME_SHA || sha256 === API_DIALOG_CLOSE_ARIA_SHA ||
      hasDialogInertFocusImage(sha256)) {
    return {bundle: LABEL_LIFETIME_BUNDLE_SHA, sourceMap: LABEL_LIFETIME_MAP_SHA,
      source: LABEL_LIFETIME_SOURCE_SHA};
  }
  return {bundle: FORM_FIELD_PEER_BUNDLE_SHA, sourceMap: FORM_FIELD_PEER_MAP_SHA,
    source: FORM_FIELD_PEER_SOURCE_SHA};
}

/** Compare an already authenticated current package closure with its predecessor. */
export function normalizeFormFieldPeerStateRows(rows, subject, {required = false} = {}) {
  if (!isFormFieldPeerStateArtifact(subject?.artifact_sha256)) return rows;
  assert.equal(subject.form_field_peer_state_predecessor_sha256, API_COMBINED_TOOLTIP_ROUTING_SHA);
  const member = {
    package: '@ngx-compat/material-legacy',
    version: '22.0.0-rc.0',
    package_sha256: '252144295470393ba5cd56ee0fc3ead5d63e84a49e15139fad7bf4d8fbe8ff93',
    path: declaration,
  };
  const matches = rows.filter(row => row.package === member.package && row.path === member.path);
  if (!matches.length && !required) return rows;
  assert.equal(matches.length, 1);
  assert.ok(isDeepStrictEqual(matches[0], {...member, bytes: 16217, sha256: FORM_FIELD_PEER_DECLARATION_SHA}));
  return rows.map(row => row === matches[0] ? {...member, bytes: 16037,
    sha256: 'dc344ae48c84272a89a404bc1170af22f1849086261b4a9c1da2a0f5955f0ac3'} : row);
}

export function verifyCombinedFormFieldPeerStateMembers(files, packageRoot) {
  try {
    const raw = readFileSync(join(directory, 'transition.json'));
    assert.equal(hash(raw), 'f2322fea6d122d408a6c768700262d13e008c67d83de8c53418a48ca43c23995');
    const packet = JSON.parse(raw);
    assert.equal(packet.role, 'Exact Form Field peer-state API artifact transition');
    assert.equal(packet.schema_version, 1);
    assert.equal(packet.line, 'main');
    assert.equal(packet.source_commit, 'fb4395c867538ab9bbe01c4b7eaf00b77008d49a');
    assert.equal(packet.predecessor_archive_sha256, API_COMBINED_TOOLTIP_ROUTING_SHA);
    assert.equal(packet.candidate_archive_sha256, API_COMBINED_FORM_FIELD_PEER_STATE_SHA);
    assert.equal(packet.member_count, 512);
    assert.equal(packet.unchanged_members, 508);
    assert.equal(packet.source_or_artifact_identity_only, true);
    assert.equal(packet.full_release_admission_granted, false);
    assert.deepEqual(packet.changes.map(row => row.path), changed);

    assert.equal(files.size, packet.member_count);
    const prior = new Map(files);
    for (const row of packet.changes) {
      const packedBefore = readFileSync(join(directory, row.compressed_before.name));
      assert.deepEqual(identity(packedBefore), {sha256: row.compressed_before.sha256,
        bytes: row.compressed_before.bytes});
      const before = gunzipSync(packedBefore, {maxOutputLength: 1024 * 1024});
      assert.deepEqual(identity(before), row.before);
      assert.deepEqual(identity(files.get(row.path)), row.after);
      prior.set(row.path, before);
    }
    assert.ok(verifyCombinedTooltipRoutingMembers(prior));
    const fieldSource = currentMainFormFieldPeerStateSource(root);
    verifyDeclarations(prior.get(declaration), files.get(declaration));
    verifyMaps(prior, files, fieldSource);
    if (packageRoot) verifyExtractedCombinedMembers(files, packageRoot);
    fieldSource.assertPhysical();
    return true;
  } catch {
    return false;
  }
}

export function qualifyCombinedFormFieldPeerStateArchive(archive, packageRoot) {
  try {
    return Buffer.isBuffer(archive) && hash(archive) === API_COMBINED_FORM_FIELD_PEER_STATE_SHA &&
      verifyCombinedFormFieldPeerStateMembers(combinedTarMembers(archive), packageRoot);
  } catch {
    return false;
  }
}
