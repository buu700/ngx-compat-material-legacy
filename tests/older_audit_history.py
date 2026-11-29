# @license
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by an MIT-style license that can be
# found in the LICENSE file at https://angular.io/license
"""Complete older source-model cohort; all current native guards remain live."""
import copy,gzip,hashlib,json,os,subprocess
from functools import lru_cache
from pathlib import Path
from tests.chip_recent_history import canonical_recorded_case
INPUT='compatibility/rc/older-audit-history-inputs.json'
PINS={'main':'0a1262ad0a7f133f410445561e591b56eed9b7a8c4ea4704aca575a4d67da452',
      '21.x':'be785fb8c6fec9591a59e4fb6bee5f9a0032c560714dfa057e9adf70ff3a6647'}
MAINTAINED_AUDIT_WRAPPER='tests/test_audit_test_context.py'
MAINTAINED_AUDIT_WRAPPER_BASE='efb56e24085769332c5fc31eabfeac9b55c25741'
MAINTAINED_AUDIT_WRAPPER_SHA256='25aa45bbea88a648bdc812fc606ff891b8afd92b3fe3bff20f1469fc8be258f3'
_sha=lambda b:hashlib.sha256(b).hexdigest()
def _inputs(root):
    raw=(root/INPUT).read_bytes();data=json.loads(raw);assert _sha(raw)==PINS[data['line']]
    stored=(root/data['prior']['path']).read_bytes();assert _sha(stored)==data['prior']['sha256']
    unpacked=gzip.decompress(stored);assert _sha(unpacked)==data['prior']['raw_sha256']
    return data,json.loads(unpacked),_sha(raw),_sha(stored)
def _assert_wrapper(root,data,entry):
    path=entry['program'];current=_sha((root/path).read_bytes())
    if data['line']=='main' and path==MAINTAINED_AUDIT_WRAPPER and current==MAINTAINED_AUDIT_WRAPPER_SHA256:
        before=subprocess.check_output(['git','--no-replace-objects','show',MAINTAINED_AUDIT_WRAPPER_BASE+':'+path],cwd=root)
        assert _sha(before)==entry['wrapper_sha256'],'unknown prior older-model wrapper'
    else:
        assert current==entry['wrapper_sha256'],'unknown older-model wrapper'
def mixed_context_before_history(root):
    data,prior,_,_=_inputs(root);path='tests/test_audit_test_context.py'
    entry=next(e for e in data['entries'] if e['program']==path)
    _assert_wrapper(root,data,entry)
    previous=next(m for m in prior['preimages'] if m['path']==path)
    assert _sha(previous['text'].encode())==previous['sha256']
    return previous['text']
def validate_registered_wrapper_successors(root,before,after):
    """The original registry stays exact across the finite two-wrapper step."""
    data,prior,_,_=_inputs(root);old=copy.deepcopy(before);new=copy.deepcopy(after)
    old.pop('current_frame');new.pop('current_frame');assert old['schema_version']==11 and new['schema_version']==12
    successors=new.pop('current_wrapper_successors');new['schema_version']=11;assert old==new
    expected=[]
    for path in ['tests/test_native_date_source_context.py','tests/test_recorded_execution_source_context.py']:
        wrapper=next(w for w in old['wrapper_edits'] if w['path']==path)
        entry=next(e for e in data['entries'] if e['program']==path)
        preimage=next(m for m in prior['preimages'] if m['path']==path)
        assert _sha(preimage['text'].encode())==preimage['sha256']==wrapper['after_sha256']==entry['program_sha256']
        expected.append({'path':path,'original_wrapper_record_sha256':_sha(json.dumps(wrapper,separators=(',',':'),ensure_ascii=False).encode()),
                         'original_after_sha256':wrapper['after_sha256'],'current_sha256':entry['wrapper_sha256'],
                         'originals_registry':{'path':INPUT,'sha256':_sha((root/INPUT).read_bytes())},
                         'original_program':{'commit':data['frame']['commit'],'sha256':entry['program_sha256']},
                         'source_scope_only':True,'actual_native_or_packed_qualified':False})
    assert successors==expected
def validate_complete_older_receipt(data,result):
    assert result['line']==data['line'] and result['id']==data['id']
    assert result['complete_registered_module_set'] is True,'diagnostic subset cannot satisfy the full source cohort'
    assert result['selected_modules']==[e['module'] for e in data['entries']]
    assert result['case_ids']==data['case_ids']
    for flag in ['current_guard_passed_before_and_after','original_program_unchanged','historical_post_execution_clean','temporary_graph_removed']:
        assert result[flag] is True
    assert result['actual_current_source_native_packed_or_floor_qualified'] is False
    assert result['g11_claim']=='not-passed'
@lru_cache(maxsize=2)
def _execute(root,inputs_hash,prior_hash,head,report_dir,line):
    command=['node','scripts/run-older-audit-history.mjs']
    if report_dir:command.extend(['--report',str(Path(report_dir)/'older-audit-models.json')])
    timeout=47*60 if line=='main' else 690
    child=subprocess.run(command,cwd=root,capture_output=True,text=True,timeout=timeout)
    if child.returncode:raise AssertionError((child.stdout+child.stderr)[-15000:])
    return child.stdout.strip().splitlines()[-1]
def assert_recorded_older_case(test,root,module,case_id):
    data,_,fingerprint,prior_hash=_inputs(root);entries=[e for e in data['entries'] if e['module']==module]
    test.assertEqual(len(entries),1);entry=entries[0];_assert_wrapper(root,data,entry)
    canonical=canonical_recorded_case(entry,case_id);test.assertIn(canonical,data['case_ids'])
    head=subprocess.check_output(['git','--no-replace-objects','rev-parse','HEAD'],cwd=root,text=True).strip()
    result=json.loads(_execute(str(root),fingerprint,prior_hash,head,os.environ.get('NGX_OLDER_AUDIT_HISTORY_REPORT_DIR',''),data['line']))
    validate_complete_older_receipt(data,result)
