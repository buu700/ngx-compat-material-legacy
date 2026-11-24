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
  return equal(outlet?.attached, attached) && outlet.mounted === true && equal(outlet.detached, detached);
}

export function portalLifecycleContracts(row) {
  const outlets = [row.declarative, row.dom, row.domWithAnchor];
  const displaysBindings = outlet => outlet?.first === outlet?.environment + ':pepperoni' &&
    outlet.second === outlet.environment + ':cheese';
  return {
    standaloneTemplate: equal(row.template, [true, true, 'Standalone template']) &&
      equal(row.templateDetached, detached),
    cleanInitialState: row.initialRefIsNull === true && equal(row.initial, [false, null, false, false]),
    createAndDetach: outlets.every(outletLifecycle) && equal(row.disposed, [false, true, false]),
    environmentHierarchy: equal(outlets.map(outlet => outlet?.environment), ['application', 'child', 'child']) &&
      equal(row.applicationFallback, ['application', 'application:default']),
    componentBindings: outlets.every(displaysBindings),
    componentDirectives: outlets.every(outlet => outlet?.highlighted === true),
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
    assert.deepEqual(rejected, expected ? [expected] : [], 'Portal contract results for ' + row.id);
    return {mode, fault, contracts};
  });
}
