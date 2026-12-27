# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Finite current source/metadata composition after unchanged historical models."""
import os as _owner_os, shutil as _owner_shutil, select as _owner_select, time as _owner_time, types as _owner_types
_owner_path=_owner_os.environ.get('PATH','')
_owner_node=_owner_shutil.which('node',path=_owner_path)
if not _owner_node or not _owner_os.path.isabs(_owner_node):raise RuntimeError('pinned Node not found')
_owner_node=_owner_os.path.realpath(_owner_node)
_owner_primitives=(_owner_os.posix_spawn,_owner_os.pipe,_owner_os.close,_owner_os.read,_owner_os.waitpid,_owner_os.kill,_owner_select.select,_owner_time.monotonic)
if any(type(f) is not _owner_types.BuiltinFunctionType for f in _owner_primitives):raise RuntimeError('native owner primitives required')
_owner_spawn,_owner_pipe,_owner_close,_owner_read,_owner_waitpid,_owner_kill,_owner_poll,_owner_clock=_owner_primitives
_owner_dup2=_owner_os.POSIX_SPAWN_DUP2;_owner_close_action=_owner_os.POSIX_SPAWN_CLOSE;_owner_nohang=_owner_os.WNOHANG
_OWNER_LAUNCHER="import {readFileSync,lstatSync} from 'node:fs';import{join,resolve}from'node:path';import{createHash}from'node:crypto';const root=resolve(process.argv[1]),name=process.argv[2],pin=process.argv[3];if(process.version!=='v24.22.3'||!/^scripts\\/[a-z0-9-]+\\.mjs$/.test(name))throw Error('owner launcher');let p=root;for(const x of name.split('/')){p=join(p,x);if(lstatSync(p).isSymbolicLink())throw Error('linked owner')}const raw=readFileSync(p);if(createHash('sha256').update(raw).digest('hex')!==pin)throw Error('owner pin');const extra=process.argv.slice(4);process.argv=[process.argv[0],'owner',root,...extra];await import('data:text/javascript;base64,'+raw.toString('base64'));if(!readFileSync(p).equals(raw))throw Error('owner changed');"

def _native_owner(root,name,pin,extra=(),*,spawn=_owner_spawn,pipe=_owner_pipe,close=_owner_close,read=_owner_read,waitpid=_owner_waitpid,kill=_owner_kill,poll=_owner_poll,clock=_owner_clock,node=_owner_node,path=_owner_path,dup2=_owner_dup2,close_action=_owner_close_action,nohang=_owner_nohang,launcher=_OWNER_LAUNCHER):
    rfd,wfd=pipe();pid=None;waited=False
    try:
        argv=[node,'--input-type=module','--eval',launcher,str(root),name,pin,*extra]
        env={'PATH':path,'LANG':'C','LC_ALL':'C','NODE_OPTIONS':''}
        pid=spawn(node,argv,env,file_actions=[(dup2,wfd,1),(close_action,rfd),(close_action,wfd)])
        close(wfd);wfd=None;output=b'';deadline=clock()+120
        while True:
            remaining=deadline-clock()
            if remaining<=0:raise TimeoutError('owner timeout')
            ready,_,_=poll([rfd],[],[],remaining)
            if not ready:raise TimeoutError('owner timeout')
            part=read(rfd,3)
            if not part:break
            output+=part
            if len(output)>2:raise ValueError('owner protocol')
        while True:
            child,status=waitpid(pid,nohang)
            if child==pid:waited=True;break
            remaining=deadline-clock()
            if remaining<=0:raise TimeoutError('owner timeout')
            poll([],[],[],min(remaining,0.01))
        if status!=0 or output!=b'ok':raise ValueError('owner failed')
    finally:
        if wfd is not None:close(wfd)
        close(rfd)
        if pid is not None and not waited:
            try:kill(pid,9)
            except ProcessLookupError:pass
            waitpid(pid,0)

