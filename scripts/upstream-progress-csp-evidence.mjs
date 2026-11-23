/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {validateBrowserMatrixRun} from './upstream-browser-run-evidence.mjs';
import {progressCspStyleOkay} from './progress-csp-style-contract.mjs';
import {legacyCoreHighContrastOkay} from './legacy-core-high-contrast-contract.mjs';

export const PROGRESS_CSP_KIND = 'browser-required-individual-progress-csp';
const members = [
  'scripts/upstream-progress-csp-evidence.mjs', 'scripts/upstream-packed-run-evidence.mjs',
  'scripts/upstream-browser-run-evidence.mjs',
  'scripts/check-upstream-audit-disposition.mjs', 'scripts/rc-verify.py',
  'scripts/browser-matrix-acceptance.mjs', 'scripts/browser-matrix-roster.mjs',
  'scripts/browser-surface-families.mjs', 'scripts/progress-csp-style-contract.mjs',
  'scripts/legacy-core-high-contrast-contract.mjs', 'scripts/peer-icon-tt-admission.mjs',
  'compatibility/rc/matrices/full-verify.json', 'testing/legacy-runner/historical-inventory.json',
  'projects/ngx-material-legacy/legacy-progress-bar/progress-bar.ts',
  'projects/ngx-material-legacy/legacy-progress-bar/progress-bar.html',
  'projects/ngx-material-legacy/legacy-progress-bar/progress-bar.scss',
  'projects/ngx-material-legacy/styles/progress-bar/_progress-bar-theme.scss',
  'projects/ngx-material-legacy/styles/core/tokens/m2/mdc/_linear-progress.scss',
  'projects/ngx-material-legacy/styles/vendor/mdc/linear-progress/_linear-progress-theme.scss',
  'projects/ngx-material-legacy/styles/vendor/mdc/dom/_dom.scss',
  'compatibility/rc/progress-csp-admission-peer-fesm2022--progress-bar.mjs.gz',
  'compatibility/rc/progress-csp-admission-peer-progress-bar--_m2-progress-bar.scss.gz',
  'compatibility/rc/progress-csp-admission-peer-progress-bar--_progress-bar-theme.scss.gz',
];
const scopes = new Map([
  ['cf3506adf1af1556d705dbb651e7e96a7141b81d', {
    patch: '18842b79bf257366ae8e8dcd2c2a2ce43401dfb91d7a2efd29e98598649f6fdf',
    kind: 'progress-non-buffer-dot-resource-isolation',
  }],
  ['878700d10ab042b6a62c6f86f4fcc24d5a0ae685', {
    patch: '020fb04d57aa9aeb6199fd2d0f6a8ae11a27a4a55312efd3ce9e7134f924aabf',
    kind: 'progress-buffer-gradient-resource-isolation',
  }],
]);
const runtimes = ['zoneful', 'zoneless'], modes = ['determinate', 'buffer', 'query', 'indeterminate'];
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const demand = (value, message) => {if (!value) throw new Error(message);};
const sameIds = (actual, expected) => Array.isArray(actual) && actual.length === expected.length
  && new Set(actual).size === actual.length && actual.every(id => expected.includes(id));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export const PROGRESS_CSP_SHAS = Object.freeze([...scopes.keys()]);
export function progressCspRequirements(sha) {
  const scope = scopes.get(sha);
  return scope ? structuredClone({...scope, members, runtimes, modes}) : null;
}
export function requiresProgressCsp(entry, proof) {
  return scopes.has(entry?.sha) || proof?.proof_kind === PROGRESS_CSP_KIND
    || (object(proof) && Object.hasOwn(proof, 'progress_csp_behavior'));
}

/** Finite fixed-theme resource/style behavior, not general CSP or motion
 * clearance. The real coordinator and final sealer own execution authenticity. */
export function validateProgressCsp({root, entry, proof, request}) {
  try {
    const registered = scopes.get(entry?.sha), scope = proof?.progress_csp_behavior;
    demand(registered && proof?.proof_kind === PROGRESS_CSP_KIND && proof.diff_sha256 === registered.patch,
      'unregistered progress CSP subject');
    demand(object(scope) && scope.kind === registered.kind && isDeepStrictEqual(scope.runtimes, runtimes)
      && isDeepStrictEqual(scope.modes, modes), 'wrong progress CSP scope');
    demand(Array.isArray(scope.source_members) && sameIds(scope.source_members.map(row => row?.path), members),
      'incomplete progress CSP source scope');
    for (const member of scope.source_members) demand(/^[0-9a-f]{64}$/.test(member.sha256)
      && hash(readEvidenceMember(root, member.path)) === member.sha256, 'stale progress CSP source member');
    const browser = validateBrowserMatrixRun({root, request});
    demand(browser.ok, browser.detail);
    for (const runtime of runtimes) {
      const raw = browser.observation.closeout_diagnostics[runtime].observation;
      demand(progressCspStyleOkay(raw.progress_csp) && legacyCoreHighContrastOkay(raw.core_high_contrast),
        'insufficient ' + runtime + ' native progress observations');
    }
    return {ok: true, detail: 'Both native fixed-theme CSP/resource observations passed in the complete same-run browser invocation. General CSP, motion and final sealing remain separate.',
      invocation_id: browser.invocation_id, output: browser.output, library: browser.library,
      packed_consumer: browser.packed_consumer, required_runtimes: [...runtimes], required_modes: [...modes]};
  } catch (error) {return {ok: false, detail: error.message};}
}
