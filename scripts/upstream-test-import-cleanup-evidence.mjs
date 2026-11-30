/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {analyzeTestImportCleanup} from './upstream-test-import-cleanup-analysis.mjs';
import {UNUSED_FIXTURE_PROFILES, unusedModernFixtureScope} from './upstream-unused-modern-fixture-scope.mjs';
import {TEST_SETUP_PROFILES, individualTestSetupScope} from './upstream-individual-test-setup-scope.mjs';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {mainTooltipRoutingSource} from './tooltip-material16-routing-epoch.mjs';
import {
  dialogCloseInventoryCommit, historicalSpecInventoryCommit, labelInputInventoryCommit, lazyMenuTimingCommit,
  selectModalInventoryCommit,
} from './current-historical-spec-inventory.mjs';
export const TEST_IMPORT_ROLE = 'C04 complete31 test import cleanup predicate and residual reviews';
export const TEST_IMPORT_CAPSULE = 'compatibility/rc/upstream-test-import-cleanup-subjects.json.gz';
export const TEST_IMPORT_SHAS = Object.freeze([
  "1c605257faf3f2bb2f19ce31ef26be55794c834a",
  "0be125bba77b30979a65742b1e96e5bcc0d6606b",
  "fc137406bee2215c3ce3b269258d76a7701b2802",
  "41d618a1f99d204085408dde35a6f5257d7b3d5c",
  "08c5e85f9b399c06e1273dad8c28b785bf4290c8",
  "56ab9da78bbca03556c97fd3784c09347cf2f428",
  "138729677d59d38485dc9a839b3bf13eed29450e",
  "0a93106b35347418657c98aff81def14b63478dd",
  "22e6b5d99954d7696ca63befc52ae4f632fbcb5a",
  "72ccf0b39930ff06d01eded934e6345b208c5ded",
  "a2a34f787ec2d3620d3cb0e4b3549f503cc54dd3",
  "750b35cc09b55e88fe640c29a7ae0f5760707622",
  "9310a98726139c49cbb425f66eab3809228080b2",
  "678e93e3c085d0919478a07a5a5fa31b5570f7f4",
  "c3ba13317df4019926ab3f16c1ced544928dd858",
  "d2511172d6b414cb5a1fef16eabe8b874df0444a",
  "4fce6e317b51eab7e78d1fef355286d3ad66f488",
  "210493675807bf10bf82fae9a1422bb93826ab98",
  "8f0bde9c3976175e62685a5c0764b5d5626accbd",
  "76f1bc1a8fe0ad1b8b7198a69169fb2e53811e30",
  "195260b58ba90de63ff69c2ceed6af9d45c57b82",
  "459136f8b57267701f7a5eff64d8c6418389d802",
  "dd44d8663809c7bd563b316b63d7e8326cc94228",
  "a2a960a690e4d9dbb4f862585121eb150c280923",
  "48d92c8ca699118524d82ab2b0b51d9848b7a7b4",
  "5a33fda92ca8dbaf4dc09389bf8631a6fa946e5e",
  "2638169963689dd74cb485b9d76740ab98bcad49",
  "c07b524e34e8b3978645d698ebe40812f6701349",
  "8cda5c5f1dfb17cf0a7756ce7906e8deee793560",
  "a960163f2f9b32441e688e50791f7832e9044806",
  "b9d5a95b93b030a4f95c6ee56b1182fcebdc050d"
]);
export const TEST_IMPORT_QUALIFIED = Object.freeze([
  "fc137406bee2215c3ce3b269258d76a7701b2802",
  "08c5e85f9b399c06e1273dad8c28b785bf4290c8",
  "56ab9da78bbca03556c97fd3784c09347cf2f428",
  "138729677d59d38485dc9a839b3bf13eed29450e",
  "0a93106b35347418657c98aff81def14b63478dd",
  "22e6b5d99954d7696ca63befc52ae4f632fbcb5a",
  "72ccf0b39930ff06d01eded934e6345b208c5ded",
  "750b35cc09b55e88fe640c29a7ae0f5760707622",
  "9310a98726139c49cbb425f66eab3809228080b2",
  "678e93e3c085d0919478a07a5a5fa31b5570f7f4",
  "d2511172d6b414cb5a1fef16eabe8b874df0444a",
  "4fce6e317b51eab7e78d1fef355286d3ad66f488",
  "210493675807bf10bf82fae9a1422bb93826ab98",
  "76f1bc1a8fe0ad1b8b7198a69169fb2e53811e30",
  "459136f8b57267701f7a5eff64d8c6418389d802",
  "dd44d8663809c7bd563b316b63d7e8326cc94228",
  "48d92c8ca699118524d82ab2b0b51d9848b7a7b4",
  "5a33fda92ca8dbaf4dc09389bf8631a6fa946e5e",
  "2638169963689dd74cb485b9d76740ab98bcad49",
  "8cda5c5f1dfb17cf0a7756ce7906e8deee793560",
  "a960163f2f9b32441e688e50791f7832e9044806",
  "b9d5a95b93b030a4f95c6ee56b1182fcebdc050d"
]);
const hash = x => createHash('sha256').update(x).digest('hex');
const gitHash = (kind, text) => createHash('sha1').update(`${kind} ${Buffer.byteLength(text)}\0`).update(text).digest('hex');
const contextPaths = ['projects/ngx-material-legacy/tsconfig.lib.json', 'projects/ngx-material-legacy/ng-package.json',
  'testing/legacy-runner/historical-inventory.json', 'testing/legacy-runner/historical-specs.json', 'scripts/run-legacy-artifact-suite.mjs'];

