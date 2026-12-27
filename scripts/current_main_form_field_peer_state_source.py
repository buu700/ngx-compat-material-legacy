# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Authenticate the current main Form Field source against its reviewed Git edit."""
import hashlib
import json
import os
from pathlib import Path
import subprocess

SELF = 'scripts/current_main_form_field_peer_state_source.py'
JS_READER = {
    'path': 'scripts/current-main-form-field-peer-state-source.mjs',
    'sha256': '5ee55f91220ad6c2cd1a864310f67f81c9add066253cf785bebdc2e1e1f14cec',
    'bytes': 7995,
}
PACKET = {
    'path': 'compatibility/rc/current-main-form-field-peer-state-source-v1.json',
    'sha256': 'eb60d2315581378f403773c217e85139f6b021424a67d3623bbb63cec8a3125b',
    'bytes': 6316,
}
LABEL_SOURCE = {
    'path': 'compatibility/rc/current-main-form-field-label-lifetime-source-v1.json',
    'sha256': '41bfe05abd0b264d32c95c667bb039413804227e3a9e3e48c83633df90e2910c',
    'bytes': 1723,
}
PARENT = 'adac06a848dae9e39412f6f321b70379b555c7d1'
COMMIT = 'fb4395c867538ab9bbe01c4b7eaf00b77008d49a'
SOURCES = [
    'projects/ngx-material-legacy/legacy-form-field/form-field.ts',
    'projects/ngx-material-legacy/legacy-form-field/form-field.html',
]
CONTROL_SOURCE = {
    'parent': '656409dc465f24ab15d09149ddf6480b78b25254',
    'commit': '21fc54a5bad48d416edd8bfbbae4f1c92088ee77',
    'changed': [
        SOURCES[0],
        'tests/form-field-control-replacement/README.md',
        'tests/form-field-control-replacement/fixture.ts',
        'tests/form-field-control-replacement/run.mjs',
    ],
    'after': {
        'path': SOURCES[0],
        'sha256': 'baf35eff18c74ab8e66b5ee19ef446394b24093d248db5888d042e8ce4dc6687',
        'bytes': 30233,
        'git_blob': 'f74303f683d447702f5ce319cbe9584f2253f367',
    },
    'edits': [{
        'offset': 15877,
        'before': '',
        'after': '      // The OnPush template also reads the label identity and empty state from the control.\n'
                 '      this._changeDetectorRef.markForCheck();\n',
    }],
}
_IMAGE = Path(__file__).read_bytes()


