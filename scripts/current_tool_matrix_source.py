# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Finite MAIN matrix source proof; no artifact or audit admission."""
import copy
from contextlib import contextmanager
import hashlib
import json
import os
from pathlib import Path
import subprocess
from current_main_form_field_peer_state_source import current_main_form_field_peer_state_source
SELF = 'scripts/current_tool_matrix_source.py'
_IMAGE = Path(__file__).read_bytes()
_GIT_PATH = os.environ.get('PATH')
if type(_GIT_PATH) is not str: raise RuntimeError('missing Git path')
PACKET = dict(path='compatibility/rc/current-tool-matrix-source-successor-v1.json', sha256='c549c141764d499b30cd46fede7138ea89903a6d7e709f144ed5eb528fcd3e10', bytes=14943)
INPUT_PACKET = dict(path='compatibility/rc/current-tool-matrix-input-successor-v1.json', sha256='df06856c53ceedd1c3700e2e5b372e34442f04d82438c940fefebb8fe3c9381b', bytes=14712)
FINAL_PACKET = dict(path='compatibility/rc/current-tool-matrix-final-product-v1.json', sha256='ddb70c833108cd3e446a46b29561b7d3ca89f7a50bfe18acad931a83ebc2d077', bytes=26543)
LIVE_PACKET = dict(path='compatibility/rc/current-tool-matrix-live-product-successor-v1.json', sha256='5a3b9139f2916d38c8bce7d3305c284abd501df137ddec7c2d469d78ce17c268', bytes=4563)
TOOLTIP_PACKET = dict(path='compatibility/rc/tooltip-material16-product-source-v1.json',
                      sha256='3b97f7086ae56fd67909a4261fa301ec8310f5e4160db862fcf9fa3ae701ce45', bytes=2854)
TOOLTIP_REVIEW = dict(path='tests/historical_eight_matrix_roster_probe.mjs',
                      sha256='d28214543bc8a95b7eebbd693b622cb57b5798810475db0fb8e69f25538e831a', bytes=9774)
TOOLTIP_REVIEW_COMMIT = '65bd2d31068c7341461b9d7e3a53f9439b997fd0'
CURRENT_SPEC_INVENTORY_COMMIT = '9e6737eaae71496f88fb1f9b8f8067ff6c826b7a'
CURRENT_SPEC_INVENTORY_PARENT = 'd699763812243a06c6bf8eaade81d84afbc8e81d'
CURRENT_SPEC_INVENTORY = dict(path='testing/legacy-runner/historical-inventory.json',
    sha256='2d769fc9e41f390e3ec1eeee83a16b4d04faca4222e4d8b901640a798783b8c0', bytes=121089)
LABEL_INPUT_INVENTORY_PARENT = '4e51c0a74bb90da4e71e7964476ac9c88599c77b'
LABEL_INPUT_INVENTORY_COMMIT = '5c463f947662d438a70eddb67537b808bfdf6c29'
LABEL_INPUT_INVENTORY = dict(path=CURRENT_SPEC_INVENTORY['path'],
    sha256='f3c069619441c3f5a230c3f3279500aed06863fd0df4e6ee5ec32b0d33ed206e', bytes=121630)
DIALOG_INVENTORY_PARENT = '1e353802915ceb03d7c075c788fef0015bc5e6fc'
DIALOG_INVENTORY_COMMIT = 'e7b6696e8dc79df68561699e942cd045ff2d701f'
DIALOG_INVENTORY = dict(path=CURRENT_SPEC_INVENTORY['path'],
    sha256='9fdba3fce059dee93afe655c14f43c2d21add9965777adf2186f897c3bb6b802', bytes=122189)
DIALOG_SPEC_COMMIT = '028e2e0476d38b714d5b12fd691bc195aa41476d'
DIALOG_SPEC = dict(path='projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts',
    sha256='d061329c48e4ca089fadb060d60d3e780f28a5c4ec6008ab818ccfd2168f9eb7', bytes=100736)
SELECT_MODAL_INVENTORY_PARENT = 'df7fe3b9688f15b1f78ae2d62ceb70e6d2a76f4e'
SELECT_MODAL_INVENTORY_COMMIT = '4600e516b1882807797f5dba7e28475b60fea0e2'
SELECT_MODAL_INVENTORY = dict(path=CURRENT_SPEC_INVENTORY['path'],
    sha256='c7a24bddfbee40f56ee78d4580c17da7021b2d8ad171c968a32ea3b6424f1b39', bytes=122726)
SELECT_MODAL_SPEC = dict(path='projects/ngx-material-legacy/legacy-select/select.spec.ts',
    sha256='0b6aa6dcfccce4a7ad3e995c9920ddeae6c940441a8be4a8a9c735e1227abd03', bytes=240235)
SELECT_POSITIONING_SPEC_COMMIT = 'bb12252e5cecfabe00ad4a293a3730a5d1085717'
SELECT_MODAL_SPEC_COMMITS = [SELECT_MODAL_INVENTORY_PARENT, '45becbfb70ec9b599f8d2fd7e63fd25c87cec678']
LABEL_INPUT_MATRIX_COMMIT = '4efbac88bb9f64fed6e77878d8258e18c34e1f50'
LABEL_INPUT_MATRIX = dict(path='compatibility/rc/matrices/full-verify.json',
    sha256='b35dc45c2535295b9827cae441821e1821dd41e61ff7ee635364d1322e47a277', bytes=636014)
LABEL_INPUT_CASE = 'historical-legacy-artifact/original-and-shared-cases/src/material/legacy-input/input.spec.ts#119'
LAZY_MENU_TIMING_PARENT = 'dd76d9bfb55a6e1d11f26742352ffdcb32b55e3e'
LIFECYCLE_MATRIX_COMMIT = '4c2b2e4c554e889115aa0b1decf7e1607f6c7218'
LIFECYCLE_MATRIX = {'path': 'compatibility/rc/matrices/full-verify.json', 'sha256': 'b762a03ea2269c515a42907df01eeb3edaaef459878309c9863d1a04af335827', 'bytes': 638038}
LAZY_MENU_TIMING_COMMIT = 'e0105ebbbad1aac51dffc5cea264afc4bce972df'
LAZY_MENU_INVENTORY = dict(path=CURRENT_SPEC_INVENTORY['path'],
    sha256='623bd862352642a9d7a4e775155312cb09a995634972d65943ffbd0f8b455b45', bytes=123263)
LAZY_MENU_SPEC = dict(path='projects/ngx-material-legacy/legacy-menu/menu.spec.ts',
    sha256='b12a87f367e3140224e73d459f43bf1d0d5f4664a6dda44e6f7fef0b5d1985f8', bytes=145680)
LAZY_MENU_MATRIX = dict(path=LABEL_INPUT_MATRIX['path'],
    sha256='b4fcc2328a540c246af995e77ce435abf9ce87460e34587a2f0df721d9bfdd7f', bytes=636126)
LAZY_MENU_CASE = 'historical-legacy-artifact/original-and-shared-cases/src/material/legacy-menu/menu.spec.ts#160'
PSEUDO_MOTION_INVENTORY_COMMIT = 'f1ae3e6a50ea1e1bd8d275640374928e11a79b8c'
PSEUDO_MOTION_INVENTORY_PARENT = '394f8408f8304751f5f797e7e799550955597c60'
PSEUDO_MOTION_INVENTORY = dict(path=CURRENT_SPEC_INVENTORY['path'],
    sha256='197777129cc3d7574e3b8950a140f880786dca252bcd44cdb0acfce9b84a3ce0', bytes=123861)
PSEUDO_MOTION_OPTION_SPEC = dict(path='projects/ngx-material-legacy/legacy-core/option/option.spec.ts',
    sha256='8fbb9c6a6554ca3f23b041494d32562a2d2516c1c45f22c67f549a25bdbe1426', bytes=14509)
PSEUDO_MOTION_SOURCE = dict(path='projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts',
    sha256='412f19684bf3b3344b5d6a474217c74593c3c09b0e81a0acde76cc76a3fc6a4c', bytes=2417)
PSEUDO_MOTION_SOURCE_COMMIT = 'd3fe63949083e8ae2b6ccfffd80ce38f3eab9f8f'
LIFECYCLE_SPEC_INVENTORY_COMMIT = '3b5181d9dfeed26fd6c89494351d33e6d718aaf3'
LIFECYCLE_SPEC_INVENTORY_PARENT = 'db6ffafa2d6b2da5a770154bf99309e041ede4f7'
LIFECYCLE_SPEC_INVENTORY = dict(path=CURRENT_SPEC_INVENTORY['path'],
    sha256='48284e28f0251c9583e0c4bf97f722d7b3b7962b672f011a77ff3b1a18bd704f', bytes=125655)
# Each row names the commit that last bound the spec, then every later commit to it, oldest first.
LIFECYCLE_SPECS = [
    dict(base='c18c436700bfb6ec95b09aa4a27f6c4e0f7e3e6b',
         commits=['275afd171500a40212be1dedf7a2b9bb22230fec', 'b187dacc86a45e18ce1cf69bcd3452e2694ef6e0'],
         ref=dict(path='projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts',
             sha256='90104ff737c23fe6f7e134984b6bbe7592a9eb0c08eaae84670faf12c99712b8', bytes=171032)),
    dict(base=LAZY_MENU_TIMING_COMMIT, commits=['a8f6c6b080bf79974a00b2320d059882349ff83c'],
         ref=dict(path=LAZY_MENU_SPEC['path'],
             sha256='8470b5925bc198bc27bd158bb04cdb2303c6377e59f9e19c208f85389cca6172', bytes=147054)),
    dict(base='fdb32c2dd48e489c1cfeec297cb791a87169069a', commits=['edbb6d0caa48c78f8c9b3cb0b438dd9e4d7543f4'],
         ref=dict(path='projects/ngx-material-legacy/legacy-tabs/tab-group.spec.ts',
             sha256='ecad39430a3b09fb4eff16dc708c29dac36368daddc4815c095703d9959eb2bd', bytes=52028)),
]
LAZY_MENU_SOURCE_PACKET = dict(path='compatibility/rc/main-lazy-menu-historical-source-v1.json',
    sha256='481617cf80e8d68bc568ec89dbd4cb46c7da9432be666f08812675832267a25b', bytes=4873)
SPEC_INVENTORY_HELPER = dict(path='scripts/current-historical-spec-inventory.mjs',
    sha256='aa4b0dca8d08785bb7f230601ec048f43373130dcc0035d0532f5302227d3161', bytes=24963)
