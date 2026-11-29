# @license
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by an MIT-style license that can be
# found in the LICENSE file at https://angular.io/license
"""Current native requirements and retained history are separate test subjects.

No source record, stored status or old proof is treated as executed evidence.
The unchanged production validators are queried without a coordinator and must
reject every registered native subject. No original snapshot is rewritten.
"""
import hashlib
import json
from functools import lru_cache
from pathlib import Path
import subprocess

PROGRAM=r'''
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {CHIP_LIFECYCLE_NATIVE_SHAS,chipLifecycleScopeEvidenceOk} from './scripts/upstream-chip-lifecycle-admission.mjs';
import {requiresOwnedTooltipNative} from './scripts/upstream-overlay-inherited-evidence.mjs';
import {validateArtifactBehavior} from './scripts/upstream-artifact-behavior-evidence.mjs';
const read=p=>readFileSync(p),hash=b=>createHash('sha256').update(b).digest('hex');
const entries=JSON.parse(readFileSync('compatibility/f10/disposition-ledger/ledger.json')).entries;
const line=JSON.parse(readFileSync('projects/ngx-material-legacy/package.json')).version.startsWith('21.')?'21.x':'main';
const definitions=[
 ['artifact-behavior','ARTIFACT_BEHAVIOR_KIND','artifact_behavior','artifactBehaviorRequirements','validateArtifactBehavior'],
 ['historical-behavior','HISTORICAL_BEHAVIOR_KIND','historical_behavior','historicalBehaviorRequirements','validateHistoricalBehavior'],
 ['generated-identity','GENERATED_IDENTITY_KIND','generated_identity_behavior','generatedIdentityRequirements','validateGeneratedIdentity'],
 ['selection','SELECTION_BEHAVIOR_KIND','selection_behavior','selectionBehaviorRequirements','validateSelectionBehavior'],
 ['bidi','BIDI_BEHAVIOR_KIND','bidi_behavior','bidiBehaviorRequirements','validateBidiBehavior'],
 ['progress-csp','PROGRESS_CSP_KIND','progress_csp_behavior','progressCspRequirements','validateProgressCsp'],
 ['form-field-hover','FORM_FIELD_HOVER_KIND','form_field_hover_behavior','formFieldHoverRequirements','validateFormFieldHover'],
 ['tab-completion','TAB_COMPLETION_KIND','tab_completion_behavior','tabCompletionRequirements','validateTabCompletion'],
 ['ripple-replay','RIPPLE_REPLAY_KIND','ripple_replay_behavior','rippleReplayRequirements','validateRippleReplay'],
 ['content-observer','CONTENT_OBSERVER_KIND','content_observer_behavior','contentObserverRequirements','validateContentObserver'],
 ['media-matcher','MEDIA_MATCHER_KIND','media_matcher_behavior','mediaMatcherRequirements','validateMediaMatcher'],
 ['native-date','NATIVE_DATE_KIND','native_date_behavior','nativeDateRequirements','validateNativeDate'],
 ['owned-style','OWNED_STYLE_KIND','owned_style_behavior','ownedStyleRequirements','validateOwnedStyle'],
];
const rows=[];
for(const[name,kind,field,requirements,validator]of definitions){
 const m=await import('./scripts/upstream-'+name+'-evidence.mjs');
 assert.equal(typeof m[kind],'string');assert.equal(typeof m[requirements],'function');assert.equal(typeof m[validator],'function');
 for(const entry of entries){
  const historical=name==='historical-behavior';
  const options=historical?{epoch:entry.individual_proof?.historical_behavior?.roster_epoch,line}:line;
  const sourceScope=name==='bidi'?entry.individual_proof?.bidi_behavior?.source_scope:undefined;
  const definition=m[requirements](entry.sha,options,sourceScope);if(!definition)continue;
  const request=historical?{line,binding:{source_line:line}}:undefined;
  const expectedDenial=historical?'invalid current run binding':'missing coordinator run';
  const noRun=m[validator]({root:process.cwd(),entry,proof:entry.individual_proof,request});
  assert.equal(noRun.ok,false,entry.sha);assert.equal(noRun.detail,expectedDenial,entry.sha+': '+noRun.detail);
  const evidence=read(entry.evidence_report),body=JSON.parse(evidence);
  const lifecycle=CHIP_LIFECYCLE_NATIVE_SHAS.includes(entry.sha);
  if(lifecycle)assert.equal(chipLifecycleScopeEvidenceOk(body,entry,read,process.cwd(),line,
    sha=>m[requirements](sha,options,sourceScope)),true,'current lifecycle source review/proof invalid');
  rows.push({sha:entry.sha,kind:m[kind],field,definition,no_run:noRun,
    evidence_report:entry.evidence_report,evidence_report_sha256:hash(evidence),
    expected_denial:expectedDenial,
    lifecycle_source_review_validated:lifecycle});
 }
}
assert.equal(rows.length,line==='main'?42:33);assert.equal(new Set(rows.map(r=>r.sha)).size,rows.length);
assert.equal(rows.filter(r=>r.lifecycle_source_review_validated).length,3);
const ownedTooltip=[];
if(line==='main'){
 for(const entry of entries.filter(requiresOwnedTooltipNative)){
  const proof=entry.individual_proof;
  const invoke=(input)=>validateArtifactBehavior({root:process.cwd(),entry,proof:input});
  const noRun=invoke(proof);
  assert.deepEqual(noRun,{ok:false,detail:'packed run not accepted: missing coordinator run'});
  for(const [input,detail] of [
   [{...proof,diff_sha256:'0'.repeat(64)},'wrong owned Tooltip subject scope'],
   [{...proof,affected_branches:['foreign']},'wrong owned Tooltip subject scope'],
   [{...proof,reachable_behavior:{...proof.reachable_behavior,id:'borrowed'}},'wrong owned Tooltip behavior'],
  ])assert.deepEqual(invoke(input),{ok:false,detail});
  ownedTooltip.push(entry.sha);
 }
 assert.equal(ownedTooltip.length,3);
}
console.log(JSON.stringify({line,rows,owned_tooltip:ownedTooltip,registry_modules:definitions.length,actual_native_or_packed_qualified:false}));
'''

