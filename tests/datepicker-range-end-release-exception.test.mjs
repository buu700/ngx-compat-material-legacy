/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {test} from 'node:test';
import {
  DATEPICKER_RANGE_FILTER_SUBJECT, datepickerRangeEndReleaseException,
} from '../scripts/datepicker-range-end-release-exception.mjs';
import {evaluateDatepickerRows} from '../testing/datepicker-inherited/contracts-fixture.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const nonce = 'a'.repeat(64);
const input = [
  [true, true, true, false, true],
  [true, true, true, false, true],
  [false, false, true, true, true],
  [true, true, true, false, false],
  [true, true, false, false, true],
].map(([single, rangeStart, rangeEnd, day15, endAfterRevalidate]) =>
  ({single, rangeStart, rangeEnd, day15, endAfterRevalidate}));
const cells = [0, 0, 7, 0].map(disabled => ({count: 7, disabled}));
const rows = {
  nonce, adapter: true, errors: [], picker: {open: true, closed: true},
  cleanup: {rootPresent: false, overlayCalendars: 0, errors: []},
  filters: {month: cells, year: cells, 'multi-year': cells, input},
  defaultFilter: {count: 7, disabled: 0},
  faults: {filters: {single: true, rangeStart: true, rangeEnd: true}},
  typeNegatives: Object.fromEntries(['calendar-filter', 'single-filter', 'range-filter'].map(id =>
    [id, {status: 1, signal: null, diagnostic: 'compiler error TS2322: invalidFilter'}])),
};
const args = {root, binding: {source_line: 'main'}, nonce, sha: DATEPICKER_RANGE_FILTER_SUBJECT,
  results: {zoneful: {rows}, zoneless: {rows}}};

test('applies only to the recorded stale range end while preserving the original failure', () => {
  assert.deepEqual(evaluateDatepickerRows(args.sha, rows, nonce), {baseline: false, negative: true});
  assert.equal(datepickerRangeEndReleaseException(args)?.id, 'main-rc0-datepicker-range-end-filter');
  assert.deepEqual(evaluateDatepickerRows(args.sha, rows, nonce), {baseline: false, negative: true});

  const fixed = structuredClone(rows);
  for (const row of fixed.filters.input) row.rangeEnd = row.endAfterRevalidate;
  assert.equal(evaluateDatepickerRows(args.sha, fixed, nonce).baseline, true);
  assert.equal(datepickerRangeEndReleaseException({...args, results: {zoneful: {rows: fixed}, zoneless: {rows: fixed}}}), null);
});

test('rejects wider, unbound and non-recoverable failures', () => {
  const mutations = [
    changed => {changed.filters.input[2].rangeStart = true;},
    changed => {changed.filters.input[3].rangeEnd = false;},
    changed => {changed.filters.input[4].endAfterRevalidate = false;},
    changed => {changed.filters.input.pop();},
    changed => {changed.defaultFilter.disabled = 1;},
    changed => {changed.faults.filters = null;},
    changed => {changed.typeNegatives['range-filter'].status = 0;},
    changed => {changed.cleanup.overlayCalendars = 1;},
    changed => {changed.nonce = 'b'.repeat(64);},
  ];
  for (const mutate of mutations) {
    const changed = structuredClone(rows);
    mutate(changed);
    assert.equal(datepickerRangeEndReleaseException({...args, results: {zoneful: {rows: changed}, zoneless: {rows}}}), null);
  }
  assert.equal(datepickerRangeEndReleaseException({...args, results: {zoneful: {rows}}}), null);
  assert.equal(datepickerRangeEndReleaseException({...args, binding: {source_line: '21.x'}}), null);
  assert.equal(datepickerRangeEndReleaseException({...args, sha: 'a'.repeat(40)}), null);
});
