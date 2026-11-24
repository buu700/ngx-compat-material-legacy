/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

import {bootstrapPreparationEntryOk, requiresBootstrapPreparation} from '../scripts/bootstrap-stability-evidence.mjs';
import {candidateSourceEvidenceOk} from '../scripts/upstream-candidate-source-evidence.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = path => readFileSync(resolve(root, path));
const hash = raw => createHash('sha256').update(raw).digest('hex');
const ledger = JSON.parse(read('compatibility/f10/disposition-ledger/ledger.json'));
const entries = ledger.entries.filter(requiresBootstrapPreparation);
assert.equal(entries.length, 9);

const successes = [];
let rejected = 0;
for (const entry of entries) {
  const proof = entry.individual_proof;
  assert(bootstrapPreparationEntryOk(entry, proof, read), entry.sha);
  assert(candidateSourceEvidenceOk(proof, read, () => []), entry.sha);

  const noScope = structuredClone(proof);
  delete noScope.source_evidence_scope;
  assert(!bootstrapPreparationEntryOk(entry, noScope, read));
  assert(!candidateSourceEvidenceOk(noScope, read, () => []));

  const noBindings = structuredClone(proof);
  delete noBindings.current_bootstrap_source_bindings;
  assert(!bootstrapPreparationEntryOk(entry, noBindings, read));

  const report = JSON.parse(read(entry.evidence_report));
  const review = report.reviews.find(item => item.sha === entry.sha);
  const changed = review.reviewed_source_updates[0].path;
  const mutate = target => path => path === target ? Buffer.concat([read(path), Buffer.from(' ')]) : read(path);
  for (const path of [
    changed,
    review.prior_evidence.path,
    proof.current_bootstrap_source_bindings.path,
    'scripts/bootstrap-stability-evidence.mjs',
  ]) {
    assert(!bootstrapPreparationEntryOk(entry, proof, mutate(path)), path);
    assert(!candidateSourceEvidenceOk(proof, mutate(path), () => []), path);
  }

  review.historical_source_review.sha256 = '0'.repeat(64);
  const forgedBytes = Buffer.from(JSON.stringify(report));
  const forged = {...entry, source_check: {...entry.source_check, evidence_report_sha256: hash(forgedBytes)}};
  const readForgery = path => path === entry.evidence_report ? forgedBytes : read(path);
  assert(!bootstrapPreparationEntryOk(forged, proof, readForgery));

  assert(!bootstrapPreparationEntryOk({...entry, reason: 'Changed existing source decision'}, proof, read));
  rejected += 8;
  successes.push(entry.sha);
}
console.log(JSON.stringify({qualified_source_reviews: successes, rejected_source_controls: rejected,
  native_or_release_admission: false}));
