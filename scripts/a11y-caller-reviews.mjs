/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
/** Sixteen individual source/API decisions; canonical writes keep their existing owner. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {a11yCallerPrior, A11Y_CALLER_PRIOR} from './a11y-caller-contracts.mjs';
import {qualifiedA11yCallerRuntime} from './a11y-caller-runtime-evidence.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const raw = root => path => readFileSync(join(root, path));
const decisionsPath = 'compatibility/rc/a11y-caller-decisions.json';
const decisionsPin = '3a12e863aa818b7ab2036b71d1d9eda9cf7f9a279656156da6bee99286a11cac';
export const A11Y_CALLER_REVIEW = 'compatibility/f10/authored-use-reviews/a11y-callers.json';
const predecessorMain = {path: 'compatibility/rc/a11y-caller-current-source-review-main-v2.json',
  sha256: '67d0b11256bc0dcaa982fc7d70ed10ffd1659e279bf3817cdc7ecbc874496a89'};
const beforeMotionMain = {path: 'compatibility/rc/a11y-caller-current-source-review-main-v4.json',
  sha256: 'a617817831251d985c13ef81ac95a86fb388e979094b365f90e6f39c51eb476e'};
export const A11Y_CALLER_CURRENT_REVIEW = 'compatibility/rc/a11y-caller-current-source-review-main-v5.json';
export {a11yCallerPrior};

export function prepareA11yCallerReview({root = process.cwd(), read = raw(root)} = {}) {
  const qualified = qualifiedA11yCallerRuntime({root, read}), bytes = read(decisionsPath);
  assert.equal(hash(bytes), decisionsPin, 'changed individual accessibility decisions');
  const decisions = JSON.parse(bytes).decisions;
  assert.equal(Object.keys(decisions).length, 16);
  const ref = path => ({path, sha256: hash(read(path))});
  const evidence = [ref(A11Y_CALLER_PRIOR), ref(A11Y_CALLER_REVIEW), qualified.types.ref, qualified.ref,
    ...['compatibility/rc/a11y-caller-public-subjects.json', decisionsPath,
      'scripts/a11y-caller-contracts.mjs', 'scripts/a11y-caller-public-subjects.mjs',
      'scripts/a11y-caller-type-evidence.mjs', 'scripts/a11y-caller-runtime-evidence.mjs',
      'scripts/a11y-caller-reviews.mjs'].map(ref)];
  const result = {
    schema_version: 1, line: qualified.source.prior.line, status: 'reviewed',
    criteria: 'Sixteen individual public module, service, constructor/context and member roles. Genuine untouched tagged/minimum declarations, strict complete current caller graph and bounded genuine service/owned common-module/initial-focus runtime. Generated/native/packed/floor and independent audits remain separate.',
    reviews: qualified.source.facts.map(fact => {
      const decision = decisions[fact.file + ':' + fact.symbol];
      assert.ok(decision && decision.length > 300);
      assert.equal(fact.unused_import, false);
      return {...fact, conclusion: 'stable-public-peer', decision,
        reviewer: 'Codex primary implementer; individual current accessibility source/API review',
        independent_evidence: evidence,
        scope_limit: qualified.source.prior.line === 'main'
          ? 'This source and API review covers 116 strictly checked files at the advertised peer minimum. The SDK and owned helper runtime receipt records its explicit DOM and Angular protocols, real timers, and NgZone behavior.'
          : 'Named source/API role only. All118 raw current sources are strictly typed against this line\'s exact minimum. Genuine SDK services/modules use explicit DOM/visibility/color/Renderer2/Reflect protocols;real Node timers and NgZone plus borrowed Zone/RxJS are recorded. Complete owned common-module and initial-focus sources execute only on the selected current line,not on tagged16 or the other current line. Tagged FocusTrap/Factory deprecations are historical;current classes and consumed members are unmarked. No complete owned tooltip/snack/select or dialog-container runtime,generated factory/template/query,native focus/visibility/geometry/CSS/OS contrast/motion/paint,CSP,SSR,packed/AOT,full compiler/toolchain/consumer/peer floor or G01-G13 pass.'};
    }),
    source_closures_prepared: 16, frozen_prepared: 7, additional_prepared: 9,
    source_closures_integrated: 0, new_SHA_or_native_semantic_closures: 0,
    actual_native_packed_or_full_floor_qualified: false, g11_claim: 'not-passed',
  };
  if (result.line === 'main') {
    const prior = read(predecessorMain.path);
    assert.equal(hash(prior), predecessorMain.sha256, 'changed prior main A11y caller review');
    const decisions = rows => rows.map(({file, module, symbol, ledger, decision, conclusion}) =>
      ({file, module, symbol, ledger, decision, conclusion}));
    assert.deepEqual(decisions(result.reviews), decisions(JSON.parse(prior).reviews));
    result.predecessor_review = predecessorMain;
    result.current_source_epoch = qualified.source.current_parent;
  }
  return result;
}

export function inspectA11yCallerReview({root = process.cwd(), read = raw(root)} = {}) {
  const body = prepareA11yCallerReview({root, read});
  const path = body.line === 'main' ? A11Y_CALLER_CURRENT_REVIEW : A11Y_CALLER_REVIEW;
  assert.equal(hash(read(path)), hash(JSON.stringify(body, null, 2) + '\n'),
    'changed prepared individual accessibility review');
  if (body.line === 'main') {
    const beforeMotionBytes = read(beforeMotionMain.path);
    assert.equal(hash(beforeMotionBytes), beforeMotionMain.sha256, 'changed a11y review before the motion changes');
    const observations = review => review.reviews.map(({independent_evidence, ...observed}) => observed);
    assert.deepEqual(observations(body), observations(JSON.parse(beforeMotionBytes)));
  }
  body.review_ref = {path, sha256: hash(read(path))};
  return body;
}
