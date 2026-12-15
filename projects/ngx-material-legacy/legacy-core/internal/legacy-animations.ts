/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 *
 * Owned legacy motion helper. Reads the public MATERIAL_ANIMATIONS token and
 * an owned legacy mode token. Does not call private Material helpers
 * (_getAnimationsState / _animationsDisabled).
 */

import {MediaMatcher} from '@angular/cdk/layout';
import {InjectionToken, assertInInjectionContext, inject} from '@angular/core';
import {MATERIAL_ANIMATIONS} from '@angular/material/core';

/** Public re-export for consumers/docs that prefer the legacy-core entry. */
export {MATERIAL_ANIMATIONS};

/** Legacy-only animation policy. It is distinct from Material's token. */
export const LEGACY_ANIMATION_MODE = new InjectionToken<'NoopAnimations' | 'BrowserAnimations'>(
  'LEGACY_ANIMATION_MODE',
);

/** Owned state labels for lifecycle/tests (mirrors Material public semantics). */
export type LegacyAnimationsState = 'enabled' | 'di-disabled' | 'reduced-motion';

/**
 * Optional override token for unit tests that cannot construct Material's
 * MATERIAL_ANIMATIONS provider graph. Production code should prefer
 * MATERIAL_ANIMATIONS / LEGACY_ANIMATION_MODE.
 */
export const LEGACY_ANIMATIONS_TEST_OVERRIDE = new InjectionToken<LegacyAnimationsState | null>(
  'LEGACY_ANIMATIONS_TEST_OVERRIDE',
);

/**
 * Resolves whether legacy overlay motion should run.
 * Must be called in an injection context.
 */
export function getLegacyAnimationsState(): LegacyAnimationsState {
  return readLegacyAnimationsState(true);
}

function readLegacyAnimationsState(includeModeToken: boolean): LegacyAnimationsState {
  const testOverride = inject(LEGACY_ANIMATIONS_TEST_OVERRIDE, {optional: true});
  if (testOverride) {
    return testOverride;
  }

  const materialConfig = inject(MATERIAL_ANIMATIONS, {optional: true});
  if (materialConfig?.animationsDisabled) {
    return 'di-disabled';
  }

  if (includeModeToken && inject(LEGACY_ANIMATION_MODE, {optional: true}) === 'NoopAnimations') {
    return 'di-disabled';
  }

  try {
    const reduced = inject(MediaMatcher).matchMedia('(prefers-reduced-motion)').matches;
    return reduced ? 'reduced-motion' : 'enabled';
  } catch {
    // SSR / missing MediaMatcher — treat as enabled rather than guessing reduced.
    return 'enabled';
  }
}

/**
 * True when DI or reduced-motion asks overlays to skip meaningful motion.
 * Historical explicit constructors can run outside DI. In that case there is
 * no ambient policy to read; their supplied animation-mode arguments still apply.
 */
export function legacyAnimationsDisabled(): boolean {
  return animationsDisabledInContext(true);
}

/** Read the ambient policy for a component that handles its mutable mode separately. */
export function legacyAnimationsDisabledWithoutMode(): boolean {
  return animationsDisabledInContext(false);
}

function animationsDisabledInContext(includeModeToken: boolean): boolean {
  try {
    assertInInjectionContext(legacyAnimationsDisabled);
  } catch {
    return false;
  }
  return readLegacyAnimationsState(includeModeToken) !== 'enabled';
}

/** Preserve explicit historical constructor modes while applying ambient policy. */
export function resolveLegacyAnimationMode<T extends string | null | undefined>(mode: T): T | 'NoopAnimations' {
  return mode === 'NoopAnimations' || legacyAnimationsDisabled() ? 'NoopAnimations' : mode;
}

/** Zero-duration params used when dialog (and similar) should noop motion. */
export const LEGACY_ZERO_ANIMATION_PARAMS = {
  enterAnimationDuration: '0ms',
  exitAnimationDuration: '0ms',
} as const;

/** Generic zero map for parameterized overlay recipes. */
export function zeroAnimationParams<T extends Record<string, string>>(defaults: T): T {
  const out = {} as T;
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    out[key] = '0ms' as T[keyof T];
  }
  return out;
}

/**
 * Build `{value, params}` for Angular animation host bindings.
 * When disabled, every provided default duration becomes `0ms`.
 */
export function legacyAnimationTriggerState<T extends Record<string, string>>(
  value: string,
  defaults: T,
  disabled: boolean,
): {value: string; params: T} {
  return {
    value,
    params: disabled ? zeroAnimationParams(defaults) : defaults,
  };
}
