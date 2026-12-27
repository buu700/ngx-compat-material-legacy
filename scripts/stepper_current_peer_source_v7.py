# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Finite Stepper source identity; no CSS or artifact admission."""
from pathlib import Path
from types import MappingProxyType
import hashlib
import json
import os
import re
import stat
import subprocess
import weakref

# All authority checks below use assertions; optimized Python must fail before loading data.
if not __debug__:
    raise RuntimeError('optimized Python cannot run Stepper source authority')

SELF = 'scripts/stepper_current_peer_source_v7.py'
V6_HELPER={'path':'scripts/stepper_current_peer_source_v6.py','sha256':'3947f31b4fc9c2f129ca3492bb9c8f79ac63316ea475631f9648669014057ed1','bytes':20149}
FOCUS_PACKET={'path':'compatibility/rc/current-main-strong-focus-source-v1.json','sha256':'e4f6c47d595edc21f102a756e3a827d077c0f717f1968b8672c691d4fb336ccb','bytes':1030}
V4_HELPER={'path':'scripts/stepper_current_peer_source_v4.py','sha256':'e94a50ceae847413bb80538bd19dd5afcd3f2fa212cd8c1c4e296236f625b1fa','bytes':15375}
PRIOR_HELPER = {'path':'scripts/stepper_sixth_source.py','sha256':'3b6408d97f09d887686952600844c306ad434d1f626cc6a4b74701b536ce79d7'}
NEXT_PACKET = 'compatibility/rc/current-sass-stepper-current-peer-source-inputs-v4.json'
NEXT_SHA = 'aa44e7c00521373e6c05f63717e38688af0ebbff4eee95bd06e5dfac127d482c'
PACKET = 'compatibility/rc/current-sass-stepper-sixth-source-inputs-v1.json'
PACKET_SHA = '1d566395c25e3569cee1031526ec05508e40cb866d7d5fda008cb6a325a9caec'
BRIDGE = 'projects/ngx-material-legacy/styles/bridges/_companion-overrides.scss'
SHORT = 'styles/bridges/_companion-overrides.scss'
# Finite source successors after the form-field change. Each file has exactly one
# recorded commit between THEME_BASE and the current checkout.
THEME_BASE = '656409dc465f24ab15d09149ddf6480b78b25254'
THEME_SET_BEFORE = '9e9644112b2451b42b1f91d84fc00c963714e433d5b0c03fe3c1a9f2c6c2b56f'
THEME_SET_AFTER = 'c66222e32b44083341f3dc77aa2678abce3e55ce799b8b3d9970c2c18c20314b'
THEME_SUCCESSORS = (
    {'path':'projects/ngx-material-legacy/styles/button/_fab-theme.scss',
     'parent':'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0','commit':'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
     'before':{'path':'projects/ngx-material-legacy/styles/button/_fab-theme.scss','sha256':'90e592f3533807ea23509a82a4976d9fa15a1a2fb9d855a3e1cb66eabb2737b1','bytes':3606,'git_blob':'6ed79edec24778ed6a8729d19b1272e40208a9bf'},
     'after':{'path':'projects/ngx-material-legacy/styles/button/_fab-theme.scss','sha256':'6008d2273854fa4417c0e898a716e784e07019b5008e6307e9e3ba8a539ad195','bytes':6891,'git_blob':'684b902106e2ca011629a01311cc2d02b6d2e2f6'}},
    {'path':'projects/ngx-material-legacy/styles/chips/_chips-theme.scss',
     'parent':'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0','commit':'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
     'before':{'path':'projects/ngx-material-legacy/styles/chips/_chips-theme.scss','sha256':'04835046a2991c17be7e81962257dab57bd25882b3804e8e815d427bb583af08','bytes':3212,'git_blob':'bc585df3b911458108f674b1d3623a8710d8417b'},
     'after':{'path':'projects/ngx-material-legacy/styles/chips/_chips-theme.scss','sha256':'675d18f4bdad1297c8cf1f38417f7c0e859547c7d15c95214404e9955d91be02','bytes':6123,'git_blob':'52f67a78472e2142c85155ebe8481635cf8e4f3d'}},
    {'path':'projects/ngx-material-legacy/styles/dialog/_dialog-theme.scss',
     'parent':'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0','commit':'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
     'before':{'path':'projects/ngx-material-legacy/styles/dialog/_dialog-theme.scss','sha256':'bbd63bc2b103786eb4209e083a01f6fc60120a63e21f6bcf1fb88c6effd34af8','bytes':1327,'git_blob':'1d9c7b0b42940cdf065452f6200f5cb637c9dd60'},
     'after':{'path':'projects/ngx-material-legacy/styles/dialog/_dialog-theme.scss','sha256':'875de092198a9b286409337ccd875ac661cb91890a6752e644007343a2325f9b','bytes':2217,'git_blob':'bd3be872839e1a2d9d2b72782b26c9d34df92ff4'}},
    {'path':'projects/ngx-material-legacy/styles/list/_list-theme.scss',
     'parent':'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0','commit':'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
     'before':{'path':'projects/ngx-material-legacy/styles/list/_list-theme.scss','sha256':'d46fdf03a1ad4a374e5b47215dc0dee386078298b198255de4efbea8a627321e','bytes':5085,'git_blob':'b1dd4558dde22c39f74991508082407bfc542d54'},
     'after':{'path':'projects/ngx-material-legacy/styles/list/_list-theme.scss','sha256':'9498075d011db75d9453dc796ab4732052efe70c4dab1c854b70165a0603988e','bytes':7409,'git_blob':'23c81b9118c49f5f36b2dc6fd63a83a8301a4fc0'}},
    {'path':'projects/ngx-material-legacy/styles/menu/_menu-theme.scss',
     'parent':'c3db06ad0f51348fb1cd7caddfdcae3cf31dd07f','commit':'42a2f2b0afd8e3f525d3f0d04b09b96a3cd0bb04',
     'before':{'path':'projects/ngx-material-legacy/styles/menu/_menu-theme.scss','sha256':'c160628755a4ede3805c7c58d9f4c6d7680bf30890f4ee42df75e6e2e764aaec','bytes':1381,'git_blob':'bc0d4fe382f5f5daf2df96e280f9ef79a2721457'},
     'after':{'path':'projects/ngx-material-legacy/styles/menu/_menu-theme.scss','sha256':'d9d203a0cd50999b2219c9812dc5d9e6bfce37d39b35560e4c82f15120301240','bytes':1933,'git_blob':'93467b23d0ef093afb61f0c30f4c116a478865da'}},
    {'path':'projects/ngx-material-legacy/styles/slider/_slider-theme.scss',
     'parent':'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0','commit':'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
     'before':{'path':'projects/ngx-material-legacy/styles/slider/_slider-theme.scss','sha256':'e3147c5ad0689799c17ed1588c67be87fe4dfaff60dff6c7ab0a10169249f101','bytes':3649,'git_blob':'94158955023a48fca9997835d3d75464d3f4430b'},
     'after':{'path':'projects/ngx-material-legacy/styles/slider/_slider-theme.scss','sha256':'b170451fa818fdc8d8140507eb79e85ec07e2366526dd2d1fbe323e9f076ae23','bytes':5275,'git_blob':'fbb816328d954fa28e254733b835eea8534e80f8'}},
    {'path':'projects/ngx-material-legacy/styles/tabs/_tabs-theme.scss',
     'parent':'21fc54a5bad48d416edd8bfbbae4f1c92088ee77','commit':'3392d8995ef51554b22b4a341306faf1b4f85e76',
     'before':{'path':'projects/ngx-material-legacy/styles/tabs/_tabs-theme.scss','sha256':'95129e9ba413439589c4ef341fd81dfafc6e9ad4017ca0260e38f596c885ae70','bytes':3855,'git_blob':'54302ab222be4caef0a359edc33bfcf870c2db06'},
     'after':{'path':'projects/ngx-material-legacy/styles/tabs/_tabs-theme.scss','sha256':'fc834e77b3199b089ce56dc9880d14f454687dcef245ebc4db69890af50f4c5f','bytes':6151,'git_blob':'b2badfa06a352a4c50af0bacb4a43fc825e139c7'}},
    {'path':'projects/ngx-material-legacy/styles/tooltip/_tooltip-theme.scss',
     'parent':'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0','commit':'db6ffafa2d6b2da5a770154bf99309e041ede4f7',
     'before':{'path':'projects/ngx-material-legacy/styles/tooltip/_tooltip-theme.scss','sha256':'71de982631421fb0f488cee8a04f475f11e2c54fbc1c689af98fad79476a2733','bytes':1788,'git_blob':'dc868b48d7afaad33023c8011a84288c077bef71'},
     'after':{'path':'projects/ngx-material-legacy/styles/tooltip/_tooltip-theme.scss','sha256':'59c443572ed77fd5efa7e7a4da88ac59975f512ab20813b88bfc58ec38c9034c','bytes':2202,'git_blob':'a9f6b2ee832bd84553436893cb50ace7f3230c7e'}},
)
# The Menu template is a component resource. It is not a member of the loaded theme source set.
RESOURCE_SUCCESSORS = (
    {'path':'projects/ngx-material-legacy/legacy-menu/menu.html',
     'parent':'edbb6d0caa48c78f8c9b3cb0b438dd9e4d7543f4','commit':'a8f6c6b080bf79974a00b2320d059882349ff83c',
     'before':{'path':'projects/ngx-material-legacy/legacy-menu/menu.html','sha256':'c0de05010295b38649dec59fa3c54b9aa6dc4c88f20d18ea78053e0f7e102a47','bytes':710,'git_blob':'af381c279eafb55d2b1ac5fd436ee540bc4b13db'},
     'after':{'path':'projects/ngx-material-legacy/legacy-menu/menu.html','sha256':'e01a5ddacdeb3f2b5f3de1cd16d8e4853bf9ab568990cf598e5b2b8e3f7a2da2','bytes':762,'git_blob':'4cd81e797964d13291326b4cccf27773da4d6c20'}},
)
IMAGE = Path(__file__).read_bytes()
def digest(raw): return hashlib.sha256(raw).hexdigest()
def blob(raw): return hashlib.sha1(('blob ' + str(len(raw)) + '\0').encode() + raw).hexdigest()
def reference(path,raw): return {'path':path,'sha256':digest(raw),'bytes':len(raw)}
STEPPER_CURRENT_PEER_LOADED_IMAGE = reference(SELF, IMAGE)
def freeze(value):
    if type(value) is dict: return MappingProxyType({key:freeze(item) for key,item in value.items()})
    if type(value) is list: return tuple(freeze(item) for item in value)
    return value