PARENT, COMMIT = ('aec05d8f6baf3dfdd92581504291309992abcb89', '1e26eefba6fa380b520ae05cb6f9ff3ea734545a')
POINTER_PARENT, POINTER_COMMIT = ('d648f9de6d325aab1f858130d0cb8d93e5e5adaa', '45bbb3016f631296c08cf0eaa5f54a0e61455cf1')
NEW_CASE = 'historical-legacy-artifact/original-and-shared-cases/src/material/legacy-autocomplete/autocomplete.spec.ts#179'

def _hash(data):
    return hashlib.sha256(data).hexdigest()

def _physical(root, path):
    if not (type(path) is str and path and ('\\' not in path) and ('\x00' not in path)):
        raise AssertionError()
    if not (root.is_dir() and (not root.is_symlink())):
        raise AssertionError()
    cursor = root
    for part in path.split('/'):
        if not (part and part not in ('.', '..')):
            raise AssertionError()
        cursor /= part
        if not not cursor.is_symlink():
            raise AssertionError()
    if not cursor.is_file():
        raise AssertionError()
    return cursor.read_bytes()

def _match(data, ref):
    if not (_hash(data) == ref['sha256'] and len(data) == ref['bytes']):
        raise AssertionError()
def _require(value):
    if not value:
        raise AssertionError()

def _replay(before, edits):
    _require(type(edits) is list)
    cursor, parts = 0, []
    for edit in edits:
        _require(set(edit) == {'offset', 'before', 'after'} and type(edit['offset']) is int and edit['offset'] >= cursor)
        _require(type(edit['before']) is type(edit['after']) is str and edit['before'] != edit['after'])
        old, pos = edit['before'].encode(), edit['offset']
        _require(before[pos:pos + len(old)] == old)
        parts.extend([before[cursor:pos], edit['after'].encode()])
        cursor = pos + len(old)
    return b''.join([*parts, before[cursor:]])

def _json_hash(value):
    return _hash((json.dumps(value, ensure_ascii=False, separators=(',', ':')) + '\n').encode())

def _dialog_inventory(root, git, before):
    path = DIALOG_INVENTORY['path']
    commit = DIALOG_INVENTORY_COMMIT
    _require(git('rev-list', '--parents', '-n', '1', commit).decode().split()
             == [commit, DIALOG_INVENTORY_PARENT])
    _require(git('show', DIALOG_INVENTORY_PARENT + ':' + path) == before)
    current = git('show', commit + ':' + path)
    _match(current, DIALOG_INVENTORY)
    spec = DIALOG_SPEC['path']
    _require(git('log', '--format=%H', DIALOG_SPEC_COMMIT + '^..HEAD', '--', spec)
             .decode().splitlines() == [DIALOG_SPEC_COMMIT])
    spec_bytes = git('show', DIALOG_SPEC_COMMIT + ':' + spec)
    prior_spec = git('show', DIALOG_SPEC_COMMIT + '^:' + spec)
    _match(spec_bytes, DIALOG_SPEC)
    _require(_physical(root, spec) == spec_bytes)
    previous, normalized = map(json.loads, (before, current))
    prior = next(row for row in previous['rows'] if row['candidate'] == spec)
    row = next(row for row in normalized['rows'] if row['candidate'] == spec)
    _require(prior['candidate_sha256'] == _hash(prior_spec))
    _require(row['candidate_sha256'] == DIALOG_SPEC['sha256'])
    _require(row['execution']['bound_to_current_head'] is False and row['execution']['receipt'] is None)
    snapshot = row['prior_candidate_snapshots'].pop()
    _require(snapshot['candidate_sha256'] == prior['candidate_sha256'])
    _require(snapshot['adaptation'] == prior['adaptation'] and snapshot['execution'] == prior['execution'])
    _require(snapshot['current_source_binding'] is False and bool(snapshot['reason']))
    row['candidate_sha256'] = prior['candidate_sha256']
    _require(normalized == previous)
    return current


def _select_modal_inventory(root, git, before):
    path = SELECT_MODAL_INVENTORY['path']
    commit = SELECT_MODAL_INVENTORY_COMMIT
    parent = SELECT_MODAL_INVENTORY_PARENT
    _require(git('rev-list', '--parents', '-n', '1', commit).decode().split() == [commit, parent])
    _require(git('show', parent + ':' + path) == before)
    current = git('show', commit + ':' + path)
    _match(current, SELECT_MODAL_INVENTORY)
    spec = SELECT_MODAL_SPEC['path']
    history = git('log', '--format=%H', SELECT_POSITIONING_SPEC_COMMIT + '..HEAD', '--', spec)
    _require(history.decode().splitlines() == SELECT_MODAL_SPEC_COMMITS)
    prior_spec = git('show', SELECT_POSITIONING_SPEC_COMMIT + ':' + spec)
    current_spec = git('show', parent + ':' + spec)
    _match(current_spec, SELECT_MODAL_SPEC)
    _require(_physical(root, spec) == current_spec)

    previous, normalized = map(json.loads, (before, current))
    prior = next(row for row in previous['rows'] if row['candidate'] == spec)
    row = next(row for row in normalized['rows'] if row['candidate'] == spec)
    _require(prior['candidate_sha256'] == _hash(prior_spec))
    _require(row['candidate_sha256'] == SELECT_MODAL_SPEC['sha256'])
    _require(row['execution']['bound_to_current_head'] is False and row['execution']['receipt'] is None)
    snapshot = row['prior_candidate_snapshots'].pop()
    _require(snapshot['candidate_sha256'] == prior['candidate_sha256'])
    _require(snapshot['adaptation'] == prior['adaptation'] and snapshot['execution'] == prior['execution'])
    _require(snapshot['current_source_binding'] is False and bool(snapshot['reason']))
    row['candidate_sha256'] = prior['candidate_sha256']
    _require(normalized == previous)
    return current


def _lazy_menu_source(root, git, previous, ref):
    path = ref['path']
    commit, parent = LAZY_MENU_TIMING_COMMIT, LAZY_MENU_TIMING_PARENT
    _require(git('rev-list', '--parents', '-n', '1', commit).decode().split() == [commit, parent])
    _require(git('show', parent + ':' + path) == previous)
    current = git('show', commit + ':' + path)
    _match(current, ref)
    # The inventory and the Menu spec have later committed versions, checked by _lifecycle_spec_inventory.
    if path not in (LAZY_MENU_INVENTORY['path'], LAZY_MENU_SPEC['path'], LAZY_MENU_MATRIX['path']):
        _require(_physical(root, path) == current)
    return current


def _lazy_menu_inventory(root, git, before):
    current = _lazy_menu_source(root, git, before, LAZY_MENU_INVENTORY)
    spec = LAZY_MENU_SPEC['path']
    prior_spec = git('show', LAZY_MENU_TIMING_PARENT + ':' + spec)
    _lazy_menu_source(root, git, prior_spec, LAZY_MENU_SPEC)
    _require(git('log', '--format=%H', LAZY_MENU_TIMING_PARENT + '..HEAD', '--', spec)
             .decode().splitlines() == [*LIFECYCLE_SPECS[1]['commits'], LAZY_MENU_TIMING_COMMIT])
    previous, normalized = map(json.loads, (before, current))
    prior = next(row for row in previous['rows'] if row['candidate'] == spec)
    row = next(row for row in normalized['rows'] if row['candidate'] == spec)
    _require(prior['candidate_sha256'] == _hash(prior_spec))
    _require(row['candidate_sha256'] == LAZY_MENU_SPEC['sha256'])
    _require(row['execution']['bound_to_current_head'] is False and row['execution']['receipt'] is None)
    snapshot = row['prior_candidate_snapshots'].pop()
    _require(snapshot['candidate_sha256'] == prior['candidate_sha256'])
    _require(snapshot['adaptation'] == prior['adaptation'] and snapshot['execution'] == prior['execution'])
    _require(snapshot['current_source_binding'] is False and bool(snapshot['reason']))
    row['candidate_sha256'] = prior['candidate_sha256']
    _require(normalized == previous)
    return current


def _pseudo_motion_inventory(root, git, before, frames):
    commit, parent = PSEUDO_MOTION_INVENTORY_COMMIT, PSEUDO_MOTION_INVENTORY_PARENT
    path, spec = PSEUDO_MOTION_INVENTORY['path'], PSEUDO_MOTION_OPTION_SPEC['path']
    _require(git('rev-list', '--parents', '-n', '1', commit).decode().split() == [commit, parent])
    _require(git('show', parent + ':' + path) == before)
    current = git('show', commit + ':' + path)
    _match(current, PSEUDO_MOTION_INVENTORY)

    old_spec, new_spec = (git('show', source + ':' + spec) for source in (parent, commit))
    _match(new_spec, PSEUDO_MOTION_OPTION_SPEC)
    _require(_physical(root, spec) == new_spec)
    _require(git('log', '--format=%H', parent + '..HEAD', '--', spec).decode().split() == [commit])
    previous, normalized = map(json.loads, (before, current))
    old_row = next(row for row in previous['rows'] if row['candidate'] == spec)
    new_row = next(row for row in normalized['rows'] if row['candidate'] == spec)
    _require(old_row['candidate_sha256'] == _hash(old_spec))
    _require(new_row['candidate_sha256'] == PSEUDO_MOTION_OPTION_SPEC['sha256'])
    snapshot = new_row['prior_candidate_snapshots'].pop()
    _require(snapshot['candidate_sha256'] == old_row['candidate_sha256'])
    _require(snapshot['adaptation'] == old_row['adaptation'] and snapshot['execution'] == old_row['execution'])
    _require(snapshot['current_source_binding'] is False and bool(snapshot['reason']))
    new_row['candidate_sha256'] = old_row['candidate_sha256']
    _require(normalized == previous)
    spec_frame = frames[spec]
    _require(spec_frame['after'] == old_spec)
    spec_frame.update(prior_last=spec_frame['last'], last=PSEUDO_MOTION_OPTION_SPEC, after=new_spec)

    pseudo = PSEUDO_MOTION_SOURCE['path']
    pseudo_frame = frames[pseudo]
    _require(pseudo_frame['after'] == git('show', parent + ':' + pseudo))
    final = PSEUDO_MOTION_SOURCE_COMMIT
    _require(git('log', '--format=%H', '--reverse', parent + '..HEAD', '--', pseudo).decode().split() == [commit, final])
    intermediate = dict(path=pseudo, sha256='3ef85692d52e9035732a859d0b48ed69634d28934264021bd08729ba28cc6c9d', bytes=2434)
    prior_source = git('show', commit + ':' + pseudo)
    _match(prior_source, intermediate)
    _require(prior_source == git('show', final + '^:' + pseudo))
    live = git('show', final + ':' + pseudo)
    _match(live, PSEUDO_MOTION_SOURCE)
    pseudo_frame.update(prior_last=pseudo_frame['last'], intermediate_refs=[intermediate],
                        last=PSEUDO_MOTION_SOURCE, after=live)
    return current


