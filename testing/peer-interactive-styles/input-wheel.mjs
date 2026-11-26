/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {setTimeout as pause} from 'node:timers/promises';

const inputs = ['legacy', 'peer', 'plain'];
const selector = id => JSON.stringify('#wheel-' + id);

export async function observeNumberInputWheel({evaluate, send}) {
  async function waitFor(expression) {
    const deadline = performance.now() + 10000;
    do {
      const value = await evaluate(expression);
      if (value) return value;
      await pause(50);
    } while (performance.now() < deadline);
    throw Error('Number input observation did not settle: ' + expression);
  }

  async function countWheelListeners(expression) {
    const {result} = await send('Runtime.evaluate', {expression});
    assert.ok(result.objectId);
    try {
      const {listeners} = await send('DOMDebugger.getEventListeners', {objectId:result.objectId});
      return listeners.filter(listener => listener.type === 'wheel').length;
    } finally {
      await send('Runtime.releaseObject', {objectId:result.objectId});
    }
  }

  const listenerCounts = Object.fromEntries(inputs.map(id => [id, []]));
  for (const type of ['number', 'text', 'number']) {
    await evaluate(`window.styleFixture.wheelType(${JSON.stringify(type)}); true`);
    for (const id of inputs) {
      await waitFor(`document.querySelector(${selector(id)}).type === ${JSON.stringify(type)}`);
      listenerCounts[id].push(await countWheelListeners(`document.querySelector(${selector(id)})`));
    }
  }
  const globalWheelListeners = await countWheelListeners('window') + await countWheelListeners('document');
  await evaluate(`
    window.numberWheelEvents = [];
    document.addEventListener('input', event => {
      const target = event.target.id;
      if (target.startsWith('wheel-')) {
        window.numberWheelEvents.push({target, trusted:event.isTrusted, kind:event.type});
      }
    });
    true
  `);

  async function exerciseWheel(id, expectedValue) {
    const position = await evaluate(`(() => {
      const input = document.querySelector(${selector(id)});
      input.value = '10';
      input.scrollIntoView({block:'center'});
      input.focus({preventScroll:true});
      const {x,y,width,height} = input.getBoundingClientRect();
      return {x:x + width / 2, y:y + height / 2, focused:document.activeElement === input};
    })()`);
    assert.equal(position.focused, true, id);
    await evaluate('window.numberWheelEvents.length = 0; true');
    const {x,y} = position;
    await send('Input.dispatchMouseEvent', {type:'mouseMoved', x, y});
    await send('Input.dispatchMouseEvent', {type:'mouseWheel', x, y, deltaX:0, deltaY:-120});
    return waitFor(`(() => {
      const input = document.querySelector(${selector(id)});
      const event = window.numberWheelEvents.find(event => event.target === input.id);
      const value = input.valueAsNumber;
      return event && value === ${expectedValue} ? {value,event} : null;
    })()`);
  }

  const wheels = {};
  for (const id of inputs) wheels[id] = await exerciseWheel(id, 11);
  await evaluate(`
    window.cancelNumberWheel = event => {
      event.preventDefault();
      window.numberWheelEvents.push({target:event.target.id, trusted:event.isTrusted, kind:event.type,
        defaultPrevented:event.defaultPrevented});
    };
    document.querySelector('#wheel-legacy').addEventListener('wheel', window.cancelNumberWheel, {passive:false});
    true
  `);
  const legacyInput = `document.querySelector(${selector('legacy')})`;
  const controlListenerCount = await countWheelListeners(legacyInput);
  const canceledWheel = await exerciseWheel('legacy', 10);
  await evaluate(`
    document.querySelector('#wheel-legacy').removeEventListener('wheel', window.cancelNumberWheel);
    true
  `);
  assert.equal(await countWheelListeners(legacyInput), 0);
  await evaluate('window.styleFixture.removeWheelInputs(); true');
  await waitFor(`document.querySelectorAll('input[id^="wheel-"]').length === 0`);
  const baseline = {listenerCounts, globalWheelListeners, wheels, removed:true};
  return {baseline, negative:{...baseline, controlListenerCount, wheels:{...wheels, legacy:canceledWheel}}};
}