def thaw(value):
    if type(value) is MappingProxyType: return {key:thaw(item) for key,item in value.items()}
    if type(value) is tuple: return [thaw(item) for item in value]
    return value
def physical(root,path):
    assert type(path) is str and path and not path.startswith('/') and '\\' not in path and '\0' not in path
    cursor=Path(root)
    for part in path.split('/'):
        assert part and part not in ('.','..')
        cursor=cursor/part
        assert not stat.S_ISLNK(os.lstat(cursor).st_mode), 'linked Stepper source '+path
    assert stat.S_ISREG(os.lstat(cursor).st_mode), 'nonfile Stepper source '+path
    return cursor.read_bytes()
def identity(raw,ref):
    assert digest(raw)==ref['sha256'], 'changed Stepper source '+ref['path']
    assert len(raw)==ref['bytes'], 'changed Stepper source size '+ref['path']
    if 'git_blob' in ref: assert blob(raw)==ref['git_blob']
def historical(root,commit,path):
    assert re.fullmatch('[0-9a-f]{40}',commit)
    env={'PATH':os.environ.get('PATH',''),'LANG':'C','LC_ALL':'C','GIT_CONFIG_GLOBAL':'/dev/null',
         'GIT_CONFIG_SYSTEM':'/dev/null','GIT_TERMINAL_PROMPT':'0','GIT_NO_REPLACE_OBJECTS':'1','GIT_NO_LAZY_FETCH':'1'}
    return subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',
                                    'show',commit+':'+path],cwd=root,env=env)
