/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import assert from 'node:assert/strict';

export const keyManagerModes = Object.freeze(['zoneful', 'zoneless']);

function verifyListbox(listbox) {
  const {roving,descendant} = listbox;
  const snapshot = (focused, active, listTabIndex, optionTabIndexes, disabled = false) => ({
    focused, active, listTabIndex, optionTabIndexes,
    optionDisabled:['false', String(disabled)], selected:['false', 'false'],
  });
  assert.deepEqual(roving.initial, snapshot('roving-first', null, -1, [3,-1]));
  assert.deepEqual(roving.moved, snapshot('roving-second', null, -1, [-1,2]));
  assert.deepEqual(roving.configured, snapshot('roving-second', null, -1, [-1,4]));
  assert.deepEqual(roving.disabled, snapshot('roving-second', null, -1, [-1,-1], true));
  assert.deepEqual(descendant.initial, snapshot('descendant', null, 3, [-1,-1]));
  assert.deepEqual(descendant.moved, snapshot('descendant', 'descendant-second', 3, [-1,-1]));
  assert.deepEqual(descendant.configured, descendant.moved);
  assert.deepEqual(descendant.disabled, snapshot('descendant', 'descendant-second', 3, [-1,-1], true));
}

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
    verifyListbox(row.listbox);
    return {mode, signalReorder: true, lastItem: true, activeIndex: true, mixedItemOrIndex: true,
      liveListboxTabIndex: true};
  });
}

export function verifyKeyManagerControls(rows, nonce) {
  const controls = [
    ['untracked-index', row => {row[0].reordered.computed = 1;}],
    ['missing-last-item', row => {row[1].last = {computed: -1, index: -1, label: null};}],
    ['stale-typeahead-options', row => {row[0].typeahead = {index: -1, label: null};}],
    ['object-activation-dropped', row => {row[1].focusLog.shift();}],
    ['packed-activation-dropped', row => {row[1].packedTab.afterEnter.selected = ['Alpha'];}],
    ['stale-listbox-tabindex', row => {row[1].listbox.roving.configured.optionTabIndexes[1] = 2;}],
    ['disabled-listbox-option-tabbable', row => {row[0].listbox.roving.disabled.optionTabIndexes[1] = 4;}],
  ];
  return controls.map(([name, mutate]) => {
    const altered = structuredClone(rows);
    mutate(altered);
    assert.throws(() => verifyKeyManagerObservations(altered, nonce), {name: 'AssertionError'});
    return {name, rejected: true};
  });
}
