# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Independent finite current tool references; historical programs remain data."""
import copy
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess

SELF = 'scripts/current_sass_tool_references.py'
INPUTS = 'compatibility/rc/parent-base-class-tool-successor-inputs-v3.json'
V2_INPUTS = dict(path='compatibility/rc/current-sass-tool-reference-inputs-v2.json', sha256='d25ef6684992ececd518f7932bc68f5d43d433df23868d7a376ebf0a9e56a770', bytes=625566)
V3_CHECKPOINTS = {'21.x': 'd8ab97315b6c77b83f42c2bebcf63b2984fff255', 'main': '59ba0e2aa8b76f71b472ea2831273e44e44b5b57'}
V3_SOURCE_ANCHORS = {
    'scripts/upstream-base-class-removal-admission.cjs': dict(before=dict(path='scripts/upstream-base-class-removal-admission.cjs', sha256='013cbe4ae44ebebcf8331d2aedca972f15c824dd4e61bc795f0efa188d35b69a', bytes=14322), packet=dict(path='compatibility/rc/21x-base-class-removal-admission-canonical-proposal-v6.json', sha256='720a4fcd0c9d0d67afbeddd106fc9741d7ab34a0848edc1a0f2e6a25019b9881', bytes=3578), member_key='handler'),
    'scripts/legacy-removal-canonical-stage.mjs': dict(packet=dict(path='compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json', sha256='1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b', bytes=184121), transition_index=1),
    'tests/test_packed_upstream_ledger_epoch.py': dict(packet=dict(path='compatibility/rc/c04-inventory-owner-inputs.json', sha256='0d9dfac3813a6dc60644a090a2173ce56eaed1bcbdb32c2be29ce53f32413cdc', bytes=12144), source_member_index=9),
    'scripts/browser-reference-source.mjs': dict(packet=dict(path='compatibility/rc/c04-browser-owner-inputs.json', sha256='710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a', bytes=15193), transition_index=2),
    'tests/checker_reference_source_probe.mjs': dict(packet=dict(path='compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json', sha256='1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b', bytes=184121), transition_index=4),
    'scripts/browser-owner-source.mjs': dict(packet=dict(path='compatibility/rc/21x-legacy-removal-admission-owner-inputs.json', sha256='f64114770b458614c1251e8aae33b245999e64fee8ffa9216324e0f253bd4e0f', bytes=40975), transition_index=2),
    'scripts/checker-owner-source.mjs': dict(packet=dict(path='compatibility/rc/c04-browser-owner-inputs.json', sha256='710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a', bytes=15193), transition_index=1),
    'scripts/checker-reference-proposal.mjs': dict(packet=dict(path='compatibility/rc/c04-checker-owner-inputs.json', sha256='3ae63a5b436eab901a7ff22cb8ecc9043a5aea8d2fb89ebd9e7f396ea3105bf3', bytes=12073), transition_index=2),
    'tests/browser_reference_owner_probe.mjs': dict(packet=dict(path='compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json', sha256='1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b', bytes=184121), transition_index=9),
    'tests/test_browser_reference_owner.py': dict(packet=dict(path='compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json', sha256='1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b', bytes=184121), transition_index=10),
}
V3_REGRESSION_SOURCE_ANCHORS = {'21.x': {'tests/browser_reference_source_probe.mjs': {'before': {'path': 'tests/browser_reference_source_probe.mjs', 'sha256': 'cca4093034ebb6932fc7e822e70e684413b55d8fff12b40dcccbfdc07713a0e7', 'bytes': 7558}, 'packet': {'path': 'compatibility/rc/c04-browser-reference-source-inputs.json', 'sha256': '5a8bd910e0d9a64a73558b5da0f48abdf8546b455d8db0fcb921678a0ee0a5ae', 'bytes': 115478}, 'source_member_index': 50}, 'scripts/browser-reference-proposal.mjs': {'before': {'path': 'scripts/browser-reference-proposal.mjs', 'sha256': '600a430a33955755561f018f46288acd4beed4b9ad4ca6b4daf8aa7cb5bf1d50', 'bytes': 13492}, 'packet': {'path': 'compatibility/rc/c04-browser-owner-inputs.json', 'sha256': '710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a', 'bytes': 15193}, 'transition_index': 3}}, 'main': {'tests/browser_reference_source_probe.mjs': {'before': {'path': 'tests/browser_reference_source_probe.mjs', 'sha256': 'cca4093034ebb6932fc7e822e70e684413b55d8fff12b40dcccbfdc07713a0e7', 'bytes': 7558}, 'packet': {'path': 'compatibility/rc/c04-browser-reference-source-inputs.json', 'sha256': '4b0167af85263a3fb652806e25186e8500e02424749adb860610519d28817e6c', 'bytes': 115393}, 'source_member_index': 48}, 'tests/checker_reference_source_probe.mjs': {'before': {'path': 'tests/checker_reference_source_probe.mjs', 'sha256': '0c1158d9c1dcbe5a33f6d8f7660e8ad0435b031020a9610f76655f4648f211a8', 'bytes': 15116}, 'packet': {'path': 'compatibility/rc/c04-checker-owner-inputs.json', 'sha256': 'f909f0a47fa49c1c3ba9e84718ad7ba461216cb7da12b61b972be87aa3ba7afc', 'bytes': 12073}, 'transition_index': 0}, 'scripts/browser-reference-proposal.mjs': {'before': {'path': 'scripts/browser-reference-proposal.mjs', 'sha256': '600a430a33955755561f018f46288acd4beed4b9ad4ca6b4daf8aa7cb5bf1d50', 'bytes': 13492}, 'packet': {'path': 'compatibility/rc/c04-browser-owner-inputs.json', 'sha256': 'd22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb', 'bytes': 15192}, 'transition_index': 3}, 'scripts/checker-reference-proposal.mjs': {'before': {'path': 'scripts/checker-reference-proposal.mjs', 'sha256': '22c49ba434ee0b1253ad2815b77510adb8259cc3f307005f6b66b73e522502ac', 'bytes': 13095}, 'packet': {'path': 'compatibility/rc/c04-checker-owner-inputs.json', 'sha256': 'f909f0a47fa49c1c3ba9e84718ad7ba461216cb7da12b61b972be87aa3ba7afc', 'bytes': 12073}, 'transition_index': 2}, 'scripts/browser-reference-source.mjs': {'before': {'path': 'scripts/browser-reference-source.mjs', 'sha256': '59f2ac538149e0d9b2176c231a97147862881fb19b46768a5a4e450d66f9fe38', 'bytes': 10443}, 'packet': {'path': 'compatibility/rc/c04-browser-owner-inputs.json', 'sha256': 'd22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb', 'bytes': 15192}, 'transition_index': 2}}}
for line, anchor in {'21.x': {'before': {'path': 'scripts/browser-reference-owner.mjs', 'sha256': '7f0ae434273c4d19aa1b533bfbe3a61d8ffd4e4d9eb9959ab40f31d441db28e5', 'bytes': 3026}, 'packet': {'path': 'compatibility/rc/c04-browser-owner-inputs.json', 'sha256': '710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a', 'bytes': 15193}, 'source_member_index': 0}, 'main': {'before': {'path': 'scripts/browser-reference-owner.mjs', 'sha256': '7f0ae434273c4d19aa1b533bfbe3a61d8ffd4e4d9eb9959ab40f31d441db28e5', 'bytes': 3026}, 'packet': {'path': 'compatibility/rc/c04-browser-owner-inputs.json', 'sha256': 'd22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb', 'bytes': 15192}, 'source_member_index': 0}}.items():
    V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/browser-reference-owner.mjs'] = anchor
