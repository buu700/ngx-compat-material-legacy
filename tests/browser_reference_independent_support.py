# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Read-only evidence checks for the independent browser source comparison."""
import hashlib,json,os,re,subprocess
from pathlib import Path

ZONE_PACKET='compatibility/rc/parent-zone-binder-finite-transition-v1.json'
ZONE_HASH='4ab8f480bd816ef901133e5e3e397ccda61e6add95859e696a660447103afe0c'
ZONE_PATH='scripts/browser-required-cells.mjs'
MAIN_REQUIRED='compatibility/rc/main-browser-required-current-source-v1.json'
MAIN_REQUIRED_HASH='c7270e4b6f021243cb5fa6ea34d4199c0032ab24e9b87a7d36c9728dc20e4a17'
CHROMIUM_TRANSPORT='compatibility/rc/main-browser-chromium-transport-source-v1.json'
CHROMIUM_TRANSPORT_HASH='7c2ded68f238f07432fccc8c5f674bc3630228d6fc29c997c57e723d974a1868'
RELEASE_SESSIONS='compatibility/rc/main-browser-release-session-source-v1.json'
RELEASE_SESSIONS_HASH='598ce0ffaf4d4f6354eadcbe67689b7a3df2bb7892c76582f64f0e5762b6834d'
NATIVE_EVIDENCE='compatibility/rc/main-current-registered-native-evidence-source-v1.json'
NATIVE_EVIDENCE_HASH='17cf9a72858e4939809ac312d9e83052dfd09ce6f68629ff1d77e92993253f10'
RIPPLE_STARTUP='compatibility/rc/main-browser-ripple-frame-startup-source-v1.json'
RIPPLE_STARTUP_HASH='c0c8dd489f84865c13c6a2138030a80effcf0b478665d1eb8f55ab90f5e859be'
VERIFICATION_STABILITY='compatibility/rc/main-current-product-verification-stability-readers-v1.json'
VERIFICATION_STABILITY_HASH='e5a71980ca5d08c32e27790710cfb58306cb07dfb14745ccd6c9473a534efd1a'
LEDGER='compatibility/f10/disposition-ledger/ledger.json'
def digest(raw):return hashlib.sha256(raw).hexdigest()
def match(raw,ref):
    assert isinstance(raw,bytes) and len(raw)==ref['bytes'] and digest(raw)==ref['sha256']
def replay(before,edits):
    cursor=0;parts=[]
    for edit in edits:
        offset=edit['offset'];old=edit['before'].encode();new=edit['after'].encode()
        assert type(offset) is int and cursor<=offset<=len(before) and before[offset:offset+len(old)]==old
        parts.extend((before[cursor:offset],new));cursor=offset+len(old)
    return b''.join((*parts,before[cursor:]))
def _verify_zone_history(packet_raw,line,historical_after,old,new):
    assert digest(packet_raw)==ZONE_HASH
    packet=json.loads(packet_raw)
    assert packet['schema_version']==1 and packet['role']=='proposed-exact-browser-zone-and-source-binding-successor'
    assert packet['historical_packets_rewritten'] is False and packet['old_programs_executed'] is False
    assert packet['native_or_full_audit_qualified'] is False and packet['g11_claim']=='not-passed'
    row=packet['browser'][line];assert row['path']==ZONE_PATH and row['before']['path']==ZONE_PATH and row['after']['path']==ZONE_PATH
    assert row['before']=={'path':ZONE_PATH,**historical_after}
    match(old,row['before']);match(new,row['after']);assert replay(old,row['edits'])==new
    return row

def verify_zone_data(packet_raw,line,historical_after,old,new,physical):
    row=_verify_zone_history(packet_raw,line,historical_after,old,new)
    match(physical,row['after']);assert physical==new
    return row