def _guarded(function,name,own_name=None):
    code=function.__code__;defaults=function.__defaults__;mapping=function.__kwdefaults__;items=tuple(mapping.items()) if mapping else ()
    def check():
        current=function.__kwdefaults__
        if globals().get(name) is not function or function.__code__ is not code or function.__defaults__ is not defaults or current is not mapping or (current is not None and (len(current)!=len(items) or any(k not in current or current[k] is not v for k,v in items))):raise ValueError('changed owner callable')
        if own_name is not None and globals().get(own_name) is not guarded:raise ValueError('changed owner binding')
    def guarded(*args,**kwargs):
        check();result=function(*args,**kwargs);check();return result
    return guarded
_OWNER_NATIVE=(_native_owner,_native_owner.__code__,_native_owner.__defaults__,_native_owner.__kwdefaults__,tuple(_native_owner.__kwdefaults__.items()),_native_owner.__closure__,_owner_spawn,_owner_pipe,_owner_close,_owner_read,_owner_waitpid,_owner_kill,_owner_poll,_owner_clock,_owner_node,_owner_path,_owner_dup2,_owner_close_action,_owner_nohang,_OWNER_LAUNCHER)

import binascii as _owner_binascii
_owner_b2a=_owner_binascii.b2a_base64
if type(_owner_b2a) is not _owner_types.BuiltinFunctionType:raise RuntimeError('native base64 required')
def _run_density_resource_owner(root,path,initial,initial_ref,read,*,native=_OWNER_NATIVE,b2a=_owner_b2a,rows=(
 ('scripts/current-sass-source.mjs','357a76daa5221d9dc9da095e23f11be4d7a627ed102a2078eb079f25ec7fccf8',23987,'f173497d4a16acb5c7e248363f214343f7c76f456212839b0da815064d09b4d9','7c2790e8caa98e734d8b82fbfc621b9353ebd27638c5a8acb381a78042d1b665'),
 ('scripts/current-sass-spinner-snack-contract.mjs','21b211398260e1801cf02a72b139f5c9371482872763ca6168915377a5ea39c4',20042,'98d54a01132d1c8e4c14331b1902efa1f019988e9264c256e0622c97b5e33020','a5ecb69cf98bef1d1bf1270a11a62cc6674349ad25ee995d5265e610453e582d'),
 ('scripts/current_sass_source.py','dc9e9a681d4bc67df377111ce8d119d82d8101c3c3657b037282fc68098adc8a',21241,'fca2a1ebdc8828e38b98ef73f16e36be3c60e8af95ee44644ef96333326e3a9e','3b14c9ff534f97c2ec4d80a8d5b1db8d486b432c19137e8eb73e5807b95cea96'),
 ('scripts/current_sass_spinner_snack_admission.py','ea27e7956065d5be34a5306f55a8a4a891af70ecb21a145f4b20cc818493f15b',18382,'77754a29a76781c956dab7e7af88382ab83290c66c0c9f00d7b1b73a89f9d938','6f9ba1ec2a0b868900db40633ef03b32dea603b34ce46e873913f22c002e9193'))):
    matches=[row for row in rows if row[0]==path]
    if len(matches)!=1:raise ValueError('density path')
    row=matches[0]
    if initial_ref!={'path':path,'sha256':row[1],'bytes':row[2]}:raise ValueError('density predecessor')
    for name in ['compatibility/rc/current-main-density-input-successor-v2.json','compatibility/rc/current-main-density-input-successor-v3.json','compatibility/rc/main-tooltip-resource-source-programs-v1.json','compatibility/rc/main-sass-graph-resource-source-programs-v2.json','compatibility/rc/main-sass-resource-contract-programs-v1.json','compatibility/rc/current-main-density-source-ae9-successor-v1.json','compatibility/rc/current-main-ordinary-density-select-spec-source-v1.json','compatibility/rc/current-main-sass-form-field-executable-source-v1.json','compatibility/rc/current-main-form-field-source-successor-v1.json','compatibility/rc/current-main-sass-core-animation-export-v1.json','compatibility/rc/current-main-sass-protected-product-v1.json','scripts/main-density-native-owner-v2.mjs','scripts/main-density-resource-owner-v2.mjs']:read(name)
    current=read(path)
    launch,code,defaults,mapping,items,closure,spawn,pipe,close,native_read,waitpid,kill,poll,clock,node,node_path,dup2,close_action,nohang,launcher=native;current_defaults=launch.__kwdefaults__
    if globals().get('_native_owner') is not launch or launch.__code__ is not code or launch.__defaults__ is not defaults or current_defaults is not mapping or tuple(current_defaults.items())!=items or launch.__closure__ is not closure:raise ValueError('changed native owner')
    launch(root,'scripts/main-density-native-owner-v2.mjs','70aadd6409da6672c0affb07d23e41d789432253acb25c62a02e6777eb0d615a',(path,b2a(initial,newline=False).decode('ascii')),spawn=spawn,pipe=pipe,close=close,read=native_read,waitpid=waitpid,kill=kill,poll=poll,clock=clock,node=node,path=node_path,dup2=dup2,close_action=close_action,nohang=nohang,launcher=launcher)
    if _hash(current)!=row[4]:raise ValueError('density current image')
    return current,{'path':path,'sha256':row[4],'bytes':len(current)}