@lru_cache(maxsize=4)
def _native_contract_snapshot(root):
    child=subprocess.run(['node','--input-type=module','-e',PROGRAM],cwd=root,text=True,capture_output=True,timeout=30)
    if child.returncode:raise AssertionError((child.stdout+child.stderr)[-7000:])
    return child.stdout


def native_contracts(root):
    # Retain an immutable serialized snapshot; callers cannot poison later
    # checks through a returned dictionary. Live review bytes are checked below.
    return json.loads(_native_contract_snapshot(root))


def read_review(root,entry):
    member=member_path(root,entry['evidence_report'])
    assert member.is_file()
    body=json.loads(member.read_bytes())
    if isinstance(body.get('reviews'),list):
        rows=[r for r in body['reviews'] if r.get('sha')==entry['sha']]
        assert len(rows)==1
        return body,rows[0]
    assert body.get('sha')==entry['sha']
    return body,body


@lru_cache(maxsize=48)
def has_retained_member(root,path,digest):
    git=lambda *args:subprocess.check_output(['git','--no-replace-objects',*args],cwd=root)
    for commit in git('log','--format=%H','--',path).decode().splitlines():
        raw=git('show',commit+':'+path)
        if hashlib.sha256(raw).hexdigest()==digest:
            return True
    return False


def assert_retained_members(test,root,recorded,current):
    test.assertEqual([m['path'] for m in recorded],[m['path'] for m in current])
    for old,new in zip(recorded,current):
        if old!=new:
            test.assertTrue(has_retained_member(root,old['path'],old['sha256']),old)