def git_data(root,commit,path):
    assert re.fullmatch(r'[0-9a-f]{40}',commit) and path==ZONE_PATH
    env={k:v for k,v in os.environ.items() if not k.startswith('GIT_')}
    env.update(GIT_NO_LAZY_FETCH='1',GIT_NO_REPLACE_OBJECTS='1',GIT_TERMINAL_PROMPT='0')
    return subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',commit+':'+path],cwd=root,env=env)

def _verify_main_terminal(root,row):
    parent='fdcdadee28c4552e3500b5099de9f42e456adb5c'
    commit='8e9e7316806fe9266373865b0784e9917659e5e8'
    env={k:v for k,v in os.environ.items() if not k.startswith('GIT_')}
    env.update(GIT_NO_LAZY_FETCH='1',GIT_NO_REPLACE_OBJECTS='1',GIT_TERMINAL_PROMPT='0')
    parents=subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',commit],cwd=root,env=env).decode().strip()
    assert parents==commit+' '+parent
    subprocess.check_output(['git','--no-replace-objects','merge-base','--is-ancestor',commit,'HEAD'],cwd=root,env=env)
    previous=git_data(root,parent,ZONE_PATH);terminal=git_data(root,commit,ZONE_PATH)
    match(previous,row['after'])
    needle=b"    '--no-sandbox',\n"
    assert previous.count(needle)==1 and previous.replace(needle,b'')==terminal
    anchor={'path':ZONE_PATH,'sha256':'1ff46b8442f8b66fa92d3b8340c0169950007e8e9a19bfc5630bc36bf806e0b2','bytes':64913}
    match(terminal,anchor)
    raw=(root/MAIN_REQUIRED).read_bytes()
    assert digest(raw)==MAIN_REQUIRED_HASH
    packet=json.loads(raw)
    assert packet['role']=='main-browser-required-current-source' and packet['base']==commit
    initial={r['path']:r for r in packet['initial']}
    assert initial[ZONE_PATH]==anchor
    def git(*args):
        return subprocess.check_output(['git','--no-replace-objects',*args],cwd=root,env=env)
    def show(ref,at):
        assert re.fullmatch(r'[0-9a-f]{40}',at)
        value=git('show',at+':'+ref['path'])
        match(value,ref)
        return value
    for ref in initial.values():
        show(ref,commit)
    current=initial.copy()
    for step in packet['steps']:
        next_commit=step['commit']
        assert git('rev-list','--parents','-n','1',next_commit).decode().split()==[next_commit,step['parent']]
        git('merge-base','--is-ancestor',commit,step['parent'])
        for change in step['changes']:
            old,new=change['before'],change['after']
            assert old==current[old['path']] and old['path']==new['path']
            show(old,step['parent'])
            show(new,next_commit)
            current[new['path']]=new
        commit=next_commit
    assert commit==packet['source_commit']
    git('merge-base','--is-ancestor',commit,'HEAD')
    assert list(current.values())==packet['terminal']
    transport_raw=(root/CHROMIUM_TRANSPORT).read_bytes()
    assert digest(transport_raw)==CHROMIUM_TRANSPORT_HASH
    transport=json.loads(transport_raw)
    assert transport['schema_version']==1 and transport['role']=='main-chromium-browser-transport-source-transition'
    assert transport['line']=='main' and transport['source_only'] is True
    assert transport['artifact_or_audit_admission_granted'] is False
    assert transport['previous']==dict(path=MAIN_REQUIRED,sha256=MAIN_REQUIRED_HASH,bytes=len(raw))
    before, after, test = (transport[key] for key in ('browser_before','browser_after','transport_test'))
    parent, next_commit = (transport[key] for key in ('source_parent','source_commit'))
    assert current[ZONE_PATH]==before and after['path']==ZONE_PATH
    assert test['path']=='tests/browser-required-chromium-transport.mjs'
    assert git('rev-list','--parents','-n','1',next_commit).decode().split()==[next_commit,parent]
    git('merge-base','--is-ancestor',commit,parent)
    git('merge-base','--is-ancestor',next_commit,'HEAD')
    assert git('diff','--name-only','--no-renames',parent,next_commit).decode().splitlines()==[ZONE_PATH,test['path']]
    assert show(before,parent)==show(before,commit)
    transport_bytes=show(after,next_commit)
    assert (root/test['path']).read_bytes()==show(test,next_commit)
    sessions_raw=(root/RELEASE_SESSIONS).read_bytes()
    assert digest(sessions_raw)==RELEASE_SESSIONS_HASH
    sessions=json.loads(sessions_raw)
    assert sessions['schema_version']==1 and sessions['role']=='main-browser-release-session-source-transition'
    assert sessions['line']=='main' and sessions['source_only'] is True
    assert sessions['artifact_or_audit_admission_granted'] is False
    assert sessions['previous']==dict(path=CHROMIUM_TRANSPORT,sha256=CHROMIUM_TRANSPORT_HASH,bytes=len(transport_raw))
    prior, revised = (sessions[key] for key in ('browser_before','browser_after'))
    session_parent, session_commit = (sessions[key] for key in ('source_parent','source_commit'))
    assert prior==after and revised['path']==ZONE_PATH
    assert git('rev-list','--parents','-n','1',session_commit).decode().split()==[session_commit,session_parent]
    git('merge-base','--is-ancestor',next_commit,session_parent)
    git('merge-base','--is-ancestor',session_commit,'HEAD')
    assert git('diff','--name-only','--no-renames',session_parent,session_commit).decode().splitlines()==[ZONE_PATH]
    assert show(prior,session_parent)==transport_bytes
    session_bytes=show(revised,session_commit)
    native_raw=(root/NATIVE_EVIDENCE).read_bytes()
    assert digest(native_raw)==NATIVE_EVIDENCE_HASH
    native=json.loads(native_raw)
    assert native['schema_version']==1 and native['line']=='main'
    assert native['source_scope_only'] is True and native['artifact_or_audit_admission_granted'] is False
    hover_commit='a4148915ba6f0065f68ef7d566e0233b96be21b0'
    hover,=[step for step in native['steps'] if step['commit']==hover_commit]
    update,=hover['updates']
    assert update['path']==SURFACE_PATH and update['before']==current[SURFACE_PATH]
    assert update['after']['path']==SURFACE_PATH
    hover_parent=hover['parent']
    assert git('rev-list','--parents','-n','1',hover_commit).decode().split()==[hover_commit,hover_parent]
    git('merge-base','--is-ancestor',session_commit,hover_parent)
    git('merge-base','--is-ancestor',hover_commit,'HEAD')
    assert git('diff','--name-only','--no-renames',hover_parent,hover_commit).decode().splitlines()==[SURFACE_PATH]
    assert show(update['before'],hover_parent)==show(update['before'],commit)
    assert (root/SURFACE_PATH).read_bytes()==show(update['after'],hover_commit)
    startup_raw=(root/RIPPLE_STARTUP).read_bytes()
    assert digest(startup_raw)==RIPPLE_STARTUP_HASH
    startup=json.loads(startup_raw)
    assert startup['schema_version']==1 and startup['line']=='main'
    assert startup['role']=='main browser ripple iframe startup source'
    assert startup['source_scope_only'] is True and startup['artifact_or_audit_admission_granted'] is False
    assert startup['previous']==dict(path=MAIN_REQUIRED,sha256=MAIN_REQUIRED_HASH,bytes=len(raw))
    startup_paths=['scripts/browser-required-probe.js','scripts/ripple-delegation-lifetime-fixture.mjs',
                   'tests/ripple_delegation_fixture_subject.mjs']
    assert [change['path'] for change in startup['updates']]==startup_paths
    startup_parent,startup_commit=startup['parent'],startup['commit']
    assert git('rev-list','--parents','-n','1',startup_commit).decode().split()==[startup_commit,startup_parent]
    git('merge-base','--is-ancestor',hover_commit,startup_parent)
    git('merge-base','--is-ancestor',startup_commit,'HEAD')
    assert git('diff','--name-only','--no-renames',startup_parent,startup_commit).decode().splitlines()==startup_paths
    for change in startup['updates']:
        path,before,after=(change[key] for key in ('path','before','after'))
        assert before['path']==after['path']==path
        prior=show(before,startup_parent)
        show(after,startup_commit)
        if path in current:
            assert current[path]==before and prior==show(before,commit)
            current[path]=after
    stability_raw=(root/VERIFICATION_STABILITY).read_bytes()
    assert digest(stability_raw)==VERIFICATION_STABILITY_HASH
    stability=json.loads(stability_raw)
    deadline=stability['steps'][-1]
    deadline_parent,deadline_commit=deadline['parent'],deadline['commit']
    assert deadline_commit==stability['source_tip']
    update,=deadline['updates']
    assert update['path']==ZONE_PATH and update['before']==revised
    assert update['after']['path']==ZONE_PATH
    assert git('rev-list','--parents','-n','1',deadline_commit).decode().split()==[deadline_commit,deadline_parent]
    git('merge-base','--is-ancestor',startup_commit,deadline_parent)
    git('merge-base','--is-ancestor',deadline_commit,'HEAD')
    assert git('diff','--name-only','--no-renames',deadline_parent,deadline_commit).decode().splitlines()==[ZONE_PATH]
    assert show(update['before'],deadline_parent)==session_bytes
    pointer='152933131bee03f84830a420c47b05bc455378f1'
    pointer_parent='42a2f2b0afd8e3f525d3f0d04b09b96a3cd0bb04'
    pointer_paths=[
        'scripts/browser-pointer-input.mjs',
        'scripts/browser-required-cells.mjs',
        'scripts/browser-required-probe.js',
        'scripts/browser-webkit-session.py',
        'scripts/ripple-delegation-lifetime-fixture.mjs',
        'tests/browser_pointer_input_probe.mjs',
        'tests/ripple_delegation_fixture_subject.mjs',
    ]
    assert git('rev-list','--parents','-n','1',pointer).decode().split()==[pointer,pointer_parent]
    git('merge-base','--is-ancestor',deadline_commit,pointer_parent)
    git('merge-base','--is-ancestor',pointer,'HEAD')
    assert git('diff','--name-only','--no-renames',pointer_parent,pointer).decode().splitlines()==pointer_paths
    assert show(update['after'],deadline_commit)==show(update['after'],pointer_parent)
    for change in startup['updates']:
        show(change['after'],pointer_parent)
    for path in pointer_paths:
        assert (root/path).read_bytes()==git_data(root,pointer,path)
    for ref in current.values():
        if ref['path'] not in (ZONE_PATH,SURFACE_PATH) and ref['path'] not in pointer_paths:
            assert (root/ref['path']).read_bytes()==show(ref,startup_commit)
    for collaborator in packet['collaborators']:
        ref=collaborator['reference']
        if 'prior' in collaborator:
            prior=collaborator['prior']
            assert prior['reference']['path']==ref['path']
            git('merge-base','--is-ancestor',prior['commit'],collaborator['commit'])
            show(prior['reference'],prior['commit'])
        git('merge-base','--is-ancestor',collaborator['commit'],packet['source_commit'])
        assert (root/ref['path']).read_bytes()==show(ref,collaborator['commit'])
    return initial

