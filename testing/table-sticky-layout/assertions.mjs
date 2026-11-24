/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT-style license in LICENSE.
 */
import assert from 'node:assert/strict';

export const tableStickyModes = ['zoneful', 'zoneless'];
const layouts = ['native', 'flex', 'peer-native', 'peer-flex'];
const sections = new Map([
  ['first', ['a', 'd']],
  ['second', ['a', 'c', 'd']],
  ['body', ['a', 'c', 'd']],
  ['last', ['a', 'b', 'd']],
]);

function pixels(value) {
  assert.match(value, /^-?\d+(?:\.\d+)?px$/);
  return Number(value.slice(0, -2));
}

function headerOffset(table) {
  return pixels(table.second.rect.top || table.second.cells[0].top);
}

function cleanStickyStyles(table) {
  for (const section of sections.keys()) {
    assert.equal(table[section].rect.sticky, false);
    for (const cell of table[section].cells) {
      assert.equal(cell.sticky, false);
      assert.deepEqual([cell.top, cell.bottom, cell.left, cell.right], ['', '', '', '']);
    }
  }
}

export function verifyTableStickyLayout(observations, nonce) {
  assert.equal(observations.length, tableStickyModes.length);
  for (const [index, mode] of tableStickyModes.entries()) {
    const row = observations[index];
    assert.equal(row.id, nonce + '-' + index);
    assert.equal(row.mode, mode);
    assert.equal(row.activeZone, mode === 'zoneful');
    assert.equal(row.error, undefined);
    const {plainObservers, initialObservers, resizedObservers, destroyed, firstDifferenceCheck} = row;
    assert.deepEqual(plainObservers, []);
    assert.equal(initialObservers.length, layouts.length);
    assert.equal(resizedObservers.length, layouts.length);
    assert.equal(destroyed.observers.length, layouts.length);
    assert.equal(destroyed.tableCount, 0);
    for (let i = 0; i < layouts.length; i++) {
      const before = initialObservers[i];
      assert.ok(before.targets > 0 && before.sizes > 0 && before.disconnects === 0);
      assert.ok(resizedObservers[i].sizes > before.sizes);
      assert.equal(destroyed.observers[i].disconnects, 1);
    }
    assert.equal(firstDifferenceCheck.length, 8);
    assert.equal(firstDifferenceCheck.filter(entry => entry.owned === true).length, 4);
    assert.equal(firstDifferenceCheck.filter(entry => entry.owned === false).length, 4);
    for (const {calls} of firstDifferenceCheck) assert.deepEqual(calls, [true]);

    for (const name of layouts) {
      const initial = row.initial[name], resized = row.resized[name], scrolled = row.scrolled[name];
      const refreshed = row.explicitlyRefreshed[name], replaced = row.replaced[name];
      assert.ok(Math.abs(headerOffset(initial) - initial.first.rect.height) < 0.1);
      assert.equal(resized.first.rect.height, 68);
      const peer = name.startsWith('peer-') ? name : 'peer-' + name;
      assert.equal(headerOffset(resized), headerOffset(row.resized[peer]));
      assert.equal(headerOffset(scrolled), headerOffset(row.scrolled[peer]));
      assert.ok(scrolled.scroll.every(amount => amount > 0));
      assert.equal(headerOffset(refreshed), resized.first.rect.height);
      assert.equal(headerOffset(replaced), resized.first.rect.height);
      const width = resized.second.cells[0].width;
      assert.ok(width > initial.second.cells[0].width);
      assert.ok(Math.abs(pixels(resized.second.cells[1].left) - width) < 0.15);
      for (const [section, keys] of sections) {
        assert.deepEqual(replaced[section].cells.map(cell => cell.key), keys);
      }
      cleanStickyStyles(row.plain[name]);
      cleanStickyStyles(row.unstuck[name]);
    }
  }
  return {allColumnDefinitionsChecked: true, resizeObservationCleanup: true, stickyColumnsTrackWidth: true};
}

export function verifyTableStickyControls(observations, nonce) {
  const mutations = {
    'short-circuited-header-difference': row => {row.firstDifferenceCheck[1].calls = [];},
    'sticky-observer-target-while-inactive': row => {row.plainObservers = [{targets: 1}];},
    'missing-observer-teardown': row => {row.destroyed.observers[0].disconnects = 0;},
    'stale-offset-after-column-resize': row => {
      row.resized.native.second.cells[1].left = row.initial.native.second.cells[1].left;
    },
    'sticky-offset-retained-on-deactivation': row => {row.unstuck.flex.second.cells[0].left = '0px';},
    'missed-footer-column-update': row => {row.replaced.native.last.cells[1].key = 'c';},
  };
  return Object.entries(mutations).map(([id, mutate]) => {
    const changed = structuredClone(observations);
    mutate(changed[0]);
    assert.throws(() => verifyTableStickyLayout(changed, nonce), {name: 'AssertionError'}, id);
    return id;
  });
}
