# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Finite current physical source identity; no CSS or artifact admission."""
import copy
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import weakref
from select_dialog_finite_source_successor_v4 import SelectDialogFiniteSourceV4

ROOT = Path(__file__).resolve().parents[1]
SELF = 'scripts/current_sass_source.py'
MAIN_GRAPH_PACKET = dict(path='compatibility/rc/parent-main-sass-domain-source-successor-v1.json',
                         sha256='7b58ac738ab37f636daf1b7a1212a59dcb81f658263b993e6c9a0eed13308a9f', bytes=17886)
TOOLTIP_RESOURCE_PACKET = dict(path='compatibility/rc/current-main-tooltip-resource-source-v1.json',
                              sha256='05abc16cda2e5a3fea79f4b054f34586de88b57febc9569185fe9ce00102747e', bytes=1246)
FOCUS_STYLE_PACKET=dict(path='compatibility/rc/current-main-strong-focus-source-v1.json',sha256='e4f6c47d595edc21f102a756e3a827d077c0f717f1968b8672c691d4fb336ccb',bytes=1030)
INPUTS = 'compatibility/rc/current-sass-source-inputs-v2.json'
INPUTS_SHA = '46e1c8e8657880c1168010c8ec1b5967cbb4aa4c289a4d9b9ae29e3b2182b0a9'
SOURCE_JS = dict(path='scripts/current-sass-source.mjs', sha256='50783ff971ed25511c832c45ffbf5944f0ce3989672aefd9bad1d9ae0af6a283', bytes=34281)
THEME_SET_AFTER = 'c66222e32b44083341f3dc77aa2678abce3e55ce799b8b3d9970c2c18c20314b'
SELECT_V8_PRIOR = dict(path='scripts/select_dialog_finite_source_successor_v8.py',
                       sha256='aa88cd92172daa59fc6790675b322047616b2e73c63f50c269b6084751146291', bytes=31013)
SELECT_V8 = dict(path=SELECT_V8_PRIOR['path'],
                 sha256='cc1e62a103d6355d79cb8f0c0ae23df069234562a804c4ff3923600d6e484322', bytes=32590)
SELECT_V8_PARENT = '2ad38ba1a89a869649eec6c6b993dc896f1fde25'
SELECT_V8_COMMIT = 'e85cda5dc049d1ffc20ed1d7d18ae40729e68d77'
ADDITIONAL = ['projects/ngx-material-legacy/styles/checkbox/_checkbox-theme.scss',
              'projects/ngx-material-legacy/styles/button/_button-theme.scss',
              'projects/ngx-material-legacy/styles/card/_card-theme.scss']
CARD = ADDITIONAL[2]
_IMAGE = (ROOT / SELF).read_bytes()
_STATES = weakref.WeakKeyDictionary()


def _hash(raw):
    return hashlib.sha256(raw).hexdigest()


def _ref(path, raw):
    return dict(path=path, sha256=_hash(raw), bytes=len(raw))


def _safe(path):
    assert type(path) is str and path and not path.startswith('/') and '\\' not in path and '\0' not in path
    assert all(part and part not in ('.', '..') for part in path.split('/'))
    return path


def _physical(root, path):
    _safe(path)
    def regular(base, parts):
        cursor = base
        for part in parts:
            cursor = cursor / part
            assert not cursor.is_symlink(), 'linked source descendant ' + path
        assert cursor.is_file()
        return cursor.read_bytes()
    peer = re.fullmatch(r'node_modules/(@angular/(?:core|material|cdk)|sass)/(.+)', path)
    if not peer:
        return regular(root, path.split('/'))
    container = root / 'node_modules'
    assert container.is_dir() and not container.is_symlink()
    if peer[1].startswith('@angular/'):
        assert (container / '@angular').is_dir() and not (container / '@angular').is_symlink()
    base = (container / peer[1]).resolve(strict=True)
    assert base.is_dir()
    if peer[1] == 'sass':
        assert peer[2] in ('package.json', 'sass.node.js', 'sass.dart.js')
    assert json.loads(regular(base, ['package.json']))['name'] == peer[1]
    return regular(base, peer[2].split('/'))


def _metadata(value):
    assert type(value) is dict
    assert type(value.get('path')) is str and type(value.get('sha256')) is str
    assert 'bytes' not in value or type(value['bytes']) is int
    return {key: value[key] for key in ('path', 'sha256', 'bytes') if key in value}