import hashlib
import json
import os
import subprocess
from pathlib import Path

import re
import weakref
from sass_ordinary_roles import compose_roles
from sass_spinner_snack_bridge_admission import (SPINNER_SNACK_BRIDGE_CASES, SPINNER_SNACK_BRIDGE_CONTRACT)
from current_sass_spinner_snack_admission import (CurrentSpinnerSnackContract,
    current_spinner_snack_assertion_ok)
from sass_spinner_snack_aggregate_admission import (SPINNER_SNACK_AGGREGATE_CASES,
    insert_spinner_snack_into_aggregate_model)
from sass_ordinary_aggregate_admission import insert_ordinary_checkbox_button_into_aggregate_model
from current_sass_card_aggregate import insert_card_into_aggregate_model
from sass_default_aggregate_admission import (DEFAULT_AGGREGATE_CASES,
    DEFAULT_AGGREGATE_CONTRACT, default_aggregate_expected_css)
from sass_aggregate_color_theme_admission import aggregate_color_theme_expected_css
from sass_aggregate_typography_admission import aggregate_typography_expected_css
from sass_ripple_color_admission import RIPPLE_COLOR_BINDING_CASES, ripple_color_measurement_ok

ROOT=Path(__file__).resolve().parents[1]
SELF='scripts/sass_spinner_snack_gate_integration.py'
INPUTS='compatibility/rc/parallel-spinner-snack-css-contract-inputs-v1.json'
_IMAGE=(ROOT/SELF).read_bytes()
_RAW=(ROOT/INPUTS).read_bytes()
def _hash(raw):
    return hashlib.sha256(raw.encode() if type(raw) is str else raw).hexdigest()
