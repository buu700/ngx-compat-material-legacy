# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Finite v1-v5 product successor for current source owners; Git bytes are comparison data only."""
import copy
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import weakref
from types import MappingProxyType

SELF = 'scripts/select_dialog_finite_source_successor_v8.py'
PREVIOUS = ('scripts/select_dialog_finite_source_successor_v4.py','ddaaada77d28cdcfe7482770adf8eec3f1e47413de70b08ee8d98201768d6855',13849)
NEXT = ('compatibility/rc/parent-select-dialog-menu-reviewed-repair-source-v6.json','41895ea4a056e083a68e88532a506092b0f6c7a3191f91092a073c600300d2a1',12202)
PACKETS = (
    ('compatibility/rc/parent-select-dialog-finite-source-v1.json', 'fe029afba0dbf7b1d9ecf51661cdc98240b6b0c2ee70a352dfdf99fd48ce27a6', 17132),
    ('compatibility/rc/parent-select-dialog-menu-finite-source-v2.json', '67f279d9631a48a4cf69ef41c3ae4c3ab3446bca457d023b7e22e323506c6d88', 34319),
    ('compatibility/rc/parent-select-dialog-menu-snack-finite-source-v3.json', 'bb2be03706f10cc22029facdb916d3527bf40cef120f0746d4ddd8794371159d', 49370),
    ('compatibility/rc/parent-select-dialog-menu-snack-d61-menu-finite-source-v4.json', 'f8f9423c7dff2ffd5ee72fa812f137bb5db8e59a4b88b7c1868086e3bdb28777', 112277),
)
RESTORED = ('compatibility/rc/parent-restored-select-dialog-test-source-v5.json',
            'da132dcf22e68076a4378f5ed2bc3b67cfb4705764107530b40cfb6734b79186', 17761)
TESTS = ('projects/ngx-material-legacy/legacy-select/select.spec.ts',
         'projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts')
PATHS = (
    'projects/ngx-material-legacy/legacy-select/select.html',
    'projects/ngx-material-legacy/legacy-select/select.spec.ts',
    'projects/ngx-material-legacy/legacy-dialog/internal/dialog-base.ts',
    'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts',
    'projects/ngx-material-legacy/legacy-menu/menu.spec.ts',
    'projects/ngx-material-legacy/legacy-snack-bar/snack-bar-container.ts',
    'projects/ngx-material-legacy/legacy-snack-bar/internal/snack-bar-base.ts',
    'projects/ngx-material-legacy/legacy-snack-bar/snack-bar.spec.ts',
)
LATEST = (
    'projects/ngx-material-legacy/legacy-dialog/internal/dialog-base.ts',
    'projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts',
    'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts',
    'projects/ngx-material-legacy/legacy-menu/menu.spec.ts',
)
_IMAGE = (Path(__file__).resolve().parents[1] / SELF).read_bytes()


def _hash(raw):
    return hashlib.sha256(raw).hexdigest()


def _ref(path, raw):
    return dict(path=path, sha256=_hash(raw), bytes=len(raw))


def _path(path):
    assert type(path) is str and path and not path.startswith('/') and '\\' not in path and '\0' not in path
    assert all(part and part not in ('.', '..') for part in path.split('/'))
    return path


def _physical(root, path):
    cursor = root
    for part in _path(path).split('/'):
        cursor = cursor / part
        assert not cursor.is_symlink(), 'linked product source ' + path
    assert cursor.is_file(), 'missing product source ' + path
    return cursor.read_bytes()


def _blob(raw):
    return hashlib.sha1(b'blob ' + str(len(raw)).encode() + b'\0' + raw).hexdigest()


def _historical(root, parent, path):
    assert re.fullmatch('[0-9a-f]{40}', parent)
    env = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
    env.update(GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
    return subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
                                    'show', parent + ':' + _path(path)], cwd=root, env=env, stderr=subprocess.PIPE)


