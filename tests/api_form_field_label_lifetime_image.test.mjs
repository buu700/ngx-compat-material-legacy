/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
/** Rebuild the packed label-lifetime maps from the retained predecessors and check them in today's checkout. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
// The image modules import each other; the combined image is their supported entry point.
import '../scripts/api-combined-d70-image.mjs';
import {verifyFormFieldLabelLifetimeMaps} from '../scripts/api-form-field-label-lifetime-image.mjs';
import {currentMainFormFieldPeerStateSource} from '../scripts/current-main-form-field-peer-state-source.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const directory = root + 'compatibility/rc/qualification/api-form-field-label-lifetime-v1/';
const source = 'projects/ngx-material-legacy/legacy-form-field/form-field.ts';
const map = 'fesm2022/ngx-compat-material-legacy-legacy-form-field.mjs.map';
const declarations = 'types/ngx-compat-material-legacy-legacy-form-field.d.ts';
const labelCommit = 'ddc0f75cf2fcd47845529cb29b39e7b6d9225177';
const controlCommit = '21fc54a5bad48d416edd8bfbbae4f1c92088ee77';
const packet = JSON.parse(readFileSync(directory + 'transition.json'));
const ref = (path, bytes) =>
  ({path, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex')});
const committed = commit => execFileSync('git', ['--no-replace-objects', 'show', commit + ':' + source], {cwd: root});

// Generated line in the predecessor, its old text and its new text.
const mapEdits = [
  [475, 'AA8If', 'AA+If'],
  [481, 'AAnJV', 'AApJV'],
  [585, 'AAEJ,IAAA,cAAc', 'AACrD,IAAA,uBAAuB;AAE0B,IAAA,cAAc'],
  [683, 'QAE5B,IAAI,IAAI,CAAC,QAAQ', [
    'AAE5B,QAAA,MAAM,iBAAiB,GAAG,IAAI,CAAC,SAAS,EAAE',
    'AAC1C,QAAA,IAAI,iBAAiB,KAAK,IAAI,CAAC,uBAAuB,EAAE',
    'AACtD,YAAA,IAAI,CAAC,uBAAuB,GAAG,iBAAiB',
    '',
    'AAEhD,YAAA,IAAI,CAAC,oCAAoC,GAAG,IAAI',
    'AAChD,YAAA,IAAI,CAAC,kBAAkB,CAAC,YAAY,EAAE',
    'QACxC',
    'QAEA,IAAI,IAAI,CAAC,QAAQ',
  ].join(';')],
  [1016, 'uGApoBW', 'uGA7oBW'],
  [1016, 'EAkJnB', 'EAmJnB'],
  [1017, 'AAtJhC', 'AAvJhC'],
  [1017, 'EAEjBD', 'EAGjBD'],
  [1017, '0aC3T7B', '0aC5T7B'],
  [1046, '0BAkJpE', '0BAmJpE'],
  [1058, 'sBApI1C', 'sBArI1C'],
  [1090, 'sBAEjC', 'sBAGjC'],
  [1103, 'AE3TlD', 'AE5TlD'],
];
const declarationEdits = [
  [175, 'AA6IlF', 'AA8IlF'],
  [181, 'AAjJF', 'AAlJF'],
  [248, 'AAE1B', 'AAG1B'],
  [266, 'AA4IvC', 'AAoJvC'],
  [314, 'yCAvnBW', 'yCAhoBW'],
  [316, 'AAqoB9B', 'AA8oB9B'],
  [318, 'AChyBD', 'ACzyBD'],
];

function editMappings(mappings, edits) {
  const lines = mappings.split(';');
  for (const [line, before, after] of edits) {
    assert.equal(lines[line].split(before).length, 2, line + ': ' + before);
    lines[line] = lines[line].replace(before, after);
  }
  return lines.join(';');
}

function withSource(bytes, content) {
  const value = JSON.parse(bytes);
  const index = value.sources.indexOf('../../../' + source);
  assert.ok(index >= 0);
  value.sourcesContent[index] = content.toString();
  return Buffer.from(JSON.stringify(value));
}

function images() {
  // Declarations are identical in both archives and only compared with each other.
  const previous = new Map([[declarations, Buffer.from('unchanged declarations')]]);
  const current = new Map(previous);
  for (const [index, edits] of [[1, mapEdits], [2, declarationEdits]]) {
    const row = packet.changed[index];
    const before = gunzipSync(readFileSync(directory + 'prior-' + (index + 1) + '.gz'));
    assert.deepEqual(ref(row.path, before), row.before);
    const value = JSON.parse(before);
    value.mappings = editMappings(value.mappings, edits);
    let after = Buffer.from(JSON.stringify(value));
    if (row.path === map) after = withSource(after, committed(labelCommit));
    // The rebuilt members are the exact archived bytes, not an approximation.
    assert.deepEqual(ref(row.path, after), row.after);
    previous.set(row.path, before);
    current.set(row.path, after);
  }
  return {previous, current};
}

const {previous, current} = images();
const proof = currentMainFormFieldPeerStateSource(root);

test('archived maps verify after the control invalidation changed the checkout source', () => {
  assert.deepEqual(proof.getCurrent(source), ref(source, committed(controlCommit)));
  assert.notDeepEqual(proof.getCurrent(source), ref(source, committed(labelCommit)));
  verifyFormFieldLabelLifetimeMaps(previous, current, proof);
});

test('archived maps must carry the label commit bytes', () => {
  const label = committed(labelCommit).toString();
  for (const content of [committed(controlCommit), label + '\n', label.replace('#previousProjectedLabel', '#label')]) {
    const files = new Map(current).set(map, withSource(current.get(map), content));
    assert.throws(() => verifyFormFieldLabelLifetimeMaps(previous, files, proof),
      /packed Form Field source differs from the label commit/);
  }
});

test('the checkout source must be the recorded control invalidation', () => {
  for (const bytes of [committed(labelCommit), Buffer.concat([committed(controlCommit), Buffer.from('\n')])]) {
    const other = {...proof, getCurrent: () => ref(source, bytes)};
    assert.throws(() => verifyFormFieldLabelLifetimeMaps(previous, current, other),
      /current Form Field source differs from the control invalidation commit/);
  }
});

test('the original whole-map and declaration checks remain', () => {
  const value = JSON.parse(current.get(map));
  value.mappings += ';';
  const changedMap = new Map(current).set(map, Buffer.from(JSON.stringify(value)));
  assert.throws(() => verifyFormFieldLabelLifetimeMaps(previous, changedMap, proof), {code: 'ERR_ASSERTION'});
  const changedTypes = new Map(current).set(declarations, Buffer.from('changed declarations'));
  assert.throws(() => verifyFormFieldLabelLifetimeMaps(previous, changedTypes, proof), {code: 'ERR_ASSERTION'});
});
