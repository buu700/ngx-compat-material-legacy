# @license
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Independent reverse qualification of the exact spec and seven reader hooks."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
from sass_wrapper_notice_refs import qualified_notice_reference, notice_prior_bytes
from dialog_title_reader_refs import qualified_title_reader_reference

SPEC = 'projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts'
CODE = ('scripts/upstream-rules-js-build-admission.mjs', 'scripts/autocomplete-landscape-source-judgment.mjs',
        'scripts/upstream-testing-api-21x-admission.mjs', 'scripts/packed-product-source-recovery.mjs', 'scripts/packed-cva-source-requalification.mjs', 'scripts/dialog-portal-failure-recovery.mjs', 'scripts/snack-dom-source-context.mjs')
sha = lambda raw: hashlib.sha256(raw).hexdigest()
CURRENT_MAIN_SUPPORT = {
    'package.json': ('61a560a7a15d1e1eb165fb19f0357a4f4d8b8c18',
                     '90ce2f7b0d8ab5e45193babb33648235db0cd230594624f753b88a8a8961db7b'),
    'toolchain-lock.json': ('61a560a7a15d1e1eb165fb19f0357a4f4d8b8c18',
                            '5804ec771626fb339366bcbcbd9e85c5c26bf0f7cd23c625776319cfd1a6ce3e'),
    'testing/legacy-runner/build.mjs': ('c72d88c74944463d1fea960ae718fb30944818c9',
                                        'd2ad861fa584e7d0ba57aab60101cef46dfe2be5828f0f3df1dc8cd0e3bebb94'),
    'scripts/autocomplete-selection-spec-subject.mjs': ('b9a6c99ed3f30ae065e0c775abaa095976f0ced1',
                                                        'bddbbb49437fb24686cbf55a49504d01c6669b604dc0a14ba41712bc47d68906'),
}


def _line(root):
    return '21.x' if json.loads((root / 'projects/ngx-material-legacy/package.json').read_bytes())['version'].startswith('21.') else 'main'


def _git(root, parent, path):
    env = {**os.environ, 'GIT_NO_LAZY_FETCH': '1', 'GIT_NO_REPLACE_OBJECTS': '1'}
    for key in ('GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR', 'GIT_OBJECT_DIRECTORY', 'GIT_ALTERNATE_OBJECT_DIRECTORIES'):
        env.pop(key, None)
    return subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
                                    'show', parent + ':' + path], cwd=root, env=env)

def current_selection_transition(root, path):
    if _line(root) != 'main':
        return None
    packet_path = 'compatibility/rc/main-retained-selection-metadata-context-v2.json'
    raw = (root / packet_path).read_bytes()
    assert sha(raw) == '78f1369c883b6dd8f505878ff557e07d8cacc9108274cb7d153564c6d6cb8147'
    packet = json.loads(raw)
    assert packet['line'] == 'main' and packet['role'] == 'retained-selection-current-metadata-source-successor'
    assert packet['source_only'] is True and packet['artifact_or_audit_admission_granted'] is False
    rows = [row for row in packet['transitions'] if row['before']['path'] == path]
    if not rows:
        return None
    assert len(rows) == 1
    row = rows[0]
    base = '92ee0d1cd06a939ed21d790d542fdfeae808c746'
    endpoint = packet['source_commit']
    def git(*args):
        return subprocess.check_output(['git', '--no-replace-objects', *args], cwd=root, text=True).strip()
    assert git('rev-parse', endpoint + '^{tree}') == packet['source_tree']
    git('merge-base', '--is-ancestor', base, endpoint)
    git('merge-base', '--is-ancestor', endpoint, 'HEAD')
    assert git('log', '--format=%H', '--reverse', base + '..HEAD', '--', path).splitlines() == row['commits']
    for revision, label in ((base, 'before'), (endpoint, 'after')):
        ref = row[label]
        assert ref['path'] == path
        git_bytes = _git(root, revision, path)
        assert (sha(git_bytes), len(git_bytes)) == (ref['sha256'], ref['bytes'])
        if label == 'after':
            assert git_bytes == (root / path).read_bytes()
    return row