def _replay(row, before):
    path = row['path']
    assert row['before']['path'] == row['after']['path'] == path
    assert _ref(path, before) == {key: row['before'][key] for key in ('path', 'sha256', 'bytes')}
    assert _blob(before) == row['before']['git_blob']
    chunks, cursor = [], 0
    for edit in row['edits']:
        assert set(edit) == {'offset', 'before', 'after'}
        offset, old_bytes = edit['offset'], edit['before'].encode()
        assert type(offset) is int and cursor <= offset <= len(before)
        assert before[offset:offset + len(old_bytes)] == old_bytes
        chunks.extend((before[cursor:offset], edit['after'].encode()))
        cursor = offset + len(old_bytes)
    after = b''.join(chunks) + before[cursor:]
    assert _ref(path, after) == {key: row['after'][key] for key in ('path', 'sha256', 'bytes')}
    assert _blob(after) == row['after']['git_blob']
    return after


def _freeze(value):
    if type(value) is dict:return MappingProxyType({key:_freeze(item) for key,item in value.items()})
    if type(value) is list:return tuple(_freeze(item) for item in value)
    return value
def _thaw(value):
    if type(value) is MappingProxyType:return {key:_thaw(item) for key,item in value.items()}
    if type(value) is tuple:return [_thaw(item) for item in value]
    return value
