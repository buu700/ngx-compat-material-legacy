/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {readEvidenceMember} from '../../scripts/upstream-packed-run-evidence.mjs';
import {autocompleteSelectionSpecSubject} from '../../scripts/autocomplete-selection-spec-subject.mjs';
import {hash} from './artifact-behavior-fixture.mjs';

const prefix='compatibility/rc/autocomplete-empty-selection-';
const ledgerPath='compatibility/f10/disposition-ledger/ledger.json';
const sourceParent='3b881f6969e7e3264266fcd703073c45ce50bb4f';
const sourceResult='4221697247dc7e06478a9397d9b31b6c5253e9ff';

export function inspectRetainedEmptySelectionSource({root,readMember}){
  const physical=path=>readEvidenceMember(root,path);
  const read=path=>{
    const raw=physical(path);
    if(readMember)assert.ok(raw.equals(readMember(path)),'changed empty-selection source '+path);
    return raw;
  };
  const env={PATH:process.env.PATH,LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
  const git=args=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],
    {cwd:root,env,maxBuffer:24*1024*1024});
  git(['merge-base','--is-ancestor',sourceResult,'HEAD']);
  assert.equal(git(['rev-parse',sourceResult+'^']).toString().trim(),sourceParent);
  assert.equal(git(['rev-parse',sourceResult+'^{tree}']).toString().trim(),'a2de6638b3466d2d4936bda31f2fafa72765ef1c');
  const load=(path,digest)=>{
    const raw=read(path);
    assert.equal(hash(raw),digest);
    assert.ok(raw.equals(git(['show',sourceResult+':'+path])));
    return JSON.parse(gunzipSync(raw));
  };
  const scope=load(prefix+'scope-context.json.gz','347e2d714c947a0749cb90c3020dba6057ebae639a33cdf2e57bbd30970d1752');
  const native=load(prefix+'context.json.gz','1f176f656b8b5721165fed24db4dfe8fabcc52dd2ae6ebaa08f52386643e59d9');
  assert.equal(scope.line,'main');assert.equal(native.line,scope.line);
  assert.equal(scope.source_parent,sourceParent);assert.equal(native.source_parent,sourceParent);
  assert.equal(scope.reports.length,5);assert.equal(scope.entries.length,52);
  const beforeLedger=JSON.parse(git(['show',sourceParent+':'+ledgerPath]));
  const oldEntries=new Map(beforeLedger.entries.map(entry=>[entry.sha,entry]));
  for(const entry of scope.entries)assert.deepEqual(entry,oldEntries.get(entry.sha));
  for(const row of scope.reports){
    assert.equal(hash(row.text),row.sha256);
    assert.equal(row.text,git(['show',sourceParent+':'+row.path]).toString());
  }
  const recorded=JSON.parse(scope.reports[0].text).candidate_context.tracked_product_paths;
  const archived=git(['ls-tree','-rz','--name-only',sourceParent,'--','projects/ngx-material-legacy']).toString().split('\0').filter(Boolean);
  assert.equal(recorded.length,1141);assert.deepEqual(archived,recorded);
  assert.equal(git(['diff','--name-only',sourceParent,sourceResult,'--','projects/ngx-material-legacy']).toString().trim(),scope.changed_product);
  const spec=native.members.find(row=>row.path===scope.changed_product);
  assert.equal(hash(git(['show',sourceParent+':'+spec.path])),spec.before_sha256);
  assert.equal(hash(git(['show',sourceResult+':'+spec.path])),spec.after_sha256);
  const currentSpec=autocompleteSelectionSpecSubject({root,read,line:'main'});
  assert.equal(currentSpec.path,spec.path);currentSpec.assertCurrent();
  const slider='projects/ngx-material-legacy/legacy-slider/slider.ts';
  const currentSlider='ceb5ab6ff0b910436768384a622299f4b01d2da3';
  git(['merge-base','--is-ancestor',sourceResult,currentSlider]);
  git(['merge-base','--is-ancestor',currentSlider,'HEAD']);
  for(const [path,commit] of [[slider,currentSlider],[scope.reports[4].path,sourceResult]]){
    assert.ok(read(path).equals(git(['show',commit+':'+path])),'changed retained empty-selection member '+path);
  }
  return {summary:{line:'main',source_rows_requalified:scope.entries.length,product_members:recorded.length,
    qualified_branch_compiler_alignment:null,actual_native_packed_or_floor_qualified:false}};
}