assert _hash(_RAW)=='fd78f8c7f6e072fb7393c61aef782ccdf3a1c8d009227d08b29921ea2809e0a8'
_PACKET=json.loads(_RAW)
SPINNER_SNACK_GATE_CASES=tuple(SPINNER_SNACK_BRIDGE_CASES)+tuple(SPINNER_SNACK_AGGREGATE_CASES)
SPINNER_SNACK_DEFAULT_CASES=tuple(value for value in SPINNER_SNACK_BRIDGE_CASES if value.startswith('mixin-css/'))
_CONTEXTS=weakref.WeakKeyDictionary()
_ROOT_CONTEXTS={}
_DEPENDENCIES={
 'scripts/current_sass_spinner_snack_admission.py':'1af5a8902551ceddaf6d773d6b0abef10e2733ffa85ec5472bae0f6a9feb6c5b',
 'scripts/sass_spinner_snack_bridge_admission.py':'3fb3312534be779fc423f5ad4990bf4e03daadc2a2475e6f8275a66ad80b301e',
 'scripts/sass_spinner_snack_aggregate_admission.py':'2d55dedfe1d1da672337389730e3c31882b8993e0fd40a375950b714a61b6cba',
 'scripts/current_sass_card_aggregate.py':'7088b5636766affcde42210908c9dec0902a91d80d253aebac4675f2e1150856',
 'scripts/sass_ordinary_aggregate_admission.py':'0f8451f8a6d398631a70edc810c2c19bd816bf43710eb0f1d83722a3e0f13447',
 'scripts/sass_ordinary_control_css.py':'fd6e306d13fc5a1abb054065ee0e7e9208b5fe49e89d586d6733eaba18afb559',
 'scripts/sass_default_aggregate_admission.py':'55c4e90b3d807fbd80e811f6832e65f31e1d7bad1c93544dfbd05fabc99a2cd9',
 'scripts/sass_aggregate_color_theme_admission.py':'6c3333c914e4b254a7829d13a47a17a4fa6b1950d2ed00adba5f7afe43cc73df',
 'scripts/sass_aggregate_typography_admission.py':'7444bd20c8dc5afd15630a9690ffd3dc6fa7c2ab2a32e0d446e1468e157bb67d',
 'scripts/sass_ripple_color_admission.py':'ebc51ebe80760eea25c0b5a8d1c9e93d3de88aaf5f5024d43dc29b8e9eaeb036',
}
def _plain(value):
    if value is None or type(value) in (str,bool,int):return value
    if type(value) is list:return [_plain(v) for v in value]
    assert type(value) is dict and all(type(k) is str for k in value)
    return {k:_plain(v) for k,v in value.items()}
def _measurement(value):
    return type(value) is dict and type(value.get('css')) is str and value.get('css_sha256')==_hash(value['css']) and type(value.get('css_bytes')) is int and value['css_bytes']==len(value['css'].encode())
def _sources(rows):
    if type(rows) is not list or not rows:return False
    try:
        for row in rows:
            assert type(row) is dict and type(row['root']) is int and row['root'] in (0,1,2)
            assert type(row['path']) is str and row['path'] and not row['path'].startswith('/') and '\\' not in row['path'] and '\0' not in row['path'] and all(p and p not in ('.','..') for p in row['path'].split('/'))
            assert type(row['sha256']) is str and re.fullmatch('[0-9a-f]{64}',row['sha256']) and type(row['bytes']) is int and row['bytes']>0
        return len({(r['root'],r['path']) for r in rows})==len(rows)
    except (AssertionError,KeyError,TypeError,ValueError):return False
def _physical(root,path):
    assert type(path) is str and path and not path.startswith('/') and '\\' not in path and '\0' not in path
    assert all(part and part not in ('.','..') for part in path.split('/'))
    def regular(base,parts):
        cursor=base
        for part in parts:
            cursor=cursor/part
            assert not cursor.is_symlink()
        assert cursor.is_file()
        return cursor.read_bytes()
    peer=re.fullmatch(r'node_modules/(@angular/(?:core|material|cdk)|sass)/(.+)',path)
    if not peer:return regular(root,path.split('/'))
    container=root/'node_modules'
    assert not container.is_symlink() and container.is_dir()
    if peer[1].startswith('@angular/'):
        scope=container/'@angular'
        assert not scope.is_symlink() and scope.is_dir()
    base=(container/peer[1]).resolve(strict=True)
    assert base.is_dir()
    if peer[1]=='sass':assert peer[2] in ('package.json','sass.node.js','sass.dart.js')
    assert json.loads(regular(base,['package.json']))['name']==peer[1]
    return regular(base,peer[2].split('/'))

