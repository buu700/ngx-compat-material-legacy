/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {isDeepStrictEqual as equal} from 'node:util';

export const COLLECTIONS_SUBJECTS = Object.freeze({
  comparable: '58d4958384a6435e14a18237f68f8547becc4c75',
  booleanReturns: '1167d063882d8f85f30c682244f92804f59afc2b',
  dispatcher: '29f7a4a73d7b79386da1e04e6397371450834432',
  initialization: '3cbeaf97c29bb6461989f3bdf16e003049d5616a',
  bulk: '864dcadeeae85295d54b080e6da1335ced4d909c',
});

export function collectionsCases(observation) {
  const model = observation?.model;
  const consumers = observation?.consumers;
  const quiet = equal(consumers?.errors, []);
  const selects = quiet &&
    equal(consumers?.listSelections, [['a'], ['a'], ['a', 'b'], ['b']]) &&
    equal(consumers?.selectValues, ['a', 'b']) && equal(consumers?.selectRetained, ['b']) &&
    equal(consumers?.chipValues, ['a', 'b']) && equal(consumers?.chipRetained, ['b']);
  const replacements = model?.same === false && model?.sameReps === true &&
    model?.identityReplacement === true && model?.identityReplaced === true &&
    model?.replacement === true && equal(model?.beforeBulk, [2, 3]);
  const events = model?.events;
  return {
    [COLLECTIONS_SUBJECTS.comparable]: selects && replacements &&
      equal(events?.[0], {added: [3], removed: [1]}),
    [COLLECTIONS_SUBJECTS.booleanReturns]: selects &&
      equal(model?.booleanReturns, [true, false, true, false, true, true]),
    [COLLECTIONS_SUBJECTS.dispatcher]: quiet && consumers?.sameDispatcher === true &&
      equal(consumers?.radioStates, [[true, false, false], [true, false, true], [false, true, true]]) &&
      equal(consumers?.deliveries, [['first', 'shared'], ['third', 'different'], ['second', 'shared']]),
    [COLLECTIONS_SUBJECTS.initialization]: selects && model?.initiallyEmpty === true &&
      equal(model?.initial, [1, 2]) && replacements,
    [COLLECTIONS_SUBJECTS.bulk]: selects && equal(model?.bulk, [true, false, true, true, false]) &&
      equal(model?.final, [5]) && equal(events, [
        {added: [3], removed: [1]}, {added: [4], removed: []},
        {added: [5], removed: [2, 3]}, {added: [], removed: [4]},
      ]) && model?.emptyAfterInvalidSingle === true &&
      typeof model?.invalidSingle === 'string' && /multiple values/i.test(model.invalidSingle),
  };
}

export function collectionsFaultControls(observation) {
  const controls = [
    [COLLECTIONS_SUBJECTS.comparable, row => { row.model.sameReps = false; }],
    [COLLECTIONS_SUBJECTS.booleanReturns, row => { row.model.booleanReturns[0] = null; }],
    [COLLECTIONS_SUBJECTS.dispatcher, row => { row.consumers.deliveries.push(['after-unregister', 'shared']); }],
    [COLLECTIONS_SUBJECTS.initialization, row => { row.model.initial = []; }],
    [COLLECTIONS_SUBJECTS.bulk, row => { row.model.events.push({added: [], removed: []}); }],
    [COLLECTIONS_SUBJECTS.bulk, row => { row.model.invalidSingle = 'Unexpected failure'; }],
  ];
  return controls.map(([sha, change]) => {
    const mutated = structuredClone(observation);
    change(mutated);
    return {sha, rejected: collectionsCases(mutated)[sha] === false};
  });
}
