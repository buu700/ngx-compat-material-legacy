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
INPUTS = 'compatibility/rc/current-sass-source-inputs-v2.json'
INPUTS_SHA = '46e1c8e8657880c1168010c8ec1b5967cbb4aa4c289a4d9b9ae29e3b2182b0a9'
SOURCE_JS = dict(path='scripts/current-sass-source.mjs', sha256='59ca190d7724516e6fe1104bb772d5b9da21651b02abc8bb818f8833e269d958', bytes=22938)
ADDITIONAL = ['projects/ngx-material-legacy/styles/checkbox/_checkbox-theme.scss',
              'projects/ngx-material-legacy/styles/button/_button-theme.scss',
              'projects/ngx-material-legacy/styles/card/_card-theme.scss']
CARD = ADDITIONAL[2]
# Exact committed edits to census members outside the Stepper helper's Sass source set.
TEMPLATE_CONTINUATIONS = {'21.x': [
    {'path': 'projects/ngx-material-legacy/legacy-menu/menu.html',
     'source_parent': 'aaaddf3f182b920edaddc3f9ccd4e519e8714fdd', 'source_commit': '95f6d9d27e0663cc540f237e0c0241904ca7b83f',
     'before': {'sha256': 'c0de05010295b38649dec59fa3c54b9aa6dc4c88f20d18ea78053e0f7e102a47', 'bytes': 710, 'git_blob': 'af381c279eafb55d2b1ac5fd436ee540bc4b13db'},
     'current': {'sha256': 'e01a5ddacdeb3f2b5f3de1cd16d8e4853bf9ab568990cf598e5b2b8e3f7a2da2', 'bytes': 762, 'git_blob': '4cd81e797964d13291326b4cccf27773da4d6c20'}},
], 'main': []}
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