_active_physical_callbacks={}
def _physical_boundary(root,provided_read):
    active=_active_physical_callbacks.get(root)
    if active is not None:
        active['poisoned']=True
        raise ValueError('reentrant physical boundary')
    assert not root.is_symlink() and root.is_dir()
    retained={}
    def reject_reentry():
        active=_active_physical_callbacks.get(root)
        if active is not None:
            active['poisoned']=True
            raise ValueError('reentrant physical read')
    def read(path):
        reject_reentry()
        actual=_physical(root,path)
        if path in retained:assert actual==retained[path]
        else:retained[path]=actual
        if provided_read is not None:
            state={'poisoned':False};_active_physical_callbacks[root]=state
            try:
                provided=provided_read(path)
                assert not state['poisoned'],'caught physical read reentry'
                assert type(provided) is bytes and actual==provided
            finally:del _active_physical_callbacks[root]
        assert _physical(root,path)==actual,'physical input changed during supplied read'
        return actual
    def assert_physical():
        reject_reentry()
        for path,before in retained.items():assert _physical(root,path)==before,'changed final physical input'
    return read,assert_physical,reject_reentry

def _tool(root,path,read):return read(path)

class SpinnerSnackGateContext:
    __slots__=('__weakref__',)
    def __init__(self,root=ROOT,*,read=None):
        if read is not None:raise ValueError('supplied source readers are not authoritative')
        density_checked=_guarded(_run_density_resource_owner,'_run_density_resource_owner')
        root=Path(root).absolute()
        read,assert_physical,reject_reentry=_physical_boundary(root,read)
        source=CurrentSpinnerSnackContract(root,read=read)
        line=source.line
        owner_successor=None;select_owner_successor=None;resource_refs={}
        if line=='main':
            assert _hash(read('scripts/main_sass_resource_continuation.py'))=='31c9db56ebaab0fa3500cca4e80c289341bee0868f03fa4c6dbbbabd3db6ae20'
            raw=read('compatibility/rc/current-sass-stepper-spinner-executables-v1.json');assert _hash(raw)=='2b2440b6f1b870e456d8585129e99270dffd90fc03842ab0944d555908b7b760'
            owner_successor=json.loads(raw)
            assert owner_successor['schema_version']==1 and owner_successor['role']=='main-stepper-spinner-source-executable-successor' and owner_successor['line']=='main'
            assert owner_successor['source_parent']=='42d02491648097656ccb3c590dbaaea066c3e603' and owner_successor['source_scope_only'] is True and owner_successor['artifact_or_audit_admission_granted'] is False
            assert [r['path'] for r in owner_successor['updates']]==['scripts/current-sass-spinner-snack-contract.mjs','scripts/current_sass_spinner_snack_admission.py']
            next_raw=read('compatibility/rc/current-sass-select-spinner-executables-v2.json');assert _hash(next_raw)=='76216b309c092dcf68f90c29f37450fe656638524add4cd305894ef3a08860a3';select_owner_successor=json.loads(next_raw)
            assert select_owner_successor['schema_version']==2 and select_owner_successor['role']=='main-select-spinner-source-executable-successor' and select_owner_successor['line']=='main'
            assert select_owner_successor['previous_packet']==dict(path='compatibility/rc/current-sass-stepper-spinner-executables-v1.json',sha256=_hash(raw),bytes=len(raw)) and select_owner_successor['source_scope_only'] is True and select_owner_successor['artifact_or_audit_admission_granted'] is False
            assert [r['path'] for r in select_owner_successor['updates']]==[r['path'] for r in owner_successor['updates']]

            env=dict(PATH=os.environ.get('PATH',''),LANG='C',LC_ALL='C',GIT_CONFIG_GLOBAL='/dev/null',GIT_CONFIG_SYSTEM='/dev/null',GIT_TERMINAL_PROMPT='0',GIT_NO_REPLACE_OBJECTS='1',GIT_NO_LAZY_FETCH='1')
            for row in owner_successor['updates']:
                before=subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',owner_successor['source_parent']+':'+row['path']],cwd=root,env=env)
                assert dict(path=row['path'],sha256=_hash(before),bytes=len(before))==row['before'];at=0;parts=[]
                for edit in row['edits']:
                    assert set(edit)=={'offset','before','after'} and type(edit['offset']) is int and edit['offset']>=at
                    old=edit['before'].encode();next_bytes=edit['after'].encode();assert before[edit['offset']:edit['offset']+len(old)]==old
                    parts.extend((before[at:edit['offset']],next_bytes));at=edit['offset']+len(old)
                after=b''.join([*parts,before[at:]])
                assert dict(path=row['path'],sha256=_hash(after),bytes=len(after))==row['after']
                next_update=next(r for r in select_owner_successor['updates'] if r['path']==row['path']);assert next_update['before']==row['after'];cursor=0;next_parts=[]
                for edit in next_update['edits']:
                    assert set(edit)=={'offset','before','after'} and type(edit['offset']) is int and edit['offset']>=cursor
                    old=edit['before'].encode();value=edit['after'].encode();assert after[edit['offset']:edit['offset']+len(old)]==old
                    next_parts.extend((after[cursor:edit['offset']],value));cursor=edit['offset']+len(old)
                physical_after=b''.join([*next_parts,after[cursor:]])
                assert dict(path=row['path'],sha256=_hash(physical_after),bytes=len(physical_after))==next_update['after']
                def git(commit,path):return subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',commit+':'+path],cwd=root,env=env)
                for commit in ('19ee6343365c391deb97362caec413b113665e1b','8fe95564c981a9dd73605d27beaa0496824e8444','ecc1051cfb829f0b67ba9cb50e4b733d6684ebff','b94f169d4fe57d571e6a7c3f911a9395f6a60c4d'):subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',commit,'HEAD'],cwd=root,env=env)
                physical_after,final_ref=density_checked(root,row['path'],physical_after,next_update['after'],read);assert read(row['path'])==physical_after;resource_refs[row['path']]=final_ref['sha256']
        branch=_PACKET['branches'][line]
        oracle=json.loads((root/_PACKET['oracle']['path']).read_bytes())
        catalog=json.loads((root/_PACKET['catalog']['path']).read_bytes())
        provenance=json.loads((root/_PACKET['provenance']['path']).read_bytes())
        lock=json.loads((root/_PACKET['reference_lock']['path']).read_bytes())
        def assert_current():
            reject_reentry()
            source.assert_current()
            assert _tool(root,SELF,read)==_IMAGE
            for path,sha in _DEPENDENCIES.items():
                update=next((r for r in select_owner_successor['updates'] if r['path']==path),None) if select_owner_successor else None
                assert _hash(_tool(root,path,read))==resource_refs.get(path,update['after']['sha256'] if update else sha)
            source.assert_current()
            assert_physical()
        sets=list(source.source_sets.values())
        assert len(sets)==1
        plans={r['case_id']:r for r in branch['cases']}
        for case in SPINNER_SNACK_AGGREGATE_CASES:
            default=case.startswith('mixin-css/')
            mixin=case[10:] if default else case.split('/')[1]
            probe={'call':'.sass-api-probe { @include m.'+mixin+'('+('' if mixin.endswith('typographies') else '$__theme')+'); }'} if default else next(p for p in catalog['cases'] if p['case_id']==case)
            plans[case]={**probe,'mixin':mixin,'program_sha256':_hash("@use '__entry__' as m;\n"+(oracle['standard_theme'] if default else catalog['setup'])+'\n'+probe['call']+'\n')}
        descriptor=source.descriptor
        _CONTEXTS[self]=dict(root=root,source=source,line=line,branch=branch,oracle=oracle,catalog=catalog,provenance=provenance,lock=lock,descriptor=_plain(descriptor),current_sources=_plain(sets[0]),plans=plans,assert_current=assert_current,assert_physical=assert_physical)
        assert_current()
        assert_physical()
    @property
    def line(self):return _CONTEXTS[self]['line']
    def assert_current(self):_CONTEXTS[self]['assert_current']()

