# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Independent current-source direct15 assertion; the frozen CSS comparator stays pure."""
import copy
import hashlib
import json
from pathlib import Path
import re
import subprocess
import os
import weakref
from current_sass_source import CurrentSassSource
from sass_spinner_snack_bridge_admission import (SPINNER_SNACK_BRIDGE_CASES,
    SPINNER_SNACK_BRIDGE_CONTRACT, spinner_snack_bridge_results_match)

ROOT = Path(__file__).resolve().parents[1]
SELF = 'scripts/current_sass_spinner_snack_admission.py'
INPUTS = 'compatibility/rc/parallel-spinner-snack-css-contract-inputs-v1.json'
SOURCE_INPUTS = 'compatibility/rc/current-sass-source-inputs-v2.json'
SIXTH_PACKET = 'compatibility/rc/current-sass-stepper-sixth-source-inputs-v1.json'
PINS = [
    ('scripts/current-sass-source.mjs', '5422358f5dfda6cbcd6826fc1d3e887a294d9d5e34ea7093623d71dcb1087d15', 19266),
    ('scripts/current_sass_source.py', '1bf1bd2ff60bf3ee7b1aa44c7e0f443ae0642098cdac8f1d9d81f2aa0587bbbb', 16237),
    (SOURCE_INPUTS, '46e1c8e8657880c1168010c8ec1b5967cbb4aa4c289a4d9b9ae29e3b2182b0a9', 20239),
    ('scripts/sass_spinner_snack_bridge_admission.py', '66a9ad634bede4e0eeef23ece0fe50d49d6fbf28d5bc619da0873d6ec8fae0f3', 19824),
    (SIXTH_PACKET, '1d566395c25e3569cee1031526ec05508e40cb866d7d5fda008cb6a325a9caec', 7504),
    (INPUTS, 'fd78f8c7f6e072fb7393c61aef782ccdf3a1c8d009227d08b29921ea2809e0a8', 237068),
]
_IMAGE = (ROOT / SELF).read_bytes()
_STATES = weakref.WeakKeyDictionary()


def _hash(raw):
    return hashlib.sha256(raw.encode() if type(raw) is str else raw).hexdigest()


def _ref(path, raw):
    return dict(path=path, sha256=_hash(raw), bytes=len(raw))


def _safe(path):
    assert type(path) is str and path and not path.startswith('/') and '\\' not in path and '\0' not in path
    assert all(p and p not in ('.', '..') for p in path.split('/'))


def _physical(root, path):
    _safe(path)
    def regular(base, parts):
        cursor = base
        for p in parts:
            cursor = cursor / p
            assert not cursor.is_symlink()
        assert cursor.is_file()
        return cursor.read_bytes()
    peer = re.fullmatch(r'node_modules/(@angular/(?:core|material|cdk)|sass)/(.+)', path)
    if peer is None:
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


def _plain(value):
    if type(value) is int:
        assert abs(value) <= 9007199254740991
        return value
    if value is None or type(value) in (str, bool):
        return value
    assert type(value) in (list, dict), 'metadata requires built-in JSON values'
    if type(value) is list:
        return [_plain(v) for v in value]
    assert all(type(k) is str for k in value)
    return {k: _plain(v) for k, v in value.items()}


def _sources(rows):
    assert type(rows) is list and rows
    for r in rows:
        _safe(r['path'])
        assert type(r['root']) is int and r['root'] in (0, 1, 2)
        assert type(r['sha256']) is str and re.fullmatch('[0-9a-f]{64}', r['sha256'])
        assert type(r['bytes']) is int and r['bytes'] > 0
    assert len({(r['root'], r['path']) for r in rows}) == len(rows)


def _set_hash(rows):
    return _hash(json.dumps(rows, separators=(',', ':')))


