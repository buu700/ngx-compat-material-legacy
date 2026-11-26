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

function matchesPosition(rect, x, y) {
  return Math.abs(rect.x - x) <= 1 && Math.abs(rect.y - y) <= 1 &&
    rect.width === 72 && rect.height === 36;
}

function usesPopover(observation) {
  return observation.configured === true && observation.attached === true &&
    observation.connected === true && observation.popoverOpen === true && observation.detached === true &&
    observation.reattached.attached === true && observation.reattached.popoverOpen === true;
}

function hasExactInsets(observation) {
  return observation.top === '0px' && observation.left === '0px' &&
    observation.right === 'auto' && observation.bottom === 'auto';
}

function wasInsertedAsSibling(observation) {
  return observation.detached && [observation.before, observation.reattached].every(value =>
    value.afterOrigin && value.inOriginDocument && value.popoverOpen && !value.inContainer);
}

function atMargin(rect, x, y) {
  return Math.abs(rect.x-x) <= 0.1 && Math.abs(rect.y-y) <= 0.1 &&
    rect.width === 100 && rect.height === 80;
}

function rightAligns(row, inset, offset) {
  const {rightEdge,rightAnchorRect} = row.placement.margins;
  const expectedX = rightAnchorRect.x + rightAnchorRect.width - 100 + offset;
  return ['ltr','rtl'].every(direction =>
    rightEdge[direction].hostRight === inset &&
    atMargin(rightEdge[direction].rect, expectedX, rightAnchorRect.y - 80));
}

function correctContainerMeasurement(row) {
  const {initial,attach,reapply,restored,anchor,pane,afterAnchor} = row.inlineContainer;
  return afterAnchor && initial.inlineDisplay === '' && initial.computedDisplay === 'none' &&
    initial.width === 0 && isDeepStrictEqual(initial, restored) &&
    [attach,reapply].every(reads => reads.length > 0 && reads.every(
      read => read.display === 'block' && read.width > 0 && read.height > 0)) &&
    matchesPosition(pane, anchor.x, anchor.y + anchor.height);
}

function scrollBlockStates(row) {
  const {normal,bodyOut,rootOut,bodyIn,rootIn} = row.scrollZoom;
  return normal.zoom === '1' && !normal.rootCanScroll && !normal.blocked &&
    [bodyOut,rootOut].every(item => item.zoom === '0.75' && item.bodyCanScroll &&
      !item.rootCanScroll && !item.blocked) &&
    [bodyIn,rootIn].every(item => item.zoom === '2' && item.rootCanScroll && item.blocked) &&
    Object.values(row.scrollZoom).every(item => item.cleared);
}

