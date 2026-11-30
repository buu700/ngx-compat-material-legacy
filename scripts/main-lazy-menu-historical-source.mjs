/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

export const lazyMenuSourcePacket = Object.freeze({
  path: 'compatibility/rc/main-lazy-menu-historical-source-v1.json',
  sha256: '481617cf80e8d68bc568ec89dbd4cb46c7da9432be666f08812675832267a25b',
  bytes: 4873,
});

function match(bytes, ref) {
  assert.equal(bytes.length, ref.bytes, ref.path);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), ref.sha256, ref.path);
}

export function lazyMenuSourceTransition({physical, git}, path) {
  const raw = physical(lazyMenuSourcePacket.path);
  match(raw, lazyMenuSourcePacket);
  const packet = JSON.parse(raw);
  assert.equal(packet.schema_version, 1);
  assert.equal(packet.line, 'main');
  assert.equal(packet.role, 'main lazy Menu historical case and source transition');
  assert.equal(packet.source_scope_only, true);
  assert.equal(packet.artifact_or_audit_admission_granted, false);
  const [step] = packet.steps.filter(step => step.updates.some(update => update.path === path));
  const update = step.updates.find(update => update.path === path);
  assert.equal(update.before.path, path);
  assert.equal(update.after.path, path);
  const {parent, commit} = step;
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  git(['merge-base', '--is-ancestor', commit, 'HEAD']);
  assert.equal(git(['log', '--format=%H', parent + '..HEAD', '--', path]).toString().trim(), commit);
  const old = git(['show', parent + ':' + path]), current = git(['show', commit + ':' + path]);
  match(old, update.before);
  match(current, update.after);
  assert.ok(physical(path).equals(current), path);
  return {...update, source_parent: parent, source_commit: commit, old, current};
}