# Exact Git predecessors anchored by the untouched T14 source-input rows.
V3_REGRESSION_SOURCE_ANCHORS['21.x'].update({'scripts/companion-bridge-peer-oracle.mjs': {'before': {'path': 'scripts/companion-bridge-peer-oracle.mjs', 'sha256': '0bb0c5bc31c6e00b7e60346a008d0ce1a7c1a649c9c64bff504d14ac08554838', 'bytes': 13994}, 'packet': {'path': 'compatibility/rc/parent-t14-focused-21-final-compat-v1.json', 'sha256': '5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287', 'bytes': 387987}, 'source_input_index': 174}, 'scripts/sass-companion-addition-contract.mjs': {'before': {'path': 'scripts/sass-companion-addition-contract.mjs', 'sha256': '6ebac00c6000aeade23d08d25b9bb3679b3497cfc8986fe51df1bc753befaf44', 'bytes': 3002}, 'packet': {'path': 'compatibility/rc/parent-t14-focused-21-final-compat-v1.json', 'sha256': '5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287', 'bytes': 387987}, 'source_input_index': 530}})
PREVIOUS_INPUTS = dict(path='compatibility/rc/current-sass-tool-reference-inputs-v1.json',
                       sha256='ffb8fb98babb084a86e4d49f13ef17069f784eb732365c566f6c764efd62e64f', bytes=478008)
CHECKPOINTS = {'21.x': 'b25aedd02f7b53e8cd8dfcdad369a806a1301619',
               'main': '5e9f8e51fd53b63500ce9f292a3b0bd9e8b4e2d8'}
for line, anchors in {'21.x': {'tests/test_checker_reference_source.py': {'before': {'path': 'tests/test_checker_reference_source.py', 'sha256': '96a98e5f871d6c2bc586938a08fbcd11205df6b10df9ce14395b38f73ed8c23c', 'bytes': 4657}, 'packet': {'path': 'compatibility/rc/c04-checker-owner-inputs.json', 'sha256': '3ae63a5b436eab901a7ff22cb8ecc9043a5aea8d2fb89ebd9e7f396ea3105bf3', 'bytes': 12073}, 'transition_index': 1}, 'tests/test_browser_reference_source.py': {'before': {'path': 'tests/test_browser_reference_source.py', 'sha256': 'e5fadb22854af2a821b0a7b21a296eb2cb3c133054e515716ebfa5594747b677', 'bytes': 2926}, 'packet': {'path': 'compatibility/rc/c04-browser-owner-inputs.json', 'sha256': '710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a', 'bytes': 15193}, 'transition_index': 4}, 'tests/test_browser_reference_proposal.py': {'before': {'path': 'tests/test_browser_reference_proposal.py', 'sha256': '3abdbc8221cc4609dfef856affdc790f1b4848815049ab8ec34d50b9a6313c07', 'bytes': 3283}, 'packet': {'path': 'compatibility/rc/c04-browser-reference-proposal.json', 'sha256': '52d231aca902638226f5065c6622a6f857745990cdd23ee9df211aaf5e5ee56e', 'bytes': 18691}, 'source_member_index': 8}}, 'main': {'tests/test_checker_reference_source.py': {'before': {'path': 'tests/test_checker_reference_source.py', 'sha256': '96a98e5f871d6c2bc586938a08fbcd11205df6b10df9ce14395b38f73ed8c23c', 'bytes': 4657}, 'packet': {'path': 'compatibility/rc/c04-checker-owner-inputs.json', 'sha256': 'f909f0a47fa49c1c3ba9e84718ad7ba461216cb7da12b61b972be87aa3ba7afc', 'bytes': 12073}, 'transition_index': 1}, 'tests/test_browser_reference_source.py': {'before': {'path': 'tests/test_browser_reference_source.py', 'sha256': 'e5fadb22854af2a821b0a7b21a296eb2cb3c133054e515716ebfa5594747b677', 'bytes': 2926}, 'packet': {'path': 'compatibility/rc/c04-browser-owner-inputs.json', 'sha256': 'd22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb', 'bytes': 15192}, 'transition_index': 4}, 'tests/test_browser_reference_proposal.py': {'before': {'path': 'tests/test_browser_reference_proposal.py', 'sha256': '3abdbc8221cc4609dfef856affdc790f1b4848815049ab8ec34d50b9a6313c07', 'bytes': 3283}, 'packet': {'path': 'compatibility/rc/c04-browser-reference-proposal.json', 'sha256': '6a5ed7a82947ac170e3a051c3f7801ee1a72797fc0d679e78f959fe483255c07', 'bytes': 20093}, 'source_member_index': 8}}}.items():
    V3_REGRESSION_SOURCE_ANCHORS[line].update(anchors)
for line, anchor in {'21.x': {'before': {'path': 'compatibility/rc/consumer-floor-plan.json', 'sha256': '93f50163001b16d9aea5df9fe381bae7518cebbea229896d66ac139ad011327b', 'bytes': 5273}, 'packet': {'path': 'compatibility/rc/c04-browser-reference-source-inputs.json', 'sha256': '5a8bd910e0d9a64a73558b5da0f48abdf8546b455d8db0fcb921678a0ee0a5ae', 'bytes': 115478}, 'source_member_index': 4}, 'main': {'before': {'path': 'compatibility/rc/consumer-floor-plan.json', 'sha256': '93f50163001b16d9aea5df9fe381bae7518cebbea229896d66ac139ad011327b', 'bytes': 5273}, 'packet': {'path': 'compatibility/rc/c04-browser-reference-source-inputs.json', 'sha256': '4b0167af85263a3fb652806e25186e8500e02424749adb860610519d28817e6c', 'bytes': 115393}, 'source_member_index': 4}}.items():
    V3_REGRESSION_SOURCE_ANCHORS[line]['compatibility/rc/consumer-floor-plan.json'] = anchor