const contracts = {
  '1dd643e20880a5116809416b5d3efa942ed11dc6': {
    fault: 'scroll-block-body-measurement',
    baseline: scrollBlockStates,
    changed: ({scrollZoom:{bodyOut,rootOut}}) => [bodyOut,rootOut].every(
      item => item.bodyCanScroll && !item.rootCanScroll && item.blocked && item.cleared),
  },
  '136841e7a834147df2235d72ba701d61aa6d0233': {
    fault: 'inline-hidden-measurement',
    baseline: correctContainerMeasurement,
    changed: ({inlineContainer:{attach,reapply,restored}}) =>
      restored.computedDisplay === 'none' && [attach,reapply].every(reads =>
        reads.length > 0 && reads.every(read => read.display === 'none' && read.width === 0)),
  },
  '8f60b62c9482c1e0044a0da57edf31bf29609e6c': {
    fault: 'margin-double-counted-right',
    baseline: row => rightAligns(row, '20px', 0),
    changed: row => rightAligns(row, '15px', 5),
  },
  '82cd076bfb3084e258f8e20af6cac570349822ce': {
    fault: 'margin-scalar-only',
    baseline: ({placement:{margins,viewport}}) => {
      const {offsets, opposite, directive} = margins;
      return atMargin(offsets.both,10,15) && atMargin(offsets.start,30,0) &&
        atMargin(offsets.scalar,20,20) &&
        atMargin(opposite,viewport.width-117,viewport.height-91) &&
        atMargin(directive.first,10,15) && atMargin(directive.reopened,30,0);
    },
    changed: ({placement:{margins}}) =>
      [margins.offsets.both,margins.offsets.start,margins.offsets.scalar,
        margins.directive.first,margins.directive.reopened].every(rect=>atMargin(rect,20,20)),
  },
  'c63d7353b0cc4d328fabd358e1f2568fc7c34486': {
    fault: 'placement-cross-realm-element',
    baseline: ({placement:{insertion}}) => insertion.distinctRealm &&
      wasInsertedAsSibling(insertion.local) && wasInsertedAsSibling(insertion.foreign),
    changed: ({placement:{insertion}}) => insertion.distinctRealm &&
      wasInsertedAsSibling(insertion.local) && insertion.foreign.before.inContainer &&
      insertion.foreign.reattached.inContainer && !insertion.foreign.before.inOriginDocument,
  },
  '02542de3b8798bd91a5eb5ae7b353df6849ba9d3': {
    fault: 'placement-transient-container',
    baseline: ({placement:{insertion}}) => wasInsertedAsSibling(insertion.local) &&
      !insertion.local.visitedContainer,
    changed: ({placement:{insertion}}) => wasInsertedAsSibling(insertion.local) &&
      insertion.local.visitedContainer,
  },
  '1fb58e94615143f9e6758f79d51c9a8dcb9d7726': {
    fault: 'placement-service-opt-out',
    baseline: ({placement}) => usesPopover(placement.observed.explicit) &&
      placement.observed.explicit.inContainer && placement.observed.disabled.configured === false &&
      placement.observed.disabled.attached && !placement.observed.disabled.popoverOpen,
    changed: ({placement}) => placement.observed.explicit.configured === false &&
      placement.observed.explicit.attached && !placement.observed.explicit.popoverOpen &&
      usesPopover(placement.observed.default),
  },
  'd5e734437b78f050e00e80d90c5bd71f35cda6af': {
    fault: 'placement-directive-opt-out',
    baseline: ({placement}) => placement.declarative.attached &&
      placement.declarative.opened && placement.declarative.inParent,
    changed: ({placement}) => placement.declarative.attached && placement.declarative.inContainer &&
      !placement.declarative.opened && !placement.declarative.inParent,
  },
  '59812dffb9f50abb2fd4dc5248212ccd99dc9204': {
    fault: 'placement-structural-opt-out',
    baseline: ({placement}) => usesPopover(placement.observed.unpositioned) &&
      placement.observed.unpositioned.inContainer && placement.observed.unpositioned.reattached.inContainer,
    changed: ({placement}) => placement.observed.unpositioned.configured === false &&
      placement.observed.unpositioned.attached && placement.observed.unpositioned.inContainer &&
      !placement.observed.unpositioned.popoverOpen,
  },
  '8e1890ba3e09f36b79295ed80c577be70acc400c': {
    fault: 'placement-global-container',
    baseline: ({placement}) => usesPopover(placement.observed.explicit) &&
      placement.observed.explicit.inContainer && placement.observed.explicit.reattached.inContainer &&
      !placement.observed.explicit.inBody,
    changed: ({placement}) => usesPopover(placement.observed.explicit) &&
      placement.observed.explicit.inBody && placement.observed.explicit.reattached.inBody &&
      !placement.observed.explicit.inContainer,
  },
  'df5180434327dd7a0b468f9eab467600e2222cac': {
    fault: 'placement-default',
    baseline: ({placement, legacySelect}) => {
      const {observed, viewport, origin} = placement;
      return usesPopover(observed.default) && usesPopover(observed.explicit) &&
        observed.disabled.configured === false && observed.disabled.popoverOpen === false &&
        [observed.default, observed.explicit, observed.disabled].every(value =>
          value.inContainer && matchesPosition(value.rect, (viewport.width - 72) / 2, (viewport.height - 36) / 2)) &&
        usesPopover(observed.inline) && observed.inline.afterOrigin &&
        observed.inline.reattached.afterOrigin && hasExactInsets(observed.inline) &&
        matchesPosition(observed.inline.rect, origin.x, origin.y + origin.height) &&
        observed.detached.attached && observed.detached.inDetachedParent &&
        !observed.detached.connected && !observed.detached.popoverOpen &&
        observed.detached.reattached.inDetachedParent && !observed.detached.reattached.connected &&
        legacySelect.popoverOpen;
    },
    changed: ({placement}) => placement.observed.default.configured === false &&
      placement.observed.default.inContainer && !placement.observed.default.popoverOpen &&
      usesPopover(placement.observed.explicit),
  },
  '93bdd110363e8f004fbf095f459374627837f19c': {
    fault: 'placement-point',
    baseline: ({placement}) => usesPopover(placement.observed.point) &&
      placement.observed.point.inContainer && placement.observed.point.reattached.inContainer &&
      hasExactInsets(placement.observed.point) &&
      matchesPosition(placement.observed.point.rect, placement.point.x, placement.point.y),
    changed: ({placement}) => usesPopover(placement.observed.point) &&
      placement.observed.point.inParent && !placement.observed.point.inContainer,
  },
  'a3b985fd85cb25c594871a2a579673a7b00c3128': {
    fault: 'placement-parent',
    baseline: ({placement}) => usesPopover(placement.observed.parent) &&
      placement.observed.parent.inParent && placement.observed.parent.reattached.inParent &&
      !placement.observed.parent.afterOrigin &&
      placement.declarative.opened && placement.declarative.inParent && !placement.declarative.inContainer &&
      matchesPosition(placement.observed.parent.rect, placement.origin.x, placement.origin.y + placement.origin.height),
    changed: ({placement}) => usesPopover(placement.observed.parent) && placement.observed.parent.inContainer &&
      placement.declarative.opened && placement.declarative.inContainer && !placement.declarative.inParent,
  },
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