SURFACE_PATH='scripts/browser-surface-families.mjs'
FORM_PATH='scripts/browser-form-families.mjs'
SURFACE_PACKET='compatibility/rc/parent-browser-surface-finite-successor-v1.json'
FORM_PACKET='compatibility/rc/parent-zone-form-successor-v1.json'

def _git_helper_data(root,commit,path):
    assert re.fullmatch(r'[0-9a-f]{40}',commit) and path in (SURFACE_PATH,FORM_PATH)
    env={k:v for k,v in os.environ.items() if not k.startswith('GIT_')}
    env.update(GIT_NO_LAZY_FETCH='1',GIT_NO_REPLACE_OBJECTS='1',GIT_TERMINAL_PROMPT='0')
    return subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',commit+':'+path],cwd=root,env=env)

def _verify_main_surface(root,historical_after,current_initial):
    raw=(root/SURFACE_PACKET).read_bytes()
    assert digest(raw)=='e4f5c029f3c2b88359920ac3aad5d344e86e163fcc323b407d413e7e35d08e4e'
    packet=json.loads(raw)
    assert packet['schema_version']==1 and packet['role']=='finite-browser-surface-source-successor'
    assert packet['old_programs_executed'] is False and packet['historical_packets_rewritten'] is False
    assert packet['source_scope_only'] is True and packet['actual_native_packed_browser_floor_or_full_audit_qualified'] is False and packet['g11_claim']=='not-passed'
    branch=packet['branches']['main'];rows=branch['transitions']
    assert [r['path'] for r in rows]==[SURFACE_PATH,'scripts/legacy-core-high-contrast-contract.mjs']
    row=rows[0]
    assert all(row[k]['path']==SURFACE_PATH for k in ('before','intermediate','after'))
    assert row['before']=={'path':SURFACE_PATH,**historical_after}
    before=_git_helper_data(root,branch['source_parent'],SURFACE_PATH)
    middle=_git_helper_data(root,branch['intermediate_commit'],SURFACE_PATH)
    match(before,row['before']);match(middle,row['intermediate'])
    assert replay(before,row['before_to_intermediate'])==middle
    after=replay(middle,row['intermediate_to_after']);match(after,row['after'])
    assert current_initial[SURFACE_PATH]==row['after']
    assert _git_helper_data(root,'8e9e7316806fe9266373865b0784e9917659e5e8',SURFACE_PATH)==after

