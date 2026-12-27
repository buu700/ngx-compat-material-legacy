/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync, symlinkSync, mkdirSync, copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {deriveHistoricalRoster} from '../scripts/historical-case-roster.mjs';

const base = 'de73a75738fcfe2a30bd01a7b19992df9cf005e7';
const line = '21.x';
const matrix = 'compatibility/rc/matrices/full-verify.json';
const before = mkdtempSync(join(tmpdir(),'legacy-roster-'));
try {
  const archive = execFileSync('git',['--no-replace-objects','archive',base,
    'testing/legacy-runner','projects/ngx-material-legacy',matrix], {maxBuffer: 128*1024*1024});
  execFileSync('tar',['-xf','-','-C',before],{input:archive});
  mkdirSync(join(before,'scripts'));
  const helper='scripts/historical-case-roster.mjs';
  copyFileSync(helper,join(before,helper));
  symlinkSync(join(process.cwd(),'node_modules'),join(before,'node_modules'),'dir');
  const previous = (await import(join(before,helper))).deriveHistoricalRoster(before);
  const current = deriveHistoricalRoster(process.cwd());
  const read = dir => JSON.parse(readFileSync(join(dir, matrix),'utf8'));
  const group = data => data.checks.find(row=>row.check_id==='historical-legacy-artifact').acceptance.cases_by_line[line];
  const original = read(before);
  const next = read(process.cwd());
  const ids = group(next)['original-and-shared-cases'];
  assert.equal(ids.length,current.ids.length);
  assert.deepEqual(new Set(ids),new Set(current.ids));
  const saved = new Set(previous.ids);
  assert.deepEqual(ids.filter(id=>saved.has(id)),group(original)['original-and-shared-cases']);
  group(original)['original-and-shared-cases'] = ids;
  assert.deepEqual(next,original);
  // A new test inserted mid-file changes the positional IDs of later tests.
  // Check the original ordered paths and full names independently of those IDs.
  const signature = row=> JSON.stringify([row.historical_path,row.full_name,row.kind,row.shared]);
  function requireOriginals(cases) {
    let i=0;
    for(const row of cases){
      if(i<previous.cases.length && signature(row)===signature(previous.cases[i])) i++;
    }
    assert.equal(i,previous.cases.length);
  }
  requireOriginals(current.cases);
  assert.equal(current.cases.length,previous.cases.length+26);
  assert.throws(()=>requireOriginals(previous.cases.slice(1)));
  assert.throws(()=>requireOriginals([{...previous.cases[0],full_name:'changed'},...previous.cases.slice(1)]));
  console.log(line,previous.cases.length,current.cases.length);
} finally {
  rmSync(before,{recursive:true,force:true});
}
