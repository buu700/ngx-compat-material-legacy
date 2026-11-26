/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

export const SORT_FOCUSED_DISABLE_SUBJECT = '46e189569ed30b63ae8817ff4390bb1274a5a8b9';
const policyPath = 'compatibility/rc/sort-focused-disable-main-rc0-exception.json';
const policySha256 = 'b7bda448408e57283a93f808817df8c6016527ff5e82c7e854587025bc25f7c3';
const sortMember = '@angular/material/fesm2022/sort.mjs';
const hosts = ['legacy', 'peer'];

function disabledHeader(header) {
  return header?.tabindex === null && header.role === null && header.focused === false;
}

function enabledHeader(header) {
  return header?.tabindex === '0' && header.role === 'button';
}

function focusTransferPassed(control) {
  return enabledHeader(control?.before) && control.before.focused === true &&
    control.transfer?.focusedBefore === true && control.transfer.focused === false &&
    control.transfer.destination === 'after' &&
    disabledHeader(control.disabled) && enabledHeader(control.enabled);
}

function controlsPassed(row) {
  return row.finish?.zoneLibraryPresent === (row.mode === 'zoneful') &&
    row.finish.destroyed === true && row.finish.detached === true &&
    row.finish.registrationsAfterDestroy === 0 &&
    Array.isArray(row.directions) &&
    isDeepStrictEqual(row.directions.map(header => header?.sort), ['ascending', 'descending', 'none']) &&
    isDeepStrictEqual(row.finish.events, [
      ['legacy', 'label', 'asc'], ['legacy', 'label', 'desc'], ['legacy', 'label', ''],
    ]) &&
    row.trustedTabFocus?.focused === true &&
    Array.isArray(row.trustedTabFocus.focusClasses) &&
    row.trustedTabFocus.focusClasses.includes('cdk-keyboard-focused') &&
    row.keyboardFocus?.focused === true && row.peerFocused?.focused === true &&
    disabledHeader(row.disabled) && disabledHeader(row.peerDisabled) &&
    enabledHeader(row.enabled) && enabledHeader(row.peerEnabled) &&
    row.refocused?.focused === true &&
    hosts.every(host => focusTransferPassed(row.workarounds?.[host]));
}

function expectedError(error, phase, code) {
  return error?.phase === phase && typeof error.stack === 'string' &&
    error.stack.startsWith('Error: ' + code + ': Writing to signals is not allowed while Angular renders the template') &&
    error.stack.includes('throwInvalidWriteToSignalError') &&
    error.stack.includes('signalSetFn');
}

/** Match the approved failure in a packed Sort observation and retain the raw result. */
export function sortFocusedDisableReleaseException({root, binding, sha, archiveSha, observation}) {
  if (sha !== SORT_FOCUSED_DISABLE_SUBJECT || binding?.source_line !== 'main') return null;

  const raw = readEvidenceMember(root, policyPath);
  if (createHash('sha256').update(raw).digest('hex') !== policySha256) {
    throw new Error('Sort release exception policy changed');
  }
  const policy = JSON.parse(raw);
  const packageInfo = JSON.parse(readEvidenceMember(root, 'projects/ngx-material-legacy/package.json'));
  if (packageInfo.name !== policy.package || packageInfo.version !== policy.release ||
      typeof archiveSha !== 'string' || !/^[a-f0-9]{64}$/.test(archiveSha) ||
      observation?.artifactSha !== archiveSha ||
      observation.browser !== policy.browser || observation.diagnostic_errors_are_not_passes !== true ||
      !Object.hasOwn(policy.material_sort_member_sha256, observation.version) ||
      observation.members?.[sortMember] !== policy.material_sort_member_sha256[observation.version]) {
    return null;
  }

  const {records} = observation;
  if (!Array.isArray(records) || records.length !== 2) return null;
  const {runtime, phase_ids: phases, error_code: errorCode} = policy.allowed_failure;
  const zoneful = records.find(row => row?.mode === runtime);
  const zoneless = records.find(row => row?.mode === 'zoneless');
  if (!zoneful || !zoneless || !records.every(controlsPassed)) return null;
  const errors = zoneful.finish.errors;
  if (!Array.isArray(errors) || errors.length !== phases.length ||
      !errors.every((error, index) => expectedError(error, phases[index], errorCode)) ||
      !isDeepStrictEqual(zoneless.finish.errors, [])) {
    return null;
  }

  // TODO: Retire the exception when the minimum peer passes the original
  // focused-disable scenario under both schedulers.
  return {
    id: policy.id,
    path: policyPath,
    sha256: policySha256,
    bytes: raw.length,
    original_focused_disable: {zoneful: false, zoneless: true},
    focus_transfer_workaround: {zoneful: true, zoneless: true},
  };
}