for line, anchor in {'21.x': {'before': {'path': 'scripts/consumer-floor-roster.mjs', 'sha256': 'a715032338cbeb1a51ad72799281c29697cfc1bc4f0d414a26333371d56c2b84', 'bytes': 3317}, 'packet': {'path': 'compatibility/rc/c04-browser-reference-source-inputs.json', 'sha256': '5a8bd910e0d9a64a73558b5da0f48abdf8546b455d8db0fcb921678a0ee0a5ae', 'bytes': 115478}, 'source_member_index': 21}, 'main': {'before': {'path': 'scripts/consumer-floor-roster.mjs', 'sha256': 'a715032338cbeb1a51ad72799281c29697cfc1bc4f0d414a26333371d56c2b84', 'bytes': 3317}, 'packet': {'path': 'compatibility/rc/c04-browser-reference-source-inputs.json', 'sha256': '4b0167af85263a3fb652806e25186e8500e02424749adb860610519d28817e6c', 'bytes': 115393}, 'source_member_index': 21}}.items():
    V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/consumer-floor-roster.mjs'] = anchor
for line, anchor in {'21.x': {'before': {'path': 'scripts/upstream-chip-lifecycle-admission.mjs', 'sha256': '492d8a39f326e1af47eb0bf04c1c8b6d3505738a2161a1f50ecc34900dde21ab', 'bytes': 13489}, 'packet': {'path': 'compatibility/rc/parent-t14-focused-21-final-compat-v1.json', 'sha256': '5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287', 'bytes': 387987}, 'source_input_index': 690}, 'main': {'before': {'path': 'scripts/upstream-chip-lifecycle-admission.mjs', 'sha256': '492d8a39f326e1af47eb0bf04c1c8b6d3505738a2161a1f50ecc34900dde21ab', 'bytes': 13489}, 'packet': {'path': 'compatibility/rc/parent-t14-focused-main-final-compat-v1.json', 'sha256': 'b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090', 'bytes': 346656}, 'source_input_index': 664}}.items():
    V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/upstream-chip-lifecycle-admission.mjs'] = anchor
for line, anchor in {'21.x': {'before': {'path': 'scripts/current-sass-inspection-scope.mjs', 'sha256': '23cb0ecaa69b6e7e606498a59d390a57c83e8e8132d31f59b9f68343121461e4', 'bytes': 17456}, 'packet': {'path': 'compatibility/rc/parent-t14-focused-21-final-compat-v1.json', 'sha256': '5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287', 'bytes': 387987}, 'source_input_index': 211}, 'main': {'before': {'path': 'scripts/current-sass-inspection-scope.mjs', 'sha256': '23cb0ecaa69b6e7e606498a59d390a57c83e8e8132d31f59b9f68343121461e4', 'bytes': 17456}, 'packet': {'path': 'compatibility/rc/parent-t14-focused-main-final-compat-v1.json', 'sha256': 'b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090', 'bytes': 346656}, 'source_input_index': 206}}.items():
    V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/current-sass-inspection-scope.mjs'] = anchor
for line, anchors in {'21.x': {'scripts/sass-ordinary-card-gate.mjs': {'before': {'path': 'scripts/sass-ordinary-card-gate.mjs', 'sha256': '39ad6a5a0d0d43748ef14fed2cb716af7f4cd05149c16f287856fbbb01f14633', 'bytes': 24949}, 'packet': {'path': 'compatibility/rc/parent-t14-focused-21-final-compat-v1.json', 'sha256': '5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287', 'bytes': 387987}, 'source_input_index': 545}, 'scripts/sass_ordinary_card_gate.py': {'before': {'path': 'scripts/sass_ordinary_card_gate.py', 'sha256': '979d3a33c0a60ea77240a2614b0b78fa447f737a72052d99916b5330eadfc165', 'bytes': 15552}, 'packet': {'path': 'compatibility/rc/parent-t14-focused-21-final-compat-v1.json', 'sha256': '5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287', 'bytes': 387987}, 'source_input_index': 577}}, 'main': {'scripts/sass-ordinary-card-gate.mjs': {'before': {'path': 'scripts/sass-ordinary-card-gate.mjs', 'sha256': '39ad6a5a0d0d43748ef14fed2cb716af7f4cd05149c16f287856fbbb01f14633', 'bytes': 24949}, 'packet': {'path': 'compatibility/rc/parent-t14-focused-main-final-compat-v1.json', 'sha256': 'b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090', 'bytes': 346656}, 'source_input_index': 526}, 'scripts/sass_ordinary_card_gate.py': {'before': {'path': 'scripts/sass_ordinary_card_gate.py', 'sha256': '979d3a33c0a60ea77240a2614b0b78fa447f737a72052d99916b5330eadfc165', 'bytes': 15552}, 'packet': {'path': 'compatibility/rc/parent-t14-focused-main-final-compat-v1.json', 'sha256': 'b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090', 'bytes': 346656}, 'source_input_index': 560}}}.items():
    V3_REGRESSION_SOURCE_ANCHORS[line].update(anchors)
INPUTS_SHA = '51dd68c4a501f1994e2db726abcac3844b08b27bec7cb076ec079c7193cb5c24'
_IMAGE = Path(__file__).read_bytes()


def _hash(raw):
    return hashlib.sha256(raw).hexdigest()


def _ref(path, raw):
    return dict(path=path, sha256=_hash(raw), bytes=len(raw))


def _plain(value):
    if value is None or type(value) in (str, bool):
        return value
    if type(value) is int:
        assert abs(value) <= 9007199254740991
        return value
    if type(value) is list:
        return [_plain(row) for row in value]
    assert type(value) is dict
    assert all(type(key) is str for key in value)
    return {key: _plain(item) for key, item in value.items()}


def _metadata(value):
    snapshot = _plain(value)
    assert type(snapshot) is dict and type(snapshot['path']) is str
    assert type(snapshot['sha256']) is str and re.fullmatch('[0-9a-f]{64}', snapshot['sha256'])
    if 'bytes' in snapshot:
        assert type(snapshot['bytes']) is int and snapshot['bytes'] >= 0
    return snapshot


def _physical(root, path):
    assert type(path) is str and path and '\\' not in path and '\0' not in path
    assert root.is_dir() and not root.is_symlink()
    cursor = root
    for part in path.split('/'):
        assert part and part not in ('.', '..')
        cursor /= part
        assert not cursor.is_symlink()
    assert cursor.is_file()
    return cursor.read_bytes()


def _matches(raw, ref):
    assert _hash(raw) == ref['sha256']
    if 'bytes' in ref:
        assert type(ref['bytes']) is int and len(raw) == ref['bytes']


def _tool_path(path):
    return type(path) is str and re.fullmatch(r'(?:scripts|tests)/[a-zA-Z0-9_.-]+\.(?:mjs|cjs|py)', path)


# Process-local authenticated immutable Git blobs only; current inputs are never cached.
_GIT_IMAGES = {}