def _landscape_program(root, path):
    packet_path = 'compatibility/rc/main-retained-landscape-program-source-v1.json'
    raw = (root / packet_path).read_bytes()
    assert sha(raw) == '3e0db22fc8764f8b82afeb5f99251cc6f86ebe0f7cf49a4906730041e63a3354'
    packet = json.loads(raw)
    assert packet['role'] == 'finite-main-retained-landscape-program-source'
    assert packet['source_scope_only'] is True and packet['artifact_or_audit_admission_granted'] is False
    row = next(item for item in packet['updates'] if item['path'] == path)
    before = _git(root, row['before_commit'], path)
    assert (sha(before),len(before)) == (row['before']['sha256'],row['before']['bytes'])
    parts, cursor = [], 0
    for edit in row['edits']:
        offset, previous = edit['offset'], edit['before'].encode()
        assert cursor <= offset <= len(before) and before[offset:offset+len(previous)] == previous
        parts.extend((before[cursor:offset], edit['after'].encode()))
        cursor = offset+len(previous)
    parts.append(before[cursor:])
    live = b''.join(parts)
    assert (sha(live),len(live)) == (row['after']['sha256'],row['after']['bytes'])
    if path == 'tests/autocomplete_landscape_probe.mjs':
        assert live == _git(root, packet['base_head'], path) == (root / path).read_bytes()
        return before, row['after'], row['after']
    assert live == _git(root, '71a9e6ff0f215d8093423071c11d68f891b60ccf', path)
    current = _git(root, '5728a8a4495fff4ce7347ddc4477dd8388a7407d', path)
    assert sha(current) == 'be5f69cea4011b0eee61be911f222699cc35e8cf168fda7821d448206fb0fceb'
    assert current == (root / path).read_bytes()
    return before, row['after'], dict(path=path, sha256=sha(current), bytes=len(current))


def spec_subject(root):
    raw = (root / 'compatibility/rc/autocomplete-selection-spec-successor.json').read_bytes()
    line = _line(root)
    assert sha(raw) == {'main': 'bf629b45cf65bc93a98a43a9f7fc2d0fb9cf720cc72c07d9c8545c60ee1e10a3',
                        '21.x': '7351ca1bb38ed03c8487db227d73194d94383941ca310a64604b0516188e33a5'}[line]
    packet = json.loads(raw)
    assert packet['line'] == line and packet['path'] == SPEC and len(packet['insertions']) == 5
    transition = current_selection_transition(root, SPEC)
    if transition:
        current = _git(root, '8b2a12324f3fbfd02d970654b98fe9e7f86469c9', SPEC)
    else:
        current = (root / SPEC).read_bytes()
    assert sha(current) == packet['after']['sha256'] and len(current) == packet['after']['bytes']
    reduced = current
    for edit in sorted(packet['insertions'], key=lambda row: row['byte_offset'], reverse=True):
        offset = edit['byte_offset'] + sum(len(row['text'].encode()) for row in packet['insertions'] if row['byte_offset'] < edit['byte_offset'])
        text = edit['text'].encode()
        assert reduced[offset:offset + len(text)] == text
        reduced = reduced[:offset] + reduced[offset + len(text):]
    assert reduced == _git(root, packet['source_parent'], SPEC)
    assert sha(reduced) == packet['before']['sha256'] == '09a96761ccbb96309989dfc13517170c3600fb2bd57b3fb7e9c9cb02f788d423'
    return packet


