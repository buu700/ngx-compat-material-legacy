/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {combinedTarMembers, verifyExtractedCombinedMembers} from './api-combined-d70-image.mjs';
import {
  API_COMBINED_AUTOCOMPLETE_CONTROL_SHA, verifyCombinedAutocompleteControlMembers,
} from './api-autocomplete-control-image.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

export const API_PACKAGE_DOCUMENTATION_SHA =
  '026690d40b02f732224d7526601bff1280096607a48b9b73cacd73ec5b9fdcfc';
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PROJECT = 'projects/ngx-material-legacy/';
const TRANSITION = 'compatibility/rc/qualification/api-package-documentation-v1.json';
const TRANSITION_SHA = '87195d15772c41d9d4a4556758b80a50fb31f2df3cb7d6d395de3dd530fa0ef8';
const BEFORE_SOURCE = '3904bfb1e49406d478e1d7e7cb9d8cfe25d490b8';
const AFTER_SOURCE = 'fd4ec2c2714e6707e37ca7d77059730068db869a';
const NOTICE_PATH = /^styles\/vendor\/mdc\/(?:LICENSE-APACHE-2\.0|README\.md|[a-z-]+\/LICENSE)$/;
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function verifyMember(bytes, ref) {
  assert.ok(Buffer.isBuffer(bytes), ref.path);
  assert.equal(bytes.length, ref.bytes, ref.path);
  assert.equal(digest(bytes), ref.sha256, ref.path);
}

function previousReadme(ref) {
  assert.equal(ref.path, 'README.md');
  const bytes = execFileSync('git', ['--no-replace-objects', 'show', BEFORE_SOURCE + ':' + PROJECT + ref.path], {
    cwd: ROOT,
    env: {PATH: process.env.PATH, GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0'},
    maxBuffer: 1024 * 1024,
  });
  verifyMember(bytes, ref);
  return bytes;
}

/** Verify the complete documented predecessor image. API execution uses the supplied archive. */
export function verifyPackageDocumentationMembers(members) {
  try {
    const raw = readEvidenceMember(ROOT, TRANSITION);
    assert.equal(digest(raw), TRANSITION_SHA);
    const transition = JSON.parse(raw);
    assert.equal(transition.schema_version, 1);
    assert.equal(transition.line, 'main');
    assert.equal(transition.role, 'Exact packed README and vendored license continuation for API verification');
    assert.equal(transition.source_or_artifact_identity_only, true);
    assert.equal(transition.full_release_admission_granted, false);
    assert.equal(transition.before_source, BEFORE_SOURCE);
    assert.equal(transition.after_source, AFTER_SOURCE);
    assert.deepEqual(transition.predecessor, {
      sha256: API_COMBINED_AUTOCOMPLETE_CONTROL_SHA, bytes: 1161628, members: 512,
    });
    assert.deepEqual(transition.current, {
      sha256: API_PACKAGE_DOCUMENTATION_SHA, bytes: 1167037, members: 550,
    });
    assert.equal(members.size, transition.current.members);
    assert.equal(transition.unchanged_members, 511);
    assert.equal(transition.added.length, 38);

    const predecessor = new Map(members);
    const addedPaths = transition.added.map(ref => ref.path);
    assert.equal(new Set(addedPaths).size, transition.added.length);
    for (const ref of transition.added) {
      assert.match(ref.path, NOTICE_PATH);
      verifyMember(members.get(ref.path), ref);
      assert.ok(readEvidenceMember(ROOT, PROJECT + ref.path).equals(members.get(ref.path)));
      predecessor.delete(ref.path);
    }
    const current = transition.readme.after;
    assert.equal(current.path, 'README.md');
    verifyMember(members.get(current.path), current);
    assert.ok(readEvidenceMember(ROOT, PROJECT + current.path).equals(members.get(current.path)));
    predecessor.set(current.path, previousReadme(transition.readme.before));
    assert.equal(predecessor.size, transition.predecessor.members);
    return verifyCombinedAutocompleteControlMembers(predecessor);
  } catch {
    return false;
  }
}

export function qualifyPackageDocumentationArchive(archive, packageRoot) {
  try {
    assert.ok(Buffer.isBuffer(archive));
    assert.equal(digest(archive), API_PACKAGE_DOCUMENTATION_SHA);
    assert.equal(archive.length, 1167037);
    const members = combinedTarMembers(archive, 550);
    if (packageRoot) verifyExtractedCombinedMembers(members, packageRoot);
    return verifyPackageDocumentationMembers(members);
  } catch {
    return false;
  }
}