class CurrentSpinnerSnackContract:
    """Private current source context; this object alone grants no artifact admission."""
    __slots__ = ('__weakref__',)

    def __init__(self, root=ROOT, *, read=None):
        root = Path(root).absolute()
        assert root.is_dir() and not root.is_symlink()
        assert read is None or callable(read)
        bound = {}
        def current(path):
            raw = _physical(root, path)
            r = _ref(path, raw)
            if path in bound:
                assert r == bound[path]
            else:
                bound[path] = r
            if read is not None:
                supplied = read(path)
                assert type(supplied) is bytes and supplied == raw, 'nonphysical direct contract input ' + path
            assert _physical(root, path) == raw, 'input changed during callback ' + path
            return raw
        def member(r):
            raw = current(r['path'])
            assert _ref(r['path'], raw) == r
            return raw
        def assert_physical():
            for r in bound.values():
                assert _ref(r['path'], _physical(root, r['path'])) == r
        assert current(SELF) == _IMAGE
        version = json.loads(current('projects/ngx-material-legacy/package.json'))['version']
        main = version.startswith('22.')
        successor = None
        select_successor = None
        domain_successor = None
        resource_source_successor = None
        source_image_successor = None
        form_source_successor = None
        layout_programs = {}
        if main:
            path = 'compatibility/rc/current-sass-stepper-source-executables-v1.json'
            raw = current(path)
            assert _hash(raw) == '577ca8a935a6f431ed282769be29d84686c109a94faef9174de0091754e59d61'
            successor = json.loads(raw)
            assert successor['schema_version'] == 1 and successor['role'] == 'main-stepper-current-source-executable-successor' and successor['line'] == 'main'
            assert successor['source_parent'] == '42d02491648097656ccb3c590dbaaea066c3e603' and successor['source_scope_only'] is True and successor['artifact_or_audit_admission_granted'] is False
            assert [row['path'] for row in successor['updates']] == ['scripts/current-sass-source.mjs','scripts/current_sass_source.py']
            next_raw=current('compatibility/rc/current-sass-select-source-executables-v2.json');assert _hash(next_raw)=='ca173498329ead35221ef603bcb751699dd18e041cc002eca97c644f87e980a0';select_successor=json.loads(next_raw)
            assert select_successor['schema_version']==2 and select_successor['role']=='main-select-current-source-executable-successor' and select_successor['line']=='main'
            assert select_successor['previous_packet']==_ref(path,raw) and select_successor['source_scope_only'] is True and select_successor['artifact_or_audit_admission_granted'] is False
            assert [r['path'] for r in select_successor['updates']]==[r['path'] for r in successor['updates']]
            assert [r['path'] for r in select_successor['authored_support']]==['scripts/select-dialog-finite-source-v6.mjs','scripts/select_dialog_finite_source_successor_v6.py','compatibility/rc/parent-select-dialog-menu-reviewed-repair-source-v6.json']
            for support in select_successor['authored_support']:assert _ref(support['path'],current(support['path']))==support

            dp='compatibility/rc/current-sass-domain-source-executables-v1.json';draw=current(dp);assert (_hash(draw),len(draw))==('0567094315d8816f0d9205ce62a200a5dd0ac18ac10f335f5837a6441054092c',70524);domain_successor=json.loads(draw)
            assert domain_successor['schema_version']==1 and domain_successor['role']=='main-current-sass-domain-executable-successor' and domain_successor['line']=='main' and domain_successor['source_scope_only'] is True and domain_successor['artifact_or_audit_admission_granted'] is False
            assert domain_successor['previous_packet']==_ref('compatibility/rc/current-sass-select-source-executables-v2.json',next_raw)
            assert [r['path'] for r in domain_successor['updates']]==[r['path'] for r in successor['updates']]
            assert [r['path'] for r in domain_successor['authored_support']]==['scripts/select-dialog-finite-source-v7.mjs','scripts/select_dialog_finite_source_successor_v7.py','scripts/dialog-focus-finite-source-v6.mjs','scripts/dialog_focus_finite_source_successor_v6.py','scripts/main-sass-graph-successor.mjs','scripts/main_sass_graph_successor.py','compatibility/rc/parent-main-select-menu-sass-source-v7.json','compatibility/rc/parent-main-dialog-focus-sass-source-v6.json','compatibility/rc/parent-main-sass-domain-source-successor-v1.json']
            for support in domain_successor['authored_support']:assert _ref(support['path'],current(support['path']))==support
            resource_raw = member(dict(path='compatibility/rc/main-tooltip-resource-source-programs-v1.json',
                                      sha256='b7c7ef0e2a3a7b0f8d471983751e87155b7880b61a097c5f9254cf17fa0ec211', bytes=15324))
            resource_source_successor = json.loads(resource_raw)
            assert resource_source_successor['schema_version'] == 1 and resource_source_successor['role'] == 'main-tooltip-resource-source-program-continuation'
            assert resource_source_successor['base_head'] == '8fe95564c981a9dd73605d27beaa0496824e8444'
            for key, value in dict(source_scope_only=True, historical_programs_executed=False,
                                   historical_packets_rewritten=False, theme_module_contract_changed=False,
                                   css_or_artifact_admission_granted=False, g11_claim='not-passed').items():
                assert resource_source_successor[key] == value
            assert [row['path'] for row in resource_source_successor['updates']] == [row['path'] for row in successor['updates']] + ['scripts/sass-spinner-snack-c04-source.mjs']
            for support in resource_source_successor['support']: member(support)
            source_image_successor = json.loads(member(dict(path='compatibility/rc/main-sass-graph-resource-source-programs-v2.json',
                sha256='e5a02ae6f0f4532dbc550e9e8e436fce69b9592dd81eb06a28ed1e8a689f1a98', bytes=6928)))
            assert source_image_successor['schema_version'] == 1 and source_image_successor['role'] == 'main-sass-graph-resource-source-program-continuation'
            assert source_image_successor['base_head'] == 'ecc1051cfb829f0b67ba9cb50e4b733d6684ebff'
            assert source_image_successor['previous_packet'] == _ref('compatibility/rc/main-tooltip-resource-source-programs-v1.json', resource_raw)
            assert [row['path'] for row in source_image_successor['updates']] == [row['path'] for row in successor['updates']]
            for key, value in dict(source_scope_only=True, historical_programs_executed=False,
                                   historical_packets_rewritten=False, theme_module_contract_changed=False,
                                   css_or_artifact_admission_granted=False, g11_claim='not-passed').items():
                assert source_image_successor[key] == value
            for support in source_image_successor['support']: member(support)
            form_path='compatibility/rc/current-main-sass-form-field-executable-source-v1.json';form_raw=current(form_path);assert (_hash(form_raw),len(form_raw))==('647204a1fa07e975e4a5548e1fa375f510743665cc6724203bc46d5555ba5604',22092);form_source_successor=json.loads(form_raw)
            assert form_source_successor['schema_version']==1 and form_source_successor['role']=='main-sass-form-field-executable-source-continuation' and form_source_successor['source_scope_only'] is True and form_source_successor['historical_programs_executed'] is False and form_source_successor['historical_packets_rewritten'] is False and form_source_successor['css_or_artifact_admission_granted'] is False and form_source_successor['g11_claim']=='not-passed'
            assert form_source_successor['parent']=='e819975bc28c4d3a7d05beb81f2eb1202448384f' and form_source_successor['commit']=='48e2448cc5ce3e6c7b1d6b53a3681bca655f7cd1'
            assert form_source_successor['previous_packet']==dict(path='compatibility/rc/main-sass-graph-resource-source-programs-v2.json',sha256='e5a02ae6f0f4532dbc550e9e8e436fce69b9592dd81eb06a28ed1e8a689f1a98',bytes=6928) and [r['path'] for r in form_source_successor['updates']]==[r['path'] for r in successor['updates']]
            assert [r['path'] for r in form_source_successor['support']]==['scripts/select-dialog-finite-source-v8.mjs','scripts/select_dialog_finite_source_successor_v8.py','compatibility/rc/parent-main-menu-animation-mode-source-v8.json','compatibility/rc/parent-main-select-escape-lifecycle-source-v8.json','scripts/main-sass-graph-successor-v2.mjs','scripts/main_sass_graph_successor_v2.py','scripts/stepper-current-peer-source-v6.mjs','scripts/stepper_current_peer_source_v6.py','compatibility/rc/current-main-form-field-source-successor-v1.json','compatibility/rc/current-main-sass-core-animation-export-v1.json','compatibility/rc/current-main-sass-protected-product-v1.json']
            env = dict(PATH=os.environ.get('PATH',''), LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')
            def git_form(*args):return subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',*args],cwd=root,env=env)
            assert git_form('rev-list','--parents','-n','1',form_source_successor['commit']).decode().strip()==form_source_successor['commit']+' '+form_source_successor['parent'];git_form('merge-base','--is-ancestor',form_source_successor['commit'],'HEAD')
            layout = json.loads(member(dict(path='compatibility/rc/current-main-select-layout-program-source-v1.json',
                sha256='177066a7ef155438b817401983c7793fb3986c79c5e6c1e5a8bdea02230abedb', bytes=6617)))
            assert layout['role'] == 'current-main-select-layout-program-source' and layout['line'] == 'main'
            expected_layout = ['scripts/select-dialog-finite-source-v8.mjs', 'scripts/select_dialog_finite_source_successor_v8.py',
                'scripts/current-sass-source.mjs', 'scripts/current_sass_source.py']
            peer = json.loads(member(dict(path='compatibility/rc/current-main-form-field-peer-state-programs-v1.json',
                sha256='a61bbfbbcb93ec2d046bf2e79b44d2d7e32999070cb8d95d9117f10a06bf34c4', bytes=3748)))
            assert peer['role'] == 'main-current-form-field-peer-state-programs' and peer['line'] == 'main'
            assert peer['source_only'] is True and peer['release_admission_granted'] is False
            peer_parent, peer_commit = peer['parent'], peer['commit']
            assert git_form('rev-list', '--parents', '-n', '1', peer_commit).decode().split() == [peer_commit, peer_parent]
            peer_programs = ['scripts/current-sass-source.mjs', 'scripts/current_sass_source.py',
                'scripts/main-sass-graph-successor-v2.mjs', 'scripts/main_sass_graph_successor_v2.py']
            peer_steps = {row['path']: row for row in peer['transitions'] if row['path'] in peer_programs}
            assert list(peer_steps) == peer_programs
            runtime = json.loads(member(dict(path='compatibility/rc/main-sass-current-runtime-source-readers-v1.json',
                sha256='f267463889fd131d36b09c3e248d46b97a4fbee8ce43e8bdb9f5562dd0210319', bytes=4476)))
            assert runtime['role'] == 'main-sass-current-runtime-source-readers' and runtime['line'] == 'main'
            assert runtime['source_only'] is True and runtime['artifact_or_audit_admission_granted'] is False
            assert [row['path'] for row in runtime['readers']] == peer_programs[:2] + ['scripts/sass_spinner_snack_bridge_admission.py']
            runtime_readers = {row['path']: row for row in runtime['readers']}
            label_readers=json.loads(member(dict(path='compatibility/rc/main-sass-form-field-label-current-runtime-source-v1.json',
                sha256='496478a2bf031a36dc2cddcced44a32400305a57ac3f3b2fa4a1c958462f7242',bytes=2453)))
            assert label_readers['schema_version'] == 1 and label_readers['line'] == 'main'
            assert label_readers['role'] == 'main Sass readers after the Form Field label repair'
            assert label_readers['source_only'] is True and label_readers['release_admission_granted'] is False
            assert [row['path'] for row in label_readers['readers']] == peer_programs
            for row in label_readers['readers']:
                path = row['path']
                prior = runtime_readers.get(path, dict(start=peer_steps[path]['after'],steps=[]))
                assert row['before'] == (prior['steps'][-1]['after'] if prior['steps'] else prior['start'])
                runtime_readers[path] = dict(start=prior['start'],steps=[*prior['steps'],row])
            dialog_readers = json.loads(member(dict(
                path='compatibility/rc/main-current-dialog-historical-sass-source-v1.json',
                sha256='86d5a0744850dea83c26fac3b0781dc3dce5953e86b6a4c6b4e3c7a1042abf28', bytes=3554)))
            assert dialog_readers['role'] == 'main current Dialog historical Sass source owners'
            assert dialog_readers['line'] == 'main' and dialog_readers['source_only'] is True
            assert dialog_readers['release_admission_granted'] is False
            for path in expected_layout:
                transition = next(row for row in dialog_readers['transitions'] if row['path'] == path)
                before, after = transition['before'], transition['after']
                prior = runtime_readers.get(path, dict(start=before, steps=[]))
                steps = prior['steps']
                assert before == (steps[-1]['after'] if steps else prior['start'])
                runtime_readers[path] = dict(start=prior['start'], steps=[*steps, dict(
                    parent=dialog_readers['parent'], commit=dialog_readers['commit'], before=before, after=after)])

            inert_readers = json.loads(member(dict(
                path='compatibility/rc/main-current-dialog-inert-sass-source-v1.json',
                sha256='75f048d398b336b9ce0e438ce30f1ece980bf49f22971f402b0e321c944d3688', bytes=2038)))
            assert inert_readers['schema_version'] == 1 and inert_readers['line'] == 'main'
            assert inert_readers['role'] == 'main current Dialog inert focus source owners'
            assert inert_readers['source_scope_only'] is True
            assert inert_readers['artifact_or_audit_admission_granted'] is False
            assert [row['path'] for row in inert_readers['transitions']] == [
                *expected_layout[2:], 'scripts/historical-contract-repair-source.mjs']
            assert [row['path'] for row in inert_readers['support']] == [
                'scripts/dialog-focus-finite-source-v7.mjs', 'scripts/dialog_focus_finite_source_successor_v7.py']
            for support in inert_readers['support']:
                path = support['path']
                assert _ref(path, git_form('show', inert_readers['commit'] + ':' + path)) == support
                member(support)
            for transition in inert_readers['transitions'][:2]:
                path, before, after = (transition[k] for k in ('path', 'before', 'after'))
                steps = runtime_readers[path]['steps']
                assert before == steps[-1]['after']
                steps.append(dict(parent=inert_readers['parent'], commit=inert_readers['commit'],
                                  before=before, after=after))

            select_readers = json.loads(member(dict(
                path='compatibility/rc/main-current-select-retained-source-review-v1.json',
                sha256='64246d9d51ad46174c68eaae5d5b4d1f789feabb4d963f017dcdf7fc113e718e', bytes=11642)))
            assert select_readers['line'] == 'main'
            assert select_readers['role'] == 'main current Select retained source reviews'
            assert select_readers['source_scope_only'] is True
            assert select_readers['artifact_or_audit_admission_granted'] is False
            select_step = select_readers['steps'][-1]
            for path in expected_layout:
                update = next(row for row in select_step['updates'] if row['path'] == path)
                steps = runtime_readers[path]['steps']
                assert update['before'] == steps[-1]['after']
                steps.append(dict(parent=select_step['parent'], commit=select_step['commit'],
                                  before=update['before'], after=update['after']))

            menu_readers = json.loads(member(dict(
                path='compatibility/rc/main-lazy-menu-sass-source-readers-v1.json',
                sha256='8f040d383e4414b94f898e0905dcd0e9383ddab4816cd6fd9a1d51fc4f8a8f63', bytes=2563)))
            assert menu_readers['schema_version'] == 1 and menu_readers['line'] == 'main'
            assert menu_readers['role'] == 'Sass source readers after the lazy Menu repair'
            assert menu_readers['source_scope_only'] is True and menu_readers['artifact_or_audit_admission_granted'] is False
            assert [step['path'] for step in menu_readers['programs']] == expected_layout
            for step in menu_readers['programs']:
                steps = runtime_readers[step['path']]['steps']
                assert step['before'] == steps[-1]['after']
                steps.append(dict(parent=step['source_parent'], commit=step['source_commit'],
                                  before=step['before'], after=step['after']))

            lifecycle = json.loads(member({"path": "compatibility/rc/main-lifecycle-source-readers-v1.json", "sha256": "58db1b6ed81f4604419b1825952b80d6ff80dcfb81a2c16fc2c22ee7b8184d00", "bytes": 6061}))
            assert lifecycle['line'] == 'main' and lifecycle['source_scope_only'] is True
            assert lifecycle['artifact_or_audit_admission_granted'] is False
            for step in lifecycle['programs']:
                if step['path'] in runtime_readers:
                    steps = runtime_readers[step['path']]['steps']
                    assert step['before'] == steps[-1]['after']
                    steps.append(dict(parent=step['source_parent'], commit=step['source_commit'],
                                      before=step['before'], after=step['after']))

            def current_runtime_reader(path, expected):
                if path not in runtime_readers:
                    return expected
                record = runtime_readers[path]
                assert record['start'] == expected
                for step in record['steps']:
                    assert step['before'] == expected
                    assert git_form('rev-list', '--parents', '-n', '1', step['commit']).decode().split() == [step['commit'], step['parent']]
                    assert _ref(path, git_form('show', step['parent'] + ':' + path)) == step['before']
                    assert _ref(path, git_form('show', step['commit'] + ':' + path)) == step['after']
                    expected = step['after']
                return expected
            for step in layout['transitions']:
                path, parent, commit = step['path'], step['source_parent'], step['source_commit']
                if path not in expected_layout:
                    continue
                assert git_form('rev-list', '--parents', '-n', '1', commit).decode().split() == [commit, parent]
                continuation = peer_steps.get(path)
                history = [commit, peer_commit] if continuation else [commit]
                history.extend(row['commit'] for row in runtime_readers.get(path, {}).get('steps', []))
                assert git_form('log', '--reverse', '--format=%H', parent + '..HEAD', '--', path).decode().splitlines() == history
                before, after = (git_form('show', revision + ':' + path) for revision in (parent, commit))
                transition = [_ref(path, before), _ref(path, after)]
                assert all(value == {key: step[side][key] for key in ('path', 'sha256', 'bytes')}
                           for value, side in zip(transition, ('before', 'after')))
                if continuation:
                    assert continuation['before'] == transition[1]
                else:
                    transition[1] = current_runtime_reader(path, transition[1])
                    member(transition[1])
                layout_programs[path] = transition
            assert list(layout_programs) == expected_layout
            for path, step in peer_steps.items():
                previous = layout_programs.get(path)
                if previous is None:
                    commits = [peer_commit, *[row['commit'] for row in runtime_readers.get(path, {}).get('steps', [])]]
                    assert git_form('log', '--format=%H', '--reverse', peer_parent + '..HEAD', '--', path).decode().splitlines() == commits
                before, after = (git_form('show', revision + ':' + path) for revision in (peer_parent, peer_commit))
                assert _ref(path, before) == step['before'] and _ref(path, after) == step['after']
                after_ref = current_runtime_reader(path, step['after'])
                member(after_ref)
                layout_programs[path] = [previous[0] if previous else step['before'], after_ref]
            for support in form_source_successor['support']:
                path = support['path']
                committed = git_form('show', form_source_successor['commit'] + ':' + path)
                assert _ref(path, committed) == support
                if path in layout_programs:
                    assert layout_programs[path][0] == support
                else:
                    assert current(path) == committed
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', resource_source_successor['base_head'], 'HEAD'], cwd=root, env=env)
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', source_image_successor['base_head'], 'HEAD'], cwd=root, env=env)
            for row in successor['updates']:
                before = subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',successor['source_parent']+':'+row['path']],cwd=root,env=env)
                assert _ref(row['path'],before)==row['before']
                cursor=0;parts=[]
                for edit in row['edits']:
                    assert set(edit)=={'offset','before','after'} and type(edit['offset']) is int and edit['offset']>=cursor
                    old=edit['before'].encode();after=edit['after'].encode();assert before[edit['offset']:edit['offset']+len(old)]==old
                    parts.extend((before[cursor:edit['offset']],after));cursor=edit['offset']+len(old)
                after=b''.join([*parts,before[cursor:]])
                assert _ref(row['path'],after)==row['after']
                next_update=next(item for item in select_successor['updates'] if item['path']==row['path']);assert next_update['before']==row['after'];at=0;next_parts=[]
                for edit in next_update['edits']:
                    assert set(edit)=={'offset','before','after'} and type(edit['offset']) is int and edit['offset']>=at
                    old=edit['before'].encode();value=edit['after'].encode();assert after[edit['offset']:edit['offset']+len(old)]==old
                    next_parts.extend((after[at:edit['offset']],value));at=edit['offset']+len(old)
                physical_after=b''.join([*next_parts,after[at:]])
                assert _ref(row['path'],physical_after)==next_update['after']
                end=next(item for item in domain_successor['updates'] if item['path']==row['path']);assert end['before']==next_update['after'];at=0;parts=[]
                for edit in end['edits']:
                    assert set(edit)=={'offset','before','after'} and type(edit['offset']) is int and edit['offset']>=at
                    old=edit['before'].encode();assert physical_after[edit['offset']:edit['offset']+len(old)]==old;parts.extend((physical_after[at:edit['offset']],edit['after'].encode()));at=edit['offset']+len(old)
                final=b''.join([*parts,physical_after[at:]]);assert _ref(row['path'],final)==end['after']
                updated, expected = final, end['after']
                for continuation in (resource_source_successor, source_image_successor):
                    resource = next(item for item in continuation['updates'] if item['path'] == row['path'])
                    assert resource['before'] == expected; cursor_resource = 0; resource_parts = []
                    committed = subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
                                                         'show', continuation['base_head'] + ':' + row['path']], cwd=root, env=env)
                    assert committed == updated
                    for edit in resource['edits']:
                        assert set(edit) == {'offset', 'before', 'after'}
                        assert type(edit['offset']) is int and cursor_resource <= edit['offset'] <= len(updated)
                        old = edit['before'].encode(); assert updated[edit['offset']:edit['offset'] + len(old)] == old
                        resource_parts.extend((updated[cursor_resource:edit['offset']], edit['after'].encode())); cursor_resource = edit['offset'] + len(old)
                    updated = b''.join([*resource_parts, updated[cursor_resource:]])
                    assert _ref(row['path'], updated) == resource['after']; expected = resource['after']
                form=next(item for item in form_source_successor['updates'] if item['path']==row['path']);assert form['before']==expected and git_form('show',form_source_successor['parent']+':'+row['path'])==updated;at=0;parts=[]
                for edit in form['edits']:
                    assert set(edit)=={'offset','before','after'} and type(edit['offset']) is int and at<=edit['offset']<=len(updated);old=edit['before'].encode();assert updated[edit['offset']:edit['offset']+len(old)]==old;parts.extend((updated[at:edit['offset']],edit['after'].encode()));at=edit['offset']+len(old)
                updated=b''.join(parts+[updated[at:]]);assert _ref(row['path'],updated)==form['after'] and git_form('show',form_source_successor['commit']+':'+row['path'])==updated
                if row['path'] in layout_programs:
                    assert layout_programs[row['path']][0] == form['after']
                else:
                    assert current(row['path']) == updated
        for path, sha256, size in PINS:
            update = next((row for row in form_source_successor['updates'] if row['path']==path),None) if form_source_successor else None
            if path in layout_programs:
                member(layout_programs[path][1])
            else:
                expected = update['after'] if update else dict(path=path, sha256=sha256, bytes=size)
                member(current_runtime_reader(path, expected) if main else expected)
        packet, current_packet = json.loads(current(INPUTS)), json.loads(current(SOURCE_INPUTS))
        source_context = CurrentSassSource(root, read=current)
        line, branch = source_context.line, packet['branches'][source_context.line]
        assert main == (line == 'main')
        for key in ('oracle', 'catalog', 'provenance', 'reference_lock', 'source_subject', 'source_packet'):
            member(packet[key])
        for r in packet['compiler_inputs']:
            member(r)
        member(branch['observation'])
        base = json.loads(current(packet['source_packet']['path']))
        sixth = json.loads(current(SIXTH_PACKET))
        canonical_source = dict(source_subject=layout_programs[form_source_successor['updates'][0]['path']][1] if main else dict(path=PINS[0][0], sha256=PINS[0][1], bytes=PINS[0][2]),
            source_packet=dict(path=SOURCE_INPUTS, sha256=PINS[2][1], bytes=PINS[2][2]),
            source_modules=[r['current'] for r in base['branches'][line]['modules'] + current_packet['additional_modules']] + [json.loads(current('compatibility/rc/current-sass-stepper-current-peer-source-inputs-v4.json'))['transition']['after'] if main else sixth['branches'][line]['reviewed_after']] + ([json.loads(current('compatibility/rc/current-main-strong-focus-source-v1.json'))['after']] + [dict(path=r['path'],sha256=r['after']['sha256'],bytes=r['after']['bytes']) for r in json.loads(current('compatibility/rc/current-main-form-field-source-successor-v1.json'))['transitions']] if main else []))
        if main:
            canonical_source['source_modules'].extend(json.loads(member({"path": "compatibility/rc/main-lifecycle-theme-modules-v1.json", "sha256": "d6b48b66cf255b6b6290286b322d2a6c2bc411c15b1cd753a7d976c024576998", "bytes": 1476})))
        assert source_context.descriptor == canonical_source
        oracle, catalog, provenance, lock = [json.loads(current(packet[k]['path'])) for k in ('oracle', 'catalog', 'provenance', 'reference_lock')]
        assert branch['compiler'] == provenance['sass_info']
        assert tuple(r['case_id'] for r in branch['cases']) == SPINNER_SNACK_BRIDGE_CASES
        successors, current_sets = source_context.source_set_successors, source_context.source_sets
        transitions = {r['path']: r['current'] for r in source_context.transitions}
        assert len(successors) == len(branch['source_sets']) == len(current_sets)
        assert len({r['historical_sha256'] for r in successors}) == len(successors)
        assert len({r['current_sha256'] for r in successors}) == len(successors)
        set_keys = {}
        for historical, rows in branch['source_sets'].items():
            assert _set_hash(rows) == historical
            expected = []
            for r in rows:
                changed = transitions.get('projects/ngx-material-legacy/' + r['path']) if r['root'] == 0 else None
                expected.append(dict(r, sha256=changed['sha256'], bytes=changed['bytes']) if changed else dict(r))
            current_hash = _set_hash(expected)
            assert next(r for r in successors if r['historical_sha256'] == historical) == dict(historical_sha256=historical, current_sha256=current_hash)
            assert current_sets[current_hash] == expected
            _sources(expected)
            set_keys[historical] = current_hash
            for r in expected:
                member(dict(path=('projects/ngx-material-legacy/', 'node_modules/@angular/material/', 'node_modules/@angular/cdk/')[r['root']] + r['path'], sha256=r['sha256'], bytes=r['bytes']))
        for r in branch['cases']:
            default = r['case_id'].startswith('mixin-css/')
            setup = oracle['standard_theme'] if default else catalog['setup']
            assert _hash(setup) == r['setup_sha256']
            assert _hash("@use '__entry__' as m;\n" + setup + '\n' + r['call'] + '\n') == r['program_sha256']
            if default:
                assert oracle['members']['mixins'][r['mixin']]['invocation']['css_sha256'] == r['original_sha256']
            else:
                p = next(p for p in catalog['cases'] if p['case_id'] == r['case_id'])
                assert all(p[k] == r[k] for k in ('mixin', 'variant', 'call'))
            assert r['source_set_sha256'] in set_keys
        guard = dict(active=False, nested=False)
        def assert_current():
            if guard['active']:
                guard['nested']=True
                raise AssertionError('reentrant spinner/snack source guard')
            guard['active']=True;guard['nested']=False
            try:
                source_context.assert_current()
                for r in list(bound.values()):
                    member(r)
                assert not guard['nested'], 'nested spinner/snack source attempt'
                assert_physical()
            finally:
                guard['active']=False
        descriptor = _plain(dict(contract=SPINNER_SNACK_BRIDGE_CONTRACT, source_line=line, **canonical_source, compiler_inputs=packet['compiler_inputs']))
        _STATES[self] = dict(root=root, source_context=source_context, line=line, packet=packet, branch=branch,
            set_keys=set_keys, current_sets=current_sets, successors=successors, bound=bound, descriptor=descriptor,
            oracle=oracle, catalog=catalog, provenance=provenance, lock=lock, assert_current=assert_current, assert_physical=assert_physical)
        assert_current()

    @property
    def line(self): return _STATES[self]['line']

    @property
    def root(self): return _STATES[self]['root']

    @property
    def bound(self): return copy.deepcopy(list(_STATES[self]['bound'].values()))

    @property
    def descriptor(self): return copy.deepcopy(_STATES[self]['descriptor'])

    @property
    def source_sets(self): return copy.deepcopy(_STATES[self]['current_sets'])

    @property
    def source_set_successors(self): return copy.deepcopy(_STATES[self]['successors'])

    def assert_current(self): _STATES[self]['assert_current']()


