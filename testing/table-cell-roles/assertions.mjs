/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import assert from 'node:assert/strict';

const implementations = ['peer', 'legacy'];
const layouts = ['native', 'flex'];
const roles = ['table', 'grid', 'treegrid'];
const expected = implementations.flatMap(implementation => layouts.flatMap(layout =>
  roles.map(role => ({implementation, layout, role, name: implementation + '-' + layout + '-' + role}))));

export const tableCellRoleModes = Object.freeze(['zoneful', 'zoneless']);

function expectedRow(spec, replacement) {
  const cellRole = spec.role === 'table' ? 'cell' : 'gridcell';
  const liveTableRole = replacement && spec.role === 'table' ? 'grid' : spec.role;
  return {
    ...spec,
    liveTableRole,
    cellRoles: [['columnheader'], [replacement ? 'gridcell' : cellRole], [cellRole]],
    body: replacement ? 'replacement' : 'first',
  };
}

export function verifyTableCellRoles(observations, nonce) {
  assert.equal(observations.length, tableCellRoleModes.length);
  return observations.map((row, index) => {
    const mode = tableCellRoleModes[index];
    assert.equal(row.id, nonce + '-' + index);
    assert.equal(row.mode, mode);
    assert.equal(row.activeZone, mode === 'zoneful');
    assert.equal(row.error, undefined);
    assert.deepEqual(row.initial, expected.map(spec => expectedRow(spec, false)));
    assert.deepEqual(row.changed, expected.map(spec => expectedRow(spec, true)));
    return {mode, initialCount: row.initial.length, replacementCount: row.changed.length};
  });
}

export function verifyTableCellRoleControls(observations, nonce) {
  const controls = [
    ['implicit-native-role', row => row[0].initial[0].cellRoles[1][0] = null],
    ['stale-replacement-role', row => row[0].changed[0].cellRoles[1][0] = 'cell'],
    ['retained-footer-role-changed', row => row[1].changed[6].cellRoles[2][0] = 'gridcell'],
    ['missing-flex-cell', row => row[1].initial.splice(9, 1)],
  ];
  return controls.map(([name, mutate]) => {
    const altered = structuredClone(observations);
    mutate(altered);
    assert.throws(() => verifyTableCellRoles(altered, nonce), {name: 'AssertionError'});
    return {name, rejected: true};
  });
}
