/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

const motionArchiveSha = '6e9348dbcf822c62bb821549617bd0e966853616bbe5013c3389cf9f9c3a6469';
const motionArchiveBytes = 1169087;
export const MOTION_API_ARCHIVE_SHA = '86f80665b92624dc20996d6a40e27994013ff54f13ade35db7851b21719ef0e4';
export const MOTION_API_ARCHIVE_BYTES = 1175942;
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


// Recover the complete earlier package before following the motion and migration
// history. Only maps, four implementation bundles and eight ordinary styles changed.
function lifecyclePredecessor(files, git) {
  const prior = '656409dc465f24ab15d09149ddf6480b78b25254';
  const current = '665d4f2b3f907b9a94508c5bdce253afa9a22751';
  const base = 'compatibility/rc/qualification/api-main-lifecycle-v1/';
  const bytes = read(base + 'members.json');
  assert.deepEqual(identity(bytes), {sha256: '6eae8d6eac6b0e1a763f7ec45a4f6081db61890cf244a85d4ec5cadc6e9ce56a', bytes: 8474});
  const update = JSON.parse(bytes);
  assert.equal(update.line, 'main');
  assert.equal(update.previous, 'd083df97480eee367e5414ec8eeb854925c9791557cdbee14e97d0cacff8c369');
  assert.equal(update.current, MOTION_API_ARCHIVE_SHA);
  assert.equal(update.changes.length, 18);
  assert.equal(new Set(update.changes.map(row => row.path)).size, 18);
  const before = new Map(files);
  const symbols = {
    autocomplete: 'legacy-autocomplete/internal/after-legacy-render.ts',
    'form-field': 'legacy-form-field/form-field.ts',
    menu: 'legacy-menu/menu.html',
    tabs: 'legacy-tabs/internal/tab-body-base.ts',
  };
  for (const row of update.changes) {
    const next = files.get(row.path);
    assert.deepEqual(identity(next), row.after);
    let original;
    if (row.path.endsWith('.scss')) {
      const path = 'projects/ngx-material-legacy/' + row.path;
      original = git('show', prior + ':' + path);
      assert.ok(next.equals(git('show', current + ':' + path)) && next.equals(read(path)));
    } else {
      assert.ok(row.path.endsWith('.mjs') || row.path.endsWith('.map'));
      const compressed = read(base + row.image.path);
      assert.deepEqual(identity(compressed), {bytes: row.image.bytes, sha256: row.image.sha256});
      original = gunzipSync(compressed, {maxOutputLength: 1024 * 1024});
    }
    assert.deepEqual(identity(original), row.before);
    before.set(row.path, original);
  }
  for (const [family, path] of Object.entries(symbols)) {
    const name = 'fesm2022/ngx-compat-material-legacy-legacy-' + family + '.mjs.map';
    const oldMap = JSON.parse(before.get(name));
    const nextMap = JSON.parse(files.get(name));
    const sourcePath = 'projects/ngx-material-legacy/' + path;
    const source = '../../../' + sourcePath;
    assert.deepEqual(nextMap.sources, oldMap.sources);
    const index = nextMap.sources.indexOf(source);
    assert.ok(index >= 0 && nextMap.sources.lastIndexOf(source) === index);
    const content = Buffer.from(nextMap.sourcesContent[index]);
    assert.ok(content.equals(git('show', current + ':' + sourcePath)) && content.equals(read(sourcePath)));
    assert.ok(Buffer.from(oldMap.sourcesContent[index]).equals(git('show', prior + ':' + sourcePath)));
    nextMap.sourcesContent[index] = oldMap.sourcesContent[index];
    assert.deepEqual(nextMap.sourcesContent, oldMap.sourcesContent);
  }
  return before;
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
  assert.equal(packet.current.sha256, motionArchiveSha);
  assert.equal(packet.current.bytes, motionArchiveBytes);
  assert.equal(files.size, packet.current.members);
  assert.equal(packet.current.members, packet.predecessor.members);
  assert.deepEqual(packet.changed.map(row => row.path), [bundle, bundle + '.map', declaration, declaration + '.map']);
  assert.equal(packet.unchanged_members, files.size - packet.changed.length);
  // Reconstruct only the two schematic members that changed. All other
  // members remain subject to the original complete package fingerprint.
  const original = 'f35c17a7922990cd0190a406b620cb61e791e210';
  const importFix = 'e62908f76852326814154767baf41924c4f13f62';
  const migration = '96e4b0fdf7818d38e67611324ddf38e67c7ef1a5';
  const sassReview = '181b5da8ec4c901a45a1cda656b073e888ee6be9';
  const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {
    cwd: root, env: {...process.env, GIT_NO_LAZY_FETCH: '1'},
  });
  assert.equal(git('rev-list', '--parents', '-n', '1', importFix).toString().trim(), importFix + ' ' + original);
  git('merge-base', '--is-ancestor', migration, 'HEAD');
  const predecessor = lifecyclePredecessor(files, git);
  for (const [name, history] of [
    ['ts-rewrite.js', [importFix, migration]],
    ['sass-rewrite.js', [migration, sassReview]],
  ]) {
    const member = 'schematics/migrate-legacy/' + name;
    const source = 'projects/ngx-material-legacy/' + member;
    assert.deepEqual(git('log', '--reverse', '--format=%H', original + '..HEAD', '--', source)
      .toString().trim().split('\n'), history);
    const current = read(source);
    assert.ok(files.get(member)?.equals(current));
    assert.ok(git('show', history.at(-1) + ':' + source).equals(current));
    const previous = git('show', original + ':' + source);
    if (name === 'ts-rewrite.js') {
      assert.deepEqual(identity(git('show', importFix + ':' + source)),
        {sha256: 'd5b11ed3d50efb9ed67ba56f318a108c7a420aa0fd52fcf6a47cbe67d66513c5', bytes: 47274});
      assert.deepEqual(identity(previous), {sha256: 'f57b120f579ba8c87e119f23f0b877b656b8d1cfc404ff16c27fe8d63326b124', bytes: 46891});
    }
    predecessor.set(member, previous);
  }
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
