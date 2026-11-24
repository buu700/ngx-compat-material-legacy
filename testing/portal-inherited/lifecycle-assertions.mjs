/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import assert from 'node:assert/strict';
import {isDeepStrictEqual as equal} from 'node:util';

const modes = ['zoneful', 'zoneless'];
const faults = [null, 'no-child-environment', 'no-binding', 'no-directive'];
export const portalLifecycleCases = Object.freeze(modes.flatMap(mode =>
  faults.map(fault => Object.freeze({mode, fault}))));

const attached = [true, true];
const detached = [false, false, true];

function outletLifecycle(outlet) {
  return equal(outlet?.attached, attached) && equal(outlet.detached, detached);
}

export function portalLifecycleContracts(row) {
  const displays = (outlet, environment) => outlet?.first === environment + ':pepperoni' &&
    outlet.second === environment + ':cheese';
  return {
    standaloneTemplate: equal(row.template, [true, true, 'Standalone template']) &&
      equal(row.templateDetached, detached),
    cleanInitialState: row.initialRefIsNull === true && equal(row.initial, [false, null, false, false]),
    createAndDetach: outletLifecycle(row.declarative) && outletLifecycle(row.dom) &&
      equal(row.disposed, [false, true, false]),
    environmentHierarchy: row.dom?.first?.startsWith('child:') === true &&
      row.declarative?.first?.startsWith('application:') === true &&
      equal(row.applicationFallback, ['application', 'application:default']),
    componentBindings: displays(row.declarative, 'application') &&
      row.dom?.first?.endsWith(':pepperoni') === true && row.dom?.second?.endsWith(':cheese') === true,
    componentDirectives: row.declarative?.highlighted === true && row.dom?.highlighted === true,
    packedDialog: equal(row.ownedDialog, [true, 'application:default']) &&
      row.ownedDialogDestroyed === true && row.dialogClosedSignal === true,
  };
}

export function verifyPortalLifecycle(observations, nonce) {
  assert.equal(observations.length, portalLifecycleCases.length);
  return observations.map((row, index) => {
    const {mode, fault} = portalLifecycleCases[index];
    assert.equal(row.id, nonce + '-' + index);
    assert.equal(row.mode, mode);
    assert.equal(row.fault, fault);
    assert.equal(row.activeZone, mode === 'zoneful');
    assert.equal(row.error, undefined);

    const contracts = portalLifecycleContracts(row);
    const rejected = Object.entries(contracts).filter(([, ok]) => !ok).map(([name]) => name);
    const expected = {
      'no-child-environment': 'environmentHierarchy',
      'no-binding': 'componentBindings',
      'no-directive': 'componentDirectives',
    }[fault];
    assert.deepEqual(rejected, expected ? [expected] : []);
    return {mode, fault, contracts};
  });
}