def _context(root):
    root=Path(root).absolute()
    if root not in _ROOT_CONTEXTS:_ROOT_CONTEXTS[root]=SpinnerSnackGateContext(root)
    context=_ROOT_CONTEXTS[root]
    context.assert_current()
    return context
def spinner_snack_gate_descriptor(context):
    assert type(context) is SpinnerSnackGateContext and context in _CONTEXTS
    context.assert_current()
    descriptor=_plain(_CONTEXTS[context]['descriptor'])
    _CONTEXTS[context]['assert_physical']()
    return descriptor
def _current(s,case,m):
    return (case in s['plans'] and _measurement(m) and m.get('program_sha256')==s['plans'][case]['program_sha256']
      and ('line' not in m or m['line']==s['line']) and ('sass_version' not in m or m['sass_version']==s['branch']['compiler'])
      and _sources(m.get('sources')) and sorted(m['sources'],key=lambda r:(r['root'],r['path']))==s['current_sources'])
def _original(s,case,m):
    return (_measurement(m) and m.get('program_sha256')==s['plans'][case]['program_sha256'] and _sources(m.get('sources'))
      and all(r['root']==0 for r in m['sources']) and dict(root=0,**s['catalog']['original_entry_identity']) in m['sources'])
def _identity(s,case):
    default=case.startswith('mixin-css/')
    return dict(material_version='16.2.14',material_manifest_sha256=s['provenance']['isolated_environment']['material_manifest_sha256'],lock_sha256=_PACKET['reference_lock']['sha256'],material_integrity=s['lock']['packages']['node_modules/@angular/material']['integrity'],catalog=_PACKET['oracle' if default else 'catalog']['path'],catalog_sha256=_PACKET['oracle' if default else 'catalog']['sha256'],expected_source='untouched-installed-material16',candidate_source='packed-facade',sass_version=s['branch']['compiler'])