def _lifecycle_spec_inventory(root, git, before):
    commit, parent = LIFECYCLE_SPEC_INVENTORY_COMMIT, LIFECYCLE_SPEC_INVENTORY_PARENT
    path = LIFECYCLE_SPEC_INVENTORY['path']
    _require(git('rev-list', '--parents', '-n', '1', commit).decode().split() == [commit, parent])
    _require(git('show', parent + ':' + path) == before)
    current = git('show', commit + ':' + path)
    _match(current, LIFECYCLE_SPEC_INVENTORY)
    _require(_physical(root, path) == current)
    previous, normalized = map(json.loads, (before, current))
    for step in LIFECYCLE_SPECS:
        base, commits, ref = step['base'], step['commits'], step['ref']
        spec = ref['path']
        _require(git('log', '--format=%H', '--reverse', base + '..HEAD', '--', spec).decode().split() == commits)
        old_spec, new_spec = (git('show', source + ':' + spec) for source in (base, commits[-1]))
        _match(new_spec, ref)
        _require(git('show', commit + ':' + spec) == new_spec)
        _require(_physical(root, spec) == new_spec)
        old_row = next(row for row in previous['rows'] if row['candidate'] == spec)
        new_row = next(row for row in normalized['rows'] if row['candidate'] == spec)
        _require(old_row['candidate_sha256'] == _hash(old_spec))
        _require(new_row['candidate_sha256'] == ref['sha256'])
        _require(new_row['execution']['bound_to_current_head'] is False and new_row['execution']['receipt'] is None)
        snapshot = new_row['prior_candidate_snapshots'].pop()
        _require(snapshot['candidate_sha256'] == old_row['candidate_sha256'])
        _require(snapshot['adaptation'] == old_row['adaptation'] and snapshot['execution'] == old_row['execution'])
        _require(snapshot['current_source_binding'] is False and bool(snapshot['reason']))
        new_row['candidate_sha256'] = old_row['candidate_sha256']
    _require(normalized == previous)
    return current


_ACTIVE = {}

@contextmanager
def _transaction(root):
    key = str(root.resolve(strict=True))
    if key in _ACTIVE:
        _ACTIVE[key]['violation'] = True
        raise RuntimeError('reentrant matrix source')
    state = {'violation': False}
    _ACTIVE[key] = state
    try:
        yield
        if not not state['violation']:
            raise AssertionError('swallowed reentrant matrix source')
    finally:
        del _ACTIVE[key]