def assert_recorded_successor(root,row):
    """Check exact old and new Git bytes, one recorded commit, and the exact physical successor."""
    env={'PATH':os.environ.get('PATH',''),'LANG':'C','LC_ALL':'C','GIT_CONFIG_GLOBAL':'/dev/null',
         'GIT_CONFIG_SYSTEM':'/dev/null','GIT_TERMINAL_PROMPT':'0','GIT_NO_REPLACE_OBJECTS':'1','GIT_NO_LAZY_FETCH':'1'}
    def git(*args):
        return subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',*args],
                                       cwd=root,env=env,text=True).split()
    assert row['before']['path']==row['after']['path']==row['path']
    assert git('rev-list','--parents','-n','1',row['commit'])==[row['commit'],row['parent']]
    git('merge-base','--is-ancestor',THEME_BASE,row['parent'])
    git('merge-base','--is-ancestor',row['commit'],'HEAD')
    assert git('log','--format=%H',THEME_BASE+'..HEAD','--',row['path'])==[row['commit']],'unrecorded source successor '+row['path']
    for revision,expected in ((THEME_BASE,row['before']),(row['parent'],row['before']),(row['commit'],row['after'])):
        identity(historical(root,revision,row['path']),expected)
    identity(physical(root,row['path']),row['after'])