def _aggregate(s,body):
    case=body['case_id']
    if case not in SPINNER_SNACK_AGGREGATE_CASES:return False
    c=body['current_companion']
    if c['classification']!='conforming-current-companion' or c['peer']['line']!=s['line'] or 'current_infrastructure' in body or 'current_peer_alias' in body:return False
    default=case.startswith('mixin-css/')
    actual=body['actual_measurement'] if default else body['actual']
    if not _current(s,case,actual) or body['current_spinner_snack_bridge']!=s['descriptor']:return False
    if case in RIPPLE_COLOR_BINDING_CASES and not ripple_color_measurement_ok(case,actual,s['line']):return False
    if default:
        e=DEFAULT_AGGREGATE_CASES[case]
        if (body['comparison']!=DEFAULT_AGGREGATE_CONTRACT or c['contract']!=DEFAULT_AGGREGATE_CONTRACT
          or type(body['expected_bytes']) is not int or type(body['actual_bytes']) is not int
          or body['expected_sha256']!=e['original_sha256'] or body['expected_bytes']!=e['original_bytes']
          or body['actual_sha256']!=actual['css_sha256'] or body['actual_bytes']!=actual['css_bytes']
          or actual.get('line')!=s['line'] or actual.get('sass_version')!=s['branch']['compiler']):return False
        before=default_aggregate_expected_css(case,c['peer'],s['line'])
    else:
        probe=next(p for p in s['catalog']['cases'] if p['case_id']==case)
        if any(body.get(k)!=v for k,v in probe.items()) or body['comparison']!='current-companion-contract' or body['identity']!=_identity(s,case) or not _original(s,case,body['expected']):return False
        if case.find('all-component-typographies')>=0:
            if c['contract']!='historical-typography-aggregate-with-qualified-members':return False
            before=aggregate_typography_expected_css(body)
        else:
            if c['contract']!='historical-color-theme-aggregate-with-qualified-members':return False
            before=aggregate_color_theme_expected_css(body)
    if before is None:return False
    spinner_snack=insert_spinner_snack_into_aggregate_model(case_id=case,css=before)
    if spinner_snack is None:return False
    ordinary=insert_ordinary_checkbox_button_into_aggregate_model(case_id=case,css=spinner_snack)
    if ordinary is None:return False
    expected=insert_card_into_aggregate_model(case_id=case,css=ordinary)
    return expected is not None and actual['css']==compose_roles(case,expected)

