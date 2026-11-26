/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT-style license in LICENSE.
 */
import assert from 'node:assert/strict';

export const tableStickyCases = ['zoneful', 'zoneless'].flatMap(mode =>
  ['native', 'unavailable'].map(observer => ({mode, observer})));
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
  assert.equal(observations.length, tableStickyCases.length);
  for (const [index, {mode, observer}] of tableStickyCases.entries()) {
    const row = observations[index];
    assert.equal(row.id, nonce + '-' + index);
    assert.equal(row.mode, mode);
    assert.equal(row.observer, observer);
    assert.equal(row.activeZone, mode === 'zoneful');
    assert.equal(row.error, undefined);
    const {plainObservers, initialObservers, resizedObservers, destroyed, firstDifferenceCheck} = row;
    assert.deepEqual(plainObservers, []);
    const expectedObservers = observer === 'native' ? layouts.length : 0;
    assert.equal(initialObservers.length, expectedObservers);
    assert.equal(resizedObservers.length, expectedObservers);
    assert.equal(destroyed.observers.length, expectedObservers);
    assert.equal(destroyed.tableCount, 0);
    for (let i = 0; i < expectedObservers; i++) {
      const before = initialObservers[i];
      assert.ok(before.targets > 0 && before.sizes > 0 && before.disconnects === 0);
      assert.ok(resizedObservers[i].sizes > before.sizes);
      assert.equal(destroyed.observers[i].disconnects, 1);
    }
    assert.equal(firstDifferenceCheck.length, 8);
    assert.equal(firstDifferenceCheck.filter(entry => entry.owned === true).length, 4);
    assert.equal(firstDifferenceCheck.filter(entry => entry.owned === false).length, 4);
    for (const {calls} of firstDifferenceCheck) assert.deepEqual(calls, [true]);

    assert.deepEqual(Object.keys(row.initialization).sort(), [...layouts].sort());
    for (const [name, init] of Object.entries(row.initialization)) {
      const native = name.endsWith('native');
      assert.equal(init.legacy, !name.startsWith('peer-'));
      assert.equal(init.dataUnassigned, true);
      assert.equal(init.initializedBeforeRender, false);
      assert.equal(init.initialOutlets, 0);
      assert.equal(init.earlyRenderRows, 0);
      assert.deepEqual(init.beforeContentInitialization, {rows: 0, initialized: false, outlets: 4});
      assert.equal(init.initializedAfterRelease, true);
      assert.deepEqual(init.initialRows, ['before a']);
      assert.deepEqual(init.updatedRows, ['after a']);
      assert.equal(init.stickyFooter, native ? '0px' : null);
      assert.equal(init.footerRestored, native ? true : null);
      assert.equal(init.missingFooterReads > 0, native);
    }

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
      const initialWidth = initial.second.cells[0].width;
      assert.ok(Math.abs(pixels(initial.second.cells[1].left) - initialWidth) < 0.15);
      const observedWidth = observer === 'native' ? width : initialWidth;
      assert.ok(Math.abs(pixels(resized.second.cells[1].left) - observedWidth) < 0.15);
      const [first, second] = row.explicitlyResized[name].second.cells;
      assert.ok(Math.abs(pixels(second.left) - first.width) < 0.15);
      if (observer === 'unavailable') {
        const scheduled = row.afterScheduledMeasurement[name];
        assert.equal(scheduled.first.rect.height, 94);
        assert.ok(Math.abs(headerOffset(scheduled) - scheduled.first.rect.height) < 0.1);
        const [scheduledFirst, scheduledSecond] = scheduled.second.cells;
        assert.ok(scheduledFirst.width > first.width);
        assert.ok(Math.abs(pixels(scheduledSecond.left) - scheduledFirst.width) < 0.15);
      }
      const phase = row.contentPhase[name];
      assert.ok(phase.atContent.length > 0);
      assert.equal(phase.atContent[0], phase.before);
      assert.notEqual(phase.after, phase.before);
      assert.ok(Math.abs(pixels(phase.after) - phase.width) < 0.15);
      const {before:queued, ...released} = row.released[name];
      assert.ok(queued.sticky && pixels(queued.left) > 0);
      assert.deepEqual(released, {connected:false, left:'', sticky:false});
      const {left, right, sticky} = row.untouched[name];
      assert.deepEqual({left, right, sticky}, {left: '11px', right: '13px', sticky: false});
      assert.deepEqual(row.positioning.hidden[name], {widths: [0, 0, 0, 0], start: [], end: []});
      const visible = row.positioning.visible[name];
      assert.equal(visible.widths.length, 4);
      assert.ok(visible.widths.every(width => width > 0));
      assert.ok(visible.start.length && visible.end.length);
      for (const sizes of visible.start) assert.deepEqual(sizes, visible.widths.slice(0, 2));
      for (const sizes of visible.end) assert.deepEqual(sizes, visible.widths.slice(-1));
      for (const [section, keys] of sections) {
        assert.deepEqual(replaced[section].cells.map(cell => cell.key), keys);
      }
      cleanStickyStyles(row.plain[name]);
      cleanStickyStyles(row.unstuck[name]);
    }
  }
  return {
    allColumnDefinitionsChecked: true,
    resizeObservationCleanup: true,
    stickyColumnsTrackWidth: true,
    measuresAfterTheStickyUpdateIsQueued: true,
    domMeasurementWithoutObserver: true,
    ordinaryOffsetsPreserved: true,
    hiddenSizesNotPublished: true,
    renderBeforeDataAssigned: true,
    waitsForContentInitializationAndSkipsMissingFooter: true,
    publishesContentBeforeWritingStickyColumns: true,
    cancelsQueuedStickyWritesAtDestroy: true,
  };
}