def current_spinner_snack_assertion_ok(*, context, body, active, invocation):
    try:
        assert type(context) is CurrentSpinnerSnackContract and context in _STATES
        s = _STATES[context]
        snapshot = _plain(dict(body=body, active=active, invocation=invocation))
        b, a, invocation_value = snapshot['body'], snapshot['active'], snapshot['invocation']
        row = next(r for r in s['branch']['cases'] if r['case_id'] == b['case_id'])
        envelope = dict(kind='assertion', check_id='sass-seal', group='sass-api-and-values', result='pass', exit_code=0,
            line=s['line'], run_id=a['manifest']['run_id'], invocation_id=invocation_value, binding=a['binding'], mutation_rejected=True, error=None)
        assert all(type(b.get(k)) is type(v) and b.get(k) == v for k, v in envelope.items())
        assert a['binding']['source_line'] == a['manifest']['source']['line'] == s['line']
        assert a['binding']['run_id'] == a['manifest']['run_id'] and type(a['manifest']['run_id']) is str and a['manifest']['run_id']
        assert type(invocation_value) is str and invocation_value
        for key, name in [('source_commit', 'commit'), ('source_tree', 'git_tree_sha'), ('source_content_sha256', 'content_sha256')]:
            assert a['binding'][key] == a['manifest']['source'][name]
            assert re.fullmatch('[0-9a-f]{64}' if key == 'source_content_sha256' else '[0-9a-f]{40}', a['binding'][key])
        assert a['binding']['artifacts_sha256'] == _hash(json.dumps(a['manifest']['artifacts'], sort_keys=True, separators=(',', ':'), allow_nan=False))
        libraries = [r for r in a['manifest']['artifacts'] if r['id'] == 'library']
        assert len(libraries) == 1 and re.fullmatch('[0-9a-f]{64}', libraries[0]['sha256'])
        assert b['tarball_sha256'] == libraries[0]['sha256'] and b['comparison'] == SPINNER_SNACK_BRIDGE_CONTRACT
        assert all(b[k] == row[k] for k in ('call', 'mixin', 'variant'))
        default = b['case_id'].startswith('mixin-css/')
        packet = s['packet']
        identity = dict(material_version='16.2.14', material_manifest_sha256=s['provenance']['isolated_environment']['material_manifest_sha256'],
            lock_sha256=packet['reference_lock']['sha256'], material_integrity=s['lock']['packages']['node_modules/@angular/material']['integrity'],
            catalog=packet['oracle' if default else 'catalog']['path'], catalog_sha256=packet['oracle' if default else 'catalog']['sha256'],
            expected_source='untouched-installed-material16', candidate_source='packed-facade', sass_version=s['branch']['compiler'])
        assert b['identity'] == identity and b['current_spinner_snack_bridge'] == s['descriptor']
        assert b['expected']['program_sha256'] == b['actual']['program_sha256'] == row['program_sha256']
        _sources(b['expected']['sources'])
        assert all(r['root'] == 0 for r in b['expected']['sources'])
        assert dict(root=0, **s['catalog']['original_entry_identity']) in b['expected']['sources']
        _sources(b['actual']['sources'])
        assert sorted(b['actual']['sources'], key=lambda r: (r['root'], r['path'])) == s['current_sets'][s['set_keys'][row['source_set_sha256']]]
        assert 'line' not in b['actual'] or b['actual']['line'] == s['line']
        assert 'sass_version' not in b['actual'] or b['actual']['sass_version'] == s['branch']['compiler']
        assert spinner_snack_bridge_results_match(case_id=b['case_id'], line=s['line'], original=b['expected'], actual=b['actual'])
        assert all(k not in b for k in ('current_companion', 'current_peer_alias', 'current_infrastructure'))
        wrong = b['actual']['css'] + '\n.wrong-nonempty-mixin { color: red; }\n'
        assert b['mutation'] == dict(css=wrong, css_sha256=_hash(wrong), css_bytes=len(wrong.encode()))
        s['assert_current']()
        assert _plain(dict(body=body, active=active, invocation=invocation)) == snapshot
        s['assert_physical']()
        return True
    except (AssertionError, KeyError, TypeError, ValueError, OSError, StopIteration, RecursionError):
        return False