def _git_images(root, requests):
    unique = {}
    for row in requests:
        commit, path = row['commit'], row['path']
        assert type(commit) is str and re.fullmatch('[0-9a-f]{40}', commit)
        assert type(path) is str and path and '..' not in path and '\n' not in path and '\0' not in path and not path.startswith('/')
        unique[(commit, path)] = row
    if not unique:
        return {}
    resolved_root = str(Path(root).resolve(strict=True))
    cached = _GIT_IMAGES.get(resolved_root, {})
    missing = [key for key in unique if key not in cached]
    if missing:
        env = dict(PATH=os.environ['PATH'], LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null',
                   GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')
        raw = subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0',
                                       'cat-file', '--batch'], cwd=resolved_root, env=env,
                                      input=('\n'.join(commit + ':' + path for commit, path in missing) + '\n').encode())
        verified, cursor = {}, 0
        for key in missing:
            end = raw.index(b'\n', cursor)
            fields = raw[cursor:end].decode().split(' ')
            assert len(fields) == 3
            blob, kind, length = fields
            assert re.fullmatch('[0-9a-f]{40}', blob) and kind == 'blob' and re.fullmatch(r'(?:0|[1-9][0-9]*)', length)
            size = int(length)
            body = raw[end + 1:end + size + 1]
            assert len(body) == size and raw[end + size + 1] == 10
            assert hashlib.sha1(b'blob ' + str(size).encode() + b'\0' + body).hexdigest() == blob
            verified[key] = body
            cursor = end + size + 2
        assert cursor == len(raw)
        cached.update(verified)
        _GIT_IMAGES[resolved_root] = cached
    return {key: cached[key] for key in unique}


def _edited(before, edits):
    assert type(edits) is list
    parts, cursor = [], 0
    for edit in edits:
        assert set(edit) == {'offset', 'before', 'after'}
        assert type(edit['offset']) is int and edit['offset'] >= cursor
        assert type(edit['before']) is type(edit['after']) is str and edit['before'] != edit['after']
        old, after, offset = edit['before'].encode(), edit['after'].encode(), edit['offset']
        assert before[offset:offset + len(old)] == old
        parts.extend([before[cursor:offset], after])
        cursor = offset + len(old)
    return b''.join([*parts, before[cursor:]])