def qualified_reference(root, ref, historical_parent=None):
    """Return current metadata only after recovering the authenticated original."""
    if ref['path'] == 'scripts/upstream-historical-behavior-evidence.mjs':
        from autocomplete_selection_native_refs import qualified_native_reference
        return qualified_native_reference(root, ref)
    if ref['path'] == SPEC:
        packet = spec_subject(root)
        transition = current_selection_transition(root, SPEC)
        if transition:
            known = next((item for item in (packet['before'], packet['after'], transition['before'], transition['after'])
                          if item['sha256'] == ref['sha256']), None)
            if known:
                assert 'bytes' not in ref or ref['bytes'] == known['bytes']
                return dict(ref, **transition['after'])
        assert ref['sha256'] in (packet['before']['sha256'], packet['after']['sha256'])
        side = 'before' if ref['sha256'] == packet['before']['sha256'] else 'after'
        if 'bytes' in ref:
            assert ref['bytes'] == packet[side]['bytes']
        return dict(ref, **packet['after'])
    if ref['path'] not in CODE:
        if _line(root) == 'main' and ref['path'] == 'tests/autocomplete_landscape_probe.mjs':
            previous, _, current = _landscape_program(root, ref['path'])
            assert ref['sha256'] in (sha(previous), current['sha256'])
            assert 'bytes' not in ref or ref['bytes'] == (len(previous) if ref['sha256'] == sha(previous) else current['bytes'])
            return dict(ref, **current)
        prior_support = ('8b2a12324f3fbfd02d970654b98fe9e7f86469c9'
                         if ref['path'] == 'scripts/autocomplete-selection-spec-subject.mjs' else historical_parent)
        if _line(root) == 'main' and ref['path'] in CURRENT_MAIN_SUPPORT and prior_support:
            previous = _git(root, prior_support, ref['path'])
            assert (sha(previous), len(previous)) == (ref['sha256'], ref['bytes'])
            commit, expected = CURRENT_MAIN_SUPPORT[ref['path']]
            current = _git(root, commit, ref['path'])
            assert sha(current) == expected
            assert current == (root / ref['path']).read_bytes()
            return dict(ref, sha256=sha(current), bytes=len(current))
        transition = current_selection_transition(root, ref['path'])
        if transition:
            known = next((item for item in (transition['before'], transition['after'])
                          if item['sha256'] == ref['sha256']), None)
            if known:
                assert 'bytes' not in ref or ref['bytes'] == known['bytes']
                return dict(ref, **transition['after'])
            if historical_parent:
                archived = _git(root, historical_parent, ref['path'])
                assert sha(archived) == ref['sha256']
                assert 'bytes' not in ref or ref['bytes'] == len(archived)
                return dict(ref, **transition['after'])
        return qualified_notice_reference(root, ref) or qualified_title_reader_reference(root, ref) or ref
    raw = (root / 'compatibility/rc/autocomplete-selection-source-reader-successors.json').read_bytes()
    line = _line(root)
    assert sha(raw) == {'main': 'bf806c5628500798e6045d40858b0523b6744656cf582ee1d263847d4f1cdcf3',
                        '21.x': '1dadb7cc8ebc65a9a89aff7bbfca28daf0a546e9757957d8af3deae0792dfaeb'}[line]
    packet = json.loads(raw)
    assert packet['line'] == line and tuple(row['path'] for row in packet['code_subjects']) == CODE
    row = next(row for row in packet['code_subjects'] if row['path'] == ref['path'])
    terminal = None
    if line == 'main' and ref['path'] == 'scripts/autocomplete-landscape-source-judgment.mjs':
        current, previous_terminal, terminal = _landscape_program(root, ref['path'])
    else:
        current = notice_prior_bytes(root, ref['path'])
    assert sha(current) == row['after']['sha256'] and len(current) == row['after']['bytes']
    reduced = current.decode()
    for edit in reversed(row['literal_edits']):
        assert reduced.count(edit['after']) == 1
        reduced = reduced.replace(edit['after'], edit['before'])
    assert reduced.encode() == _git(root, packet['source_parent'], ref['path'])
    assert sha(reduced.encode()) == row['before']['sha256']
    if terminal:
        known = next((item for item in (row['before'], row['after'], previous_terminal, terminal)
                      if item['sha256'] == ref['sha256']), None)
        assert known and ('bytes' not in ref or ref['bytes'] == known['bytes'])
        return dict(ref, sha256=terminal['sha256'], bytes=terminal['bytes'])
    if ref['sha256'] not in (row['before']['sha256'], row['after']['sha256']):
        qualified = qualified_notice_reference(root, dict(path=row['path'], **row['after'])) or qualified_title_reader_reference(root, dict(path=row['path'], **row['after']))
        assert qualified is not None and ref['sha256'] == qualified['sha256']
        if 'bytes' in ref:
            assert ref['bytes'] == qualified['bytes']
        return dict(ref, **{key: qualified[key] for key in ('sha256', 'bytes')})
    assert ref['sha256'] in (row['before']['sha256'], row['after']['sha256'])
    side = 'before' if ref['sha256'] == row['before']['sha256'] else 'after'
    if 'bytes' in ref:
        assert ref['bytes'] == row[side]['bytes']
    previous = dict(ref, **row['after'])
    return qualified_notice_reference(root, previous) or qualified_title_reader_reference(root, previous) or previous


if __name__ == '__main__':
    root = Path(__file__).resolve().parents[1]
    packet = json.loads((root / 'compatibility/rc/autocomplete-selection-source-reader-successors.json').read_bytes())
    assert tuple(row['path'] for row in packet['code_subjects']) == CODE
    line = _line(root)
    for row in packet['code_subjects']:
        path = row['path']
        current = (root / path).read_bytes()
        if line == 'main':
            published = _git(root, '8b2a12324f3fbfd02d970654b98fe9e7f86469c9', path)
            assert (sha(published), len(published)) == (row['after']['sha256'], row['after']['bytes'])
            previous = published.decode()
            for edit in reversed(row['literal_edits']):
                assert previous.count(edit['after']) == 1
                previous = previous.replace(edit['after'], edit['before'])
            original = _git(root, packet['source_parent'], path)
            assert previous.encode() == original
            assert (sha(original), len(original)) == (row['before']['sha256'], row['before']['bytes'])
            if path == 'scripts/autocomplete-landscape-source-judgment.mjs':
                _, _, terminal = _landscape_program(root, path)
                assert (sha(current), len(current)) == (terminal['sha256'], terminal['bytes'])
            else:
                frame = '2b7dd5f2ad241c94841ec012602df1789eeba17d'
                assert current == _git(root, frame, path)
        else:
            ref = qualified_reference(root, dict(path=path, **row['before']))
            assert ref['sha256'] == sha(current) and ref['bytes'] == len(current)
    print(json.dumps(dict(line=line, independently_reversed_code_hooks=len(CODE),
                          authenticated_git_originals_recovered=True, native_or_G11_qualified=False)))