_ACTIVE=weakref.WeakKeyDictionary()
class SelectDialogFiniteSourceV8:
    __slots__=('__weakref__','_root','_read','_bound','_effective','_intermediates','_sealed')
    def __setattr__(self,name,value):
        if getattr(self,'_sealed',False):raise AttributeError('sealed select source authority')
        object.__setattr__(self,name,value)

    """Authenticate v1-v5 exact edits and expose current references, never old product bytes."""
    def __init__(self, root, *, read=None, line=None):
        if not __debug__:
            raise RuntimeError('optimized Python cannot authenticate finite source')
        root = Path(root).absolute()
        assert root.is_dir() and not root.is_symlink()
        assert read is None or callable(read)
        package_path = 'projects/ngx-material-legacy/package.json'
        package_raw = _physical(root, package_path)
        version = json.loads(package_raw)['version']
        actual_line = '21.x' if version.startswith('21.') else 'main' if version.startswith('22.') else None
        assert actual_line == 'main' and (line is None or line == actual_line), 'select V6 source successor is main-only'
        assert _physical(root, SELF) == _IMAGE, 'changed loaded v4 successor'
        old_image=_physical(root,PREVIOUS[0]);assert _ref(PREVIOUS[0],old_image)==dict(path=PREVIOUS[0],sha256=PREVIOUS[1],bytes=PREVIOUS[2]), 'changed historical select owner'
        packets, bound = [], [_ref(SELF, _IMAGE), _ref(PREVIOUS[0],old_image), _ref(package_path, package_raw)]
        for path, digest, size in PACKETS:
            raw = _physical(root, path)
            assert (_hash(raw), len(raw)) == (digest, size), 'changed successor packet ' + path
            packets.append(json.loads(raw))
            bound.append(dict(path=path, sha256=digest, bytes=size))
        older, old, preceding, packet = packets
        assert all(row['schema_version'] == 1 for row in packets)
        assert [row['role'] for row in packets] == [
            'finite-select-dialog-current-source-successor',
            'finite-select-dialog-menu-current-source-successor',
            'finite-select-dialog-menu-snack-current-source-successor',
            'finite-select-dialog-menu-snack-d61-menu-current-source-successor']
        for index in (1, 2, 3):
            path, digest, size = PACKETS[index - 1]
            assert packets[index]['previous_packet'] == dict(path=path, sha256=digest, bytes=size)
        assert packet['source_scope_only'] is True and packet['historical_programs_executed'] is False
        assert packet['canonical_admission_granted'] is False and packet['g11_claim'] == 'not-passed'
        rows = packet['branches'][actual_line]['transitions']
        latest = packet['branches'][actual_line]['d61_menu_transitions']
        assert [row['path'] for row in rows] == list(PATHS)
        assert rows[:3] == older['branches'][actual_line]['transitions']
        assert rows[:5] == old['branches'][actual_line]['transitions']
        assert rows == preceding['branches'][actual_line]['transitions']
        assert [row['path'] for row in latest] == list(LATEST)
        prior_by_path = {row['path']: row for row in rows}
        for row in latest:
            if row['path'] in prior_by_path:
                assert row['before'] == prior_by_path[row['path']]['after']
        effective = [dict(row, after=next((item['after'] for item in latest if item['path'] == row['path']), row['after'])) for row in rows]
        effective += [row for row in latest if row['path'] not in prior_by_path]
        assert len({row['path'] for row in effective}) == len(effective) == 9
        rendered = {row['path']: _replay(row, _historical(root, row['source_parent'], row['path']))
                    for row in rows + latest}
        intermediates = [row['before'] for row in latest]
        # Only frozen v4 or the complete paired reviewed test restorations qualify.
        if any(_hash(_physical(root, path)) != next(row['after']['sha256'] for row in effective
                                                  if row['path'] == path) for path in TESTS):
            path, digest, size = RESTORED
            raw = _physical(root, path)
            assert (_hash(raw), len(raw)) == (digest, size), 'changed restored-test packet'
            restored = json.loads(raw)
            bound.append(dict(path=path, sha256=digest, bytes=size))
            assert restored['schema_version'] == 1
            assert restored['role'] == 'finite-restored-select-dialog-test-source-v5'
            assert restored['source_scope_only'] is True
            assert restored['historical_programs_executed'] is False
            assert restored['canonical_admission_granted'] is False and restored['g11_claim'] == 'not-passed'
            path, digest, size = PACKETS[-1]
            assert restored['prior_packet'] == dict(path=path, sha256=digest, bytes=size)
            branch = restored['branches'][actual_line]
            assert [row['path'] for row in branch['repairs']] == list(TESTS)
            for row in branch['repairs']:
                prior = next(item for item in effective if item['path'] == row['path'])
                assert row['before'] == prior['after']
                after = _replay(row, rendered[row['path']])
                assert after == _historical(root, row['after_source_parent'], row['path']), 'restored test Git source mismatch'
                intermediates.append(prior['after'])
                prior['after'] = row['after']
                rendered[row['path']] = after
            assert [row['path'] for row in branch['receipts']] == [
                'compatibility/rc/parent-input-select-historical-repair-v1.json',
                'compatibility/rc/parent-four-historical-fixture-repairs-v1.json']
            receipts = []
            for item in branch['receipts']:
                raw = _physical(root, item['path'])
                assert _ref(item['path'], raw) == item, 'changed restoration receipt'
                bound.append(dict(item))
                receipts.append(json.loads(raw))
            key = '21' if actual_line == '21.x' else 'main'
            original = receipts[0]['proposal_manifest']['lines'][key]
            assert original['original_spec_sha256']['select'] == branch['repairs'][0]['before']['sha256']
            assert original['patched_spec_sha256']['select'] == branch['repairs'][0]['after']['sha256']
            assert receipts[1]['source_afterimages'][key][TESTS[1]] == branch['repairs'][1]['after']['sha256']
        path,digest,size=NEXT;raw=_physical(root,path)
        assert (_hash(raw),len(raw))==(digest,size),'changed select V6 packet';bound.append(dict(path=path,sha256=digest,bytes=size));next_packet=json.loads(raw)
        assert next_packet['schema_version']==1 and next_packet['role']=='finite-select-dialog-menu-reviewed-repair-source-v6' and next_packet['line']=='main'
        assert next_packet['source_scope_only'] is True and next_packet['historical_programs_executed'] is False and next_packet['canonical_admission_granted'] is False and next_packet['g11_claim']=='not-passed'
        assert next_packet['previous_packet']==dict(path=RESTORED[0],sha256=RESTORED[1],bytes=RESTORED[2])
        commits=[dict(commit='4e605d28d6cbb0a321bc42e97a326f0d8b745649',parent='33d7d9e31fd96cbfa6c4e1f592c0bade985c0878',product_paths=['projects/ngx-material-legacy/legacy-core/option/optgroup-base.ts','projects/ngx-material-legacy/legacy-select/internal/select-base.ts',TESTS[0]]),dict(commit='b4f75d6044a61e28504afd9a018fdaf7dd2ca4b4',parent='4e605d28d6cbb0a321bc42e97a326f0d8b745649',product_paths=['projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts','projects/ngx-material-legacy/legacy-menu/menu.spec.ts'])]
        assert next_packet['commits']==commits
        env={k:v for k,v in os.environ.items() if not k.startswith('GIT_')};env.update(GIT_NO_LAZY_FETCH='1',GIT_NO_REPLACE_OBJECTS='1',GIT_TERMINAL_PROMPT='0',GIT_CONFIG_GLOBAL='/dev/null',GIT_CONFIG_SYSTEM='/dev/null')
        def git(*args):return subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',*args],cwd=root,env=env)
        for c in commits:
            assert git('rev-parse',c['commit']+'^').decode().strip()==c['parent']
            assert git('diff-tree','--no-commit-id','--name-only','-r',c['commit'],'--','projects/ngx-material-legacy').decode().strip().split('\n')==c['product_paths']
            git('merge-base','--is-ancestor',c['commit'],'HEAD')
        assert [row['path'] for row in next_packet['repairs']]==[TESTS[0],'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts','projects/ngx-material-legacy/legacy-menu/menu.spec.ts']
        for row in next_packet['repairs']:
            prior=next(item for item in effective if item['path']==row['path']);assert row['before']==prior['after']
            predecessor=rendered[row['path']];assert predecessor==_historical(root,row['source_parent'],row['path']),'repair Git predecessor mismatch'
            after=_replay(row,predecessor);assert after==_historical(root,row['after_source_parent'],row['path']),'repair Git afterimage mismatch'
            intermediates.append(prior['after']);prior['after']=row['after'];rendered[row['path']]=after
        path='compatibility/rc/parent-main-select-menu-sass-source-v7.json';raw=_physical(root,path)
        assert (_hash(raw),len(raw))==('89b1fef2400ea55ed50d51ba6b29eb19421b1a835670206d1091b826a020e1de',308087);bound.append(_ref(path,raw));current=json.loads(raw)
        assert current['schema_version']==1 and current['role']=='finite-select-dialog-menu-current-sass-source-v7' and current['line']=='main'
        assert current['source_scope_only'] is True and current['historical_programs_executed'] is False and current['canonical_admission_granted'] is False and current['g11_claim']=='not-passed'
        assert current['prior_packet']==dict(path=NEXT[0],sha256=NEXT[1],bytes=NEXT[2])
        assert current['predecessor_commit']=='8baa761eca624c9d71293c3d31750a2b3fdeebf0' and current['source_commit']=='767bcbcc484722759f667dbe709ade31f5040b82'
        git('merge-base','--is-ancestor',current['predecessor_commit'],current['source_commit']);git('merge-base','--is-ancestor',current['source_commit'],'HEAD')
        assert [r['path'] for r in current['reviews']]==['compatibility/rc/parent-main-option-disabled-notification-review-v1.json','compatibility/rc/parent-main-menu-item-di-ownership-review-v1.json','compatibility/rc/parent-main-menu-empty-motion-integration-review-v1.json']
        for r in current['reviews']:
            assert _ref(r['path'],_physical(root,r['path']))==r;bound.append(dict(r))
        assert [r['path'] for r in current['repairs']]==[TESTS[0],'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts','projects/ngx-material-legacy/legacy-menu/menu.spec.ts']
        for row in current['repairs']:
            prior=next(x for x in effective if x['path']==row['path']);assert prior['after']==row['before'];before=rendered[row['path']]
            assert before==_historical(root,current['predecessor_commit'],row['path']);after=_replay(row,before)
            assert after==_historical(root,current['source_commit'],row['path']);intermediates.append(prior['after']);prior['after']=row['after'];rendered[row['path']]=after
        path='compatibility/rc/parent-main-select-escape-lifecycle-source-v8.json';raw=_physical(root,path)
        assert (_hash(raw),len(raw))==('89a81bbb9be8e64013f285abcab1532b88617e6c0bca6d9c653978d5fd85e701',7559);bound.append(_ref(path,raw));escape=json.loads(raw)
        assert escape['schema_version']==1 and escape['role']=='finite-main-select-escape-lifecycle-source-v8' and escape['line']=='main'
        assert escape['source_scope_only'] is True and escape['historical_programs_executed'] is False and escape['canonical_admission_granted'] is False and escape['g11_claim']=='not-passed'
        assert escape['previous_packet']==dict(path='compatibility/rc/parent-main-select-menu-sass-source-v7.json',sha256='89b1fef2400ea55ed50d51ba6b29eb19421b1a835670206d1091b826a020e1de',bytes=308087)
        assert escape['commit']=='5afaffe9dabb7a2e314b73b7e535a718edef70dc' and escape['parent']=='92c2af0c41c4c89408f807a5c1d697dda5b48f09'
        assert escape['product_paths']==['projects/ngx-material-legacy/legacy-select/internal/select-base.ts',TESTS[0]]
        assert git('rev-list','--parents','-n','1',escape['commit']).decode().strip()==escape['commit']+' '+escape['parent']
        assert git('diff-tree','--no-commit-id','--name-only','-r',escape['commit'],'--','projects/ngx-material-legacy').decode().strip().split('\n')==escape['product_paths']
        git('merge-base','--is-ancestor',current['source_commit'],escape['parent']);git('merge-base','--is-ancestor',escape['commit'],'HEAD')
        row=escape['repair'];assert row['path']==TESTS[0];prior=next(x for x in effective if x['path']==row['path']);assert prior['after']==row['before']
        before=rendered[row['path']];assert before==_historical(root,escape['parent'],row['path']);after=_replay(row,before);assert after==_historical(root,escape['commit'],row['path'])
        intermediates.append(prior['after']);prior['after']=row['after'];rendered[row['path']]=after
        path='compatibility/rc/parent-main-menu-animation-mode-source-v8.json';raw=_physical(root,path)
        assert (_hash(raw),len(raw))==('90f925b318983f5211a7201d01f8e9a5e4af305119b81b0775dc6ffa5f0b1f9f',2437);bound.append(_ref(path,raw));mode=json.loads(raw)
        assert mode['schema_version']==1 and mode['role']=='finite-main-menu-animation-mode-source-v8' and mode['line']=='main'
        assert mode['source_scope_only'] is True and mode['historical_programs_executed'] is False and mode['canonical_admission_granted'] is False and mode['g11_claim']=='not-passed'
        assert mode['commit']=='ceb5ab6ff0b910436768384a622299f4b01d2da3' and mode['parent']=='c72d0ed6b9bbb918eb08b4c4efb37bcf89894707'
        assert git('rev-list','--parents','-n','1',mode['commit']).decode().strip()==mode['commit']+' '+mode['parent']
        git('merge-base','--is-ancestor',current['source_commit'],mode['parent']);git('merge-base','--is-ancestor',mode['commit'],'HEAD')
        row=mode['repair'];assert row['path']=='projects/ngx-material-legacy/legacy-menu/menu.spec.ts';prior=next(x for x in effective if x['path']==row['path']);assert prior['after']==row['before']
        before=rendered[row['path']];assert before==_historical(root,mode['parent'],row['path']);after=_replay(row,before);assert after==_historical(root,mode['commit'],row['path'])
        intermediates.append(prior['after']);prior['after']=row['after'];rendered[row['path']]=after
        select_path = TESTS[0]
        layout_commit = 'bb12252e5cecfabe00ad4a293a3730a5d1085717'
        layout_parent = '7a01af781566f5febcca07a941a382fe8b85b20b'
        lineage = git('log', '--format=%H', '--full-history', 'HEAD', '--', select_path).decode().splitlines()
        if layout_commit in lineage:
            packet_path = 'compatibility/rc/main-select-positioning-fixture-source-v1.json'
            packet_bytes = _physical(root, packet_path)
            assert (_hash(packet_bytes), len(packet_bytes)) == (
                '1da6a09fc2175045cf25d8724563dc6d6fe073ad3a41443d61695974d0329336', 1521)
            layout = json.loads(packet_bytes)
            assert layout['schema_version'] == 1 and layout['role'] == 'main-select-positioning-fixture-source-successor'
            assert layout['line'] == 'main' and layout['source_only'] is True
            assert layout['release_or_audit_admission_granted'] is False and layout['g11_claim'] == 'not-passed'
            assert (layout['source_parent'], layout['source_commit'], layout['path']) == (layout_parent, layout_commit, select_path)
            assert git('rev-list', '--parents', '-n', '1', layout_commit).decode().split() == [layout_commit, layout_parent]
            modal_parent = '997fe92d3398dfede509e385daf0deb794a33ae7'
            modal_change = '45becbfb70ec9b599f8d2fd7e63fd25c87cec678'
            modal_spec = 'df7fe3b9688f15b1f78ae2d62ceb70e6d2a76f4e'
            assert git('log', '--format=%H', layout_parent + '..HEAD', '--', select_path).decode().splitlines() == [
                modal_spec, modal_change, layout_commit]
            assert git('diff', '--name-only', '--no-renames', layout_parent, layout_commit).decode().splitlines() == [select_path]
            patch = git('diff', '--full-index', '--no-ext-diff', '--no-textconv', layout_parent, layout_commit, '--', select_path)
            assert _hash(patch) == layout['patch_sha256']
            before, after = (_historical(root, revision, select_path) for revision in (layout_parent, layout_commit))
            assert before == rendered[select_path] and _ref(select_path, before) == layout['before']
            assert _ref(select_path, after) == layout['after']
            assert _historical(root, modal_parent, select_path) == after
            for parent, commit in ((modal_parent, modal_change), (modal_change, modal_spec)):
                assert git('rev-list', '--parents', '-n', '1', commit).decode().split() == [commit, parent]
            current_select = _historical(root, modal_spec, select_path)
            current_ref = _ref(select_path, current_select)
            assert current_ref == dict(path=select_path, bytes=240235,
                sha256='0b6aa6dcfccce4a7ad3e995c9920ddeae6c940441a8be4a8a9c735e1227abd03')
            assert current_select == _physical(root, select_path)
            previous = next(row for row in effective if row['path'] == select_path)
            intermediates.extend([previous['after'], layout['after']])
            previous['after'] = dict(current_ref, git_blob=_blob(current_select))
            rendered[select_path] = current_select
            helper_path = 'scripts/select-positioning-test-source-successor.mjs'
            helper = _ref(helper_path, _physical(root, helper_path))
            assert (helper['sha256'], helper['bytes']) == (
                '7b3fe5ee8ebe8f536f970661d656d13870c8f225c962006f7df8034e2ead3599', 3366)
            bound.extend([helper, _ref(packet_path, packet_bytes)])
        dialog_path = TESTS[1]
        dialog_commit = '028e2e0476d38b714d5b12fd691bc195aa41476d'
        dialog_parent = '57c10b738d545551ad6cd6088d449f9d04b90df7'
        dialog_history = git('log', '--format=%H', 'HEAD', '--', dialog_path).decode().splitlines()
        if dialog_commit in dialog_history:
            assert git('rev-list', '--parents', '-n', '1', dialog_commit).decode().split() == [
                dialog_commit, dialog_parent]
            assert git('log', '--format=%H', dialog_parent + '..HEAD', '--', dialog_path).decode().splitlines() == [
                dialog_commit]
            assert git('diff', '--name-only', '--no-renames', dialog_parent, dialog_commit).decode().splitlines() == [
                dialog_path]
            before, after = (_historical(root, revision, dialog_path)
                             for revision in (dialog_parent, dialog_commit))
            assert before == rendered[dialog_path]
            after_ref = dict(path=dialog_path,
                sha256='d061329c48e4ca089fadb060d60d3e780f28a5c4ec6008ab818ccfd2168f9eb7', bytes=100736)
            assert _ref(dialog_path, after) == after_ref
            previous = next(row for row in effective if row['path'] == dialog_path)
            intermediates.append(previous['after'])
            previous['after'] = dict(after_ref, git_blob=_blob(after))
            rendered[dialog_path] = after
        menu_spec = 'projects/ngx-material-legacy/legacy-menu/menu.spec.ts'
        menu_commit = 'e0105ebbbad1aac51dffc5cea264afc4bce972df'
        cancel_commit = 'a8f6c6b080bf79974a00b2320d059882349ff83c'
        cancel_parent = 'edbb6d0caa48c78f8c9b3cb0b438dd9e4d7543f4'
        menu_tip = git('log', '-1', '--format=%H', 'HEAD', '--', menu_spec).decode().strip()
        if menu_tip in (menu_commit, cancel_commit):
            packet_path = 'compatibility/rc/main-lazy-menu-historical-source-v1.json'
            packet_bytes = _physical(root, packet_path)
            assert (_hash(packet_bytes), len(packet_bytes)) == (
                '481617cf80e8d68bc568ec89dbd4cb46c7da9432be666f08812675832267a25b', 4873)
            packet = json.loads(packet_bytes)
            assert packet['schema_version'] == 1 and packet['line'] == 'main'
            assert packet['role'] == 'main lazy Menu historical case and source transition'
            assert packet['source_scope_only'] is True and packet['artifact_or_audit_admission_granted'] is False
            step = packet['steps'][0]
            parent, commit = step['parent'], step['commit']
            assert commit == menu_commit
            assert git('rev-list', '--parents', '-n', '1', commit).decode().split() == [commit, parent]
            menu_paths = ['projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts', menu_spec]
            for path in menu_paths:
                update, = [row for row in step['updates'] if row['path'] == path]
                # Once the cancellation change follows it, the lazy spec step is checked at that change's parent.
                end = cancel_parent if path == menu_spec and menu_tip == cancel_commit else 'HEAD'
                assert git('log','--format=%H',parent+'..'+end,'--',path).decode().splitlines() == [commit]
                previous_bytes, current_bytes = (_historical(root, revision, path) for revision in (parent, commit))
                assert previous_bytes == rendered[path]
                assert _ref(path, previous_bytes) == update['before']
                assert _ref(path, current_bytes) == update['after']
                previous = next(row for row in effective if row['path'] == path)
                intermediates.append(previous['after'])
                previous['after'] = dict(update['after'], git_blob=_blob(current_bytes))
                rendered[path] = current_bytes
            bound.append(_ref(packet_path, packet_bytes))
        if menu_tip == cancel_commit:
            assert git('rev-list', '--parents', '-n', '1', cancel_commit).decode().split() == [
                cancel_commit, cancel_parent]
            assert git('log', '--format=%H', menu_commit + '..HEAD', '--', menu_spec).decode().splitlines() == [
                cancel_commit]
            assert git('diff', '--name-only', '--no-renames', cancel_parent, cancel_commit).decode().splitlines() == [
                'projects/ngx-material-legacy/legacy-menu/menu.html', menu_spec]
            before, after = (_historical(root, revision, menu_spec) for revision in (cancel_parent, cancel_commit))
            assert before == rendered[menu_spec], 'menu cancellation Git predecessor mismatch'
            after_ref = dict(path=menu_spec,
                sha256='8470b5925bc198bc27bd158bb04cdb2303c6377e59f9e19c208f85389cca6172', bytes=147054)
            assert _ref(menu_spec, after) == after_ref
            previous = next(row for row in effective if row['path'] == menu_spec)
            intermediates.append(previous['after'])
            previous['after'] = dict(after_ref, git_blob=_blob(after))
            rendered[menu_spec] = after
        for row in effective:
            ref = {key: row['after'][key] for key in ('path', 'sha256', 'bytes')}
            assert _ref(row['path'], _physical(root, row['path'])) == ref, 'changed current product ' + row['path']
            bound.append(ref)
        assert len({ref['path'] for ref in bound}) == len(bound)
        self._root,self._read,self._bound,self._effective,self._intermediates=root,read,_freeze(bound),_freeze(effective),_freeze(intermediates)
        _ACTIVE[self]={'active':False,'nested':False};self._sealed=True
        self.assert_current()

    @property
    def bound(self):
        return _thaw(self._bound)

    def _idle(self):
        if _ACTIVE[self]['active']:
            _ACTIVE[self]['nested'] = True
            raise AssertionError('reentrant product successor')

    def assert_physical(self):
        self._idle()
        self._sweep()

    def _sweep(self):
        for ref in self._bound:
            assert _ref(ref['path'], _physical(self._root, ref['path'])) == ref, 'changed physical successor ' + ref['path']
        assert _physical(self._root, SELF) == _IMAGE, 'changed loaded v4 successor'

    def assert_current(self):
        self._idle()
        state=_ACTIVE[self];state['active']=True;state['nested']=False
        try:
            self._sweep()
            for ref in self._bound:
                before = _physical(self._root, ref['path'])
                assert _ref(ref['path'], before) == ref
                supplied = before if self._read is None else self._read(ref['path'])
                assert type(supplied) is bytes and supplied == before, 'nonphysical successor ' + ref['path']
                assert _physical(self._root, ref['path']) == before, 'successor changed during callback ' + ref['path']
            assert not state['nested'], 'reentrant product successor'
            self._sweep()
        finally:
            state['active'] = False

    def _select(self, incoming, side):
        self._idle()
        assert type(incoming) is dict
        path = incoming.get('path')
        assert type(path) is str
        row = next((row for row in self._effective if row['path'] == path), None)
        if row is None:return None
        original=copy.deepcopy(incoming)
        state=_ACTIVE[self];state['active']=True;state['nested']=False
        try:
            self._sweep()
            result = None
            if row is not None:
                assert set(incoming) in ({'path', 'sha256'}, {'path', 'sha256', 'bytes'})
                assert type(incoming['sha256']) is str
                assert 'bytes' not in incoming or type(incoming['bytes']) is int
                candidates = [row['before'], *(item for item in self._intermediates if item['path'] == path), row['after']]
                selected = next((ref for ref in candidates if ref['sha256'] == incoming['sha256']), None)
                assert selected is not None, 'unknown product predecessor ' + path
                assert 'bytes' not in incoming or incoming['bytes'] == selected['bytes']
                target = row['after' if side == 'after' else 'before']
                result = dict(path=path, sha256=target['sha256'], **({'bytes': target['bytes']} if 'bytes' in incoming else {}))
            for ref in self._bound:
                before=_physical(self._root,ref['path']);assert _ref(ref['path'],before)==ref
                supplied=before if self._read is None else self._read(ref['path'])
                assert type(supplied) is bytes and supplied==before and _physical(self._root,ref['path'])==before, 'nonphysical successor callback '+ref['path']
            assert incoming==original, 'select reference changed during callback'
            assert not state['nested'], 'reentrant product successor'
            self._sweep()
            return result
        finally:
            state['active'] = False

    def qualify(self, incoming):
        return self._select(incoming, 'after')

    def historical_reference(self, incoming):
        return self._select(incoming, 'before')
