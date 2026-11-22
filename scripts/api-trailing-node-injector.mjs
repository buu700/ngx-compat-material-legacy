/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';

export function captureTrailingNodeInjector(captured, core, node, originalArity) {
  assert.equal(captured.constructor_calls, 1);
  assert.equal(captured.inputs.length, originalArity + 1);
  const input = captured.inputs[originalArity];
  assert.ok(input && typeof input.get === 'function' && captured.value._injector === input,
    'owned constructor did not retain the injected node provider');
  assert.ok(input.get(core.ElementRef).nativeElement === node.element.nativeElement,
    'owned constructor Injector resolved a different element');
  assert.ok(input.get(core.ApplicationRef) === node.injector.get(core.ApplicationRef),
    'owned constructor Injector resolved a different application');
  return {input, originalInputs: captured.inputs.slice(0, originalArity)};
}

export function verifyManualConstructorWithoutInjector(Type, originalInputs) {
  const manual = new Type(...originalInputs);
  try {
    assert.ok(manual._injector === undefined, 'historical manual constructor acquired a node injector');
  } finally {
    manual.ngOnDestroy();
  }
}

export function verifyTrailingInjectorScope(input, fixture) {
  assert.ok(input.get(fixture.scopeToken) === fixture.childValue, 'owned constructor Injector resolved the wrong scope');
  assert.ok(fixture.element.injector.get(fixture.scopeToken) === fixture.childValue, 'fixture child scope differs');
  assert.ok(fixture.parentNode.injector.get(fixture.scopeToken) === fixture.parentValue, 'fixture parent scope differs');
  assert.ok(fixture.childValue !== fixture.parentValue, 'fixture parent and child scopes must be distinct');
}