def assert_native_review(test,root,entry,body=None):
    registered={r['sha']:r for r in native_contracts(root)['rows']}
    test.assertIn(entry['sha'],registered)
    contract=registered[entry['sha']];definition=contract['definition']
    test.assertEqual(entry['evidence_report'],contract['evidence_report'])
    raw=member_path(root,entry['evidence_report']).read_bytes()
    test.assertEqual(hashlib.sha256(raw).hexdigest(),contract['evidence_report_sha256'])
    actual,review=read_review(root,entry)
    test.assertEqual(actual,json.loads(raw),'selected review differs from its authenticated document')
    if body is not None:test.assertEqual(body,actual)
    proof=entry['individual_proof'];test.assertEqual(proof['proof_kind'],contract['kind'])
    if isinstance(actual.get('reviews'),list):
        test.assertNotIn('individual_proof',actual)
        test.assertEqual(review['status'],'reviewed')
        test.assertEqual(actual['line'],native_contracts(root)['line'])
        if contract['lifecycle_source_review_validated']:
            # These seven source judgments derive three separate native entry
            # proofs. The canonical raw guard above authenticates that derivation.
            test.assertEqual(actual['role'],'C04 individual complete chip lifecycle source decisions')
            test.assertEqual([row['sha'] for row in actual['reviews']],[
                '597b822e25693734faf4ffc2fb6a0194abac32f0','20bf71c40f565c59101b63b5a878d2ddb7fe251d',
                '7c9c898faac8daac1bbb20a0807168a74360760d','4eb06acbd9c30b3f5e8146b949739fe95cfcf6d3',
                '8e1711216f7d07324e311e0f6ada3d2426c7891e','4bf8ebf5f3b874ae2f512dc684506f017f022f69',
                'e49f1273c8f7de2deda7ab1d2162b5594d9b04fa'])
            test.assertTrue(review['native_admission_required'])
            test.assertNotIn('individual_proof',review)
        elif actual['role']=='individual-whole-original-patch-classic-chip-list-focus-and-state-review':
            test.assertEqual([row['sha'] for row in actual['reviews']],['e69b2b09efaf577cd5fe92b70808479f975913af','2861a306aebc54eafe4a72b4a53860d8612af5d4','8980ad584c7ab7d8a0553528cbff88958e94a22a'])
            test.assertEqual(review['individual_proof'],proof)
        elif actual['role']=='Individually reviewed current source inputs for eight packed behavior decisions':
            test.assertEqual(len(actual['reviews']),8)
            assert_retained_members(test,root,review['source_members'],proof[contract['field']]['source_members'])
            test.assertEqual(review['case_ids'],proof[contract['field']]['case_ids'])
            test.assertFalse(review['fresh_runtime_admission_granted'])
    if 'individual_proof' in review:
        field=contract['field']
        recorded=review['individual_proof']
        test.assertEqual({k:v for k,v in recorded.items() if k!=field},{k:v for k,v in proof.items() if k!=field})
        test.assertEqual({k:v for k,v in recorded[field].items() if k!='source_members'},
                         {k:v for k,v in proof[field].items() if k!='source_members'})
        assert_retained_members(test,root,recorded[field]['source_members'],proof[field]['source_members'])
    elif not contract['lifecycle_source_review_validated']:
        test.assertEqual(actual['role'],'Individually reviewed current source inputs for eight packed behavior decisions')
    test.assertEqual(proof['affected_branches'],[native_contracts(root)['line']])
    test.assertEqual(actual.get('final_disposition',entry['final_disposition']),entry['final_disposition'])
    if actual.get('role')=='retained Radio, Table and classic Stepper review requirements':
        test.assertTrue(actual['same_run_runtime_evidence_required'])
        test.assertFalse(actual['artifact_or_audit_admission_granted'])
    else:
        test.assertEqual(actual['g11_claim'],'not-passed')
    test.assertNotEqual(entry['final_disposition'],'needs-individual-review')
    test.assertEqual(review['diff_sha256'],proof['diff_sha256'])
    patch=review.get('diff')
    raw=patch.encode() if isinstance(patch,str) and patch.startswith('diff --git ') else (root/review['patch_file']).read_bytes()
    test.assertIn(b'diff --git ',raw)
    test.assertEqual(hashlib.sha256(raw).hexdigest(),proof['diff_sha256'])
    if 'patch' in definition:test.assertEqual(proof['diff_sha256'],definition['patch'])
    scope=proof[contract['field']];test.assertEqual(scope['kind'],definition['kind'])
    test.assertEqual({m['path'] for m in scope['source_members']},set(definition['members']))
    test.assertEqual(len(scope['source_members']),len(definition['members']))
    for m in scope['source_members']:
        raw=(root/m['path']).read_bytes()
        test.assertEqual(hashlib.sha256(raw).hexdigest(),m['sha256'])
        if 'bytes' in m:test.assertEqual(len(raw),m['bytes'])
    for field in ['case_ids','runtimes','engines','modes','themes','stages']:
        if field in definition:test.assertEqual(scope[field],definition[field])
    if 'cases' in definition:test.assertEqual(scope['case_ids'],[c['case_id'] for c in definition['cases']])
    for field in ['installed_member','public_declaration','peer_reference']:
        if field in definition:test.assertEqual(proof[field],definition[field])
    for field in ['actual_native_or_packed_or_floor_qualified','actual_packed_or_native_or_floor_qualified','actual_native_packed_or_floor_qualified','actual_current_native_or_floor_qualified','semantic_pass']:
        if field in actual:test.assertFalse(actual[field])
    for field in ['runtime_admission','runtime_qualification','native_admission']:
        value=actual.get(field)
        if isinstance(value,dict) and 'qualified_by_this_document' in value:
            test.assertTrue(value['required']);test.assertFalse(value['qualified_by_this_document'])
    test.assertFalse(contract['no_run']['ok']);test.assertEqual(contract['no_run']['detail'],contract['expected_denial'])
    return actual


def assert_runtime_roster(test,root,entries):
    frozen=json.loads((root/'compatibility/f10/upstream-sha-risk-bootstrap.json').read_bytes())['commits']
    test.assertEqual(len(entries),1697);test.assertEqual(len({e['sha'] for e in entries}),1697)
    test.assertEqual({e['sha'] for e in entries},{e['sha'] for e in frozen})
    test.assertFalse({e['sha'] for e in entries if e['final_disposition']=='needs-individual-review'})
    contracts=native_contracts(root);rows=contracts['rows'];kinds={r['kind'] for r in rows}
    test.assertEqual({e['sha'] for e in entries if (e.get('individual_proof') or {}).get('proof_kind') in kinds},
                     {r['sha'] for r in rows}|set(contracts['owned_tooltip']))
    indexed={e['sha']:e for e in entries}
    for row in rows:assert_native_review(test,root,indexed[row['sha']])


