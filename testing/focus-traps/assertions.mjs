/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';

export const focusTrapModes = ['zoneful', 'zoneless'];
const selectedRadios = [{checked: false, tabIndex: -1}, {checked: true, tabIndex: 0}];
const closedDialog = {closed: true, active: 'trigger', panelPresent: false, anchors: 0};
const inputValues = [
  ['null', false], ['undefined', false], ['false', false], ['string-false', false],
  ['attribute-present', true], ['true', true], ['string-true', true],
  ['capitalized-false', true], ['string-zero', true], ['numeric-zero', true],
];

export function verifyFocusTrapReadiness(observations, nonce) {
  assert.equal(observations.length, focusTrapModes.length);
  for (const [index, mode] of focusTrapModes.entries()) {
    const facts = observations[index];
    assert.equal(facts.id, nonce + '-' + index);
    assert.equal(facts.mode, mode);
    assert.equal(facts.activeZone, mode === 'zoneful');
    assert.equal(facts.error, undefined);
    assert.deepEqual(facts.staticInputs, {enabled: true, autoCapture: false});
    assert.deepEqual(facts.inputs, inputValues.map(([value, enabled]) => ({
      value, enabled, autoCapture: enabled,
      active: enabled ? 'coercion-first' : null,
      anchorTabIndices: enabled ? [0, 0] : [-1, -1],
    })));
    for (const name of ['factory', 'configurable']) {
      const trap = facts[name];
      assert.deepEqual(trap.before, {resolved: false, active: 'trigger'});
      assert.deepEqual(trap.after, {resolved: true, active: name + '-first', attached: true, anchors: 2});
      assert.equal(trap.removed, true);
    }
    assert.equal(facts.configurable.outside, 'configurable-first');
    assert.deepEqual(facts.directive, {active: 'capture-first', anchors: 2});
    assert.deepEqual(facts.removedDirective, {active: 'trigger', anchors: 0});
    assert.deepEqual(facts.emptyFocusable, {focused: ['root', 'root'], removed: true});
    assert.deepEqual(facts.emptyUnfocusable, {focused: ['anchor', 'anchor'], removed: true});
    assert.deepEqual(facts.emptyDialog, {
      focused: ['root', 'root'], panelRemoved: true, anchorsRemoved: true, restored: 'trigger',
    });

    assert.deepEqual(facts.cdkOpened, {active: 'cdk-first', anchors: 2});
    assert.deepEqual(facts.cdkRestored, {active: 'trigger', anchors: 0});
    assert.deepEqual(facts.nativeSettled, {
      active: 'native-beta', checked: [false, true], tabIndices: [-1, 0],
    });
    assert.deepEqual(facts.nativeRestored, {active: 'trigger', anchors: 0});

    assert.deepEqual(facts.dialogAfterOpened, {active: 'radio-beta', anchors: 2, radio: selectedRadios});
    assert.deepEqual(facts.keyboard, {fromLast: 'dialog-last', forward: 'radio-beta', backward: 'dialog-last'});
    assert.deepEqual(facts.close, closedDialog);
    assert.deepEqual(facts.inert, {
      opened: {active: 'usable-first', anchors: 2},
      keyboard: {fromLast: 'usable-last', forward: 'usable-first', backward: 'usable-last'},
      close: closedDialog,
    });
  }
  return [
    'factory-readiness-and-inert-lifecycle',
    'directive-capture-and-restore',
    'directive-boolean-input-transforms',
    'empty-trap-root-fallback',
    'cdk-dialog-autofocus-and-close',
    'native-material-dialog-focus-with-motion-disabled',
    'legacy-dialog-radio-focus-wrap-and-close',
    'legacy-dialog-skips-inert-focus-targets',
  ];
}

export function verifyFocusTrapControls(observations, nonce) {
  const changes = [
    ['early-ready', facts => facts.factory.before.resolved = true],
    ['lost-inertness', facts => facts.configurable.outside = 'trigger'],
    ['unrestored-directive', facts => facts.removedDirective.active = 'capture-first'],
    ['uncoerced-false-input', facts => facts.inputs.find(row => row.value === 'string-false').autoCapture = 'false'],
    ['lost-empty-root-fallback', facts => facts.emptyFocusable.focused[0] = 'anchor'],
    ['unexpected-unfocusable-root-fallback', facts => facts.emptyUnfocusable.focused[1] = 'root'],
    ['lost-legacy-empty-dialog-root-fallback', facts => facts.emptyDialog.focused[1] = 'anchor'],
    ['missing-cdk-anchors', facts => facts.cdkOpened.anchors = 0],
    ['unfocused-native-selection', facts => facts.nativeSettled.active = 'trigger'],
    ['wrong-legacy-focus', facts => facts.dialogAfterOpened.active = 'radio-alpha'],
    ['unwrapped-keyboard', facts => facts.keyboard.forward = 'trigger'],
    ['unfocused-inert-dialog', facts => facts.inert.opened.active = 'trigger'],
    ['unwrapped-inert-dialog', facts => facts.inert.keyboard.backward = null],
    ['wrong-invocation', facts => facts.id = 'other'],
  ];
  for (const [id, mutate] of changes) {
    const changed = structuredClone(observations);
    mutate(changed[1]);
    assert.throws(() => verifyFocusTrapReadiness(changed, nonce), assert.AssertionError, id);
  }
  return changes.map(([id]) => id);
}
