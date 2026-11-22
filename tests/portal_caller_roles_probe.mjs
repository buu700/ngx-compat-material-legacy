/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
/** Replay the complete historical portal reviews and verify the current callers separately. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {isDeepStrictEqual} from 'node:util';
import {currentCoreRoleOccurrences} from '../scripts/core-view-use-current-roles.mjs';
import {
  portalRolePrior, portalRoleSourceFacts, preparePortalRoleReview, PORTAL_ROLES_RECIPE, PORTAL_ROLES_PRIOR,
} from '../scripts/portal-caller-roles.mjs';

const root = process.cwd();
const read = path => readFileSync(join(root, path));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const identity = ({file, module, symbol}) => JSON.stringify([file, module, symbol]);
const prior = portalRolePrior({root, read});
const typeProofPath = 'compatibility/rc/portal-caller-roles-public-' + (prior.line === 'main' ? 'main' : '21') + '.json';
const path = 'compatibility/f10/authored-use-reviews/portal-caller-roles.json';
const tooltip = 'legacy-tooltip/internal/tooltip-base.ts';
const sourcePath = file => 'projects/ngx-material-legacy/' + file;
const history = '011db05858d10a4f9725b4ad8f9fbe148b90ed52';
const tooltipRouting = 'ed48418972dced0093db69615bce795257d6b5c7';

function committed(commit, path) {
  return execFileSync('git', ['--no-replace-objects', 'show', commit + ':' + path], {
    cwd: root, maxBuffer: 24 * 1024 * 1024, env: {...process.env, GIT_NO_LAZY_FETCH: '1'},
  });
}

const ledgers = prior.ledgers.filter(member => member.path.includes('authored-dependency-'));
const historicalInputs = prior.line === 'main'
  ? new Map([...ledgers.map(member => member.path), sourcePath(tooltip)].map(path => [path, committed(history, path)]))
  : new Map();
const historicalRead = path => historicalInputs.get(path) ?? read(path);
const {facts} = portalRoleSourceFacts({root, read: historicalRead});
const body = preparePortalRoleReview({root, read: historicalRead, typeProofPath});
assert.deepEqual(body, JSON.parse(read(path)), 'changed individually reviewed portal roles');
assert.equal(facts.length, 25);
assert.equal(prior.sources.length, 13);
assert.equal(body.reviews.length, 25);
assert.equal(facts.reduce((total, fact) => total + fact.source_role.occurrences.length, 0), 36);
assert.equal(facts.reduce((total, fact) => total + fact.source_role.complete_caller_members.length, 0), 47);
for (const review of body.reviews) {
  assert.ok(review.decision.length > 160);
  assert.ok(review.source_role.complete_caller_members.length);
  assert.ok(review.independent_evidence.length >= 6);
}

const paths = [
  PORTAL_ROLES_PRIOR, PORTAL_ROLES_RECIPE, typeProofPath,
  ...prior.sources.map(member => member.path), ...prior.evidence.map(member => member.path),
];
assert.equal(new Set(paths).size, paths.length);
for (const path of paths) {
  const bytes = Buffer.concat([historicalRead(path), Buffer.from('\n')]);
  assert.throws(() => preparePortalRoleReview({
    root, typeProofPath, read: member => member === path ? bytes : historicalRead(member),
  }), {code: 'ERR_ASSERTION'}, path);
}
let changed = false;
const selected = prior.sources[0].path;
const late = path => changed && path === selected
  ? Buffer.concat([historicalRead(path), Buffer.from('\n')]) : historicalRead(path);
preparePortalRoleReview({root, typeProofPath, read: late});
changed = true;
assert.throws(() => preparePortalRoleReview({root, typeProofPath, read: late}), {code: 'ERR_ASSERTION'});

const reviewRef = {path, sha256: hash(read(path))};
const historicalRows = new Map();
for (const ledger of ledgers) {
  const frozen = ledger.path.endsWith('/authored-dependency-dispositions.json');
  const rows = JSON.parse(historicalRead(ledger.path)).symbol_uses;
  assert.equal(rows.length, frozen ? 1736 : 336);
  historicalRows.set(ledger.path, rows);
  for (const selected of prior.selected.filter(row => row.ledger === ledger.path)) {
    const before = selected.integration_beforeimage;
    assert.ok(before, 'missing exact portal row preimage');
    const actual = rows.find(row => identity(row) === identity(before));
    const expected = structuredClone(before);
    if (selected.integration_action === 'refresh-source-review') {
      if (before.source_review && !isDeepStrictEqual(before.source_review, reviewRef)) {
        const previous = expected.source_review_history ?? [];
        previous.push({
          source_parent: prior.source_parent,
          prior_source_review: before.source_review,
          reason: 'Retain the immediately previous complete review while refreshing this named caller against the authenticated current source epoch.',
        });
        expected.source_review_history = previous;
      }
      expected.source_review = reviewRef;
      if (Object.hasOwn(expected, 'candidate_source_sha256')) {
        expected.candidate_source_sha256 = facts.find(fact => identity(fact) === identity(before)).candidate_source_sha256;
      }
    }
    assert.deepEqual(actual, expected, 'changed historical portal closure or lost history');
  }
}

let currentSourceSuccessors = 0;
let currentReviewSuccessors = 0;
if (prior.line === 'main') {
  const routedTooltip = committed(tooltipRouting, sourcePath(tooltip));
  function verifyCurrentSource(path, bytes) {
    const expected = path === sourcePath(tooltip)
      ? routedTooltip : Buffer.from(prior.sources.find(member => member.path === path).text);
    assert.deepEqual(bytes, expected, 'changed current portal caller: ' + path);
    return bytes;
  }
  const current = new Map(prior.sources.map(member => [member.path, verifyCurrentSource(member.path, read(member.path))]));
  assert.throws(() => verifyCurrentSource(sourcePath(tooltip),
    Buffer.concat([routedTooltip, Buffer.from('\n')])), {code: 'ERR_ASSERTION'});
  const currentReviewFiles = new Map([
    [tooltip, ['31ce2973f765738748f26876aaa8c161f0ca1f11', 'tooltip-material16-routing-current-source-v1']],
    ['legacy-autocomplete/internal/autocomplete-trigger-base.ts', ['0420d1c2d3a34947b3e7757e0a532df7b9f48380', 'autocomplete-dependent-current-source-v2']],
    ['legacy-menu/internal/menu-trigger-base.ts', ['e556edd8e027677333ca06ddd8759d51df36a102', 'menu-eight-dependent-spec-review-v1']],
  ]);
  const withoutLines = ({occurrences, complete_caller_members, ...rest}) => ({
    ...rest,
    occurrences: occurrences.map(({line, ...occurrence}) => occurrence),
    complete_caller_members: complete_caller_members.map(({line, ...member}) => member),
  });
  const qualifier = (fact, bytes) => {
    const now = currentCoreRoleOccurrences(bytes.toString(), fact);
    for (const member of now.complete_caller_members) {
      member.reasons = member.reasons.map(reason => reason.startsWith('Core:') ? 'Portal:' + reason.slice(5) : reason);
    }
    assert.deepEqual(withoutLines(now), withoutLines(fact.source_role), 'changed portal caller semantics: ' + identity(fact));
  };
  const liveRows = new Map(ledgers.map(({path}) => [path, JSON.parse(read(path)).symbol_uses]));
  assert.deepEqual([...liveRows.values()].map(rows => rows.length), [1736, 338]);
  for (const fact of facts) {
    const bytes = current.get(sourcePath(fact.file));
    qualifier(fact, bytes);
    if (hash(bytes) !== fact.candidate_source_sha256) currentSourceSuccessors++;
    const key = identity(fact);
    const actual = liveRows.get(fact.ledger).find(row => identity(row) === key);
    const historical = historicalRows.get(fact.ledger).find(row => identity(row) === key);
    const successor = currentReviewFiles.get(fact.file);
    if (successor) {
      const [commit, report] = successor;
      const reviewPath = 'compatibility/f10/authored-use-reviews/' + report + '.json';
      const committedReview = committed(commit, reviewPath);
      assert.deepEqual(read(reviewPath), committedReview);
      const rows = JSON.parse(committed(commit, fact.ledger)).symbol_uses;
      assert.deepEqual(actual, rows.find(row => identity(row) === key));
      assert.equal(actual.source_review.path, reviewPath);
      assert.equal(actual.source_review.sha256, hash(committedReview));
      assert.equal(actual.source_review.bytes, committedReview.length);
      currentReviewSuccessors++;
    } else {
      assert.deepEqual(actual, historical);
    }
    const reviewBytes = read(actual.source_review.path);
    assert.equal(hash(reviewBytes), actual.source_review.sha256);
    const review = JSON.parse(reviewBytes).reviews.find(row => identity(row) === key);
    assert.equal(review.candidate_source_sha256, hash(bytes));
    assert.equal(review.conclusion, 'stable-public-peer');
    assert.equal(actual.status, 'reviewed');
    assert.equal(actual.disposition, 'closed');
  }
  assert.equal(currentSourceSuccessors, 2);
  assert.equal(currentReviewSuccessors, 4);
}

const report = {
  schema_version: 1,
  line: prior.line,
  individual_caller_roles: 25,
  current_source_files: 13,
  identifier_uses: 36,
  complete_enclosing_members: 47,
  strict_public_type_models: 3,
  source_and_evidence_corruptions_rejected: paths.length,
  late_mutation_rejected: true,
  selected_ledger_rows_replaced_exactly: true,
  source_closures_prepared: 25,
  source_closures_integrated: prior.selected.filter(row => row.integration_action === 'refresh-source-review').length,
  current_source_successors: currentSourceSuccessors,
  current_review_successors: currentReviewSuccessors,
  actual_native_packed_or_floor_qualified: false,
  g11_claim: 'not-passed',
};
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(report, null, 2) + '\n', {flag: 'wx'});
console.log(JSON.stringify(report));
