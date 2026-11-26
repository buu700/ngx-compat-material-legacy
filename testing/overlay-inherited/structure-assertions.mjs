/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';

const expectedOverride = {container: '73', pane: '79', backdrop: 'rgb(29, 53, 71)'};
const peerDefault = {container: '1000', pane: '1000', backdrop: 'rgba(0, 0, 0, 0.32)'};
const peerPopoverStyle = {
  whiteSpace: 'normal', lineHeight: '64px', textDecorationLine: 'none', color: 'rgb(23, 45, 67)',
};
const alteredPopoverStyle = {
  whiteSpace: 'nowrap', lineHeight: '20px', textDecorationLine: 'underline', color: 'rgb(11, 13, 17)',
};
const popoversMatch = (row, style) => [row.direct[1].before.popover, row.legacySelect.popover]
  .every(observed => isDeepStrictEqual(observed, style));

const contracts = {
  '560878a231373dca51ecac07f913503ee3e860aa': {
    fault: 'flat-layer',
    baseline: row => row.direct.every(item => item.selectors.length === 6 &&
      isDeepStrictEqual(item.overridden, expectedOverride) &&
      item.before.container.position === 'fixed' &&
      item.before.container.pointerEvents === 'none' && item.before.pane.pointerEvents === 'auto'),
    changed: row => row.direct[0].flattened &&
      row.direct.every(item => isDeepStrictEqual(item.overridden, peerDefault)),
  },
  '91a0cf9b02ba34d3775ba7ec73a88a1a1624cc7f': {
    fault: 'backdrop-duration',
    baseline: row => row.direct.every(item =>
      item.before.backdrop.transitionDuration === (row.reducedMotion ? '0.001s' : '0.4s')),
    changed: row => row.reducedMotion &&
      row.direct.every(item => item.before.backdrop.transitionDuration === '0.4s'),
  },
  'e4a1f54d80f8cf2ea05cd7153b798eb5e6c2bd03': {
    fault: 'backdrop-touch',
    baseline: row => row.direct.every(item =>
      item.before.backdrop.touchAction === 'manipulation' && item.before.backdrop.pointerEvents === 'auto') &&
      row.legacySelect.backdrop.touchAction === 'manipulation',
    changed: row => row.legacySelect.backdrop.touchAction === 'auto' &&
      row.direct.every(item => item.before.backdrop.touchAction === 'auto'),
  },
  '2297547355419ca04c4c090102ebff0f9d3db51d': {
    fault: 'popover-resets',
    baseline: row => popoversMatch(row, peerPopoverStyle),
    changed: row => popoversMatch(row, alteredPopoverStyle),
  },
  bd522451c1827e56a3f11e1c544a9e4ad85b7253: {
    fault: 'native-backdrop',
    baseline: row => row.direct[1].before.nativeBackdropDisplay === 'none' &&
      row.legacySelect.nativeBackdropDisplay === 'none',
    changed: row => row.direct[1].before.nativeBackdropDisplay === 'block' &&
      row.legacySelect.nativeBackdropDisplay === 'block',
  },
};

export const structureCases = Object.freeze([
  ...['zoneful', 'zoneless'].flatMap(mode => [false, true].map(reducedMotion =>
    Object.freeze({mode, reducedMotion, fault: null}))),
  ...Object.values(contracts).map(({fault}) =>
    Object.freeze({mode: 'zoneful', reducedMotion: fault === 'backdrop-duration', fault})),
]);

export function verifyOverlayStructure(observations, nonce) {
  assert.equal(observations.length, structureCases.length);
  for (const [index, expected] of structureCases.entries()) {
    const row = observations[index];
    assert.equal(row.id, nonce + '-' + index);
    assert.equal(row.mode, expected.mode);
    assert.equal(row.reducedMotion, expected.reducedMotion);
    assert.equal(row.fault, expected.fault);
    assert.deepEqual(row.direct.map(item => item.usePopover), [false, true]);
    assert.equal(row.direct[0].before.popoverOpen, false);
    assert.equal(row.direct[0].before.backdrop.position, 'absolute');
    assert.equal(row.direct[1].before.popoverOpen, true);
    assert.equal(row.direct[1].before.backdrop.position, 'fixed');
    assert.equal(row.direct[1].before.backdropInHost, true);
    assert.equal(row.legacySelect.panel, true);
    assert.equal(row.legacySelect.popoverOpen, true);
    assert.equal(row.legacySelect.backdrop.position, 'fixed');
  }
  const baseline = observations.filter(row => row.fault === null);
  return Object.entries(contracts).map(([sha, contract]) => {
    assert.ok(baseline.every(contract.baseline), 'overlay style baseline failed ' + sha);
    const fault = observations.find(row => row.fault === contract.fault);
    assert.ok(contract.changed(fault), 'overlay style control did not change ' + sha);
    assert.equal(contract.baseline(fault), false, 'overlay style control survived ' + sha);
    return {sha, baseline: true, fault: contract.fault, faultAccepted: false};
  });
}
