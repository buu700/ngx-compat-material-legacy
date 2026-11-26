/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {fileURLToPath} from 'node:url';
import {
  SORT_FOCUSED_DISABLE_SUBJECT,
  sortFocusedDisableReleaseException,
} from '../scripts/sort-focused-disable-release-exception.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const sha = SORT_FOCUSED_DISABLE_SUBJECT;
const archiveSha = 'a'.repeat(64);
const binding = {source_line: 'main'};
const errorStack = [
  'Error: NG0600: Writing to signals is not allowed while Angular renders the template (eg. interpolations)',
  '    at throwInvalidWriteToSignalError (probe.js:1:1)',
  '    at signalSetFn (probe.js:2:1)',
].join('\n');

function observation() {
  const enabled = {tabindex: '0', role: 'button', focused: false};
  const disabled = {tabindex: null, role: null, focused: false};
  const focused = {...enabled, focused: true};
  const workaround = () => ({
    before: {...focused},
    transfer: {focusedBefore: true, focused: false, destination: 'after'},
    disabled: {...disabled},
    enabled: {...enabled},
  });
  return {
    version: '22.1.7',
    artifactSha: archiveSha,
    browser: 'Chrome/151.0.7922.108',
    members: {
      '@angular/material/fesm2022/sort.mjs': 'cef8aaf02ad5d2d8320f9e15378675fd77b8690efbfa10dbb79435b33e855f30',
    },
    diagnostic_errors_are_not_passes: true,
    records: ['zoneful', 'zoneless'].map(mode => ({
      mode,
      directions: ['ascending', 'descending', 'none'].map(sort => ({sort})),
      trustedTabFocus: {...focused, focusClasses: ['cdk-keyboard-focused']},
      keyboardFocus: {...focused},
      peerFocused: {...focused},
      disabled: {...disabled},
      enabled: {...enabled},
      peerDisabled: {...disabled},
      peerEnabled: {...enabled},
      refocused: {...focused},
      workarounds: {legacy: workaround(), peer: workaround()},
      finish: {
        zoneLibraryPresent: mode === 'zoneful',
        destroyed: true,
        detached: true,
        registrationsAfterDestroy: 0,
        events: [['legacy', 'label', 'asc'], ['legacy', 'label', 'desc'], ['legacy', 'label', '']],
        errors: mode === 'zoneful'
          ? ['disable:legacy', 'disable:peer'].map(phase => ({phase, stack: errorStack}))
          : [],
      },
    })),
  };
}

test('reports the original Zone.js failure and the successful focus-transfer workaround separately', () => {
  const result = sortFocusedDisableReleaseException({root, binding, sha, archiveSha, observation: observation()});
  assert.equal(result?.id, 'main-rc0-sort-focused-disable');
  assert.deepEqual(result.original_focused_disable, {zoneful: false, zoneless: true});
  assert.deepEqual(result.focus_transfer_workaround, {zoneful: true, zoneless: true});
});

test('rejects a different branch, original patch or archive', () => {
  const request = {root, binding, sha, archiveSha, observation: observation()};
  assert.equal(sortFocusedDisableReleaseException({...request, binding: {source_line: 'foreign'}}), null);
  assert.equal(sortFocusedDisableReleaseException({...request, sha: '1'.repeat(40)}), null);
  assert.equal(sortFocusedDisableReleaseException({...request, archiveSha: 'b'.repeat(64)}), null);
});

for (const [name, alter] of [
  ['unreviewed Material peer', value => value.version = '22.4.0'],
  ['misidentified peer member', value => value.members['@angular/material/fesm2022/sort.mjs'] = archiveSha],
  ['extra Zone.js error', value => value.records[0].finish.errors.push({phase: 'destroy', stack: errorStack})],
  ['wrong failing phase', value => value.records[0].finish.errors[1].phase = 'disable:peer-control'],
  ['different error with matching code', value => value.records[0].finish.errors[0].stack = 'Error: NG0600: other diagnostic'],
  ['original failure eliminated', value => value.records[0].finish.errors = []],
  ['zoneless failure', value => value.records[1].finish.errors = [{phase: 'disable:peer', stack: errorStack}]],
  ['focus transfer failed', value => value.records[0].workarounds.legacy.transfer.focused = true],
  ['replacement control failed to take focus', value => value.records[0].workarounds.peer.transfer.destination = 'body'],
  ['header stayed enabled', value => value.records[0].workarounds.peer.disabled.role = 'button'],
  ['header stayed disabled', value => value.records[0].workarounds.peer.enabled.role = null],
  ['wrong sort direction', value => value.records[1].directions[0].sort = 'none'],
  ['incomplete runtime roster', value => value.records.pop()],
  ['lost cleanup', value => value.records[1].finish.registrationsAfterDestroy = 1],
]) {
  test('does not apply with ' + name, () => {
    const value = observation();
    alter(value);
    assert.equal(sortFocusedDisableReleaseException({root, binding, sha, archiveSha, observation: value}), null);
  });
}
