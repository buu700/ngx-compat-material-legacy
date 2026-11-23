/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createServer} from 'node:http';
import {withChromium} from '../scripts/browser-required-cells.mjs';

const server = createServer((_, response) => {
  response.setHeader('Content-Type', 'text/html');
  response.end('<main>Transport ready</main>');
});
const listening = once(server, 'listening');
server.listen(0, '127.0.0.1');
await listening;
const origin = `http://127.0.0.1:${server.address().port}`;
const nativeWebSocket = globalThis.WebSocket;

try {
  await withChromium(origin, async ({evaluate}) => {
    assert.equal(await evaluate("document.querySelector('main').textContent"), 'Transport ready');
  });
  for (const [fault, expected] of [
    ['silent', /Chromium CDP did not respond to Page.enable/],
    ['disconnect', /Chromium CDP socket closed/],
    ['send-error', /injected Chromium send error/],
  ]) {
    let injected = false;
    globalThis.WebSocket = class extends nativeWebSocket {
      send(payload) {
        if (JSON.parse(payload).method !== 'Page.enable') {
          return super.send(payload);
        }
        injected = true;
        if (fault === 'disconnect') this.close();
        if (fault === 'send-error') throw new Error('injected Chromium send error');
      }
    };
    await assert.rejects(withChromium(origin, () => assert.fail('debugger setup unexpectedly completed')), expected);
    assert.ok(injected, fault);
  }
  console.log('Chromium CDP transport passed one browser exchange and rejected three transport faults.');
} finally {
  globalThis.WebSocket = nativeWebSocket;
  server.close();
}