def spinner_snack_gate_assertion_ok(root,active,body,invocation,*,context=None):
    """Compose only inside the independently validated active packed gate envelope."""
    try:
        context=_context(root) if context is None else context
        assert type(context) is SpinnerSnackGateContext and context in _CONTEXTS
        s=_CONTEXTS[context]
        assert s['root']==Path(root).absolute()
        live=lambda:_plain(dict(body=body,active=dict(manifest=active.manifest,binding=active.binding),invocation=invocation))
        snapshot=live();b=snapshot['body'];a=snapshot['active'];case=b['case_id']
        assert case in SPINNER_SNACK_GATE_CASES
        s['assert_current']()
        if case in SPINNER_SNACK_BRIDGE_CASES:
            assert _current(s,case,b['actual'])
            if case in SPINNER_SNACK_DEFAULT_CASES:
                invocation_css=s['oracle']['members']['mixins'][case[10:]]['invocation']
                assert b['oracle']==_PACKET['oracle']['path'] and b['oracle_sha256']==_PACKET['oracle']['sha256']
                assert type(b['expected_bytes']) is int and b['expected_bytes']==invocation_css['css_bytes'] and b['expected_sha256']==invocation_css['css_sha256']
                assert type(b['actual_bytes']) is int and b['actual_bytes']==b['actual']['css_bytes'] and b['actual_sha256']==b['actual']['css_sha256'] and b['actual_measurement']==b['actual']
            else:
                probe=next(p for p in s['catalog']['cases'] if p['case_id']==case)
                assert all(b.get(k)==v for k,v in probe.items())
            ok=current_spinner_snack_assertion_ok(context=s['source'],body=b,active=a,invocation=snapshot['invocation'])
        else:
            fields=dict(kind='assertion',check_id='sass-seal',group='sass-api-and-values',result='pass',exit_code=0,line=s['line'],run_id=a['manifest']['run_id'],invocation_id=snapshot['invocation'],binding=a['binding'],error=None)
            assert all(type(b.get(k)) is type(v) and b.get(k)==v for k,v in fields.items())
            assert a['binding']['source_line']==s['line'] and a['manifest']['source']['line']==s['line'] and a['binding']['run_id']==a['manifest']['run_id']
            assert type(a['manifest']['run_id']) is str and a['manifest']['run_id'] and type(snapshot['invocation']) is str and snapshot['invocation']
            for key,name in [('source_commit','commit'),('source_tree','git_tree_sha'),('source_content_sha256','content_sha256')]:
                assert a['binding'][key]==a['manifest']['source'][name] and re.fullmatch('[0-9a-f]{64}' if key=='source_content_sha256' else '[0-9a-f]{40}',a['binding'][key])
            assert a['binding']['artifacts_sha256']==_hash(json.dumps(a['manifest']['artifacts'],sort_keys=True,separators=(',',':'),allow_nan=False))
            libraries=[p for p in a['manifest']['artifacts'] if p['id']=='library']
            assert len(libraries)==1 and re.fullmatch('[0-9a-f]{64}',libraries[0]['sha256']) and b['tarball_sha256']==libraries[0]['sha256']
            default=case.startswith('mixin-css/')
            if default:
                assert b['oracle']==_PACKET['oracle']['path'] and b['oracle_sha256']==_PACKET['oracle']['sha256']
            else:
                assert b['mutation_rejected'] is True
                wrong=b['actual']['css']+'\n.wrong-nonempty-mixin { color: red; }\n'
                assert b['mutation']==dict(css=wrong,css_sha256=_hash(wrong),css_bytes=len(wrong.encode()))
            ok=_aggregate(s,b)
        s['assert_current']()
        assert live()==snapshot,'live gate payload changed during source guards'
        s['assert_physical']()
        return ok
    except (AssertionError,KeyError,TypeError,ValueError,OSError,AttributeError,StopIteration):return False
