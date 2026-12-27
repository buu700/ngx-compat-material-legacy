# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Bound full source closure and immutable finite 06 inputs."""
import hashlib,json,subprocess,shutil,os
from pathlib import Path
from sass_ordinary_density_gate import OrdinaryDensityGateContext
from current_sass_spinner_snack_admission import CurrentSpinnerSnackContract
_ROOT=Path(__file__).resolve().parents[1]
_TOOL_PATH=os.environ.get('PATH','');_NODE=shutil.which('node',path=_TOOL_PATH);_GIT=shutil.which('git',path=_TOOL_PATH)
_SELF=Path(__file__).read_bytes()
_HASHES={'21.x':'1a3ad05466e55fe0b5779a9d38956871b2759a1e1d1c34e4f42e8dfb30234b42','main':'f746c5da35afa3a4cfe124026bd908768402c9b668fe4ec3def38fee922250d6'}
def _continue_select_density_sources(result, density_paths, env):
    def git(*args):
        return subprocess.check_output(
            [_GIT, '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0', *args],
            cwd=_ROOT, env=env,
        )
    transitions = (
        ('083074b97170d59ad268baaae16e9919f0c46444', '00ed37eb19006d00fdfa6efc51beceba635c0533', (
            ('dff33623b5f7eb91c3863b6af7a1cefb78a3f0549f11f70342ee6b80f4a093e0', 25040),
            ('c008d929a06618c4d1f4f092ffdb7a0a6c324e82f36e1a6f3d92797362382af7', 22415),
        )),
        ('29cb5aa0bd805162d02aa6096e79ddbee6c96cd9', '8048f3ffa71d7d627f09508fdd7e1cfb7562be1d', (
            ('1a14b1b67132c59b88b328bff5aa52c5244af42fce4ac2f6f5920122bab6ff3c', 26375),
            ('6df0f2a95c029f5dcd2edb871be52f292a6d05b9e9572450381b9199d440411f', 23752),
        )),
    )
    for parent, commit, identities in transitions:
        if git('rev-list', '--parents', '-n', '1', commit).decode().strip() != f'{commit} {parent}':
            raise ValueError('ordered density source parent')
        git('merge-base', '--is-ancestor', commit, 'HEAD')
        for path, (digest, size) in zip(density_paths, identities, strict=True):
            before = git('show', f'{parent}:{path}')
            after = git('show', f'{commit}:{path}')
            if (result[path] != dict(path=path, sha256=hashlib.sha256(before).hexdigest(), bytes=len(before))
                    or (hashlib.sha256(after).hexdigest(), len(after)) != (digest, size)):
                raise ValueError('ordered density source transition ' + path)
            result[path] = dict(path=path, sha256=digest, bytes=size)