def _current_21x_verification_tools(root, member):
    ref = dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v1.json',
               sha256='adb2d47c5af923b596f7a10cabda853355295f2b5ee0d8477b2e1dae37dbd322', bytes=7249)
    packet = json.loads(member(ref))
    assert packet['schema_version'] == 1 and packet['line'] == '21.x'
    assert packet['role'] == 'current-21x-verification-tool-reference-continuation'
    assert packet['historical_programs_executed'] is False and packet['historical_reports_rewritten'] == 0
    assert packet['artifact_or_audit_admission_granted'] is False and packet['product_paths'] == []
    parent, commit = packet['source_parent'], packet['source_commit']
    env = dict(PATH=os.environ['PATH'], LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
               GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')

    def git(*args):
        return subprocess.check_output(['git', '--no-replace-objects', *args], cwd=root, env=env, text=True).strip()

    git('merge-base', '--is-ancestor', parent, commit)
    git('merge-base', '--is-ancestor', commit, 'HEAD')
    assert git('rev-parse', commit + '^{tree}') == packet['source_tree']
    transitions, inputs = packet['transitions'], packet['additional_inputs']
    assert len({row['before']['path'] for row in transitions}) == 12
    assert [ref['path'] for ref in inputs] == [
        'compatibility/rc/fixed-report-catalog.json', 'scripts/sass-ordered-legacy-button-contract.mjs',
        'scripts/sass_ordered_legacy_button_admission.py', 'tests/test_sass_ordered_legacy_button_contract.py',
    ]
    next_ref = dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v2.json',
        sha256='62f2e06643ad794ac854ad43556fee020d93df188fa1c05aa72813622cd8105f', bytes=5049)
    next_packet = json.loads(member(next_ref))
    assert next_packet['schema_version'] == 2 and next_packet['line'] == packet['line']
    assert next_packet['role'] == packet['role'] and next_packet['previous'] == ref
    assert next_packet['source_parent'] == commit and next_packet['artifact_or_audit_admission_granted'] is False
    tip = next_packet['source_commit']
    git('merge-base', '--is-ancestor', commit, tip)
    git('merge-base', '--is-ancestor', tip, 'HEAD')
    assert git('rev-parse', tip + '^{tree}') == next_packet['source_tree']
    updates = {row['before']['path']: row for row in next_packet['transitions']}
    assert len(updates) == len(next_packet['transitions'])
    previous = {row['after']['path']: row['after'] for row in transitions}
    for path, row in updates.items():
        if path in previous:
            assert row['before'] == previous[path]
        else:
            assert path == 'scripts/select_dialog_finite_source_successor_v4.py'
            previous[path] = row['before']
            transitions.append(dict(before=row['before'], after=row['before'], commits=[]))
        assert row['after']['path'] == path and row['commits']
    final_ref = dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v3.json',
        sha256='c1dcb425b53e2af58cb79c0537997452a9e449bba69115ec44e285f31afd5bb9', bytes=5601)
    final = json.loads(member(final_ref))
    assert final['schema_version'] == 3 and final['line'] == packet['line'] and final['role'] == packet['role']
    assert final['previous'] == next_ref and final['source_parent'] == tip
    assert final['artifact_or_audit_admission_granted'] is False
    source_owner_paths = [
        'scripts/upstream-base-class-removal-admission.cjs',
        'scripts/base-class-removal-owner-source.mjs',
        'scripts/base-class-removal-canonical-stage.mjs',
        'scripts/browser-zone-source-successor.mjs',
        'scripts/browser-surface-source-successor.mjs',
        'scripts/browser-reference-source.mjs',
        'scripts/check-source-contract-regressions.py',
        'tests/test_source_contract_regression_gate.py',
    ]
    assert [row['before']['path'] for row in final['transitions']] == [
        'scripts/rc-verify.py', 'scripts/browser-required-cells.mjs', *source_owner_paths,
    ]
    final_commit = final['source_commit']
    git('merge-base', '--is-ancestor', tip, final_commit)
    git('merge-base', '--is-ancestor', final_commit, 'HEAD')
    assert git('rev-parse', final_commit + '^{tree}') == final['source_tree']
    continuations = {row['before']['path']: row for row in final['transitions']}
    for path in source_owner_paths:
        before = continuations[path]['before']
        previous[path] = before
        transitions.append(dict(before=before, after=before, commits=[]))
    for path, row in continuations.items():
        assert row['before'] == updates.get(path, {}).get('after', previous[path])
        assert row['after']['path'] == path and row['commits']
    requests = [dict(commit=revision, path=row['before']['path'])
                for row in transitions for revision in (parent, commit, *row['commits'])]
    requests.extend(dict(commit=commit, path=ref['path']) for ref in inputs)
    requests.extend(dict(commit=revision, path=path) for path in previous
                    for revision in (tip, *updates.get(path, {}).get('commits', ()),
                                     final_commit, *continuations.get(path, {}).get('commits', ())))
    images = _git_images(root, requests)
    for ref in inputs:
        assert member(ref) == images[(commit, ref['path'])]
    result = {}
    for row in transitions:
        before, after = row['before'], row['after']
        path = before['path']
        assert path == after['path']
        archived, live = images[(parent, path)], images[(commit, path)]
        _matches(archived, before)
        _matches(live, after)
        assert git('log', '--format=%H', '--reverse', parent + '..' + commit, '--', path).splitlines() == row['commits']
        intermediate = [images[(tip, path)] for tip in row['commits']]
        assert (intermediate[-1] if intermediate else archived) == live
        update = updates.get(path, {})
        commits_since = update.get('commits', [])
        assert git('log', '--format=%H', '--reverse', commit + '..' + tip, '--', path).splitlines() == commits_since
        previous_live = images[(tip, path)]
        _matches(previous_live, update.get('after', after))
        intermediate.extend(images[(revision, path)] for revision in commits_since)
        assert (intermediate[-1] if intermediate else archived) == previous_live
        continuation = continuations.get(path, {})
        final_commits = continuation.get('commits', [])
        assert git('log', '--format=%H', '--reverse', tip + '..' + final_commit, '--', path).splitlines() == final_commits
        latest = continuation.get('after', update.get('after', after))
        current = images[(final_commit, path)]
        _matches(current, latest)
        intermediate.extend(images[(revision, path)] for revision in final_commits)
        assert (intermediate[-1] if intermediate else archived) == current
        result[path] = (before, latest, archived, current, intermediate)
    previous, previous_commit = final_ref, final_commit
    for version, ref, paths in [
        (4, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v4.json',
            sha256='c7be2cd04880eefffadc56f0422237a792350e08cba9cc6f251e1c263831e2c4', bytes=4990), [
        *source_owner_paths[:3], 'scripts/historical-contract-repair-source.mjs',
        'scripts/table-local-compilation-owner-source.mjs', 'scripts/legacy-removal-owner-source.mjs', 'scripts/upstream-legacy-removal-admission.cjs',
        'tests/current_sass_tool_reference_probe.mjs', 'tests/test_current_sass_tool_references.py']),
        (5, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v5.json',
            sha256='1b39c8f88ce7e50a51774be0c9ec991465da00ebc66c96282d3c7dc034e7f7cc', bytes=2550), [
            'scripts/inventory-reference-owner.mjs', 'scripts/inventory-reference-proposal.mjs',
            'scripts/inventory-finite-tool-successor.mjs', 'tests/inventory_finite_source_probe.mjs']),
        (6, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v6.json',
            sha256='1aab464690fee6370f51d8b624171b457e4114d5cb047426224262f62e3a9aa9', bytes=2948), [
            'scripts/browser-owner-source.mjs', 'scripts/checker-owner-source.mjs',
            'tests/retained_21x_sources_probe.mjs', 'tests/current_sass_tool_reference_probe.mjs',
            'tests/test_current_sass_tool_references.py']),
        (7, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v7.json',
            sha256='fded03761f2ecdc5e21390835e0b6a14322a956ddbe3479b99a816dfa5847123', bytes=2498), [
            'scripts/checker-reference-proposal.mjs',
            'tests/retained_21x_sources_probe.mjs', 'tests/current_sass_tool_reference_probe.mjs',
            'tests/test_current_sass_tool_references.py']),
        (8, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v8.json',
            sha256='261137cc87b4b148ff057d629bd7fbbd6e3cfbc7cd61be2ba9e7023219c5a809', bytes=1548), [
            'tests/current_sass_tool_reference_probe.mjs', 'tests/test_current_sass_tool_references.py']),
        (9, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v9.json',
            sha256='8d09e10356fb6e755b21bc5fbe628c56175848397e8d24ddd279f397d4c0fe12', bytes=1052), [
            'scripts/browser-reference-proposal.mjs']),
        (10, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v10.json',
            sha256='fde81b7867c0fa27c25e1d737fb6c2eb8022a795f0e00375e5d41d088d1c9c35', bytes=6243), [
            '.github/workflows/ci.yml',
            'flake.nix',
            'scripts/base-class-removal-canonical-stage.mjs',
            'scripts/base-class-removal-owner-source.mjs',
            'scripts/browser-reference-source.mjs',
            'scripts/historical-contract-repair-source.mjs',
            'scripts/migrate-cli-bundle/bin-template.js',
            'scripts/migrate-cli-bundle/package-README.md',
            'scripts/migrate-legacy-cli.mjs',
            'scripts/upstream-base-class-removal-admission.cjs',
            'tests/retained_21x_sources_probe.mjs',
            'tests/test_helper_ci.py']),
        (11, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v11.json',
            sha256='6221f400623a3e00a10a52c87f1d4ea01206e4828ecdd2cdbbb6b242b35c210b', bytes=1052), [
            'tests/test_browser_reference_source.py']),
        (12, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v12.json',
            sha256='bcb4015e0fd083a62d9a4ff78fad268527ebe32f6367ddced7beabd92e600809', bytes=1052), [
            'tests/test_browser_reference_source.py']),
        (13, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v13.json',
            sha256='8d0a51f73c82eb737106c822987fccadd0e71f64758d54da5a10d2729af12586', bytes=1034), [
            'scripts/api-exact-package.mjs']),
        (14, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v14.json',
            sha256='fad76010587c6984dc9f338828e2dde19f54cb26bd635a93b64e4fd80cd28fac', bytes=1034), [
            'scripts/api-exact-package.mjs']),
        (15, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v15.json',
            sha256='28b3f88ff5fe02640a124eb012d97a30c2ad2963aa7c315d752e1fe554ced07d', bytes=1540), [
            'scripts/historical-contract-repair-source.mjs',
            'tests/retained_21x_sources_probe.mjs']),
        (16, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v16.json',
            sha256='96c5f9e17ed33e1006d815745b6144abb197b623dd3720feec588edebfa46f33', bytes=2056), [
            'scripts/base-class-removal-canonical-stage.mjs',
            'scripts/base-class-removal-owner-source.mjs',
            'scripts/upstream-base-class-removal-admission.cjs']),
        (17, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v17.json',
            sha256='273a978f0db55870f87d8c7a70ad62cd93d4782ea1ddd8d56b6c6161ed37fe8d', bytes=1052), [
            'tests/test_historical_source_replay.py']),
        (18, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v18.json',
            sha256='8b56c664af2fa8ede85f477b68176952d9663ec2d224e787768c0cad8e720622', bytes=1538), [
            'tests/browser_pointer_input_probe.mjs',
            'tests/ripple_delegation_fixture_subject.mjs']),
        (19, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v19.json',
            sha256='319780635792a6c6a76e1ed3580f6c73087b3bf327e5b55c51c9a894edd9b131', bytes=3048), [
            'scripts/base-class-removal-owner-source.mjs',
            'scripts/select-dialog-finite-source-successor.mjs',
            'scripts/select_dialog_finite_source_successor.py',
            'scripts/select_dialog_finite_source_successor_v4.py',
            'tests/select_dialog_finite_source_probe.mjs']),
        (20, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v20.json',
            sha256='8b1048ac1400c744d16ca778145b9e9aba1890af6df19961fa5553156b81b109', bytes=19342), [
            'compatibility/rc/matrices/full-verify.json',
            'scripts/api-completeness.mjs',
            'scripts/api-exact-package.mjs',
            'scripts/api-form-injector-21x.mjs',
            'scripts/api-owned-dialog-focus-context.mjs',
            'scripts/api-owned-token-declarations-21x.mjs',
            'scripts/api-tab-header-render-injector-21x.mjs',
            'scripts/api-tab-portal-context.mjs',
            'scripts/base-class-removal-canonical-stage.mjs',
            'scripts/base-class-removal-owner-source.mjs',
            'scripts/current-sass-source.mjs',
            'scripts/current-sass-spinner-snack-contract.mjs',
            'scripts/current_sass_source.py',
            'scripts/current_sass_spinner_snack_admission.py',
            'scripts/dialog-focus-finite-source-successor.mjs',
            'scripts/dialog_focus_finite_source_successor_v5.py',
            'scripts/historical-contract-repair-source.mjs',
            'scripts/sass-ordinary-card-gate.mjs',
            'scripts/sass-ordinary-control-gate.mjs',
            'scripts/sass-ordinary-density-gate.mjs',
            'scripts/sass-private-card-gate.mjs',
            'scripts/sass-spinner-snack-gate-integration.mjs',
            'scripts/sass_ordinary_card_gate.py',
            'scripts/sass_ordinary_control_gate.py',
            'scripts/sass_ordinary_density_gate.py',
            'scripts/sass_private_card_gate.py',
            'scripts/sass_spinner_snack_gate_integration.py',
            'scripts/stepper-sixth-source.mjs',
            'scripts/stepper_sixth_source.py',
            'scripts/tabs-finite-source-successor.mjs',
            'scripts/upstream-base-class-removal-admission.cjs',
            'tests/current_sass_source_probe.mjs',
            'tests/dialog_focus_finite_source_successor_probe.mjs',
            'tests/dialog_focus_late_physical_probe.mjs',
            'tests/retained_21x_sources_probe.mjs',
            'tests/test_current_sass_source.py',
            'tests/test_dialog_focus_finite_source_successor.py',
            'tests/test_stepper_sixth_source.py']),
        (21, dict(path='compatibility/rc/21x-verification-tool-reference-continuation-v21.json',
            sha256='6550c5ea4d4cab3bc3a3b20a537ad97e499baf02c6b01388e0bfbb514a8585c5', bytes=6865), [
            'scripts/rc-verify.py',
            'scripts/sass-api-inventory.mjs',
            'scripts/sass-mixin-arguments.mjs',
            'scripts/sass-ordered-aggregate-contract.mjs',
            'scripts/sass-ordered-button-source-guard.mjs',
            'scripts/sass-ordinary-density-gate.mjs',
            'scripts/sass-seal.mjs',
            'scripts/sass-spinner-snack-gate-integration.mjs',
            'scripts/sass_mixin_argument_admission.py',
            'scripts/sass_ordered_aggregate_admission.py',
            'scripts/sass_ordered_button_source_guard.py',
            'scripts/sass_ordinary_density_gate.py',
            'scripts/sass_spinner_snack_gate_integration.py']),
    ]:
        retained = json.loads(member(ref))
        assert retained['schema_version'] == version and retained['line'] == packet['line'] and retained['role'] == packet['role']
        assert retained['artifact_or_audit_admission_granted'] is False
        assert retained['previous'] == previous and retained['source_parent'] == previous_commit
        assert [row['before']['path'] for row in retained['transitions']] == paths
        revision = retained['source_commit']
        git('merge-base', '--is-ancestor', previous_commit, revision)
        git('merge-base', '--is-ancestor', revision, 'HEAD')
        assert git('rev-parse', revision + '^{tree}') == retained['source_tree']
        retained_images = _git_images(root, [dict(commit=c, path=row['before']['path'])
            for row in retained['transitions'] for c in (previous_commit, *row['commits'], revision)])
        for row in retained['transitions']:
            before, after, commits = row['before'], row['after'], row['commits']
            path = before['path']
            old = retained_images[(previous_commit, path)]
            _matches(old, before)
            assert after['path'] == path and commits
            assert git('log', '--format=%H', '--reverse', previous_commit + '..' + revision, '--', path).splitlines() == commits
            initial, prior, archived, _, intermediate = result.get(path, (before, before, old, old, []))
            assert prior == before
            live = retained_images[(revision, path)]
            _matches(live, after)
            intermediate.extend(retained_images[(c, path)] for c in commits)
            assert intermediate[-1] == live
            result[path] = (initial, after, archived, live, intermediate)
        previous, previous_commit = ref, revision
    for _, after, _, live, _ in result.values():
        assert member(after) == live
    return result