class CurrentToolMatrixSource:

    def __init__(self, root, *, read=None):
        self.root = Path(root).absolute()
        with _transaction(self.root):
            self._construct(read)

    def _construct(self, read):
        if not (read is None or callable(read)):
            raise AssertionError()
        self._provided, self._bound = (read, {})
        hint_ref = dict(path='compatibility/rc/current-tool-matrix-hint-id-source-successor-v1.json',sha256='1a5a6a9d5650a848ea8df8a9f3efa9715447df1f39b9672327f79f1fd0a86efc',bytes=6743)
        hint_raw=_physical(self.root,hint_ref['path']); _match(hint_raw,hint_ref); hint=json.loads(hint_raw)
        _require(hint['schema_version']==1 and hint['role']=='current-tool-matrix-hint-id-source-successor' and hint['source_only'] is True and hint['historical_programs_executed'] is False and hint['artifact_or_audit_admission_granted'] is False and hint['g11_claim']=='not-passed' and hint['source_parent']=='11767b00a96caa175a206388551c9f014c7513fb' and hint['source_commit']=='7e9ecb0a8fe31d44c1f37b8a509fc58c6ab705ad')
        hint_paths=['projects/ngx-material-legacy/legacy-form-field/form-field.ts','projects/ngx-material-legacy/legacy-form-field/hint.ts','projects/ngx-material-legacy/legacy-form-field/internal/hint-id.ts','tests/form-field-subscript-motion/manual-probe.mjs']
        _require([x['path'] for x in hint['transitions']]==hint_paths and [x['prior_exists'] for x in hint['transitions']]==[True,True,False,True])
        hint_env=dict(PATH=_GIT_PATH,LANG='C',LC_ALL='C',GIT_CONFIG_GLOBAL='/dev/null',GIT_CONFIG_SYSTEM='/dev/null',GIT_TERMINAL_PROMPT='0',GIT_NO_REPLACE_OBJECTS='1',GIT_NO_LAZY_FETCH='1')
        def hint_git(*args): return subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',*args],cwd=self.root,env=hint_env)
        _require(hint_git('rev-list','--parents','-n','1',hint['source_commit']).decode().strip()==hint['source_commit']+' '+hint['source_parent']);hint_git('merge-base','--is-ancestor',hint['source_commit'],'HEAD')
        def packet(path, sha, size, role):
            ref=dict(path='compatibility/rc/'+path,sha256=sha,bytes=size);raw=_physical(self.root,ref['path']);_match(raw,ref);obj=json.loads(raw)
            _require(obj['schema_version']==1 and obj['role']==role and obj['source_only'] is True and obj['historical_programs_executed'] is False and obj['artifact_or_audit_admission_granted'] is False and obj['g11_claim']=='not-passed');return ref,obj
        motion_ref,motion=packet('current-tool-matrix-form-motion-source-v1.json','cf82163179414117d45c6dba00af96e3af97dd872860af66ee8d3b64c4430cd1',1471,'finite-current-matrix-form-motion-source')
        window_ref,window=packet('current-tool-matrix-window-ssr-source-v1.json','ede7efed7973d80638f81d5cb31d65079b39be4f193fa90f9fb381c179db5a2b',1230,'finite-current-matrix-window-ssr-source')
        auto_ref,auto_packet=packet('current-tool-matrix-autocomplete-motion-source-v1.json','0299613337744bcba2a97bf8d523f0fb68acf9e2e42b9ccfa0941b3000e719a2',1033,'finite-current-matrix-autocomplete-motion-source')
        inv_ref,inv=packet('current-tool-matrix-inventory-ce9-source-v1.json','7407ffed2590613bc9ac4c0883eaf37540bab4e0040d2c5004f70ec9d152f26d',10253,'finite-current-matrix-inventory-ce9-source')
        follow_ref,follow=packet('current-tool-matrix-roster-current-v1.json','14a0621c52e0c7479f03f7de0a0ddcd9ecd688407d566a2e3c8655214d029440',16224,'finite-current-tool-matrix-roster-continuation')
        _require(follow['review_test_commit']=='105e605b5af64f1226202b6e0c9c08d3757cfe5b' and [r['path'] for r in follow['review_tests']]==['tests/input_firstcheck_inventory_matrix_probe.mjs', 'tests/test_input_firstcheck_inventory_matrix.py', 'tests/historical_eight_matrix_roster_probe.mjs', 'tests/test_historical_eight_matrix_roster.py', 'tests/option_plain_input_inventory_matrix_probe.mjs', 'tests/test_option_plain_input_inventory_matrix.py'])
        review_tests = []
        for ref in follow['review_tests']:
            path = ref['path']
            archived = hint_git('show', follow['review_test_commit'] + ':' + path)
            _match(archived, ref)
            current = ref
            if path == TOOLTIP_REVIEW['path']:
                _require(hint_git('log', '--format=%H', follow['review_test_commit'] + '..HEAD',
                                  '--', path).decode().splitlines() == [TOOLTIP_REVIEW_COMMIT])
                _require(hint_git('show', TOOLTIP_REVIEW_COMMIT + '^:' + path) == archived)
                current = TOOLTIP_REVIEW
                _match(hint_git('show', TOOLTIP_REVIEW_COMMIT + ':' + path), current)
            _match(_physical(self.root, path), current)
            review_tests.append(current)
        _require(len(motion['transitions'])==1); change=motion['transitions'][0]; _require(change['path']==hint_paths[0] and change['parent']=='c72d0ed6b9bbb918eb08b4c4efb37bcf89894707' and change['commit']=='ceb5ab6ff0b910436768384a622299f4b01d2da3' and change['before']==hint['transitions'][0]['after'])
        def exact(t):
            _require(t['path']==t['before']['path']==t['after']['path'] and hint_git('rev-list','--parents','-n','1',t['commit']).decode().strip()==t['commit']+' '+t['parent']);hint_git('merge-base','--is-ancestor',t['commit'],'HEAD')
            a=hint_git('show',t['parent']+':'+t['path']);b=hint_git('show',t['commit']+':'+t['path']);_match(a,t['before']);_match(b,t['after']);_require(_replay(a,t['edits'])==b);return a,b
        hint_git('merge-base','--is-ancestor',hint['source_commit'],change['parent']);motion_before,motion_after=exact(change)
        form_field_bound, form_field_transitions = current_main_form_field_peer_state_source(self.root)
        form_field = form_field_transitions[change['path']]
        active_field, = (ref for ref in form_field_bound if ref['path'] == change['path'])
        _require(form_field['before'] == change['after'])
        _require(window['predecessor_commit']=='1cb122d2d4ee39949d0be4203aedea0131c20f75');win=window['transition'];_require(win['path']=='compatibility/rc/matrices/full-verify.json' and win['parent']=='5699d6e556b2f248f80eae9460d41fd24d0fc371' and win['commit']=='4b2dde5cdbfc4e79e97d661d0eddfffbfde4ab26');hint_git('merge-base','--is-ancestor',window['predecessor_commit'],win['parent']);win_before,win_after=exact(win);_require(hint_git('show',window['predecessor_commit']+':'+win['path'])==win_before)
        a,b=json.loads(win_before),json.loads(win_after);window_case='csp-ssr/main/server/dom-free-server-and-leaks/render/table-window-scroll';removed=[]
        def remove_case(x):
            if type(x) is list:
                for i in range(len(x)-1,-1,-1):
                    if x[i]==window_case:removed.append(x.pop(i))
                    else:remove_case(x[i])
            elif type(x) is dict:
                for value in x.values():remove_case(value)
        remove_case(b);_require(len(removed)==1 and b==a)
        auto=auto_packet['transition'];_require(auto['path']=='projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts' and auto['parent']==change['parent'] and auto['commit']==change['commit']);auto_before,auto_after=exact(auto);_require(len(auto['edits'])==1 and auto['edits'][0]['before']=='' and auto['edits'][0]['after']=='      providers: [LEGACY_NOOP_ANIMATIONS],\n')
        noop_ref = dict(path='compatibility/rc/main-autocomplete-noop-test-source-v1.json',
            sha256='0d4427b863595f505d7cdaf8fc7a6fe1fa648eb7f3df2e98dacd332e8d0f437a', bytes=1238)
        noop_raw = _physical(self.root, noop_ref['path'])
        _match(noop_raw, noop_ref)
        noop = json.loads(noop_raw)
        _require(noop['schema_version'] == 1 and noop['role'] == 'main-autocomplete-owned-noop-test-source'
            and noop['source_only'] is True and noop['line'] == 'main' and noop['g11_claim'] == 'not-passed')
        _require(noop['before'] == auto['after'])
        noop_before, noop_after = exact(dict(noop, path=auto['path']))
        lifecycle_specs = {step['ref']['path']: step['ref'] for step in LIFECYCLE_SPECS}
        # _lifecycle_spec_inventory compares the working spec with its later committed version.
        _require(noop_before == auto_after and _hash(noop_after) == noop['after']['sha256'])
        _require(hint_git('show', LIFECYCLE_SPECS[0]['base'] + ':' + auto['path']) == noop_after)
        _require(inv['candidate_before_commit']=='768dfecc21b297e9c4d89940283c63c31a03dab2' and inv['candidate_after_commit']=='2c51dc4e31c4dd08d2ec15af0c360bfdddd676ce');inventory=inv['transition'];_require(inventory['path']=='testing/legacy-runner/historical-inventory.json' and inventory['parent']=='cd7830f9f2feeeb639ac0dd99efcd3dc610a22c2' and inventory['commit']=='ce9cd3d0b76e240ad0ffc03e2a05ff41f8f363ab');hint_git('merge-base','--is-ancestor',inv['candidate_before_commit'],inv['candidate_after_commit']);hint_git('merge-base','--is-ancestor',inv['candidate_after_commit'],inventory['parent']);inventory_before,inventory_after=exact(inventory)
        candidates=['projects/ngx-material-legacy/'+p for p in ['legacy-autocomplete/autocomplete.spec.ts','legacy-core/option/option.spec.ts','legacy-menu/menu.spec.ts','legacy-select/select.spec.ts','legacy-table/table.spec.ts','legacy-tabs/tab-header.spec.ts','legacy-tooltip/tooltip.spec.ts']];_require([r['path'] for r in inv['changed']]==candidates)
        a,b=json.loads(inventory_before),json.loads(inventory_after);_require(len(a['rows'])==len(b['rows'])==57 and len(a['shared_suite_shims'])==21);changed=[]
        for x,y in zip(a['rows'],b['rows']):
            _require(x['candidate']==y['candidate'])
            if x==y:continue
            changed.append(x['candidate']);row=next(r for r in inv['changed'] if r['path']==x['candidate']);_require(x['candidate_sha256']==row['before'] and y['candidate_sha256']==row['after'] and _hash(hint_git('show',inv['candidate_before_commit']+':'+x['candidate']))==row['before'] and _hash(hint_git('show',inv['candidate_after_commit']+':'+x['candidate']))==row['after'] and y['execution']==x['execution'] and y['execution']['bound_to_current_head'] is False);snapshot=y['prior_candidate_snapshots'].pop();_require(set(snapshot)=={'adaptation','candidate_sha256','current_source_binding','execution','reason'} and snapshot['candidate_sha256']==x['candidate_sha256'] and snapshot['adaptation']==x['adaptation'] and snapshot['execution']==x['execution'] and snapshot['current_source_binding'] is False and bool(snapshot['reason']));y['candidate_sha256']=x['candidate_sha256']
        _require(changed==candidates and b==a)
        expected=[('projects/ngx-material-legacy/legacy-input/input.spec.ts','20130e561440b9f44554035b83e5ea3a757f94f9'),('projects/ngx-material-legacy/legacy-input/input.ts','20130e561440b9f44554035b83e5ea3a757f94f9'),(win['path'],'2e85a9c7c74102b7307cfcc5dfaec5d6d5c1331c'),(inventory['path'],'2e85a9c7c74102b7307cfcc5dfaec5d6d5c1331c'),(win['path'],'aa34d99a64b6c02f0b267ccbcb9407f4f9139592'),('projects/ngx-material-legacy/legacy-core/option/option.spec.ts','f9aac126ea70fd83731b62305c07fdb993aa3334'),('projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts','f9aac126ea70fd83731b62305c07fdb993aa3334'),(win['path'],'105e605b5af64f1226202b6e0c9c08d3757cfe5b'),(inventory['path'],'105e605b5af64f1226202b6e0c9c08d3757cfe5b')];_require([(t['path'],t['commit']) for t in follow['transitions']]==expected)
        frames = {}
        transition_images = {}
        for t in follow['transitions']:
            before, after = exact(t)
            transition_images[t['commit'], t['path']] = before, after
            frame = frames.setdefault(t['path'], {'before': before, 'first': t['before'], 'after': before})
            _require(frame['after'] == before)
            frame.update(after=after, last=t['after'])
        _require(frames[win['path']]['before']==win_after and frames[inventory['path']]['before']==inventory_after)
        groups=[['legacy-input/input.spec.ts#117','legacy-input/input.spec.ts#118'],['legacy-select/select.spec.ts#274','legacy-select/select.spec.ts#275','legacy-select/select.spec.ts#276','legacy-select/select.spec.ts#277','legacy-table/table.spec.ts#29','legacy-table/table.spec.ts#30','legacy-tabs/tab-header.spec.ts#40','legacy-tooltip/tooltip.spec.ts#71'],['legacy-core/option/option.spec.ts#15','legacy-core/option/option.spec.ts#16']]
        def ids(x):return x['checks'][4]['acceptance']['cases_by_line']['main']['original-and-shared-cases']
        matrix_edges = (t for t in follow['transitions'] if t['path'] == win['path'])
        for t, group in zip(matrix_edges, groups, strict=True):
            previous, next_matrix = map(json.loads, transition_images[t['commit'], t['path']])
            before, after = ids(previous), ids(next_matrix)
            added = [case_id for case_id in after if case_id not in before]
            _require([case_id.split('/src/material/')[1] for case_id in added] == group)
            _require(len(set(after)) == len(after) and [case_id for case_id in after if case_id not in added] == before)
            after[:] = before
            _require(next_matrix == previous)
        inventory_edges = (t for t in follow['transitions'] if t['path'] == inventory['path'])
        candidate_paths = ('projects/ngx-material-legacy/legacy-input/input.spec.ts',
                           'projects/ngx-material-legacy/legacy-core/option/option.spec.ts')
        for t, path in zip(inventory_edges, candidate_paths, strict=True):
            previous, next_inventory = map(json.loads, transition_images[t['commit'], t['path']])
            before_rows = [row for row in previous['rows'] if row['candidate'] == path]
            after_rows = [row for row in next_inventory['rows'] if row['candidate'] == path]
            _require(len(before_rows) == len(after_rows) == 1)
            before, after = before_rows[0], after_rows[0]
            _require(before['candidate_sha256'] == frames[path]['first']['sha256'])
            _require(after['candidate_sha256'] == frames[path]['last']['sha256'])
            snapshot = after['prior_candidate_snapshots'].pop()
            _require(snapshot['candidate_sha256'] == before['candidate_sha256'])
            _require(snapshot['adaptation'] == before['adaptation'] and snapshot['execution'] == before['execution'])
            _require(snapshot['current_source_binding'] is False)
            _require(after['execution']['bound_to_current_head'] is False and after['execution']['receipt'] is None)
            after['candidate_sha256'] = before['candidate_sha256']
            _require(next_inventory == previous)
        tooltip_raw = _physical(self.root, TOOLTIP_PACKET['path'])
        _match(tooltip_raw, TOOLTIP_PACKET)
        tooltip = json.loads(tooltip_raw)
        tooltip_spec, tooltip_inventory = tooltip['product_changes'][1], tooltip['inventory_change']
        _require(tooltip_spec['path'] == 'projects/ngx-material-legacy/legacy-tooltip/tooltip.spec.ts')
        _require(tooltip_inventory['path'] == inventory['path'])
        inventory_frame = frames[inventory['path']]
        _require(inventory_frame['last'] == tooltip_inventory['before'])

        def tooltip_edge(row):
            path, parent, commit = row['path'], row['source_parent'], row['source_commit']
            _require(hint_git('rev-list', '--parents', '-n', '1', commit).decode().split() == [commit, parent])
            history = ([LIFECYCLE_SPEC_INVENTORY_COMMIT, PSEUDO_MOTION_INVENTORY_COMMIT, LAZY_MENU_TIMING_COMMIT, SELECT_MODAL_INVENTORY_COMMIT, DIALOG_INVENTORY_COMMIT, LABEL_INPUT_INVENTORY_COMMIT,
                        CURRENT_SPEC_INVENTORY_COMMIT, commit] if row is tooltip_inventory else [commit])
            _require(hint_git('log', '--format=%H', parent + '..HEAD', '--', path).decode().split() == history)
            before, after = (hint_git('show', revision + ':' + path) for revision in (parent, commit))
            _match(before, row['before'])
            _match(after, row['after'])
            return before, after

        spec_before, spec_after = tooltip_edge(tooltip_spec)
        inventory_before_current, inventory_after_current = tooltip_edge(tooltip_inventory)
        previous, next_inventory = map(json.loads, (inventory_before_current, inventory_after_current))
        old_tooltip, current_tooltip = previous['rows'][56], next_inventory['rows'][56]
        _require(old_tooltip['candidate'] == current_tooltip['candidate'] == tooltip_spec['path'])
        _require(old_tooltip['candidate_sha256'] == tooltip_spec['before']['sha256'])
        _require(current_tooltip['candidate_sha256'] == tooltip_spec['after']['sha256'])
        saved = current_tooltip['prior_candidate_snapshots'][-1]
        _require(saved['candidate_sha256'] == old_tooltip['candidate_sha256'])
        _require(saved['adaptation'] == old_tooltip['adaptation'] and saved['execution'] == old_tooltip['execution'])
        _require(saved['current_source_binding'] is False)
        _require(current_tooltip['prior_candidate_snapshots'][:-1] == old_tooltip.get('prior_candidate_snapshots', []))
        _require(current_tooltip['execution']['bound_to_current_head'] is False)
        next_inventory['rows'][56] = old_tooltip
        _require(next_inventory == previous)
        frames[tooltip_spec['path']] = dict(before=spec_before, after=spec_after,
                                           first=tooltip_spec['before'], last=tooltip_spec['after'])
        inventory_path = inventory['path']
        _require(hint_git('rev-list', '--parents', '-n', '1', CURRENT_SPEC_INVENTORY_COMMIT).decode().split()
                 == [CURRENT_SPEC_INVENTORY_COMMIT, CURRENT_SPEC_INVENTORY_PARENT])
        _require(hint_git('show', CURRENT_SPEC_INVENTORY_PARENT + ':' + inventory_path) == inventory_after_current)
        live_inventory = hint_git('show', CURRENT_SPEC_INVENTORY_COMMIT + ':' + inventory_path)
        _match(live_inventory, CURRENT_SPEC_INVENTORY)
        previous, normalized = map(json.loads, (inventory_after_current, live_inventory))
        _require(len(previous['rows']) == len(normalized['rows']) == 57)
        source_commits = {
            'projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts':
                'c18c436700bfb6ec95b09aa4a27f6c4e0f7e3e6b',
            'projects/ngx-material-legacy/legacy-select/select.spec.ts':
                SELECT_POSITIONING_SPEC_COMMIT,
        }
        changed = []
        current_specs = []
        for prior, current in zip(previous['rows'], normalized['rows']):
            if prior == current:
                continue
            path = current['candidate']
            _require(prior['candidate'] == path)
            changed.append(path)
            source_commit = source_commits[path]
            _require(hint_git('log', '-1', '--format=%H', CURRENT_SPEC_INVENTORY_PARENT, '--', path).decode().strip()
                     == source_commit)
            source = hint_git('show', source_commit + ':' + path)
            _require(_hash(source) == current['candidate_sha256'])
            if path != SELECT_MODAL_SPEC['path'] and path not in lifecycle_specs:
                _require(_physical(self.root, path) == source)
            current_specs.append(dict(path=path, sha256=current['candidate_sha256'], bytes=len(source)))
            saved = current['prior_candidate_snapshots'].pop()
            _require(saved['candidate_sha256'] == prior['candidate_sha256'])
            _require(saved['adaptation'] == prior['adaptation'] and saved['execution'] == prior['execution'])
            _require(saved['current_source_binding'] is False and bool(saved['reason']))
            current['candidate_sha256'] = prior['candidate_sha256']
        _require(changed == list(source_commits) and normalized == previous)
        inventory_frame.update(after=live_inventory, last=CURRENT_SPEC_INVENTORY)
        autocomplete_control_ref = dict(path='compatibility/rc/qualification/main-current-autocomplete-control-value-roles-v1.json',
            sha256='a8366c45d1367fd0be59389c7e13c8bcaca31fafe7996febf67a3e9e1d87b80c', bytes=5822)
        autocomplete_control_raw = _physical(self.root, autocomplete_control_ref['path'])
        _match(autocomplete_control_raw, autocomplete_control_ref)
        autocomplete_control = json.loads(autocomplete_control_raw)
        control_commit, control_before, control_after = (autocomplete_control[key] for key in ('source_commit', 'source_before', 'source_after'))
        control_path = control_before['path']
        _require(autocomplete_control['schema_version'] == 1 and autocomplete_control['line'] == 'main')
        _require(control_path == 'projects/ngx-material-legacy/legacy-autocomplete/internal/autocomplete-trigger-base.ts')
        _require(control_after['path'] == control_path and control_path not in frames)
        _require(hint_git('log', '--format=%H', control_commit + '^..HEAD', '--', control_path).decode().splitlines() == [control_commit])
        control_prior = hint_git('show', control_commit + '^:' + control_path)
        control_current = hint_git('show', control_commit + ':' + control_path)
        _match(control_prior, control_before)
        _match(control_current, control_after)
        frames[control_path] = dict(before=control_prior, after=control_current, first=control_before, last=control_after)
        input_label_ref = dict(path='compatibility/rc/current-main-form-field-label-lifetime-input-spec-v1.json', sha256='c109930be64d3122fe5b653828871f11263355d0ec55ce7b607d21d6a23edf96', bytes=748)
        input_label_bytes = _physical(self.root, input_label_ref['path'])
        _match(input_label_bytes, input_label_ref)
        input_label = json.loads(input_label_bytes)
        _require(input_label['schema_version'] == 1 and input_label['line'] == 'main')
        _require(input_label['role'] == 'current Form Field label lifetime Input source' and input_label['source_only'] is True)
        input_path = 'projects/ngx-material-legacy/legacy-input/input.spec.ts'
        input_frame = frames[input_path]
        _require(input_frame['last'] == input_label['before'] and input_label['after']['path'] == input_path)
        history = hint_git('log', '--format=%H', '--reverse', input_label['before_commit']+'..HEAD', '--', input_path)
        _require(history.decode().splitlines() == input_label['commits'] and input_label['commits'][-1] == input_label['after_commit'])
        previous_input = hint_git('show', input_label['before_commit']+':'+input_path)
        current_input = hint_git('show', input_label['after_commit']+':'+input_path)
        _require(previous_input == input_frame['after'])
        _match(current_input, input_label['after'])
        input_frame.update(prior_last=input_frame['last'], last=input_label['after'], after=current_input)
        _require(hint_git('rev-list', '--parents', '-n', '1', LABEL_INPUT_INVENTORY_COMMIT).decode().split()
                 == [LABEL_INPUT_INVENTORY_COMMIT, LABEL_INPUT_INVENTORY_PARENT])
        _require(hint_git('show', LABEL_INPUT_INVENTORY_PARENT + ':' + inventory_path) == live_inventory)
        label_inventory = hint_git('show', LABEL_INPUT_INVENTORY_COMMIT + ':' + inventory_path)
        _match(label_inventory, LABEL_INPUT_INVENTORY)
        old_inventory, next_inventory = map(json.loads, (live_inventory, label_inventory))
        old_row = next(row for row in old_inventory['rows'] if row['candidate'] == input_path)
        next_row = next(row for row in next_inventory['rows'] if row['candidate'] == input_path)
        _require(old_row['candidate_sha256'] == input_label['before']['sha256'])
        _require(next_row['candidate_sha256'] == input_label['after']['sha256'])
        _require(next_row['execution']['bound_to_current_head'] is False and next_row['execution']['receipt'] is None)
        saved_input = next_row['prior_candidate_snapshots'].pop()
        _require(saved_input['candidate_sha256'] == old_row['candidate_sha256'])
        _require(saved_input['adaptation'] == old_row['adaptation'] and saved_input['execution'] == old_row['execution'])
        _require(saved_input['current_source_binding'] is False and bool(saved_input['reason']))
        next_row['candidate_sha256'] = old_row['candidate_sha256']
        _require(next_inventory == old_inventory)
        dialog_inventory = _dialog_inventory(self.root, hint_git, label_inventory)
        select_inventory = _select_modal_inventory(self.root, hint_git, dialog_inventory)
        menu_inventory = _lazy_menu_inventory(self.root, hint_git, select_inventory)
        motion_inventory = _pseudo_motion_inventory(self.root, hint_git, menu_inventory, frames)
        lifecycle_inventory = _lifecycle_spec_inventory(self.root, hint_git, motion_inventory)
        inventory_frame.update(after=lifecycle_inventory, last=LIFECYCLE_SPEC_INVENTORY,
                               intermediate_refs=[SELECT_MODAL_INVENTORY, LAZY_MENU_INVENTORY, PSEUDO_MOTION_INVENTORY])
        current_specs = [SELECT_MODAL_SPEC if ref['path'] == SELECT_MODAL_SPEC['path'] else ref
                         for ref in current_specs if ref['path'] not in lifecycle_specs]
        current_specs.extend([DIALOG_SPEC, PSEUDO_MOTION_OPTION_SPEC, *lifecycle_specs.values()])
        matrix_path = LABEL_INPUT_MATRIX['path']
        matrix_frame = frames[matrix_path]
        _require(hint_git('rev-list', '--parents', '-n', '1', LABEL_INPUT_MATRIX_COMMIT).decode().split()
                 == [LABEL_INPUT_MATRIX_COMMIT, LABEL_INPUT_INVENTORY_COMMIT])
        _require(hint_git('log', '--format=%H', LABEL_INPUT_INVENTORY_COMMIT + '..HEAD', '--', matrix_path)
                 .decode().splitlines() == [LIFECYCLE_MATRIX_COMMIT, LAZY_MENU_TIMING_COMMIT, LABEL_INPUT_MATRIX_COMMIT])
        old_matrix = hint_git('show', LABEL_INPUT_INVENTORY_COMMIT + ':' + matrix_path)
        _require(old_matrix == matrix_frame['after'])
        label_matrix = hint_git('show', LABEL_INPUT_MATRIX_COMMIT + ':' + matrix_path)
        _match(label_matrix, LABEL_INPUT_MATRIX)
        next_matrix = json.loads(label_matrix)
        historical = next(check for check in next_matrix['checks'] if check['check_id'] == 'historical-legacy-artifact')
        case_ids = historical['acceptance']['cases_by_line']['main']['original-and-shared-cases']
        case_index = case_ids.index(LABEL_INPUT_CASE)
        _require(case_index > 0 and case_ids[case_index - 1].endswith('/legacy-input/input.spec.ts#118'))
        case_ids.pop(case_index)
        _require(next_matrix == json.loads(old_matrix))
        menu_matrix = _lazy_menu_source(self.root, hint_git, label_matrix, LAZY_MENU_MATRIX)
        revised_matrix = json.loads(menu_matrix)
        historical = next(check for check in revised_matrix['checks'] if check['check_id'] == 'historical-legacy-artifact')
        case_ids = historical['acceptance']['cases_by_line']['main']['original-and-shared-cases']
        case_index = case_ids.index(LAZY_MENU_CASE)
        _require(case_index > 0 and case_ids[case_index - 1].endswith('/legacy-menu/menu.spec.ts#159'))
        case_ids.pop(case_index)
        _require(revised_matrix == json.loads(label_matrix))
        _require(hint_git('show', LIFECYCLE_MATRIX_COMMIT + '^:' + matrix_path) == menu_matrix)
        latest_matrix = hint_git('show', LIFECYCLE_MATRIX_COMMIT + ':' + matrix_path)
        _match(latest_matrix, LIFECYCLE_MATRIX)
        _require(_physical(self.root, matrix_path) == latest_matrix)
        restored = json.loads(latest_matrix)
        def historical_ids(value):
            check = next(c for c in value['checks'] if c['check_id'] == 'historical-legacy-artifact')
            return check['acceptance']['cases_by_line']['main']['original-and-shared-cases']
        prior = json.loads(menu_matrix)
        retained = set(historical_ids(prior))
        cases = historical_ids(restored)
        _require(len(cases) == len(set(cases)) == len(retained) + 16)
        cases[:] = [case for case in cases if case in retained]
        _require(restored == prior)
        matrix_frame.update(prior_last=matrix_frame['last'], last=LIFECYCLE_MATRIX, after=latest_matrix,
                            intermediate_refs=[LABEL_INPUT_MATRIX, LAZY_MENU_MATRIX])
        chip_execution_ref = dict(path='compatibility/rc/main-current-chip-lifecycle-execution-source-v1.json',
            sha256='95d4044075c57dca0809086a48c950c27ae33c29730926f6277a4e60cded522a',bytes=1100)
        chip_execution_raw = _physical(self.root,chip_execution_ref['path'])
        _match(chip_execution_raw,chip_execution_ref)
        chip_step, = json.loads(chip_execution_raw)['steps']
        chip_update, = chip_step['updates']
        chip_path, chip_before, chip_after = (chip_update[key] for key in ('path','before','after'))
        _require(chip_path == chip_before['path'] == chip_after['path'] == 'scripts/upstream-historical-behavior-evidence.mjs')
        chip_commit, chip_parent = chip_step['commit'], chip_step['parent']
        _require(hint_git('rev-list','--parents','-n','1',chip_commit).decode().split() == [chip_commit,chip_parent])
        history_ref = dict(path='compatibility/rc/main-current-historical-runtime-readers-v1.json',
            sha256='8973aaf89c46c46f789dd1d90f9cabf89de63a7c2331e7943a95189145eaeae4',bytes=3431)
        history_raw = _physical(self.root,history_ref['path'])
        _match(history_raw,history_ref)
        history_packet = json.loads(history_raw)
        _require(history_packet['role']=='main current named historical review source inventory transition')
        _require(history_packet['line']=='main' and history_packet['source_scope_only'] is True)
        history_step = history_packet['steps'][0]
        history_update, = history_step['updates']
        history_before, history_after = (history_update[key] for key in ('before','after'))
        _require(history_update['path']==chip_path and history_before==chip_after and history_after['path']==chip_path)
        history_commit, history_parent = (history_step[key] for key in ('commit','parent'))
        _require(hint_git('rev-list','--parents','-n','1',history_commit).decode().split()==[history_commit,history_parent])
        hint_git('merge-base','--is-ancestor',chip_commit,history_parent)
        retained_audit_ref = dict(path='compatibility/rc/main-current-retained-audit-proofs-source-v1.json',
            sha256='e7f25929289aaa73c02e68fe269da891502ab322978ffdc4c2f16d1684492b02', bytes=3915)
        retained_audit_raw = _physical(self.root,retained_audit_ref['path'])
        _match(retained_audit_raw,retained_audit_ref)
        retained_audit = json.loads(retained_audit_raw)
        _require(retained_audit['role'] == 'main retained upstream proof source bindings')
        _require(retained_audit['line'] == 'main')
        retained_step = retained_audit['steps'][1]
        retained_update = next(row for row in retained_step['updates'] if row['path'] == chip_path)
        _require(retained_update['before'] == history_after and retained_update['after']['path'] == chip_path)
        retained_commit, retained_parent = (retained_step[key] for key in ('commit','parent'))
        _require(hint_git('rev-list','--parents','-n','1',retained_commit).decode().split() ==
                 [retained_commit,retained_parent])
        menu_raw = _physical(self.root, LAZY_MENU_SOURCE_PACKET['path'])
        _match(menu_raw, LAZY_MENU_SOURCE_PACKET)
        menu_packet = json.loads(menu_raw)
        _require(menu_packet['schema_version'] == 1 and menu_packet['line'] == 'main')
        _require(menu_packet['role'] == 'main lazy Menu historical case and source transition')
        _require(menu_packet['source_scope_only'] is True and menu_packet['artifact_or_audit_admission_granted'] is False)
        menu_step = menu_packet['steps'][1]
        menu_commit, menu_parent = (menu_step[key] for key in ('commit','parent'))
        menu_update, = [row for row in menu_step['updates'] if row['path'] == chip_path]
        _require(menu_update['before'] == retained_update['after'] and menu_update['after']['path'] == chip_path)
        _require(hint_git('rev-list','--parents','-n','1',menu_commit).decode().split() == [menu_commit,menu_parent])
        _require(hint_git('log','--format=%H','--reverse',chip_parent+'..HEAD','--',chip_path).decode().splitlines()
                 == [chip_commit,history_commit,retained_commit,menu_commit])
        before_chip, after_chip = (hint_git('show',revision+':'+chip_path) for revision in (chip_parent,chip_commit))
        _match(before_chip,chip_before)
        _match(after_chip,chip_after)
        _require(hint_git('show',history_parent+':'+chip_path)==after_chip)
        current_history = hint_git('show',history_commit+':'+chip_path)
        _match(current_history,history_after)
        _require(hint_git('show',retained_parent+':'+chip_path) == current_history)
        retained_history = hint_git('show',retained_commit+':'+chip_path)
        _match(retained_history,retained_update['after'])
        _require(hint_git('show',menu_parent+':'+chip_path) == retained_history)
        menu_history = hint_git('show',menu_commit+':'+chip_path)
        _match(menu_history,menu_update['after'])
        _require(chip_path not in frames)
        frames[chip_path] = dict(before=before_chip,after=menu_history,first=chip_before,
                                 prior_last=chip_after,intermediate_refs=[history_after,retained_update['after']],
                                 last=menu_update['after'])
        for frame in frames.values():_match(_physical(self.root,frame['last']['path']),frame['last'])
        for t in hint['transitions']:
            _require(t['before']['path']==t['after']['path']==t['path']);before=hint_git('show',hint['source_parent']+':'+t['path']) if t['prior_exists'] else b''
            if not t['prior_exists']: _require(hint_git('ls-tree',hint['source_parent'],'--',t['path'])==b'')
            after=hint_git('show',hint['source_commit']+':'+t['path']);_match(before,t['before']);_match(after,t['after']);_require(_replay(before,t['edits'])==after and (motion_before if t['path']==change['path'] else _physical(self.root,t['path']))==after)
        _require(hint['packed_evidence']['artifact_sha256']=='877c8b62e1ea9b134d838043dda436abb4ccf9515041640fdb05dc6113727b0b' and hint['packed_evidence']['regular_members']==512 and hint['packed_evidence']['changed_members']==3)
        def current_ref(ref):
            if ref['path']==inventory['path']:
                _require(ref==inventory['before']);return frames[inventory['path']]['last']
            if ref['path']==win['path']:
                _require(ref==win['before']);return frames[win['path']]['last']
            if ref['path']==auto['path']:
                _require(ref==auto['before']);return lifecycle_specs[auto['path']]
            frame=frames.get(ref['path'])
            if frame:
                _require(ref in (frame['first'],frame.get('prior_last'),*frame.get('intermediate_refs',()),frame['last']));return frame['last']
            transition=next((x for x in hint['transitions'] if x['path']==ref['path']),None)
            if transition is None:return ref
            _require(ref in (transition['before'],transition['after']));return active_field if ref['path']==change['path'] else transition['after']
        # Prebind the whole named frame before the first supplied callback.
        roster_ref = dict(path='compatibility/rc/current-tool-matrix-live-frame-roster-v1.json', sha256='a96a3921bbf2e553cdf94f0cc4c9a66390ccd537fcb80b8255e3afc0ceea5ba4', bytes=7180)
        roster_raw = _physical(self.root, roster_ref['path']); _match(roster_raw, roster_ref); roster = json.loads(roster_raw)
        _require(roster['schema_version'] == 1 and roster['role'] == 'current-tool-matrix-live-frame-roster' and roster['source_only'] is True and len(roster['refs']) == 35 and len({x['path'] for x in roster['refs']}) == 35)
        self_ref = dict(path=SELF, sha256=_hash(_IMAGE), bytes=len(_IMAGE))
        for ref in [self_ref, LIVE_PACKET, TOOLTIP_PACKET, SPEC_INVENTORY_HELPER, roster_ref, hint_ref, motion_ref, autocomplete_control_ref, input_label_ref, chip_execution_ref, history_ref, retained_audit_ref, LAZY_MENU_SOURCE_PACKET, *[r for r in form_field_bound if r['path'] != change['path']],window_ref,auto_ref,noop_ref,inv_ref,follow_ref,*review_tests, hint['source_review'], *[current_ref(x) for x in roster['refs']], *[frame['last'] for frame in frames.values() if not any(r['path']==frame['last']['path'] for r in roster['refs'])], *[current_ref(t['after']) for t in hint['transitions'] if not any(r['path']==t['path'] for r in roster['refs'])]]:
            _require(ref['path'] not in self._bound); _match(_physical(self.root,ref['path']),ref); self._bound[ref['path']] = dict(ref)
        for ref in current_specs:
            prior = self._bound.setdefault(ref['path'], ref)
            _require(prior == ref)
        self._member(hint_ref); self._member(motion_ref);self._member(window_ref);self._member(auto_ref);self._member(inv_ref);self._member(follow_ref);self._member(hint['source_review'])
        for t in hint['transitions']: self._member(current_ref(t['after']))
        if not json.loads(self._read('projects/ngx-material-legacy/package.json'))['version'].startswith('22.'):
            raise AssertionError()
        if not self._read(SELF) == _IMAGE:
            raise AssertionError()
        packet = json.loads(self._member(PACKET))
        if not (packet['schema_version'] == 1 and packet['role'] == 'current-tool-matrix-source-successor'):
            raise AssertionError()
        if not (packet['source_parent'] == PARENT and packet['source_commit'] == COMMIT):
            raise AssertionError()
        if not (packet['historical_programs_executed'] is False and packet['artifact_or_audit_admission_granted'] is False):
            raise AssertionError()
        env = dict(PATH=_GIT_PATH, LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')

        def git(*args):
            return subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0', *args], cwd=self.root, env=env)
        final = json.loads(self._member(FINAL_PACKET))
        _require(final['schema_version'] == 1 and final['role'] == 'current-tool-matrix-final-product-successor' and final['base_commit'] == '04daa4f8c' and final['source_commit'] == '6b88db228feff1f1598b50fbc00bc17e45d6c899' and final['historical_programs_executed'] is False and final['artifact_or_audit_admission_granted'] is False and final['predecessor_packet'] == INPUT_PACKET)
        git('merge-base', '--is-ancestor', final['base_commit'], final['source_commit'])
        # Historical bytes support only the earlier replay, never the live binding.
        live = json.loads(self._member(LIVE_PACKET)); _require(live['frame_roster'] == roster_ref); _require(live['schema_version'] == 1 and live['role'] == 'current-tool-matrix-reviewed-live-product-source-successor' and live['source_only'] is True and live['historical_programs_executed'] is False and live['artifact_or_audit_admission_granted'] is False and live['historical_cases_changed'] is False)
        form = live['form_field']; _require(form['path'] == 'projects/ngx-material-legacy/legacy-form-field/form-field.ts' and form['parent'] == 'd0b99b5b6975859ca4eff8aa55dd97e4dfeb4749' and form['commit'] == 'a798ff9c58cdd539f115eda00b7cdd898d035353' and form['before']['path'] == form['after']['path'] == form['path'])
        _require(git('rev-list','--parents','-n','1',form['commit']).decode().strip() == form['commit'] + ' ' + form['parent'])
        git('merge-base','--is-ancestor',form['commit'],'HEAD')
        old_form,new_form = git('show',form['parent']+':'+form['path']),git('show',form['commit']+':'+form['path']); _match(old_form,form['before']); _match(new_form,form['after']); _require(_replay(old_form,form['edits']) == new_form and form['after']==hint['transitions'][0]['before']); self._member(current_ref(form['after']))
        receipt=json.loads(self._member(live['receipt'])); _require(receipt['base_head'] == form['parent'] and receipt['root_executed']['source_replay_exit_code'] == 0 and receipt['root_executed']['mutation_rejections'] == 120 and receipt['reviewed_native_and_ssr_evidence']['candidate_motion_cells'] == 11 and receipt['reviewed_native_and_ssr_evidence']['ssr_four_states_equal_to_a488'] is True and receipt['reviewed_native_and_ssr_evidence']['root_repeated_native_suite'] is False)
        _require(len(live['support']) == 9 and len({x['path'] for x in live['support']}) == 9)
        _require(len(receipt['changes']) == 9)
        for ref in live['support']:
            rows=[row for row in receipt['changes'] if row['path'].endswith('/'+ref['path'])]; _require(len(rows) == 1 and rows[0]['sha256'] == ref['sha256'] and rows[0]['bytes'] == ref['bytes']); self._member(current_ref(ref))
        _require(next(x for x in live['support'] if x['path'] == form['path']) == form['after'])
        def historical_member(ref):
            frame=frames.get(ref['path'])
            if frame and ref==frame['first']:
                self._member(current_ref(ref));return bytes(frame['before'])
            if ref['path']==inventory['path'] and ref==inventory['before']:
                self._member(current_ref(ref));return bytes(inventory_before)
            if ref['path']==auto['path'] and ref==auto['before']:
                self._member(current_ref(ref));return bytes(auto_before)
            if ref['path']==win['path'] and ref==win['before']:
                self._member(current_ref(ref));return bytes(win_before)
            if ref['path'] == form['path'] and ref['sha256'] == form['before']['sha256']:
                _require(ref == form['before']); return bytes(old_form)
            return self._member(ref)
        transitions = final['source_transitions'] + final['structural_transitions']; _require(len(final['source_transitions']) == 5 and len(final['structural_transitions']) == 2)
        for t in transitions:
            _require(t['before']['path'] == t['after']['path'] == t['path']); old = self._member(t['archive']); now = historical_member(t['after']); _match(old,t['before']); _require(_replay(old,t['edits']) == now)
            if t in final['source_transitions']: _require(git('show',final['base_commit']+':'+t['path']) == old and git('show',final['source_commit']+':'+t['path']) == now)
        def old_member(ref):
            t = next((x for x in transitions if x['path'] == ref['path'] and x['before']['sha256'] == ref['sha256'] and x['before']['bytes'] == ref['bytes']), None)
            return self._member(t['archive']) if t is not None else historical_member(ref)
        old_roster = json.loads(self._member(final['predecessor_registry'])); new_roster = json.loads(self._member(final['current_registry']))
        _require(final['predecessor_registry']['sha256'] == '9ea6a63cec33d906e2ccea1d5d0b32b9dc5582691adde4d48387b5ae9766de37' and len(old_roster['cases']) == 2324 and len(new_roster['cases']) == 2329 and len(final['new_cases']) == 5)
        add_ids = [x['case_id'] for x in final['new_cases']]; _require([x.split('/')[-1] for x in add_ids] == ['autocomplete.spec.ts#180','input.spec.ts#113','input.spec.ts#114','input.spec.ts#115','input.spec.ts#116'] and len(set(add_ids)) == 5)
        for row in final['new_cases']: _require(next(x for x in new_roster['cases'] if x['case_id'] == row['case_id']) == row)
        restored = copy.deepcopy(new_roster); restored['cases'] = [x for x in restored['cases'] if x['case_id'] not in add_ids]; restored['ids'] = [x for x in restored['ids'] if x not in add_ids]; restored['direct_cases'] -= 5; _require(restored == old_roster)
        mt,it = final['structural_transitions']; _require(mt['path'] == 'compatibility/rc/matrices/full-verify.json' and it['path'] == 'testing/legacy-runner/historical-inventory.json')
        old_m,new_m = json.loads(self._member(mt['archive'])),json.loads(historical_member(mt['after'])); ids=lambda x:x['checks'][4]['acceptance']['cases_by_line']['main']['original-and-shared-cases']; _require(ids(old_m) == old_roster['ids'] and ids(new_m) == new_roster['ids']); restored_m=copy.deepcopy(new_m); restored_m['checks'][4]['acceptance']['cases_by_line']['main']['original-and-shared-cases']=ids(old_m); _require(restored_m == old_m)
        old_i,new_i=json.loads(self._member(it['archive'])),json.loads(historical_member(it['after'])); restored_i=copy.deepcopy(new_i); _require(len(old_i['rows']) == 57 and len(old_i['shared_suite_shims']) == 21)
        for path in ('projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts','projects/ngx-material-legacy/legacy-input/input.spec.ts'):
            a=[x for x in old_i['rows'] if x['candidate'] == path]; b=[x for x in restored_i['rows'] if x['candidate'] == path]; t=next(x for x in final['source_transitions'] if x['path'] == path); _require(len(a) == len(b) == 1 and a[0]['candidate_sha256'] == t['before']['sha256'] and b[0]['candidate_sha256'] == t['after']['sha256']); snapshot=b[0]['prior_candidate_snapshots'].pop(); _require(snapshot['candidate_sha256'] == a[0]['candidate_sha256'] and snapshot['adaptation'] == a[0]['adaptation'] and snapshot['execution'] == a[0]['execution'] and snapshot['current_source_binding'] is False and bool(snapshot['reason'])); b[0]['candidate_sha256']=a[0]['candidate_sha256']
        _require(restored_i == old_i)
        for parent, commit in ((PARENT, COMMIT), (POINTER_PARENT, POINTER_COMMIT)):
            if not git('rev-list', '--parents', '-n', '1', commit).decode().strip() == commit + ' ' + parent:
                raise AssertionError()
        before, after = (git('show', PARENT + ':' + packet['before']['path']), git('show', COMMIT + ':' + packet['after']['path']))
        _match(before, packet['before'])
        _match(after, packet['after'])
        cursor, pieces = (0, [])
        if not type(packet['edits']) is list:
            raise AssertionError()
        for edit in packet['edits']:
            if not (set(edit) == {'offset', 'before', 'after'} and type(edit['offset']) is int and (edit['offset'] >= cursor)):
                raise AssertionError()
            if not (type(edit['before']) is type(edit['after']) is str and edit['before'] != edit['after']):
                raise AssertionError()
            old = edit['before'].encode()
            offset = edit['offset']
            if not before[offset:offset + len(old)] == old:
                raise AssertionError()
            pieces += [before[cursor:offset], edit['after'].encode()]
            cursor = offset + len(old)
        _require(b''.join([*pieces, before[cursor:]]) == after)
        input = json.loads(self._member(INPUT_PACKET))
        _require(input['schema_version'] == 1 and input['role'] == 'current-tool-matrix-input-source-successor')
        _require(input['historical_programs_executed'] is False and input['artifact_or_audit_admission_granted'] is False)
        _require(input['historical_base_packet'] == PACKET and input['matrix_before'] == packet['after'])
        edit = input['matrix_edit']; _require(set(edit) == {'offset', 'before', 'after'} and edit['before'] == '')
        _require(type(edit['offset']) is int and 0 <= edit['offset'] <= len(after) and type(edit['after']) is str)
        pos = edit['offset']; latest = after[:pos] + edit['after'].encode() + after[pos:]
        _match(latest, input['matrix_after']); _require(old_member(input['matrix_after']) == latest)
        edges = [('95ae89744396d3071b386058c85ba388f0301020','8a0c4866dba602bd1f9c9916128f7537d986e0b9','projects/ngx-material-legacy/legacy-input/input.spec.ts'), ('8a0c4866dba602bd1f9c9916128f7537d986e0b9','313984c7fe1a2d13bccd0afc33ac17d66cc1d8c5','projects/ngx-material-legacy/legacy-input/input.spec.ts'), ('95ae89744396d3071b386058c85ba388f0301020','8a0c4866dba602bd1f9c9916128f7537d986e0b9','projects/ngx-material-legacy/legacy-form-field/form-field.ts')]
        _require(len(input['product_transitions']) == len(edges))
        for (parent, commit, path), transition in zip(edges, input['product_transitions']):
            _require(transition['parent'] == parent and transition['commit'] == commit and transition['path'] == transition['before']['path'] == transition['after']['path'] == path)
            _require(git('rev-list', '--parents', '-n', '1', commit).decode().strip() == commit + ' ' + parent)
            a, b = git('show', parent + ':' + path), git('show', commit + ':' + path)
            _match(a, transition['before']); _match(b, transition['after']); _require(_replay(a, transition['edits']) == b)
        _require(input['current_product_refs'] == [input['product_transitions'][1]['after'], input['product_transitions'][2]['after']])
        for ref in input['current_product_refs']: old_member(ref)
        _require(len(input['reviews']) == 2)
        repair_review, input_review = [json.loads(self._member(ref)) for ref in input['reviews']]
        _require(repair_review['parent'] == edges[0][0] and input_review['parent'] == edges[1][0])
        _require(input_review['source']['path'] == edges[1][2] and input_review['source']['before_sha256'] == input['product_transitions'][1]['before']['sha256'] and input_review['source']['after_sha256'] == input['product_transitions'][1]['after']['sha256'])
        _require(len(repair_review['sources']) == 2)
        for transition in (input['product_transitions'][0], input['product_transitions'][2]):
            found = [row for row in repair_review['sources'] if row['path'] == transition['path']]
            _require(len(found) == 1 and found[0]['before_sha256'] == transition['before']['sha256'] and found[0]['after_sha256'] == transition['after']['sha256'])
        report = input_review['root_actual_roster']['report']
        _require(report['actual_cases'] == 2324 and report['unchanged_complete_records'] == 2322 and report['old_ids_order_preserved'] is True)
        _require(report['changed_records'] == [input['changed_case']] and report['added_records'] == [input['new_case']] and report['actual_roster_sha256'] == input['current_registry_sha256'])
        _require(input['inventory_before']['path'] == input['inventory_after']['path'] == 'testing/legacy-runner/historical-inventory.json')
        _require(input['inventory_candidate'] == input['product_transitions'][1]['path'])
        old_inventory = git('show', COMMIT + ':' + input['inventory_before']['path']); _match(old_inventory, input['inventory_before'])
        new_inventory = _replay(old_inventory, input['inventory_edits']); _match(new_inventory, input['inventory_after']); _require(old_member(input['inventory_after']) == new_inventory)
        old_inventory_data, new_inventory_data = json.loads(old_inventory), json.loads(new_inventory)
        matches_old = [row for row in old_inventory_data['rows'] if row['candidate'] == input['inventory_candidate']]
        matches_new = [row for row in new_inventory_data['rows'] if row['candidate'] == input['inventory_candidate']]
        _require(len(matches_old) == len(matches_new) == 1)
        old_row, new_row = matches_old[0], matches_new[0]
        _require(old_row['candidate_sha256'] == input['product_transitions'][0]['before']['sha256'] and new_row['candidate_sha256'] == input['product_transitions'][1]['after']['sha256'])
        snapshot = new_row['prior_candidate_snapshots'][-1]
        _require(snapshot == input['inventory_previous_snapshot'] and snapshot['candidate_sha256'] == old_row['candidate_sha256'] and snapshot['adaptation'] == old_row['adaptation'] and snapshot['execution'] == old_row['execution'] and snapshot['current_source_binding'] is False and type(snapshot['reason']) is str and bool(snapshot['reason']))
        normalized_inventory = copy.deepcopy(new_inventory_data)
        normalized_row = next(row for row in normalized_inventory['rows'] if row['candidate'] == input['inventory_candidate'])
        normalized_row['candidate_sha256'] = old_row['candidate_sha256']; normalized_row['prior_candidate_snapshots'].pop()
        _require(normalized_inventory == old_inventory_data)
        pointer = packet['pointer_source']
        if not (pointer['source_parent'] == POINTER_PARENT and pointer['source_commit'] == POINTER_COMMIT):
            raise AssertionError()
        prior_spec = git('show', POINTER_PARENT + ':' + pointer['before']['path'])
        current_spec = git('show', POINTER_COMMIT + ':' + pointer['after']['path'])
        _match(prior_spec, pointer['before'])
        _match(current_spec, pointer['after'])
        if not (current_spec.startswith(prior_spec) and _hash(current_spec[len(prior_spec):]) == pointer['append_sha256'] and (old_member(pointer['after']) == current_spec)):
            raise AssertionError()
        if not len(packet['reviews']) == 2:
            raise AssertionError()
        review, pointer_review = [json.loads(self._member(ref)) for ref in packet['reviews']]
        if not (review['parent'] == PARENT and review['pointer_product_commit'] == POINTER_COMMIT and (review['current_files'][packet['after']['path']] == packet['after']['sha256'])):
            raise AssertionError()
        if not pointer_review['registry']['before_sha256'] == packet['prior_registry']['sha256']:
            raise AssertionError()
        prior = json.loads(self._member(packet['prior_registry']))
        old, current = (json.loads(before), json.loads(after))
        old_cases = old['checks'][4]['acceptance']['cases_by_line']['main']['original-and-shared-cases']
        cases = current['checks'][4]['acceptance']['cases_by_line']['main']['original-and-shared-cases']
        if not (len(prior['ids']) == len(prior['cases']) == 2322 and len(cases) == len(set(cases)) == 2323):
            raise AssertionError()
        if not (cases.count(NEW_CASE) == 1 and [x for x in cases if x != NEW_CASE] == prior['ids']):
            raise AssertionError()
        if not len(current['checks'][4]['acceptance']['cases_by_line']['main']['discovery-negatives']) == 5:
            raise AssertionError()
        if not (len(set(old_cases)) == len(old_cases) and set(old_cases) <= set(cases)):
            raise AssertionError()
        normalized = copy.deepcopy(current)
        normalized['checks'][4]['acceptance']['cases_by_line']['main']['original-and-shared-cases'] = old_cases
        if not normalized == old:
            raise AssertionError()
        updated = json.loads(latest)
        new_cases = updated['checks'][4]['acceptance']['cases_by_line']['main']['original-and-shared-cases']
        _require(len(new_cases) == len(set(new_cases)) == 2324 and new_cases.count(input['new_case']['case_id']) == 1)
        _require([case for case in new_cases if case != input['new_case']['case_id']] == cases)
        restored = copy.deepcopy(updated); restored['checks'][4]['acceptance']['cases_by_line']['main']['original-and-shared-cases'] = cases
        _require(restored == current)
        predecessor = copy.deepcopy(prior); at = cases.index(NEW_CASE)
        _require(input['pointer_case']['case_id'] == NEW_CASE)
        predecessor['ids'].insert(at, NEW_CASE); predecessor['cases'].insert(at, input['pointer_case']); predecessor['direct_cases'] += 1
        _require(_json_hash(predecessor) == input['predecessor_registry_sha256'] == pointer_review['registry']['after_sha256'])
        _require(predecessor['ids'] == cases)
        changed_at = predecessor['ids'].index(input['changed_case']['before']['case_id'])
        _require(predecessor['cases'][changed_at] == input['changed_case']['before'] and input['changed_case']['before']['case_id'] == input['changed_case']['after']['case_id'])
        predecessor['cases'][changed_at] = input['changed_case']['after']
        new_at = new_cases.index(input['new_case']['case_id']); predecessor['ids'].insert(new_at, input['new_case']['case_id']); predecessor['cases'].insert(new_at, input['new_case']); predecessor['direct_cases'] += 1
        _require(predecessor['ids'] == new_cases and _json_hash(predecessor) == input['current_registry_sha256'])
        proof = review['named_source_rebindings']['proof']
        if not (len(proof['rows']) == 19 and proof['current_sha256'] == pointer['before']['sha256'] and (proof['path'] == pointer['after']['path'])):
            raise AssertionError()
        by_id = {row['case_id']: row for row in prior['cases']}
        for row in proof['rows']:
            if not (row['source_body_match'] is True and row['before_callback_sha256'] == row['after_callback_sha256'] and (len(row['current_candidates']) == 1)):
                raise AssertionError()
            if not by_id[row['current_candidates'][0]]['full_name'] == row['full_name']:
                raise AssertionError()
        for path, sha256 in review['current_files'].items():
            if path == packet['after']['path']:
                _require(sha256 == packet['after']['sha256']); old_member(input['matrix_after'])
            elif path == input['inventory_before']['path']:
                _require(sha256 == input['inventory_before']['sha256']); old_member(input['inventory_after'])
            elif path == chip_path:
                _require(sha256 == chip_before['sha256']); self._member(menu_update['after'])
            else:
                _require(_hash(self._read(path)) == sha256)
        historical_after = mt['after']
        self._before_ref = tuple(sorted(packet['before'].items()))
        self._intermediate_ref = tuple(sorted(packet['after'].items()))
        self._after_ref = tuple(sorted(historical_after.items()))
        self._current_ref = tuple(sorted(current_ref(historical_after).items()))
        self._before, self._intermediate = before, after
        self._historical_after = historical_member(historical_after)
        self._sweep()

    def _read(self, path):
        raw = _physical(self.root, path)
        ref = dict(path=path, sha256=_hash(raw), bytes=len(raw))
        if not (path in self._bound and self._bound[path] == ref):
            raise AssertionError('unregistered or changed matrix frame path')
        if self._provided is not None:
            provided = self._provided(path)
            if not (type(provided) is bytes and provided == raw):
                raise AssertionError()
            self._sweep()
        if not _physical(self.root, path) == raw:
            raise AssertionError()
        return raw

    def _member(self, ref):
        raw = self._read(ref['path'])
        _match(raw, ref)
        return raw

    def _sweep(self):
        for ref in self._bound.values():
            _match(_physical(self.root, ref['path']), ref)

    @property
    def before(self):
        return dict(self._before_ref)

    @property
    def intermediate(self): return dict(self._intermediate_ref)

    @property
    def after(self):
        return dict(self._after_ref)

    @property
    def current(self):
        return dict(self._current_ref)

    @property
    def bound(self):
        return copy.deepcopy(list(self._bound.values()))

    def assert_current(self):
        with _transaction(self.root):
            for ref in list(self._bound.values()):
                self._member(ref)
            self._sweep()

    def comparison_bytes(self, ref):
        with _transaction(self.root):
            _require(type(ref) is dict)
            keys = tuple(ref)
            _require(all(type(key) is str for key in keys) and set(keys) == {'path', 'sha256', 'bytes'})
            _require(type(ref['path']) is str and type(ref['sha256']) is str and type(ref['bytes']) is int and ref['bytes'] >= 0)
            if ref == self.before:
                result = self._before
            elif ref == self.intermediate:
                result = self._intermediate
            elif ref == self.after:
                result = self._historical_after
            else:
                raise AssertionError('unknown historical matrix identity')
            self._member(self.current)
            self._sweep()
            return bytes(result)