def _assert_template_continuations(root, rows):
    env = dict(PATH=os.environ.get('PATH', ''), LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null',
               GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')
    for row in rows:
        for commit, expected in ((row['source_parent'], row['before']), (row['source_commit'], row['current'])):
            assert re.fullmatch('[0-9a-f]{40}', commit)
            raw = subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
                                           'show', commit + ':' + _safe(row['path'])], cwd=root, env=env)
            blob = hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest()
            assert dict(sha256=_hash(raw), bytes=len(raw), git_blob=blob) == expected, 'changed committed template image ' + row['path']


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
        def assert_physical():
            for row in bound.values():
                assert _ref(row['path'], _physical(root, row['path'])) == row, 'changed final physical source ' + row['path']
            product.assert_physical()
            focus.assert_physical()
            sixth.assert_physical()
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
        # One lookup only: the caller still compares the returned identity with physical bytes.
        def continuation(ref):
            row = continued.get(ref['path'])
            if row is None:
                return None
            selected = next((value for value in (row['before'], row['current']) if value['sha256'] == ref['sha256']), None)
            assert selected is not None, 'unknown continued source hash ' + ref['path']
            assert 'bytes' not in ref or ref['bytes'] == selected['bytes']
            return dict(path=row['path'], sha256=row['current']['sha256'], bytes=row['current']['bytes'])
        def member(row):
            row = sixth.qualify(row) or continuation(row) or focus.qualify(row) or product.qualify(row) or row
            raw = current(row['path'])
            assert _hash(raw) == row['sha256'] and len(raw) == row['bytes'], 'changed current Sass source ' + row['path']
            return raw
        initial_version = json.loads(_physical(root, 'projects/ngx-material-legacy/package.json'))['version']
        initial_line = '21.x' if initial_version.startswith('21.') else 'main' if initial_version.startswith('22.') else None
        product = SelectDialogFiniteSourceV4(root, read=read, line=initial_line)
        Focus = _verified_helper(root, 'scripts/dialog_focus_finite_source_successor_v5.py',
                                 'd2a99c3669dfa712c09ad42f19b8248a61cf959969872a4951384510c9e4b39b', 'DialogFocusFiniteSourceV5')
        Sixth = _verified_helper(root, 'scripts/stepper_sixth_source.py',
                                 'de0479bdd073d139c3a791590c25062a08068251e46a3b5965566b1089b021b6', 'StepperSixthSource')
        focus = Focus(root, read=read, line=initial_line)
        sixth = Sixth(root, read=read)
        _assert_template_continuations(root, TEMPLATE_CONTINUATIONS[sixth.line])
        continuations = sixth.continuations + copy.deepcopy(TEMPLATE_CONTINUATIONS[sixth.line])
        continued = {row['path']: row for row in continuations}
        assert len(continued) == len(continuations)
        for owner in (product, focus, sixth):
            for row in owner.bound:
                if row['path'] in bound:
                    assert bound[row['path']] == row
                else:
                    bound[row['path']] = dict(row)
        assert current(SELF) == _IMAGE
        member(SOURCE_JS)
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
        assert not any(row['path'] in changes or row['path'] in {value['path'] for value in source['modules']} for row in continuations)
        for row in source['inputs']:
            member(changes[row['path']]['current'] if row['path'] in changes else row)
        member(source['semantic_receipt'])
        for row in source['unchanged_owned_sass_before_inputs']:
            actual = member(changes[row['path']]['current'] if row['path'] in changes else row)
            if row['path'] in changes:
                continue
            if row['path'] in continued:
                assert _hash(historical[row['path']]) == continued[row['path']]['before']['sha256']
            else:
                assert actual == historical[row['path']]
        for row in protected_packet['branches'][line]['protected_inputs']:
            member(row)
        graph = next(row for row in census['lines'] if row['line'] == line)
        assert len(graph['non_target_owned_style_template_graph']) == graph['non_target_graph_count']
        assert graph['non_target_graph_count'] == branch['historical_non_target_graph_count']
        assert branch['current_non_target_graph_count'] == graph['non_target_graph_count'] - 1
        assert [row for row in graph['non_target_owned_style_template_graph'] if row['path'] == CARD] == [changes[CARD]['before']]
        for row in graph['non_target_owned_style_template_graph']:
            member(changes[CARD]['current'] if row['path'] == CARD else row)
        transitions = [dict(path=row['path'], before=row['before'], current=row['current']) for row in source['modules'] + packet['additional_modules']] + [sixth_transition]
        for row in transitions:
            member(row['current'])
        # Every continued path must be a member of the retained census, compared above with its physical bytes.
        for row in continuations:
            members = [value for value in graph['non_target_owned_style_template_graph'] if value['path'] == row['path']]
            assert len(members) == 1, 'continued source outside the census ' + row['path']
            assert members[0]['sha256'] == row['before']['sha256']
            member(dict(path=row['path'], sha256=row['current']['sha256'], bytes=row['current']['bytes']))
        source_sets, source_set_successors = {}, []
        for key, rows in css['branches'][line]['source_sets'].items():
            assert _hash(json.dumps(rows, separators=(',', ':')).encode()) == key
            reviewed_rows = []
            for row in rows:
                changed = changes.get('projects/ngx-material-legacy/' + row['path']) if row['root'] == 0 else None
                reviewed_rows.append(dict(row, sha256=changed['current']['sha256'], bytes=changed['current']['bytes']) if changed else dict(row))
            sixth_set = sixth.source_set
            assert key == sixth_set['historical_sha256']
            assert _hash(json.dumps(reviewed_rows, separators=(',', ':')).encode()) == sixth_set['v3_current_sha256']
            assert reviewed_rows == sixth_set['rows']
            # Continue the retained six-module set through the exact later theme edits.
            current_rows = []
            for row in reviewed_rows:
                following = continued.get('projects/ngx-material-legacy/' + row['path']) if row['root'] == 0 else None
                current_rows.append(dict(row, sha256=following['current']['sha256'], bytes=following['current']['bytes']) if following else dict(row))
            current_hash = _hash(json.dumps(current_rows, separators=(',', ':')).encode())
            assert current_hash == sixth_set['current_sha256']
            assert current_rows == sixth_set['current_rows']
            source_sets[current_hash] = current_rows
            source_set_successors.append(dict(historical_sha256=key, current_sha256=current_hash))
        def assert_current():
            for row in list(bound.values()):
                member(row)
            assert_physical()
        descriptor = dict(source_subject=dict(SOURCE_JS), source_packet=_ref(INPUTS, raw), source_modules=[row['current'] for row in transitions])
        _STATES[self] = dict(root=root, line=line, bound=bound, transitions=transitions, continuations=continuations, source_sets=source_sets, source_set_successors=source_set_successors,
                             descriptor=descriptor, historical=historical, assert_current=assert_current, assert_physical=assert_physical)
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
    def continuations(self):
        return copy.deepcopy(_STATES[self]['continuations'])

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
        row = next((row for row in state['transitions'] + state['continuations'] if row['path'] == original['path']), None)
        if row is None:
            return None
        selected = next((value for value in (row['before'], row['current']) if value['sha256'] == original['sha256']), None)
        assert selected is not None, 'unknown owned source hash'
        assert 'bytes' not in original or original['bytes'] == selected['bytes']
        state['assert_current']()
        assert _metadata(incoming) == original, 'source reference mutated'
        result = dict(path=row['path'], sha256=row['current']['sha256'])
        if 'bytes' in original:
            result['bytes'] = row['current']['bytes']
        state['assert_physical']()
        return result

    def assert_historical_source(self, path, expected):
        state = _STATES[self]
        row = next(row for row in state['transitions'] if row['path'] == _safe(path))
        assert type(expected) in (str, bytes)
        raw = expected.encode() if type(expected) is str else expected
        assert raw == state['historical'][path] and _hash(raw) == row['before']['sha256']
        state['assert_current']()
        state['assert_physical']()
        return dict(path=path, before_sha256=row['before']['sha256'], current_sha256=row['current']['sha256'],
                    exact_historical_comparison=True, current_physical_source_guarded=True)
