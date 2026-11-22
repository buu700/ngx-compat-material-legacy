/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
/** Finite source/roster comparison; this is not an execution receipt. */
import assert from 'node:assert/strict';import{createHash}from'node:crypto';import{execFileSync}from'node:child_process';import{copyFileSync,mkdirSync,mkdtempSync,readFileSync,rmSync,symlinkSync}from'node:fs';import{join,dirname}from'node:path';import{tmpdir}from'node:os';import{pathToFileURL}from'node:url';import ts from'typescript';import{deriveHistoricalRoster}from'../scripts/historical-case-roster.mjs';
import {mainTooltipRoutingSource} from '../scripts/tooltip-material16-routing-epoch.mjs';
const root=process.cwd(),base='4b2dde5cdbfc4e79e97d661d0eddfffbfde4ab26',invPath='testing/legacy-runner/historical-inventory.json',matrixPath='compatibility/rc/matrices/full-verify.json',sha=b=>createHash('sha256').update(b).digest('hex'),read=p=>readFileSync(join(root,p));
const env={PATH:process.env.PATH,LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'},git=args=>execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,maxBuffer:32*1024*1024});git(['merge-base','--is-ancestor',base,'HEAD']);
const subjects=[
 {family:'select',path:'projects/ngx-material-legacy/legacy-select/select.spec.ts',commit:'5afaffe9dabb7a2e314b73b7e535a718edef70dc',old:274,now:278,insert:0,shifted:274,names:['MatSelect > overlay Escape lifecycle > keeps an interrupted exit attached and detaches only after a completed close','MatSelect > overlay Escape lifecycle > handles synchronous destruction by the touched callback during Escape','MatSelect > overlay Escape lifecycle > cancels an exit and unsubscribes from overlay keys on destroy','MatSelect > overlay with disabled motion > closes once on backdrop or Escape and reopens after each close']},
 {family:'table',path:'projects/ngx-material-legacy/legacy-table/table.spec.ts',commit:'5064419bd6dd267bb26fe4562c36c40c3aa3bd5d',old:29,now:31,insert:29,shifted:0,names:['packed owned table definition identities > isolates all four definitions and their lifecycle in nested native tables','packed owned table definition identities > isolates all four definitions and their lifecycle in nested flex tables']},
 {family:'tabs',path:'projects/ngx-material-legacy/legacy-tabs/tab-header.spec.ts',commit:'c72d0ed6b9bbb918eb08b4c4efb37bcf89894707',old:40,now:41,insert:17,shifted:23,names:['MatTabHeader > pagination > ltr > keeps a small overflow reachable by keyboard']},
 {family:'tooltip',path:'projects/ngx-material-legacy/legacy-tooltip/tooltip.spec.ts',commit:'870d0408baca135ed08816b4864df43df99c007a',old:71,now:72,insert:35,shifted:36,names:['MatTooltip > basic usage > keeps keyboard events on the top tooltip and preserves outside pointer routing']},
];
const tooltip = mainTooltipRoutingSource(root);
assert.ok(tooltip);
const tooltipSpec = tooltip.transitions[1], tooltipInventory = tooltip.transitions.at(-1);
const intermediateInventory = JSON.parse(git(['show', tooltipInventory.source_parent + ':' + invPath]));
const oldInventory=JSON.parse(git(['show',base+':'+invPath])),inventory=JSON.parse(read(invPath)),oldMatrix=JSON.parse(git(['show',base+':'+matrixPath])),matrix=JSON.parse(read(matrixPath)),caseList=m=>m.checks.find(x=>x.check_id==='historical-legacy-artifact').acceptance.cases_by_line.main['original-and-shared-cases'];
function astCases(raw){const file=ts.createSourceFile('spec.ts',raw.toString(),ts.ScriptTarget.Latest,true),out=[];assert.equal(file.parseDiagnostics.length,0);function visit(n){if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&['it','fit','xit'].includes(n.expression.text))out.push(sha(n.getText(file)));ts.forEachChild(n,visit);}visit(file);return out;}
const scratch=mkdtempSync(join(tmpdir(),'historical-eight-source-'));
try{
 // Old registrations are derived from the complete immutable 4b source tree,
 // not a current tree with four files replaced. The two executed producer
 // modules are checked byte-identical to their actual current source images.
 const archive=git(['archive',base,'--','projects/ngx-material-legacy','testing/legacy-runner']);execFileSync('tar',['-x','-C',scratch],{input:archive,env,maxBuffer:8*1024*1024});
 for(const path of ['scripts/historical-case-roster.mjs','testing/legacy-runner/adapt-spec.mjs'])assert.ok(read(path).equals(git(['show',base+':'+path])),path);
 mkdirSync(join(scratch,'scripts'),{recursive:true});copyFileSync(join(root,'scripts/historical-case-roster.mjs'),join(scratch,'scripts/historical-case-roster.mjs'));symlinkSync(join(root,'node_modules'),join(scratch,'node_modules'),'dir');
 for (const subject of subjects) {
  const {path} = subject;
  const continued = path === tooltipSpec.path;
  const revisions = continued ? [subject.commit, tooltipSpec.source_commit] : [subject.commit];
  assert.deepEqual(git(['log','--format=%H','--reverse',base+'..HEAD','--',path]).toString().trim().split('\n'), revisions);
  const before = git(['show', base + ':' + path]);
  const initial = git(['show', subject.commit + ':' + path]);
  const after = git(['show', revisions.at(-1) + ':' + path]);
  assert.ok(read(path).equals(after));
  assert.ok(readFileSync(join(scratch, path)).equals(before));
  const oldCalls = astCases(before), initialCalls = astCases(initial), currentCalls = astCases(after);
  for (const calls of [initialCalls, currentCalls]) {
   assert.deepEqual(calls.filter(hash => oldCalls.includes(hash)), oldCalls, 'changed historical test body ' + path);
  }
  const originalRows = oldInventory.rows.filter(row => row.candidate === path);
  const firstRows = (continued ? intermediateInventory : inventory).rows.filter(row => row.candidate === path);
  assert.equal(originalRows.length, 1);
  assert.equal(firstRows.length, 1);
  const [original] = originalRows, [first] = firstRows;
  assert.equal(original.family, subject.family);
  assert.equal(sha(before), original.candidate_sha256);
  assert.equal(sha(initial), first.candidate_sha256);
  for (const key of ['family', 'historical_path', 'historical_sha256', 'historical_source_url', 'candidate', 'adaptation', 'execution']) {
   assert.deepEqual(original[key], first[key], path + ':' + key);
  }
  assert.equal(first.execution.bound_to_current_head, false);
  const previous = original.prior_candidate_snapshots ?? [], history = first.prior_candidate_snapshots ?? [];
  assert.deepEqual(history.slice(0, previous.length), previous);
  const retained = history.filter(row => row.candidate_sha256 === original.candidate_sha256);
  assert.equal(retained.length, 1);
  assert.equal(retained[0].adaptation, original.adaptation);
  assert.deepEqual(retained[0].execution, original.execution);
  assert.equal(retained[0].current_source_binding, false);
  if (continued) {
   assert.equal(sha(initial), tooltipSpec.before.sha256);
   assert.deepEqual(currentCalls.map((hash,index) => hash === initialCalls[index] ? null : index).filter(index => index !== null),
    [subject.insert]);
   const rows = inventory.rows.filter(row => row.candidate === path);
   assert.equal(rows.length, 1);
   const [current] = rows;
   assert.equal(current.candidate_sha256, sha(after));
   assert.equal(current.execution.bound_to_current_head, false);
   assert.deepEqual(current.prior_candidate_snapshots.slice(0, -1), history);
   const saved = current.prior_candidate_snapshots.at(-1);
   assert.equal(saved.candidate_sha256, first.candidate_sha256);
   assert.equal(saved.adaptation, first.adaptation);
   assert.deepEqual(saved.execution, first.execution);
   assert.equal(saved.current_source_binding, false);
  }
 }
 const oldModule=await import(pathToFileURL(join(scratch,'scripts/historical-case-roster.mjs')).href),oldRoster=oldModule.deriveHistoricalRoster(scratch),current=deriveHistoricalRoster(root);let shifted=0,added=0;
 for(const subject of subjects){const row=inventory.rows.find(r=>r.candidate===subject.path),a=oldRoster.cases.filter(x=>x.historical_path===row.historical_path),b=current.cases.filter(x=>x.historical_path===row.historical_path),prefix='historical-legacy-artifact/original-and-shared-cases/'+row.historical_path+'#';assert.equal(a.length,subject.old);assert.equal(b.length,subject.now);assert.deepEqual(caseList(oldMatrix).filter(id=>id.startsWith(prefix)),Array.from({length:subject.old},(_,i)=>prefix+i));const oldNames=new Set(a.map(x=>x.full_name));assert.equal(oldNames.size,a.length);const inserted=b.filter(x=>!oldNames.has(x.full_name));assert.deepEqual(inserted.map(x=>x.full_name),subject.names);assert.deepEqual(inserted.map(x=>x.case_id),subject.names.map((_,i)=>prefix+(subject.insert+i)));let moved=0;for(const old of a){const matches=b.filter(x=>x.full_name===old.full_name);assert.equal(matches.length,1);if(matches[0].case_id!==old.case_id)moved++;}assert.equal(moved,subject.shifted);shifted+=moved;added+=inserted.length;}
 const expected=caseList(matrix);assert.equal(expected.length,2341);assert.equal(new Set(expected).size,expected.length);assert.deepEqual([...expected].sort(),[...current.ids].sort());const negatives=matrix.checks.find(x=>x.check_id==='historical-legacy-artifact').acceptance.cases_by_line.main['discovery-negatives'];assert.deepEqual(negatives,current.discovery_negative_ids);assert.equal(added,8);assert.equal(shifted,333);
 console.log(JSON.stringify({result:'pass',source_families:4,old_source_bodies_preserved:true,added_registrations:added,shifted_original_ids:shifted,required_roster:expected.length,discovery_negatives:negatives.length,historical_execution_reattributed:false,artifact_or_audit_admission_granted:false}));
}finally{rmSync(scratch,{recursive:true,force:true});}
