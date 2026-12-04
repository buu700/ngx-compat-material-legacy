/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */

import {execFileSync, fork} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {deserialize, serialize} from 'node:v8';
import {Worker, isMainThread, parentPort, workerData} from 'node:worker_threads';

const file = fileURLToPath(import.meta.url);
const image = readFileSync(file);
export const sourceVerificationGitImage = Object.freeze({
  path: 'scripts/source-verification-git.mjs',
  sha256: createHash('sha256').update(image).digest('hex'),
  bytes: image.length,
});
const relayMode = 'source-verification-git-relay';
const hostMode = '--source-verification-git-host';
const waiting = 0;
const ready = 1;
const complete = 2;
const failed = -1;
const maxGitBuffer = 32 * 1024 * 1024;
let transport;
let unavailable = false;

function notify(status, value) {
  Atomics.store(status, 0, value);
  Atomics.notify(status, 0);
}

function runGitHost() {
  process.once('disconnect', () => process.exit(0));
  process.on('message', ({args, options}) => {
    let result;
    try {
      result = {value: execFileSync('git', args, options)};
    } catch (error) {
      result = {error: {...error, name: error.name, message: error.message}};
    }
    if (process.connected) process.send({result: serialize(result)});
  });
  process.send({ready: true});
}

function runGitRelay({state, output, sha256}) {
  const status = new Int32Array(state);
  const bytes = new Uint8Array(output);
  const fail = () => notify(status, failed);
  if (sha256 !== sourceVerificationGitImage.sha256) {
    fail();
    return;
  }
  const child = fork(file, [hostMode, sha256], {execArgv: [], serialization: 'advanced',
    stdio: ['ignore', 'ignore', 'inherit', 'ipc']});
  process.once('exit', fail);
  child.once('error', fail);
  child.once('exit', () => {
    fail();
    parentPort.close();
  });
  child.on('message', message => {
    if (message.ready) {
      notify(status, ready);
      return;
    }
    if (!Buffer.isBuffer(message.result) || message.result.length > bytes.length) {
      fail();
      return;
    }
    bytes.set(message.result);
    Atomics.store(status, 1, message.result.length);
    notify(status, complete);
  });
  parentPort.on('message', request => child.send(request, error => {
    if (error) fail();
  }));
  parentPort.once('close', () => {
    if (child.connected) child.disconnect();
  });
}

function openTransport() {
  if (unavailable) return undefined;
  if (transport) return transport;
  const state = new SharedArrayBuffer(8);
  const output = new SharedArrayBuffer(2 * maxGitBuffer + 1024 * 1024);
  const status = new Int32Array(state);
  let worker;
  try {
    worker = new Worker(new URL(import.meta.url), {
      execArgv: [], workerData: {mode: relayMode, state, output, sha256: sourceVerificationGitImage.sha256},
    });
  } catch {
    unavailable = true;
    return undefined;
  }
  worker.on('error', () => notify(status, failed));
  worker.on('exit', () => notify(status, failed));
  worker.unref();
  Atomics.wait(status, 0, waiting, 10_000);
  if (Atomics.load(status, 0) !== ready) {
    unavailable = true;
    void worker.terminate();
    return undefined;
  }
  transport = {worker, status, bytes: new Uint8Array(output)};
  return transport;
}

/** Keep synchronous Git reads independent of the verifier's resident memory. */
export function execSourceGit(args, options) {
  const direct = () => execFileSync('git', args, options);
  if (options?.stdio !== undefined || options?.shell || options?.signal ||
      options?.maxBuffer > maxGitBuffer) return direct();
  const host = openTransport();
  if (!host || Atomics.load(host.status, 0) === failed) return direct();
  Atomics.store(host.status, 0, waiting);
  try {
    host.worker.postMessage({args, options});
  } catch {
    unavailable = true;
    void host.worker.terminate();
    return direct();
  }
  Atomics.wait(host.status, 0, waiting);
  if (Atomics.load(host.status, 0) !== complete) {
    unavailable = true;
    void host.worker.terminate();
    return direct();
  }
  const length = Atomics.load(host.status, 1);
  const result = deserialize(Buffer.from(host.bytes.subarray(0, length)));
  if (result.error) throw Object.assign(new Error(result.error.message), result.error);
  return result.value;
}

if (!isMainThread && workerData?.mode === relayMode) {
  runGitRelay(workerData);
} else if (isMainThread && process.argv[1] && resolve(process.argv[1]) === file &&
           process.argv[2] === hostMode && typeof process.send === 'function') {
  if (process.argv[3] !== sourceVerificationGitImage.sha256) process.exit(1);
  runGitHost();
}
