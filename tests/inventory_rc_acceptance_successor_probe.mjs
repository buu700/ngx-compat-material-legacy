/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Run only in disposable scratch: adversarial inputs physically mutate files. */
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {readCheckerOwnerMember} from '../scripts/checker-owner-source.mjs';
import {inventoryRcAcceptanceSourceSuccessor} from '../scripts/inventory-rc-acceptance-source-successor.mjs';
const root = process.cwd();
const path = 'scripts/rc_acceptance.py';
const packetPaths = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35].map(version =>
  'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v' + version + '.json');
const read = path => readCheckerOwnerMember(root, path);
const [original, previous, ...successors] = packetPaths.map(path => JSON.parse(read(path)));
const transitions = successors.flatMap(packet => packet.transitions);
const current = transitions.at(-1).after;

let poison = false;
const callback = input => poison && input === path ? Buffer.from('changed source') : read(input);
const source = inventoryRcAcceptanceSourceSuccessor({root, read: callback});
const references = [original.before, original.after, previous.after, ...transitions.map(step => step.after)];
for (const ref of references) {
  assert.deepEqual(source.qualify(ref), current);
}
assert.throws(() => source.qualify({...current, sha256: '0'.repeat(64)}));
assert.throws(() => source.qualify({...current, bytes: current.bytes + 1}));

poison = true;
assert.throws(() => source.assertCurrent());
assert.throws(() => inventoryRcAcceptanceSourceSuccessor({root, read: callback}));
poison = false;
source.assertCurrent();

for (const input of [path, ...packetPaths]) {
  const old = read(input);
  try {
    writeFileSync(join(root, input), Buffer.concat([old, Buffer.from('\n')]));
    assert.throws(() => source.assertCurrent());
    assert.throws(() => inventoryRcAcceptanceSourceSuccessor({root, read: callback}));
  } finally {
    writeFileSync(join(root, input), old);
  }
  source.assertCurrent();
}
console.log(JSON.stringify({
  result: 'pass',
  selected_source_identities: references.length,
  selector_unknown_rejected: true,
  cold_late_physical_and_callback_rejected: true,
}));