def _verify_main_form(root,historical_after,current_initial):
    raw=(root/FORM_PACKET).read_bytes()
    assert digest(raw)=='a900cfaad6fd64bbb77b2fa5ab2326d99191de8af9dd4e410d4ba22f28c9e63f'
    packet=json.loads(raw)
    assert packet['schema_version']==1 and packet['role']=='finite-browser-form-zone-runtime-successor'
    assert packet['historical_packets_rewritten'] is False and packet['old_programs_executed'] is False
    assert packet['native_or_full_audit_qualified'] is False and packet['g11_claim']=='not-passed'
    row=packet['lines']['main'];assert row['path']==FORM_PATH and row['before']['path']==FORM_PATH and row['after']['path']==FORM_PATH
    assert row['before']=={'path':FORM_PATH,**historical_after}
    reference=row['reference_packet'];prior_raw=(root/reference['path']).read_bytes();assert digest(prior_raw)==reference['sha256']
    prior=json.loads(prior_raw);assert prior['line']=='main' and prior['transitions'][reference['transition_index']]['after']==row['before']
    before=_git_helper_data(root,row['before_commit'],FORM_PATH);match(before,row['before'])
    reconstructed=replay(before,row['edits']);match(reconstructed,row['after'])
    parent='fdcdadee28c4552e3500b5099de9f42e456adb5c';commit='8e9e7316806fe9266373865b0784e9917659e5e8'
    env={k:v for k,v in os.environ.items() if not k.startswith('GIT_')}
    env.update(GIT_NO_LAZY_FETCH='1',GIT_NO_REPLACE_OBJECTS='1',GIT_TERMINAL_PROMPT='0')
    parents=subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',commit],cwd=root,env=env).decode().strip()
    assert parents==commit+' '+parent
    subprocess.check_output(['git','--no-replace-objects','merge-base','--is-ancestor',commit,'HEAD'],cwd=root,env=env)
    previous=_git_helper_data(root,parent,FORM_PATH);terminal=_git_helper_data(root,commit,FORM_PATH)
    match(previous,row['after']);assert reconstructed==previous
    needle=b"  '--no-sandbox',\n"
    assert previous.count(needle)==1 and previous.replace(needle,b'')==terminal
    terminal_ref={'path':FORM_PATH,'sha256':'afee71948187d5aebcd2a42fa3f1bb16e0e2241edbce8aaa3421c3110c874a04','bytes':21567}
    match(terminal,terminal_ref)
    assert current_initial[FORM_PATH]==terminal_ref

