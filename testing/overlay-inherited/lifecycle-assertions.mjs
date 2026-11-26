/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';

const backdropState = (connected, pointerEvents = '') => ({connected, pointerEvents});
const retainedPane = {connected: true, marked: true, attached: false};

const contracts = {
  'backdrop-lifetime': observation => {
    assert.deepEqual(observation.firstClicks, [1, 1]);
    assert.deepEqual(observation.leaving, [backdropState(true, 'none'), backdropState(true, 'none')]);
    assert.deepEqual(observation.whileBLeaving, {
      oldA: backdropState(false, 'none'),
      oldB: backdropState(true, 'none'),
      newA: backdropState(true),
      aClicks: 2,
      bClicks: 1,
      sameA: false,
    });
    assert.deepEqual(observation.afterB, {
      oldB: backdropState(false, 'none'),
      newA: backdropState(true),
      aAttached: true,
      bAttached: false,
    });
    assert.deepEqual(observation.afterDispose, [
      backdropState(false, 'none'), backdropState(false, 'none'), backdropState(false),
    ]);
  },
  'pane-lifetime': observation => {
    assert.deepEqual(observation.retainedBeforeObserver, retainedPane);
    assert.deepEqual(observation.retainedBeforeReattach, retainedPane);
    const retained = observation.observer === 'unavailable';
    assert.deepEqual(observation.removedByObserver, {connected: retained, marked: retained, attached: false});
    assert.deepEqual(observation.retainedNewAttachment, {
      connected: true, marked: true, attached: true, newContent: true,
    });
    assert.deepEqual(observation.select, {
      open: true, close: true, reopen: true, originalPanelDetached: true, afterDestroy: true,
    });
  },
  'render-cleanup': observation => {
    const {reattached, disposed, emptyDetaches} = observation.renderLifetime;
    assert.equal(reattached.changedHandle, true);
    assert.equal(reattached.firstDestroyed, 1);
    assert.equal(reattached.secondDestroyed, 0);
    assert.ok(Number.isSafeInteger(reattached.processPositions) && reattached.processPositions >= 0);
    assert.deepEqual(disposed, {
      firstDestroyed: 1, secondDestroyed: 1,
      processPositions: reattached.processPositions, disposeStrategy: 1,
    });
    assert.deepEqual(emptyDetaches, {hostRemoved: true, classRemoved: true});
  },
  'deferred-positioning': ({renderLifetime}) => {
    assert.deepEqual(renderLifetime.measuredBeforeRender, []);
    assert.ok(renderLifetime.measuredAfterRender.length > 0);
    assert.ok(renderLifetime.measuredAfterRender.every(width => width === 123));
  },
  'effect-attachment-empty-detach': ({renderLifetime}) => {
    assert.deepEqual(renderLifetime.effectLifecycle, {
      opened:true, detached:true, hostRemoved:true, classRemoved:true,
    });
  },
  'outside-pointer-origin': observation => {
    const cases = observation.connectedCases;
    assert.deepEqual(Object.keys(cases).sort(), ['directive', 'element', 'elementRef', 'point']);
    for (const name of ['directive', 'element', 'elementRef']) {
      assert.deepEqual(cases[name].clicks, ['connected-outside']);
    }
    assert.deepEqual(cases.point.clicks, ['connected-source', 'connected-source-child', 'connected-outside']);
  },
  'position-output-zone': observation => {
    const cases = observation.connectedCases;
    for (const name of ['directive', 'element', 'elementRef', 'point']) {
      const result = cases[name];
      assert.equal(result.appliedInsideZone, false);
      assert.deepEqual(result.position, [{zone: observation.mode === 'zoneful', originX: 'end'}]);
    }
  },
  'imperative-attachment': observation => {
    const {initialManual, firstManual, secondManual, repeatedDetach, reopenedManual} = observation.resultManual;
    const id = initialManual.id;
    const state = (active, attachEvents, detachEvents) => ({
      open: active, attached: active, showing: active, id, attachEvents, detachEvents,
    });
    assert.deepEqual(initialManual, state(false, 0, 0));
    assert.deepEqual(firstManual, state(true, 1, 0));
    assert.deepEqual(secondManual, state(false, 1, 1));
    assert.deepEqual(repeatedDetach, secondManual);
    assert.deepEqual(reopenedManual, state(true, 2, 1));
  },
  'overlay-identity': observation => {
    const {paneIds, initialManual, reopenedManual} = observation.resultManual;
    assert.equal(paneIds.length, 5);
    assert.equal(new Set(paneIds).size, paneIds.length);
    assert.ok(paneIds.every(id => /^cdk-overlay-[a-z0-9-]+$/i.test(id)));
    assert.equal(paneIds[0], initialManual.id);
    assert.equal(initialManual.id, reopenedManual.id);
  },
  'popover-without-body': observation => {
    assert.deepEqual(observation.picker.normalPopover, {supported: true, configured: true, manual: 'manual'});
    assert.deepEqual(observation.picker.withoutBody, {
      bodyAbsent: true, configured: false, manual: null, managedContainer: true,
    });
  },
  'per-overlay-animations': observation => {
    assert.deepEqual(observation.picker.motionBefore, [false, true]);
    assert.deepEqual(observation.picker.motionAfter, [backdropState(true, 'none'), backdropState(false)]);
    assert.deepEqual(observation.picker.motionFinished, [backdropState(false, 'none'), backdropState(false)]);
    assert.deepEqual(observation.picker.scopeMotion, {
      leaving:[backdropState(false), backdropState(true,'none')],
      finished:[backdropState(false), backdropState(false,'none')],
    });
  },
};

export const overlayLifecycleContracts = Object.freeze(Object.keys(contracts));

export function verifyOverlayLifecycle(observations) {
  assert.equal(observations.length, 4);
  const routes = observations.map(row => `${row.mode}/${row.observer}`).sort();
  assert.deepEqual(routes, ['zoneful/native', 'zoneful/unavailable', 'zoneless/native', 'zoneless/unavailable']);
  for (const observation of observations) {
    assert.equal(observation.error, undefined);
    assert.equal(observation.activeZone, observation.mode === 'zoneful');
  }

  const results = [];
  for (const [id, verify] of Object.entries(contracts)) {
    for (const observation of observations) {
      try {
        verify(observation);
      } catch (error) {
        throw new Error(`${id} failed under ${observation.mode}/${observation.observer}`, {cause: error});
      }
    }
    results.push({id, passed: true});
  }
  return results;
}