def _successors(line,rows):
    if line!='main':return {}
    path=_ROOT
    for part in ('fixtures','sass','ordered-aggregate-source-successor.json'):
        path=path/part
        if path.is_symlink():raise ValueError('linked successor packet')
    raw=path.read_bytes()
    if hashlib.sha256(raw).hexdigest()!='a0be2676905a677fab5e470880226449ea425de226c7312fb64f0f9fe6827fbd' or len(raw)!=2268:raise ValueError('successor packet changed')
    packet=json.loads(raw);names=['scripts/sass-ordered-aggregate-contract.mjs','scripts/sass_ordered_aggregate_admission.py','scripts/sass-ordinary-density-gate.mjs','scripts/sass_ordinary_density_gate.py']
    if packet['schema_version']!=1 or packet['role']!='main-ordered-aggregate-exact-source-successor' or packet['source_parent']!='42d02491648097656ccb3c590dbaaea066c3e603' or packet['base_commit']!='8baa761eca624c9d71293c3d31750a2b3fdeebf0' or packet['scope_only'] is not True or [r['path'] for r in packet['updates']]!=names:raise ValueError('successor scope')
    env={'PATH':_TOOL_PATH,'LANG':'C','LC_ALL':'C','GIT_CONFIG_GLOBAL':'/dev/null','GIT_CONFIG_SYSTEM':'/dev/null','GIT_TERMINAL_PROMPT':'0','GIT_NO_LAZY_FETCH':'1'};result={}
    if not _GIT or subprocess.check_output([_GIT,'--version'],env=env,text=True).strip()!='git version 2.55.0':raise ValueError('pinned Git 2.55.0 required')
    for row in packet['updates']:
        old=subprocess.check_output([_GIT,'--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',packet['source_parent']+':'+row['path']],cwd=_ROOT,env=env)
        entry=next(x for x in rows if x['path']==row['path'])
        if entry!=row['before'] or hashlib.sha256(old).hexdigest()!=row['before']['sha256'] or len(old)!=row['before']['bytes'] or row['after']['path']!=row['path']:raise ValueError('successor preimage')
        if row['after_git']:
            if row['after_git']!=packet['base_commit']:raise ValueError('successor commit')
            data=subprocess.check_output([_GIT,'--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',row['after_git']+':'+row['path']],cwd=_ROOT,env=env)
            if hashlib.sha256(data).hexdigest()!=row['after']['sha256'] or len(data)!=row['after']['bytes']:raise ValueError('successor afterimage')
        result[row['path']]=row['after']
    vpath=_ROOT/'fixtures/sass/ordered-aggregate-density-source-successor.json'
    if vpath.is_symlink():raise ValueError('linked density successor')
    vraw=vpath.read_bytes()
    if hashlib.sha256(vraw).hexdigest()!='c2dcadcd39eb9e97cfb42d39043aa43b68ba8ef440f6621e23cf9a7a94fe09f6' or len(vraw)!=22536:raise ValueError('density successor changed')
    v=json.loads(vraw)
    if v['schema_version']!=1 or v['role']!='main-ordered-aggregate-current-density-source-successor' or v['line']!='main' or v['source_scope_only'] is not True or v['previous_packet']!=dict(path='fixtures/sass/ordered-aggregate-source-successor.json',sha256=hashlib.sha256(raw).hexdigest(),bytes=len(raw)) or [x['path'] for x in v['updates']]!=names[2:]:raise ValueError('density successor scope')
    for row in v['updates']:
        if result[row['path']]!=row['before']:raise ValueError('density predecessor')
        before=subprocess.check_output([_GIT,'--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',packet['base_commit']+':'+row['path']],cwd=_ROOT,env=env)
        if hashlib.sha256(before).hexdigest()!=row['before']['sha256'] or len(before)!=row['before']['bytes']:raise ValueError('density predecessor changed')
        at=0;parts=[]
        for e in row['edits']:
            if set(e)!={'offset','before','after'} or type(e['offset']) is not int or e['offset']<at:raise ValueError('density edit')
            old=e['before'].encode()
            if before[e['offset']:e['offset']+len(old)]!=old:raise ValueError('density literal')
            parts.extend((before[at:e['offset']],e['after'].encode()));at=e['offset']+len(old)
        after=b''.join([*parts,before[at:]])
        if hashlib.sha256(after).hexdigest()!=row['after']['sha256'] or len(after)!=row['after']['bytes']:raise ValueError('density afterimage')
        result[row['path']]=row['after']
    wpath=_ROOT/'fixtures/sass/ordered-aggregate-density-resource-successor-v2.json'
    if wpath.is_symlink():raise ValueError('linked resource successor')
    wraw=wpath.read_bytes()
    if hashlib.sha256(wraw).hexdigest()!='9e50df5f927dcdd529f3868a4a98a331d66afb380f4ab4e9d59d777954ff0bd0' or len(wraw)!=10530:raise ValueError('resource successor packet')
    w=json.loads(wraw)
    if w['schema_version']!=1 or w['role']!='main-ordered-density-resource-source-continuation' or w['line']!='main' or w['source_parent']!='c2c58388e0777e580fd76234b57c271de0cb4115' or w['source_scope_only'] is not True or w['artifact_or_audit_admission_granted'] is not False or w['previous_packet']!=dict(path='fixtures/sass/ordered-aggregate-density-source-successor.json',sha256=hashlib.sha256(vraw).hexdigest(),bytes=len(vraw)) or [r['path'] for r in w['updates']]!=names[2:]:raise ValueError('resource successor scope')
    subprocess.check_call([_GIT,'--no-replace-objects','merge-base','--is-ancestor',w['source_parent'],'HEAD'],cwd=_ROOT,env=env)
    for row in w['updates']:
        if result[row['path']]!=row['before']:raise ValueError('resource predecessor')
        before=subprocess.check_output([_GIT,'--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',w['source_parent']+':'+row['path']],cwd=_ROOT,env=env)
        if (hashlib.sha256(before).hexdigest(),len(before))!=(row['before']['sha256'],row['before']['bytes']):raise ValueError('resource predecessor image')
        at=0;parts=[]
        for e in row['edits']:
            if set(e)!={'offset','before','after'} or type(e['offset']) is not int or not at<=e['offset']<=len(before):raise ValueError('resource successor edit')
            old=e['before'].encode()
            if before[e['offset']:e['offset']+len(old)]!=old:raise ValueError('resource successor literal')
            parts.extend((before[at:e['offset']],e['after'].encode()));at=e['offset']+len(old)
        after=b''.join([*parts,before[at:]])
        if row['after']['path']!=row['path'] or (hashlib.sha256(after).hexdigest(),len(after))!=(row['after']['sha256'],row['after']['bytes']):raise ValueError('resource successor afterimage')
        result[row['path']]=row['after']
    xpath=_ROOT/'fixtures/sass/ordered-aggregate-density-696-source-successor.json'
    if xpath.is_symlink():raise ValueError('linked 696 successor')
    xraw=xpath.read_bytes()
    if hashlib.sha256(xraw).hexdigest()!='152c62810453a0224d7655e82be5c9c52346b52b47b651e769a413ec2a6e738f' or len(xraw)!=1442:raise ValueError('696 successor packet')
    x=json.loads(xraw)
    if x['schema_version']!=1 or x['role']!='main-ordered-density-696-source-continuation' or x['line']!='main' or x['source_parent']!='ae9e395e2fa36afcabfd9461ddf42bcff4d79071' or x['source_commit']!='696e434b94a9711b5262b28e6ec6ccea7d4a036b' or x['source_scope_only'] is not True or x['artifact_or_audit_admission_granted'] is not False or x['previous_packet']!=dict(path='fixtures/sass/ordered-aggregate-density-resource-successor-v2.json',sha256=hashlib.sha256(wraw).hexdigest(),bytes=len(wraw)) or [v['path'] for v in x['updates']]!=names[2:]:raise ValueError('696 successor scope')
    subprocess.check_call([_GIT,'--no-replace-objects','merge-base','--is-ancestor',x['source_commit'],'HEAD'],cwd=_ROOT,env=env)
    for row in x['updates']:
        if result[row['path']]!=row['before'] or row['after']['path']!=row['path']:raise ValueError('696 predecessor')
        for rev,image in ((x['source_parent'],row['before']),(x['source_commit'],row['after'])):
            data=subprocess.check_output([_GIT,'--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',rev+':'+row['path']],cwd=_ROOT,env=env)
            if (hashlib.sha256(data).hexdigest(),len(data))!=(image['sha256'],image['bytes']):raise ValueError('696 image')
        result[row['path']]=row['after']
    ypath=_ROOT/'fixtures/sass/ordered-aggregate-consumer-1bf-source-successor.json'
    if ypath.is_symlink():raise ValueError('linked consumer successor')
    yraw=ypath.read_bytes()
    if hashlib.sha256(yraw).hexdigest()!='3873207eed3ac551f54904d1eaf6284d8ac57f462a6afb37564a244135be20fd' or len(yraw)!=1478:raise ValueError('consumer successor packet')
    y=json.loads(yraw)
    if y['schema_version']!=1 or y['role']!='main-ordered-aggregate-consumer-source-continuation' or y['line']!='main' or y['source_parent']!='3ac10c5438c5636504f7dd909bf7c50387c649d7' or y['source_commit']!='1bf13daaa006c43d73897011b1966fab1432f010' or y['source_scope_only'] is not True or y['artifact_or_audit_admission_granted'] is not False or y['previous_packet']!=dict(path='fixtures/sass/ordered-aggregate-density-696-source-successor.json',sha256=hashlib.sha256(xraw).hexdigest(),bytes=len(xraw)) or [v['path'] for v in y['updates']]!=names[:2]:raise ValueError('consumer successor scope')
    parent=subprocess.check_output([_GIT,'--no-replace-objects','rev-list','--parents','-n','1',y['source_commit']],cwd=_ROOT,env=env,text=True).strip()
    if parent!=y['source_commit']+' '+y['source_parent']:raise ValueError('consumer commit parent')
    subprocess.check_call([_GIT,'--no-replace-objects','merge-base','--is-ancestor',y['source_commit'],'HEAD'],cwd=_ROOT,env=env)
    for row in y['updates']:
        if result[row['path']]!=row['before'] or row['after']['path']!=row['path']:raise ValueError('consumer predecessor')
        for rev,image in ((y['source_parent'],row['before']),(y['source_commit'],row['after'])):
            data=subprocess.check_output([_GIT,'--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',rev+':'+row['path']],cwd=_ROOT,env=env)
            if (hashlib.sha256(data).hexdigest(),len(data))!=(image['sha256'],image['bytes']):raise ValueError('consumer image')
        result[row['path']]=row['after']
    runtime_path=_ROOT/'fixtures/sass/main-ordered-aggregate-runtime-source-continuation-v1.json'
    if runtime_path.is_symlink():raise ValueError('linked ordered runtime continuation')
    runtime_raw=runtime_path.read_bytes()
    if len(runtime_raw)!=6167 or hashlib.sha256(runtime_raw).hexdigest()!='0c7cb5449b5454cf827d42d4105adf885ae24d2a26683ea257f9fa92309608a9':
        raise ValueError('ordered runtime continuation identity')
    runtime=json.loads(runtime_raw)
    if (runtime['schema_version']!=1 or runtime['line']!='main' or runtime['source_only'] is not True
        or runtime['artifact_or_audit_admission_granted'] is not False
        or runtime['role']!='current-main-ordered-aggregate-runtime-source-continuation'
        or runtime['prior']['sha256']!=hashlib.sha256(yraw).hexdigest()):
        raise ValueError('ordered runtime continuation scope')
    def git(*args):
        return subprocess.check_output([_GIT,'--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',
            *args],cwd=_ROOT,env=env)
    def apply_runtime_step(path,step,before,after):
        previous=result.get(path) or next(row for row in rows if row['path']==path)
        if before['path']!=path or after['path']!=path or previous!=before:
            raise ValueError('ordered runtime continuation predecessor')
        for revision,ref in ((step['parent'],before),(step['commit'],after)):
            raw=git('show',revision+':'+path)
            if (hashlib.sha256(raw).hexdigest(),len(raw))!=(ref['sha256'],ref['bytes']):
                raise ValueError('ordered runtime continuation bytes')
        result[path]=after
    runtime['steps'].append({
      "parent": "665d4f2b3f907b9a94508c5bdce253afa9a22751",
      "commit": "32ffb867e5fe2bbac867d6e97b33e3f132122914",
      "updates": [
        {
          "path": "scripts/sass-ordered-aggregate-contract.mjs",
          "before": {
            "path": "scripts/sass-ordered-aggregate-contract.mjs",
            "sha256": "c156444de4c6c8ccc21df588d00d2127a483c592071bc0e5411c0b19b6f8148a",
            "bytes": 5989
          },
          "after": {
            "path": "scripts/sass-ordered-aggregate-contract.mjs",
            "sha256": "a172dd4f375a0e1e977f4bda590b1860c6ce64037470b4697c90eaba087f4e5f",
            "bytes": 5989
          }
        },
        {
          "path": "scripts/sass_ordered_aggregate_admission.py",
          "before": {
            "path": "scripts/sass_ordered_aggregate_admission.py",
            "sha256": "c3e39f39a63e4a51aaef7a0d0e7feb45a5dabc501b6716c9e3a0f09e35532ecf",
            "bytes": 18721
          },
          "after": {
            "path": "scripts/sass_ordered_aggregate_admission.py",
            "sha256": "44e73c60801307fa3db98149191e58b97fdd2b3985f4bcd8ca8b314e57228cd5",
            "bytes": 18721
          }
        }
      ]
    })
    for step in runtime['steps']:
        if (git('rev-list','--parents','-n','1',step['commit']).decode().split()!=[step['commit'],step['parent']]
            or [row['path'] for row in step['updates']]!=names[:2]):
            raise ValueError('ordered runtime continuation membership')
        for row in step['updates']:
            apply_runtime_step(row['path'],step,row['before'],row['after'])
    for path in names[:2]:
        history=git('log','--format=%H','--reverse',y['source_commit']+'..HEAD','--',path).decode().split()
        if history!=[step['commit'] for step in runtime['steps']]:
            raise ValueError('ordered runtime continuation history')
    _continue_select_density_sources(result, names[2:], env)
    if [row['path'] for row in runtime['dependency_programs']]!=['scripts/sass-expected-snapshot-engine.mjs',*names[2:]]:
        raise ValueError('ordered runtime dependency membership')
    prior=dict(path=runtime_path.relative_to(_ROOT).as_posix(),sha256=hashlib.sha256(runtime_raw).hexdigest(),bytes=len(runtime_raw))
    density_continuations=(
        ('fixtures/sass/main-ordered-aggregate-density-reader-continuation-v1.json', '70b4e7e012972ca739ade61fa8ae2cc1ba32e430e3e55078765e941c355315c3', 1423),
        ('fixtures/sass/main-ordered-aggregate-density-reader-continuation-v2.json', '6203b0c5537a1d737ac49de04fa7cd0da30d6e889fbc63c063204e72e4415133', 1423),
        ('fixtures/sass/main-ordered-aggregate-density-reader-continuation-v3.json', '9fc90da80e46ae63bef3b7aa284c97db5a2e9558d67409370f610a6772bdf5bd', 1423),
        ('fixtures/sass/main-ordered-aggregate-density-reader-continuation-v4.json', '1a2f55f165a3308a249e8773c0e4d6fb4ebc18ba7f638c973db574fc3705de83', 1423),
        ('fixtures/sass/main-ordered-aggregate-density-reader-continuation-v5.json', '68df2c1036e608447a24542aa8651063569554298bb2c0ed18fd0fa684139e1a', 1423),
        ('fixtures/sass/main-ordered-aggregate-density-reader-continuation-v6.json', '91f71694c2c9856a1ee4067216c0fc3aaedba8b0c3de75cee39697e98d35035d', 1423),
        ('fixtures/sass/main-ordered-aggregate-density-reader-continuation-v7.json', '33bbab0480e48ecc4d195395e5d543386046f9b51e35709389bf5308d56376aa', 1423),
    )
    for path,sha256,size in density_continuations:
        location=_ROOT/path
        if location.is_symlink():raise ValueError('linked ordered density reader continuation')
        raw=location.read_bytes()
        if len(raw)!=size or hashlib.sha256(raw).hexdigest()!=sha256:
            raise ValueError('ordered density reader continuation identity')
        density=json.loads(raw)
        if (density['schema_version']!=1 or density['line']!='main' or density['role']!='main-ordered-aggregate-density-reader-continuation'
            or density['source_only'] is not True or density['artifact_or_audit_admission_granted'] is not False
            or density['prior']!=prior or [row['path'] for row in density['updates']]!=names[2:]):
            raise ValueError('ordered density reader continuation scope')
        for program,row in zip(runtime['dependency_programs'][1:],density['updates'],strict=True):
            program['steps'].append(dict(parent=density['parent'],commit=density['commit'],before=row['before'],after=row['after']))
        prior=dict(path=path,sha256=sha256,bytes=size)
    for program in runtime['dependency_programs']:
        path,steps=program['path'],program['steps']
        history=git('log','--format=%H','--reverse',program['base']+'..HEAD','--',path).decode().split()
        if history!=[step['commit'] for step in steps]:
            raise ValueError('ordered runtime dependency history')
        for step in steps:
            if git('rev-list','--parents','-n','1',step['commit']).decode().split()!=[step['commit'],step['parent']]:
                raise ValueError('ordered runtime dependency parent')
            apply_runtime_step(path,step,step['before'],step['after'])
    if (_ROOT/'scripts').is_symlink() or (_ROOT/'scripts/sass-aggregate-source-successor-v2.mjs').is_symlink():raise ValueError('linked successor helper')
    if hashlib.sha256((_ROOT/'scripts/sass-aggregate-source-successor-v2.mjs').read_bytes()).hexdigest()!='6fc8011a7f644ee93a597f9e71c0387784e3148d20c779aabf6630986fb693e0':raise ValueError('successor helper changed')
    return result
