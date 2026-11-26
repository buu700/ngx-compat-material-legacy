/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
const keyboardFocused = style => style.focused === true && style.keyboard === true;
const visibleSortOutline = style => keyboardFocused(style) &&
  style.outlineDisplay === 'block' && style.outline === '3px solid' && style.margin === '-7px';
const strongSortFocus = style => visibleSortOutline(style) &&
  style.fallback === 'none' && style.underline === 'none';

const rules = Object.freeze({
  'radio-label-pointer': row => row.current.radioLabel === 'pointer' && row.current.radioClickable,
  'radio-hidden-label': row => row.current.emptyRadioLabel === 'none' && row.current.radioLabelDisplay !== 'none' &&
    row.field.floatingLabelWillChange === 'auto' && row.field.wrapperWillChange === 'auto' &&
    row.legacy.radioLabelDisplay === 'inline-flex',
  'radio-decorative-cursor': row => row.current.interactiveRadioCursor === 'pointer' &&
    row.current.decorativeRadioCursor === 'crosshair' && row.current.decorativeRadioInput === 'none',
  'switch-empty-label': row => row.current.emptySwitchLabel === 'none' && row.current.switchLabel !== 'none' &&
    row.current.namedEmptySwitch && row.current.switchClickable,
  'switch-empty-label-scope': row => row.current.emptySwitchLabel === 'none' && row.unrelatedLabel !== 'none',
  'outline-reset': row => row.field.left === 'solid' && row.field.leftColor === 'rgba(0, 0, 0, 0)' &&
    row.field.right === 'none' && row.field.top === 'none' && row.field.bottom === 'solid',
  'radio-touch-size': row => row.current.radioTouch === '56px/56px' && row.current.defaultRadioTouch === '48px/48px',
  'switch-touch-size': row => row.current.switchTouch === '61px' && row.current.defaultSwitchTouch === '48px',
  'switch-touch-density': row => row.current.defaultSwitchTouchDisplay === 'block' &&
    row.current.compactSwitchTouchDisplay === 'none',
  'sort-strong-focus-borders': ({sort}) => keyboardFocused(sort.plain) &&
    sort.plain.underline === 'solid' && sort.plain.underlineWidth === '1px' &&
    sort.plain.outlineDisplay === 'none' &&
    ['legacy-strong', 'peer-strong', 'mixed-strong'].every(id => strongSortFocus(sort[id])),
  'number-input-native-wheel': ({numberInput}) => numberInput.removed === true &&
    numberInput.globalWheelListeners === 0 && ['legacy', 'peer', 'plain'].every(id => {
      const counts = numberInput.listenerCounts[id];
      const {value, event} = numberInput.wheels[id];
      return counts.length === 3 && counts.every(count => count === 0) &&
        value === 11 && event.trusted === true && event.kind === 'input';
    }),
});

export const peerStyleIds = Object.freeze(Object.keys(rules));

export function evaluatePeerStyleModes(modes) {
  if (!Array.isArray(modes) || modes.length !== 2 ||
      modes[0].mode !== 'zoneless' || modes[1].mode !== 'zoneful') {
    throw Error('Expected both Angular scheduling modes');
  }
  return Object.fromEntries(peerStyleIds.map(id => [id, Object.fromEntries(modes.map(row => {
    const {mode, baseline, negatives, ax, switchTarget, touchResult} = row;
    if (Object.keys(negatives).length !== peerStyleIds.length ||
        !peerStyleIds.every(id => Object.hasOwn(negatives, id))) {
      throw Error('Wrong interactive style control roster');
    }
    const rule = rules[id];
    let baselinePassed = Boolean(rule(baseline));
    if (id === 'switch-empty-label') {
      baselinePassed &&= ax.emptyLabel.ignored === true && ax.emptySwitch.ignored === false &&
        ax.emptySwitch.role === 'switch' && ax.emptySwitch.name === 'Current switch without label text';
    } else if (id === 'switch-touch-density') {
      baselinePassed &&= switchTarget.outsideVisualButton === true && switchTarget.hit === true &&
        touchResult.checked === 'false' && touchResult.events.some(event =>
          event.type === 'click' && event.eventTarget === 'mat-mdc-slide-toggle-touch-target' && event.trusted === true);
    }
    let negativePassed = !rule(negatives[id]);
    if (id === 'sort-strong-focus-borders') {
      const mutated = negatives[id].sort['legacy-strong'];
      negativePassed &&= visibleSortOutline(mutated) && mutated.fallback === 'solid' &&
        mutated.underline === 'solid' && mutated.underlineWidth === '1px';
    } else if (id === 'number-input-native-wheel') {
      const {value, event} = negatives[id].numberInput.wheels.legacy;
      negativePassed &&= value === 10 && event.trusted === true && event.kind === 'wheel' && event.defaultPrevented === true &&
        negatives[id].numberInput.controlListenerCount === 1;
    }
    return [mode,{baseline:baselinePassed,negative:negativePassed}];
  }))]));
}