def current_main_form_field_peer_state_source(root):
    if not __debug__:
        raise RuntimeError('optimized Python cannot authenticate Form Field source')
    root = Path(root).absolute()
    assert root.is_dir() and not root.is_symlink()

    def physical(path):
        current = root
        for part in path.split('/'):
            assert part and part not in ('.', '..') and '\\' not in part
            current /= part
            assert not current.is_symlink()
        assert current.is_file()
        return current.read_bytes()

    def ref(path, data):
        return {'path': path, 'sha256': hashlib.sha256(data).hexdigest(), 'bytes': len(data)}

    def git_ref(path, data):
        git_blob = hashlib.sha1(b'blob ' + str(len(data)).encode() + b'\0' + data).hexdigest()
        return {**ref(path, data), 'git_blob': git_blob}

    packet_bytes = physical(PACKET['path'])
    assert ref(PACKET['path'], packet_bytes) == PACKET
    packet = json.loads(packet_bytes)
    assert packet['schema_version'] == 1
    assert packet['role'] == 'finite-current-main-form-field-peer-state-source'
    assert packet['line'] == 'main'
    assert packet['source_only'] is True
    assert packet['historical_programs_executed'] is False
    assert packet['release_admission_granted'] is False
    assert packet['g11_claim'] == 'not-passed'
    assert (packet['parent'], packet['commit']) == (PARENT, COMMIT)
    assert [row['path'] for row in packet['transitions']] == SOURCES

    env = {name: value for name, value in os.environ.items() if not name.startswith('GIT_')}
    env.update(GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1', GIT_TERMINAL_PROMPT='0',
               GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null')

    def git(*args):
        return subprocess.check_output(
            ['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0', *args],
            cwd=root, env=env)

    assert git('rev-list', '--parents', '-n', '1', COMMIT).decode().split() == [COMMIT, PARENT]
    git('merge-base', '--is-ancestor', COMMIT, 'HEAD')
    def verify_edits(edits, before, after):
        cursor = 0
        chunks = []
        for edit in edits:
            offset = edit['offset']
            deleted = edit['before'].encode()
            inserted = edit['after'].encode()
            assert type(offset) is int and cursor <= offset <= len(before)
            assert deleted != inserted and before[offset:offset + len(deleted)] == deleted
            chunks.extend((before[cursor:offset], inserted))
            cursor = offset + len(deleted)
        assert b''.join([*chunks, before[cursor:]]) == after

    bound = [dict(PACKET), dict(JS_READER), ref(SELF, _IMAGE)]
    transitions = {}
    for row in packet['transitions']:
        path = row['path']
        before = git('show', PARENT + ':' + path)
        after = git('show', COMMIT + ':' + path)
        assert git_ref(path, before) == row['before']
        assert git_ref(path, after) == row['after']
        verify_edits(row['edits'], before, after)
        transitions[path] = {'before': ref(path, before), 'after': ref(path, after)}
        bound.append(ref(path, after))

    if (root / LABEL_SOURCE['path']).exists():
        raw = physical(LABEL_SOURCE['path'])
        assert ref(LABEL_SOURCE['path'], raw) == LABEL_SOURCE
        label = json.loads(raw)
        assert label['schema_version'] == 1 and label['line'] == 'main'
        assert label['role'] == 'finite-current-main-form-field-label-lifetime-source'
        assert label['source_only'] is True and label['release_admission_granted'] is False
        assert label['previous'] == PACKET
        parent, commit = label['parent'], label['commit']
        assert (parent, commit) == ('783944041ed607e2c50d3aa9d9da08acb1fe64ea', 'ddc0f75cf2fcd47845529cb29b39e7b6d9225177')
        field = SOURCES[0]
        step = label['transition']
        assert step['path'] == field and len(step['edits']) == 2
        assert git('rev-list', '--parents', '-n', '1', commit).decode().split() == [commit, parent]
        git('merge-base', '--is-ancestor', COMMIT, parent)
        git('merge-base', '--is-ancestor', commit, 'HEAD')
        assert git('diff', '--name-only', '--no-renames', parent, commit).decode().strip() == field
        assert git('log', '--format=%H', parent + '..HEAD', '--', field).decode().split() == [
            CONTROL_SOURCE['commit'], commit]
        before = git('show', parent + ':' + field)
        after = git('show', commit + ':' + field)
        assert ref(field, before) == transitions[field]['after']
        assert git_ref(field, before) == step['before'] and git_ref(field, after) == step['after']
        verify_edits(step['edits'], before, after)

        control_parent, control_commit = CONTROL_SOURCE['parent'], CONTROL_SOURCE['commit']
        assert git('rev-list', '--parents', '-n', '1', control_commit).decode().split() == [
            control_commit, control_parent]
        git('merge-base', '--is-ancestor', commit, control_parent)
        git('merge-base', '--is-ancestor', control_commit, 'HEAD')
        assert git('diff', '--name-only', '--no-renames', control_parent,
                   control_commit).decode().splitlines() == CONTROL_SOURCE['changed']
        control_before = git('show', control_parent + ':' + field)
        control_after = git('show', control_commit + ':' + field)
        assert git_ref(field, control_before) == step['after']
        assert git_ref(field, control_after) == CONTROL_SOURCE['after']
        verify_edits(CONTROL_SOURCE['edits'], control_before, control_after)
        index, = (i for i, item in enumerate(bound) if item['path'] == field)
        bound[index] = ref(field, control_after)
        bound.append(dict(LABEL_SOURCE))

    for row in bound:
        assert ref(row['path'], physical(row['path'])) == row
    return bound, transitions