class CurrentSassToolReferences:
    def __init__(self, root, *, read=None):
        self.root = Path(root).absolute()
        assert self.root.is_dir() and not self.root.is_symlink()
        assert read is None or callable(read)
        self._provided, self._bound, self._rows = read, {}, {}
        assert self._read(SELF) == _IMAGE
        successor = json.loads(self._member(dict(path=INPUTS, sha256=INPUTS_SHA)))
        assert successor['schema_version'] == 3 and successor['role'] == 'finite-current-sass-tool-reference-successor'
        assert successor['previous_epoch'] == V2_INPUTS and successor['product_paths'] == []
        assert successor['historical_programs_executed'] is False and successor['historical_reports_rewritten'] == 0
        assert successor['artifact_or_audit_admission_granted'] is False
        v2_raw = self._member(V2_INPUTS)
        packet = json.loads(v2_raw)
        assert packet['schema_version'] == 2 and packet['role'] == 'finite-current-sass-tool-reference-successor'
        assert packet['previous_epoch'] == PREVIOUS_INPUTS
        previous_raw = self._member(PREVIOUS_INPUTS)
        previous = json.loads(previous_raw)
        assert previous['schema_version'] == 1 and previous['role'] == packet['role']
        assert packet['product_paths'] == [] and packet['historical_programs_executed'] is False
        assert packet['historical_reports_rewritten'] == 0 and packet['artifact_or_audit_admission_granted'] is False
        version = json.loads(self._read('projects/ngx-material-legacy/package.json'))['version']
        self.line = '21.x' if version.startswith('21.') else 'main' if version.startswith('22.') else None
        assert self.line is not None
        continued = _current_21x_verification_tools(self.root, self._member) if self.line == '21.x' else {}

        def v3_member(ref):
            change = continued.get(ref['path'])
            if change is None:
                return self._member(ref)
            before, after, archived, live, _intermediate = change
            assert {key: ref[key] for key in ('path', 'sha256', 'bytes')} == before
            assert self._member(after) == live
            return archived

        branch = packet['branches'][self.line]
        prior_branch = previous['branches'][self.line]
        next_branch = successor['branches'][self.line]
        assert next_branch['source_parent'] == V3_CHECKPOINTS[self.line]
        assert v2_raw == _git_images(self.root, [dict(commit=V3_CHECKPOINTS[self.line], path=V2_INPUTS['path'])])[(V3_CHECKPOINTS[self.line], V2_INPUTS['path'])]
        assert len({row['path'] for row in next_branch['updates']}) == len(next_branch['updates'])
        assert len({row['path'] for row in next_branch['additional_inputs']}) == len(next_branch['additional_inputs'])
        successor_images = _git_images(self.root, [dict(commit=V3_CHECKPOINTS[self.line], path=row['path']) for row in next_branch['updates']])
        overlays = {}
        for update in next_branch['updates']:
            path = update['path']
            assert set(update) == {'path', 'before', 'after', 'edits'}
            assert (_tool_path(path) or path == 'compatibility/rc/consumer-floor-plan.json') and path not in (SELF, 'scripts/current-sass-tool-references.mjs')
            assert update['before']['path'] == update['after']['path'] == path
            assert type(update['before']['bytes']) is int and type(update['after']['bytes']) is int
            before = successor_images[(V3_CHECKPOINTS[self.line], path)]
            _matches(before, update['before'])
            after = _edited(before, update['edits'])
            _matches(after, update['after'])
            assert v3_member(update['after']) == after
            overlays[path] = (update, before, after)

        def v2_member(ref):
            overlay = overlays.get(ref['path'])
            if overlay is None:
                return v3_member(ref)
            update, before, after = overlay
            assert {key: ref[key] for key in ('path', 'sha256', 'bytes')} == update['before'], 'unknown V2 predecessor identity'
            assert v3_member(update['after']) == after
            return before

        assert branch['previous_epoch_source_parent'] == CHECKPOINTS[self.line]
        assert branch['historical_registry'] == prior_branch['historical_registry']
        assert branch['intermediate_inputs'] == prior_branch['intermediate_inputs']
        previous_git = _git_images(self.root, [dict(commit=CHECKPOINTS[self.line], path=PREVIOUS_INPUTS['path'])])[(CHECKPOINTS[self.line], PREVIOUS_INPUTS['path'])]
        assert previous_raw == previous_git, 'V1 epoch differs from committed comparison data'
        assert len({r['path'] for r in branch['updates']}) == len(branch['updates'])
        assert len({r['path'] for r in branch['additional_inputs']}) == len(branch['additional_inputs'])
        archived = branch['historical_registry']
        registry = _git_images(self.root, [dict(commit=archived['source_parent'], path=archived['path'])])[(archived['source_parent'], archived['path'])]
        _matches(registry, archived)
        assert self._member(archived) == registry
        historical = json.loads(registry)
        assert historical['line'] == self.line and historical['extension_kind'] == 'spinner-snack-c04-source'
        assert historical['gate_tool_successor'] and len(historical['tool_transitions']) == (45 if self.line == '21.x' else 17)
        assert historical['canonical_dispositions_changed'] == historical['product_changes'] == 0
        assert historical['old_programs_executed'] is False and historical['g11_claim'] == 'not-passed'
        requests = [dict(commit=r.get('source_parent', historical['source_parent']), path=r['path']) for r in historical['tool_transitions']]
        requests += [dict(commit=r['source_parent'], path=r['path']) for r in branch['intermediate_inputs']]
        requests += [dict(commit=r.get('source_parent', archived['source_parent']), path=r['path']) for r in branch['updates']]
        requests += [dict(commit=CHECKPOINTS[self.line], path=r['path']) for r in prior_branch['updates']]
        for old in prior_branch['updates']:
            latest = next((r for r in branch['updates'] if r['path'] == old['path']), None)
            assert latest is not None, 'missing V1 current tool ' + old['path']
            assert latest['before'] == old['before']
            assert latest.get('source_parent', archived['source_parent']) == archived['source_parent']
        images = _git_images(self.root, requests)
        for source in historical['tool_transitions']:
            path = source['path']
            assert _tool_path(path) and path not in self._rows
            before = images[(source.get('source_parent', historical['source_parent']), path)]
            _matches(before, source['before'])
            after = before.decode()
            assert source['literal_edits']
            for edit in source['literal_edits']:
                assert after.count(edit['before']) == 1
                after = after.replace(edit['before'], edit['after'])
            row = dict(path=path, before=dict(source['before']), after=dict(source['after']), identities={})
            self._add(row, source['before'], before)
            self._add(row, source['after'], after.encode())
            self._rows[path] = row
        support = {row['path']: row for row in historical['support_inputs']}
        for update in branch['updates']:
            path = update['path']
            assert _tool_path(path)
            parent = update.get('source_parent', archived['source_parent'])
            assert parent in (archived['source_parent'], CHECKPOINTS[self.line])
            before = images[(parent, path)]
            _matches(before, update['before'])
            row = self._rows.get(path)
            if row is not None:
                assert update['before'] == dict(path=path, **row['after'])
            elif path in support:
                assert update['before'] == support[path]
            after = _edited(before, update['edits'])
            _matches(after, update['after'])
            assert v2_member(update['after']) == after
            if row is None:
                row = dict(path=path, before=dict(sha256=update['before']['sha256'], bytes=update['before']['bytes']), identities={})
            self._add(row, update['before'], before)
            self._add(row, update['after'], after)
            row['after'] = dict(sha256=update['after']['sha256'], bytes=update['after']['bytes'])
            self._rows[path] = row
        # Latest rows must exist before registering V1 current/intermediate identities.
        for source in branch['intermediate_inputs']:
            self._add(self._rows[source['path']], source, images[(source['source_parent'], source['path'])])
        for source in prior_branch['updates']:
            self._add(self._rows[source['path']], source['after'], images[(CHECKPOINTS[self.line], source['path'])])
        v2_member(historical['unchanged_source_subject'])
        for ref in historical['support_inputs']:
            if not any(row['path'] == ref['path'] for row in branch['updates']):
                v2_member(ref)
        for ref in branch['additional_inputs']:
            assert _tool_path(ref['path']) or ref['path'].startswith('compatibility/rc/')
            v2_member(ref)
        for path, (update, before, after) in overlays.items():
            row = self._rows.get(path)
            if row is not None:
                assert update['before'] == dict(path=path, **row['after']), 'V3 overlay does not follow exact V2 current row'
            else:
                assert self.line == '21.x' or path == 'scripts/historical-contract-repair-source.mjs' or path in V3_REGRESSION_SOURCE_ANCHORS[self.line], 'unknown non-21.x V3 new-row path'
                finite_before = {
                    'scripts/upstream-base-class-removal-admission.cjs': dict(path=path, sha256='013cbe4ae44ebebcf8331d2aedca972f15c824dd4e61bc795f0efa188d35b69a', bytes=14322),
                    'scripts/historical-contract-repair-source.mjs': dict(path=path, sha256='d4870c2cc12609da71b03c1745996693dd26444b2dfd848260cfda1ac3514da5', bytes=13052),
                    'scripts/legacy-removal-canonical-stage.mjs': dict(path=path, sha256='9b5021340fcab66f2c2b45447b5162f0e25b002b45c7ea7c062c8087dfb80d6c', bytes=8412),
                    'tests/test_packed_upstream_ledger_epoch.py': dict(path=path, sha256='f7b3ae0ede9bd62fb033c49017a84d5b4ca81ce8b7920d72a105b1df1393e6df', bytes=17868),
                    'scripts/browser-reference-source.mjs': dict(path=path, sha256='59f2ac538149e0d9b2176c231a97147862881fb19b46768a5a4e450d66f9fe38', bytes=10443),
                    'tests/checker_reference_source_probe.mjs': dict(path=path, sha256='d15e169d07033f25f089c2f50d78aa77f924879256674431d9c1cfa20660fe47', bytes=17054),
                    'scripts/table-local-compilation-canonical-stage.mjs': dict(path=path, sha256='bdb3137f6db42ed2611ac3a41e400478defed7f0076d203061d1e12d03f63b7c', bytes=8231),
                    'scripts/legacy-removal-owner-source.mjs': dict(path=path, sha256='b88708bb7ed441e24c6ed623371330426d6a947df83452ca343487767d2c9122', bytes=6628),
                    'scripts/browser-owner-source.mjs': dict(path=path, sha256='f3eed08c7bc7d385a53ba2cabfeb35e4656e7f41871fab08b685104b1f0f84ad', bytes=6019),
                    'scripts/checker-owner-source.mjs': dict(path=path, sha256='0788290595d4c776ae958ebf8e0c110b281c3840f349d1be93b7e5b988a3567c', bytes=5220),
                    'scripts/checker-reference-proposal.mjs': dict(path=path, sha256='22c49ba434ee0b1253ad2815b77510adb8259cc3f307005f6b66b73e522502ac', bytes=13095),
                    'tests/browser_reference_owner_probe.mjs': dict(path=path, sha256='4f5d024bfd072129ec819374131795fb3d77e3e6e419d5d1617eade28ff25463', bytes=13406),
                    'tests/test_browser_reference_owner.py': dict(path=path, sha256='ffa0cb70dddc77825e971788b271a6caf6c3ad126f65c41e6b53d321fba50e64', bytes=4074),
                }
                finite_before.update({key: anchor['before'] for key, anchor in V3_REGRESSION_SOURCE_ANCHORS[self.line].items()})
                assert path in finite_before, 'unknown V3 new-row path'
                assert update['before'] == finite_before[path]
                if path == 'scripts/historical-contract-repair-source.mjs':
                    assert update['before'] == historical['unchanged_source_subject'], 'historical repair overlay must follow the immutable source identity'
                anchor = V3_REGRESSION_SOURCE_ANCHORS[self.line].get(path) or V3_SOURCE_ANCHORS.get(path)
                if anchor is not None:
                    anchor_packet = json.loads(self._member(anchor['packet']))
                    expected = anchor_packet['source_inputs'][anchor['source_input_index']] if 'source_input_index' in anchor else (anchor_packet['source_members'][anchor['source_member_index']] if 'source_member_index' in anchor else (anchor_packet[anchor['member_key']] if 'member_key' in anchor else anchor_packet['code_transitions'][anchor['transition_index']]['after']))
                    assert expected == update['before'], 'V3 new source row differs from immutable owner anchor'
                row = dict(path=path, before=dict(sha256=update['before']['sha256'], bytes=update['before']['bytes']), identities={})
                self._rows[path] = row
            self._add(row, update['before'], before)
            self._add(row, update['after'], after)
            row['after'] = dict(sha256=update['after']['sha256'], bytes=update['after']['bytes'])
        for ref in next_branch['additional_inputs']:
            assert _tool_path(ref['path']) or ref['path'].startswith('compatibility/rc/')
            assert ref['path'] not in (SELF, 'scripts/current-sass-tool-references.mjs')
            v3_member(ref)
        for path, (before, after, archived, live, intermediate) in continued.items():
            row = self._rows.get(path)
            if row is None:
                row = dict(path=path, before=dict(sha256=before['sha256'], bytes=before['bytes']), identities={})
                self._add(row, before, archived)
                self._rows[path] = row
            else:
                assert before == dict(path=path, **row['after'])
            for image in intermediate:
                self._add(row, _ref(path, image), image)
            self._add(row, after, live)
            row['after'] = dict(sha256=after['sha256'], bytes=after['bytes'])
        for row in self._rows.values():
            self._member(dict(path=row['path'], **row['after']))
        self.epoch = 3
        self.assert_current()

    def _add(self, row, ref, raw):
        _matches(raw, ref)
        if ref['sha256'] in row['identities']:
            assert row['identities'][ref['sha256']] == raw
        row['identities'][ref['sha256']] = raw

    def _read(self, path):
        raw = _physical(self.root, path)
        ref = _ref(path, raw)
        if path in self._bound:
            assert self._bound[path] == ref
        else:
            self._bound[path] = ref
        if self._provided is not None:
            provided = self._provided(path)
            assert type(provided) is bytes and provided == raw
        assert _physical(self.root, path) == raw
        return raw

    def _member(self, ref):
        raw = self._read(ref['path'])
        _matches(raw, ref)
        return raw

    def _assert_physical(self):
        for ref in self._bound.values():
            assert _ref(ref['path'], _physical(self.root, ref['path'])) == ref

    @property
    def bound(self):
        return copy.deepcopy(list(self._bound.values()))

    @property
    def transitions(self):
        return [dict(path=row['path'], before=dict(row['before']), after=dict(row['after'])) for row in self._rows.values()]

    def assert_current(self):
        for ref in list(self._bound.values()):
            self._member(ref)
        self._assert_physical()

    def owns_reference(self, incoming):
        try:
            ref = _metadata(incoming)
            row = self._rows.get(ref['path'])
            raw = None if row is None else row['identities'].get(ref['sha256'])
            return raw is not None and ('bytes' not in ref or ref['bytes'] == len(raw))
        except (AssertionError, KeyError, TypeError, ValueError):
            return False

    def _side(self, incoming, target):
        snapshot = _metadata(incoming)
        row = self._rows.get(snapshot['path'])
        if row is None or snapshot['sha256'] not in row['identities']:
            return None
        _matches(row['identities'][snapshot['sha256']], snapshot)
        self._member(dict(path=row['path'], **row['after']))
        result = {**snapshot, 'sha256': row[target]['sha256'], **({'bytes': row[target]['bytes']} if 'bytes' in snapshot else {})}
        assert _metadata(incoming) == snapshot
        self._assert_physical()
        return result

    def qualify(self, ref):
        return self._side(ref, 'after')

    def predecessor_reference(self, ref):
        return self._side(ref, 'before')

    def comparison_bytes(self, incoming):
        snapshot = _metadata(incoming)
        row = self._rows[snapshot['path']]
        raw = row['identities'][snapshot['sha256']]
        _matches(raw, snapshot)
        self._member(dict(path=row['path'], **row['after']))
        assert _metadata(incoming) == snapshot
        self._assert_physical()
        return raw