def _check(line):
    if Path(__file__).read_bytes()!=_SELF: raise ValueError('guard changed')
    raw=(_ROOT/'fixtures/sass/ordered-button-proof-inputs.json').read_bytes()
    if hashlib.sha256(raw).hexdigest()!=_HASHES[line]:raise ValueError('manifest changed')
    m=json.loads(raw);rows=m['files']
    if m['schema_version']!=1 or type(rows) is not list or len({e['path'] for e in rows})!=len(rows):raise ValueError('invalid manifest')
    updates=_successors(line,rows)
    for original in rows:
        e=updates.get(original['path'],original)
        p=_ROOT
        for part in e['path'].split('/'):
            if part in ('','.','..'):raise ValueError('invalid path')
            p=p/part
            if p.is_symlink():raise ValueError('linked input')
        b=p.read_bytes()
        if len(b)!=e['bytes'] or hashlib.sha256(b).hexdigest()!=e['sha256']:raise ValueError('changed input')
_EXPECTED_ENGINE='f401d526a6a3d2f9355e85ba390ebbe093ce2289cf3c7e182aa123d9fc51053d'
def _expected_plain(value):
    if value is None or type(value) in (str,bool):return value
    if type(value) is int and abs(value)<=9007199254740991:return value
    if type(value) is list:return [_expected_plain(v) for v in value]
    if type(value) is dict and all(type(k) is str for k in value):return {k:_expected_plain(v) for k,v in value.items()}
    raise ValueError('plain expected input required')
