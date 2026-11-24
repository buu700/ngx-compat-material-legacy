/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import assert from 'node:assert/strict';

export const keyManagerModes = Object.freeze(['zoneful', 'zoneless']);

export function verifyKeyManagerObservations(rows, nonce) {
  assert.equal(rows.length, keyManagerModes.length);
  return rows.map((row, index) => {
    const mode = keyManagerModes[index];
    assert.equal(row.id, nonce + '-' + index);
    assert.equal(row.mode, mode);
    assert.equal(row.activeZone, mode === 'zoneful');
    assert.equal(row.error, undefined);
    assert.deepEqual(row.initial, {computed: -1, index: -1, label: null});
    assert.deepEqual(row.selected, {computed: 1, index: 1, label: 'Beta'});
    assert.deepEqual(row.reordered, {computed: 0, events: [1], index: 0, label: 'Beta'});
    assert.deepEqual(row.last, {computed: 2, index: 2, label: 'Gamma'});
    assert.deepEqual(row.byObject, {computed: 1, index: 1, label: 'Alpha'});
    assert.deepEqual(row.events, [1, 2, 1]);
    assert.deepEqual(row.afterDestroy, {index: 1, label: 'Alpha'});
    assert.deepEqual(row.typeahead, {index: 1, label: 'Delta'});
    assert.equal(row.missingInjector, 'Error: ListKeyManager constructed with a signal must receive an injector');
    assert.deepEqual(row.focusResult, {index: 0, label: 'Alpha'});
    assert.deepEqual(row.focusLog, [['Beta', 'keyboard'], ['Alpha', 'keyboard']]);
    assert.deepEqual(row.descendantResult, {index: 0, label: 'Alpha'});
    assert.deepEqual(row.styleLog, [['active', 'Beta'], ['inactive', 'Beta'], ['active', 'Alpha']]);
    assert.deepEqual(row.packedTabLabels, ['Alpha', 'Beta', 'Gamma']);
    assert.deepEqual(row.packedTab.before, {activeElement: 'Alpha', selected: ['Alpha']});
    assert.deepEqual(row.packedTab.afterArrow, {activeElement: 'Beta', selected: ['Alpha']});
    assert.deepEqual(row.packedTab.afterEnter, {activeElement: 'Beta', selected: ['Beta'], selectedIndex: 1});
    return {mode, signalReorder: true, lastItem: true, activeIndex: true, mixedItemOrIndex: true};
  });
}

export function verifyKeyManagerControls(rows, nonce) {
  const controls = [
    ['untracked-index', row => {row[0].reordered.computed = 1;}],
    ['missing-last-item', row => {row[1].last = {computed: -1, index: -1, label: null};}],
    ['stale-typeahead-options', row => {row[0].typeahead = {index: -1, label: null};}],
    ['object-activation-dropped', row => {row[1].focusLog.shift();}],
    ['packed-activation-dropped', row => {row[1].packedTab.afterEnter.selected = ['Alpha'];}],
  ];
  return controls.map(([name, mutate]) => {
    const altered = structuredClone(rows);
    mutate(altered);
    assert.throws(() => verifyKeyManagerObservations(altered, nonce), {name: 'AssertionError'});
    return {name, rejected: true};
  });
}