def _historical_blobs(root, source, profile):
    assert re.fullmatch('[0-9a-f]{40}', source['before_commit'])
    assert re.fullmatch('[0-9a-f]{40}', profile['source_parent'])
    assert [row['path'] for row in profile['source_implementations']] == ['scripts/current-sass-source.mjs', 'scripts/current_sass_source.py']
    refs = ([dict(path=row['path'], **row['before']) for row in source['modules']] + source['unchanged_owned_sass_before_inputs']
            + [dict(row, source_parent=profile['source_parent']) for row in profile['source_implementations']])
    assert len({row['path'] for row in refs}) == len(refs)
    env = dict(PATH=os.environ.get('PATH', ''), LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null',
               GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')
    raw = subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
                                  'cat-file', '--batch'], cwd=root, env=env,
                                  input=('\n'.join(row.get('source_parent', source['before_commit']) + ':' + _safe(row['path']) for row in refs) + '\n').encode())
    cursor, result = 0, {}
    for row in refs:
        end = raw.index(b'\n', cursor)
        blob, kind, size_text = raw[cursor:end].decode().split(' ')
        size = int(size_text)
        value = raw[end + 1:end + 1 + size]
        assert kind == 'blob' and size >= 0 and len(value) == size and raw[end + 1 + size] == 10
        assert hashlib.sha1(b'blob ' + str(size).encode() + b'\0' + value).hexdigest() == blob == row['blob']
        assert _hash(value) == row['sha256'] and size == row['bytes']
        result[row['path']] = value
        cursor = end + 2 + size
    assert cursor == len(raw)
    return result


def _assert_select_v8_history(root):
    # The current Select V8 helper is exactly one recorded commit after its retained predecessor.
    env = dict(PATH=os.environ.get('PATH', ''), LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null',
               GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')
    def git(*args):
        return subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0', *args],
                                       cwd=root, env=env)
    path = SELECT_V8['path']
    assert git('rev-list', '--parents', '-n', '1', SELECT_V8_COMMIT).decode().split() == [SELECT_V8_COMMIT, SELECT_V8_PARENT]
    git('merge-base', '--is-ancestor', SELECT_V8_COMMIT, 'HEAD')
    assert git('log', '--format=%H', SELECT_V8_PARENT + '..HEAD', '--', path).decode().split() == [SELECT_V8_COMMIT], \
        'unrecorded select source successor'
    for revision, expected in ((SELECT_V8_PARENT, SELECT_V8_PRIOR), (SELECT_V8_COMMIT, SELECT_V8)):
        assert _ref(path, git('show', revision + ':' + path)) == expected
    assert _ref(path, _physical(root, path)) == SELECT_V8, 'changed source executable ' + path


def _verified_helper(root, path, digest, name):
    # Execute only this pinned physical image; never reuse an import-cache authority.
    raw = _physical(root, path)
    assert _hash(raw) == digest, 'changed source executable ' + path
    namespace = {'__file__': str(root / path), '__name__': '_verified_' + name}
    exec(compile(raw, str(root / path), 'exec'), namespace)
    assert _physical(root, path) == raw, 'source executable changed during load'
    return namespace[name]