def _isolated_expected_computation(root,line,operation,value):
    if not __debug__:raise ValueError('assertions required')
    payload=_expected_plain(value)
    if line=='main' and operation=='ordered-aggregate-06':
        path=Path(root)/'scripts/sass-aggregate-source-successor-v2.mjs';raw=path.read_bytes();digest='6fc8011a7f644ee93a597f9e71c0387784e3148d20c779aabf6630986fb693e0'
        if hashlib.sha256(raw).hexdigest()!=digest:raise ValueError('successor helper changed')
        node=_NODE
        if not node:raise ValueError('pinned Node unavailable')
        suffix="\nconst __root=process.argv[1],__input=JSON.parse(readFileSync(0,'utf8'));process.stdout.write(JSON.stringify(aggregateExpectedSuccessor(__root,'main',__input.peers)));"
        result=subprocess.run([node,'--input-type=module','--eval',raw.decode()+suffix,str(root)],input=json.dumps(payload,separators=(',',':'),ensure_ascii=False),text=True,capture_output=True,cwd=root,env={'PATH':_TOOL_PATH,'LANG':'C.UTF-8','LC_ALL':'C.UTF-8','TZ':'UTC'},timeout=150)
        if result.returncode!=0 or hashlib.sha256(path.read_bytes()).hexdigest()!=digest:raise ValueError('successor expected failed: '+result.stderr[:1000])
        return _expected_plain(json.loads(result.stdout))
    path=Path(root)/'scripts/sass-expected-snapshot-engine.mjs';raw=path.read_bytes()
    if hashlib.sha256(raw).hexdigest()!=_EXPECTED_ENGINE:raise ValueError('trusted expected bootstrap changed')
    node=_NODE
    if not node:raise ValueError('pinned Node unavailable')
    result=subprocess.run([node,'--input-type=module','--eval',raw.decode(),str(root),line,operation],input=json.dumps(payload,separators=(',',':'),ensure_ascii=False),text=True,capture_output=True,cwd=root,env={'LANG':'C.UTF-8','LC_ALL':'C.UTF-8','TZ':'UTC'},timeout=150)
    if result.returncode!=0:raise ValueError('expected isolation failed: '+result.stderr[:1000])
    out=_expected_plain(json.loads(result.stdout))
    if out['line']!=line or out['operation']!=operation or out['schema_version']!=1 or type(out['css']) is not str or out['css_sha256']!=hashlib.sha256(out['css'].encode()).hexdigest() or out['css_bytes']!=len(out['css'].encode()) or payload!=_expected_plain(value):raise ValueError('expected output identity')
    if path.read_bytes()!=raw:raise ValueError('bootstrap changed during evaluation')
    return out

def ordered_button_source_guard(line,sources,peers,actual_css):
    if not __debug__:return False
    try:
        _check(line);d=OrdinaryDensityGateContext(_ROOT);s=CurrentSpinnerSnackContract(_ROOT);sets=list(s.source_sets.values())
        if s.line!=line or len(sets)!=1 or type(sources) is not list or sources!=sets[0]:return False
        d.assert_current();s.assert_current();result=_isolated_expected_computation(_ROOT,line,'ordered-aggregate-06',dict(peers=peers))['css']==actual_css;d.assert_current();s.assert_current();_check(line);return result
    except Exception:return False