def source_set_key(rows):return digest(json.dumps(rows,separators=(',',':')).encode())
_ACTIVE = weakref.WeakKeyDictionary()
class StepperCurrentPeerSourceV4:
    __slots__=('__weakref__','root','line','_read','_branch','_bound','_transition','_source_set','_continuation','_sealed')
    def __setattr__(self,name,value):
        if getattr(self,'_sealed',False):
            raise AttributeError('sealed Stepper source authority')
        object.__setattr__(self,name,value)
    def __init__(self,root,read=None):
        supplied_root=Path(root)
        assert supplied_root.is_absolute(), 'absolute Stepper root required'
        assert not stat.S_ISLNK(os.lstat(supplied_root).st_mode), 'linked Stepper root'
        self.root=supplied_root.absolute()
        assert stat.S_ISDIR(os.lstat(self.root).st_mode)
        assert read is None or callable(read)
        self._read=read
        assert physical(self.root,SELF)==IMAGE, 'changed loaded Stepper helper'
        packet_raw=physical(self.root,PACKET)
        assert digest(packet_raw)==PACKET_SHA, 'changed Stepper packet'
        packet=json.loads(packet_raw)
        assert packet['schema_version']==3 and packet['role']=='finite-sixth-Stepper-M2-bridge-current-source-successor'
        assert packet['sixth_module_path']==BRIDGE and packet['source_scope_only'] is True
        assert packet['css_or_artifact_admission_granted'] is False and packet['historical_bytes_exposed_as_current'] is False
        version_path='projects/ngx-material-legacy/package.json';version_raw=physical(self.root,version_path)
        version=json.loads(version_raw)['version']
        self.line='21.x' if version.startswith('21.') else 'main' if version.startswith('22.') else None
        assert self.line
        assert self.line=='main', 'Stepper current peer source successor is main-only'
        old_helper=physical(self.root,PRIOR_HELPER['path']);assert digest(old_helper)==PRIOR_HELPER['sha256'], 'changed frozen sixth reader'
        next_raw=physical(self.root,NEXT_PACKET);assert digest(next_raw)==NEXT_SHA, 'changed Stepper peer packet'
        next_packet=json.loads(next_raw)
        assert next_packet['schema_version']==4 and next_packet['role']=='finite-main-stepper-current-peer-source-successor' and next_packet['line']=='main'
        assert next_packet['previous_packet']==reference(PACKET,packet_raw) and next_packet['source_parent']=='42d02491648097656ccb3c590dbaaea066c3e603'
        assert next_packet['source_scope_only'] is True and next_packet['css_or_artifact_admission_granted'] is False and next_packet['historical_bytes_exposed_as_current'] is False
        assert next_packet['semantic_scope']=={'historical_prefix':'unchanged-material-16','current_companion':'independent-current-peer-m2','stepper_tokens':['header-focus-state-layer-shape','header-hover-state-layer-shape','header-error-state-label-text-color','header-error-state-icon-foreground-color','header-hover-state-layer-color','header-focus-state-layer-color']}
        branch=packet['branches'][self.line]
        prior=packet['previous_packet']
        assert prior=={'path':'compatibility/rc/current-sass-source-inputs-v2.json',
                       'sha256':'46e1c8e8657880c1168010c8ec1b5967cbb4aa4c289a4d9b9ae29e3b2182b0a9','bytes':prior['bytes']}
        prior_raw=physical(self.root,prior['path']);identity(prior_raw,prior)
        v2=json.loads(prior_raw);assert v2['schema_version']==2
        source_raw=physical(self.root,v2['historical_source_packet']['path']);identity(source_raw,v2['historical_source_packet'])
        source=json.loads(source_raw)['branches'][self.line]
        css_raw=physical(self.root,v2['historical_css_packet']['path']);identity(css_raw,v2['historical_css_packet'])
        css=json.loads(css_raw)
        protected_raw=physical(self.root,v2['protected_input_packet']['path']);identity(protected_raw,v2['protected_input_packet'])
        protected=json.loads(protected_raw)
        census_raw=physical(self.root,v2['style_template_census']['path']);identity(census_raw,v2['style_template_census'])
        census=json.loads(census_raw)
        assert source['before_commit']==branch['source_parent']
        old=[x for x in source['unchanged_owned_sass_before_inputs'] if x['path']==BRIDGE]
        assert len(old)==1 and old[0]['sha256']==branch['before_git']['sha256']
        assert old[0]['bytes']==branch['before_git']['bytes'] and old[0]['blob']==branch['before_git']['git_blob']
        for rows in (source['inputs'],protected['branches'][self.line]['protected_inputs'],
                     next(x for x in census['lines'] if x['line']==self.line)['non_target_owned_style_template_graph']):
            assert len([x for x in rows if x['path']==BRIDGE])==1
        before=historical(self.root,branch['source_parent'],BRIDGE);identity(before,branch['before_git'])
        pieces=[];cursor=0
        for edit in branch['literal_edits']:
            offset=edit['offset'];old_bytes=edit['before'].encode();new_bytes=edit['after'].encode()
            assert type(offset) is int and offset>=cursor and before[offset:offset+len(old_bytes)]==old_bytes
            pieces.extend((before[cursor:offset],new_bytes));cursor=offset+len(old_bytes)
        pieces.append(before[cursor:]);expected=b''.join(pieces);identity(expected,branch['reviewed_after'])
        assert next_packet['transition']['before']==branch['reviewed_after']
        assert historical(self.root,next_packet['source_parent'],BRIDGE)==expected,'V4 committed predecessor differs'
        parts=[];at=0
        for edit in next_packet['transition']['literal_edits']:
            assert set(edit)=={'offset','before','after'}
            offset=edit['offset'];old_bytes=edit['before'].encode();new_bytes=edit['after'].encode()
            assert type(offset) is int and offset>=at and expected[offset:offset+len(old_bytes)]==old_bytes
            parts.extend((expected[at:offset],new_bytes));at=offset+len(old_bytes)
        current=b''.join([*parts,expected[at:]]);identity(current,next_packet['transition']['after'])
        assert physical(self.root,BRIDGE)==current,'nonreviewed Stepper current afterimage'

        five=[{'path':x['path'],'current':x['current']} for x in source['modules']]
        five.extend({'path':x['path'],'current':x['current']} for x in v2['additional_modules'])
        assert len(five)==5 and [x['path'] for x in five]==v2['product_paths']
        five_map={x['path']:x['current'] for x in five}
        sets=css['branches'][self.line]['source_sets'];assert len(sets)==1
        historical_key,historical_rows=next(iter(sets.items()))
        assert source_set_key(historical_rows)==historical_key==branch['source_set']['historical_sha256']
        v2_rows=[]
        for row in historical_rows:
            image=five_map.get('projects/ngx-material-legacy/'+row['path']) if row['root']==0 else None
            v2_rows.append({**row,'sha256':image['sha256'],'bytes':image['bytes']} if image else dict(row))
        assert source_set_key(v2_rows)==branch['source_set']['v2_current_sha256']
        rows=[{**row,'sha256':branch['reviewed_after']['sha256'],'bytes':branch['reviewed_after']['bytes']}
              if row['root']==0 and row['path']==SHORT else dict(row) for row in v2_rows]
        assert source_set_key(rows)==branch['source_set']['v3_current_sha256']
        assert next_packet['source_set']['v3_current_sha256']==branch['source_set']['v3_current_sha256']
        current_rows=[{**row,'sha256':next_packet['transition']['after']['sha256'],'bytes':next_packet['transition']['after']['bytes']} if row['root']==0 and row['path']==SHORT else dict(row) for row in rows]
        assert source_set_key(current_rows)==next_packet['source_set']['v4_current_sha256']
        assert len(current_rows)==next_packet['source_set']['all_source_count'] and next_packet['source_set']['changed_paths']==[SHORT]
        assert [row['path'] for row,prior_row in zip(current_rows,rows) if row!=prior_row]==[SHORT]

        assert len(rows)==branch['source_set']['all_source_count']
        owned=[row for row in rows if row['root']==0]
        assert len(owned)==branch['source_set']['owned_sass_count']==286
        assert len(rows)-len(owned)==branch['source_set']['source_set_nonowned_count']
        changed=[row['path'] for row,prior_row in zip(rows,v2_rows) if row!=prior_row]
        assert changed==branch['source_set']['changed_owned_sass_paths']==[SHORT]
        assert len(owned)-len(changed)==branch['source_set']['unchanged_owned_sass_count']==285
        for anchor in branch['owned_m2_anchors']:
            row=next(x for x in owned if 'projects/ngx-material-legacy/'+x['path']==anchor['path'])
            assert row['sha256']==anchor['sha256'] and row['bytes']==anchor['bytes']
        fp_raw=physical(root,FOCUS_PACKET['path']);identity(fp_raw,FOCUS_PACKET);fp=json.loads(fp_raw)
        assert fp['schema_version']==1 and fp['role']=='finite-current-main-strong-focus-source' and fp['source_scope_only'] is True
        assert fp['parent']=='d74c0d083077f227ea237aff33f42f6c75e76214' and fp['commit']=='e1848d4e3a04b31cbb616f16b77d80525f6a7a5c'
        assert fp['before']['path']=='projects/ngx-material-legacy/styles/core/focus-indicators/_focus-indicators.scss' and fp['after']['path']==fp['before']['path']
        env=dict(PATH=os.environ.get('PATH',''),LANG='C',LC_ALL='C',GIT_CONFIG_GLOBAL='/dev/null',GIT_CONFIG_SYSTEM='/dev/null',GIT_TERMINAL_PROMPT='0',GIT_NO_REPLACE_OBJECTS='1',GIT_NO_LAZY_FETCH='1')
        assert subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','rev-list','--parents','-n','1',fp['commit']],cwd=root,env=env,text=True).strip()==fp['commit']+' '+fp['parent']
        identity(historical(root,fp['parent'],fp['before']['path']),fp['before']);focus_after=historical(root,fp['commit'],fp['after']['path']);identity(focus_after,fp['after']);assert physical(root,fp['after']['path'])==focus_after
        identity(physical(root,fp['review']['path']),fp['review']);identity(physical(root,V4_HELPER['path']),V4_HELPER);assert source_set_key(current_rows)==fp['source_set_before']
        count=0;bound_rows=[]
        for row in current_rows:
            if row['root']==0 and 'projects/ngx-material-legacy/'+row['path']==fp['before']['path']:
                count+=1;assert row['sha256']==fp['before']['sha256'] and row['bytes']==fp['before']['bytes'];row={**row,'sha256':fp['after']['sha256'],'bytes':fp['after']['bytes']}
            bound_rows.append(row)
        assert count==1 and source_set_key(bound_rows)==fp['source_set_after']
        # Continue the focus source set through the exact committed form-field change.
        ff_path='compatibility/rc/current-main-form-field-source-successor-v1.json'
        ff_raw=physical(root,ff_path);assert digest(ff_raw)=='5fc17325433fbc76a15993fa33fa14958d04362eb1e7093bde3466b709996e1c' and len(ff_raw)==3868
        ff=json.loads(ff_raw);assert ff['schema_version']==1 and ff['role']=='finite-main-form-field-sass-source-successor' and ff['source_scope_only'] is True and ff['historical_programs_executed'] is False and ff['css_or_artifact_admission_granted'] is False
        assert ff['parent']=='1be59db586c17b30d1953dbd081f39a0559b7911' and ff['commit']=='a5ddb3296c103aa2d0745348e6c7446490576b5a'
        assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',ff['commit']],cwd=root,env=env,text=True).strip()==ff['commit']+' '+ff['parent']
        subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',ff['commit'],'HEAD'],cwd=root,env=env)
        assert ff['source_set_before']==fp['source_set_after'] and ff['source_set_rows']==472
        assert [x['path'] for x in ff['transitions']]==['projects/ngx-material-legacy/styles/bridges/_form-field-state-overrides.scss','projects/ngx-material-legacy/styles/form-field/_form-field-theme.scss']
        for t in ff['transitions']:
            assert t['before']['path']==t['after']['path']==t['path']
            before=historical(root,ff['parent'],t['path']);after=historical(root,ff['commit'],t['path']);identity(before,t['before']);identity(after,t['after']);at=0;parts=[]
            for edit in t['edits']:
                assert sorted(edit)==['after','before','offset'];offset=edit['offset'];old=edit['before'].encode();assert type(offset) is int and at<=offset<=len(before) and before[offset:offset+len(old)]==old
                parts.extend((before[at:offset],edit['after'].encode()));at=offset+len(old)
            assert b''.join(parts+[before[at:]])==after and physical(root,t['path'])==after
            count=0
            for i,row in enumerate(bound_rows):
                if row['root']==0 and 'projects/ngx-material-legacy/'+row['path']==t['path']:
                    count+=1;assert row['sha256']==t['before']['sha256'] and row['bytes']==t['before']['bytes'];bound_rows[i]={**row,'sha256':t['after']['sha256'],'bytes':t['after']['bytes']}
            assert count==1
        assert source_set_key(bound_rows)==ff['source_set_after']=='9e9644112b2451b42b1f91d84fc00c963714e433d5b0c03fe3c1a9f2c6c2b56f'
        # Continue the form-field source set through the eight recorded theme changes.
        assert ff['source_set_after']==THEME_SET_BEFORE
        for row in THEME_SUCCESSORS+RESOURCE_SUCCESSORS:assert_recorded_successor(self.root,row)
        for row in THEME_SUCCESSORS:
            count=0
            for i,member in enumerate(bound_rows):
                if member['root']!=0 or 'projects/ngx-material-legacy/'+member['path']!=row['path']:continue
                count+=1;assert member['sha256']==row['before']['sha256'] and member['bytes']==row['before']['bytes']
                bound_rows[i]={**member,'sha256':row['after']['sha256'],'bytes':row['after']['bytes']}
            assert count==1,'theme source set membership '+row['path']
        for row in RESOURCE_SUCCESSORS:
            assert not any(member['root']==0 and 'projects/ngx-material-legacy/'+member['path']==row['path'] for member in bound_rows),'resource entered loaded theme source set'
        assert source_set_key(bound_rows)==THEME_SET_AFTER
        identity(physical(self.root,V6_HELPER['path']),V6_HELPER)
        def metadata(ref):return {key:ref[key] for key in ('path','sha256','bytes')}
        def successor(row):return {'path':row['path'],'before':metadata(row['before']),'current':metadata(row['after'])}
        self._continuation=freeze({'source_set_before':THEME_SET_BEFORE,'source_set_after':THEME_SET_AFTER,
                                   'theme_transitions':[successor(row) for row in THEME_SUCCESSORS],
                                   'resource_transitions':[successor(row) for row in RESOURCE_SUCCESSORS]})
        self._branch=freeze({**branch,'next_after':next_packet['transition']['after']})
        self._bound=[reference(SELF,IMAGE),V6_HELPER,*(metadata(row['after']) for row in RESOURCE_SUCCESSORS),reference(ff_path,ff_raw),FOCUS_PACKET,fp['review'],V4_HELPER,reference(version_path,version_raw),reference(PRIOR_HELPER['path'],old_helper),reference(NEXT_PACKET,next_raw),reference(PACKET,packet_raw),prior,v2['historical_source_packet'],
                     v2['historical_css_packet'],v2['protected_input_packet'],v2['style_template_census']]
        self._bound.extend({'path':'projects/ngx-material-legacy/'+row['path'],'sha256':row['sha256'],'bytes':row['bytes']} for row in bound_rows if row['root']==0)
        assert len({x['path'] for x in self._bound})==len(self._bound)
        self._bound=tuple(freeze(row) for row in self._bound)
        self._transition=freeze({'path':BRIDGE,'before':branch['before_git'],'current':next_packet['transition']['after']})
        self._source_set=freeze({'historical_sha256':historical_key,'v2_current_sha256':branch['source_set']['v2_current_sha256'],
                          'v3_current_sha256':branch['source_set']['v3_current_sha256'],'current_sha256':next_packet['source_set']['v4_current_sha256'],'rows':current_rows})
        _ACTIVE[self]={'active':False,'nested':False}
        self._sealed=True
        self.assert_current()
    @property
    def bound(self):return thaw(self._bound)
    @property
    def transition(self):return thaw(self._transition)
    @property
    def source_set(self):return thaw(self._source_set)
    @property
    def continuation(self):return thaw(self._continuation)
    @property
    def source_scope_only(self):return True
    @property
    def css_or_artifact_admission_granted(self):return False
    def assert_physical(self):
        assert physical(self.root,SELF)==IMAGE,'changed loaded Stepper helper'
        identity(physical(self.root,BRIDGE),self._branch['next_after'])
        for row in self._bound:identity(physical(self.root,row['path']),row)
    def _idle(self):
        state=_ACTIVE[self]
        if state['active']:
            state['nested']=True
            raise AssertionError('reentrant Stepper source guard')
    def assert_current(self):
        self._idle();state=_ACTIVE[self];state['active']=True;state['nested']=False
        try:
            self.assert_physical()
            for row in self._bound:
                actual=physical(self.root,row['path'])
                supplied=actual if self._read is None else self._read(row['path'])
                assert type(supplied) is bytes and supplied==actual,'nonphysical Stepper callback '+row['path']
                assert physical(self.root,row['path'])==actual,'Stepper source changed during callback '+row['path']
            self.assert_physical()
            assert not state['nested'],'nested Stepper source attempt'
        finally:state['active']=False
    def qualify(self,ref):
        self._idle()
        assert type(ref) is dict and {'path','sha256'}<=ref.keys()
        if ref['path']!=BRIDGE:return None
        selected=next((x for x in (self._branch['before_git'],self._branch['reviewed_after'],self._branch['next_after']) if x['sha256']==ref['sha256']),None)
        assert selected is not None,'unknown Stepper source predecessor'
        if 'bytes' in ref:assert ref['bytes']==selected['bytes']
        snapshot=dict(ref);self.assert_current();assert ref==snapshot,'Stepper source reference mutated'
        result={'path':BRIDGE,'sha256':self._branch['next_after']['sha256']}
        if 'bytes' in ref:result['bytes']=self._branch['next_after']['bytes']
        self.assert_physical()
        return result
