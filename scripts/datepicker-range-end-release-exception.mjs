/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {evaluateDatepickerRows} from '../testing/datepicker-inherited/contracts-fixture.mjs';
import {datepickerMaterialPeerVersion} from './datepicker-inherited-peers.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';

export const DATEPICKER_RANGE_FILTER_SUBJECT = '2d5942cb0fe86f9c3d26b1925b1d4390cfc6613b';
const policyPath = 'compatibility/rc/datepicker-range-end-main-rc0-exception.json';
const policySha256 = '45c84e30fb7e79049bd6f543c98f876f81a7188e0c62f1cfe544c60cf4db0e70';

function observedKnownLimitation(rows, nonce, validity) {
  const input = rows?.filters?.input;
  if (!Array.isArray(input) || input.length !== validity.automatic_observed.length) return false;
  const original = evaluateDatepickerRows(DATEPICKER_RANGE_FILTER_SUBJECT, rows, nonce);
  if (original.baseline || !original.negative ||
      !isDeepStrictEqual(input.map(row => row?.rangeEnd), validity.automatic_observed) ||
      !isDeepStrictEqual(input.map(row => row?.endAfterRevalidate), validity.expected_and_explicitly_revalidated)) {
    return false;
  }
  // Replay the original predicate with only the observed revalidation values.
  // The original baseline result remains false in the published evidence.
  const revalidated = input.map(row => ({...row, rangeEnd: row.endAfterRevalidate}));
  return evaluateDatepickerRows(DATEPICKER_RANGE_FILTER_SUBJECT, {...rows, filters: {...rows.filters, input: revalidated}}, nonce).baseline;
}

export function datepickerRangeEndReleaseException({root, binding, sha, results, nonce}) {
  if (sha !== DATEPICKER_RANGE_FILTER_SUBJECT || binding?.source_line !== 'main') return null;
  const packageInfo = JSON.parse(readEvidenceMember(root, 'projects/ngx-material-legacy/package.json'));
  if (packageInfo.name !== '@ngx-compat/material-legacy' || packageInfo.version !== '22.0.0-rc.0' ||
      datepickerMaterialPeerVersion !== '22.1.7') return null;

  const bytes = readEvidenceMember(root, policyPath);
  if (createHash('sha256').update(bytes).digest('hex') !== policySha256) {
    throw new Error('Datepicker release exception policy changed');
  }
  const policy = JSON.parse(bytes);
  if (!policy.runtimes.every(mode => observedKnownLimitation(results?.[mode]?.rows, nonce, policy.range_end_validity))) {
    return null;
  }

  // TODO: Remove this exception and the consumer workaround once the supported
  // Material floor passes the original replacement and clearing checks in both modes.
  return {id: policy.id, path: policyPath, sha256: policySha256, bytes: bytes.length};
}
