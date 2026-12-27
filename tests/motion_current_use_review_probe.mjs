/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {authoredUseReviewEvidencePhysical} from '../scripts/authored-use-inventory.mjs';

const packet = JSON.parse(readFileSync('compatibility/rc/main-motion-current-use-review-v1.json'));
const direct = packet.entries.filter(row => row.role === 'changed_source');
const support = packet.entries.filter(row => row.role === 'changed_support');
assert.equal(direct.length, 10);
assert.equal(support.length, 28);
assert.ok(direct.every(row => row.decision.length >= 80));
assert.equal(packet.artifact_or_audit_admission_granted, false);
const result = authoredUseReviewEvidencePhysical();
assert.equal(result.sha256, packet.roster_sha256);
assert.equal(result.inventory.complete, true);
assert.deepEqual(result.review_evidence, {reviewed:1736, insufficient:0, insufficient_uses:[]});
console.log(JSON.stringify({reviewed:1736, changed:direct.length, support:support.length}));