def verify_helpers(root,line,transitions):
    assert len(transitions)==4 and ZONE_PATH in transitions
    raw=(root/ZONE_PACKET).read_bytes();assert digest(raw)==ZONE_HASH
    packet=json.loads(raw);row=packet['browser'][line]
    old=git_data(root,row['old_commit'],ZONE_PATH);new=git_data(root,row['new_commit'],ZONE_PATH)
    if line=='main':
        checked=_verify_zone_history(raw,line,transitions[ZONE_PATH]['after'],old,new)
        current_initial=_verify_main_terminal(root,checked)
    else:
        verify_zone_data(raw,line,transitions[ZONE_PATH]['after'],old,new,(root/ZONE_PATH).read_bytes())
    if line=='main':
        assert SURFACE_PATH in transitions and FORM_PATH in transitions
        _verify_main_surface(root,transitions[SURFACE_PATH]['after'],current_initial)
        _verify_main_form(root,transitions[FORM_PATH]['after'],current_initial)
        for path,transition in transitions.items():
            if path in (ZONE_PATH,SURFACE_PATH,FORM_PATH):continue
            if path in current_initial:assert current_initial[path]=={'path':path,**transition['after']}
            else:match((root/path).read_bytes(),transition['after'])
    else:
        verify_other_helpers(root,transitions)