export function verifyTableStickyControls(observations, nonce) {
  const mutations = {
    'short-circuited-header-difference': row => {row.firstDifferenceCheck[1].calls = [];},
    'sticky-observer-target-while-inactive': row => {row.plainObservers = [{targets: 1}];},
    'missing-observer-teardown': row => {row.destroyed.observers[0].disconnects = 0;},
    'stale-offset-after-column-resize': row => {
      row.resized.native.second.cells[1].left = row.initial.native.second.cells[1].left;
    },
    'caller-offset-cleared': row => {row.untouched.flex.left = '';},
    'hidden-sticky-sizes-published': row => {row.positioning.hidden.native.start.push([0, 0]);},
    'sticky-offset-retained-on-deactivation': row => {row.unstuck.flex.second.cells[0].left = '0px';},
    'missed-footer-column-update': row => {row.replaced.native.last.cells[1].key = 'c';},
    'rows-rendered-before-content-init': row => {row.initialization.native.beforeContentInitialization.rows = 1;},
    'rows-rendered-before-data': row => {row.initialization.flex.earlyRenderRows = 1;},
    'missing-footer-write-skipped-by-fixture': row => {row.initialization['peer-native'].missingFooterReads = 0;},
    'lost-rows-after-content-init': row => {row.initialization['peer-flex'].initialRows = [];},
    'synchronous-sticky-write-before-content': row => {
      row.contentPhase.native.atContent[0] = row.contentPhase.native.after;
    },
    'stale-sticky-offset-after-content': row => {
      row.contentPhase.flex.after = row.contentPhase.flex.before;
    },
    'sticky-write-after-destroy': row => {
      row.released['peer-native'].left = '0px';
      row.released['peer-native'].sticky = true;
    },
  };
  const controls = Object.entries(mutations).map(([id, mutate]) => {
    const changed = structuredClone(observations);
    mutate(changed[0]);
    assert.throws(() => verifyTableStickyLayout(changed, nonce), {name: 'AssertionError'}, id);
    return id;
  });
  const changed = structuredClone(observations);
  changed[1].explicitlyResized.native.second.cells[1].left = changed[1].initial.native.second.cells[1].left;
  assert.throws(() => verifyTableStickyLayout(changed, nonce), {name: 'AssertionError'}, 'missing-fallback-refresh');
  const scheduledReadMutations = {
    'early-sticky-column-measurement': row => {
      row.afterScheduledMeasurement.native.second.cells[1].left = row.explicitlyResized.native.second.cells[1].left;
    },
    'early-sticky-row-measurement': row => {
      const scheduled = row.afterScheduledMeasurement.native;
      scheduled.second.rect.top = row.explicitlyResized.native.second.rect.top;
      for (const cell of scheduled.second.cells) {
        cell.top = row.explicitlyResized.native.second.cells[0].top;
      }
    },
  };
  for (const [id, mutate] of Object.entries(scheduledReadMutations)) {
    const measured = structuredClone(observations);
    mutate(measured[1]);
    assert.throws(() => verifyTableStickyLayout(measured, nonce), {name: 'AssertionError'}, id);
    controls.push(id);
  }
  return [...controls, 'missing-fallback-refresh'];
}
