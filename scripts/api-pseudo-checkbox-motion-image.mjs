/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

export const MOTION_API_ARCHIVE_SHA = '6e9348dbcf822c62bb821549617bd0e966853616bbe5013c3389cf9f9c3a6469';
export const MOTION_API_ARCHIVE_BYTES = 1169087;
export const MOTION_API_PREDECESSOR_SHA = '05239404107a9ed83656386bd1949272f625e2d1862b389a23febe0d1d993452';
export const MOTION_CORE_BUNDLE_SHA = '9976b2c6fc3c42e30e6b69a5a4228fe29c540e32e9e2063a98eede2adb962f47';
export const MOTION_CORE_DECLARATION = Object.freeze({
  sha256: '06b5102ebfbe79b30594ef8bd3ce671a3fbf07c135c60c987fe1d1be9ced48a9', bytes: 36776,
});
export const MOTION_PSEUDO_CONSTRUCTOR_SHA = 'd3bd036b3d694ef6e594ccb86ad69831f8d83861d86d0d71807ed3717a179565';
export const MOTION_HELPER_HASHES = Object.freeze([
  '240ed3f985de1f5836c45105909f6eea9b795217f501ddfa3ae50996ddf60527',
  '47435ec2d211f8275f59bed224aa261438de6380d0c4dd44ae7846321520a13c',
  '4b206f01ce7468d370352ec69f82d07f282775b3bc303318a0b3bfb5aaade126',
]);

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = 'compatibility/rc/qualification/api-pseudo-checkbox-motion-v1';
const bundle = 'fesm2022/ngx-compat-material-legacy-legacy-core.mjs';
const declaration = 'types/ngx-compat-material-legacy-legacy-core.d.ts';
const read = path => readEvidenceMember(root, path);
const identity = bytes => ({sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length});

export function pseudoCheckboxMotionDeclaration(before) {
  let output = before.toString();
  for (const [old, replacement] of [
    ['    private _diAnimationsDisabled;', '    private readonly _ambientAnimationsDisabled;'],
    ['declare function getLegacyAnimationsState():', 'declare function getLegacyAnimationsState(includeModeToken?: boolean):'],
    ['declare function legacyAnimationsDisabled():', 'declare function legacyAnimationsDisabled(includeModeToken?: boolean):'],
  ]) {
    assert.equal(output.split(old).length, 2);
    output = output.replace(old, replacement);
  }
  return Buffer.from(output);
}

export function pseudoCheckboxMotionPredecessor(files) {
  const raw = read(directory + '/transition.json');
  assert.deepEqual(identity(raw), {sha256: 'a418e99c44f72ba09804a3a01d5f47f1471ed94cfa9f739901ca7ccb77111c07', bytes: 3607});
  const packet = JSON.parse(raw);
  assert.equal(packet.schema_version, 1);
  assert.equal(packet.line, 'main');
  assert.equal(packet.role, 'finite-packed-pseudo-checkbox-motion-successor');
  assert.equal(packet.identity_only, true);
  assert.equal(packet.release_admission_granted, false);
  assert.equal(packet.predecessor.sha256, MOTION_API_PREDECESSOR_SHA);
  assert.equal(packet.current.sha256, MOTION_API_ARCHIVE_SHA);
  assert.equal(packet.current.bytes, MOTION_API_ARCHIVE_BYTES);
  assert.equal(files.size, packet.current.members);
  assert.equal(packet.current.members, packet.predecessor.members);
  assert.deepEqual(packet.changed.map(row => row.path), [bundle, bundle + '.map', declaration, declaration + '.map']);
  assert.equal(packet.unchanged_members, files.size - packet.changed.length);
  const predecessor = new Map(files);
  for (const {path, before, after, predecessor_image: image} of packet.changed) {
    const compressed = read(directory + '/' + image.path);
    assert.deepEqual(identity(compressed), {sha256: image.sha256, bytes: image.bytes});
    const prior = gunzipSync(compressed, {maxOutputLength: 1024 * 1024});
    assert.deepEqual(identity(prior), before);
    assert.deepEqual(identity(files.get(path)), after);
    predecessor.set(path, prior);
  }
  assert.deepEqual(pseudoCheckboxMotionDeclaration(predecessor.get(declaration)), files.get(declaration));
  const {sourcesContent: oldContents, mappings: oldMappings, ...oldMap} = JSON.parse(predecessor.get(bundle + '.map'));
  const {sourcesContent: newContents, mappings: newMappings, ...newMap} = JSON.parse(files.get(bundle + '.map'));
  assert.deepEqual(newMap, oldMap);
  assert.notEqual(newMappings, oldMappings);
  assert.equal(oldContents.length, oldMap.sources.length);
  assert.equal(newContents.length, oldContents.length);
  for (const {path, before, after} of packet.source) {
    const source = '../../../' + path;
    const index = oldMap.sources.indexOf(source);
    assert.ok(index >= 0);
    assert.equal(index, oldMap.sources.lastIndexOf(source));
    assert.deepEqual(identity(Buffer.from(oldContents[index])), before);
    assert.deepEqual(identity(Buffer.from(newContents[index])), after);
    assert.deepEqual(identity(read(path)), after);
    newContents[index] = oldContents[index];
  }
  assert.deepEqual(newContents, oldContents);
  const fingerprint = createHash('sha256');
  for (const path of [...predecessor.keys()].sort()) {
    const ref = identity(predecessor.get(path));
    fingerprint.update(path + '\0' + ref.sha256 + '\0' + ref.bytes + '\n');
  }
  assert.equal(fingerprint.digest('hex'), packet.predecessor.member_fingerprint);
  return predecessor;
}