class CurrentSassSource:
    """One finite six-module source authority, backed by immutable comparison data."""
    __slots__ = ('__weakref__',)

    def __init__(self, root=ROOT, *, read=None):
        if not __debug__:
            raise RuntimeError('optimized Python cannot authenticate current Sass source')
        root = Path(root).absolute()
        assert root.is_dir() and not root.is_symlink()
        assert read is None or callable(read)
        bound = {}
        graph_successor = None
        graph_resource_transitions = []
        def assert_physical():
            for row in bound.values():
                assert _ref(row['path'], _physical(root, row['path'])) == row, 'changed final physical source ' + row['path']
            product.assert_physical()
            focus.assert_physical()
            sixth.assert_physical()
            if graph_successor is not None: graph_successor.assert_physical()
        def current(path):
            actual = _physical(root, path)
            row = _ref(path, actual)
            if path in bound:
                assert row == bound[path]
            else:
                bound[path] = row
            if read is not None:
                supplied = read(path)
                assert type(supplied) is bytes and actual == supplied, 'nonphysical current source ' + path
            assert _physical(root, path) == actual, 'source changed during read ' + path
            return actual
        focus_style=None;git_style_before=None;tooltip_resource=None;git_tooltip_before=None;form_field=[];protected_transitions=[]
        themes=[];theme_resources=[]
        toolchain_inputs = {}
        def member(row):
            toolchain = toolchain_inputs.get(row['path'])
            if toolchain is not None and row['sha256'] == toolchain['before']['sha256']:
                assert row['bytes'] == toolchain['before']['bytes']
                row = toolchain['after']
            protected_row=next((item for item in protected_transitions if item['path']==row['path'] and item['before']['sha256']==row['sha256']),None)
            if protected_row is not None: assert row['bytes']==protected_row['before']['bytes']
            ff=next((item for item in form_field if item['path']==row['path'] and item['before']['sha256']==row['sha256']),None)
            if ff is not None: assert row['bytes']==ff['before']['bytes']
            theme = next((item for item in themes + theme_resources if item['path'] == row['path'] and item['before']['sha256'] == row['sha256']), None)
            if theme is not None: assert row['bytes'] == theme['before']['bytes']
            projected = next((style for style in (focus_style, tooltip_resource) if style is not None and
                              row['path'] == style['before']['path'] and row['sha256'] == style['before']['sha256']), None)
            if projected is not None: assert row['bytes'] == projected['before']['bytes']
            row = protected_row['current'] if protected_row is not None else ff['current'] if ff is not None else theme['current'] if theme is not None else projected['after'] if projected is not None else sixth.qualify(row) or focus.qualify(row) or product.qualify(row) or (graph_successor.qualify(row) if graph_successor is not None else None) or row
            raw = current(row['path'])
            assert _hash(raw) == row['sha256'] and len(raw) == row['bytes'], 'changed current Sass source ' + row['path']
            return raw
        initial_version = json.loads(_physical(root, 'projects/ngx-material-legacy/package.json'))['version']
        initial_line = '21.x' if initial_version.startswith('21.') else 'main' if initial_version.startswith('22.') else None
        if initial_line == 'main':
            packet = current('compatibility/rc/main-sass-toolchain-inputs-v1.json')
            assert (_hash(packet), len(packet)) == ('272d66b13009aa10e50d1702931149bc729b6bc43dfeef4ae4bed71dfd4d40d9', 1667)
            transition = json.loads(packet)
            assert transition['role'] == 'main-sass-toolchain-inputs' and transition['line'] == 'main'
            assert transition['source_only'] is True and transition['css_or_artifact_admission_granted'] is False
            assert [row['before']['path'] for row in transition['inputs']] == ['.node-version', '.npm-version', 'package.json', 'toolchain-lock.json']
            git_env = dict(PATH=os.environ.get('PATH', ''), LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null',
                           GIT_CONFIG_SYSTEM='/dev/null', GIT_NO_LAZY_FETCH='1')
            def toolchain_git(*args):
                return subprocess.check_output(['git', '--no-replace-objects', *args], cwd=root, env=git_env)
            assert toolchain_git('rev-list', '--parents', '-n', '1', transition['commit']).decode().split() == [transition['commit'], transition['parent']]
            toolchain_git('merge-base', '--is-ancestor', transition['commit'], 'HEAD')
            for row in transition['inputs']:
                before, after = row['before'], row['after']
                assert after['path'] == before['path']
                for revision, expected in ((transition['parent'], before), (transition['commit'], after)):
                    assert _ref(expected['path'], toolchain_git('show', revision + ':' + expected['path'])) == expected
                assert _ref(after['path'], current(after['path'])) == after
                toolchain_inputs[before['path']] = row
        if initial_line == 'main':
            _assert_select_v8_history(root)
        Product = (_verified_helper(root,'scripts/select_dialog_finite_source_successor_v8.py',
                    SELECT_V8['sha256'],'SelectDialogFiniteSourceV8')
                   if initial_line=='main' else SelectDialogFiniteSourceV4)
        product = Product(root, read=read, line=initial_line)
        Focus = (_verified_helper(root, 'scripts/dialog_focus_finite_source_successor_v7.py', '2e85e1ed1379da5c89dd0ab356505e38d7225e950566eee839e8395276a0f718', 'DialogFocusFiniteSourceV7') if initial_line=='main' else _verified_helper(root, 'scripts/dialog_focus_finite_source_successor_v5.py', '75b912981d5ea107b1b56736b26543601574cbf549bec19e667d4987afce5778', 'DialogFocusFiniteSourceV5'))
        Sixth = (_verified_helper(root, 'scripts/stepper_current_peer_source_v7.py',
                                  '086850f6f4733fc120c47631ec8b776dec395e040739b91c5ca2af99095ce516', 'StepperCurrentPeerSourceV4')
                 if initial_line == 'main' else _verified_helper(root, 'scripts/stepper_sixth_source.py',
                                  '3b6408d97f09d887686952600844c306ad434d1f626cc6a4b74701b536ce79d7', 'StepperSixthSource'))
        focus = Focus(root, read=read, line=initial_line)
        sixth = Sixth(root, read=read)
        if initial_line == 'main':
            # The Stepper helper authenticated these eight themes and the Menu template against Git and physical bytes.
            continuation = sixth.continuation
            themes, theme_resources = continuation['theme_transitions'], continuation['resource_transitions']
            assert (len(themes), len(theme_resources)) == (8, 1)
        for owner in (product, focus, sixth):
            for row in owner.bound:
                if row['path'] in bound:
                    assert bound[row['path']] == row
                else:
                    bound[row['path']] = dict(row)
        if initial_line=='main':
            Graph=_verified_helper(root,'scripts/main_sass_graph_successor_v2.py','a7a0c6c3843b5a5417ea924d1330a70fe098ac0e769f300dd8621c39aa62fe49','MainSassGraphSuccessor')
            current('scripts/main_sass_graph_successor_v2.py')
            graph_successor=Graph(root,read)
            for row in graph_successor.bound.values():
                if row['path'] in bound: assert bound[row['path']]==row
                else: bound[row['path']]=dict(row)
        if initial_line=='main':
            ff_raw=current('compatibility/rc/current-main-form-field-source-successor-v1.json');assert _hash(ff_raw)=='5fc17325433fbc76a15993fa33fa14958d04362eb1e7093bde3466b709996e1c' and len(ff_raw)==3868
            form_field=[dict(path=row['path'],before=_metadata(row['before']),current=_metadata(row['after'])) for row in json.loads(ff_raw)['transitions']];assert len(form_field)==2
        if initial_line=='main':
            pp_raw=current('compatibility/rc/current-main-sass-protected-product-v1.json');assert _hash(pp_raw)=='870d7bec6c0c786275edb4a0dbb16a53cad2466b62a462066693b09a5338686a' and len(pp_raw)==9253;pp=json.loads(pp_raw)
            assert pp['schema_version']==1 and pp['role']=='finite-main-sass-protected-product-source-successor' and pp['source_scope_only'] is True and pp['historical_programs_executed'] is False and pp['css_or_artifact_admission_granted'] is False
            assert [t['path'] for t in pp['transitions']]==['projects/ngx-material-legacy/legacy-progress-spinner/progress-spinner.ts','projects/ngx-material-legacy/legacy-snack-bar/internal/snack-bar-base.ts','projects/ngx-material-legacy/legacy-snack-bar/snack-bar-container.ts','projects/ngx-material-legacy/legacy-snack-bar/snack-bar.spec.ts']
            env=dict(PATH=os.environ.get('PATH',''),LANG='C',LC_ALL='C',GIT_CONFIG_GLOBAL='/dev/null',GIT_CONFIG_SYSTEM='/dev/null',GIT_TERMINAL_PROMPT='0',GIT_NO_REPLACE_OBJECTS='1',GIT_NO_LAZY_FETCH='1')
            def git_protected(*args): return subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',*args],cwd=root,env=env)
            for t in pp['transitions']:
                assert (t['parent'],t['commit']) in (('c72d0ed6b9bbb918eb08b4c4efb37bcf89894707','ceb5ab6ff0b910436768384a622299f4b01d2da3'),('ed2cb5f984f67d60febcefa3a032899038e000a1','d7d9eb02c1eabae1b14ad1e7ce331c58ee333286'))
                assert git_protected('rev-list','--parents','-n','1',t['commit']).decode().strip()==t['commit']+' '+t['parent'];git_protected('merge-base','--is-ancestor',t['commit'],'HEAD')
                before=git_protected('show',t['parent']+':'+t['path']);after=git_protected('show',t['commit']+':'+t['path'])
                for raw,ref in ((before,t['before']),(after,t['after'])): assert _ref(t['path'],raw)==_metadata(ref) and hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()==ref['git_blob']
                at=0;parts=[]
                for e in t['edits']:
                    assert sorted(e)==['after','before','offset'] and type(e['offset']) is int and at<=e['offset']<=len(before);old=e['before'].encode();assert before[e['offset']:e['offset']+len(old)]==old;parts.extend((before[at:e['offset']],e['after'].encode()));at=e['offset']+len(old)
                assert b''.join(parts+[before[at:]])==after and current(t['path'])==after;protected_transitions.append(dict(path=t['path'],before=_metadata(t['before']),current=_metadata(t['after'])))
        if initial_line == 'main':
            graph_raw = current(MAIN_GRAPH_PACKET['path'])
            assert _ref(MAIN_GRAPH_PACKET['path'], graph_raw) == MAIN_GRAPH_PACKET
            graph = json.loads(graph_raw)
            resources = [row for row in graph['transitions'] if row['path'].endswith(('.html', '.scss'))]
            assert [row['path'] for row in resources] == ['projects/ngx-material-legacy/legacy-form-field/form-field.html',
                'projects/ngx-material-legacy/legacy-form-field/form-field.scss', 'projects/ngx-material-legacy/legacy-menu/menu.scss']
            graph_resource_transitions = [dict(path=row['path'], before=_metadata(row['before']), current=graph_successor.qualify(_metadata(row['after']))) for row in resources]
        if initial_line == 'main':
            for path,digest,size in [('scripts/select-dialog-finite-source-v6.mjs','4bd50817e745cf5c1e410a1a4c2b28726d95529f6d9df7a4d2bf953fddc8560a',15483),('scripts/select-dialog-finite-source-successor.mjs','1f58566ca39877ed180af58172aa040851a1f992f039f16ec9de7ea10809d929',12305)]:
                helper_bytes=current(path);assert _hash(helper_bytes)==digest and len(helper_bytes)==size
            helper = 'scripts/stepper-current-peer-source-v6.mjs'
            helper_raw = current(helper)
            assert _hash(helper_raw) == 'efbe775f61a089259dcefb1160991909f57bedefab816b2c43f8c9fc704c6905' and len(helper_raw)==19519
            theme_js = current('scripts/stepper-current-peer-source-v7.mjs')
            assert _hash(theme_js) == '2041295254776d7741d0254a53baa2186c790fba837949e5d2282027cf3f648d' and len(theme_js) == 28397
            old_js=current('scripts/stepper-current-peer-source-v4.mjs');assert _hash(old_js)=='9ed4857d9f5235f36d652284a3bf435dc8cf545500f314e3189f5f743c08d6a1' and len(old_js)==14887
        if initial_line=='main':
            packet_raw=current(FOCUS_STYLE_PACKET['path']);assert _ref(FOCUS_STYLE_PACKET['path'],packet_raw)==FOCUS_STYLE_PACKET;focus_style=json.loads(packet_raw)
            assert focus_style['schema_version']==1 and focus_style['role']=='finite-current-main-strong-focus-source' and focus_style['source_scope_only'] is True
            assert focus_style['parent']=='d74c0d083077f227ea237aff33f42f6c75e76214' and focus_style['commit']=='e1848d4e3a04b31cbb616f16b77d80525f6a7a5c'
            assert focus_style['before']['path']=='projects/ngx-material-legacy/styles/core/focus-indicators/_focus-indicators.scss' and focus_style['after']['path']==focus_style['before']['path']
            env=dict(PATH=os.environ.get('PATH',''),LANG='C',LC_ALL='C',GIT_CONFIG_GLOBAL='/dev/null',GIT_CONFIG_SYSTEM='/dev/null',GIT_TERMINAL_PROMPT='0',GIT_NO_REPLACE_OBJECTS='1',GIT_NO_LAZY_FETCH='1')
            def git(*args):return subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',*args],cwd=root,env=env)
            assert git('rev-list','--parents','-n','1',focus_style['commit']).decode().strip()==focus_style['commit']+' '+focus_style['parent']
            git_style_before=git('show',focus_style['parent']+':'+focus_style['before']['path']);after=git('show',focus_style['commit']+':'+focus_style['after']['path'])
            assert _ref(focus_style['before']['path'],git_style_before)==focus_style['before'] and _ref(focus_style['after']['path'],after)==focus_style['after'] and current(focus_style['after']['path'])==after
            assert _ref(focus_style['review']['path'],current(focus_style['review']['path']))==focus_style['review']
        if initial_line == 'main':
            resource_raw = current(TOOLTIP_RESOURCE_PACKET['path'])
            assert _ref(TOOLTIP_RESOURCE_PACKET['path'], resource_raw) == TOOLTIP_RESOURCE_PACKET
            resource = json.loads(resource_raw)
            assert resource['schema_version'] == 1 and resource['role'] == 'finite-current-main-tooltip-resource-source'
            assert resource['line'] == 'main'
            for key, expected in dict(source_scope_only=True, historical_programs_executed=False,
                                      historical_packets_rewritten=False, loaded_theme_source_sets_changed=False,
                                      css_or_artifact_admission_granted=False, g11_claim='not-passed').items():
                assert resource[key] == expected
            assert resource['parent'] == '8d7903126c07b90df0cb2bb12aba4020d38324fd'
            assert resource['commit'] == 'c394ef616bfae381e0676c8f84af01e0553cad1d'
            assert resource['before']['path'] == 'projects/ngx-material-legacy/legacy-tooltip/tooltip.scss'
            assert resource['after']['path'] == resource['before']['path']
            env = dict(PATH=os.environ.get('PATH', ''), LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null',
                       GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')
            def resource_git(*args):
                return subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0',
                                                '-c', 'maintenance.auto=0', *args], cwd=root, env=env)
            assert resource_git('rev-list', '--parents', '-n', '1', resource['commit']).decode().strip() == resource['commit'] + ' ' + resource['parent']
            resource_git('merge-base', '--is-ancestor', resource['commit'], 'HEAD')
            git_tooltip_before = resource_git('show', resource['parent'] + ':' + resource['before']['path'])
            after = resource_git('show', resource['commit'] + ':' + resource['after']['path'])
            assert _ref(resource['before']['path'], git_tooltip_before) == resource['before']
            assert _ref(resource['after']['path'], after) == resource['after']
            assert current(resource['after']['path']) == after
            for review in resource['reviews']: assert _ref(review['path'], current(review['path'])) == review
            tooltip_resource = resource
        assert current(SELF) == _IMAGE
        js_ref = SOURCE_JS
        if initial_line == 'main':
            js_source = toolchain_git('show', 'cc545f21d32707e73452ee66c0625b53b9b73515:' + SOURCE_JS['path'])
            js_ref = dict(path=SOURCE_JS['path'], sha256='ebc47e77ea43a9a857d157b27fa89288459fc7381b84204cfb2078b7c355496f', bytes=36060)
            assert _ref(SOURCE_JS['path'], js_source) == js_ref
            js_source = toolchain_git('show', SELECT_V8_COMMIT + ':' + SOURCE_JS['path'])
            js_ref = dict(path=SOURCE_JS['path'], sha256='b46c333982de5ddee93298f9e9232f12e17e2760643800842d82a82e6781c6dc', bytes=36060)
            assert _ref(SOURCE_JS['path'], js_source) == js_ref
            js_source = toolchain_git('show', 'dbd463dc129ada8406ab39eebd352fe8793a1268:' + SOURCE_JS['path'])
            js_ref = dict(path=SOURCE_JS['path'], sha256='824849b269bdd143104682ba72f445f589f5251284f17d67df786d3e96b9c2d1', bytes=37343)
            assert _ref(SOURCE_JS['path'], js_source) == js_ref
            js_ref = dict(path=SOURCE_JS['path'], sha256='7c2790e8caa98e734d8b82fbfc621b9353ebd27638c5a8acb381a78042d1b665', bytes=39600)
        member(js_ref)
        raw = current(INPUTS)
        assert _hash(raw) == INPUTS_SHA
        packet = json.loads(raw)
        assert packet['schema_version'] == 2 and packet['css_admission_granted'] is False
        assert [row['path'] for row in packet['additional_modules']] == ADDITIONAL
        prior_profile = packet['prior_four_module_profile']
        prior_packet = json.loads(member(prior_profile['packet']))
        assert prior_packet['schema_version'] == 1
        assert prior_packet['product_paths'] == packet['product_paths'][:4]
        assert prior_packet['additional_modules'] == packet['additional_modules'][:2]
        assert packet['historical_non_target_reclassified_as_target'] == [CARD]
        base = json.loads(member(packet['historical_source_packet']))
        member(packet['historical_source_subject'])
        css = json.loads(member(packet['historical_css_packet']))
        for name in ('oracle', 'catalog', 'provenance', 'reference_lock'):
            member(css[name])
        for row in css['compiler_inputs']:
            member(row)
        member(packet['proposal'])
        protected_packet = json.loads(member(packet['protected_input_packet']))
        census = json.loads(member(packet['style_template_census']))
        version = json.loads(current('projects/ngx-material-legacy/package.json'))['version']
        line = '21.x' if version.startswith('21.') else 'main' if version.startswith('22.') else None
        assert line is not None and line == initial_line
        source, branch = base['branches'][line], packet['branches'][line]
        member(css['branches'][line]['observation'])
        assert branch['minimum_versions'] == source['minimum_versions']
        assert len(source['inputs']) == branch['historical_loaded_input_count']
        assert len(source['unchanged_owned_sass_before_inputs']) == branch['unchanged_owned_before_count']
        assert branch['new_loaded_edges'] == []
        assert packet['product_paths'] == [row['path'] for row in source['modules']] + ADDITIONAL
        assert branch['current_unchanged_owned_before_count'] == len(source['unchanged_owned_sass_before_inputs']) - len(ADDITIONAL)
        historical = _historical_blobs(root, source, prior_profile['branches'][line])
        if tooltip_resource is not None:
            assert tooltip_resource['before']['path'] not in historical
            historical[tooltip_resource['before']['path']] = git_tooltip_before
        for row in graph_resource_transitions:
            assert row['path'] not in historical
            env = dict(PATH=os.environ.get('PATH', ''), GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                       GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1', GIT_TERMINAL_PROMPT='0')
            before = subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
                'show', '8baa761eca624c9d71293c3d31750a2b3fdeebf0:' + row['path']], cwd=root, env=env)
            assert _ref(row['path'], before) == row['before']
            historical[row['path']] = before
        for row in theme_resources:
            assert row['path'] not in historical
            env = dict(PATH=os.environ.get('PATH', ''), GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                       GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1', GIT_TERMINAL_PROMPT='0')
            before = subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
                'show', source['before_commit'] + ':' + row['path']], cwd=root, env=env)
            assert _ref(row['path'], before) == row['before']
            historical[row['path']] = before
        changes = {row['path']: row for row in packet['additional_modules']}
        for row in changes.values():
            before = historical[row['path']]
            assert _ref(row['path'], before) == row['before']
            lines, cursor, expected = before.decode().splitlines(keepends=True), 0, ''
            for insertion in row['insertions']:
                position = insertion['before_line']
                assert type(position) is int and cursor <= position <= len(lines)
                assert type(insertion['text']) is str and insertion['text']
                expected += ''.join(lines[cursor:position]) + insertion['text']
                cursor = position
            expected += ''.join(lines[cursor:])
            assert _ref(row['path'], expected.encode()) == row['current']
            assert member(row['afterimage']) == expected.encode()
        sixth_transition = sixth.transition
        assert sixth_transition['path'] not in changes
        changes[sixth_transition['path']] = sixth_transition
        if focus_style:
            assert historical[focus_style['before']['path']]==git_style_before
            changes[focus_style['before']['path']]=dict(path=focus_style['before']['path'],before=focus_style['before'],current=focus_style['after'])
        for row in source['inputs']:
            if graph_successor is None or row['path'] not in graph_successor.removed: member(changes[row['path']]['current'] if row['path'] in changes else row)
        member(source['semantic_receipt'])
        for row in source['unchanged_owned_sass_before_inputs']:
            actual = member(changes[row['path']]['current'] if row['path'] in changes else row)
            if row['path'] not in changes and not any(item['path']==row['path'] for item in form_field + themes):
                assert actual == historical[row['path']]
            for item in form_field + themes:
                if item['path']==row['path']: assert _ref(row['path'],historical[row['path']])==item['before']
        for row in protected_packet['branches'][line]['protected_inputs']:
            if graph_successor is None or row['path'] not in graph_successor.removed: member(row)
        graph = next(row for row in census['lines'] if row['line'] == line)
        assert len(graph['non_target_owned_style_template_graph']) == graph['non_target_graph_count']
        assert graph['non_target_graph_count'] == branch['historical_non_target_graph_count']
        assert branch['current_non_target_graph_count'] == graph['non_target_graph_count'] - 1
        assert [row for row in graph['non_target_owned_style_template_graph'] if row['path'] == CARD] == [changes[CARD]['before']]
        for row in graph['non_target_owned_style_template_graph']:
            member(changes[CARD]['current'] if row['path'] == CARD else row)
        transitions = [dict(path=row['path'], before=row['before'], current=row['current']) for row in source['modules'] + packet['additional_modules']] + [sixth_transition] + ([dict(path=focus_style['before']['path'],before=focus_style['before'],current=focus_style['after'])] if focus_style else []) + form_field + themes
        # Component resources do not change the finite theme/source-set contract.
        resource_transitions = ([dict(path=tooltip_resource['before']['path'], before=tooltip_resource['before'],
                                      current=tooltip_resource['after'])] if tooltip_resource else []) + graph_resource_transitions + theme_resources
        for row in transitions:
            member(row['current'])
        source_sets, source_set_successors = {}, []
        for key, rows in css['branches'][line]['source_sets'].items():
            assert _hash(json.dumps(rows, separators=(',', ':')).encode()) == key
            for resource in resource_transitions:
                assert not any(row['root'] == 0 and 'projects/ngx-material-legacy/' + row['path'] == resource['path'] for row in rows), 'resource entered loaded theme source set'
            current_rows = []
            for row in rows:
                path='projects/ngx-material-legacy/' + row['path']
                changed = changes.get(path) if row['root'] == 0 and (not focus_style or path!=focus_style['before']['path']) else None
                current_rows.append(dict(row, sha256=changed['current']['sha256'], bytes=changed['current']['bytes']) if changed else dict(row))
            current_hash = _hash(json.dumps(current_rows, separators=(',', ':')).encode())
            assert key == sixth.source_set['historical_sha256']
            assert current_hash == sixth.source_set.get('current_sha256',sixth.source_set['v3_current_sha256'])
            assert current_rows == sixth.source_set['rows']
            final_rows,final_hash=current_rows,current_hash
            if focus_style:
                assert current_hash==focus_style['source_set_before'];seen=0;final_rows=[]
                for row in current_rows:
                    if row['root']==0 and 'projects/ngx-material-legacy/'+row['path']==focus_style['before']['path']:
                        seen+=1;assert row['sha256']==focus_style['before']['sha256'] and row['bytes']==focus_style['before']['bytes'];row=dict(row,sha256=focus_style['after']['sha256'],bytes=focus_style['after']['bytes'])
                    final_rows.append(row)
                assert seen==1;final_hash=_hash(json.dumps(final_rows,separators=(',',':')).encode());assert final_hash==focus_style['source_set_after']
            if form_field:
                assert final_hash=='107fbea0ce4c8529c98cd243232ba833787e18cfc99b22300083d5a9f6b62eb0'
                for item in form_field:
                    seen=0;next_rows=[]
                    for row in final_rows:
                        if row['root']==0 and 'projects/ngx-material-legacy/'+row['path']==item['path']:
                            seen+=1;assert row['sha256']==item['before']['sha256'] and row['bytes']==item['before']['bytes'];row=dict(row,sha256=item['current']['sha256'],bytes=item['current']['bytes'])
                        next_rows.append(row)
                    assert seen==1;final_rows=next_rows
                final_hash=_hash(json.dumps(final_rows,separators=(',',':')).encode());assert final_hash=='9e9644112b2451b42b1f91d84fc00c963714e433d5b0c03fe3c1a9f2c6c2b56f'
            if themes:
                assert final_hash == continuation['source_set_before']
                for item in themes:
                    seen, next_rows = 0, []
                    for row in final_rows:
                        if row['root'] == 0 and 'projects/ngx-material-legacy/' + row['path'] == item['path']:
                            seen += 1
                            assert row['sha256'] == item['before']['sha256'] and row['bytes'] == item['before']['bytes']
                            row = dict(row, sha256=item['current']['sha256'], bytes=item['current']['bytes'])
                        next_rows.append(row)
                    assert seen == 1
                    final_rows = next_rows
                final_hash = _hash(json.dumps(final_rows, separators=(',', ':')).encode())
                assert final_hash == THEME_SET_AFTER == continuation['source_set_after']
            source_sets[final_hash] = final_rows
            source_set_successors.append(dict(historical_sha256=key, current_sha256=final_hash))
        def assert_current():
            for row in list(bound.values()):
                member(row)
            assert_physical()
        descriptor = dict(source_subject=dict(js_ref), source_packet=_ref(INPUTS, raw), source_modules=[row['current'] for row in transitions])
        _STATES[self] = dict(root=root, graph_successor=graph_successor, graph_resource_transitions=graph_resource_transitions, line=line, bound=bound, transitions=transitions, resource_transitions=resource_transitions, source_sets=source_sets, source_set_successors=source_set_successors,
                             descriptor=descriptor, historical=historical, sixth=sixth, assert_current=assert_current, assert_physical=assert_physical)
        assert_current()

    @property
    def line(self):
        return _STATES[self]['line']

    @property
    def bound(self):
        return copy.deepcopy(list(_STATES[self]['bound'].values()))

    @property
    def transitions(self):
        return copy.deepcopy(_STATES[self]['transitions'])

    @property
    def resource_transitions(self):
        return copy.deepcopy(_STATES[self]['resource_transitions'])

    @property
    def source_sets(self):
        return copy.deepcopy(_STATES[self]['source_sets'])

    @property
    def descriptor(self):
        return copy.deepcopy(_STATES[self]['descriptor'])

    @property
    def source_set_successors(self):
        return copy.deepcopy(_STATES[self]['source_set_successors'])

    def assert_current(self):
        _STATES[self]['assert_current']()

    def qualify(self, incoming):
        original = _metadata(incoming)
        state = _STATES[self]
        row = next((row for row in state['transitions'] + state['resource_transitions'] if row['path'] == original['path']), None)
        if row is None:
            return None
        sixth_match = state['sixth'].qualify(original) if row['path'] == state['sixth'].transition['path'] else None
        graph_match = (state['graph_successor'].qualify(original)
                       if any(resource['path'] == row['path'] for resource in state['graph_resource_transitions'])
                       else None)
        selected = sixth_match or graph_match or next(
            (value for value in (row['before'], row['current']) if value['sha256'] == original['sha256']), None)
        assert selected is not None, 'unknown owned source hash'
        assert sixth_match is not None or graph_match is not None or 'bytes' not in original or original['bytes'] == selected['bytes']
        state['assert_current']()
        assert _metadata(incoming) == original, 'source reference mutated'
        result = dict(path=row['path'], sha256=row['current']['sha256'])
        if 'bytes' in original:
            result['bytes'] = row['current']['bytes']
        state['assert_physical']()
        return result

    def assert_historical_source(self, path, expected):
        state = _STATES[self]
        row = next(row for row in state['transitions'] + state['resource_transitions'] if row['path'] == _safe(path))
        assert type(expected) in (str, bytes)
        raw = expected.encode() if type(expected) is str else expected
        assert raw == state['historical'][path] and _hash(raw) == row['before']['sha256']
        state['assert_current']()
        state['assert_physical']()
        return dict(path=path, before_sha256=row['before']['sha256'], current_sha256=row['current']['sha256'],
                    exact_historical_comparison=True, current_physical_source_guarded=True)