def source_history(root,entry):
    """Follow immutable prior entries for history checks, never admission."""
    pending=[entry];seen=set()
    while pending:
        current=pending.pop();key=json.dumps(current,sort_keys=True)
        if key in seen:continue
        seen.add(key);assert len(seen)<=128
        assert current['sha']==entry['sha']
        body,review=read_review(root,current)
        yield current,body,review
        priors=[*current.get('prior_dispositions',[]),*current.get('superseded_closeout_source_judgments',[]),review.get('prior_entry'),review.get('previous_row')]
        priors.append(review.get('native_date_source_context',{}).get('prior_entry'))
        priors.append(review.get('recorded_source_context',{}).get('prior_entry'))
        if 'original_source_review' in review:
            ref=review['original_source_review'];raw=member_path(root,ref['path']).read_bytes()
            assert hashlib.sha256(raw).hexdigest()==ref['sha256']
            historical=json.loads(raw);assert historical==review['historical_source_review']
            assert historical['sha']==entry['sha']
            priors.append(historical.get('prior_entry'))
        for candidate in priors:
            if isinstance(candidate,dict) and {'source_parent','source_entry_sha256'}<=candidate.keys():
                import re
                assert re.fullmatch('[0-9a-f]{40}',candidate['source_parent'])
                rows=[row for row in git_ledger(root,candidate['source_parent'])['entries'] if row['sha']==entry['sha']]
                assert len(rows)==1
                prior=rows[0]
                raw=json.dumps(prior,separators=(',',':'),ensure_ascii=False).encode()
                assert hashlib.sha256(raw).hexdigest()==candidate['source_entry_sha256']
                for field in ('final_disposition','evidence_report','review_depth'):
                    if field in candidate:assert candidate[field]==prior.get(field)
                candidate=prior
            if isinstance(candidate,dict) and 'sha' not in candidate and candidate.get('evidence_report'):
                # A retained per-entry superseded snippet inherits only its
                # enclosing SHA; verify the actual referenced record below.
                candidate={**candidate,'sha':entry['sha']}
            if isinstance(candidate,dict) and set(candidate)=={'ledger_path','ledger_commit','entry_sha256'}:
                assert candidate['ledger_path']=='compatibility/f10/disposition-ledger/ledger.json'
                import re
                assert re.fullmatch('[0-9a-f]{40}',candidate['ledger_commit'])
                prior=git_ledger(root,candidate['ledger_commit'])
                rows=[row for row in prior['entries'] if row['sha']==entry['sha']];assert len(rows)==1
                raw=(json.dumps(rows[0],indent=2,ensure_ascii=False)+'\n').encode()
                assert hashlib.sha256(raw).hexdigest()==candidate['entry_sha256']
                candidate=rows[0]
            if isinstance(candidate,dict) and candidate.get('sha')==entry['sha'] and candidate.get('evidence_report'):pending.append(candidate)


def prior_source_entry(root,entry,predicate):
    for old,body,review in source_history(root,entry):
        if predicate(old,body,review):return old,body,review
    raise AssertionError('No authenticated retained history matches '+entry['sha'])


def read_original_patch(root,sha,review):
    """Authenticate named original provenance and every stored representation."""
    original=None
    ref=review.get('original_sources')
    if isinstance(ref,dict):
        import gzip
        stored=member_path(root,ref['path']).read_bytes()
        assert hashlib.sha256(stored).hexdigest()==ref['sha256']
        capsule=json.loads(gzip.decompress(stored))
        subjects=[row for row in capsule['subjects'] if row['sha']==sha]
        assert len(subjects)==1
        original=subjects[0]['diff'].encode()
        assert hashlib.sha256(original).hexdigest()==subjects[0]['diff_sha256']==review['diff_sha256']
    if isinstance(review.get('diff'),str):raw=review['diff'].encode()
    else:
        member=member_path(root,review['patch_file'])
        if member.is_file():raw=member.read_bytes()
        else:
            assert original is not None
            raw=original
    assert hashlib.sha256(raw).hexdigest()==review['diff_sha256']
    if original is not None:assert raw==original
    return raw


@lru_cache(maxsize=24)
def git_ledger(root,commit):
    return json.loads(subprocess.check_output(['git','--no-replace-objects','show',commit+':compatibility/f10/disposition-ledger/ledger.json'],cwd=root))


def member_path(root,path):
    assert isinstance(path,str) and '\\' not in path
    parts=path.split('/')
    assert parts and all(part and part not in {'.','..'} for part in parts)
    member=root
    for part in parts:
        member=member/part
        assert not member.is_symlink()
    return member