/** Full immutable commit/patch/blob membership, including example and zone specs. */
export function readTestImportSubjects(readMember) {
  const stored = readMember(TEST_IMPORT_CAPSULE);
  assert.equal(hash(stored), '526d1b0bed65cf20ba3e2cd6ee980c595d2f5181b0b17f229a0942d953a995de');
  const raw = gunzipSync(stored); assert.equal(hash(raw), '185c22c3c5e7b29c2f748f8a86ca273faf511f22b3f24c2cbb671cd8603b2621');
  const packet = JSON.parse(raw); assert.equal(packet.schema_version, 1);
  assert.deepEqual(packet.subjects.map(s => s.sha), TEST_IMPORT_SHAS);
  for (const subject of packet.subjects) {
    assert.equal(gitHash('commit', subject.raw_commit), subject.sha);
    assert.deepEqual(subject.raw_commit.split('\n').filter(x => x.startsWith('parent ')), ['parent ' + subject.parent]);
    assert.equal(hash(subject.diff), subject.diff_sha256);
    const paths = subject.diff.split('\n').filter(x => x.startsWith('diff --git ')).map(x => x.split(' b/')[1]);
    assert.deepEqual(paths, subject.members.map(m => m.path));
    assert.ok(paths.length && paths.every(p => p.startsWith('src/') && p.endsWith('.spec.ts')));
    for (const member of subject.members) {
      for (const side of ['before', 'after']) {
        assert.equal(gitHash('blob', member[side].text), member[side].git_blob);
        assert.equal(hash(member[side].text), member[side].sha256);
      }
      assert.ok(subject.diff.includes('index ' + member.before.git_blob + '..' + member.after.git_blob));
    }
  }
  assert.equal(packet.subjects.reduce((n, s) => n + s.members.length, 0), 79);
  return packet.subjects;
}

/** Import-only closure never covers providers, retained callbacks, fixture changes or assertions. */
let immutableSourceAnalysis;
export function analyzeTestImportSubjects(readMember) {
  // Authenticate on every read. Only immutable upstream analysis is reused;
  // current branch ownership and retained fixture contexts are always rechecked.
  const subjects = readTestImportSubjects(readMember);
  if (immutableSourceAnalysis) return structuredClone(immutableSourceAnalysis);
  immutableSourceAnalysis = subjects.map(s => {
    const members = s.members.map(m => {
      try {return {accepted: true, ...analyzeTestImportCleanup(m.path, m.before.text, m.after.text)};}
      catch (error) {return {path: m.path, accepted: false, reason: error.message.split('\n')[0]};}
    });
    const accepted = members.every(m => m.accepted);
    assert.equal(accepted, TEST_IMPORT_QUALIFIED.includes(s.sha), 'finite predicate partition changed');
    return {sha: s.sha, subject: s.subject, paths: s.members.map(m => m.path), diff_sha256: s.diff_sha256,
      recovered_seed_paths: s.members.map(m => m.path).filter(p => !s.seed_paths.includes(p)), accepted, members};
  });
  return structuredClone(immutableSourceAnalysis);
}