def verify_other_helpers(root,transitions):
    assert len(transitions)==4 and ZONE_PATH in transitions
    for path,transition in transitions.items():
        if path!=ZONE_PATH:match((root/path).read_bytes(),transition['after'])

def assert_strict_frame(live,before,after):
    assert live in (before,after),'unregistered strict canonical frame'

def validate_full_report(report,baseline,line,ledger):
    assert isinstance(baseline,dict) and set(baseline)=={'bound','report'}
    rows=baseline['bound'];semantics=baseline['report'];assert isinstance(rows,list) and rows
    assert all(isinstance(r,dict) and set(r)=={'path','sha256','bytes'} for r in rows)
    paths=[r['path'] for r in rows];assert len(set(paths))==len(paths)
    assert all(isinstance(r['path'],str) and re.fullmatch(r'[0-9a-f]{64}',r['sha256']) and type(r['bytes']) is int and r['bytes']>=0 for r in rows)
    assert report['result']=='pass' and report['line']==line
    assert report['source_execution_mode']=='complete-regression' and report['full_source_fault_lifetimes_executed'] is True
    assert type(report['bound_current_paths']) is int and report['bound_current_paths']==len(rows)
    for kind in ('cold','late'):
        assert type(report[kind+'_source_faults_rejected']) is int and report[kind+'_source_faults_rejected']==len(rows)
        assert report[kind+'_source_fault_paths_rejected']==paths
    assert all(report.get(k)==v for k,v in semantics.items())
    assert report['current_physical_ledger_sha256']==digest(ledger) and report['current_physical_ledger_bytes']==len(ledger)
    assert report['canonical_frame_admission_granted'] is False and report['old_programs_executed'] is False
    assert report['actual_angular_DOM_browser_or_packed_execution'] is False
    assert report['actual_native_packed_browser_floor_or_full_audit_qualified'] is False and report['g11_claim']=='not-passed'
    assert report['title_contract_negative_controls']==47 and len(report['whole_current_dialog_probe_collaborator_runs'])==8
    return rows

def verify_physical(root,rows):
    root=Path(root)
    for ref in rows:
        path=ref['path'];assert not path.startswith('/') and all(p not in ('','.','..') for p in path.split('/')) and '\\' not in path
        match((root/path).read_bytes(),ref)
