/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT-style license in LICENSE.
 */
import assert from 'node:assert/strict';

export const treeFocusModes = ['zoneful', 'zoneless'];
export const treeFocusFamilies = [['cdk', 'c', 'outside'], ['material', 'm', 'between']];

function tabStop(snapshot) {
  const keys = snapshot.nodes.map(node => node.key);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(snapshot.nodes.every(node => [-1, 0].includes(node.tabIndex)));
  const tabbable = snapshot.nodes.filter(node => node.tabIndex === 0);
  assert.equal(tabbable.length, 1, 'Tree must have exactly one tab stop');
  return tabbable[0].key;
}

function node(snapshot, key) {
  const entry = snapshot.nodes.find(item => item.key === key);
  assert.ok(entry, 'Tree node is absent: ' + key);
  return entry;
}

export function verifyTreeFocus(observations, nonce) {
  assert.equal(observations.length, treeFocusModes.length);
  for (const [index, mode] of treeFocusModes.entries()) {
    const {initial, families, closed} = observations[index];
    assert.equal(initial.id, nonce + '-' + index);
    assert.equal(initial.mode, mode);
    assert.equal(initial.activeZone, mode === 'zoneful');
    assert.equal(initial.error, undefined);
    assert.deepEqual(initial.legacyOpeners, [
      {id: 'outside', component: true},
      {id: 'between', component: true},
    ]);
    assert.deepEqual(initial.manager.arrayCases, [
      {id: 'array', index: 0, calls: ['makeFocusable']},
      {id: 'array', index: 0, calls: ['focus']},
    ]);
    assert.deepEqual(initial.manager.asyncCases, ['query-list', 'observable'].map(type => ({
      type,
      initial: {id: 'first', index: 1, calls: ['makeFocusable']},
      retained: {id: 'first', index: 0, calls: ['makeFocusable']},
      cleared: null,
      after: {id: 'replacement', index: 0, calls: ['makeFocusable']},
      disabledCalls: [],
    })));
    const activations = [];
    for (const [family, prefix] of treeFocusFamilies) {
      const start = initial[family];
      const path = families[family];
      assert.equal(start.active, 'outside', 'Tree initialization moved external focus');
      assert.equal(path.first.active, tabStop(start), 'Native Tab missed the initial tab stop');
      const alpha = prefix + '-alpha', child = prefix + '-child';
      assert.equal(path.parent.active, alpha);
      assert.equal(node(path.parent, alpha).expanded, 'false');
      assert.equal(path.expanded.active, alpha);
      assert.equal(node(path.expanded, alpha).expanded, 'true');
      assert.equal(path.down.active, child);
      assert.equal(node(path.down, child).level, '2');
      activations.push({family, key: child});
      assert.deepEqual(path.activated, activations);

      const gamma = prefix + '-gamma', delta = prefix + '-delta';
      assert.deepEqual(path.replaced.nodes.map(row => row.key), [gamma, delta]);
      assert.equal(tabStop(path.replaced), gamma);
      assert.equal(path.enteredReplacement.active, gamma);
      assert.equal(tabStop(path.enteredReplacement), gamma);
      assert.equal(path.typeahead.active, delta);
      assert.equal(tabStop(path.typeahead), delta);
    }
    assert.deepEqual(closed, {trees: 0, opener: false});
  }
  return {externalFocusPreserved: true, replacementTabStopsRestored: true};
}

export function verifyTreeFocusControls(observations, nonce) {
  const mutations = {
    'focus-stolen-on-initialization': row => {row.initial.cdk.active = row.families.cdk.first.active;},
    'duplicate-initial-tab-stops': row => {row.initial.material.nodes.forEach(node => {node.tabIndex = 0;});},
    'missing-replacement-tab-stop': row => {row.families.cdk.replaced.nodes[0].tabIndex = -1;},
    'tab-misses-replacement': row => {row.families.material.enteredReplacement.active = 'between';},
    'wrong-keyboard-activation': row => {row.families.cdk.activated = [];},
    'wrong-typeahead-target': row => {row.families.material.typeahead.active = 'm-gamma';},
    'missing-legacy-key-manager-fallback': row => {row.initial.manager.arrayCases[1].calls = [];},
    'observable-replacement-skipped': row => {row.initial.manager.asyncCases[1].after.id = 'first';},
  };
  return Object.entries(mutations).map(([id, mutate]) => {
    const changed = structuredClone(observations);
    mutate(changed[0]);
    assert.throws(() => verifyTreeFocus(changed, nonce), {name: 'AssertionError'}, id);
    return id;
  });
}