/** Product compile exclusion and the separate original57 historical selection are bounded context. */
export function testImportOwnershipContext(readMember, line) {
  assert.ok(['main', '21.x'].includes(line));
  const pkg = JSON.parse(readMember('projects/ngx-material-legacy/package.json'));
  assert.equal(pkg.version.startsWith('21.') ? '21.x' : 'main', line);
  const config = JSON.parse(readMember(contextPaths[0])), packageConfig = JSON.parse(readMember(contextPaths[1]));
  assert.ok(config.exclude.includes('**/*.spec.ts'));
  assert.equal(packageConfig.lib.entryFile, 'src/public-api.ts');
  const inventory = JSON.parse(readMember(contextPaths[2])), selection = JSON.parse(readMember(contextPaths[3]));
  assert.equal(inventory.denominator, 57); assert.equal(inventory.historical_tag, '16.2.14');
  assert.equal(inventory.rows.length, 57); assert.equal(selection.length, 57);
  assert.equal(inventory.runner_selection, contextPaths[3]);
  assert.deepEqual(inventory.rows.map(r => r.historical_path).sort(), selection.map(r => r.historical_path).sort());
  assert.ok(selection.every(s => s.historical_path.startsWith('src/material/legacy-') && s.candidate.startsWith('projects/ngx-material-legacy/legacy-')));
  return {line, product_spec_exclusion: '**/*.spec.ts', historical_tag: '16.2.14', historical_selection: 57,
    inputs: contextPaths.map(path => ({path, sha256: hash(readMember(path))})),
    source_only: true, upstream_standalone_setup_or_product_runtime_executed: false};
}

// This successor is deliberately finite. Historical reports keep their own route.
const ROSTER_SUCCESSOR = 'compatibility/rc/c04-b4-test-import-roster-source-v1.json';
const ROSTER_SUCCESSOR_SHA = '938b5fbb5151ad8fa2037f955ef26972404d0085060773182e29b529fd216eea';
const ROSTER_PREDECESSOR = 'compatibility/rc/chip-source-scope-requalification-test-import.json';
const ROSTER_PREDECESSOR_SHA = 'f356923cce2f46158d6fb2a6ec3a9e066044b6b1e8f0664a392b3f0f6bdbde12';
const ROSTER_BASE = 'b4f75d6044a61e28504afd9a018fdaf7dd2ca4b4';
const ROSTER_CUT = 'c3d2c29d8fc59ba56aef123d7194e40f5949fa33';
const ROSTER_INVENTORY = 'testing/legacy-runner/historical-inventory.json';
const ROSTER_INVENTORY_SHA = 'b88bc8ce4e51529023a36147c8b500f1eabe2adb680fee4b844d36ab7ebf923f';
const ROSTER_HISTORY = [
  '7f1d3095c5867e55fe72f9a4e2c47cdf33d47531', '1e26eefba6fa380b520ae05cb6f9ff3ea734545a',
  'c5291e184fa524327366a5abb9d8ec612a24c186', '1cb122d2d4ee39949d0be4203aedea0131c20f75',
  'ce9cd3d0b76e240ad0ffc03e2a05ff41f8f363ab', '2e85a9c7c74102b7307cfcc5dfaec5d6d5c1331c',
  '105e605b5af64f1226202b6e0c9c08d3757cfe5b',
];
const sourceRoot = fileURLToPath(new URL('../', import.meta.url));
const {apply} = Reflect;
const {isBuffer} = Buffer;
const compareBytes = Buffer.prototype.equals;
const equalBytes = (actual, supplied) => isBuffer(supplied) && apply(compareBytes, actual, [supplied]);
const OWNED_SETUP_CONTINUATIONS = new Map([
  ['1c605257faf3f2bb2f19ce31ef26be55794c834a', [
    // The tooltip keeps its public AriaDescriber route. This file changes the
    // optional animation token, outside the upstream test-provider decision.
    {path: 'projects/ngx-material-legacy/legacy-tooltip/tooltip.ts',
      before: '58093db5f98ca98d8d8489fd2c0fbc5e8151c844',
      commits: ['ceb5ab6ff0b910436768384a622299f4b01d2da3'],
      sha256: 'f3913888f304ef75667d307ec8b085db02890bd7c67313098da60b9b3a655911'},
  ]],
  ['c07b524e34e8b3978645d698ebe40812f6701349', [
    // The owned viewport import and explicit test provider remain in place.
    // The header changes the optional animation token and the spec adds one
    // small-overflow keyboard case. Execution remains a separate check.
    {path: 'projects/ngx-material-legacy/legacy-tabs/tab-header.ts',
      before: '6145f010441ca001be29a9a6b58ccb7423edcf8c',
      commits: ['ceb5ab6ff0b910436768384a622299f4b01d2da3'],
      sha256: '552b26686c0ae1bfc41345c45507e6b7d040f4d1983daa94888b13c0d2423d88'},
    {path: 'projects/ngx-material-legacy/legacy-tabs/tab-header.spec.ts',
      before: '6188b09caa2f8120ff4394eb38dfe317eb61cf55',
      commits: ['c72d0ed6b9bbb918eb08b4c4efb37bcf89894707'],
      sha256: '552bd2b949215f12056f47b31d5b8e41d8a7110d5d7d16dda299d7d7df7e0cc8'},
  ]],
]);

