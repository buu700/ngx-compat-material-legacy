/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT-style license in LICENSE.
 */
import assert from 'node:assert/strict';

export const signalAccessorSubject = '54ae0b2aef8cfdece2f63d0e2bee62fbbe3c14ac';
export const inputIdentitySubject = '43d58eb2018dd30acd2005dd9ff8e7b2052dfca5';
export const inputModes = Object.freeze(['zoneful', 'zoneless']);

function verifyIdentity(value, id) {
  assert.deepEqual(value, {id,directiveId:id,labelFor:id,exactLabelTarget:true,exactDocumentTarget:true,matchingIds:1});
}

export function verifyInputObservations(rows, nonce) {
  assert.equal(rows.length, inputModes.length);
  for (const [index, mode] of inputModes.entries()) {
    const row = rows[index];
    assert.equal(row.id, nonce + '-' + index);
    assert.equal(row.mode, mode);
    assert.equal(row.activeZone, mode === 'zoneful');
    assert.equal(row.error, undefined);
    assert.deepEqual(row.errors, []);
    assert.equal(row.cleaned, true);
    assert.equal(row.tokenShared, true);
    assert.deepEqual(row.signals, ['legacy','peer'].map(name => ({
      name, initial:'initial', afterExternal:'external', externalCount:1,
      assigned:{directive:'assigned',signal:'assigned'},
      independent:{native:'dom-only',directive:'assigned',signal:'assigned'},
      plainNative:'plain-assigned',plainDirective:'plain-assigned',
    })));

    const ids = [];
    for (const name of ['legacy','peer']) {
      const {signal,plain,explicit} = row.identities[name];
      for (const item of [signal,plain]) {
        assert.match(item.id, /^mat-input-[0-9]+$/);
        verifyIdentity(item,item.id);
      }
      verifyIdentity(explicit,name+'-explicit-input');
      ids.push(signal.id,plain.id,explicit.id);
    }
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(row.duplicate.legacy.matchingIds, 2);
    assert.equal(row.duplicate.peer.matchingIds, 2);
    assert.equal(row.duplicate.peer.exactLabelTarget, false);
    assert.notEqual(row.duplicate.peer.labelFor, row.duplicate.peer.id);
    assert.throws(() => verifyIdentity(row.duplicate.peer,row.identities.peer.signal.id), {name:'AssertionError'});
  }
  return [
    {sha:signalAccessorSubject, contract:'writable-signal-value-accessor', passed:true},
    {sha:inputIdentitySubject, contract:'unique-input-identity-and-label-target', passed:true},
  ];
}
