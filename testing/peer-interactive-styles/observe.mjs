/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {setTimeout as pause} from 'node:timers/promises';
import {observeNumberInputWheel} from './input-wheel.mjs';

const mutations = {
  'radio-label-pointer': '#current-radio label {cursor:auto !important}',
  'radio-hidden-label': '#current-radio-empty .mdc-label {display:inline !important}',
  'radio-decorative-cursor': '#current-option .mdc-radio {cursor:pointer !important}',
  'switch-empty-label': '#current-toggle-empty label {display:inline !important}',
  'switch-empty-label-scope': 'label:empty {display:none !important}',
  'outline-reset': '#current-field .mdc-notched-outline__notch {border-right:1px solid black !important}',
  'radio-touch-size': '#current-radio .mat-mdc-radio-touch-target { width:48px !important; height:48px !important }',
  'switch-touch-size': '#current-toggle .mat-mdc-slide-toggle-touch-target {height:48px !important}',
  'switch-touch-density': '#compact-toggle .mat-mdc-slide-toggle-touch-target {display:block !important}',
  'sort-strong-focus-borders':
    '#sort-legacy-strong {--mat-focus-indicator-fallback-border-style:solid !important}',
};

export async function observePeerInteractiveStyles({evaluate,send,browser}, mode) {
  const deadline = performance.now() + 60000;
  let startup;
  do {
    startup = await evaluate(`({
      ready:!!window.styleFixture,
      documentState:document.readyState,
      pageErrors:window.fixturePageErrors ?? [],
    })`);
    assert.deepEqual(startup.pageErrors, [], 'Interactive style fixture had a browser error');
    if (startup.ready) break;
    await pause(100);
  } while (performance.now() < deadline);
  assert.ok(startup.ready, 'Interactive style fixture did not bootstrap: ' + JSON.stringify(startup));
  assert.deepEqual(await evaluate('window.styleFixture.errors'), []);
  assert.equal(await evaluate('window.styleFixture.mode'), mode);
  await evaluate(`document.querySelector('#current-radio label').click();
    document.querySelector('#current-toggle label').click(); true`);
  const measure = () => evaluate(`(() => {
    const q = selector => {
      const item = document.querySelector(selector);
      if (!item) throw Error('Missing rendered node: ' + selector);
      return item;
    };
    const style = selector => getComputedStyle(q(selector));
    const notch = style('#current-field .mdc-notched-outline__notch');
    const radioTouch = id => {
      const target = style(id + ' .mat-mdc-radio-touch-target');
      return target.width + '/' + target.height;
    };
    const switchTouch = id => style(id + ' .mat-mdc-slide-toggle-touch-target');
    return {
      current: {
        radioLabel:style('#current-radio label').cursor,
        radioLabelDisplay:style('#current-radio .mdc-label').display,
        emptyRadioLabel:style('#current-radio-empty .mdc-label').display,

        interactiveRadioCursor:style('#current-radio .mdc-radio').cursor,
        decorativeRadioCursor:style('#current-option .mdc-radio').cursor,
        decorativeRadioInput:style('#current-option .mdc-radio__native-control').display,
        radioClickable:q('#current-radio input').checked,
        radioTouch:radioTouch('#current-radio'),
        defaultRadioTouch:radioTouch('#current-radio-empty'),
        switchTouch:switchTouch('#current-toggle').height,
        defaultSwitchTouch:switchTouch('#current-toggle-empty').height,
        defaultSwitchTouchDisplay:switchTouch('#current-toggle-empty').display,
        compactSwitchTouchDisplay:switchTouch('#compact-toggle').display,
        emptySwitchLabel:style('#current-toggle-empty label').display,
        switchLabel:style('#current-toggle label').display,
        switchClickable:q('#current-toggle button').getAttribute('aria-checked') === 'true',
        namedEmptySwitch:q('#current-toggle-empty button').getAttribute('aria-label') === 'Current switch without label text',
      },
      legacy:{
        radioLabelDisplay:style('#legacy-radio-empty .mat-radio-label').display,
        switchLabelDisplay:style('#legacy-toggle-empty .mat-slide-toggle-label').display,
      },
      unrelatedLabel:style('#outside-label').display,
      field: {
        floatingLabelWillChange:style('#current-field .mat-mdc-floating-label').willChange,
        wrapperWillChange:style('#current-field .mat-mdc-text-field-wrapper').willChange,
        top:notch.borderTopStyle,bottom:notch.borderBottomStyle,
        left:notch.borderLeftStyle,leftColor:notch.borderLeftColor,right:notch.borderRightStyle},
    };
  })()`);
  async function measureSortFocus() {
    const groups = ['plain', 'legacy-strong', 'peer-strong', 'mixed-strong'];
    const styles = {};
    for (const group of groups) {
      const selector = JSON.stringify('#sort-' + group);
      await evaluate(`document.querySelector(${selector} + ' button').focus(); true`);
      for (const type of ['rawKeyDown', 'keyUp']) {
        await send('Input.dispatchKeyEvent', {
          type, key:'Tab', code:'Tab', windowsVirtualKeyCode:9, nativeVirtualKeyCode:9,
        });
      }
      styles[group] = await evaluate(`(() => {
        const header = document.querySelector(${selector} + ' th');
        const target = header.querySelector('.mat-sort-header-container');
        const style = getComputedStyle(target);
        const outline = getComputedStyle(target, '::before');
        return {
          focused:document.activeElement === target,
          keyboard:header.classList.contains('cdk-keyboard-focused'),
          fallback:style.getPropertyValue('--mat-focus-indicator-fallback-border-style').trim(),
          underline:style.borderBottomStyle,
          underlineWidth:style.borderBottomWidth,
          outlineDisplay:outline.display,
          outline:outline.borderTopWidth + ' ' + outline.borderTopStyle,
          margin:outline.marginTop,
        };
      })()`);
    }
    return styles;
  }
  const baseline = {...await measure(), sort:await measureSortFocus()};
  await send('Accessibility.enable', {});
  const document = await send('DOM.getDocument', {});
  async function accessibleNode(selector) {
    const {nodeId} = await send('DOM.querySelector', {nodeId:document.root.nodeId,selector});
    assert.ok(nodeId, selector);
    const {nodes} = await send('Accessibility.getPartialAXTree', {nodeId, fetchRelatives:false});
    const [node] = nodes;
    assert.ok(node, selector);
    return {ignored:node.ignored,role:node.role.value,name:node.name?.value ?? null};
  }
  const ax = {
    emptyLabel:await accessibleNode('#current-toggle-empty label'),
    emptySwitch:await accessibleNode('#current-toggle-empty button'),
  };
  assert.equal(ax.emptyLabel.ignored,true);
  assert.deepEqual(ax.emptySwitch, {ignored:false,role:'switch',name:'Current switch without label text'});
  const switchTarget = await evaluate(`(() => {
    const button = document.querySelector('#current-toggle button');
    const target = button.querySelector('.mat-mdc-slide-toggle-touch-target');
    const b = button.getBoundingClientRect(), t = target.getBoundingClientRect();
    const x = Math.round(t.x + t.width / 2), y = Math.round(t.y + 2);
    return {x,y,outsideVisualButton:y < b.top,hit:button.contains(document.elementFromPoint(x,y))};
  })()`);
  assert.equal(switchTarget.outsideVisualButton,true);
  assert.equal(switchTarget.hit,true);
  const click = type => send('Input.dispatchMouseEvent', {type,x:switchTarget.x,y:switchTarget.y,button:'left',clickCount:1});
  await evaluate(`window.switchClickEvents = [];
    for (const type of ['pointerdown','click']) {
      document.querySelector('#current-toggle button').addEventListener(type, event =>
        window.switchClickEvents.push({type,eventTarget:event.target.className,trusted:event.isTrusted}));
    }
    true`);
  const clickAndWait = async expected => {
    await click('mousePressed');
    await click('mouseReleased');
    const deadline = performance.now() + 10000;
    let last;
    do {
      last = await evaluate(`({
        checked:document.querySelector('#current-toggle button').getAttribute('aria-checked'),
        events:window.switchClickEvents,
      })`);
      if (last.checked === expected) return last;
      await pause(100);
    } while (performance.now() < deadline);
    throw Error('Switch touch target did not toggle to ' + expected + ': ' + JSON.stringify(last));
  };
  const touchResult = await clickAndWait('false');
  await clickAndWait('true');
  const negatives = {};
  await evaluate('window.fixtureMutation = document.head.appendChild(document.createElement("style")); true');
  for (const [name, css] of Object.entries(mutations)) {
    await evaluate('window.fixtureMutation.textContent = ' + JSON.stringify(css));
    const changed = await measure();
    if (name === 'sort-strong-focus-borders') changed.sort = await measureSortFocus();
    negatives[name] = changed;
  }
  await evaluate('window.fixtureMutation.remove(); true');
  assert.deepEqual({...await measure(), sort:await measureSortFocus()}, baseline);
  const numberInput = await observeNumberInputWheel({evaluate,send});
  baseline.numberInput = numberInput.baseline;
  negatives['number-input-native-wheel'] = {numberInput:numberInput.negative};
  await evaluate('window.styleFixture.destroy(); true');
  assert.equal(await evaluate('document.querySelector("#current") === null'), true);
  return {browser, mode, baseline, negatives, ax, switchTarget, touchResult};
}