function rosterGit(...args) {
  const env = {PATH: process.env.PATH, GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1',
    GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null', GIT_TERMINAL_PROMPT: '0'};
  return execFileSync('git', ['--no-replace-objects', ...args], {cwd: sourceRoot, env});
}

function assertCurrentSetupScope(prior, current, readMember, continued) {
  const updates = continued ? OWNED_SETUP_CONTINUATIONS.get(prior.sha) : undefined;
  if (!updates) {
    assert.deepEqual(prior, current);
    return;
  }
  const expected = new Map(prior.owned_context.map(ref => [ref.path, ref]));
  const bound = [];
  for (const {path, before, commits, sha256} of updates) {
    const original = rosterGit('show', before + ':' + path);
    assert.equal(hash(original), expected.get(path).sha256);
    assert.deepEqual(rosterGit('log', '--format=%H', '--reverse', before + '..HEAD', '--', path)
      .toString().trim().split('\n'), commits);
    const committed = rosterGit('show', ROSTER_CUT + ':' + path);
    const physical = readEvidenceMember(sourceRoot, path);
    assert.equal(hash(committed), sha256);
    assert.ok(equalBytes(committed, physical));
    assert.ok(equalBytes(physical, readMember(path)));
    expected.set(path, {path, sha256});
    bound.push({path, physical});
  }
  assert.deepEqual(current, {...prior, owned_context: [...expected.values()]});
  for (const {path, physical} of bound) assert.ok(equalBytes(physical, readEvidenceMember(sourceRoot, path)));
}

function assertCurrentMainRosterContext(context, readMember, line) {
  const root = sourceRoot, physical = path => readEvidenceMember(root, path);
  const git = rosterGit;
  const tooltip = mainTooltipRoutingSource(root);
  const transition = tooltip?.transitions.find(row => row.path === ROSTER_INVENTORY);
  if (tooltip) {
    assert.ok(transition);
    assert.equal(transition.before.sha256, ROSTER_INVENTORY_SHA);
  }
  const historicalInventory = tooltip?.currentInventory;
  git('merge-base', '--is-ancestor', ROSTER_BASE, ROSTER_CUT);
  git('merge-base', '--is-ancestor', ROSTER_CUT, 'HEAD');
  assert.deepEqual(git('log', '--format=%H', '--reverse', ROSTER_BASE + '..HEAD', '--', ROSTER_INVENTORY)
    .toString().trim().split('\n'), transition ?
    [...ROSTER_HISTORY, transition.source_commit, historicalSpecInventoryCommit, labelInputInventoryCommit,
      dialogCloseInventoryCommit, selectModalInventoryCommit, lazyMenuTimingCommit] : ROSTER_HISTORY);

  const original = git('show', ROSTER_BASE + ':' + ROSTER_INVENTORY);
  const reviewed = git('show', ROSTER_CUT + ':' + ROSTER_INVENTORY);
  assert.equal(hash(reviewed), ROSTER_INVENTORY_SHA);
  const live = physical(ROSTER_INVENTORY);
  const liveSha = historicalInventory?.after.sha256 ?? ROSTER_INVENTORY_SHA;
  assert.equal(hash(live), liveSha);
  assert.ok(equalBytes(live, historicalInventory?.currentBytes ?? reviewed));
  const {rows: oldRows, ...oldHeader} = JSON.parse(original);
  const {rows, ...header} = JSON.parse(reviewed);
  assert.deepEqual(header, oldHeader);
  assert.equal(oldRows.length, 57);
  assert.equal(rows.length, oldRows.length);
  const changed = [];
  for (const [index, next] of rows.entries()) {
    const prior = oldRows[index];
    if (JSON.stringify(prior) === JSON.stringify(next)) continue;
    const {candidate_sha256: priorSha, prior_candidate_snapshots: oldHistory = [], ...before} = prior;
    const {candidate_sha256: newSha, prior_candidate_snapshots: newHistory, ...after} = next;
    assert.notEqual(newSha, priorSha);
    assert.deepEqual(after, before);
    assert.deepEqual(newHistory.slice(0, oldHistory.length), oldHistory);
    const added = newHistory.slice(oldHistory.length);
    const snapshot = added.filter(row => row.candidate_sha256 === priorSha);
    assert.equal(snapshot.length, 1);
    assert.equal(snapshot[0].adaptation, prior.adaptation);
    assert.deepEqual(snapshot[0].execution, prior.execution);
    assert.ok(added.every(row => row.current_source_binding === false && row.execution.bound_to_current_head === false));
    changed.push(prior.family);
  }
  assert.deepEqual(changed, ['autocomplete', 'chips', 'core', 'input', 'menu', 'paginator',
    'progress-bar', 'radio', 'select', 'table', 'tabs', 'tooltip']);

  // Derive both ownership contexts over one physical capture. The older
  // inventory is read from Git only for the original report comparison.
  const captured = new Map();
  const read = path => {
    const bytes = physical(path);
    assert.ok(equalBytes(bytes, readMember(path)), 'nonphysical test-import input ' + path);
    if (captured.has(path)) assert.ok(equalBytes(bytes, captured.get(path)), 'changed test-import input ' + path);
    captured.set(path, bytes);
    return bytes;
  };
  const manifest = 'projects/ngx-material-legacy/ng-package.json';
  const manifestCommit = 'df9f652e01c836aa463bf93d977167e11dc069e3';
  const manifestOriginal = git('show',manifestCommit+'^:'+manifest);
  const manifestCurrent = git('show',manifestCommit+':'+manifest);
  assert.equal(git('log','--format=%H',ROSTER_CUT+'..HEAD','--',manifest).toString().trim(),manifestCommit);
  assert.equal(hash(manifestCurrent),'f26bbea83bb2ec035370a931d825b7a4db77f260692dc8885d39b86170e86c89');
  assert.ok(equalBytes(read(manifest),manifestCurrent));
  const priorInputs = new Map([[ROSTER_INVENTORY,original],[manifest,manifestOriginal]]);
  assert.deepEqual(context, testImportOwnershipContext(path => priorInputs.get(path) ?? read(path), line));
  const currentDigests = new Map([[ROSTER_INVENTORY,liveSha],[manifest,hash(manifestCurrent)]]);
  assert.deepEqual(testImportOwnershipContext(read, line), {
    ...context, inputs:context.inputs.map(ref=>({...ref,sha256:currentDigests.get(ref.path)??ref.sha256})),
  });
  for (const [path, bytes] of captured) assert.ok(equalBytes(bytes, physical(path)), 'late test-import input change ' + path);
  tooltip?.assertCurrent();
}

function rosterSuccessorBound(body, readMember, line) {
  try {
    assert.equal(line, 'main');
    const currentRaw = readMember(ROSTER_SUCCESSOR), priorRaw = readMember(ROSTER_PREDECESSOR);
    assert.equal(hash(currentRaw), ROSTER_SUCCESSOR_SHA);
    assert.equal(hash(priorRaw), ROSTER_PREDECESSOR_SHA);
    assert.deepEqual(body, JSON.parse(currentRaw));
    const prior = JSON.parse(priorRaw);
    const {ownership_context: currentContext, current_roster_context_successor: metadata, ...unchanged} = body;
    const {ownership_context: priorContext, ...priorUnchanged} = prior;
    assert.deepEqual(unchanged, priorUnchanged);
    assertCurrentMainRosterContext(currentContext, readMember, line);
    assert.deepEqual(metadata, {
      role: 'main-only source roster context successor; historical inventory candidate and execution data are retained capture, not current source proof',
      previous_report: {path: ROSTER_PREDECESSOR, sha256: ROSTER_PREDECESSOR_SHA, bytes: priorRaw.length},
      source_commit: ROSTER_BASE,
      historical_inventory_capture_not_current_source_authority: true,
      current_historical_candidate_bytes_or_runtime_execution_qualified: false,
      source_only: true, g11_claim: 'not-passed',
    });
    assert.ok(priorContext);
    return true;
  } catch { return false; }
}

export function testImportBatchOk(body, readMember, line) {
  try {
    assert.equal(body.role, TEST_IMPORT_ROLE); assert.equal(body.line, line); assert.equal(body.g11_claim, 'not-passed');
    const continued = Object.hasOwn(body, 'current_roster_context_successor');
    if (continued) {
      assert.ok(rosterSuccessorBound(body, readMember, line));
    } else {
      assert.deepEqual(body.ownership_context, testImportOwnershipContext(readMember, line));
    }
    assert.deepEqual(body.scope_sha_ids, TEST_IMPORT_SHAS);
    const actual = analyzeTestImportSubjects(readMember);
    const subjects = readTestImportSubjects(readMember);
    assert.equal(body.reviews.length, 31); assert.deepEqual(body.reviews.map(r => r.sha), TEST_IMPORT_SHAS);
    for (const [i, source] of actual.entries()) {
      const review = body.reviews[i]; assert.deepEqual(review.source_analysis, source);
      assert.equal(review.diff_sha256, source.diff_sha256); assert.deepEqual(review.paths, source.paths);
      if (review.individual_setup_source_review) {
        assert.ok(!source.accepted && TEST_SETUP_PROFILES[source.sha] && !review.individual_retained_test_source_review);
        const subject = subjects[i];
        assertCurrentSetupScope(review.individual_setup_source_review,
          individualTestSetupScope(source.sha, subject, readMember, line), readMember, continued);
        assert.equal(review.diff, subject.diff);
        assert.equal(review.final_disposition, 'not-applicable');
        assert.equal(review.review_depth, 'individual-compatibility');
      } else if (review.individual_retained_test_source_review) {
        assert.ok(!source.accepted && UNUSED_FIXTURE_PROFILES[source.sha]);
        const subject = subjects[i];
        assert.deepEqual(review.individual_retained_test_source_review, unusedModernFixtureScope(source.sha, subject, readMember, line));
        assert.equal(review.diff, subject.diff);
        assert.equal(review.final_disposition, 'not-applicable');
        assert.equal(review.review_depth, 'individual-compatibility');
      } else {
        assert.equal(review.final_disposition, source.accepted ? 'not-applicable' : 'needs-individual-review');
        assert.equal(review.review_depth, source.accepted ? 'bounded-exact-test-import-cleanup' : 'outside-import-cleanup-predicate');
      }
      assert.deepEqual(review.affected_branches, ['main', '21.x']); assert.ok(review.decision.length > 120);
    }
    return true;
  } catch {return false;}
}

export function testImportEntryOk(body, entry, readMember, batchValid) {
  try {
    assert.equal(batchValid, true);
    if (entry.evidence_report === ROSTER_SUCCESSOR) assert.ok(rosterSuccessorBound(body, readMember, body.line));
    const review = body.reviews.find(r => r.sha === entry.sha); assert.ok(review);
    assert.equal(entry.final_disposition, review.final_disposition); assert.equal(entry.reason, review.decision);
    assert.deepEqual(entry.files, review.paths); assert.deepEqual(entry.affected_branches, review.affected_branches);
    assert.equal(entry.review_depth, review.review_depth);
    assert.equal(entry.source_check.evidence_report_sha256, hash(readMember(entry.evidence_report)));
    assert.equal(entry.source_check.diff_sha256, review.diff_sha256);
    assert.equal(entry.source_check.review_membership, review.sha);
    return true;
  } catch {return false;}
}
