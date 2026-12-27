# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Independent finite current tool references; historical programs remain data."""
import copy
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import subprocess
import stat
import functools
import threading
import sys
from contextlib import contextmanager

DOMAIN_PACKET = dict(path='compatibility/rc/current-tool-domain-source-successor-v1.json', sha256='8995184d9e73a6a9aaaebd4c17df00913f12f59ba19a8b1ef3c639777d32d18b', bytes=158538)
CHECKER_PACKET = dict(path='compatibility/rc/current-tool-checker-source-successor-v1.json', sha256='f295a815a7723fba08656833fe4b2796fd9ce6e126ee2a245c54dc96bdded517', bytes=9056)
MATRIX_OWNER = dict(path='scripts/current_tool_matrix_source.py', sha256='8ec79d30626ed3c5a3bee9b654e1a8a27701e2d77b73ec5875b1714bc6b42341', bytes=26609)
SELF = 'scripts/current_sass_tool_references.py'
INPUTS = 'compatibility/rc/parent-base-class-tool-successor-inputs-v3.json'
V4_INPUTS = dict(path='compatibility/rc/parent-base-class-tool-successor-inputs-v4.json', sha256='60088525932c75c41782874396eb72f8bcec479ec2ad4d911090e1e2b3964b24', bytes=109915)
V5_INPUTS = dict(path='compatibility/rc/parent-base-class-tool-successor-inputs-v5.json', sha256='365ffeba024c5bc28705c1bc42127e2491fadcf0d76ed90bef686a83757e91af', bytes=19314)
V5_PARENT = 'c72d88c74944463d1fea960ae718fb30944818c9'
V5_COMMIT = '5b09618cde44725b8723fe4f6c63c3a4c35ad7e5'
V5_PATHS = ['scripts/rc-verify.py', 'scripts/packed-consumer-evidence.mjs']
V4_PARENT = '7870ef230c0e980d8b58eab81374358142eca065'
V4_COMMITS = {'tests/current_sass_tool_reference_probe.mjs': 'authored', 'scripts/browser-reference-source.mjs': 'authored', 'scripts/checker-reference-proposal.mjs': 'authored', 'tests/checker_reference_source_probe.mjs': 'authored', 'scripts/check-upstream-audit-disposition.mjs':'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde','scripts/rc-verify.py':'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde','scripts/rc_acceptance.py':'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde','compatibility/rc/matrices/full-verify.json':'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde','tests/test_rc_acceptance.py':'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde','scripts/select-dialog-finite-source-successor.mjs':'0da0a92934ffae20098de762d78c329dc932c04c','scripts/select_dialog_finite_source_successor_v4.py':'0da0a92934ffae20098de762d78c329dc932c04c','scripts/remaining-native-tab-lifecycle-review.mjs':'b30c40a7b58513047cdf453c28ae7e33cd40d5f3','scripts/inventory-reference-owner.mjs':'948e8290b74953c83d11268368f38952d0b51fd7','scripts/inventory-reference-proposal.mjs':'948e8290b74953c83d11268368f38952d0b51fd7','scripts/inventory-finite-tool-successor.mjs':'948e8290b74953c83d11268368f38952d0b51fd7','tests/inventory_finite_source_probe.mjs':'948e8290b74953c83d11268368f38952d0b51fd7','scripts/inventory-rc-acceptance-source-successor.mjs':'authored','tests/test_current_sass_tool_references.py':'authored'}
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
PNPM_BOOTSTRAP_INPUTS = dict(path='compatibility/rc/main-current-pnpm-bootstrap-source-inputs-v1.json',
    sha256='fb83476880836e14b4f4829144720c107ee2cbd52a2df3cf1d58eea0432d15ed', bytes=1709)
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


def _pnpm_bootstrap_transition(git, blob, packet):
    """Identify the exact optional Main bootstrap successor without evaluating Git programs."""
    assert packet['schema_version'] == 1 and packet['line'] == 'main'
    assert packet['source_scope_only'] is True and packet['artifact_or_audit_admission_granted'] is False
    base = packet['source_base']
    git('merge-base', '--is-ancestor', base, 'HEAD')
    history = git('log', '--format=%H', '--reverse', base + '..HEAD', '--', 'pnpm-lock.yaml')
    if not history:
        return None
    assert re.fullmatch('[a-f0-9]{40}', history), 'unexpected pnpm bootstrap lock history'
    commit, parent = git('rev-list', '--parents', '-n', '1', history).split()
    assert commit == history and re.fullmatch('[a-f0-9]{40}', parent)
    git('merge-base', '--is-ancestor', base, parent)
    expected = [f"{row['status']}\t{row['path']}" for row in packet['files']]
    assert sorted(git('diff', '--name-status', '--no-renames', parent, commit).splitlines()) == sorted(expected), (
        'unexpected pnpm bootstrap source changes')
    refs = {}
    for row in packet['files']:
        path = row['path']
        if row['status'] == 'M':
            assert blob(parent, path) == blob(base, path), 'unexpected pnpm bootstrap predecessor ' + path
        assert re.fullmatch(r'100644 blob [a-f0-9]{40}\t' + re.escape(path),
                            git('ls-tree', commit, '--', path)), 'invalid pnpm bootstrap source member ' + path
        ref = {key: row[key] for key in ('path', 'sha256', 'bytes')}
        _matches(blob(commit, path), ref)
        refs[path] = ref
    return commit, refs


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


# Module aliases share closure-owned transaction state within this interpreter.
def _new_tool_registry():
    roots = {}
    lock = threading.RLock()
    @contextmanager
    def transaction(root):
        key = os.path.realpath(root)
        with lock:
            active = roots.get(key)
            if active is not None:
                active['poisoned'] = True
                raise RuntimeError('reentrant current tool root transaction')
            state = {'poisoned': False}
            roots[key] = state
        try:
            yield
            if state['poisoned']:
                raise RuntimeError('reentrant current tool root transaction')
        finally:
            with lock:
                del roots[key]
    def check(root):
        with lock:
            state = roots.get(os.path.realpath(root))
            if state is None or state['poisoned']:
                raise RuntimeError('reentrant current tool root transaction')
    return transaction, check

_registry_key = '_ngx_compat_material_legacy_current_tool_root_transactions_v1'
_registry = sys.modules.setdefault(_registry_key, _new_tool_registry())
if type(_registry) is not tuple or len(_registry) != 2 or not all(callable(item) for item in _registry):
    raise RuntimeError('invalid current tool root registry')
_tool_transaction, _check_tool_transaction = _registry

def _public_tool_method(fn):
    @functools.wraps(fn)
    def wrapped(self, *args, **kwargs):
        with _tool_transaction(self.root):
            return fn(self, *args, **kwargs)
    return wrapped

class CurrentSassToolReferences:
    def __init__(self, root, *, read=None):
        if not __debug__:
            raise RuntimeError('current tool source guards require Python assertions enabled')
        with _tool_transaction(root):
            if read is None:
                self._construct(root)
            else:
                self._construct(root)
                assert callable(read)
                self._provided = read
                self._prebound = True
                self._strict_callbacks = True
                try:
                    self._assert_current_core()
                finally:
                    self._strict_callbacks = False

    def _construct(self, root, *, read=None, prebound=None):
        if not __debug__:
            raise RuntimeError('current tool source guards require Python assertions enabled')
        self.root = Path(root).absolute()
        assert self.root.is_dir() and not self.root.is_symlink()
        assert read is None or callable(read)
        self._provided, self._bound, self._rows = read, ({} if prebound is None else prebound[0]), {}
        self._prebound = prebound is not None
        self._consuming = False
        self._strict_callbacks = False
        self._browser_readers = {}
        self._form_field_readers = {}
        self._node_api_readers = {}
        self._node_sass_readers = {}
        self._terminal_sass_readers = {}
        self._bootstrap_comparisons = {}
        self._terminal_reader_commits = {}
        self._verifier_sass_readers = {}
        form_field_admission = {}
        build_input_paths = []
        pnpm_bootstrap = None
        bootstrap_refs = {}
        frame_images = {} if prebound is None else prebound[1]
        scratch = bytearray(1)
        def bind_image(path, raw):
            assert type(raw) is bytes, 'nonphysical current tool image ' + path
            if path in frame_images:
                assert frame_images[path] == raw, 'changed current tool image ' + path
            else:
                assert not self._prebound, 'unbound current tool input ' + path
                frame_images[path] = raw
        def sweep_physical():
            nonlocal scratch
            root_stat = os.lstat(self.root)
            assert stat.S_ISDIR(root_stat.st_mode) and not stat.S_ISLNK(root_stat.st_mode)
            checked = set()
            for relative, image in frame_images.items():
                assert type(image) is bytes, 'invalid current tool image ' + relative
                assert type(relative) is str and relative and '\\' not in relative and '\x00' not in relative, repr(relative)
                parts = relative.split('/')
                assert all(part and part not in ('.', '..') for part in parts)
                cursor = self.root
                for part in parts[:-1]:
                    cursor = cursor / part
                    if cursor in checked: continue
                    mode = os.lstat(cursor).st_mode
                    assert stat.S_ISDIR(mode) and not stat.S_ISLNK(mode), 'invalid current tool directory ' + relative
                    checked.add(cursor)
                path = cursor / parts[-1]
                mode = os.lstat(path).st_mode
                assert stat.S_ISREG(mode) and not stat.S_ISLNK(mode), 'invalid current tool member ' + relative
                if len(scratch) < len(image): scratch = bytearray(len(image))
                fd = os.open(path, os.O_RDONLY | getattr(os, 'O_NOFOLLOW', 0) | getattr(os, 'O_BINARY', 0))
                try:
                    current = os.fstat(fd)
                    assert stat.S_ISREG(current.st_mode) and current.st_size == len(image), 'late physical current tool input ' + relative
                    pos = 0
                    while pos < len(image):
                        if hasattr(os, 'readv'):
                            count = os.readv(fd, [memoryview(scratch)[pos:len(image)]])
                        else:
                            part = os.read(fd, len(image) - pos); count = len(part); scratch[pos:pos+count] = part
                        assert count > 0, 'short current tool input ' + relative
                        pos += count
                    assert (scratch == image if len(scratch) == len(image) else bytes(memoryview(scratch)[:len(image)]) == image), 'late physical current tool input ' + relative
                    assert not os.read(fd, 1), 'extra current tool input ' + relative
                    current = os.fstat(fd)
                    assert stat.S_ISREG(current.st_mode) and current.st_size == len(image), 'late physical current tool input ' + relative
                finally:
                    os.close(fd)
        self._bind_image = bind_image
        self._sweep_physical = sweep_physical
        self._snapshot_frame = lambda: (copy.deepcopy(self._bound), frame_images.copy())
        package_path = 'projects/ngx-material-legacy/package.json'
        package_image = _physical(self.root, package_path)
        version = json.loads(package_image)['version']
        self.line = '21.x' if version.startswith('21.') else 'main' if version.startswith('22.') else None
        assert self.line is not None
        if self.line == 'main':
            transport_ref = dict(path='compatibility/rc/main-chromium-verifier-tool-source-v1.json',
                sha256='a05e18514502ce83c3a7f51936e1e868f53cd8825e2838744df8bcf7558764c8',bytes=4486)
            session_ref = dict(path='compatibility/rc/main-browser-release-session-verifier-tool-source-v1.json',
                sha256='02fc64ccdee3bad96a1ff8f4c3d966a2ef89f4a4b31c93a1e24f447c624664bc',bytes=3680)
            api_documentation_ref = dict(path='compatibility/rc/main-api-package-documentation-verifier-source-v1.json',
                sha256='8803a1b46857cb9c00a235e48a7f710cd637eb8738f8edc5753c58251d064966',bytes=6049)
            fault_budget_ref = dict(path='compatibility/rc/main-current-source-fault-inspection-budget-v1.json',
                sha256='a5ff04c6b2b8fc135d48a9c3916aba0675af947a51e227b0be1434e9ad0c3cdb',bytes=1098)
            form_label_ref = dict(path='compatibility/rc/main-form-field-label-lifetime-verifier-tool-source-v1.json',
                sha256='58df724f9025d44085b2a28224a372e065274bd6f0425ecf52f1de7cadc1d4ae',bytes=9392)
            form_owner_ref = dict(path='compatibility/rc/main-form-field-label-current-source-owners-v1.json',
                sha256='95b487fd02e7e76261a1139a66dba0a038757ab3db54055b8e7316e2ca41cfd1',bytes=3261)
            form_historical_ref = dict(path='compatibility/rc/main-form-field-label-current-historical-tool-source-v1.json',
                sha256='0ba90de304d420712ba21fc948553258758ccea9639ee2de0b0cb414017812d7',bytes=8517)
            retained_current_tools_ref = dict(path='compatibility/rc/main-retained-review-and-sass-verifier-tool-source-v1.json',
                sha256='0806cecc46b5d423924d239071c0bb4fd2086c7e3c7e5ef959777ef67d87fb9b',bytes=10939)
            packed_sass_launchers_ref = dict(path='compatibility/rc/main-packed-sass-launcher-source-v1.json',sha256='ab7d2b0eef8357c197df42c8b6f8cd515a3d10b57a2bc2d95bbbd253d84ff0b8',bytes=4481)
            packed_sass_inventory_ref = dict(path='compatibility/rc/main-packed-sass-inventory-source-v1.json',sha256='2553f9ce368a1a350b298e29b42ebfc28222828651b3aaa91d2914ffe310cba1',bytes=1213)
            rules_and_chip_programs_ref = dict(path='compatibility/rc/main-current-rules-js-and-chip-programs-v1.json',
                sha256='b96025a520f82225eed826b88e33057dd4b71cd47822502f7143c91ff16c83fd',bytes=2829)
            rules_inventory_ref = dict(path='compatibility/rc/main-current-rules-js-inventory-source-v1.json',
                sha256='0ac207b1403e2f8f88b3482b24ff07bf45ff72074a56aad7ccd4e1505b17984f',bytes=1225)
            chip_execution_ref = dict(path='compatibility/rc/main-current-chip-lifecycle-execution-source-v1.json',
                sha256='95d4044075c57dca0809086a48c950c27ae33c29730926f6277a4e60cded522a',bytes=1100)
            chip_matrix_readers_ref = dict(path='compatibility/rc/main-current-chip-lifecycle-matrix-source-v1.json',sha256='86807d267b14f2bcb851c7a1da5aaa509dbc05489b2b2eb254323efb9e411815',bytes=3520)
            registered_evidence_ref = dict(path='compatibility/rc/main-current-registered-native-evidence-source-v1.json',sha256='17cf9a72858e4939809ac312d9e83052dfd09ce6f68629ff1d77e92993253f10',bytes=12288)
            dialog_close_ref = dict(path='compatibility/rc/main-current-dialog-close-aria-source-v1.json',
                sha256='8244900c6fa6726eddc73f3ad7a8a711387309fcbb26563c4611dc2c1e275b7e', bytes=7727)
            dialog_bidi_inventory_ref = dict(path='compatibility/rc/main-current-dialog-bidi-inventory-source-v1.json',
                sha256='83b52b04d02d6b46e7aca5fd52ecacadc48722c29b8b061abd9363530db34af3', bytes=1226)
            dialog_injection_ref = dict(path='compatibility/rc/main-current-dialog-injection-source-v1.json',
                sha256='268f28747f73e2729510cf3462b323741e56c5aadd8a1c254f00b70d15e0601f', bytes=2635)
            authored_inventory_ref = dict(path='compatibility/rc/main-current-authored-use-inventory-source-v1.json',
                sha256='6afce05fc661cfe21f9be53c5d2912b9003428cbcfb3e189dd7d06aab4be4db3', bytes=2729)
            dialog_historical_ref = dict(path='compatibility/rc/main-current-dialog-historical-inventory-source-v1.json',
                sha256='2c3f0d19896b97c0f92111f6dbedc9feb2bb646bf910a2bdfa92d63f222908a3', bytes=5322)
            dialog_sass_ref = dict(path='compatibility/rc/main-current-dialog-historical-sass-readers-v1.json',
                sha256='eaaf701dd06f1b9c6b3571d3bf03d88248333f945aa90e7845d628349bd82bac', bytes=5790)
            dialog_density_ref = dict(path='compatibility/rc/main-current-dialog-density-readers-v1.json',
                sha256='83993a3ced08cfcc33221569a8df7e4700dd75345df6051b550f3a6e11e50e79', bytes=6073)
            dialog_controls_ref = dict(path='compatibility/rc/main-current-dialog-sass-control-readers-v1.json',
                sha256='f50acff242fbb75bc43c1a2e47d75d70c98fc9c810b7f0238c056823b1f0e5c2', bytes=3208)
            inventory_retained_ref = dict(path='compatibility/rc/main-current-inventory-retained-sass-readers-v1.json',
                sha256='e2ee401992a60e7305b0936cd2f60db1b77c4deeed8b74ed853c6c91eee598ae', bytes=3034)
            retained_product_ref = dict(path='compatibility/rc/main-current-retained-product-sass-readers-v1.json',
                sha256='f909123a88d1178b93ba5ea46901b9f4947992a26e5724d3e07bdfb1f608111a', bytes=1928)
            authored_role_reader_ref = dict(path='compatibility/rc/main-current-authored-role-reader-source-v1.json',sha256='146376ec5b9afc8e813f3482cb42391b71febb7d8c6b1a4c2c62d907fdfe8fdc', bytes=1487)
            slider_scope_reader_ref = dict(path='compatibility/rc/main-current-slider-scope-readers-v1.json',sha256='32b5d305fd6223cf7289043eda6edb0e8ae16e2099252e5f130035c2f401f613', bytes=2780)
            dialog_consolidation_ref = dict(path='compatibility/rc/main-current-dialog-consolidation-readers-v1.json',
                sha256='16b4e0a9367253eb96d4b727be97d3ddfa7b816bac65bf02324db14f8651845f', bytes=5060)
            chip_scope_ref = dict(path='compatibility/rc/main-current-chip-scope-readers-v1.json',
                sha256='fdd055b25a25ca1adf924f457743966ca225658f40b78dde2cab5855d833c506', bytes=3375)
            browser_hover_ref = dict(path='compatibility/rc/main-current-browser-hover-readers-v1.json',sha256='ef65a0477a07744455f124dd23f35bb6d3f44d4f27c3d06bc9397ab9e4977184',bytes=2153)
            native_source_ref = dict(path='compatibility/rc/main-current-registered-runtime-readers-v1.json',sha256='5978268c8d83c3a33e8286d119c496957bf58546facc82b3f45ebfc63ff665c1',bytes=1537)
            packed_behavior_ref = dict(path='compatibility/rc/main-current-packed-behavior-readers-v1.json',sha256='454e2c1eedfa5ea844008cdc96b3adb0beb17d388a9d4e54341b928cd37f0e77',bytes=1530)
            owned_style_ref = dict(path='compatibility/rc/main-current-owned-style-readers-v1.json',sha256='951158a2005de4e634a8572ec336fd6f2a5bb5f0e0d8e00903ef2eb5c8d946c3',bytes=2176)
            historical_runtime_ref = dict(path='compatibility/rc/main-current-historical-runtime-readers-v1.json',sha256='8973aaf89c46c46f789dd1d90f9cabf89de63a7c2331e7943a95189145eaeae4',bytes=3431)
            historical_matrix_ref = dict(path='compatibility/rc/main-current-historical-matrix-readers-v1.json',sha256='134d98612629f22a387f918638e203c2fdc6d57b09e624017bec366e506b4043',bytes=1672)
            tab_motion_ref = dict(path='compatibility/rc/main-current-tab-completion-readers-v1.json',sha256='d6d844983b7c850281763786d36233cbe37bf304d5287e995232fa6960a3b917',bytes=1527)
            historical_inventory_ref = dict(path='compatibility/rc/main-current-historical-inventory-reader-v1.json',sha256='ec14b11564681e675349003ff4bb3db57f300b1fb69ced70ca2116ca780bae85',bytes=1223)
            portal_alias_ref = dict(path='compatibility/rc/main-current-portal-retired-alias-readers-v1.json',sha256='44c4cb0d42f94db59c07de80d8fb1b7d31f9ead14f3fb284aa42ee2a39583ff3',bytes=2092)
            retired_animations_ref = dict(path='compatibility/rc/main-current-retired-animations-and-overlay-docs-readers-v1.json',sha256='8be4fc79c21fe363bc15260a010e2c0aa58b6593dda860ea39324905a0b170de',bytes=5759)
            build_initializer_ref = dict(path='compatibility/rc/main-current-build-and-initializer-scope-readers-v1.json',sha256='d9c39ec10ac0c3b212053416d1b9a9e5609c52f5156d536847207ff32595d509',bytes=3621)
            legacy_widget_ref = dict(path='compatibility/rc/main-current-legacy-widget-scope-readers-v1.json',sha256='741ee163539ab48f77d008a78f744003220bc7dbb020f62ee67157a02b0e74b7',bytes=3039)
            legacy_button_style_ref = dict(path='compatibility/rc/main-current-legacy-button-style-scope-readers-v1.json',sha256='f187772f923417186f0db81669abb2e00af11b461d3c981a88537a5c519f5186',bytes=4068)
            legacy_chip_style_ref = dict(path='compatibility/rc/main-current-legacy-chip-style-scope-readers-v1.json',sha256='2b39563143fbb9355901a3c7b8f671141e0ed5fe5216cf4fae183b33ba81dd3a',bytes=3560)
            legacy_motion_scope_ref = dict(path='compatibility/rc/main-current-legacy-motion-scope-readers-v1.json',sha256='f32d1eb23df72d04cd7976ac9258bd4ae4651675bdc06f1c9cbfa16673ffffc5',bytes=3519)
            legacy_sass_token_ref = dict(path='compatibility/rc/main-current-legacy-sass-token-scope-readers-v1.json',sha256='9bea58a1dd9e73daf9e4ccf586d98474e78fd6d3f3134b92a43366d88fcb5859',bytes=6971)
            tab_list_contracts_ref = dict(path='compatibility/rc/main-current-tab-list-public-contracts-readers-v1.json',sha256='cffd33422e95eddb98ec6008c13c1de0505e5b9e0b10cb4c2f5b8f8c363c291b',bytes=3580)
            paginator_contracts_ref = dict(path='compatibility/rc/main-current-paginator-public-contracts-readers-v1.json',sha256='742bdb3788bd7929fccb4afda0ec6711adea80d9ac1bff250d8fdc7126c06b72',bytes=2599)
            native_theme_scope_ref = dict(path='compatibility/rc/main-current-native-theme-scope-readers-v1.json',sha256='d386d706fb1511f45b363fa8d7a84839586a782e4a86d39777b512e3c2171aad',bytes=4462)
            overlay_structure_ref = dict(path='compatibility/rc/main-current-overlay-structure-readers-v1.json',sha256='3dc108585ba4654b57295945fdeb27c73bd04a328736dffa79c5451580e9597c',bytes=6373)
            current_verifier_scope_ref = dict(path='compatibility/rc/main-current-verifier-scope-readers-v1.json',sha256='268628f4b008ebdabd0bcbaa4421c0d4ae15d2ec2a9834abc2237941eda1e0cc',bytes=2336)
            overlay_inventory_owner_ref = dict(path='compatibility/rc/main-current-overlay-inventory-owner-v1.json',sha256='025fe57e4222ac9a1247b06b902144ef1096ea9f1508e5a347bb0c0086e6ec61',bytes=1228)
            portal_lifecycle_reader_ref = dict(path='compatibility/rc/main-current-portal-lifecycle-readers-v1.json',sha256='1efbb54d450b259ed9f7ead26232a51c112b77309c2288fe771299c561810c6d',bytes=7499)
            portal_inventory_owner_ref = dict(path='compatibility/rc/main-current-portal-inventory-owner-v1.json',sha256='348c55ebb2006f41493834ce848e9b65f522e5db7b11e60cc86e171351f3ba59',bytes=1928)
            table_cell_role_supersession_ref = dict(path='compatibility/rc/main-current-table-cell-role-supersession-readers-v1.json',sha256='d255804c50e1dd108a6e3ed587bc77c93280d75e041247b556541da965db3194',bytes=1585)
            table_cell_roles_native_ref = dict(path='compatibility/rc/main-current-table-cell-roles-native-readers-v1.json',sha256='db53ae94fe7e03e2102f46420ffcb5463f8666f72441127bb45bab72a9d8b20b',bytes=5197)
            table_cell_role_inventory_owner_ref = dict(path='compatibility/rc/main-current-table-cell-role-inventory-owner-v1.json',sha256='62cca7754ef19f1af355fda92006c8c17391d6bb439593f3386d033c6b8c1072',bytes=1236)
            key_manager_signals_ref = dict(path='compatibility/rc/main-current-key-manager-signals-readers-v1.json',sha256='f3623fbda75250e9650375dd15295d79b4a48fbf8ce94f4daded8733f27e2b45',bytes=6205)
            key_manager_signals_owner_ref = dict(path='compatibility/rc/main-current-key-manager-signals-owner-v1.json',sha256='c68cf1fecb31b194a7b9cd0825bb31c625a44994da6bb1913eb614d61f5ec754',bytes=1235)
            archive_reader_ref = dict(path='compatibility/rc/main-current-archive-reader-source-v1.json',
                sha256='0f30151deb9394ca24fb1873b02c59d6323bf2161c0f9f4e406d709b1aef99b7',bytes=2195)
            focus_traps_ref = dict(path='compatibility/rc/main-current-focus-traps-readers-v1.json',
                sha256='6625460a20c4b68d09b66ae305bec8bf205ba8f7d4e71b980c56c74b8a5d522d',bytes=5126)
            focus_traps_archive_ref = dict(path='compatibility/rc/main-current-focus-traps-archive-reader-v1.json',
                sha256='1aa39614e076b1c8b00096aa5d6d810ea873f98704457c398d24aedd4306837b',bytes=2031)
            focus_traps_owner_ref = dict(path='compatibility/rc/main-current-focus-traps-owner-v1.json',
                sha256='885b1bfc3ec107e0bd95e95130c4177bb570d345dad4af65570e48420aabd66e',bytes=1226)
            source_metadata_budget_ref = dict(path='compatibility/rc/main-current-source-metadata-budget-readers-v1.json',
                sha256='e59f5ea6b4066afdc541f456547a244987a00ee654bd5bdca9c8c163944f96f6',bytes=1582)
            datepicker_tree_ref = dict(path='compatibility/rc/main-current-datepicker-tree-readers-v1.json',
                sha256='4be3cd5b1360f68efb06b6fce812ba609dd58915beee149c85653f0c97a92e14',bytes=8509)
            datepicker_tree_owner_ref = dict(path='compatibility/rc/main-current-datepicker-tree-owner-v1.json',
                sha256='bcbd9d483f22075b9e9cd1265620992b0b6437eede57144145c57d4653efaca3',bytes=1596)
            table_sticky_layout_ref = dict(path='compatibility/rc/main-current-table-sticky-layout-readers-v1.json',
                sha256='674c21963fba539323b6e884c95d2a13fcc0765357fffcd16cb08164cb860a59',bytes=6670)
            table_sticky_layout_owner_ref = dict(path='compatibility/rc/main-current-table-sticky-layout-owner-v1.json',
                sha256='812998cd0f56636fa957e6f1ccd83d81478e994a7c0bd9e0832d4bb0a54b51a8',bytes=1229)
            datepicker_touch_styles_ref = dict(path='compatibility/rc/main-current-datepicker-touch-style-readers-v1.json',
                sha256='f339069c208083b60183b0a36b61536cf3f65be5bce07e6778dd0b54c8a6489d',bytes=10543)
            datepicker_touch_styles_owner_ref = dict(path='compatibility/rc/main-current-datepicker-touch-style-owner-v1.json',
                sha256='f8ca6398c66977eb6de86a95d7fb9a9521a4a9a4333ab121b3af6bf7d62c6263',bytes=1243)
            peer_interactive_style_ref = dict(path='compatibility/rc/main-current-peer-interactive-style-readers-v1.json',
                sha256='0bcd2833ed86bef96e6050c93b63cb2b6a30713e9cef132bdd24efa27c537a3f',bytes=8581)
            peer_interactive_style_owner_ref = dict(path='compatibility/rc/main-current-peer-interactive-style-owner-v1.json',
                sha256='2dc0459d61a07981d9e8be7812b434def6b2c657b8ca55cf95419dbb658d4988',bytes=1246)
            dialog_inert_focus_ref = dict(path='compatibility/rc/main-current-dialog-inert-focus-readers-v1.json',
                sha256='c4271f70650447f43c1fc751fff1e9448ee3741bcd274bf8cfa786004f70dfb0',bytes=14438)
            dialog_inert_focus_owner_ref = dict(path='compatibility/rc/main-current-dialog-inert-focus-owner-v1.json',
                sha256='22aa07c17de287bda425aadfba3184b9c60463c291e978864d256070bae3e041',bytes=1235)
            table_sticky_fallback_ref = dict(path='compatibility/rc/main-current-table-sticky-fallback-readers-v1.json',
                sha256='77f316b608b361818be3907e875dbc3a34e162e4d7842baa59fb17a611bfb803',bytes=6094)
            focus_table_edges_ref = dict(path='compatibility/rc/main-current-focus-table-inherited-edges-readers-v1.json',
                sha256='33b18fdb4ccc2935aeb92d0a101146ed4f5f25b0c468acde67e358601dd882cc',bytes=7249)
            inert_sass_programs_ref = dict(path='compatibility/rc/main-current-dialog-inert-sass-programs-v1.json',
                sha256='5175a7c8b479e4f65eca5e560d4aef81b024658cc75f5aca3678b92e0722b459', bytes=11468)
            inert_sass_inventory_ref = dict(path='compatibility/rc/main-current-dialog-inert-sass-inventory-v1.json',
                sha256='ab3da04ade666a5f6972fee81cbcdec4c8c672ced8e6c1faf2de030304898af1', bytes=1606)
            overlay_lifecycle_ref = dict(path='compatibility/rc/main-current-overlay-lifecycle-readers-v1.json',
                sha256='ee71e6ed139af17a75f54bb875c3a3330c453b6b5fc6efd9c2ae67d5b90214dc', bytes=6174)
            overlay_lifecycle_inventory_ref = dict(path='compatibility/rc/main-current-overlay-lifecycle-inventory-v1.json',
                sha256='9d6b72423aa4a34bf0175a2d5994f82f93e1be94df915f5a3c4a5c9d7e078557', bytes=1233)
            retained_build_frame_readers_ref = dict(path='compatibility/rc/main-current-retained-build-frame-readers-v1.json',
                sha256='2df47b435b5954fb4b210417e067ab56eb0fbe7b99e86a1814f33777aec8158d', bytes=5450)
            portal_slider_readers_ref = dict(path='compatibility/rc/main-current-portal-slider-readers-v1.json',
                sha256='6e69094a57f55aa78e09169bfa6951f1c834ecea35e1ab2e850a05e33a143f0e', bytes=3908)
            chip_lifecycle_readers_ref = dict(path='compatibility/rc/main-current-chip-lifecycle-readers-v1.json',
                sha256='659061faea00e0c06e86906160267b47cb9fedb9f86c354d2013f85fbc6e23d5', bytes=2992)
            runtime_tool_readers_ref = dict(path='compatibility/rc/main-current-registered-runtime-tool-readers-v1.json',
                sha256='179a5e521479965bf8084a730e7630326c1e8d3583bd9d7ffb2ac7590eb589a0', bytes=2929)
            sass_dialog_authored_readers_ref = dict(path='compatibility/rc/main-current-sass-inspection-dialog-authored-readers-v1.json',
                sha256='7cba2e270b7c3e01d2854ada9aaec329eef8da0ba25826b697071b7da90b6f76', bytes=3744)
            peer_collections_readers_ref = dict(path='compatibility/rc/main-current-peer-collections-readers-v1.json',
                sha256='ee699421940cd6f19040bb99807465b2d5eca190c296ec2c46d397adc6910b6a', bytes=6668)
            peer_collections_inventory_ref = dict(path='compatibility/rc/main-current-peer-collections-inventory-v1.json',
                sha256='472500a676e99d0619caafc1a39e738bde73a5f1260e8e790d499593fa456e2c', bytes=1596)
            current_runtime_checker_ref = dict(path='compatibility/rc/main-current-runtime-checker-after-collections-v1.json',
                sha256='782cab4f3327d2242bbead49d8a3f0f0a0ffaeca5462ad02f54e4c46b9beaad5', bytes=3490)
            trackby_source_ref = dict(path='compatibility/rc/main-current-table-trackby-source-v1.json',
                sha256='bd048491242543787bfc18b3ff8da3dab1ec5c7f5a8da3f5bfcc4b94eaea8ba4', bytes=1942)
            trackby_review = 'compatibility/f10/disposition-ledger/evidence/main-table-trackby-revert-review.json'
            trackby_readme_ref = dict(path='compatibility/rc/main-current-table-trackby-readme-v1.json',
                sha256='a1f989ee99d739099d85c3b4e37e951095e3c606fcea571e32ba649356be6021', bytes=1935)
            trackby_readme_review = 'compatibility/f10/disposition-ledger/evidence/main-table-trackby-readme-aot-review.json'
            table_data_source_ref = dict(path='compatibility/rc/main-current-owned-table-data-source-v1.json',
                sha256='5ec8d022624e2a6f87e872dcc71c2aa2ad361ab8e642e3a9c18560e431d1645e', bytes=1528)
            table_data_source_review = 'compatibility/f10/disposition-ledger/evidence/main-owned-table-data-source-current-v1.json'
            api_dialog_inert_image_ref = dict(path='compatibility/rc/main-current-api-dialog-inert-image-v1.json',
                sha256='ecfa99b247199809aaeb3040a59b06ea4300217f36bf7d1da38934c1b0b3747c', bytes=5347)
            api_dialog_inert_additions = [
                *('compatibility/rc/qualification/api-dialog-inert-focus-v1/prior-' + str(index) + '.gz' for index in (1, 2, 3, 4)),
                'compatibility/rc/qualification/api-dialog-inert-focus-v1/transition.json', 'scripts/api-dialog-inert-focus-image.mjs',
            ]
            api_dialog_inert_owner_ref = dict(path='compatibility/rc/main-current-api-dialog-inert-owner-v1.json',
                sha256='feb3a870776c88377515cd81d12c5e407b2889a2f74fc330d4f36a327f380b18', bytes=1085)
            select_modal_source_ref = dict(path='compatibility/rc/main-current-select-modal-ownership-source-v3.json',
                sha256='286c5908cac5d4b6ed39f9bcb1b7f44926dca777fb0310a7063c5c3fd5dfa19a', bytes=14062)
            select_modal_additions = [
                *('compatibility/rc/qualification/api-select-modal-ownership-v1/prior-' + str(index) + '.gz'
                  for index in (1, 2, 3)),
                'compatibility/rc/qualification/api-select-modal-ownership-v1/transition.json',
                'scripts/api-select-modal-ownership-image.mjs',
            ]
            select_modal_authored_ref = dict(path='compatibility/rc/main-current-select-modal-authored-source-v1.json',
                sha256='d4715c708f222828e16a033e0c1d2d80b51a918da0ff7f9a072e2f9549b03ff7', bytes=4139)
            select_modal_authored_review = 'compatibility/f10/authored-use-reviews/select-modal-ownership-current-v1.json'
            select_modal_source_review = 'compatibility/rc/qualification/select-modal-ownership-source-roles-v1.json'
            radio_readme_review = 'compatibility/f10/authored-use-reviews/radio-after-table-readme-source-v1.json'
            select_modal_roster_owner_ref = dict(path='compatibility/rc/main-current-select-modal-frozen-roster-owner-v1.json',
                sha256='93de046c2f92a3b156186b2d860dec72a3f5d03f151140abbe08fa09df0a50b5', bytes=1598)
            select_modal_frozen_roster = 'compatibility/rc/main-current-select-modal-frozen-roster-v1.json'
            select_retained_source_ref = dict(path='compatibility/rc/main-current-select-retained-source-review-v1.json',
                sha256='64246d9d51ad46174c68eaae5d5b4d1f789feabb4d963f017dcdf7fc113e718e', bytes=11642)
            select_sass_integration_ref = dict(path='compatibility/rc/main-current-select-sass-integration-source-v1.json',
                sha256='16306654e98872895e8ceeb1cf662ef3866daef0b50507c1084588b87dcc7fd1', bytes=5957)
            retained_roster_owner_ref = dict(path='compatibility/rc/main-current-retained-roster-inventory-owner-v1.json',
                sha256='ebc44050d5cb31b14de5ac77c79731848a1e67daf79bb4005ec5599b1954ab73', bytes=2381)
            input_fixture_source_ref = dict(path='compatibility/rc/main-current-input-fixture-source-reviews-v1.json',
                sha256='58bb0da3d48e01a7ed220387e68fb716d8bd90c75a44a8c4a6df6021068daeb5', bytes=2376)
            select_sass_gate_readers_ref = dict(path='compatibility/rc/main-current-select-sass-gate-readers-v1.json',
                sha256='3b189de9aa45db91352c4427270f09f518fc728fdcd92e7dfed4ea325d1e8066', bytes=6436)
            select_sass_gate_owner_ref = dict(path='compatibility/rc/main-current-select-sass-gate-inventory-v1.json',
                sha256='788c46676503f800f75160ac8b54f1574ee0b07089fd38c4e506e605fb9ee4e1', bytes=1219)
            select_retained_runtime_ref = dict(path='compatibility/rc/main-current-select-retained-runtime-source-v1.json',
                sha256='54d5c5cec87d64d8134243addb55e45d3629d1ca05a0a554af42c717fd5c081a', bytes=3842)
            select_collections_reader_ref = dict(path='compatibility/rc/main-current-select-collections-reader-v1.json',
                sha256='0c7dfaad4baba70931376871d9dc4699781db7c8615f0c32229db06840d508f9', bytes=1098)
            select_generated_progress_ref = dict(path='compatibility/rc/main-current-select-generated-progress-review-v1.json',
                sha256='d51188fe3350448eb8943cacd3c703f0b88a4ec55c2369ca917cc4fa56a2db8a', bytes=2236)
            select_aria_helper_ref = dict(path='compatibility/rc/main-current-select-aria-helper-source-v1.json',
                sha256='bdfe53144e11315157ff40ccc28564f99478cce7e9a70de1c9cdfedf0db8046d', bytes=2663)
            obsolete_platform_docs_ref = dict(path='compatibility/rc/main-obsolete-platform-and-docs-ledger-source-v1.json',
                sha256='20228755abf3aa9c040eb532ffef6ec8d234a1efe0b45faf08556e3e09b6b1ee', bytes=1540)
            nonretained_peer_spec_ref = dict(path='compatibility/rc/main-nonretained-peer-spec-ledger-source-v1.json',
                sha256='67145e5f46b08a31dfc322a8c6d5821ccd4fc07c64b82ec072b30c878e393cda', bytes=1528)
            companion_spec_select_ref = dict(path='compatibility/rc/main-companion-spec-and-select-boundary-ledger-source-v1.json',
                sha256='2391eadec6e22b9ffebd82216a4898346a75d8ff14f25f34b259bcd99335648b', bytes=1969)
            retired_platform_portal_companion_ref = dict(path='compatibility/rc/main-retired-platform-portal-companion-ledger-source-v1.json',
                sha256='53a14f37139efccf05c04644eb016c9d29980595f29adf28e3a1def911e8f960', bytes=4175)
            datepicker_accessibility_ref = dict(path='compatibility/rc/main-datepicker-accessibility-source-v1.json',
                sha256='9346f140a23a824f2c76130ce34904b768a495ea0e6995cc185c396f58a71a85', bytes=8926)
            datepicker_accessibility_owner_ref = dict(path='compatibility/rc/main-datepicker-accessibility-inventory-owner-v1.json',
                sha256='0cab70770f241e992fd5fc82016fcfd326dcc8a3053aa55afa7acffcb2ed479d', bytes=1218)
            live_audit_guard_ref = dict(path='compatibility/rc/main-current-live-audit-select-guard-v1.json',
                sha256='70e9cd9c3faf86865d1835636b88e22e4bdd1c3138861fb73c2c58c33c9abc37', bytes=1114)
            live_audit_owner_ref = dict(path='compatibility/rc/main-current-live-audit-inventory-owner-v1.json',
                sha256='5c3f4ca807267b47a2a126a86d8ff5d4af059a7d2ba08c5274da5ad2bda4ec56', bytes=1575)
            live_cdk_spec_ref = dict(path='compatibility/rc/main-current-cdk-spec-ledger-source-v1.json',
                sha256='274b594cd3a8f9059ab69e46e46253755e0490683b4fa55ece091ba303a4af2a', bytes=1505)
            current_bootstrap_source_ref = dict(path='compatibility/rc/main-bootstrap-current-fixture-source-history-v1.json',
                sha256='32959f9b9c14b0a86d81252ec93d311ff3e8ae17bef23ca413487a7353e25da6', bytes=2766)
            current_material_specs_ref = dict(path='compatibility/rc/main-current-material-spec-ledger-source-v1.json',
                sha256='79bef70310b172ea7c1ccb101e7935525d944e8dda18e42581adb30a6a27f630', bytes=1526)
            current_scroll_bidi_source_ref = dict(path='compatibility/rc/main-current-cdk-scroll-bidi-and-tooltip-ledger-source-v1.json',
                sha256='92741e390fe41b3317aa49cd99f1a1d86fcdbbba068e363ca34d05a6b11f151c', bytes=1562)
            current_form_field_original_source_ref = dict(path='compatibility/rc/main-owned-form-field-original-ledger-source-v1.json',
                sha256='56f9e51f145354df43fc3611e6baed66743e0801009ee97ac71471300b6d6d61', bytes=1544)
            current_historical_runtime_ref = dict(path='compatibility/rc/main-current-historical-runtime-ledger-source-v4.json',
                sha256='070b08a6dce72964238ab13935f9f243f5adc731bc6f6038dea23e2be55b87d4', bytes=1545)
            current_viewport_packet_split_ref = dict(path='compatibility/rc/main-current-cdk-viewport-source-packet-split-v1.json',
                sha256='bfce0bba54be5d661f8830b0f8f7d793990b975d98d815dce932e8756105f908', bytes=2263)
            current_sort_exception_ref = dict(path='compatibility/rc/main-sort-focused-disable-ledger-source-v1.json',
                sha256='14e8456f53035da6dbcfa15aef9d37feb5abb3e05f09d0404982e87d30cb0efa', bytes=2990)
            current_sort_coordinator_ref = dict(path='compatibility/rc/main-sort-focused-disable-coordinator-source-v1.json',
                sha256='ffafd2f8abfc3bbcf666dbdc2fe6a2d6419f4e16177a92e5b7617c437985cd41', bytes=6439)
            current_sort_inventory_ref = dict(path='compatibility/rc/main-sort-focused-disable-inventory-owner-v1.json',
                sha256='b4596e43a2a20054c5690b36e2476604ec8022b3b611f77521c82a377a6ca881', bytes=1230)
            current_overlay_select_modal_ref = dict(path='compatibility/rc/main-overlay-structure-select-modal-source-v1.json',
                sha256='625926beea0bd6af14a7b166cfae6eb0118d5e430f90683c89fc2eb2f114c190', bytes=1766)
            current_example_boundaries_ref = dict(path='compatibility/rc/main-current-example-boundaries-ledger-source-v1.json',
                sha256='6558096c7874edcc3300930097352094b46fb3043d598d8fe85bdc7b12a999d8', bytes=1527)
            current_navigation_scheduler_ref = dict(path='compatibility/rc/main-current-retained-navigation-fixtures-ledger-source-v1.json',
                sha256='97f30f8557c40938a9f0ff56b67fe83fbe582e2f7c11f486a218b040585f4aa4', bytes=1583)
            current_peer_async_boundary_ref = dict(path='compatibility/rc/main-current-peer-async-and-overlay-ledger-source-v1.json',
                sha256='22a4049e29263e30e4d6686ad4d5c7e002c93281d02bf94d5b8e717f8fa6f2ae', bytes=1581)
            current_mixed_fixture_boundary_ref = dict(path='compatibility/rc/main-current-retained-mixed-fixture-ledger-source-v1.json',
                sha256='e6d3399b5dbc3d334b0fb91e670a2c411ff0fcef57940fea676f2f4e7af5fd3e', bytes=1568)
            current_historical_fixture_v2_ref = dict(path='compatibility/rc/main-current-historical-fixture-v2-ledger-source.json',
                sha256='ca3c6040c58f981e4ce936f2fad2fdc65427696eaa151b0c85954a65d129c7f7', bytes=1563)
            current_autocomplete_select_fixture_ref = dict(path='compatibility/rc/main-current-autocomplete-select-fixture-source-v1.json',
                sha256='15d1018c7a56e6ac1cc277c9c41f7621b13b11ae4402c300540bab37c5a4eeb0', bytes=1581)
            current_input_chip_tooltip_accordion_ref = dict(path='compatibility/rc/main-current-input-chip-tooltip-accordion-ledger-source-v1.json',
                sha256='f2215c9d487c625f6dbba9c6f3b209b3a2976b960d65a21b4500bb6eb7969a68', bytes=1605)
            current_content_observer_audit_reader_ref = dict(path='compatibility/rc/main-current-content-observer-audit-reader-ledger-source-v1.json',
                sha256='263634dc84d1559c9e766a1bb312b2e6388aaf55e2b26c65f79e33d14e9e4631', bytes=1562)
            current_runtime_audit_reader_ref = dict(path='compatibility/rc/main-current-runtime-audit-reader-ledger-source-v1.json',
                sha256='dc2a1ccbff7fb09b023b2ba2d9461022cc0e7a35859cfe7fc03dcefc3c935f0e', bytes=1567)
            current_ripple_audit_reader_ref = dict(path='compatibility/rc/main-current-ripple-replay-audit-reader-ledger-source-v1.json',
                sha256='6f4a1b9c7fed7521d3e6ac0cf9d0b7d5637fc3de93a3effd7829e94a91b0ac90', bytes=1545)
            current_autocomplete_context_ref = dict(path='compatibility/rc/main-current-autocomplete-contextual-ledger-source-v1.json',
                sha256='422463617a76413b1ab34b9313362a7648ced4e14c49f2ff02852815c41d2257', bytes=1561)
            current_select_dialog_context_ref = dict(path='compatibility/rc/main-current-select-dialog-contextual-ledger-source-v1.json',
                sha256='cc665b162db20f8a7a8d93c6b08c3f84cadb69224fc57e52e7e336f78d97a479', bytes=1564)
            current_menu_context_ref = dict(path='compatibility/rc/main-current-menu-contextual-ledger-source-v1.json',
                sha256='da2f0707f49d49a7b19dae5196e7baa2e0cf2cf4907cc15929fa649c36de20ad', bytes=1535)
            current_owned_package_boundary_v2_ref = dict(path='compatibility/rc/main-current-owned-package-boundaries-v2-ledger-source.json',
                sha256='8888b074a33727d2e19a0c89e918fa52b2cb892dec55f707d3b9b2b740daefed', bytes=1548)
            current_dialog_select_overlay_ref = dict(path='compatibility/rc/main-current-dialog-select-overlay-ledger-source-v1.json',
                sha256='ed2313496f44da28f9203e74aa52dbadc624026452034eaba9fef163015699af', bytes=1581)
            current_select_packed_modal_ref = dict(path='compatibility/rc/main-current-select-packed-modal-ledger-source-v1.json',
                sha256='252db3ad2edd661f54fd8d5923bddb6ea40e97de83e0fa68bd020655edf14f59', bytes=1549)
            current_window_table_ssr_ref = dict(path='compatibility/rc/main-current-window-table-ssr-ledger-source-v1.json',
                sha256='4fde8d66c3611f4eb6a7acae0ba7725df09d480d50f44106e1b232c95e152cad', bytes=2616)
            current_forms_portal_select_ref = dict(path='compatibility/rc/main-current-forms-portal-select-ledger-source-v1.json',
                sha256='543bb2ea7af0d3dba4709a7d2c46b2eb7b18562f968e8238c71d298bba76af0d', bytes=1546)
            current_retained_aria_ref = dict(path='compatibility/rc/main-current-retained-aria-ledger-source-v1.json',
                sha256='7f51a2cd7ccd1ef4fa8424071fd261acd1f9e3d876d21570980ef28c3b203ec8', bytes=1528)
            current_small_typed_and_style_ref = dict(path='compatibility/rc/main-current-small-typed-and-style-ledger-source-v1.json',
                sha256='8687a29f81fbffdab576e94c955d35e7373bfb386e6fc23dcdb90836fd5c20fa', bytes=1548)
            current_form_descriptions_and_modal_ref = dict(path='compatibility/rc/main-current-form-descriptions-and-modal-ledger-source-v1.json',
                sha256='cd859d8d285cff673434e8b23fbcb24652d63869f63585e66617ef3626d44d86', bytes=1572)
            current_empty_focus_root_ref = dict(path='compatibility/rc/main-empty-focus-root-coordinator-source-v1.json',
                sha256='a0d23c15c1eaf235f3826df59da97406cef2766c691d7e3cccd4859d31c442dd', bytes=5129)
            current_build_and_modern_chip_ref = dict(path='compatibility/rc/main-current-build-and-modern-chip-ledger-source-v1.json',
                sha256='b049107a0bd8ad9b2d1a7d153bcdee9d12e6a937aa1aafce70772e8289db5ffb', bytes=1563)
            current_retained_owned_style_ref = dict(path='compatibility/rc/main-current-owned-style-ledger-source-v1.json',
                sha256='d6006ad88bfc98e48686abcf848fe9262505738f49d72010121754be44c3d731', bytes=1532)
            current_panel_offset_and_input_ref = dict(path='compatibility/rc/main-current-panel-offset-and-input-search-ledger-source-v1.json',
                sha256='516797f7deef6d4cd28698eaa4ba5398637467eb069f6d4731af6142f521cab9', bytes=1559)
            current_sticky_render_measurement_ref = dict(path='compatibility/rc/main-sticky-render-measurement-coordinator-source-v1.json',
                sha256='d96a1407a4284ba7743c66b1c35d0c6c0c58ca5b459b60401be3a9582d769f1c', bytes=5219)
            current_table_virtual_scroll_ref = dict(path='compatibility/rc/main-current-table-virtual-scroll-ledger-source-v1.json',
                sha256='8d57eeb396f874065f215ae00553d8c67200ba35c6d21b15d48aa0aed102680a', bytes=1547)
            current_table_viewport_opt_out_ref = dict(path='compatibility/rc/main-current-table-viewport-opt-out-ledger-source-v1.json',
                sha256='897d78050b3a6e7b9e89c8d78865e3beb3db754f49dae6d01aab99ed6e54ad08', bytes=1554)
            current_owned_lifecycle_and_attributes_ref = dict(path='compatibility/rc/main-current-owned-lifecycle-and-attributes-ledger-source-v1.json',
                sha256='1804cc1505c04123306b192de127cf0effc7d8fd938261d49d8f49f5a5934ced', bytes=1586)
            current_tab_and_menu_lifecycle_ref = dict(path='compatibility/rc/main-current-tab-and-menu-lifecycle-ledger-source-v1.json',
                sha256='36bf63ad164a960cd579948afae51c9896fd68bf93b6626296db288836e0d05e', bytes=1567)
            current_ripple_tabs_and_form_field_geometry_ref = dict(path='compatibility/rc/main-current-ripple-tabs-and-form-field-geometry-ledger-source-v1.json',
                sha256='1352e8610a876af20adc788e87b76ee041fcb72b5644b7c7461be922226846fc', bytes=1591)
            current_components_and_theme_boundaries_ref = dict(path='compatibility/rc/main-current-components-and-theme-boundaries-ledger-source-v1.json',
                sha256='79242a45d33372f36f8319c635ff7fe98ffdc7ce5ce13853565817671b1b608c', bytes=1594)
            current_early_table_ref = dict(path='compatibility/rc/main-early-table-coordinator-source-v1.json',
                sha256='565779e0a1490841df9fa735a7e434bf9ad8660ed0942942209d7ada65546ebe', bytes=5223)
            current_style_and_token_boundaries_ref = dict(path='compatibility/rc/main-current-style-and-token-boundaries-ledger-source-v1.json',
                sha256='77acde3fa577c93ed96d98da271efd66fe5dbded49c88ca308d10220ac3acfb0', bytes=1550)
            current_m2_system_token_ref = dict(path='compatibility/rc/main-current-m2-system-token-ledger-source-v1.json',
                sha256='fa9389214115841e0be2124fde5e36835d52aaaa5c93838d23ef0bcea43b1d8f', bytes=1535)
            current_id_and_constructor_ref = dict(path='compatibility/rc/main-current-id-and-constructor-ledger-source-v1.json',
                sha256='be81ebe3238214d874caf899c82befed956c684a32418d7e51c978c840ecb937', bytes=1555)
            current_overlay_motion_and_core_style_ref = dict(path='compatibility/rc/main-current-overlay-motion-and-core-style-ledger-source-v1.json',
                sha256='aa9375cd9e64916ae46adba065b645d5e2c336274cae22b71957a4a9553c9e7f', bytes=1569)
            current_initialization_and_dialog_ref = dict(path='compatibility/rc/main-current-initialization-and-dialog-ledger-source-v1.json',
                sha256='fe6b1044c87a51cf6e78c1b77d253bbf3585de5566c5f7bd4536f785eb2871b5', bytes=1568)
            current_companion_and_owned_theme_ref = dict(path='compatibility/rc/main-current-companion-and-owned-theme-ledger-source-v1.json',
                sha256='e6be210a0fe76b8259128e0d05fc931428fcb162b3906c823834deff5b1563a0', bytes=1564)
            current_sass_token_migration_ref = dict(path='compatibility/rc/main-current-sass-token-migration-ledger-source-v1.json',
                sha256='5ba344507b614e57e5dd0de513fde130f0df85fff542326a646f78e5b44f6658', bytes=1550)
            current_sort_focus_radio_ref = dict(path='compatibility/rc/main-current-sort-focus-and-radio-source-v1.json',
                sha256='3e2ea5ccf43405b39cab03041277c071446c01e42efaa014d467b555e0fa0e7b', bytes=8599)
            current_chip_lifecycle_native_ref = dict(path='compatibility/rc/main-current-chip-lifecycle-native-ledger-source-v1.json',
                sha256='9d273946a1040d470186b8b882ffdff434aa5e5db669b1f068ebb1d7a27563da', bytes=1540)
            current_legacy_module_boundaries_ref = dict(path='compatibility/rc/main-current-legacy-module-boundaries-ledger-source-v1.json',
                sha256='cd0c40ae7d6818c6d63be4fbb9679aac53616f7702e078043cbb0a9f9ccff5c5', bytes=1558)
            current_radio_sort_inventory_owner_ref = dict(path='compatibility/rc/main-current-radio-after-sort-inventory-owner-v1.json',
                sha256='43c6e5e44bf906d6720ba4eeae6af5456e19581707357a983c0dfefa76e44b3c', bytes=1491)
            current_number_input_wheel_ref = dict(path='compatibility/rc/main-current-number-input-wheel-coordinator-source-v1.json',
                sha256='80bd6cd2901e45980a0866f61387ed34f13d091953cf345d462ec2357811a3c9', bytes=7981)
            current_table_sass_boundaries_ref = dict(path='compatibility/rc/main-current-table-and-sass-boundaries-ledger-source-v1.json',
                sha256='2f5707caa66fda855727203a8b9a35f743e622708fbe37bee4e0e843e4942431', bytes=1563)
            current_overlay_popover_reset_ref = dict(path='compatibility/rc/main-current-overlay-popover-reset-source-v1.json',
                sha256='b77198ba20c328f7626ac9066ca0088713202e5830976c5f075191af40c34238', bytes=5398)
            current_overlay_popover_placement_ref = dict(path='compatibility/rc/main-current-overlay-popover-placement-source-v1.json',
                sha256='f5c5d0d3f2f188a99a2c3f1e5c01b44f942dd4a448e7246701672e3e4d54538c', bytes=8022)
            current_companion_widget_boundaries_ref = dict(path='compatibility/rc/main-current-companion-widget-boundaries-ledger-source-v1.json',
                sha256='4b42713fbaccdea1a4772aacbaec6923533390bf754171c33172cff53acd9c26', bytes=1564)
            current_component_initialization_ref = dict(path='compatibility/rc/main-current-component-initialization-ledger-source-v1.json',
                sha256='bfa9066551ade31406ccdd5773e797df88709f11c1cd95a6d847a33cf9be2623', bytes=1563)
            current_overlay_popover_ownership_ref = dict(path='compatibility/rc/main-current-overlay-popover-ownership-source-v1.json',
                sha256='3a781993919f023c07d1243ec120f52ab2df22856d6157929b4527533505581e', bytes=5413)
            current_superseded_overlay_placement_ref = dict(path='compatibility/rc/main-current-superseded-overlay-placement-ledger-source-v1.json',
                sha256='b25f0f899a794726c23b5b12038adb078c59b34988ee34a0bb8b5caab3a11989', bytes=1566)
            current_overlay_popover_direct_insertion_ref = dict(path='compatibility/rc/main-current-overlay-popover-direct-insertion-source-v1.json',
                sha256='100e4fbca9b33af0bef940768edc8b09751e9d159354e1381da0d6f20bb3e363', bytes=5415)
            current_peer_factory_boundaries_ref = dict(path='compatibility/rc/main-current-peer-factory-boundaries-ledger-source-v1.json',
                sha256='a234d141e21e070d9008a9f5edb1a23d09bb233c79f0d62ae3d3ad7d2c38735d', bytes=1558)
            current_standalone_and_outline_boundaries_ref = dict(path='compatibility/rc/main-current-standalone-and-outline-boundaries-ledger-source-v1.json',
                sha256='5a4c06dc12053b507e6184c4f0cc4e6b79e335146f0ddcaf816abb16be49ef61', bytes=1586)
            current_table_fixed_layout_ref = dict(path='compatibility/rc/main-current-table-fixed-layout-ledger-source-v1.json',
                sha256='1decc8563b6bd5d4566ec20340742a5726f990b0f6c4ed3c4d4dad41da367d19', bytes=1550)
            current_combobox_modal_and_dialog_focus_ref = dict(path='compatibility/rc/main-current-combobox-modal-and-dialog-focus-ledger-source-v1.json',
                sha256='2fa90743d13a256d390a5816ca57cf29a12d019924a97a3d43329b9e476aa050', bytes=1576)
            current_table_virtual_assembly_ref = dict(path='compatibility/rc/main-current-table-virtual-assembly-ledger-source-v1.json',
                sha256='d47b34dc45c3291c44ea58a85177ebc15cebf4f1d8fdbf79d5680bc43a602101', bytes=1562)
            current_table_sticky_render_phase_ref = dict(path='compatibility/rc/main-current-table-sticky-render-phase-source-v1.json',
                sha256='700f6b60f02ec503dc4d45bcb19d258f73ab69d63e60687b5aa9b2cc8af75de1', bytes=5355)
            current_datepicker_and_motion_boundaries_ref = dict(path='compatibility/rc/main-current-datepicker-and-motion-boundaries-ledger-source-v1.json',
                sha256='563df0a4c2d108b08ecf5dfafa404592d9b98d98200d98befd5978bc4ddbef83', bytes=1579)
            current_peer_service_provider_ref = dict(path='compatibility/rc/main-current-peer-service-provider-ledger-source-v1.json',
                sha256='7797f59a794fc7e6e685b8c6965034af308e4d3a3282e4fc5688888168b7a638', bytes=1559)
            current_typed_harness_and_tab_boundaries_ref = dict(path='compatibility/rc/main-current-typed-harness-and-tab-boundaries-ledger-source-v1.json',
                sha256='87bda8a08a4a058a608eaa053bdc733ff2029d61e598b0dde3a6bbcdc0a464bd', bytes=1581)
            current_native_date_and_document_ref = dict(path='compatibility/rc/main-current-native-date-and-document-ledger-source-v1.json',
                sha256='7d5974c5146061312cbd00dd0d0fcc239f3152f977cbd3a8e007005f52e65f11', bytes=1569)
            current_overlay_module_and_native_scroll_ref = dict(path='compatibility/rc/main-current-overlay-module-and-native-scroll-ledger-source-v1.json',
                sha256='fa4aa01ff9d9e4baf678d4142405c6567c1673e3a4f65a82a764b8e45c8b6a88', bytes=1585)
            current_overlay_viewport_margins_ref = dict(path='compatibility/rc/main-current-overlay-viewport-margins-source-v1.json',
                sha256='9adef30b373ac17525269b9fe17bb612f8b0c8fb79e28791962c8231973acc2d', bytes=5406)
            current_theme_system_boundaries_ref = dict(path='compatibility/rc/main-current-theme-system-boundaries-ledger-source-v1.json',
                sha256='5708fe14657a6839c805ed290c1092b087b4ea90ec55847baa79f21ff8138665', bytes=1550)
            current_form_initialization_and_focus_ref = dict(path='compatibility/rc/main-current-form-initialization-and-focus-ledger-source-v1.json',
                sha256='0a3d31e60423c8f58cfe116ac210eea2e258fa3630a73768ea0f001bb3faf0fa', bytes=1574)
            current_table_scheduler_and_icon_ref = dict(path='compatibility/rc/main-current-table-scheduler-and-icon-ledger-source-v1.json',
                sha256='9f1317e4193f31822c81c4b4f75a5023c1c6cf30ae0ebee3922a0e9a4cc0e965', bytes=1566)
            current_legacy_interaction_boundaries_ref = dict(path='compatibility/rc/main-current-legacy-interaction-boundaries-ledger-source-v1.json',
                sha256='e8a7c7f0287b96ee1a1179c5dac6a9d5ff87d425015b6790261701655af12dcb', bytes=1575)
            current_overlay_render_lifecycle_ref = dict(path='compatibility/rc/main-current-overlay-render-lifecycle-source-v1.json',
                sha256='08d75e6ebb48d1795c7604936b2a104b6d5fa24f070ab8d7b2f774ce407064b5', bytes=5407)
            current_announcement_and_identity_ref = dict(path='compatibility/rc/main-current-announcement-and-identity-ledger-source-v1.json',
                sha256='3ce7824080246d8eaa96383675e9668b8d6734fbcfb91f8c58f64aefc9854a68', bytes=1556)
            current_datepicker_header_labels_ref = dict(path='compatibility/rc/main-current-datepicker-header-labels-source-v1.json',
                sha256='e268b3d87506080f2679e1aac992513e5910550a13d9ed7ffae7e88fd13411cd', bytes=10668)
            current_overlay_configuration_boundaries_ref = dict(path='compatibility/rc/main-current-overlay-configuration-boundaries-ledger-source-v1.json',
                sha256='57cc24248f39df337225bb9ccafb451c7da470fb05d7ad5c3919c087432f3c47', bytes=1579)
            current_datepicker_navigation_and_forms_ref = dict(path='compatibility/rc/main-current-datepicker-navigation-and-forms-source-v1.json',
                sha256='de8e321268ae32b7e8cff0d00cbaa348c001f49d440b5923a2eac6c1bc0a4110', bytes=12298)
            current_peer_implementation_boundaries_ref = dict(path='compatibility/rc/main-current-peer-implementation-boundaries-ledger-source-v1.json',
                sha256='8ebd8e7c3ab31cf71aac3d61dc048bbb9162b120fd9e0c31a6863226e626c55d', bytes=1581)
            current_overlay_initialization_boundaries_ref = dict(path='compatibility/rc/main-current-overlay-initialization-boundaries-ledger-source-v1.json',
                sha256='893f389f84db633ce90f317214b57127bb1bd5437acbb625d6382ebf1a22b2cb', bytes=1593)
            current_overlay_measurements_ref = dict(path='compatibility/rc/main-current-overlay-measurements-source-v1.json',
                sha256='8afd62c96fef7e3ad952c730d52a3dd1935267a2152a4532521ba6e1ccafa814', bytes=5424)
            current_tree_and_typeahead_ref = dict(path='compatibility/rc/main-current-tree-and-typeahead-ledger-source-v1.json',
                sha256='183f74dd7696b5614c0dd854d28a9b87bf452fae7fd024fc41f37a49749fa1c1', bytes=1532)
            current_listbox_tab_index_ref = dict(path='compatibility/rc/main-current-listbox-tabindex-source-v1.json',
                sha256='97302c2e2d53a49c33c8e30771b5bd48473374f94d8e2c3e18c4227552b6c6a0', bytes=6506)
            current_input_inherited_ref = dict(path='compatibility/rc/main-current-input-inherited-source-v1.json',
                sha256='0931c393718d2dcc1f5685cf0f550420a266186e674fe3feac2718e116e68069', bytes=6627)
            current_audit_proof_bindings_ref = dict(path='compatibility/rc/main-current-audit-proof-bindings-source-v1.json',
                sha256='5ad492c4ee66638898cc7abc6fe74824e008b016a521d253e39dd6783a06f3dc', bytes=2928)
            current_inherited_fixture_inventory_ref = dict(
                path='compatibility/rc/main-current-inherited-fixture-inventory-owner-v1.json',
                sha256='b89fe1810c91c936a972f2dce223a2056ffcab7d95c3d032f1d15753b16004ea', bytes=1239)
            current_source_reader_preflight_ref = dict(path='compatibility/rc/main-source-reader-preflight-source-v1.json',
                sha256='51d40624ac1f05e461cf1ee6d5e6645917b3ef7b9ed5fa2f5aad03e52992faba', bytes=1873)
            current_chip_checker_binding_ref = dict(path='compatibility/rc/main-current-chip-checker-binding-source-v1.json',
                sha256='22c00f82bb19487282378f971119c4cfb019b292939f9e345df56f670f2ab3b9', bytes=1094)
            current_acceptance_ledger_fixture_ref = dict(path='compatibility/rc/main-current-acceptance-ledger-fixture-source-v1.json',
                sha256='1dec1b783a579b3d0b47b78bff4460107eb5b3c905dfdd9120776b31949e816f', bytes=1026)
            current_audit_seal_inputs_ref = dict(path='compatibility/rc/main-current-audit-seal-inputs-source-v1.json',
                sha256='6f8cc80ae4d4c4935acea3430627cd847d679f0ce782591a1b57c7aeabcebee3', bytes=3624)
            current_runtime_proof_bindings_ref = dict(path='compatibility/rc/main-current-runtime-proof-bindings-source-v1.json',
                sha256='1c62cfcb979a4534b2990289b537a384c6d1b7ae97de86a0ab3c487649541c47', bytes=1087)
            current_sass_coordinator_fixtures_ref = dict(path='compatibility/rc/main-current-sass-coordinator-fixtures-source-v1.json',
                sha256='5a37c90e3d712a2b46f565a0ac4cbe4d5b81b59f8a070d8e711f4d961c26594c', bytes=6224)
            release_inspection_budget_ref = dict(path='compatibility/rc/main-current-release-inspection-budget-source-v1.json',
                sha256='1656025053ee3c3428669bb64c836c065ea3514cc871d69df219648f024baa84', bytes=1080)
            retained_audit_proofs_ref = dict(path='compatibility/rc/main-current-retained-audit-proofs-source-v1.json',
                sha256='e7f25929289aaa73c02e68fe269da891502ab322978ffdc4c2f16d1684492b02', bytes=3915)
            retained_audit_owners_ref = dict(path='compatibility/rc/main-current-retained-audit-reader-owners-source-v1.json',
                sha256='d470de243aebde964abfd3d5efea9c8e09141b74a6e1fb33c44f7f3a50306146', bytes=2332)
            retained_artifact_fixture_closure_ref = dict(path='compatibility/rc/main-current-retained-artifact-fixture-closure-source-v1.json',
                sha256='c77c1e5ce9543daf7d19c78fc8b3e11416a8e7e730d50c61ae049f174df792ae', bytes=1097)
            maintained_evidence_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v1.json',
                sha256='e955340321c8172c330f1a3580e86a42fb75af1f4c720255ca47d7731f240b84', bytes=40123)
            maintained_evidence_followup_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v2.json',
                sha256='bdf534c7d3337325ecdc7e9aef8d9a212a2a34ef345778967be92686260710ac', bytes=5764)
            maintained_inventory_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v3.json',
                sha256='9af68ed35c308ec53c239a797ea2b867a179b222f86b1b1b8358a8f19439a320', bytes=1235)
            maintained_source_faults_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v4.json',
                sha256='7812da700eeb51812ebc97427f9c2639bd143d830cdcfd47dc0f277521821445', bytes=3979)
            maintained_current_tests_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v5.json',
                sha256='829ad43b37308f54953e6db8b468880730a029c4d2ba0dbaccafc566a6b38612', bytes=8417)
            maintained_f9_inventory_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v6.json',
                sha256='5680c6fe75857c92ed01a28b1c7f24da3acb516393063993af731ff87ec0e2d6', bytes=1218)
            maintained_companion_audit_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v7.json',
                sha256='b2d7fd8cd061388638853d84c399c3e036f14641c112f598963f7b6c7de1a318', bytes=1535)
            maintained_history_budget_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v8.json',
                sha256='b6ebed21c3f15d8616d2533d31667e8d0f0d8137af95c41d8f3eb93029fc237c', bytes=1542)
            maintained_archive_frames_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v9.json',
                sha256='4b3ec1e4cef4f8b1fa9637ce4e5b50e8dde4fab7de657707073ac63f4c5ffe97', bytes=2548)
            maintained_native_motion_ports_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v10.json',
                sha256='1e86672e9d02ef93dbe9542fbed179491290851ce823a09b6b1883a209c5560c', bytes=2448)
            maintained_release_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v11.json',
                sha256='ddcbac71f9fc9f5b0e9ceaff24cfca73d5eb233c68b7172ce5e18515470aba06', bytes=85304)
            maintained_audit_repairs_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v12.json',
                sha256='fe79f91e659413129543b381159c69cdad358c449eb1c998686d6f8cbc859498', bytes=12958)
            maintained_archive_transport_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v13.json',
                sha256='d289627cc962fb1cf0ade98cf0cd10b21b70f4d879ff49f529d24293fef9679f', bytes=5089)
            maintained_full_seal_fixture_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v14.json',
                sha256='dbd955958717617a91e52fc87b19a341863280d1440aface712dd9c18083f6f3', bytes=1553)
            maintained_lazy_menu_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v15.json',
                sha256='f6b2a57b5c41e705391e3000dcc67e82b6ab0b8f6732d9dddf040e57b57b31e8', bytes=64992)
            maintained_menu_readers_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v16.json',
                sha256='9dea1862afbf8fde748267ac0b32686dde07282b166fcda06ff64abad8a12ff0', bytes=7125)
            maintained_typed_audit_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v17.json',
                sha256='2a8cf58421cd2c08b143c3fbea3b9d3fceb467ea2421ae35fe81a543911d7bc9', bytes=13779)
            maintained_build_review_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v18.json',
                sha256='44c13aad653344766054088b40eef7c54b704ddf921673a468f726116818aa8e', bytes=2156)
            maintained_sass_readers_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v19.json',
                sha256='c1a6cc4385070c73ce8c6fa372e2c1898cc0fdf6d6975d797fb24fbf5f9c2ab8', bytes=10676)
            maintained_ordered_aggregate_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v20.json',
                sha256='4a3a0ea321552d79c233075c4ce4df5bdc8b3297ecb2daf68e6185d15111c8e7', bytes=2348)
            maintained_authored_roster_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v21.json',
                sha256='a1d60e1ea24097ba44f311b2ea0be7c51384ddb07fc352f2a81940861e7427ac', bytes=2008)
            browser_fault_worker_limits_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v22.json',
                sha256='28575ae90761f87bdf3eaa6e7383e9bca4049eddd8db13d8641fcdf595507198', bytes=1944)
            dependency_lock_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v23.json',
                sha256='716896a38615ed5274b16eef7a4327253902bc48660f11110071cbbb4fcfc313', bytes=2493)
            rc0_helper_overlay_ref = dict(path='compatibility/rc/main-current-rc0-helper-and-overlay-source-v1.json',
                sha256='519f688a914dcf9a7a3508df43ec2ad71900b4873c529386640082f693949c53', bytes=11844)
            owner_source_deadlines_ref = dict(path='compatibility/rc/main-current-owner-source-metadata-deadlines-v1.json',
                sha256='bbf4aa5001cbdaaf650df573652d3982ccc36428029af9926c4c40937add5fa4', bytes=1933)
            inventory_owner_runtime_ref = dict(path='compatibility/rc/main-current-inventory-owner-runtime-source-v1.json',
                sha256='15876014d6aaaff46ff78aac2a743ef4f40317f6db242f094648d2e97e14a407', bytes=3689)
            inventory_git_launch_ref = dict(path='compatibility/rc/main-current-inventory-git-launch-source-v1.json',
                sha256='ab1508353e1fcd55f439728c877cb8472816669e9db2a1754f6ce8bac045d720', bytes=1746)
            retained_helper_readers_ref = dict(path='compatibility/rc/main-current-retained-helper-readers-v1.json',
                sha256='75388b5f9d068836871869ca194d947607782d8e489a3ea62604b7fe28cef4c6', bytes=9984)
            helper_ci_readers_ref = dict(path='compatibility/rc/main-current-helper-ci-readers-v1.json',
                sha256='9d8a88007240d93a67bb4e491f07c10afb22576ce8982684a267ffc9db748cda', bytes=4912)
            historical_dialog_select_a11y_readers_ref = dict(path='compatibility/rc/main-current-historical-caller-readers-v1.json',
                sha256='d4c6e41ece15bd1dcd4239edf4d6eae42f51cfc1269f4885147dd7579429ab15', bytes=6315)
            helper_runtime_budget_readers_ref = dict(path='compatibility/rc/main-current-helper-runtime-budget-readers-v1.json',
                sha256='9538d555dfe0a5eb84b2a2e4482e2348d1353579adadf66adbabcb7dbb8f3f7e', bytes=4553)
            inventory_ledger_control_ref = dict(path='compatibility/rc/main-current-inventory-owner-ledger-control-v1.json',
                sha256='538cbedc515a16a17c7e67bb82be711c95c09cf452f916554d785736ab38daee', bytes=1435)
            retained_local_timeout_readers_ref = dict(path='compatibility/rc/main-current-retained-local-timeout-readers-v1.json',
                sha256='8d13e8d94e237209bb22abc121aca03a240c9ee43f7a61c132b6aa507f14a72e', bytes=3194)
            browser_checker_owner_readers_ref = dict(path='compatibility/rc/main-current-browser-checker-owner-ci-readers-v1.json',
                sha256='51c89da5bd82ce7a99449dc3640c794159190822b206451f82a0f6249c93cd04', bytes=5093)
            retained_autocomplete_landscape_readers_ref = dict(path='compatibility/rc/main-current-retained-autocomplete-landscape-readers-v1.json',
                sha256='e1ac2c5c878e81fe585cd11749e7cab4501b7bb3f56725b93c08109e7303b0ab', bytes=2171)
            retained_disposition_readers_ref = dict(path='compatibility/rc/main-current-retained-disposition-readers-v1.json',
                sha256='515937e18ff40b09067175eb07559e912995db61d45cf37aa7834057c9b2c98d', bytes=5425)
            migration_animation_reexport_readers_ref = dict(path='compatibility/rc/main-current-cyph-animation-reexport-readers-v1.json',
                sha256='6ffe5586ca0266a5ccb4786d088eeb1e5e4ffb233f740269143b1b5dfbf61ae2', bytes=6907)
            package_output_readers_ref = dict(path='compatibility/rc/main-current-package-output-readers-v1.json',
                sha256='99d26942324f5888edb7d1fbc7a162fae6aaad053f9aeb57c0fa3ec6daea7783', bytes=8127)
            cli_artifact_identity_readers_ref = dict(path='compatibility/rc/main-current-cli-artifact-identity-readers-v1.json',
                sha256='770b50722934df9e63898db740c4d18ad812ad1552f3a0e698b36743a4bedd18', bytes=2489)
            eligible_checker_readers_ref = dict(path='compatibility/rc/main-current-eligible-checker-readers-v1.json',
                sha256='8979bb1151cc1b005ddb4409a45d706dd7f695237096456392901ceeb981dfd9', bytes=1596)
            retained_stage_program_readers_ref = dict(path='compatibility/rc/main-current-retained-stage-program-readers-v1.json',
                sha256='f45a1df3217d7a11c52e94432f2be89d9f258f78f3c98dc94e385d7ec0155d9d', bytes=3574)
            live_ledger_projection_readers_ref = dict(path='compatibility/rc/main-current-live-ledger-projection-readers-v1.json',
                sha256='8d38ecbf6886077538d5da94d5d26966f6aa727a4c19323110e41aef14274f0d', bytes=2107)
            live_ledger_probe_readers_ref = dict(path='compatibility/rc/main-current-live-ledger-projection-probe-readers-v1.json',
                sha256='5ddfc268ed046622ce99b9b27fac7a21cd07017146c0077a4239c458e810af06', bytes=2624)
            packed_ledger_roster_readers_ref = dict(path='compatibility/rc/main-current-packed-ledger-roster-readers-v1.json',
                sha256='f2fc1a84b60f71bc10ca4458f01dd8b86a1927c951f1324a4ff85af09dfe02fc', bytes=2127)
            roster_planner_readers_ref = dict(path='compatibility/rc/main-current-authored-roster-planner-readers-v1.json',
                sha256='e2bc301bd9fb76055f3d0bdbe49e847568254b5fb07a88d5997b875e190064ee', bytes=1441)
            roster_comparison_readers_ref = dict(path='compatibility/rc/main-current-authored-roster-comparison-readers-v1.json',
                sha256='3346acb5d715fc3dc552a4c4850454b02058083be346ed1bc05887a8562cd38b', bytes=2805)
            retained_frame_comparison_readers_ref = dict(path='compatibility/rc/main-current-retained-historical-frames-readers-v1.json',
                sha256='fa22c4a96220d6c421d72217a46e471619d926fcdadc72cc091fc518a25eee0f', bytes=3179)
            cyph_api_artifact_readers_ref = dict(path='compatibility/rc/main-current-cyph-api-artifact-readers-v1.json',
                sha256='020021989cd54451baf3d05ffdf7defc78ae04a2c2a0110a35076257913f3d8c', bytes=4359)
            retained_selection_package_output_readers_ref = dict(path='compatibility/rc/main-current-retained-selection-package-output-readers-v1.json',
                sha256='2d832f61b2ebc5606bdfe6dd657328f76ae289db448814a7415b382338b54a8e', bytes=2830)
            browser_owner_reader_preflight_ref = dict(path='compatibility/rc/main-current-browser-owner-reader-preflight-v1.json',
                sha256='9f75c136fd38efb2522864b3090f22ee4a4538ed32a79773f5e40a4bdaf37251', bytes=1423)
            retained_validation_readers_ref = dict(path='compatibility/rc/main-current-retained-validation-readers-v1.json',
                sha256='1085ccef36018904aa36d158395ca02cafda33de852d5f89e4f5ea3cb3ac9b46', bytes=2456)
            retained_selection_judgment_readers_ref = dict(path='compatibility/rc/main-current-retained-selection-judgment-readers-v1.json',
                sha256='e8ff6b1cf1250bd787ed1c1aa00c739a02b27d4420f9d017c2793168b91019c5', bytes=2669)
            window_table_ssr_readers_ref = dict(path='compatibility/rc/main-current-window-table-ssr-readers-v1.json',
                sha256='889b5b6db8bddf47a93c15f1ae1c03f771d67ef067335c6069b452749b411cbb', bytes=3783)
            api_token_identity_readers_ref = dict(path='compatibility/rc/main-current-api-token-identity-readers-v1.json',
                sha256='c74be6e6e871be55f2323981bd5922f1c093ac27eccddfa1959370f784bf8ebf', bytes=2364)
            cross_spawn_lock_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v24.json',
                sha256='fd3ec688082d6b97133f6caff21032ef3cf4c57de4c412b10fb20a51cf8175d8', bytes=2501)
            cross_spawn_retained_context_ref = dict(path='compatibility/rc/main-current-maintained-evidence-source-v25.json',
                sha256='12085c91aadc3efd9249d5ab4383279d1d79b152266538696e692164620d18e3', bytes=3539)
            upstream_source_review_readers_ref = dict(path='compatibility/rc/main-current-upstream-source-review-readers-v1.json',
                sha256='c71e9ba3daab3369be67d498515edcd700f0b0e90bf738be465097701d0f90fb', bytes=1888)
            canonical_git_relay_readers_ref = dict(path='compatibility/rc/main-current-canonical-git-relay-readers-v1.json',
                sha256='b1b763da5c09aca66116c95313856cf0a4810db9da0e0a95638fc3441cb6f372', bytes=1446)
            release_audit_readers_ref = dict(path='compatibility/rc/main-current-release-audit-readers-v1.json',
                sha256='3147ca130ac68c430ff686d32e9e567c37c4c5ad0da12748501948b050f2b035', bytes=3306)
            product_verification_stability_ref = dict(path='compatibility/rc/main-current-product-verification-stability-readers-v1.json',
                sha256='e5a71980ca5d08c32e27790710cfb58306cb07dfb14745ccd6c9473a534efd1a', bytes=2611)
            browser_launcher_readers_ref = dict(path='compatibility/rc/main-current-browser-launcher-source-readers-v1.json',
                sha256='394147ba7fd83023d8c20c939789acc0a6c8fc84afbbfc7014921260965ea6b3', bytes=2522)
            browser_fault_memory_readers_ref = dict(path='compatibility/rc/main-current-browser-fault-memory-readers-v1.json',
                sha256='457401800a2d7780db25888ef3bd2a1cc0e5c937664f26f685d288c32aad8cad', bytes=1980)
            split_audit_evidence_readers_ref = dict(path='compatibility/rc/main-current-split-audit-evidence-readers-v1.json',
                sha256='f105cfb37b48d403067e7bb4aff4dfe8877c42ae89ae183435f34f5b00bfb80c', bytes=11937)
            karma_dependency_readers_ref = dict(path='compatibility/rc/main-current-karma-dependency-readers-v1.json',
                sha256='ba7a6d2c686f72bd051ed5af09ddab7277e3651ed629cfac2b276f178e027e47', bytes=1972)
            source_preflight_read_order_ref = dict(path='compatibility/rc/main-current-source-preflight-read-order-v1.json',
                sha256='d05faa55bf438d099bd48dc1351cbcadd7d82604233cbdddba7a25d1df479ce5', bytes=1397)
            karma_source_review_readers_ref = dict(path='compatibility/rc/main-current-karma-source-review-readers-v1.json',
                sha256='4d455d7c8493bb2d640adb6e710c5197867a5a8e824925caff5723bb22e16a94', bytes=1884)
            npm_pack_output_readers_ref = dict(path='compatibility/rc/main-current-npm-pack-output-readers-v1.json',
                sha256='53bda8f5555369e331a8054526fa556e9ce8dd63ffae974f0e224f88eaa9205b', bytes=3003)
            retained_karma_pack_readers_ref = dict(path='compatibility/rc/main-current-retained-karma-npm-pack-readers-v1.json',
                sha256='af7b1c754978571a68f80f65a4f3da606741350a6ca526c52c91c5b0696580f1', bytes=3518)
            datepicker_audit_startup_ref = dict(path='compatibility/rc/main-current-datepicker-audit-startup-readers-v1.json',
                sha256='ba92077a12088571404c166bbccdf7fcedab5808a34ceebdb8bd59c8e7a49d06', bytes=1475)
            rc_evidence_separation_ref = dict(path='compatibility/rc/main-current-rc-evidence-separation-readers-v1.json',
                sha256='7904199af3171289f6ba4b02a4fd6bb6493a443f338193fcdf731c5770c26997', bytes=3017)
            sass_assertion_readers_ref = dict(path='compatibility/rc/main-current-sass-assertion-parallel-readers-v1.json',
                sha256='305e0687ee245e2bfc9384977044fd2319d388d42d36590b5335d837d83472e4', bytes=8067)
            audit_source_contracts_ref = dict(path='compatibility/rc/main-current-audit-source-contract-readers-v1.json',
                sha256='a8b43bd9d19c7e6cfaf27f598ac98237bd6700f5e99b5f398b683397f7105baf', bytes=1884)
            audit_command_docs_ref = dict(path='compatibility/rc/main-current-audit-command-docs-readers-v1.json',
                sha256='fcccd872e92a33820b4c3056c98a6f432fecbff877449b97ad6ff3dc640aed8d', bytes=1439)
            runtime_coordinator_review_ref = dict(path='compatibility/rc/main-current-runtime-coordinator-readers-v1.json',
                sha256='927292280f7785ce45d78a24774f201bbfead11fd33e52a2c20eed2572c968b7', bytes=1891)
            table_lock_reader_ref = dict(path='compatibility/rc/main-current-table-lock-readers-v1.json',
                sha256='0815863e5987acd2e06db73733164f727e33da5d76252fd785b9a6ac353d1423', bytes=1444)
            hosted_chromium_reader_ref = dict(path='compatibility/rc/main-current-hosted-chromium-sandbox-readers-v1.json',
                sha256='6e356b5b5604de7c8673dcdf67dac52261908f9237d2a3d6bc0ae1f520f9b541', bytes=6121)
            hosted_browser_runtime_reader_ref = dict(path='compatibility/rc/main-current-hosted-browser-runtime-readers-v1.json',
                sha256='3a0eb81b2457639ae3d039696340076221959e6a8e994057ebad642301cbb93f', bytes=6734)
            hosted_browser_auxiliary_reader_ref = dict(path='compatibility/rc/main-current-hosted-browser-runtime-readers-v2.json',
                sha256='07e9080fc861d2dc41bf3b6a2a5cb42569fd0bb485efece53c1a6ed7877967de', bytes=1426)
            pnpm_bootstrap_reader_ref = dict(path='compatibility/rc/main-current-pnpm-bootstrap-readers-v1.json',
                sha256='0e3049c29a831f157e3841f40bdcf48862d349861b91c8032b73c95177551f18', bytes=4344)
            pnpm_bootstrap_table_reader_ref = dict(path='compatibility/rc/main-current-pnpm-bootstrap-table-readers-v1.json',
                sha256='678c3074f71a88493c981fe392b7bb1e6c6329bd4dec9cc404c474026863c5c4', bytes=2414)
            hosted_browser_upstream_review_ref = dict(path='compatibility/rc/main-current-hosted-browser-audit-readers-v1.json',
                sha256='8ebc50af166b2d63cee47700c4741e2483fbe0371d98a4e0d9d2ae0c7824dfc2', bytes=1881)
            audit_report_retention_ref = dict(path='compatibility/rc/main-current-audit-report-retention-readers-v1.json',
                sha256='02ceb49da6177769a677cd754a947f1ce4747897d12f3e256020b45e03346392', bytes=2581)
            pseudo_checkbox_motion_reader_ref = dict(path='compatibility/rc/main-current-pseudo-checkbox-motion-readers-v1.json',
                sha256='2bc3496a47ff3f5d60c37b245238e219fcf66f0768a30e206c206b1bf1c1f2bf', bytes=19394)
            audit_routing_test_ref = dict(path='compatibility/rc/main-current-audit-routing-test-source-v1.json',
                sha256='001f4da49bf809a04e544ef5367b674d0a6bc7f8cd0975b167506736b6d832d4', bytes=1083)
            release_fixture_ref = dict(path='compatibility/rc/main-current-release-fixture-source-v1.json',
                sha256='d5f0b26b12bb930458b6abc334110a628f6c4617a61c8da7e0a07fa986e2d77e', bytes=19812)
            release_ci_ref = dict(path='compatibility/rc/main-current-release-ci-source-v1.json',
                sha256='9d4868182386edcd5557b5e3ebfd4161112edd4bdccd21d0c082163defcd1f1b', bytes=3500)
            release_checks_ref = dict(path='compatibility/rc/main-current-release-checks-source-v1.json',
                sha256='02f1aa535f21db634c68a535cd3f94d2a2483acc305859950f8a95284eb6c0fc', bytes=32358)
            current_runtime_reviews = [
                'compatibility/f10/disposition-ledger/evidence/main-current-' + name + '-v1.json'
                for name in ('owned-style-behavior-v2-collections-checker',
                             'registered-runtime-bindings-v1-collections-checker',
                             'registered-runtime-bindings-v2-collections-checker',
                             'registered-runtime-bindings-v2-collections-progress-csp',
                             'tab-completion-behavior-v2-collections-checker')
            ]
            peer_collections_additions = [
                'scripts/peer-collections-native-run.mjs', 'testing/peer-collections/consumer.ts',
                'testing/peer-collections/contracts.mjs',
                'compatibility/f10/disposition-ledger/evidence/main-peer-collections-current-v1.json',
                'scripts/upstream-peer-collections-evidence.mjs',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v12.json',
            ]
            runtime_tool_reviews = [
                'compatibility/f10/disposition-ledger/evidence/main-current-' + name + '-tool-source-v1.json'
                for name in ('owned-style-behavior-v2', 'registered-runtime-bindings-v1',
                             'registered-runtime-bindings-v2', 'tab-completion-behavior-v2')
            ]
            reader_paths = ['scripts/browser-reference-source.mjs','scripts/browser-zone-source-successor.mjs',
                'tests/browser_reference_independent_support.py','tests/test_browser_reference_independent_metadata.py']
            metadata_audit_paths = [
             'compatibility/f10/disposition-ledger/evidence/95f2de4adae1811836c461e8bf4ffdcec2e81677-source-review.json',
             'compatibility/f10/disposition-ledger/evidence/main-bootstrap-current-fixture-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/29a9ee69fbbaf16bf359b646055cbd60e538d177.json',
             'compatibility/f10/disposition-ledger/evidence/main-companion-documentation-and-package-boundaries-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-autocomplete-and-select-fixture-boundaries-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-companion-widget-boundaries-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-component-examples-and-stepper-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-content-observer-sort-checker-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-datepicker-and-motion-boundaries-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-dialog-select-overlay-source-boundaries-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-example-boundaries-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-historical-fixture-decisions-v2.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-historical-fixture-semantics-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-input-chip-tooltip-and-accordion-boundaries-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-material-spec-scope-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-owned-package-boundaries-v2.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-package-individual-review-proofs-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-panel-offset-and-input-search-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-peer-factory-boundaries-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-peer-implementation-boundaries-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1-collections-checker-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-retained-historical-roster-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-ripple-replay-audit-reader-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-runtime-audit-reader-references-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-standalone-and-outline-boundaries-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-table-scheduler-and-icon-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-current-unowned-peer-scheduler-source-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-obsolete-platform-and-docs-scope-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-retained-radio-table-stepper-review-v1.json',
             'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/2259c7b4c7810eacbaaeafff116faa6f0fa47ea3.json',
             'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/232b9fc59535c5f04aaf16e07589e593395df4c1.json',
             'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/3d89dfc3e9db1bc3acf168e517611ec2ac4ef121.json',
             'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/65c9b5ec76982cdb16cd92c17a9d7c747549760c.json',
             'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/6bdd8ae09748821e2050daeab1318b08d7f3c92a.json',
             'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/814ff1a25a5cb0bfeead32903ea8a23c70bf50da.json',
             'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/a7fce5e2c39110dca64ed5f9d68f145308d4d990.json',
             'compatibility/f10/disposition-ledger/ledger.json',
             'compatibility/rc/c04-type-only-four/126faaa38be980ec5e8bc8a4af99f1ffa650938e.json',
             'compatibility/rc/c04-type-only-four/93b30773774a739783794d6ec0bd3991261b4908.json',
             'compatibility/rc/c04-type-only-four/aa7280c02026537e47bc627f59dce3150a98169c.json',
            ]
            verifier_packets = (
                (transport_ref,'main-chromium-verifier-tool-source-transitions',[
                    ['scripts/browser-required-cells.mjs','tests/browser-required-chromium-transport.mjs'],
                    ['scripts/checkbox-timer-lifetime-fixture.mjs'],
                    ['compatibility/rc/main-browser-chromium-transport-source-v1.json',*reader_paths],
                ]),
                (session_ref,'main-browser-release-session-verifier-tool-source-transitions',[
                    ['scripts/browser-required-cells.mjs'],
                    ['compatibility/rc/main-browser-release-session-source-v1.json',*reader_paths],
                ]),
                (api_documentation_ref,'main-api-package-documentation-verifier-tool-source-transition',[
                    [
                     'compatibility/rc/qualification/api-package-documentation-v1.json',
                     'scripts/api-autocomplete-control-image.mjs',
                     'scripts/api-combined-d70-image.mjs',
                     'scripts/api-form-field-peer-state-image.mjs',
                     'scripts/api-full-combined-viewport-successor.mjs',
                     'scripts/api-package-documentation-image.mjs',
                    ],
                    [
                     'scripts/api-combined-d70-image.mjs',
                     'scripts/api-full-combined-viewport-successor.mjs',
                     'scripts/api-input-disabled-contract.mjs',
                     'scripts/api-menu-artifact.mjs',
                     'scripts/api-paginator-tabbody-contract.mjs',
                    ],
                ]),
                (fault_budget_ref,'main-current-source-fault-inspection-budget-transition',[['scripts/check-source-contract-regressions.py']]),
                (form_label_ref,'main-form-field-label-lifetime-verifier-tool-source-transition',[
                    ['projects/ngx-material-legacy/legacy-form-field/form-field.ts'],
                    ['projects/ngx-material-legacy/legacy-input/input.spec.ts'],
                    [
                     'compatibility/rc/current-main-form-field-label-lifetime-source-v1.json',
                     'scripts/current-main-form-field-peer-state-source.mjs',
                     'scripts/current_main_form_field_peer_state_source.py',
                    ],
                    [
                     'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-1.gz',
                     'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-2.gz',
                     'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-3.gz',
                     'compatibility/rc/qualification/api-form-field-label-lifetime-v1/transition.json',
                     'scripts/api-attribute-owned-mode-successor.mjs',
                     'scripts/api-combined-d70-image.mjs',
                     'scripts/api-form-constructor-contract.mjs',
                     'scripts/api-form-field-label-lifetime-image.mjs',
                     'scripts/api-form-field-peer-state-image.mjs',
                     'scripts/api-owned-node-injector-context.mjs',
                     'scripts/api-package-documentation-image.mjs',
                    ],
                    ['projects/ngx-material-legacy/legacy-input/input.spec.ts'],
                ]),
                (form_owner_ref,'main-form-field-label-current-source-owners-transition',[
                    [
                     'compatibility/rc/current-main-form-field-label-lifetime-input-spec-v1.json',
                     'scripts/current-tool-matrix-source.mjs',
                     'scripts/current_tool_matrix_source.py',
                    ],
                    [
                     'scripts/main-sass-graph-successor-v2.mjs',
                     'scripts/main_sass_graph_successor_v2.py',
                    ],
                ]),
                (form_historical_ref,'main-form-field-label-current-historical-source-transitions',[
                    ['testing/legacy-runner/historical-inventory.json'],
                    ['compatibility/rc/matrices/full-verify.json'],
                    [
                     'scripts/current-authored-tab-source-successor.mjs',
                     'scripts/form-field-retired-use.mjs',
                    ],
                    [
                     'compatibility/rc/historical-repair-form-field-label-lifetime-retirement-source-v1.json',
                     'scripts/current-historical-spec-inventory.mjs',
                     'scripts/current-inventory-source-subject.mjs',
                     'scripts/current-tool-matrix-source.mjs',
                     'scripts/current_tool_matrix_source.py',
                     'scripts/historical-repair-live-source-successor.mjs',
                     'scripts/tooltip-material16-routing-epoch.mjs',
                     'scripts/upstream-chip-lifecycle-admission.mjs',
                    ],
                    [
                     'compatibility/rc/current-inventory-historical-repair-source-v8.json',
                     'scripts/current-inventory-source-subject.mjs',
                    ],
                ]),
                (retained_current_tools_ref,'main retained review and Sass tool source transitions',[
                    [
                     'scripts/retained-current-context-identity.mjs',
                     'scripts/upstream-test-import-cleanup-evidence.mjs',
                    ],
                    ['scripts/retained-current-consolidation-context.mjs'],
                    ['scripts/retained-current-context-identity.mjs'],
                    ['scripts/retained-current-consolidation-context.mjs'],
                    [
                     'scripts/current-sass-source.mjs',
                     'scripts/current_sass_source.py',
                    ],
                    [
                     'compatibility/rc/main-sass-form-field-label-current-runtime-source-v1.json',
                     'scripts/current-sass-spinner-snack-contract.mjs',
                     'scripts/current_sass_spinner_snack_admission.py',
                    ],
                    [
                     'scripts/main-density-native-owner-v2.mjs',
                     'scripts/main-density-resource-owner-v2.mjs',
                     'scripts/sass-ordinary-density-gate.mjs',
                     'scripts/sass_ordinary_density_gate.py',
                     'scripts/sass_spinner_snack_gate_integration.py',
                     'scripts/select_program_transition_source_v2.py',
                    ],
                    [
                     'compatibility/rc/main-current-retained-and-sass-programs-v1.json',
                     'scripts/current-inventory-source-subject.mjs',
                    ],
                ]),
                (packed_sass_launchers_ref,'main packed Sass launcher source transitions',[
                    [
                     'scripts/sass-spinner-snack-gate-integration.mjs',
                     'scripts/select-program-transition-source-v2.mjs',
                     'scripts/select_program_transition_source_v2.py',
                    ],
                    [
                     'scripts/sass-ordinary-control-gate.mjs',
                     'scripts/sass-private-card-gate.mjs',
                     'scripts/sass_ordinary_control_gate.py',
                    ],
                    [
                     'scripts/sass_private_card_gate.py',
                    ],
                ]),
                (packed_sass_inventory_ref,'main packed Sass inventory source transition',[['scripts/current-inventory-source-subject.mjs']]),
                (rules_and_chip_programs_ref,'main current rules_js and Chip source transitions',[
                    ['scripts/retained-rules-js-current-source.mjs','tests/retained_rules_js_current_source_probe.mjs',
                     'tests/test_retained_rules_js_current_source.py'],
                    ['scripts/upstream-chip-lifecycle-admission.mjs'],
                ]),
                (rules_inventory_ref,'main current rules_js inventory source transition',[['scripts/current-inventory-source-subject.mjs']]),
                (chip_execution_ref,'main current Chip historical execution transition',[['scripts/upstream-historical-behavior-evidence.mjs']]),
                (chip_matrix_readers_ref,'main current Chip matrix and inventory reader transitions',[
                    ['scripts/current-tool-matrix-source.mjs', 'scripts/current_tool_matrix_source.py'],
                    ['scripts/current-inventory-source-subject.mjs', 'scripts/current-tool-matrix-source.mjs', 'scripts/current_tool_matrix_source.py'],
                ]),
                (registered_evidence_ref,'main registered native evidence and Datepicker release exception transitions',[
                    [
                     'compatibility/f10/disposition-ledger/evidence/main-current-peer-fixture-contexts-v1.json',
                     'compatibility/f10/disposition-ledger/ledger.json',
                    ],
                    [
                     'compatibility/f10/disposition-ledger/evidence/main-current-peer-fixture-contexts-v1.json',
                     'compatibility/f10/disposition-ledger/ledger.json',
                    ],
                    [
                     'scripts/upstream-progress-csp-evidence.mjs',
                     'tests/test_upstream_progress_csp.py',
                     'tests/upstream/progress-csp-admission.mjs',
                    ],
                    ['scripts/browser-surface-families.mjs'],
                    [
                     'README.md',
                     'compatibility/rc/datepicker-range-end-main-rc0-exception.json',
                     'scripts/datepicker-inherited-peers.mjs',
                     'scripts/datepicker-range-end-release-exception.mjs',
                     'scripts/rc_acceptance.py',
                     'scripts/revalidate-datepicker-inherited.mjs',
                     'scripts/upstream-datepicker-inherited-evidence.mjs',
                     'tests/datepicker-inherited/README.md',
                     'tests/datepicker-range-end-release-exception.test.mjs',
                     'tests/test_datepicker_inherited_seal.py',
                    ],
                    ['scripts/upstream-bidi-evidence.mjs'],
                    [
                     'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1.json',
                     'compatibility/f10/disposition-ledger/ledger.json',
                    ],
                    ['README.md'],
                ]),
                (dialog_close_ref,'main current Dialog close accessibility transitions',[
                    ['projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts'],
                    ['projects/ngx-material-legacy/legacy-dialog/dialog-content-directives.ts'],
                    ['compatibility/f10/disposition-ledger/evidence/main-legacy-dialog-aria-disabled-v1.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                    ['scripts/dialog-title-source-context.mjs','scripts/prepare-bidi-physical-epoch.mjs'],
                    [
                     'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-1.gz',
                     'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-2.gz',
                     'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-3.gz',
                     'compatibility/rc/qualification/api-dialog-close-aria-v1/transition.json',
                     'scripts/api-combined-d70-image.mjs',
                     'scripts/api-dialog-close-aria-image.mjs',
                     'scripts/api-form-field-label-lifetime-image.mjs',
                     'scripts/api-form-field-peer-state-image.mjs',
                    ],
                ]),
                (dialog_bidi_inventory_ref,'main current Dialog Bidi inventory source transition',[
                    ['scripts/current-inventory-source-subject.mjs']]),
                (dialog_injection_ref,'main current Dialog injection verification transition',[[
                    'scripts/api-dialog-close-aria-image.mjs','scripts/api-dialog-service-mode-context.mjs',
                    'scripts/api-focus-portal-combined-image.mjs','scripts/api-owned-dialog-focus-context.mjs',
                ]]),
                (authored_inventory_ref,'main current authored-use inventory source transitions',[
                    ['compatibility/f10/authored-dependency-dispositions.json',
                     'compatibility/f10/authored-use-reviews/main-current-dialog-form-field-radio-v1.json'],
                    ['compatibility/rc/main-current-authored-use-roster-source-v1.json',
                     'scripts/current-inventory-source-subject.mjs'],
                ]),
                (dialog_historical_ref,'main current Dialog historical inventory source transitions',[
                    ['testing/legacy-runner/historical-inventory.json'],
                    [
                     'scripts/current-historical-spec-inventory.mjs',
                     'scripts/current-tool-matrix-source.mjs',
                     'scripts/current_tool_matrix_source.py',
                     'scripts/retained-current-context-identity.mjs',
                     'scripts/tooltip-material16-routing-epoch.mjs',
                     'scripts/upstream-test-import-cleanup-evidence.mjs',
                    ],
                    ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (dialog_sass_ref,'main current Dialog historical Sass tool transitions',[
                    [
                     'scripts/current-sass-source.mjs',
                     'scripts/current_sass_source.py',
                     'scripts/historical-contract-repair-source.mjs',
                     'scripts/inventory-reference-live-source-epoch.mjs',
                     'scripts/inventory-reference-proposal.mjs',
                     'scripts/select-dialog-finite-source-v8.mjs',
                     'scripts/select_dialog_finite_source_successor_v8.py',
                    ],
                    [
                     'compatibility/rc/main-current-dialog-historical-sass-source-v1.json',
                     'scripts/current-sass-spinner-snack-contract.mjs',
                     'scripts/current_sass_spinner_snack_admission.py',
                    ],
                ]),
                (dialog_density_ref,'main current Dialog density tool transitions',[
                    [
                     'scripts/main-density-native-owner-v2.mjs',
                     'scripts/main-density-resource-owner-v2.mjs',
                     'scripts/sass-ordinary-density-gate.mjs',
                     'scripts/sass_ordinary_density_gate.py',
                    ],
                    [
                     'scripts/sass-spinner-snack-gate-integration.mjs',
                     'scripts/sass_spinner_snack_gate_integration.py',
                     'scripts/select-program-transition-source-v2.mjs',
                     'scripts/select_program_transition_source_v2.py',
                    ],
                    ['compatibility/rc/main-current-dialog-density-source-v1.json','scripts/current-inventory-source-subject.mjs'],
                ]),
                (dialog_controls_ref,'main current Dialog Sass control reader transitions',[
                    [
                     'scripts/sass-ordinary-control-gate.mjs',
                     'scripts/sass-private-card-gate.mjs',
                     'scripts/sass_ordinary_control_gate.py',
                     'scripts/sass_private_card_gate.py',
                    ],
                    ['scripts/sass_private_card_gate.py'],
                ]),
                (inventory_retained_ref,'main current inventory and retained Sass reader transitions',[
                    ['compatibility/rc/historical-repair-a11y-caller-current-source-v3.json','scripts/historical-repair-live-source-successor.mjs','tests/a11y_caller_probe.mjs'],
                    ['compatibility/rc/current-inventory-historical-repair-source-v9.json','scripts/current-inventory-source-subject.mjs'],
                ]),
                (retained_product_ref,'main current retained Dialog product Sass reader transitions',[
                    ['scripts/retained-current-context-identity.mjs'],
                    ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (authored_role_reader_ref,'main current authored role review verifier source transition',[
                    ['compatibility/rc/main-current-authored-role-review-source-v1.json','scripts/current-authored-tab-source-successor.mjs'],
                ]),
                (slider_scope_reader_ref,'main current Slider source scope verifier transition',[
                    ['compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/main-current-slider-source-continuation-v2.json','compatibility/rc/packed-upstream-source-slider-destroy-main-current-v3.json','compatibility/rc/packed-upstream-source-slider-input-main-current-v3.json','scripts/upstream-slider-range-followups.mjs'],
                ]),
                (dialog_consolidation_ref,'main current Dialog consolidation verifier transitions',[
                    ['scripts/retained-current-consolidation-context.mjs'],
                    ['scripts/retained-validator-program-source.mjs','tests/retained_validator_program_source_probe.mjs',
                     'tests/test_retained_validator_program_source.py'],
                    ['scripts/current-inventory-source-subject.mjs'],
                    ['tests/test_retained_validator_program_source.py'],
                    ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (chip_scope_ref,'main current Chip source verifier transitions',[
                    ['compatibility/rc/main-retained-chip-exclusion-reports-v3.json','compatibility/rc/main-retained-modern-chip-source-v3.json',
                     'scripts/chip-focus-source-epoch.mjs','scripts/upstream-modern-chip-scope.mjs'],
                    ['compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/packed-upstream-source-chip-lifecycle-main-current-v3.json'],
                ]),
                (browser_hover_ref,'main current browser hover source verifier transition',[
                    ['scripts/browser-zone-source-successor.mjs','tests/browser_reference_independent_support.py','tests/test_browser_reference_independent_metadata.py'],
                ]),
                (native_source_ref,'main current mandatory native source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2.json','compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (packed_behavior_ref,'main current packed behavior source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-current-packed-behavior-source-v2.json','compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (owned_style_ref,'main current owned style source inventory transition',[
                    ['tests/test_owned_rendered_styles.py'],
                    ['compatibility/f10/disposition-ledger/evidence/main-current-owned-style-behavior-v2.json','compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (historical_runtime_ref,'main current named historical review source inventory transition',[
                    ['scripts/upstream-historical-behavior-evidence.mjs'],
                    ['tests/test_historical_main_epoch.py','tests/upstream/historical-main-epoch-admission.mjs'],
                    ['compatibility/f10/disposition-ledger/evidence/main-current-historical-runtime-roster-v3.json','compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (historical_matrix_ref,'main current historical matrix source transition',[
                    ['scripts/current-tool-matrix-source.mjs','scripts/current_tool_matrix_source.py'],
                ]),
                (tab_motion_ref,'main current Tabs motion source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-current-tab-completion-behavior-v2.json','compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (historical_inventory_ref,'main current historical inventory reader transition',[
                    ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (portal_alias_ref,'main current retired Portal alias source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-portal-retired-aliases-v1/03c5d34dbd684a37a608cf9d33e20c293163919c.json',
                     'compatibility/f10/disposition-ledger/evidence/main-portal-retired-aliases-v1/11599f808f823b38e7c3eca99fb5bbf1b48ad922.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (retired_animations_ref,'main current retired animations and Overlay documentation source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/2259c7b4c7810eacbaaeafff116faa6f0fa47ea3.json',
                     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/232b9fc59535c5f04aaf16e07589e593395df4c1.json',
                     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/3d89dfc3e9db1bc3acf168e517611ec2ac4ef121.json',
                     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/65c9b5ec76982cdb16cd92c17a9d7c747549760c.json',
                     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/6bdd8ae09748821e2050daeab1318b08d7f3c92a.json',
                     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/7d25138f580193f3cf0e09ef2d35659466750a75.json',
                     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/814ff1a25a5cb0bfeead32903ea8a23c70bf50da.json',
                     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/a7fce5e2c39110dca64ed5f9d68f145308d4d990.json',
                     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/f7da3f2eb42705a3ff4297bea95d0cda3c78e6f8.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (build_initializer_ref,'main current build and initializer source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/29a9ee69fbbaf16bf359b646055cbd60e538d177.json',
                     'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/7555b772fe5b954e652c163347a1bdfe9df2ee54.json',
                     'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/af065e8fe892e55a9ac0f9f747df003351f7ebf4.json',
                     'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/d06d969c8c8abbb23f4dfda77cb329730583686a.json',
                     'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/eb4e07d8a84fd16e26fdb81a63154ae0e29a01ea.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (legacy_widget_ref,'main current legacy widget source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/867cee73273760c10945af16257e457945068668.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/8eae1621b8eb389bac4d702c85a8620d4e3d12ff.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/9d48ab30d8f3a8a39aedce56cac100724258089b.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/a2906ddf36de4897b839df46941e59f3c0e0d727.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (legacy_button_style_ref,'main current legacy button style source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/59c8bb9a14c61c3932d6701994366f05ef719a91.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/6b2f03be33ed0b2fc3329a14217f18e7a8590b31.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/8fb5b6b413f7a80d41d3052b7c4703451767d1f1.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/a6582b51082955cec4c61f04d1407ff02c749c88.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/d27f79357786e6d0b67d3895cb6e79135954ac11.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/f67ffa5c0f3c45ca4ce1661b8be6356dd615feed.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (legacy_chip_style_ref,'main current legacy chip style source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/777d1d295aaa8bc6e47a7c76e8fe9246ed30db2e.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/b9d4048c5ff14bbad260fff5e635785233d9c294.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/c5213fd3ef4202e9a6896be0f9202bbba78bde6b.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/d2836227bac16debda752c60e770478b20741eb0.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/d6aed804460d4b75082d7d04e051f2cae9b4f8f6.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (legacy_motion_scope_ref,'main current legacy motion source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/0eb901277742e23a0528342252051b8e007a7615.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/4620df14f77d807fe444a11045e61e8de28b4c9b.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/4fa46bccc99e33096d245334b26818edbd6423c3.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/a44b34794b129ba127206f7cf74c7c0a8a54be88.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/eb8e998c6967a29a09531771f908c7fc3fcffaae.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (legacy_sass_token_ref,'main current legacy Sass token source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/203c1737eb6853c2e1b92afc8ed5f2756d5484de.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/2fabce590f1d6ab2e8773207c906e13d8fa806f1.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/3dfe50aefeb3561b1992d186302db9af380aab07.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/458a17ba4680cc4ed90965f2a71f655699f2bc11.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/4d67427cef1442f2c66feb821a2f2cf20a01001b.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/55b7ba0814863765f42e079dd72ba0313087fc3e.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/623030b50df52162e4a5c931b6d12226c44a4897.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/6d27e0405150855dc5027ebccf356951af2f7c6f.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/8b821cbe346885ab128293aa93811e12884e8605.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/918b6254385ef35c6d95621f6c0c04f294974710.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/951f37e6564c5d0701acdad992b0e0ca23b99882.json',
                     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/ea76df6040bf648679d2e2d91608b29ad10deb55.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (tab_list_contracts_ref,'main current Tabs and List contract inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/4697d8e18046540ed7b632bc8c94c74d980d7e02.json',
                     'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/4f518f9fffd1c85cddef9d573ae7bbda4981f7cb.json',
                     'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/556bcc3b0ff85bc47fe3727ae90a66b8c6f25348.json',
                     'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/8b2b944c88c59e58618c30d4722f154972debac4.json',
                     'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/a028b5d8421f1e0094381f30c37f8ec3c02e2c46.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (paginator_contracts_ref,'main current Paginator contract inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/4d0719a6a0d0472ee1729750100167d9941b1641.json',
                     'compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/99b33120e774768467120b77703ee4fb9d98d411.json',
                     'compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/f2cf22987220ac087c665524708fd95f5da15119.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (native_theme_scope_ref,'main current native theme source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/20ac2b2bd8bf551c6efccd149c21280df18cc31b.json',
                     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/28f2763f96427239514b03a87ad6543c7bf1ce98.json',
                     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/3f7d2778fb0cae09a49802102ad6c994984ddb93.json',
                     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/7bb0a82a434c40d01a0d1aa35bcddaa3f725eccb.json',
                     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/9a96db32338dc13407b58ebb29de0a67db34cc52.json',
                     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/b77d37aa7034e335bae2a6329c86b07dc2576261.json',
                     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/f6e85844a0f5c033763b30276bf5525e8330417a.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (overlay_structure_ref,'main current Overlay structure source inventory transition',[
                    ['scripts/overlay-structure-native-run.mjs',
                     'testing/overlay-inherited/structure-assertions.mjs',
                     'testing/overlay-inherited/structure-consumer.mjs'],
                    ['scripts/check-upstream-audit-disposition.mjs',
                     'scripts/overlay-structure-native-run.mjs',
                     'scripts/rc_acceptance.py',
                     'scripts/upstream-individual-evidence-scope.mjs',
                     'scripts/upstream-inherited-execution-evidence.mjs',
                     'scripts/upstream-overlay-structure-evidence.mjs'],
                    ['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v1.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                    ['scripts/rc_acceptance.py'],
                ]),
                (current_verifier_scope_ref,'main current Overlay fixture and Sass inspection source inventory transition',[
                    ['scripts/upstream-overlay-structure-evidence.mjs'],
                    ['scripts/check-upstream-audit-disposition.mjs',
                     'scripts/upstream-sass-inspection-admission.mjs'],
                ]),
                (overlay_inventory_owner_ref,'main current Overlay and Sass inventory owner transition',[
                 ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (portal_lifecycle_reader_ref,'main current Portal lifecycle source inventory transition',[
                 ['scripts/portal-lifecycle-native-run.mjs',
                  'testing/portal-inherited/lifecycle-assertions.mjs',
                  'testing/portal-inherited/lifecycle-consumer.mjs'],
                 ['testing/portal-inherited/lifecycle-assertions.mjs',
                  'testing/portal-inherited/lifecycle-consumer.mjs'],
                 ['scripts/portal-lifecycle-native-run.mjs',
                  'testing/portal-inherited/lifecycle-assertions.mjs'],
                 ['compatibility/f10/disposition-ledger/evidence/main-portal-lifecycle-current-v1.json',
                  'compatibility/f10/disposition-ledger/ledger.json',
                  'scripts/check-upstream-audit-disposition.mjs',
                  'scripts/rc_acceptance.py',
                  'scripts/upstream-individual-evidence-scope.mjs',
                  'scripts/upstream-inherited-execution-evidence.mjs',
                  'scripts/upstream-portal-lifecycle-evidence.mjs'],
                ]),
                (portal_inventory_owner_ref,'main current Portal inventory owner and module import transition',[
                 ['scripts/current-inventory-source-subject.mjs'],
                 ['scripts/upstream-portal-lifecycle-evidence.mjs'],
                ]),
                (table_cell_role_supersession_ref,'main current superseded Table role source inventory transition',[
                    ['compatibility/f10/disposition-ledger/evidence/main-table-cell-role-v1/1fe1f69303780c11c07ff84313f5fdc10440d55b.json',
                     'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (table_cell_roles_native_ref,'main current Table cell roles source inventory transition',[
                 ['testing/table-cell-roles/assertions.mjs',
                  'testing/table-cell-roles/consumer.mjs'],
                 ['scripts/table-cell-roles-native-run.mjs'],
                 ['compatibility/f10/disposition-ledger/evidence/main-table-cell-roles-current-v1.json',
                  'compatibility/f10/disposition-ledger/ledger.json',
                  'scripts/check-upstream-audit-disposition.mjs',
                  'scripts/rc_acceptance.py',
                  'scripts/upstream-individual-evidence-scope.mjs',
                  'scripts/upstream-inherited-execution-evidence.mjs',
                  'scripts/upstream-table-cell-roles-evidence.mjs'],
                ]),
                (table_cell_role_inventory_owner_ref,'main current Table cell role inventory owner transition',[
                 ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (key_manager_signals_ref,'main current key manager signal source inventory transition',[
                 ['testing/key-manager-inherited/assertions.mjs',
                  'testing/key-manager-inherited/consumer.mjs',
                  'testing/key-manager-inherited/public-types.mts'],
                 ['scripts/key-manager-native-run.mjs'],
                 ['scripts/key-manager-native-run.mjs'],
                 ['compatibility/f10/disposition-ledger/evidence/main-key-manager-signals-current-v1.json',
                  'compatibility/f10/disposition-ledger/ledger.json',
                  'scripts/check-upstream-audit-disposition.mjs',
                  'scripts/rc_acceptance.py',
                  'scripts/upstream-individual-evidence-scope.mjs',
                  'scripts/upstream-inherited-execution-evidence.mjs',
                  'scripts/upstream-key-manager-signals-evidence.mjs'],
                ]),
                (key_manager_signals_owner_ref,'main current key manager signal inventory owner transition',[
                 ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (archive_reader_ref,'main current retained archive reader source transition',[
                 ['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v3.json',
                  'scripts/inventory-rc-acceptance-source-successor.mjs'],
                 ['tests/inventory_rc_acceptance_successor_probe.mjs'],
                ]),
                (focus_traps_ref,'main current focus-trap source inventory transition',[
                 ['testing/focus-traps/assertions.mjs','testing/focus-traps/consumer.mjs'],
                 ['scripts/focus-traps-native-run.mjs'],
                 ['compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v1.json',
                  'compatibility/f10/disposition-ledger/ledger.json',
                  'scripts/check-upstream-audit-disposition.mjs','scripts/rc_acceptance.py',
                  'scripts/upstream-focus-traps-evidence.mjs','scripts/upstream-individual-evidence-scope.mjs',
                  'scripts/upstream-inherited-execution-evidence.mjs'],
                ]),
                (focus_traps_archive_ref,'main current focus-trap archive reader source transition',[
                 ['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v4.json',
                  'scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs'],
                ]),
                (focus_traps_owner_ref,'main current focus-trap inventory owner transition',[
                 ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (source_metadata_budget_ref,'main current source metadata timeout transition',[
                 ['scripts/check-source-contract-regressions.py','scripts/checker-reference-proposal.mjs'],
                ]),
                (datepicker_tree_ref,'main current Datepicker and Tree verifier transition',[
                 [
                    'scripts/datepicker-inherited-fixture-pins.mjs', 'tests/datepicker-inherited/run.mjs'
                 ],
                 [
                    'scripts/tree-roving-focus-native-run.mjs',
                    'testing/tree-roving-focus/assertions.mjs', 'testing/tree-roving-focus/consumer.mjs'
                 ],
                 [
                    'testing/tree-roving-focus/consumer.mjs'
                 ],
                 [
                    'compatibility/f10/disposition-ledger/evidence/main-tree-roving-focus-current-v1.json',
                    'compatibility/f10/disposition-ledger/ledger.json',
                    'scripts/check-upstream-audit-disposition.mjs', 'scripts/rc_acceptance.py',
                    'scripts/upstream-individual-evidence-scope.mjs',
                    'scripts/upstream-inherited-execution-evidence.mjs',
                    'scripts/upstream-tree-roving-focus-evidence.mjs'
                 ],
                 [
                    'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v5.json',
                    'scripts/inventory-rc-acceptance-source-successor.mjs',
                    'tests/inventory_rc_acceptance_successor_probe.mjs'
                 ],
                ]),
                (datepicker_tree_owner_ref,'main current Datepicker and Tree inventory owner transition',[
                 [
                    'compatibility/rc/main-current-datepicker-tree-readers-v1.json',
                    'scripts/current-inventory-source-subject.mjs'
                 ],
                ]),
                (table_sticky_layout_ref,'main current sticky Table verifier transition',[
                 [
                    'scripts/table-sticky-layout-native-run.mjs',
                    'testing/table-sticky-layout/assertions.mjs',
                    'testing/table-sticky-layout/consumer.mjs'
                 ],
                 [
                    'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v1.json',
                    'compatibility/f10/disposition-ledger/ledger.json',
                    'scripts/check-upstream-audit-disposition.mjs', 'scripts/rc_acceptance.py',
                    'scripts/upstream-individual-evidence-scope.mjs',
                    'scripts/upstream-inherited-execution-evidence.mjs',
                    'scripts/upstream-table-sticky-layout-evidence.mjs'
                 ],
                 [
                    'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v6.json',
                    'scripts/inventory-rc-acceptance-source-successor.mjs',
                    'tests/inventory_rc_acceptance_successor_probe.mjs'
                 ],
                ]),
                (table_sticky_layout_owner_ref,'main current sticky Table inventory owner transition',[
                 [
                    'scripts/current-inventory-source-subject.mjs'
                 ],
                ]),
                (datepicker_touch_styles_ref,'main current Datepicker touch style verifier transition',[
                 [
                    'scripts/datepicker-inherited-fixture-pins.mjs',
                    'tests/datepicker-inherited/run.mjs', 'tests/datepicker-inherited/theme.scss'
                 ],
                 [
                    'scripts/datepicker-inherited-fixture-pins.mjs',
                    'scripts/revalidate-datepicker-inherited.mjs', 'tests/datepicker-inherited/run.mjs'
                 ],
                 [
                    'compatibility/f10/disposition-ledger/evidence/main-datepicker-touch-styles-current-v1.json',
                    'compatibility/f10/disposition-ledger/ledger.json',
                    'compatibility/rc/datepicker-inherited-original-patches/9a247a8da23f2c9d5ed03c68d21659f814ae29c6.diff',
                    'compatibility/rc/datepicker-inherited-original-patches/bc7b351a4fd9354553411f5ca1f95acb7d93ec0b.diff',
                    'scripts/datepicker-inherited-identities.mjs',
                    'scripts/datepicker-inherited-live-evidence.mjs', 'scripts/rc_acceptance.py',
                    'scripts/upstream-datepicker-inherited-evidence.mjs',
                    'testing/datepicker-inherited/contracts-fixture.mjs',
                    'tests/datepicker-inherited-identities.test.mjs'
                 ],
                 [
                    'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v7.json',
                    'scripts/inventory-rc-acceptance-source-successor.mjs',
                    'tests/inventory_rc_acceptance_successor_probe.mjs'
                 ],
                ]),
                (datepicker_touch_styles_owner_ref,'main current Datepicker touch style inventory owner transition',[
                 [
                    'scripts/current-inventory-source-subject.mjs'
                 ],
                ]),
                (peer_interactive_style_ref,'main current interactive Material style verifier transition',[
                 [
                    'scripts/peer-interactive-style-native-run.mjs',
                    'testing/peer-interactive-styles/consumer.ts',
                    'testing/peer-interactive-styles/contracts.mjs',
                    'testing/peer-interactive-styles/observe.mjs',
                    'testing/peer-interactive-styles/theme.scss'
                 ],
                 [
                    'scripts/peer-interactive-style-native-run.mjs',
                    'testing/peer-interactive-styles/observe.mjs'
                 ],
                 [
                    'compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v1.json',
                    'compatibility/f10/disposition-ledger/ledger.json',
                    'scripts/check-upstream-audit-disposition.mjs', 'scripts/rc_acceptance.py',
                    'scripts/upstream-individual-evidence-scope.mjs',
                    'scripts/upstream-inherited-execution-evidence.mjs',
                    'scripts/upstream-peer-interactive-style-evidence.mjs'
                 ],
                 [
                    'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v8.json',
                    'scripts/inventory-rc-acceptance-source-successor.mjs',
                    'tests/inventory_rc_acceptance_successor_probe.mjs'
                 ],
                ]),
                (peer_interactive_style_owner_ref,'main current interactive Material style inventory owner transition',[
                 [
                    'scripts/current-inventory-source-subject.mjs'
                 ],
                ]),
                (dialog_inert_focus_ref,'main current Dialog inert focus source transition',[
                 ['projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts',
                  'projects/ngx-material-legacy/legacy-dialog/internal/dialog-initial-focus.ts'],
                 ['scripts/focus-traps-native-run.mjs', 'testing/focus-traps/assertions.mjs', 'testing/focus-traps/consumer.mjs'],
                 ['compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v1.json',
                  'scripts/upstream-focus-traps-evidence.mjs'],
                 ['compatibility/f10/upstream-current-peer-review.md'],
                 ['compatibility/f10/authored-dependency-current-dispositions.json', 'compatibility/f10/authored-dependency-dispositions.json',
                  'compatibility/f10/authored-use-reviews/dialog-inert-focus-current-v1.json', 'scripts/authored-additional-use-baseline.mjs',
                  'scripts/current-dialog-retired-use-source.mjs', 'scripts/prepare-bidi-physical-epoch.mjs'],
                ]),
                (dialog_inert_focus_owner_ref,'main current Dialog inert focus inventory owner transition',[
                 ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (table_sticky_fallback_ref,'main current Table sticky fallback source transition',[
                 ['scripts/table-sticky-layout-native-run.mjs', 'testing/table-sticky-layout/assertions.mjs',
                  'testing/table-sticky-layout/consumer.mjs'],
                 ['compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v1.json',
                  'compatibility/f10/disposition-ledger/ledger.json', 'scripts/rc_acceptance.py',
                  'scripts/upstream-table-sticky-layout-evidence.mjs'],
                 ['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v9.json',
                  'scripts/inventory-rc-acceptance-source-successor.mjs', 'tests/inventory_rc_acceptance_successor_probe.mjs'],
                ]),
                (focus_table_edges_ref,'main current FocusTrap and Table edge source transition',[
                 ['testing/focus-traps/assertions.mjs', 'testing/focus-traps/consumer.mjs',
                  'testing/table-sticky-layout/assertions.mjs', 'testing/table-sticky-layout/consumer.mjs'],
                 ['compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v2.json',
                  'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v2.json',
                  'compatibility/f10/disposition-ledger/ledger.json', 'scripts/rc_acceptance.py',
                  'scripts/upstream-focus-traps-evidence.mjs', 'scripts/upstream-table-sticky-layout-evidence.mjs'],
                 ['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v10.json',
                  'scripts/inventory-rc-acceptance-source-successor.mjs', 'tests/inventory_rc_acceptance_successor_probe.mjs'],
                ]),
                (inert_sass_programs_ref, 'main current inert Dialog Sass verifier transitions', [
                 ['scripts/current-sass-source.mjs', 'scripts/current_sass_source.py',
                  'scripts/dialog-focus-finite-source-v7.mjs', 'scripts/dialog_focus_finite_source_successor_v7.py',
                  'scripts/historical-contract-repair-source.mjs'],
                 ['compatibility/rc/main-current-dialog-inert-sass-source-v1.json',
                  'scripts/current-sass-spinner-snack-contract.mjs', 'scripts/current_sass_spinner_snack_admission.py'],
                 ['scripts/main-density-native-owner-v2.mjs', 'scripts/main-density-resource-owner-v2.mjs',
                  'scripts/sass-ordinary-density-gate.mjs', 'scripts/sass-spinner-snack-gate-integration.mjs',
                  'scripts/sass_ordinary_density_gate.py', 'scripts/sass_spinner_snack_gate_integration.py',
                  'scripts/select-program-transition-source-v2.mjs', 'scripts/select_program_transition_source_v2.py'],
                 ['scripts/sass-ordinary-control-gate.mjs', 'scripts/sass-private-card-gate.mjs',
                  'scripts/sass_ordinary_control_gate.py', 'scripts/sass_private_card_gate.py'],
                 ['scripts/sass_private_card_gate.py'],
                ]),
                (inert_sass_inventory_ref, 'main current inert Dialog Sass inventory source transition', [
                 ['compatibility/rc/main-current-dialog-inert-sass-programs-v1.json','scripts/current-inventory-source-subject.mjs'],
                ]),
                (overlay_lifecycle_ref, 'main current Overlay lifecycle evidence sources', [
                 ['scripts/overlay-lifecycle-native-run.mjs','testing/overlay-inherited/lifecycle-assertions.mjs',
                  'testing/overlay-inherited/lifecycle-consumer.mjs'],
                 ['compatibility/f10/disposition-ledger/evidence/main-overlay-lifecycle-current-v1.json',
                  'compatibility/f10/disposition-ledger/ledger.json','scripts/check-upstream-audit-disposition.mjs',
                  'scripts/rc_acceptance.py','scripts/upstream-inherited-execution-evidence.mjs',
                  'scripts/upstream-overlay-lifecycle-evidence.mjs'],
                 ['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v11.json',
                  'scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs'],
                ]),
                (overlay_lifecycle_inventory_ref, 'main current Overlay lifecycle inventory source transition', [
                 ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (retained_build_frame_readers_ref, 'main current retained build and consolidation reader transitions', [
                 ['scripts/retained-current-context-identity.mjs'],
                 ['scripts/retained-current-consolidation-context.mjs'],
                 ['scripts/retained-validator-program-source.mjs'],
                 ['scripts/current-inventory-source-subject.mjs','tests/retained_build_context_input_successor_probe.mjs',
                  'tests/test_retained_consolidation_source_guards.py','tests/test_upstream_main_menu_context46.py',
                  'tests/upstream_main_menu_context46_probe.mjs'],
                ]),
                (portal_slider_readers_ref, 'main current Portal and Slider source reader transitions', [
                 ['scripts/upstream-portal-lifecycle-evidence.mjs'],
                 ['compatibility/rc/main-current-slider-source-continuation-v3.json','scripts/upstream-slider-input-scope.mjs',
                  'scripts/upstream-slider-range-followups.mjs','scripts/upstream-slider-thumb-destroy-scope.mjs'],
                 ['tests/retained_build_context_input_successor_probe.mjs'],
                ]),
                (chip_lifecycle_readers_ref, 'main current Chip exclusion and lifecycle reader transitions', [
                 ['compatibility/rc/main-retained-chip-exclusion-reports-v4.json','compatibility/rc/main-retained-modern-chip-source-v4.json',
                  'scripts/chip-focus-source-epoch.mjs','scripts/upstream-modern-chip-scope.mjs'],
                 ['compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (runtime_tool_readers_ref, 'main current registered runtime tool source transitions', [
                 [*runtime_tool_reviews, 'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (sass_dialog_authored_readers_ref, 'main current Sass inspection Dialog authored reader transitions', [
                 ['scripts/current-authored-tab-source-successor.mjs', 'scripts/historical-repair-live-source-successor.mjs',
                  'tests/current_authored_tab_source_successor_probe.mjs'],
                 ['scripts/historical-repair-live-source-successor.mjs'],
                 ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (peer_collections_readers_ref, 'main current CDK Collections source reader transitions', [
                 peer_collections_additions[:3],
                 [peer_collections_additions[3], 'compatibility/f10/disposition-ledger/ledger.json',
                  'scripts/check-upstream-audit-disposition.mjs', 'scripts/rc_acceptance.py',
                  'scripts/upstream-individual-evidence-scope.mjs', 'scripts/upstream-inherited-execution-evidence.mjs',
                  peer_collections_additions[4]],
                 [peer_collections_additions[5], 'scripts/inventory-rc-acceptance-source-successor.mjs',
                  'tests/inventory_rc_acceptance_successor_probe.mjs'],
                ]),
                (peer_collections_inventory_ref, 'main current CDK Collections inventory source transition', [
                 [peer_collections_readers_ref['path'], 'scripts/current-inventory-source-subject.mjs'],
                ]),
                (current_runtime_checker_ref, 'main current registered runtime checker reference transitions', [
                 [*current_runtime_reviews, 'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (trackby_source_ref, 'main current Table trackBy source decision transition', [
                 ['README.md', trackby_review, 'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (trackby_readme_ref, 'main current Table trackBy strict README transition', [
                 ['README.md', trackby_readme_review, 'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (table_data_source_ref, 'main current owned Table data source decision transition', [
                 [table_data_source_review, 'compatibility/f10/disposition-ledger/ledger.json'],
                ]),
                (api_dialog_inert_image_ref, 'main current packed Dialog inert-focus API image transition', [
                 sorted([*api_dialog_inert_additions, 'scripts/api-combined-d70-image.mjs',
                  'scripts/api-dialog-close-aria-image.mjs', 'scripts/api-dialog-service-mode-context.mjs',
                  'scripts/api-focus-portal-combined-image.mjs', 'scripts/api-form-field-peer-state-image.mjs']),
                ]),
                (api_dialog_inert_owner_ref, 'main current packed Dialog focus factory source transition', [
                 ['scripts/api-owned-dialog-focus-context.mjs'],
                ]),
                (select_modal_source_ref, 'main current Select modal ownership verifier sources', [
                 ['projects/ngx-material-legacy/legacy-select/internal/select-base.ts',
                  'projects/ngx-material-legacy/legacy-select/select.spec.ts'],
                 ['projects/ngx-material-legacy/legacy-select/select.spec.ts'],
                 ['testing/legacy-runner/historical-inventory.json'],
                 sorted([*select_modal_additions, 'scripts/api-combined-d70-image.mjs',
                         'scripts/api-combined-token-signatures.mjs', 'scripts/api-dialog-inert-focus-image.mjs',
                         'scripts/api-dialog-service-mode-context.mjs', 'scripts/api-focus-portal-combined-image.mjs',
                         'scripts/api-form-field-peer-state-image.mjs', 'scripts/api-full-combined-viewport-successor.mjs',
                         'scripts/api-owned-node-injector-context.mjs', 'scripts/current-historical-spec-inventory.mjs',
                         'scripts/tooltip-material16-routing-epoch.mjs']),
                 ['scripts/current-historical-spec-inventory.mjs', 'scripts/current-inventory-source-subject.mjs',
                  'scripts/current-tool-matrix-source.mjs', 'scripts/current_tool_matrix_source.py',
                  'scripts/select-positioning-test-source-successor.mjs'],
                 ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (select_modal_authored_ref, 'main current Select and retained authored review transitions', [
                 ['compatibility/f10/authored-dependency-current-dispositions.json',
                  'compatibility/f10/authored-dependency-dispositions.json',
                  select_modal_authored_review, select_modal_source_review],
                 ['compatibility/f10/authored-dependency-dispositions.json', radio_readme_review,
                  'scripts/prepare-bidi-physical-epoch.mjs'],
                ]),
                (select_modal_roster_owner_ref, 'main current Select and Radio frozen roster owner', [
                 [select_modal_frozen_roster, 'scripts/current-inventory-source-subject.mjs'],
                ]),
                (select_retained_source_ref, 'main current Select retained source reviews', [
                 [
                  'compatibility/f10/disposition-ledger/evidence/main-core-sass-legacy-boundaries-v1.json',
                  'compatibility/f10/disposition-ledger/ledger.json',
                 ],
                 [
                  'compatibility/f10/disposition-ledger/evidence/main-current-retained-wrapper-source-v1.json',
                  'compatibility/f10/disposition-ledger/ledger.json',
                 ],
                 [
                  'scripts/retained-current-context-identity.mjs',
                  'scripts/upstream-test-import-cleanup-evidence.mjs',
                 ],
                 [
                  'scripts/retained-current-consolidation-context.mjs',
                  'tests/upstream_test_import_roster_successor_probe.mjs',
                 ],
                 [
                  'compatibility/rc/main-current-slider-source-continuation-v4.json',
                  'compatibility/rc/main-retained-chip-exclusion-reports-v5.json',
                  'compatibility/rc/main-retained-modern-chip-source-v5.json',
                  'scripts/chip-focus-source-epoch.mjs',
                  'scripts/upstream-modern-chip-scope.mjs',
                  'scripts/upstream-slider-input-scope.mjs',
                  'scripts/upstream-slider-range-followups.mjs',
                 ],
                 [
                  'scripts/current-sass-source.mjs',
                  'scripts/current_sass_source.py',
                  'scripts/historical-contract-repair-source.mjs',
                  'scripts/inventory-reference-proposal.mjs',
                  'scripts/select-dialog-finite-source-v8.mjs',
                  'scripts/select_dialog_finite_source_successor_v8.py',
                 ],
                ]),
                (select_sass_integration_ref, 'main current Select Sass integration source', [
                 [
                  'scripts/current-sass-spinner-snack-contract.mjs',
                  'scripts/current_sass_spinner_snack_admission.py',
                 ],
                 [
                  'scripts/main-density-native-owner-v2.mjs',
                  'scripts/main-density-resource-owner-v2.mjs',
                  'scripts/sass-ordinary-density-gate.mjs',
                  'scripts/sass-spinner-snack-gate-integration.mjs',
                  'scripts/sass_ordinary_density_gate.py',
                  'scripts/sass_spinner_snack_gate_integration.py',
                  'scripts/select-program-transition-source-v2.mjs',
                  'scripts/select_program_transition_source_v2.py',
                 ],
                ]),
                (retained_roster_owner_ref, 'main current retained roster and source inventory owner', [
                 ['compatibility/f10/disposition-ledger/evidence/main-current-retained-historical-roster-source-v1.json', 'compatibility/f10/disposition-ledger/ledger.json'],
                 ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (input_fixture_source_ref, 'main current Input and fixture source reviews', [
                 [
                  'compatibility/f10/disposition-ledger/evidence/main-current-owned-input-and-form-field-source-v1.json',
                  'compatibility/f10/disposition-ledger/evidence/main-current-unowned-peer-scheduler-source-v1.json',
                  'compatibility/f10/disposition-ledger/ledger.json',
                  'compatibility/rc/packed-upstream-source-chip-lifecycle-main-current-v4.json',
                 ],
                ]),
                (select_sass_gate_readers_ref,'main current Select control and card Sass gate readers',[
                 ['scripts/sass-ordinary-control-gate.mjs', 'scripts/sass-private-card-gate.mjs', 'scripts/sass_ordinary_control_gate.py', 'scripts/sass_private_card_gate.py'],
                 ['scripts/sass-ordinary-control-gate.mjs', 'scripts/sass-private-card-gate.mjs', 'scripts/sass_ordinary_control_gate.py', 'scripts/sass_private_card_gate.py', 'scripts/sass_spinner_snack_gate_integration.py', 'scripts/select_program_transition_source_v2.py'],
                 ['scripts/sass_private_card_gate.py'],
                ]),
                (select_sass_gate_owner_ref,'main current Select Sass gate inventory owner',[
                 ['scripts/current-inventory-source-subject.mjs'],
                ]),
                (select_retained_runtime_ref,'main current Select authored and registered runtime source transitions',[
                 ['compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1-select-current-v1.json', 'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2-select-current-v1.json', 'compatibility/f10/disposition-ledger/ledger.json'],
                 ['scripts/current-authored-tab-source-successor.mjs', 'scripts/upstream-overlay-inherited-evidence.mjs', 'tests/current_authored_tab_source_successor_probe.mjs'],
                ]),
                (select_collections_reader_ref,'main current Select CDK Collections evidence reader',[['scripts/upstream-peer-collections-evidence.mjs']]),
                (select_generated_progress_ref,'main current Select generated identity and Progress CSP source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1-collections-checker-v1-select-generated-progress-current-v1.json', 'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2-collections-progress-csp-v1-select-generated-progress-current-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]),
                (select_aria_helper_ref,'main current Select ARIA helper and bounded fixture source transitions',[['scripts/aria-reference-use-review.mjs', 'scripts/upstream-inherited-helper-evidence.mjs', 'tests/inherited_helper_execution_probe.mjs', 'tests/upstream/artifact-behavior-fixture.mjs']]),
                (obsolete_platform_docs_ref,'main obsolete platform and documentation build source reviews',[['compatibility/f10/disposition-ledger/evidence/main-obsolete-platform-and-docs-scope-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]),
                (nonretained_peer_spec_ref,'main nonretained peer specification source reviews',[['compatibility/f10/disposition-ledger/evidence/main-nonretained-peer-spec-source-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]),
                (companion_spec_select_ref,'main companion specs and current Select package source review',[['compatibility/f10/disposition-ledger/evidence/main-nonretained-companion-spec-source-v1.json', 'compatibility/f10/disposition-ledger/evidence/main-ordinary-select-package-boundary-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]),
                (retired_platform_portal_companion_ref,'main retired platform and Portal and companion ownership source reviews',[['compatibility/f10/disposition-ledger/evidence/main-companion-documentation-and-package-boundaries-v1.json', 'compatibility/f10/disposition-ledger/evidence/main-retired-platform-portal-and-peer-menu-boundaries-v1.json', 'compatibility/f10/disposition-ledger/ledger.json'], ['compatibility/f10/disposition-ledger/evidence/main-companion-documentation-and-package-boundaries-v1.json', 'compatibility/f10/disposition-ledger/evidence/main-retired-platform-portal-and-peer-menu-boundaries-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]),
                (datepicker_accessibility_ref,'main Datepicker accessibility fixture and inventory source transitions',[
                    [
                     'compatibility/rc/datepicker-inherited-original-patches/b9fedfe9f900111d749262b2e25cc2fff8aac01f.diff',
                     'compatibility/rc/datepicker-inherited-original-patches/e8d009fe9a888ec6c1a61cc3dae69b2eaa239cd5.diff',
                     'compatibility/rc/datepicker-inherited-original-patches/f15a9395a89b00b74a973f65f3c323d56462879a.diff',
                     'scripts/datepicker-inherited-fixture-pins.mjs',
                     'scripts/datepicker-inherited-identities.mjs',
                     'testing/datepicker-inherited/contracts-fixture.mjs',
                     'tests/datepicker-inherited/main.ts',
                     'tests/datepicker-inherited/run.mjs',
                    ],
                    [
                     'compatibility/f10/disposition-ledger/evidence/main-datepicker-accessibility-current-v1.json',
                     'compatibility/f10/disposition-ledger/ledger.json',
                     'scripts/rc_acceptance.py',
                     'scripts/upstream-datepicker-inherited-evidence.mjs',
                    ],
                    [
                     'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v13.json',
                     'scripts/inventory-rc-acceptance-source-successor.mjs',
                     'tests/inventory_rc_acceptance_successor_probe.mjs',
                    ],
                    ['tests/test_datepicker_inherited_seal.py'],
                ]),
                (datepicker_accessibility_owner_ref,'main Datepicker accessibility inventory owner',[['scripts/current-inventory-source-subject.mjs']]),
                (live_audit_guard_ref,'main live audit Select inventory guard source transition',[['scripts/inventory-reference-live-source-epoch.mjs']]),
                (live_audit_owner_ref,'main live audit Select inventory owner',[['compatibility/rc/main-current-live-audit-select-guard-v1.json','scripts/current-inventory-source-subject.mjs']]),
                (live_cdk_spec_ref,'main current CDK specification source review',[['compatibility/f10/disposition-ledger/evidence/main-current-cdk-spec-scope-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_bootstrap_source_ref,'main current bootstrap fixture source reconciliation',[['compatibility/f10/disposition-ledger/evidence/main-bootstrap-current-fixture-source-v1.json', 'compatibility/f10/disposition-ledger/ledger.json', 'compatibility/rc/main-bootstrap-current-reviewed-source-bindings-v1.json', 'scripts/bootstrap-stability-evidence.mjs', 'tests/bootstrap_current_source_binding_probe.mjs']]),
                (current_material_specs_ref,'main current Material test fixture source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-material-spec-scope-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_scroll_bidi_source_ref,'main current CDK scrolling, bidi and Tooltip source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-cdk-scroll-bidi-and-tooltip-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_form_field_original_source_ref,'main original Form Field source decisions',[['compatibility/f10/disposition-ledger/evidence/main-owned-form-field-original-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_historical_runtime_ref,'main current named historical regression source decisions',[['compatibility/f10/disposition-ledger/evidence/main-current-historical-runtime-roster-v4.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_viewport_packet_split_ref,'main current viewport evidence packet size correction',[['compatibility/f10/disposition-ledger/evidence/main-current-cdk-scroll-bidi-and-tooltip-source-v1.json','compatibility/f10/disposition-ledger/evidence/main-current-cdk-viewport-native-boundary-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_sort_exception_ref,'main Sort focused-disable exception source review',[['README.md','compatibility/f10/disposition-ledger/evidence/main-sort-focused-disable-rc0-v1.json','compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/sort-focused-disable-main-rc0-exception.json','scripts/sort-focused-disable-release-exception.mjs','tests/sort-focused-disable-release-exception.test.mjs']]),
                (current_sort_coordinator_ref,'main Sort focused-disable coordinated browser source review',[['compatibility/f10/disposition-ledger/evidence/main-sort-focused-disable-rc0-v1.json','compatibility/f10/disposition-ledger/ledger.json','scripts/check-upstream-audit-disposition.mjs','scripts/rc_acceptance.py','scripts/sort-focused-disable-native-run.mjs','scripts/upstream-individual-evidence-scope.mjs','scripts/upstream-inherited-execution-evidence.mjs','scripts/upstream-sort-focused-disable-evidence.mjs','testing/sort-focused-disable/consumer.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v14.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_sort_inventory_ref,'main Sort focused-disable current inventory owner',[['scripts/current-inventory-source-subject.mjs']]),
                (current_overlay_select_modal_ref,'main overlay structure source review after Select modal ownership changes',[['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v1.json','scripts/upstream-overlay-structure-evidence.mjs']]),
                (current_example_boundaries_ref,'main current example and package boundary source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-example-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_navigation_scheduler_ref,'main current retained navigation fixture scheduler source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-retained-navigation-scheduler-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_peer_async_boundary_ref,'main current mixed peer fixture and overlay boundary source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-peer-async-and-overlay-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_mixed_fixture_boundary_ref,'main current retained mixed component fixture source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-retained-mixed-fixture-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_historical_fixture_v2_ref,'main current historical fixture semantics and case roster reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-historical-fixture-decisions-v2.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_autocomplete_select_fixture_ref,'main current Autocomplete and Select fixture source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-autocomplete-and-select-fixture-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_input_chip_tooltip_accordion_ref,'main current retained input, chip, tooltip, slider and Accordion source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-input-chip-tooltip-and-accordion-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_content_observer_audit_reader_ref,'main current Content Observer audit reader source review',[['compatibility/f10/disposition-ledger/evidence/main-current-content-observer-sort-checker-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_runtime_audit_reader_ref,'main current registered runtime proof reader references',[['compatibility/f10/disposition-ledger/evidence/main-current-runtime-audit-reader-references-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_ripple_audit_reader_ref,'main current Ripple replay audit reader source review',[['compatibility/f10/disposition-ledger/evidence/main-current-ripple-replay-audit-reader-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_autocomplete_context_ref,'main current owned Autocomplete source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-autocomplete-contextual-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_select_dialog_context_ref,'main current owned Select and Dialog source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-select-dialog-contextual-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_menu_context_ref,'main current owned Menu source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-menu-contextual-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_owned_package_boundary_v2_ref,'main current owned component and package boundary source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-owned-package-boundaries-v2.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_dialog_select_overlay_ref,'main current Dialog Select and Overlay source scope reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-dialog-select-overlay-source-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_select_packed_modal_ref,'main current packed Select modal ownership source review',[['compatibility/f10/disposition-ledger/evidence/main-current-select-packed-modal-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_window_table_ssr_ref,'main current packed window Table SSR source review',[['compatibility/f10/disposition-ledger/evidence/main-current-window-table-ssr-source-v1.json','compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/window-table-ssr-inherited-scope-main.json','scripts/upstream-window-ssr-evidence.mjs']]),
                (current_forms_portal_select_ref,'main current forms portal and Select source review',[['compatibility/f10/disposition-ledger/evidence/main-current-forms-portal-select-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_retained_aria_ref,'main current retained accessibility source review',[['compatibility/f10/disposition-ledger/evidence/main-current-retained-aria-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_small_typed_and_style_ref,'main current enum tab slider and hidden style source review',[['compatibility/f10/disposition-ledger/evidence/main-current-small-typed-and-style-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_form_descriptions_and_modal_ref,'main current external form descriptions and modal source review',[['compatibility/f10/disposition-ledger/evidence/main-current-form-descriptions-and-modal-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_empty_focus_root_ref,'main empty focus-trap root browser and acceptance source review',[['compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v3.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-focus-traps-evidence.mjs','testing/focus-traps/assertions.mjs','testing/focus-traps/consumer.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v15.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_build_and_modern_chip_ref,'main current build modern Chips and typed lifecycle source review',[['compatibility/f10/disposition-ledger/evidence/main-current-build-and-modern-chip-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_retained_owned_style_ref,'main current retained owned style source review',[['compatibility/f10/disposition-ledger/evidence/main-current-owned-style-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_panel_offset_and_input_ref,'main current panel offset and input search source review',[['compatibility/f10/disposition-ledger/evidence/main-current-panel-offset-and-input-search-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_sticky_render_measurement_ref,'main scheduled sticky Table browser and acceptance source review',[['compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v3.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-table-sticky-layout-evidence.mjs','testing/table-sticky-layout/assertions.mjs','testing/table-sticky-layout/consumer.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v16.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_table_virtual_scroll_ref,'main current legacy Table virtual-scroll source review',[['compatibility/f10/disposition-ledger/evidence/main-current-table-virtual-scroll-scope-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_table_viewport_opt_out_ref,'main current legacy Table viewport opt-out source review',[['compatibility/f10/disposition-ledger/evidence/main-current-table-viewport-opt-out-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_owned_lifecycle_and_attributes_ref,'main current retained component lifecycle and attributes source review',[['compatibility/f10/disposition-ledger/evidence/main-current-owned-lifecycle-and-attributes-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_tab_and_menu_lifecycle_ref,'main current retained Tabs and Menu lifecycle source review',[['compatibility/f10/disposition-ledger/evidence/main-current-tab-and-menu-lifecycle-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_ripple_tabs_and_form_field_geometry_ref,'main-current-ripple-tabs-and-form-field-geometry-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-ripple-tabs-and-form-field-geometry-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_components_and_theme_boundaries_ref,'main-current-components-and-theme-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-components-and-theme-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_early_table_ref,'main early Table render and sticky footer acceptance source review',[['compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v4.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-table-sticky-layout-evidence.mjs','testing/table-sticky-layout/assertions.mjs','testing/table-sticky-layout/consumer.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v17.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_style_and_token_boundaries_ref,'main-current-style-and-token-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-style-and-token-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_m2_system_token_ref,'main-current-m2-system-token-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-m2-system-token-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_id_and_constructor_ref,'main-current-id-and-constructor-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-id-and-constructor-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_overlay_motion_and_core_style_ref,'main-current-overlay-motion-and-core-style-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-overlay-motion-and-core-style-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_initialization_and_dialog_ref,'main-current-initialization-and-dialog-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-initialization-and-dialog-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_companion_and_owned_theme_ref,'main-current-companion-and-owned-theme-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-companion-and-owned-theme-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_sass_token_migration_ref,'main-current-sass-token-migration-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-sass-token-migration-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_sort_focus_radio_ref,'main current packed Sort focus and frozen Radio sources',[['scripts/peer-interactive-style-native-run.mjs','testing/peer-interactive-styles/consumer.ts','testing/peer-interactive-styles/contracts.mjs','testing/peer-interactive-styles/observe.mjs','testing/peer-interactive-styles/theme.scss'],['compatibility/f10/authored-dependency-dispositions.json','compatibility/f10/authored-use-reviews/radio-after-sort-readme-source-v1.json'],['compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v2.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-peer-interactive-style-evidence.mjs','testing/peer-interactive-styles/contracts.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v18.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_chip_lifecycle_native_ref,'main-current-chip-lifecycle-native-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-chip-lifecycle-native-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_legacy_module_boundaries_ref,'main-current-legacy-module-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-legacy-module-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_radio_sort_inventory_owner_ref,'main current Radio roster inventory owner after Sort guidance',[['compatibility/rc/main-current-radio-after-sort-frozen-roster-v1.json','scripts/current-inventory-source-subject.mjs']]),
                (current_number_input_wheel_ref,'main current native number-input wheel sources',[['scripts/peer-interactive-style-native-run.mjs','testing/peer-interactive-styles/consumer.ts','testing/peer-interactive-styles/contracts.mjs','testing/peer-interactive-styles/input-wheel.mjs','testing/peer-interactive-styles/observe.mjs'],['testing/peer-interactive-styles/contracts.mjs','testing/peer-interactive-styles/input-wheel.mjs'],['compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v3.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-peer-interactive-style-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v19.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_table_sass_boundaries_ref,'main-current-table-and-sass-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-table-and-sass-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_overlay_popover_reset_ref,'main current overlay popover reset acceptance source',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v2.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v20.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_overlay_popover_placement_ref,'main current overlay popover default and placement source',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['testing/overlay-inherited/structure-consumer.mjs'],['testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v3.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v21.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_companion_widget_boundaries_ref,'main-current-companion-widget-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-companion-widget-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_component_initialization_ref,'main-current-component-initialization-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-component-initialization-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_overlay_popover_ownership_ref,'main explicit overlay popover selection and global host ownership',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v4.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v22.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_superseded_overlay_placement_ref,'main-current-superseded-overlay-placement-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-superseded-overlay-placement-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_overlay_popover_direct_insertion_ref,'main cross-document overlay nodes and direct popover insertion',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v5.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v23.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_peer_factory_boundaries_ref,'main-current-peer-factory-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-peer-factory-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_standalone_and_outline_boundaries_ref,'main-current-standalone-and-outline-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-standalone-and-outline-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_table_fixed_layout_ref,'main-current-table-fixed-layout-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-table-fixed-layout-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_combobox_modal_and_dialog_focus_ref,'main-current-combobox-modal-and-dialog-focus-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-combobox-modal-and-dialog-focus-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_table_virtual_assembly_ref,'main-current-table-virtual-assembly-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-table-virtual-assembly-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_table_sticky_render_phase_ref,'main Table sticky render ordering and teardown',[['testing/table-sticky-layout/assertions.mjs','testing/table-sticky-layout/consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v5.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-table-sticky-layout-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v24.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_datepicker_and_motion_boundaries_ref,'main-current-datepicker-and-motion-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-datepicker-and-motion-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_peer_service_provider_ref,'main-current-peer-service-provider-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-peer-service-provider-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_typed_harness_and_tab_boundaries_ref,'main-current-typed-harness-and-tab-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-typed-harness-and-tab-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_native_date_and_document_ref,'main-current-native-date-and-document-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-native-date-and-document-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_overlay_module_and_native_scroll_ref,'main-current-overlay-module-and-native-scroll-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-overlay-module-and-native-scroll-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_overlay_viewport_margins_ref,'main Overlay viewport margin source and evidence',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v6.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v25.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_theme_system_boundaries_ref,'main-current-theme-system-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-theme-system-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_form_initialization_and_focus_ref,'main-current-form-initialization-and-focus-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-form-initialization-and-focus-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_table_scheduler_and_icon_ref,'main-current-table-scheduler-and-icon-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-table-scheduler-and-icon-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_legacy_interaction_boundaries_ref,'main-current-legacy-interaction-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-legacy-interaction-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_overlay_render_lifecycle_ref,'main Overlay render lifetime and scoped motion evidence',[['testing/overlay-inherited/lifecycle-assertions.mjs','testing/overlay-inherited/lifecycle-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-lifecycle-current-v2.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-lifecycle-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v26.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_announcement_and_identity_ref,'main-current-announcement-and-identity-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-announcement-and-identity-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_datepicker_header_labels_ref,'main Datepicker navigation labels and range input presentation evidence',[['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/main.ts','tests/datepicker-inherited/run.mjs'],['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/main.ts','tests/datepicker-inherited/run.mjs'],['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/run.mjs'],['compatibility/f10/disposition-ledger/evidence/main-datepicker-header-labels-current-v1.json','compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/datepicker-inherited-original-patches/8010c7cde8e05661a978023dfd3c8c01a2861f97.diff','compatibility/rc/datepicker-inherited-original-patches/9c018d16fd0f7cf0c9fe64fc8e398ba38a3d6926.diff','scripts/datepicker-inherited-identities.mjs','scripts/rc_acceptance.py','scripts/upstream-datepicker-inherited-evidence.mjs','testing/datepicker-inherited/contracts-fixture.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v27.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_overlay_configuration_boundaries_ref,'main-current-overlay-configuration-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-overlay-configuration-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_datepicker_navigation_and_forms_ref,'main Datepicker navigation timing and forms update evidence',[['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/main.ts','tests/datepicker-inherited/run.mjs'],['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/run.mjs'],['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/run.mjs'],['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/main.ts','tests/datepicker-inherited/run.mjs'],['compatibility/f10/disposition-ledger/evidence/main-datepicker-navigation-and-forms-current-v1.json','compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/datepicker-inherited-original-patches/29a8a2fddcc67ac82fbc9c6d744959945f5ae139.diff','compatibility/rc/datepicker-inherited-original-patches/3665b433ea3c30c0ad612ee717cde67d5b73e103.diff','compatibility/rc/datepicker-inherited-original-patches/4cc5880d42eacf4d0793e2f84d925f4b7cabd29e.diff','scripts/datepicker-inherited-identities.mjs','scripts/rc_acceptance.py','scripts/upstream-datepicker-inherited-evidence.mjs','testing/datepicker-inherited/contracts-fixture.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v28.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_peer_implementation_boundaries_ref,'main-current-peer-implementation-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-peer-implementation-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_overlay_initialization_boundaries_ref,'main-current-overlay-initialization-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-overlay-initialization-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_overlay_measurements_ref,'main Overlay inline positioning and zoom scroll blocking evidence',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v7.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v29.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_tree_and_typeahead_ref,'main-current-tree-and-typeahead-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-tree-and-typeahead-review-v1.json','compatibility/f10/disposition-ledger/ledger.json']]),
                (current_listbox_tab_index_ref,'main Listbox and key-manager native evidence',[['scripts/key-manager-native-run.mjs','testing/key-manager-inherited/assertions.mjs','testing/key-manager-inherited/consumer.mjs'],['scripts/key-manager-native-run.mjs'],['compatibility/f10/disposition-ledger/evidence/main-key-manager-signals-current-v2.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-key-manager-signals-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v30.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_input_inherited_ref,'main inherited Input native evidence',[['scripts/input-inherited-native-run.mjs','testing/input-inherited/assertions.mjs','testing/input-inherited/consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-input-inherited-current-v1.json','compatibility/f10/disposition-ledger/ledger.json','scripts/check-upstream-audit-disposition.mjs','scripts/rc_acceptance.py','scripts/upstream-individual-evidence-scope.mjs','scripts/upstream-inherited-execution-evidence.mjs','scripts/upstream-input-inherited-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v31.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_audit_proof_bindings_ref,'main exact audit proof registry and source bindings',[['compatibility/f10/disposition-ledger/evidence/main-current-audit-proof-bindings-v1.json','compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/window-table-ssr-inherited-scope-main-v2.json','scripts/upstream-individual-evidence-scope.mjs','scripts/upstream-window-ssr-evidence.mjs']]),
                (current_inherited_fixture_inventory_ref,
                 'main inventory owner for current Input and Datepicker fixtures',
                 [['scripts/current-inventory-source-subject.mjs']]),
                (current_source_reader_preflight_ref,'main source reader preflight',
                 [['scripts/browser-reference-source.mjs', 'scripts/source-reader-preflight.mjs', 'tests/checker_reference_source_probe.mjs']]),
                (current_chip_checker_binding_ref,'main current Chip lifecycle checker binding',[['compatibility/f10/disposition-ledger/ledger.json']]),
                (current_acceptance_ledger_fixture_ref,'main RC acceptance audit ledger fixture',[['tests/test_rc_acceptance.py']]),
                (current_audit_seal_inputs_ref,'main upstream audit input seal',
                 [['scripts/rc_acceptance.py','scripts/seal-draft-run.mjs','tests/test_rc_run_writer_and_sealer.py'],
                  ['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v32.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]),
                (current_runtime_proof_bindings_ref,'main runtime proof source bindings',
                 [['compatibility/f10/disposition-ledger/ledger.json']]),
                (current_sass_coordinator_fixtures_ref,'main Sass coordinator fixture source',
                 [['tests/sass-ordinary-density-portable.mjs','tests/test_current_sass_source.py'],
                  ['tests/sass-private-card-portable.mjs','tests/sass_default_aggregate_fixture.py','tests/sass_ordered_aggregate_fixture.py',
                   'tests/sass_private_card_fixture.py','tests/sass_private_card_original.json','tests/test_current_sass_source.py',
                   'tests/test_rc_verify_evidence_integration.py','tests/test_sass_aggregate_source_successor.py'],
                  ['scripts/current-inventory-source-subject.mjs']]),
                (release_inspection_budget_ref,'main release source inspection budget',
                 [['scripts/check-source-contract-regressions.py']]),
                (retained_audit_proofs_ref,'main retained upstream proof source bindings',
                 [['compatibility/f10/disposition-ledger/evidence/main-retained-typography-and-test-scope-review-v1.json', 'compatibility/f10/disposition-ledger/ledger.json'],
                  ['scripts/upstream-artifact-behavior-evidence.mjs', 'scripts/upstream-historical-behavior-evidence.mjs'],
                  ['compatibility/f10/disposition-ledger/evidence/main-retained-radio-table-stepper-review-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]),
                (retained_audit_owners_ref,'main retained upstream proof reader owners',
                 [['scripts/current-inventory-source-subject.mjs', 'scripts/current-tool-matrix-source.mjs', 'scripts/current_tool_matrix_source.py']]),
                (retained_artifact_fixture_closure_ref,'main retained upstream proof fixture import closure',[['tests/upstream/artifact-behavior-fixture.mjs']]),
                (maintained_evidence_ref,'main current accessibility and Autocomplete source evidence',[
                  [
                   'compatibility/rc/main-retained-selection-metadata-context-v2.json',
                   'scripts/retained-selection-metadata-context.mjs',
                  ],
                  [
                   'scripts/autocomplete-selection-native-subject.mjs',
                   'scripts/autocomplete-selection-source-judgment.mjs',
                   'scripts/selection-native-registry-source-successor.mjs',
                  ],
                  [
                   'compatibility/rc/main-retained-selection-metadata-context-v3.json',
                   'scripts/retained-selection-metadata-context.mjs',
                  ],
                  [
                   'compatibility/rc/main-retained-landscape-current-prototype-v2.json.gz',
                   'scripts/autocomplete-landscape-source-judgment.mjs',
                  ],
                  [
                   'scripts/retained-landscape-program-source.mjs',
                   'tests/autocomplete_landscape_ledger_patch.py',
                   'tests/autocomplete_landscape_source_admission_probe.mjs',
                   'tests/autocomplete_selection_ledger_patch.py',
                   'tests/autocomplete_selection_native_refs.py',
                   'tests/autocomplete_selection_source_refs.py',
                   'tests/retained_selection_metadata_context_probe.mjs',
                   'tests/test_retained_selection_metadata_context.py',
                  ],
                  [
                   'tests/autocomplete_selection_native_contract_probe.mjs',
                   'tests/test_autocomplete_landscape_admission.py',
                   'tests/test_autocomplete_selection_native_contract.py',
                  ],
                  ['scripts/autocomplete-selection-native-subject.mjs'],
                  [
                   'compatibility/rc/main-retained-selection-metadata-context-v4.json',
                   'scripts/retained-selection-metadata-context.mjs',
                   'tests/retained_selection_metadata_context_probe.mjs',
                   'tests/test_retained_selection_metadata_context.py',
                  ],
                  ['scripts/retained-landscape-program-source.mjs'],
                  ['compatibility/f10/disposition-ledger/ledger.json'],
                  [
                   'scripts/autocomplete-selection-native-subject.mjs',
                   'tests/autocomplete_selection_source_admission_probe.mjs',
                  ],
                  [
                   'compatibility/rc/main-retained-selection-metadata-context-v5.json',
                   'scripts/retained-selection-metadata-context.mjs',
                   'tests/retained_selection_metadata_context_probe.mjs',
                   'tests/test_retained_selection_metadata_context.py',
                  ],
                  ['scripts/retained-landscape-program-source.mjs'],
                  [
                   'tests/test_slider_range_followup_existing_context.py',
                   'tests/upstream/autocomplete-empty-selection-admission.mjs',
                   'tests/upstream/autocomplete-empty-selection-retained-source.mjs',
                  ],
                  [
                   'compatibility/rc/a11y-caller-current-source-continuation-main-v4.json',
                   'scripts/a11y-caller-contracts.mjs',
                   'tests/a11y_caller_public_type_probe.mjs',
                  ],
                  [
                   'compatibility/rc/a11y-caller-public-types-current-main-v4.json',
                   'scripts/a11y-caller-type-evidence.mjs',
                  ],
                  [
                   'compatibility/rc/a11y-caller-current-source-review-main-v4.json',
                   'compatibility/rc/a11y-caller-runtime-current-main-v4.json',
                   'scripts/a11y-caller-reviews.mjs',
                   'scripts/a11y-caller-runtime-evidence.mjs',
                   'tests/a11y_caller_current_epoch_integration_probe.mjs',
                   'tests/a11y_caller_type_evidence_probe.mjs',
                   'tests/test_a11y_caller_current_epoch_integration.py',
                   'tests/test_a11y_caller_types.py',
                  ],
                  ['tests/a11y_caller_probe.mjs'],
                  [
                   'compatibility/rc/component-config-caller-current-main-v4.json',
                   'scripts/component-config-current-contracts.mjs',
                   'tests/component_config_current_type_probe.mjs',
                  ],
                  ['tests/a11y_caller_probe.mjs'],
                  [
                   'compatibility/rc/component-config-caller-public-types-main-live-v4.json',
                   'scripts/component-config-current-type-evidence.mjs',
                  ],
                  [
                   'compatibility/rc/component-config-caller-public-runtime-main-live-v4.json',
                   'scripts/component-config-current-public-runtime-evidence.mjs',
                  ],
                  [
                   'compatibility/f10/authored-use-reviews/component-config-callers-current-main-v4.json',
                   'compatibility/rc/component-config-caller-owned-main-live-v4.json',
                   'scripts/component-config-current-owned-evidence.mjs',
                   'scripts/component-config-current-reviews.mjs',
                   'tests/a11y_caller_current_epoch_integration_probe.mjs',
                   'tests/component_config_current_probe.mjs',
                   'tests/component_config_main_adapter.mjs',
                   'tests/test_a11y_caller_current_epoch_integration.py',
                  ],
                  ['tests/test_authored_use_dispositions.py'],
                  [
                   'scripts/anchor-zone-use-review.mjs',
                   'tests/anchor_zone_runtime_probe.mjs',
                   'tests/anchor_zone_runtime_subject.mjs',
                   'tests/test_anchor_zone_runtime.py',
                  ],
                ]),
                (maintained_evidence_followup_ref,'main current Autocomplete retained inspector and zone evidence',[
                  [
                   'tests/autocomplete_landscape_source_admission_probe.mjs',
                   'tests/autocomplete_selection_source_refs.py',
                   'tests/autocomplete_selection_spec_probe.mjs',
                   'tests/autocomplete_selection_spec_reverse.py',
                   'tests/autocomplete_selection_state_fixture_imports.mjs',
                   'tests/test_autocomplete_selection_spec.py',
                   'tests/test_autocomplete_selection_state.py',
                  ],
                  [
                   'scripts/autocomplete-zone-use-review.mjs',
                   'tests/autocomplete_zone_use_probe.mjs',
                   'tests/autocomplete_zone_use_subject.mjs',
                  ],
                ]),
                (maintained_inventory_ref,'main current maintained Autocomplete inventory source owner',[['scripts/current-inventory-source-subject.mjs']]),
                (maintained_source_faults_ref,'main Chip import order and complete checker fault execution',[['scripts/upstream-chip-lifecycle-admission.mjs'], ['compatibility/f10/disposition-ledger/ledger.json'], ['scripts/source-reader-preflight.mjs', 'tests/checker_reference_source_probe.mjs', 'tests/test_browser_reference_source.py', 'tests/test_checker_reference_source.py']]),
                (maintained_current_tests_ref,'main maintained native audit, retained source and signature test controls',[['scripts/older-audit-history-inputs.mjs', 'tests/audit_test_context.py', 'tests/older_audit_history.py', 'tests/test_audit_test_context.py'], ['tests/test_a11y_platform_cdee_source.py'], ['tests/retained_source_checkout.py', 'tests/test_a11y_platform_cdee_source.py', 'tests/test_animation_token_uses.py', 'tests/test_authored_cdk_pure_main_review.py', 'tests/test_authored_removed_additional_use.py'], ['tests/test_authored_cdk_position_main_review.py', 'tests/test_authored_f9_physical_successor.py'], ['tests/material16_source_reference.py', 'tests/test_api_constructor_signature_coverage.py', 'tests/test_api_ripple_contract.py']]),
                (maintained_f9_inventory_ref,'main maintained F9 fixture inventory owner',[['scripts/current-inventory-source-subject.mjs']]),
                (maintained_companion_audit_ref,'main maintained companion audit controls',[['tests/test_current_audit_native.py', 'tests/test_older_audit_history.py']]),
                (maintained_history_budget_ref,'main complete archived audit test execution budget',[['scripts/older-audit-history-inputs.mjs', 'tests/older_audit_history.py']]),
                (maintained_archive_frames_ref,'main archived audit execution frames and dependencies',[['scripts/chip-recent-history.mjs', 'scripts/older-audit-history-inputs.mjs', 'scripts/run-older-audit-history.mjs', 'tests/older_audit_history_probe.mjs']]),
                (maintained_native_motion_ports_ref,'main native-motion debugger port isolation and retained Tab proof',[['scripts/native-motion-run.mjs'], ['compatibility/f10/disposition-ledger/evidence/main-current-runtime-audit-reader-references-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]),
                (maintained_release_ref,'main RC packaging metadata and portable native evidence',[
                    [
                     'README.md',
                     'compatibility/library-package-metadata.json',
                     'compatibility/migrate-legacy-cli-artifact.json',
                     'migration/dist/ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz',
                     'migration/dist/package/README.md',
                     'projects/ngx-material-legacy/package.json',
                     'scripts/migrate-cli-bundle/package-README.md',
                     'tests/test_release_metadata.py',
                    ],
                    ['scripts/api-combined-d70-image.mjs', 'scripts/api-select-modal-ownership-image.mjs'],
                    ['scripts/rc_acceptance.py'],
                    ['scripts/overlay-inherited-native-run.mjs', 'scripts/peer-collections-native-run.mjs', 'scripts/table-inherited-native-run.mjs'],
                    [
                     'scripts/api-autocomplete-viewport-contract.mjs',
                     'scripts/api-form-constructor-contract.mjs',
                     'scripts/api-full-combined-viewport-successor.mjs',
                     'scripts/api-input-disabled-contract.mjs',
                     'scripts/api-input-harness-contract.mjs',
                     'scripts/api-menu-harness-contract.mjs',
                     'scripts/api-menu-owned-signatures.mjs',
                     'scripts/api-paginator-tabbody-contract.mjs',
                     'scripts/api-select-modal-ownership-image.mjs',
                     'scripts/api-select-scroll-token-contract.mjs',
                     'scripts/api-select-viewport-contract.mjs',
                     'scripts/api-spinner-viewport-contract.mjs',
                     'scripts/api-tab-token-contract.mjs',
                     'scripts/api-tablink-viewport-contract.mjs',
                    ],
                    metadata_audit_paths,
                    [
                     'scripts/rc_acceptance.py',
                     'scripts/upstream-overlay-inherited-evidence.mjs',
                     'scripts/upstream-peer-collections-evidence.mjs',
                     'scripts/upstream-table-inherited-evidence.mjs',
                    ],
                    metadata_audit_paths,
                    [
                     'AGENTS.md',
                     'compatibility/library-package-metadata.json',
                     'projects/ngx-material-legacy/package.json',
                     'scripts/api-select-modal-ownership-image.mjs',
                     'scripts/pack-library.mjs',
                     'tests/test_release_metadata.py',
                    ],
                    [
                     'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/29a9ee69fbbaf16bf359b646055cbd60e538d177.json',
                     'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/d06d969c8c8abbb23f4dfda77cb329730583686a.json',
                     'compatibility/f10/disposition-ledger/evidence/main-current-build-and-modern-chip-boundaries-v1.json',
                     'compatibility/f10/disposition-ledger/evidence/main-current-datepicker-and-motion-boundaries-source-v1.json',
                     'compatibility/f10/disposition-ledger/evidence/main-current-dialog-select-overlay-source-boundaries-v1.json',
                     'compatibility/f10/disposition-ledger/evidence/main-current-legacy-module-boundaries-source-v1.json',
                     'compatibility/f10/disposition-ledger/evidence/main-current-table-and-sass-boundaries-source-v1.json',
                     'compatibility/f10/disposition-ledger/evidence/main-obsolete-platform-and-docs-scope-v1.json',
                     'compatibility/f10/disposition-ledger/ledger.json',
                    ],
                ]),
                (maintained_audit_repairs_ref,'main native ripple and migration audit repairs',[
                    [
                     'AGENTS.md',
                     'compatibility/migrate-legacy-cli-artifact.json',
                     'migration/README.md',
                     'migration/dist/ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz',
                     'migration/dist/package/bin/migrate-legacy.js',
                     'scripts/migrate-cli-bundle/bin-template.js',
                     'scripts/migrate-legacy-cli.mjs',
                     'scripts/migration-transaction.mjs',
                     'scripts/migration_transaction_admission.py',
                     'tests/test_migration_transaction.py',
                    ],
                    ['tests/test_migration_transaction.py'],
                    [
                     'scripts/browser-required-probe.js',
                     'scripts/ripple-delegation-lifetime-fixture.mjs',
                     'tests/ripple_delegation_fixture_subject.mjs',
                    ],
                    [
                     'compatibility/rc/main-browser-ripple-frame-startup-source-v1.json',
                     'scripts/browser-zone-source-successor.mjs',
                     'tests/browser_reference_independent_support.py',
                    ],
                    [
                     'compatibility/f10/disposition-ledger/evidence/main-current-build-and-fixture-source-v1.json',
                     'compatibility/f10/disposition-ledger/evidence/main-current-legacy-module-boundaries-source-v1.json',
                     'compatibility/f10/disposition-ledger/evidence/main-current-runtime-audit-reader-references-v1.json',
                     'compatibility/f10/disposition-ledger/evidence/main-current-table-and-sass-boundaries-source-v1.json',
                     'compatibility/f10/disposition-ledger/ledger.json',
                    ],
                ]),
                (maintained_archive_transport_ref,'main archive transport and release seal identities',[
                  [
                   'scripts/archive_run_closure.py',
                   'scripts/rc_acceptance.py',
                   'scripts/seal-draft-run.mjs',
                   'tests/test_archive_run_closure.py',
                   'tests/test_rc_acceptance.py',
                   'tests/test_rc_run_writer_and_sealer.py',
                  ],
                  [
                   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v33.json',
                   'scripts/inventory-rc-acceptance-source-successor.mjs',
                   'tests/inventory_rc_acceptance_successor_probe.mjs',
                  ],
                ]),
                (maintained_full_seal_fixture_ref,'main isolated full seal regression fixtures',[
                  [
                   'tests/test_rc_run_writer_and_sealer.py',
                   'tests/typeahead_sealer_fixture.py',
                  ],
                ]),
                (maintained_lazy_menu_ref,'main lazy Menu historical release source evidence',None),
                (maintained_menu_readers_ref,'main current Menu readers and documentation evidence',None),
                (maintained_typed_audit_ref,'main current retained audit scope evidence',None),
                (maintained_build_review_ref,'main current retained build review references',None),
                (maintained_sass_readers_ref,'main current Sass verification readers',None),
                (maintained_ordered_aggregate_ref,'main current ordered aggregate Sass source',None),
                (maintained_authored_roster_ref,'main current authored dependency roster reader',None),
                (browser_fault_worker_limits_ref,'main browser source worker limits',None),
                (dependency_lock_ref,'main dependency lock and inherited table evidence',None),
                (rc0_helper_overlay_ref,'main RC0 helper and Overlay inventory source',None),
                (owner_source_deadlines_ref,'main checker and browser source metadata deadlines',None),
                (inventory_owner_runtime_ref,'main inventory owner routing and helper transition',None),
                (inventory_git_launch_ref,'main inventory source Git launch',None),
                (retained_helper_readers_ref,'main retained helper source reader transitions',None),
                (helper_ci_readers_ref,'main helper CI source reader transitions',None),
                (historical_dialog_select_a11y_readers_ref,'main historical caller source reader transitions',None),
                (helper_runtime_budget_readers_ref,'main helper runtime budget source reader transitions',None),
                (inventory_ledger_control_ref,'main inventory owner ledger diagnostic source',None),
                (retained_local_timeout_readers_ref,'main standalone retained phase timeout reader transitions',None),
                (browser_checker_owner_readers_ref,'main browser and checker owner source reader transitions',None),
                (retained_autocomplete_landscape_readers_ref,'main retained Autocomplete landscape source reader transitions',None),
                (retained_disposition_readers_ref,'main retained disposition source reader transitions',None),
                (migration_animation_reexport_readers_ref,'main migration animation re-export source reader transitions',None),
                (package_output_readers_ref,'main package archive verification and draft output source',None),
                (cli_artifact_identity_readers_ref,'main canonical migration CLI archive source',None),
                (eligible_checker_readers_ref,'main reviewed eligible dependency checker source history',None),
                (retained_stage_program_readers_ref,'main current retained stage program sources',None),
                (live_ledger_projection_readers_ref,'main live ledger projection source history',None),
                (live_ledger_probe_readers_ref,'main live ledger owner probe source history',None),
                (packed_ledger_roster_readers_ref,'main packed ledger roster reader source history',None),
                (roster_planner_readers_ref,'main authored roster guard planner source history',None),
                (roster_comparison_readers_ref,'main current authored roster comparison source history',None),
                (retained_frame_comparison_readers_ref,'main retained historical ledger comparison source history',None),
                (cyph_api_artifact_readers_ref,'main Cyph schematic API artifact source history',None),
                (retained_selection_package_output_readers_ref,'main retained Selection package output source history',None),
                (browser_owner_reader_preflight_ref,'main browser owner reader preflight source history',None),
                (retained_validation_readers_ref,'main retained validation reader source history',None),
                (retained_selection_judgment_readers_ref,'main retained Selection judgment reader source history',None),
                (window_table_ssr_readers_ref,'main Window Table SSR proof source history',None),
                (api_token_identity_readers_ref,'main packed API token identity source history',None),
                (cross_spawn_lock_ref,'main reviewed dependency lock and inherited table evidence',None),
                (cross_spawn_retained_context_ref,'main retained build context after the reviewed dependency update',None),
                (upstream_source_review_readers_ref,'main individually requalified audit proof source',None),
                (canonical_git_relay_readers_ref,'main canonical ledger Git relay source history',None),
                (release_audit_readers_ref,'main product verification and release audit source history',None),
                (product_verification_stability_ref,'main product verification archive and Chromium startup source history',None),
                (browser_launcher_readers_ref,'main browser launcher reader source history',None),
                (browser_fault_memory_readers_ref,'main browser fault worker memory source history',None),
                (split_audit_evidence_readers_ref,'main split audit and retained evidence source history',None),
                (karma_dependency_readers_ref,'main Karma dependency reader source history',None),
                (source_preflight_read_order_ref,'main source preflight read order',None),
                (karma_source_review_readers_ref,'main source reviews for the Karma dependency change',None),
                (npm_pack_output_readers_ref,'main npm pack output compatibility source history',None),
                (retained_karma_pack_readers_ref,'main retained Karma and npm pack source history',None),
                (datepicker_audit_startup_ref,'main Datepicker audit browser startup retry source history',None),
                (rc_evidence_separation_ref,'main RC evidence separation source history',None),
                (sass_assertion_readers_ref,'main parallel Sass assertion source history',None),
                (audit_source_contracts_ref,'main upstream source fault audit source history',None),
                (audit_command_docs_ref,'main release audit command documentation source history',None),
                (runtime_coordinator_review_ref,'main retained runtime coordinator source history',None),
                (table_lock_reader_ref,'main inherited Table lockfile source history',None),
                (hosted_chromium_reader_ref,'main hosted Chromium sandbox source history',None),
                (hosted_browser_runtime_reader_ref,'main hosted browser runtime source history',None),
                (hosted_browser_auxiliary_reader_ref,'main hosted browser auxiliary source qualification',None),
                (pnpm_bootstrap_reader_ref,'main retained pnpm bootstrap source readers',None),
                (pnpm_bootstrap_table_reader_ref,'main retained Table pnpm bootstrap source readers',None),
                (hosted_browser_upstream_review_ref,'main hosted browser upstream review source history',None),
                (audit_report_retention_ref,'main audit report retention source history',None),
                (pseudo_checkbox_motion_reader_ref,'main pseudo-checkbox motion source history',None),
                (audit_routing_test_ref,'main audit routing test source history',[['tests/test_source_contract_regression_gate.py']]),
                (release_fixture_ref,'main release fixture and migration source history',None),
                (release_ci_ref,'main release helper CI source history',None),
                (release_checks_ref,'main release browser and source regression history',None),
            )
            main_source_frames = {
                maintained_lazy_menu_ref['path']: ('dd76d9bfb55a6e1d11f26742352ffdcb32b55e3e',
                    'cd3caf7ec32b28445119edccbc427c318cb62150', 417),
                maintained_menu_readers_ref['path']: ('c4a9fe854a4f009a619df1d3fa96e0eced511540',
                    '21b3a736a957ed94b1f5ebdb5c63d06e0038d293', 420),
                maintained_typed_audit_ref['path']: ('973b70af989d521fa5ba629a172abcd54f24b733',
                    'd7402faad7c217c60af4c05b8960913c97db783d', 421),
                maintained_build_review_ref['path']: ('37ac8149da07a0e4ac793c3c66619eee4eb230e8',
                    '349e3f4a40ac1c4817892d5d704b58058a3ebfde', 421),
                maintained_sass_readers_ref['path']: ('31754ab49113041c6f572af4f0c17d109e14f035',
                    '5b6bdef3183739f7d9b979a37010b9bd3a49fb72', 422),
                maintained_ordered_aggregate_ref['path']: ('35a61c5fcd8b2e39fb486956b1b2e3087e53c8d7',
                    '763540a676aae691424edb0cfb6f5544ed9847b4', 422),
                maintained_authored_roster_ref['path']: ('83a6ffab9865e15f8c74975902559cf934090f32',
                    '927157d23d6cdc0dc61cf895a2c18fb01b6783c7', 422),
                browser_fault_worker_limits_ref['path']: ('36887b4661100b603e61bd8274ba78dd891b4a8f',
                    '0277fa6f70cb6fd5e68cd3d58b8ab094f8a63221', 422),
                dependency_lock_ref['path']: ('90f8cc250c3fa44e0ad8747dc79b934096d894ef',
                    '92c2bead72e64f3295f9a81f69a81e224aa0ed02', 422),
                rc0_helper_overlay_ref['path']: ('28a7fcba398464bc6bcb762e13e0d6d9bdfb0e96',
                    '75e7af5c42b33a6cdbe78b458114e4c537a23482', 423),
                owner_source_deadlines_ref['path']: ('02bab791bf8e361b30b9cc385636fbdbfd93b04d',
                    'f4c1abd16e692c9baa6019f21e07846b4d6f67fb', 423),
                inventory_owner_runtime_ref['path']: ('7efe0636d612bf418a90a2e89fbb6c36853b1852',
                    'c6f1f337fa1bf06b03efcaa9a2f2999f9be8b989', 424),
                inventory_git_launch_ref['path']: ('9d1953c935299ecc6b9f64c3d1fd76e58e0d207a',
                    'ec1d34a576e0e38628612dd8ad3801f530ed430a', 425),
                retained_helper_readers_ref['path']: ('c192ceed4040eb36fe433daf9d6a3c511c895a55',
                    'aacb9e887a841fd9fd4480916d16757309802643', 430),
                helper_ci_readers_ref['path']: ('94d842ad2b53c3899048c6a35bd8db163a76d777',
                    '6ee7304a57cb180567d006e2094a166d20c58eaa', 433),
                historical_dialog_select_a11y_readers_ref['path']: ('5d53a885936b5840582891b9f13ed961ef390f1f',
                    '1a774b5aa752f8c05d9a30bf4bf115d62abaeabd', 433),
                helper_runtime_budget_readers_ref['path']: ('8ab6fc6870420dc551930143a42f4df0fdab0e85',
                    '2d0c283c175353d5ce30deadab1decf66a6b7a7b', 436),
                inventory_ledger_control_ref['path']: ('2f50ae00cca1227025d6b46733fcb3022e5a2931',
                    '3d44fefbf3291827b9fcda3c63bb5afa97fa72f8', 436),
                retained_local_timeout_readers_ref['path']: ('b94f0ba6c20ebd4e7550b39fd7a914a0691ad4bb',
                    'bb7142d212cf9b9853cfa415fa55b34ff6ec28d6', 438),
                browser_checker_owner_readers_ref['path']: ('261d82a0aee9a2bf86df2e80f27497f0097444b1',
                    '4df4fb6c3138088b30140cd19c38c2c54007cbeb', 443),
                retained_autocomplete_landscape_readers_ref['path']: ('31417b228009ae6f7eaa4275624355489fb8f0db',
                    'a208e58e297eafd5cc7ae28c9df60c8d8f733c8f', 443),
                retained_disposition_readers_ref['path']: ('cad4384d31a8f61938056ca7bf574f3a340d8ab7',
                    '14c526064ce7f3325a4c20e576fa34870811df1f', 443),
                migration_animation_reexport_readers_ref['path']: ('81674571484ee31409454b5329ad01a9369ac755',
                    '9ce21974286660e94fb3bd55dabe9d31ddac3fea', 443),
                package_output_readers_ref['path']: ('6c4aead3ae40ee2b09d0c846f18c1b6b9824dcda',
                    '1d8e8d384c445e498f8b522802c19ffcba648e0c', 448),
                cli_artifact_identity_readers_ref['path']: ('49ae840cec39cb33cb2d7915c07824ec16e0b5df',
                    '7481db2ca53f7aab36fdf11266f014434711a5dd', 448),
                eligible_checker_readers_ref['path']: ('0b4908a8ff781a26a9139017ea8322b7ccb74144',
                    'c880ca4d79fd24f51ad2014c098b5c7c5b967e2a', 448),
                retained_stage_program_readers_ref['path']: ('62cc6ff716c2942b0930bd73a848507ce28d2439',
                    'ffccb1f7483eb9647c889ee054bcba7d5bfd1fe7', 449),
                live_ledger_projection_readers_ref['path']: ('184451b64af5d12746b8d6d66681b1ba4adb8b68',
                    '3bd5730afa71a1f1af0fbe493ea10cac432c24ce', 449),
                live_ledger_probe_readers_ref['path']: ('169bdf6a0d87c28e4f3eae98b539f08f697a9d70',
                    '159f9b58e9778d72c069cee4681dfa62773780f6', 449),
                packed_ledger_roster_readers_ref['path']: ('07dbfec67774179b6724d1390673b5a40ae208c4',
                    '4f9fe4402ae05ca7d000243d2334897da6dfe010', 449),
                roster_planner_readers_ref['path']: ('31b4b1797c6f3596e732b16e332370059be7f4bd',
                    'e2c32744afbda6f65756a7ee4a1d087ef53dc5bc', 449),
                roster_comparison_readers_ref['path']: ('62cb4401566a26049093bc20891e282050e35c97',
                    '0f8e95e72252ab74a3c6eb2cd85186d0f21833d2', 449),
                retained_frame_comparison_readers_ref['path']: ('2882579baebded230daf4311fbce49b3fc1ce498',
                    '6e27938d6b65a3b5298c5938e773db3c7e988a53', 449),
                cyph_api_artifact_readers_ref['path']: ('84d38a760f6a64a1adf58c73210da2ba9f03a10a',
                    'd8635dae244a56cf65d2e87d0b2bbcd9a60b1284', 449),
                retained_selection_package_output_readers_ref['path']: ('f6262858d8569a4ac9f055fb68a8945a78ecd4b1',
                    'c1bbe3a7feed9a8182c5621db90558f601e32717', 449),
                browser_owner_reader_preflight_ref['path']: ('e8ccd6e9b2cb79387248c91c9729f5aa96823a30',
                    '47ca68411e3e8900d51b1076e83217af22664b38', 449),
                retained_validation_readers_ref['path']: ('bac135e392fecd8c77f116b11319ba845f9a2801',
                    '2628d832ada39b93334bfddac9ad0d2d0426950c', 450),
                retained_selection_judgment_readers_ref['path']: ('0e82e20b3c10146d71aacfbce56ac80171be97be',
                    '4dac5317870c23214d1047d50066540bdd6ff428', 450),
                window_table_ssr_readers_ref['path']: ('e4067aa5062bc9a91f374c9c6623580056ea05fb',
                    '5818592c9605ab872a39a195a09ab23d9eb3a601', 450),
                api_token_identity_readers_ref['path']: ('575fd523a813990a5e8a6185d87c1886e2f2f0bc',
                    '136ad352db17808e7e154bdab3b0659eebfadd7a', 450),
                cross_spawn_lock_ref['path']: ('05aa6c4293474cdf3b85dae774b566d169d78c9f',
                    'd780eec7b2fc4933e97d86836408ab65fb09b7c8', 450),
                cross_spawn_retained_context_ref['path']: ('99983e39142ab1846ebcc1a09f89acb351a5ef93',
                    '8d9433c667656f734ec77f8a58cb6d8d1bc2e455', 451),
                upstream_source_review_readers_ref['path']: ('cc113784417d6042e21b5da408b311713abbbe2b',
                    '1de56be6dc5d55661bd7695ef9a4bdaa5a9a5085', 451),
                canonical_git_relay_readers_ref['path']: ('de0f7e104bc44bf54cc06fa9e026cac8ad0fdafc',
                    '169c804a000d7a09e64c84c78263462dfc1b85d6', 451),
                release_audit_readers_ref['path']: ('b3ae1d195e7b6c476acdb27c2b1aec8305f7ffc2',
                    '89602a23cc697c1966be6adcc28dafafc3c60b5b', 451),
                product_verification_stability_ref['path']: ('55c31905d4f3e7880b8b1399305fb90a01754658',
                    'aadd8f90b1b87379ca1b263712fa0e2f1f5c320d', 451),
                browser_launcher_readers_ref['path']: ('d01dc3dfde69869d74945ce6b2c0bd33601212bb',
                    '3a759dc7c0c062d105b674cca0d33a0d2fbfe7f4', 451),
                browser_fault_memory_readers_ref['path']: ('db610f0089bc06094bc594f1e8ead5837e66b525',
                    '2552ef0dc1500772b04873af85e05b1c82089655', 451),
                split_audit_evidence_readers_ref['path']: ('15f50ff1dbf85a2facb64c1357c177adf0ba532e',
                    'fc4237c6efb092f05180b8a3e41358278b15a2a0', 453),
                karma_dependency_readers_ref['path']: ('a11316aea9918f7d343299a13147f6d3327b013a',
                    '4ae5667a3b9519a96d3e5725241fafd6302acbfd', 453),
                source_preflight_read_order_ref['path']: ('beea9bc4b18adc4c23a3b5cb83b51dc32baa0036',
                    '280e47a9b864837f1042d920512740354189fc4e', 453),
                karma_source_review_readers_ref['path']: ('73b42c8e5bf9f986af3ac2919df0e44078db52fe',
                    '45a854e1e1648164ca6a00ce4633e5d21813abf9', 453),
                npm_pack_output_readers_ref['path']: ('0d80304d97fbecba04567f54fda9275d8fee7ac9',
                    'd083abdf54c724544866b51f38ee4d1f16e9bb77', 453),
                retained_karma_pack_readers_ref['path']: ('8ba82baed963cc7eae6a30ff052d9f80928aba17',
                    '544a2d395f5ed882ae1af103a08827e33bf95573', 453),
                datepicker_audit_startup_ref['path']: ('4181ee122d5518051a1be9ae055b9f39e13bff46',
                    '6560a04a4148d598d9e02ef3d909bef0c6577263', 453),
                rc_evidence_separation_ref['path']: ('3986617c6d19b4c7ba81b1399019f8fbd8d4787d',
                    '9008809970cb40f3a0a2aabed6a7ecb254f3ba34', 453),
                sass_assertion_readers_ref['path']: ('2ab7d3ae9478148e8ad44fa8227529328a20b608',
                    '7a60a2aa2abd1a119db4206f77b181df778a6f83', 453),
                audit_source_contracts_ref['path']: ('13faa6f46fae472c72dd1502cfa78e19cb09197c',
                    'd68e2ffe997b7214d9cdd2c5a5a99322e016fa4a', 453),
                audit_command_docs_ref['path']: ('474595dd12c7abcdf90e2b8c57f978180f8a698a',
                    '6e256f77eebd522acfcc6f82c5738b37d5ce6fbe', 453),
                runtime_coordinator_review_ref['path']: ('aea75a55b27a1c5583a393c2c53bef0571b88069',
                    '0f1b7e996a18d74979dee93fc02ddaad496dea60', 453),
                table_lock_reader_ref['path']: ('1ed6158c69868b2738f0b228476d98d553df4801',
                    'd05a1c07f28fcf574707a859eea87ef12a652ba6', 453),
                hosted_chromium_reader_ref['path']: ('7a58d056a0154c6f024cd344d123724f0e815157',
                    '1e8b7778288570835698c8060fe366e83d831401', 455),
                hosted_browser_runtime_reader_ref['path']: ('deab32dd4fd15af8c4dc4cd2a1c974ff02a51940',
                    'c806177f4db21014208a652b0dae039e61957bdd', 462),
                hosted_browser_auxiliary_reader_ref['path']: ('f99b001005035b691eca526a890f00bc839a02cc',
                    '612906db29216234daeca0c3efa84fcdd19bcd09', 462),
                pnpm_bootstrap_reader_ref['path']: ('87ac0205e07bfb55a4faafab1ad198aec3aace52',
                    '93c887ba220717e1a2686b4e8b385d9b47f134b2', 463),
                pnpm_bootstrap_table_reader_ref['path']: ('0bdcb230752d54a9cadd085742855f6d5d6ca84c',
                    '0ef90f60b9e133580ffdd0cc9a3b9649fddd5bd0', 463),
                hosted_browser_upstream_review_ref['path']: ('bc93d291907fa154b454d39a869c6b3a78e93386',
                    '85808912b3a8f817dbebaeb6a7bac2f6d25ab83a', 463),
                audit_report_retention_ref['path']: ('59821247d685af39e3f8633e072aa7e5891d26a9',
                    '82f09fa7eac9fbb8daa17e46417be18fa74f68fe', 463),
                pseudo_checkbox_motion_reader_ref['path']: ('394f8408f8304751f5f797e7e799550955597c60',
                    '426a432f2020e504af4da6d8eaf60119b8ce3ee2', 463),
                release_fixture_ref['path']: ('f35c17a7922990cd0190a406b620cb61e791e210',
                    '4566e96cbc32fb22b56a02a6328663f2341ff79f', 463),
                release_ci_ref['path']: ('2783f849cd3e8666271a554ab5c0200f508a9032',
                    '89bd0b841d9b8aaa1d4c3e20d99dd6b0fe4a76da', 463),
                release_checks_ref['path']: ('83bfed870023eb1e3b6ad3689e0d1a923423c590',
                    'b3b5b470dfd2672bde8aaa6250c0ffa42151db1d', 463),
            }
            additions = {

                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v33.json',
                'compatibility/rc/main-browser-ripple-frame-startup-source-v1.json',
                'tests/material16_source_reference.py',
                'tests/retained_source_checkout.py',
                'tests/autocomplete_selection_state_fixture_imports.mjs',
                'compatibility/rc/main-retained-selection-metadata-context-v2.json',
                'compatibility/rc/main-retained-selection-metadata-context-v3.json',
                'compatibility/rc/main-retained-landscape-current-prototype-v2.json.gz',
                'compatibility/rc/main-retained-selection-metadata-context-v4.json',
                'compatibility/rc/main-retained-selection-metadata-context-v5.json',
                'tests/upstream/autocomplete-empty-selection-retained-source.mjs',
                'compatibility/rc/a11y-caller-current-source-continuation-main-v4.json',
                'compatibility/rc/a11y-caller-public-types-current-main-v4.json',
                'compatibility/rc/a11y-caller-current-source-review-main-v4.json',
                'compatibility/rc/a11y-caller-runtime-current-main-v4.json',
                'compatibility/rc/component-config-caller-current-main-v4.json',
                'compatibility/rc/component-config-caller-public-types-main-live-v4.json',
                'compatibility/rc/component-config-caller-public-runtime-main-live-v4.json',
                'compatibility/f10/authored-use-reviews/component-config-callers-current-main-v4.json',
                'compatibility/rc/component-config-caller-owned-main-live-v4.json',
                'compatibility/f10/disposition-ledger/evidence/main-retained-typography-and-test-scope-review-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-retained-radio-table-stepper-review-v1.json',
                'tests/sass_private_card_fixture.py','tests/sass_private_card_original.json',
                'scripts/source-reader-preflight.mjs',
                'compatibility/rc/main-current-live-audit-select-guard-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-cdk-spec-scope-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-bootstrap-current-fixture-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-material-spec-scope-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-cdk-scroll-bidi-and-tooltip-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-owned-form-field-original-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-historical-runtime-roster-v4.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-cdk-viewport-native-boundary-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-sort-focused-disable-rc0-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-tree-and-typeahead-review-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-key-manager-signals-current-v2.json',
                'scripts/input-inherited-native-run.mjs',
                'testing/input-inherited/assertions.mjs',
                'testing/input-inherited/consumer.mjs',
                'compatibility/f10/disposition-ledger/evidence/main-input-inherited-current-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-audit-proof-bindings-v1.json',
                'compatibility/rc/window-table-ssr-inherited-scope-main-v2.json',
                'scripts/upstream-input-inherited-evidence.mjs',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v31.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v32.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v30.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-overlay-initialization-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v7.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v29.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-peer-implementation-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-overlay-configuration-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-datepicker-navigation-and-forms-current-v1.json',
                'compatibility/rc/datepicker-inherited-original-patches/29a8a2fddcc67ac82fbc9c6d744959945f5ae139.diff',
                'compatibility/rc/datepicker-inherited-original-patches/3665b433ea3c30c0ad612ee717cde67d5b73e103.diff',
                'compatibility/rc/datepicker-inherited-original-patches/4cc5880d42eacf4d0793e2f84d925f4b7cabd29e.diff',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v28.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-announcement-and-identity-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-datepicker-header-labels-current-v1.json',
                'compatibility/rc/datepicker-inherited-original-patches/8010c7cde8e05661a978023dfd3c8c01a2861f97.diff',
                'compatibility/rc/datepicker-inherited-original-patches/9c018d16fd0f7cf0c9fe64fc8e398ba38a3d6926.diff',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v27.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-legacy-interaction-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-overlay-lifecycle-current-v2.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v26.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-table-scheduler-and-icon-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-form-initialization-and-focus-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-theme-system-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-overlay-module-and-native-scroll-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v6.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v25.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-native-date-and-document-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-typed-harness-and-tab-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-peer-service-provider-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-datepicker-and-motion-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-table-virtual-assembly-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v5.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v24.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-combobox-modal-and-dialog-focus-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-table-fixed-layout-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-standalone-and-outline-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-peer-factory-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-superseded-overlay-placement-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v5.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v23.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-component-initialization-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v4.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v22.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-companion-widget-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-table-and-sass-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v2.json',
                'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v3.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v21.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v20.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-legacy-module-boundaries-source-v1.json',
                'compatibility/rc/main-current-radio-after-sort-frozen-roster-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-chip-lifecycle-native-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-sass-token-migration-source-v1.json',
                'compatibility/f10/authored-use-reviews/radio-after-sort-readme-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v2.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v18.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-companion-and-owned-theme-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-initialization-and-dialog-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-overlay-motion-and-core-style-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-id-and-constructor-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-m2-system-token-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-style-and-token-boundaries-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-components-and-theme-boundaries-source-v1.json',
                'testing/peer-interactive-styles/input-wheel.mjs',
                'compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v3.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v19.json',
                'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v4.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v17.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-ripple-tabs-and-form-field-geometry-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-tab-and-menu-lifecycle-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-owned-lifecycle-and-attributes-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-table-viewport-opt-out-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-table-virtual-scroll-scope-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-panel-offset-and-input-search-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v3.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v16.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-owned-style-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-build-and-modern-chip-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-form-descriptions-and-modal-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v3.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v15.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-small-typed-and-style-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-retained-aria-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-forms-portal-select-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-window-table-ssr-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-select-packed-modal-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-dialog-select-overlay-source-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-owned-package-boundaries-v2.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-menu-contextual-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-select-dialog-contextual-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-autocomplete-contextual-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-ripple-replay-audit-reader-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-runtime-audit-reader-references-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-content-observer-sort-checker-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-input-chip-tooltip-and-accordion-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-autocomplete-and-select-fixture-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-historical-fixture-decisions-v2.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-retained-mixed-fixture-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-peer-async-and-overlay-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-example-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-retained-navigation-scheduler-boundaries-v1.json',
                'compatibility/rc/sort-focused-disable-main-rc0-exception.json',
                'scripts/sort-focused-disable-release-exception.mjs',
                'tests/sort-focused-disable-release-exception.test.mjs',
                'scripts/sort-focused-disable-native-run.mjs',
                'scripts/upstream-sort-focused-disable-evidence.mjs',
                'testing/sort-focused-disable/consumer.mjs',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v14.json',
                'compatibility/rc/main-bootstrap-current-reviewed-source-bindings-v1.json',
                'tests/bootstrap_current_source_binding_probe.mjs',
                'compatibility/rc/datepicker-inherited-original-patches/b9fedfe9f900111d749262b2e25cc2fff8aac01f.diff',
                'compatibility/rc/datepicker-inherited-original-patches/e8d009fe9a888ec6c1a61cc3dae69b2eaa239cd5.diff',
                'compatibility/rc/datepicker-inherited-original-patches/f15a9395a89b00b74a973f65f3c323d56462879a.diff',
                'compatibility/f10/disposition-ledger/evidence/main-datepicker-accessibility-current-v1.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v13.json',
                'compatibility/f10/disposition-ledger/evidence/main-companion-documentation-and-package-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-retired-platform-portal-and-peer-menu-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-nonretained-companion-spec-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-ordinary-select-package-boundary-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-nonretained-peer-spec-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-obsolete-platform-and-docs-scope-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1-select-current-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2-select-current-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1-collections-checker-v1-select-generated-progress-current-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2-collections-progress-csp-v1-select-generated-progress-current-v1.json',
                *api_dialog_inert_additions, *select_modal_additions,
                select_modal_authored_review, select_modal_source_review, radio_readme_review,
                select_modal_frozen_roster,
                'compatibility/f10/disposition-ledger/evidence/main-current-owned-input-and-form-field-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-unowned-peer-scheduler-source-v1.json',
                'compatibility/rc/packed-upstream-source-chip-lifecycle-main-current-v4.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-retained-historical-roster-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-core-sass-legacy-boundaries-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-retained-wrapper-source-v1.json',
                'compatibility/rc/main-current-slider-source-continuation-v4.json',
                'compatibility/rc/main-retained-chip-exclusion-reports-v5.json',
                'compatibility/rc/main-retained-modern-chip-source-v5.json',
                trackby_review, trackby_readme_review, table_data_source_review,
                *current_runtime_reviews,
                *peer_collections_additions, peer_collections_readers_ref['path'],
                *runtime_tool_reviews,
                'compatibility/rc/main-retained-chip-exclusion-reports-v4.json','compatibility/rc/main-retained-modern-chip-source-v4.json',
                'compatibility/rc/main-current-slider-source-continuation-v3.json',
                'compatibility/f10/disposition-ledger/evidence/main-overlay-lifecycle-current-v1.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v11.json',
                'scripts/overlay-lifecycle-native-run.mjs','scripts/upstream-overlay-lifecycle-evidence.mjs',
                'testing/overlay-inherited/lifecycle-assertions.mjs','testing/overlay-inherited/lifecycle-consumer.mjs',
                'compatibility/rc/main-current-dialog-inert-sass-source-v1.json',
                'compatibility/rc/main-current-dialog-inert-sass-programs-v1.json',
                'scripts/dialog-focus-finite-source-v7.mjs', 'scripts/dialog_focus_finite_source_successor_v7.py',
                'compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v2.json',
                'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v2.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v10.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v9.json',
                'compatibility/f10/authored-use-reviews/dialog-inert-focus-current-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v1.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v8.json',
                'scripts/peer-interactive-style-native-run.mjs',
                'scripts/upstream-peer-interactive-style-evidence.mjs',
                'testing/peer-interactive-styles/consumer.ts',
                'testing/peer-interactive-styles/contracts.mjs',
                'testing/peer-interactive-styles/observe.mjs',
                'testing/peer-interactive-styles/theme.scss',
                'compatibility/f10/disposition-ledger/evidence/main-datepicker-touch-styles-current-v1.json',
                'compatibility/rc/datepicker-inherited-original-patches/9a247a8da23f2c9d5ed03c68d21659f814ae29c6.diff',
                'compatibility/rc/datepicker-inherited-original-patches/bc7b351a4fd9354553411f5ca1f95acb7d93ec0b.diff',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v7.json',
                'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v1.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v6.json',
                'scripts/table-sticky-layout-native-run.mjs',
                'scripts/upstream-table-sticky-layout-evidence.mjs',
                'testing/table-sticky-layout/assertions.mjs', 'testing/table-sticky-layout/consumer.mjs',

                'compatibility/rc/main-current-datepicker-tree-readers-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-tree-roving-focus-current-v1.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v5.json',
                'scripts/tree-roving-focus-native-run.mjs',
                'scripts/upstream-tree-roving-focus-evidence.mjs',
                'testing/tree-roving-focus/assertions.mjs', 'testing/tree-roving-focus/consumer.mjs',
                'compatibility/rc/main-current-dialog-historical-sass-source-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v1.json',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v4.json',
                'scripts/focus-traps-native-run.mjs','scripts/upstream-focus-traps-evidence.mjs',
                'testing/focus-traps/assertions.mjs','testing/focus-traps/consumer.mjs',
                'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v3.json',
                'compatibility/f10/disposition-ledger/evidence/main-key-manager-signals-current-v1.json',
                'scripts/key-manager-native-run.mjs',
                'scripts/upstream-key-manager-signals-evidence.mjs',
                'testing/key-manager-inherited/assertions.mjs',
                'testing/key-manager-inherited/consumer.mjs',
                'testing/key-manager-inherited/public-types.mts',
                'compatibility/f10/disposition-ledger/evidence/main-table-cell-roles-current-v1.json',
                'scripts/table-cell-roles-native-run.mjs',
                'scripts/upstream-table-cell-roles-evidence.mjs',
                'testing/table-cell-roles/assertions.mjs',
                'testing/table-cell-roles/consumer.mjs',
                'compatibility/f10/disposition-ledger/evidence/main-table-cell-role-v1/1fe1f69303780c11c07ff84313f5fdc10440d55b.json',
                'compatibility/f10/disposition-ledger/evidence/main-portal-lifecycle-current-v1.json',
                'scripts/portal-lifecycle-native-run.mjs',
                'scripts/upstream-portal-lifecycle-evidence.mjs',
                'testing/portal-inherited/lifecycle-assertions.mjs',
                'testing/portal-inherited/lifecycle-consumer.mjs',
                'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v1.json',
                'scripts/overlay-structure-native-run.mjs',
                'scripts/upstream-overlay-structure-evidence.mjs',
                'testing/overlay-inherited/structure-assertions.mjs',
                'testing/overlay-inherited/structure-consumer.mjs',
                'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/20ac2b2bd8bf551c6efccd149c21280df18cc31b.json',
                'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/28f2763f96427239514b03a87ad6543c7bf1ce98.json',
                'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/3f7d2778fb0cae09a49802102ad6c994984ddb93.json',
                'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/7bb0a82a434c40d01a0d1aa35bcddaa3f725eccb.json',
                'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/9a96db32338dc13407b58ebb29de0a67db34cc52.json',
                'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/b77d37aa7034e335bae2a6329c86b07dc2576261.json',
                'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/f6e85844a0f5c033763b30276bf5525e8330417a.json',
                'compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/4d0719a6a0d0472ee1729750100167d9941b1641.json',
                'compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/99b33120e774768467120b77703ee4fb9d98d411.json',
                'compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/f2cf22987220ac087c665524708fd95f5da15119.json',
                'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/4697d8e18046540ed7b632bc8c94c74d980d7e02.json',
                'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/4f518f9fffd1c85cddef9d573ae7bbda4981f7cb.json',
                'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/556bcc3b0ff85bc47fe3727ae90a66b8c6f25348.json',
                'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/8b2b944c88c59e58618c30d4722f154972debac4.json',
                'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/a028b5d8421f1e0094381f30c37f8ec3c02e2c46.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/203c1737eb6853c2e1b92afc8ed5f2756d5484de.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/2fabce590f1d6ab2e8773207c906e13d8fa806f1.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/3dfe50aefeb3561b1992d186302db9af380aab07.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/458a17ba4680cc4ed90965f2a71f655699f2bc11.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/4d67427cef1442f2c66feb821a2f2cf20a01001b.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/55b7ba0814863765f42e079dd72ba0313087fc3e.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/623030b50df52162e4a5c931b6d12226c44a4897.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/6d27e0405150855dc5027ebccf356951af2f7c6f.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/8b821cbe346885ab128293aa93811e12884e8605.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/918b6254385ef35c6d95621f6c0c04f294974710.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/951f37e6564c5d0701acdad992b0e0ca23b99882.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/ea76df6040bf648679d2e2d91608b29ad10deb55.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/0eb901277742e23a0528342252051b8e007a7615.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/4620df14f77d807fe444a11045e61e8de28b4c9b.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/4fa46bccc99e33096d245334b26818edbd6423c3.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/a44b34794b129ba127206f7cf74c7c0a8a54be88.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/eb8e998c6967a29a09531771f908c7fc3fcffaae.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/777d1d295aaa8bc6e47a7c76e8fe9246ed30db2e.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/b9d4048c5ff14bbad260fff5e635785233d9c294.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/c5213fd3ef4202e9a6896be0f9202bbba78bde6b.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/d2836227bac16debda752c60e770478b20741eb0.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/d6aed804460d4b75082d7d04e051f2cae9b4f8f6.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/59c8bb9a14c61c3932d6701994366f05ef719a91.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/6b2f03be33ed0b2fc3329a14217f18e7a8590b31.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/8fb5b6b413f7a80d41d3052b7c4703451767d1f1.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/a6582b51082955cec4c61f04d1407ff02c749c88.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/d27f79357786e6d0b67d3895cb6e79135954ac11.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/f67ffa5c0f3c45ca4ce1661b8be6356dd615feed.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/867cee73273760c10945af16257e457945068668.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/8eae1621b8eb389bac4d702c85a8620d4e3d12ff.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/9d48ab30d8f3a8a39aedce56cac100724258089b.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/a2906ddf36de4897b839df46941e59f3c0e0d727.json',
                'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/29a9ee69fbbaf16bf359b646055cbd60e538d177.json',
                'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/7555b772fe5b954e652c163347a1bdfe9df2ee54.json',
                'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/af065e8fe892e55a9ac0f9f747df003351f7ebf4.json',
                'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/d06d969c8c8abbb23f4dfda77cb329730583686a.json',
                'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/eb4e07d8a84fd16e26fdb81a63154ae0e29a01ea.json',
                'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/2259c7b4c7810eacbaaeafff116faa6f0fa47ea3.json',
                'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/232b9fc59535c5f04aaf16e07589e593395df4c1.json',
                'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/3d89dfc3e9db1bc3acf168e517611ec2ac4ef121.json',
                'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/65c9b5ec76982cdb16cd92c17a9d7c747549760c.json',
                'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/6bdd8ae09748821e2050daeab1318b08d7f3c92a.json',
                'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/7d25138f580193f3cf0e09ef2d35659466750a75.json',
                'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/814ff1a25a5cb0bfeead32903ea8a23c70bf50da.json',
                'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/a7fce5e2c39110dca64ed5f9d68f145308d4d990.json',
                'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/f7da3f2eb42705a3ff4297bea95d0cda3c78e6f8.json',
                'compatibility/f10/disposition-ledger/evidence/main-portal-retired-aliases-v1/03c5d34dbd684a37a608cf9d33e20c293163919c.json',
                'compatibility/f10/disposition-ledger/evidence/main-portal-retired-aliases-v1/11599f808f823b38e7c3eca99fb5bbf1b48ad922.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-tab-completion-behavior-v2.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-historical-runtime-roster-v3.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-owned-style-behavior-v2.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-packed-behavior-source-v2.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2.json',
                'compatibility/rc/main-retained-chip-exclusion-reports-v3.json',
                'compatibility/rc/main-retained-modern-chip-source-v3.json',
                'compatibility/rc/packed-upstream-source-chip-lifecycle-main-current-v3.json',
                'compatibility/rc/main-current-slider-source-continuation-v2.json',
                'compatibility/rc/packed-upstream-source-slider-destroy-main-current-v3.json',
                'compatibility/rc/packed-upstream-source-slider-input-main-current-v3.json',
                'compatibility/rc/main-current-authored-role-review-source-v1.json',
                'compatibility/rc/current-inventory-historical-repair-source-v9.json',
                'compatibility/rc/historical-repair-a11y-caller-current-source-v3.json',
                'compatibility/rc/main-current-dialog-density-source-v1.json',
                'tests/browser-required-chromium-transport.mjs',
                'compatibility/rc/main-browser-chromium-transport-source-v1.json',
                'compatibility/rc/main-browser-release-session-source-v1.json',
                'compatibility/rc/qualification/api-package-documentation-v1.json','scripts/api-package-documentation-image.mjs',
                'compatibility/rc/current-main-form-field-label-lifetime-source-v1.json',
                'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-1.gz',
                'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-2.gz',
                'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-3.gz',
                'compatibility/rc/qualification/api-form-field-label-lifetime-v1/transition.json',
                'scripts/api-form-field-label-lifetime-image.mjs',
                'compatibility/rc/current-main-form-field-label-lifetime-input-spec-v1.json',
                'compatibility/rc/historical-repair-form-field-label-lifetime-retirement-source-v1.json',
                'compatibility/rc/current-inventory-historical-repair-source-v8.json',
                'compatibility/rc/main-sass-form-field-label-current-runtime-source-v1.json',
                'compatibility/rc/main-current-retained-and-sass-programs-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-current-peer-fixture-contexts-v1.json',
                'compatibility/rc/datepicker-range-end-main-rc0-exception.json',
                'scripts/datepicker-range-end-release-exception.mjs',
                'tests/datepicker-range-end-release-exception.test.mjs',
                'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1.json',
                'compatibility/f10/disposition-ledger/evidence/main-legacy-dialog-aria-disabled-v1.json',
                'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-1.gz',
                'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-2.gz',
                'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-3.gz',
                'compatibility/rc/qualification/api-dialog-close-aria-v1/transition.json',
                'scripts/api-dialog-close-aria-image.mjs',
                'compatibility/f10/authored-use-reviews/main-current-dialog-form-field-radio-v1.json',
                'compatibility/rc/main-current-authored-use-roster-source-v1.json'}
            env = dict(PATH=os.environ['PATH'],GIT_NO_LAZY_FETCH='1',GIT_NO_REPLACE_OBJECTS='1',GIT_TERMINAL_PROMPT='0')
            def browser_git(*args):
                return subprocess.check_output(['git','--no-replace-objects',*args],cwd=self.root,env=env,text=True).strip()
            frames = {}
            previous_ref = previous_tip = None
            for ref, role, paths in verifier_packets:
                browser_tools = json.loads(self._member(ref))
                assert browser_tools['schema_version'] == 1 and browser_tools['line'] == 'main'
                assert browser_tools['role'] == role and browser_tools.get('previous') == previous_ref
                assert browser_tools['source_scope_only'] is True and browser_tools['artifact_or_audit_admission_granted'] is False
                main_source = main_source_frames.get(ref['path'])
                if main_source is not None:
                    base, tip, bound = main_source
                    assert browser_tools['source_base'] == base and browser_tools['source_tip'] == tip
                    assert browser_tools['steps'][0]['parent'] == base
                    assert [step['commit'] for step in browser_tools['steps']] == browser_git(
                        'rev-list','--first-parent','--reverse',base+'..'+tip).splitlines()
                    assert browser_tools['inventory_bound_inputs'] == bound
                else:
                    assert [[row['path'] for row in step['updates']] for step in browser_tools['steps']] == paths
                preceding = browser_tools['steps'][0]['parent']
                if previous_tip:
                    browser_git('merge-base','--is-ancestor',previous_tip,preceding)
                for step in browser_tools['steps']:
                    parent, commit, updates = (step[key] for key in ('parent','commit','updates'))
                    assert parent == preceding
                    assert browser_git('rev-list','--parents','-n','1',commit).split() == [commit,parent]
                    browser_git('merge-base','--is-ancestor',commit,'HEAD')
                    assert browser_git('diff','--name-only','--no-renames',parent,commit).splitlines() == [
                        row['path'] for row in updates]
                    for update in updates:
                        path, before, after = (update[key] for key in ('path','before','after'))
                        assert after['path'] == path
                        revisions = (commit,) if before is None else (parent,commit)
                        source = _git_images(self.root,[dict(commit=revision,path=path) for revision in revisions])
                        current = source[commit,path]
                        _matches(current,after)
                        frame = frames.get(path)
                        if before is None:
                            assert (main_source is not None or path in additions) and frame is None
                            assert not browser_git('ls-tree','--name-only',parent,'--',path)
                            frames[path] = (None,after,None,current,parent,[commit],{})
                        else:
                            assert before['path'] == path and (path not in additions or frame is not None)
                            old = source[parent,path]
                            _matches(old,before)
                            if frame is None:
                                frames[path] = (before,after,old,current,parent,[commit],
                                    {before['sha256']:(before,old,parent)})
                            else:
                                first, prior, initial, prior_image, base, commits, comparisons = frame
                                assert before == prior and old == prior_image
                                if first is None:
                                    first, initial = before, old
                                comparisons[before['sha256']] = (before,old,parent)
                                frames[path] = (first,after,initial,current,base,[*commits,commit],comparisons)
                    preceding = commit
                previous_tip = preceding
                previous_ref = ref
            private_npm_refresh_helpers = {
                'scripts/eligible-dependency-checker-source.mjs': (
                    'bf6d08a2b40f1326e4b112107931b1573c59a37504faf60dfec9feec1ea0cdc2', 13758),
                'scripts/eligible_dependency_checker_source.py': (
                    'c2cf855c575f79a548a93a8c98cc03db793a8f9f442e50afa8f96af3b153d1a3', 13442),
            }
            helper_bytes = {path: self._member(dict(path=path, sha256=digest, bytes=size))
                            for path, (digest, size) in private_npm_refresh_helpers.items()}
            checker_helper = helper_bytes['scripts/eligible_dependency_checker_source.py']
            namespace = {}
            exec(compile(checker_helper,'scripts/eligible_dependency_checker_source.py','exec'),namespace)

            def checker_blob(commit, member):
                return _git_images(self.root,[dict(commit=commit,path=member)])[commit,member]

            bootstrap = _pnpm_bootstrap_transition(browser_git, checker_blob,
                json.loads(self._member(PNPM_BOOTSTRAP_INPUTS)))
            if bootstrap:
                pnpm_bootstrap, bootstrap_refs = bootstrap
                for ref in bootstrap_refs.values():
                    self._member(ref)
            source_paths = ('scripts/check-dependency-eligibility.py', 'chainman.toml',
                            'pnpm-lock.yaml', 'pnpm-workspace.yaml', *private_npm_refresh_helpers)
            # The final replay refresh can only replace the source frame and its
            # one registry digest. Reconstruct both images independently.
            replay_base = '4b839bf8e59c334894afb70bfa1b7b2ffa994170'
            registry = 'compatibility/rc/historical-source-replay-inputs.json'
            verifier = 'scripts/historical-source-replay.mjs'
            replay_paths = [registry, verifier]
            reader_paths = ['scripts/current-sass-tool-references.mjs', 'scripts/current_sass_tool_references.py']
            seal, next_seal, latest_seal, control_seal, role_seal = browser_git('log', '--format=%H', '--reverse', replay_base+'..HEAD', '--', *replay_paths).splitlines()
            reader = browser_git('rev-parse', seal+'^')
            for parent, commit, paths in [(replay_base, reader, reader_paths), (reader, seal, replay_paths)]:
                assert browser_git('rev-list','--parents','-n','1',commit) == commit+' '+parent
                assert browser_git('diff','--name-only','--no-renames',parent,commit).splitlines() == paths
            listing = subprocess.check_output(['git','--no-replace-objects','ls-tree','-rz',reader],cwd=self.root,env=env)
            original_registry = checker_blob(replay_base, registry)
            replay_data = json.loads(original_registry)
            replay_parent = browser_git('rev-parse',replay_base+'^')
            assert replay_data['current_frame']['commit'] == replay_parent
            replay_data['current_frame'] = dict(commit=reader, tree=browser_git('rev-parse',reader+'^{tree}'),
                tree_listing_sha256=hashlib.sha256(listing).hexdigest(), members=listing.count(b'\0'))
            updated_registry = (json.dumps(replay_data,ensure_ascii=False,indent=2)+'\n').encode()
            original_program = checker_blob(replay_base,verifier)
            original_pin = hashlib.sha256(original_registry).hexdigest().encode()
            assert original_program.count(original_pin) == 1
            updated_program = original_program.replace(original_pin,hashlib.sha256(updated_registry).hexdigest().encode())
            for path, updated in [(registry, updated_registry), (verifier, updated_program)]:
                before, after, old, current, base, commits, comparisons = frames[path]
                assert current == checker_blob(replay_parent,path)
                assert updated == checker_blob(seal,path)
                for commit, parent, image in [(replay_base,replay_parent,checker_blob(replay_base,path)),(seal,reader,updated)]:
                    comparisons[after['sha256']] = (after,current,parent)
                    after = dict(path=path,sha256=hashlib.sha256(image).hexdigest(),bytes=len(image))
                    current = image
                    commits.append(commit)
                frames[path] = (before,after,old,current,base,commits,comparisons)
            assert seal == '7632899715a8cf2a49b1c7a3c82485961fcd9513'
            owners = '82d732f268b9b287f9e7c5246fe0f448b9bf0e6c'
            owner_paths = ['scripts/current-authored-roster-source.mjs', 'scripts/tabs-finite-source-successor.mjs']
            next_reader = browser_git('rev-parse',next_seal+'^')
            for parent, commit, paths in [(seal,owners,owner_paths),(owners,next_reader,reader_paths),(next_reader,next_seal,replay_paths)]:
                assert browser_git('rev-list','--parents','-n','1',commit) == commit+' '+parent
                assert browser_git('diff','--name-only','--no-renames',parent,commit).splitlines() == paths
            listing = subprocess.check_output(['git','--no-replace-objects','ls-tree','-rz',next_reader],cwd=self.root,env=env)
            replay_data['current_frame'] = dict(commit=next_reader, tree=browser_git('rev-parse',next_reader+'^{tree}'),
                tree_listing_sha256=hashlib.sha256(listing).hexdigest(), members=listing.count(b'\0'))
            next_registry = (json.dumps(replay_data,ensure_ascii=False,indent=2)+'\n').encode()
            next_program = updated_program.replace(hashlib.sha256(updated_registry).hexdigest().encode(),
                hashlib.sha256(next_registry).hexdigest().encode())
            for path,parent,commit,image in [
                *((path,seal,owners,checker_blob(owners,path)) for path in owner_paths),
                (registry,next_reader,next_seal,next_registry),(verifier,next_reader,next_seal,next_program)]:
                prior = checker_blob(parent,path)
                assert checker_blob(commit,path) == image
                ref = dict(path=path,sha256=hashlib.sha256(prior).hexdigest(),bytes=len(prior))
                before,after,old,current,base,commits,comparisons = frames.get(path,(ref,ref,prior,prior,parent,[],{}))
                assert after == ref and current == prior
                comparisons[ref['sha256']] = (ref,prior,parent)
                after = dict(path=path,sha256=hashlib.sha256(image).hexdigest(),bytes=len(image))
                frames[path] = (before,after,old,image,base,[*commits,commit],comparisons)
            assert next_seal == '287aa5020412942c526cd8098c924b84caccd3b2'
            reviewed = '7cc9a84219a5b1ace74bba13aa856683c6f34417'
            latest_reader = browser_git('rev-parse', latest_seal+'^')
            browser_git('merge-base', '--is-ancestor', next_seal, reviewed)
            for parent, commit, paths in [(reviewed, latest_reader, reader_paths), (latest_reader, latest_seal, replay_paths)]:
                assert browser_git('rev-list','--parents','-n','1',commit) == commit+' '+parent
                assert browser_git('diff','--name-only','--no-renames',parent,commit).splitlines() == paths
            listing = subprocess.check_output(['git','--no-replace-objects','ls-tree','-rz',latest_reader],cwd=self.root,env=env)
            replay_data['current_frame'] = dict(commit=latest_reader, tree=browser_git('rev-parse',latest_reader+'^{tree}'),
                tree_listing_sha256=hashlib.sha256(listing).hexdigest(), members=listing.count(b'\0'))
            latest_registry = (json.dumps(replay_data,ensure_ascii=False,indent=2)+'\n').encode()
            latest_program = next_program.replace(hashlib.sha256(next_registry).hexdigest().encode(),
                hashlib.sha256(latest_registry).hexdigest().encode())
            def extend_reader(path, parent, commit, image):
                prior = checker_blob(parent,path)
                assert checker_blob(commit,path) == image
                ref = dict(path=path,sha256=hashlib.sha256(prior).hexdigest(),bytes=len(prior))
                before,after,old,current,base,commits,comparisons = frames.get(path,(ref,ref,prior,prior,parent,[],{}))
                assert after == ref and current == prior
                comparisons[ref['sha256']] = (ref,prior,parent)
                after = dict(path=path,sha256=hashlib.sha256(image).hexdigest(),bytes=len(image))
                frames[path] = (before,after,old,image,base,[*commits,commit],comparisons)
            for path in [
                'scripts/retained-selection-metadata-context.mjs','scripts/retained-landscape-program-source.mjs',
                'scripts/prepare-bidi-physical-epoch.mjs','tests/test_prepare_bidi_physical_epoch.py','scripts/api-pseudo-checkbox-motion-image.mjs',
                'scripts/current-inventory-source-subject.mjs','scripts/authored-use-inventory.mjs',
                'scripts/migrate-cli-bundle/bin-template.js','scripts/migrate-cli-bundle/package-README.md',
                'scripts/migrate-legacy-cli.mjs',
                'compatibility/migrate-legacy-cli-artifact.json',
                'migration/dist/ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz',
                'migration/dist/package/README.md',
                'migration/dist/package/bin/migrate-legacy.js',
                'migration/dist/package/lib/sass-rewrite.js',
                'migration/dist/package/lib/ts-rewrite.js',
                'projects/ngx-material-legacy/schematics/migrate-legacy/sass-rewrite.js',
                'projects/ngx-material-legacy/schematics/migrate-legacy/ts-rewrite.js',
            ]:
                revisions = browser_git('log','--format=%H','--reverse',next_seal+'..'+reviewed,'--',path).splitlines()
                assert revisions
                for revision in revisions:
                    extend_reader(path, browser_git('rev-parse',revision+'^'), revision, checker_blob(revision,path))
            extend_reader(registry, latest_reader, latest_seal, latest_registry)
            extend_reader(verifier, latest_reader, latest_seal, latest_program)

            # Bind only the named pointer and fixture transitions before replay.
            assert latest_seal == '656409dc465f24ab15d09149ddf6480b78b25254'
            controls = '4eace4747dd2edb8b27850b95bbdec6cd905800b'
            control_reader = browser_git('rev-parse', control_seal+'^')
            browser_git('merge-base', '--is-ancestor', latest_seal, controls)
            for parent, commit, paths in [(controls, control_reader, reader_paths), (control_reader, control_seal, replay_paths)]:
                assert browser_git('rev-list','--parents','-n','1',commit) == commit+' '+parent
                assert browser_git('diff','--name-only','--no-renames',parent,commit).splitlines() == paths
            listing = subprocess.check_output(['git','--no-replace-objects','ls-tree','-rz',control_reader],cwd=self.root,env=env)
            replay_data['current_frame'] = dict(commit=control_reader, tree=browser_git('rev-parse',control_reader+'^{tree}'),
                tree_listing_sha256=hashlib.sha256(listing).hexdigest(), members=listing.count(b'\0'))
            control_registry = (json.dumps(replay_data,ensure_ascii=False,indent=2)+'\n').encode()
            control_program = latest_program.replace(hashlib.sha256(latest_registry).hexdigest().encode(),
                hashlib.sha256(control_registry).hexdigest().encode())
            pointer = '152933131bee03f84830a420c47b05bc455378f1'
            pointer_paths = [
                'scripts/browser-pointer-input.mjs',
                'scripts/browser-required-cells.mjs',
                'scripts/browser-required-probe.js',
                'scripts/browser-webkit-session.py',
                'scripts/ripple-delegation-lifetime-fixture.mjs',
                'tests/browser_pointer_input_probe.mjs',
                'tests/ripple_delegation_fixture_subject.mjs',
            ]
            browser_git('merge-base', '--is-ancestor', pointer, controls)
            assert browser_git('diff','--name-only','--no-renames',pointer+'^',pointer).splitlines() == pointer_paths
            for path in pointer_paths:
                extend_reader(path, browser_git('rev-parse',pointer+'^'), pointer, checker_blob(pointer,path))
            inventory_path = 'testing/legacy-runner/historical-inventory.json'
            assert browser_git('diff','--name-only','--no-renames','3b5181d9dfeed26fd6c89494351d33e6d718aaf3'+'^','3b5181d9dfeed26fd6c89494351d33e6d718aaf3') == inventory_path
            extend_reader(inventory_path, browser_git('rev-parse','3b5181d9dfeed26fd6c89494351d33e6d718aaf3'+'^'), '3b5181d9dfeed26fd6c89494351d33e6d718aaf3', checker_blob('3b5181d9dfeed26fd6c89494351d33e6d718aaf3',inventory_path))
            # Include the autocomplete fixture and the source readers used by the inventory history.
            for path in [
                'projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts',
                'projects/ngx-material-legacy/legacy-autocomplete/internal/after-legacy-render.ts',
                'projects/ngx-material-legacy/legacy-form-field/form-field.ts',
                'projects/ngx-material-legacy/legacy-menu/menu.html',
                'projects/ngx-material-legacy/legacy-menu/menu.spec.ts',
                'projects/ngx-material-legacy/legacy-tabs/internal/tab-body-base.ts',
                'projects/ngx-material-legacy/legacy-tabs/tab-group.spec.ts',
                'projects/ngx-material-legacy/styles/button/_fab-theme.scss',
                'projects/ngx-material-legacy/styles/chips/_chips-theme.scss',
                'projects/ngx-material-legacy/styles/dialog/_dialog-theme.scss',
                'projects/ngx-material-legacy/styles/list/_list-theme.scss',
                'projects/ngx-material-legacy/styles/menu/_menu-theme.scss',
                'projects/ngx-material-legacy/styles/slider/_slider-theme.scss',
                'projects/ngx-material-legacy/styles/tabs/_tabs-theme.scss',
                'projects/ngx-material-legacy/styles/tooltip/_tooltip-theme.scss',
                'compatibility/rc/matrices/full-verify.json',
                'scripts/api-form-field-label-lifetime-image.mjs',
                'scripts/autocomplete-current-spec-source-successor.mjs',
                'scripts/browser-reference-source.mjs',
                'scripts/current-historical-spec-inventory.mjs',
                'scripts/current-inventory-source-subject.mjs',
                'scripts/current-main-form-field-peer-state-source.mjs',
                'scripts/current-sass-source.mjs',
                'scripts/current-sass-spinner-snack-contract.mjs',
                'scripts/current-tool-matrix-source.mjs',
                'scripts/current_main_form_field_peer_state_source.py',
                'scripts/current_sass_source.py',
                'scripts/current_sass_spinner_snack_admission.py',
                'scripts/current_tool_matrix_source.py',
                'scripts/form-field-retired-use.mjs',
                'scripts/historical-contract-repair-source.mjs',
                'scripts/historical-repair-live-source-successor.mjs',
                'scripts/hosted-browser-runtime-source.mjs',
                'scripts/inventory-reference-proposal.mjs',
                'scripts/main-density-native-owner-v2.mjs',
                'scripts/main-density-resource-owner-v2.mjs',
                'scripts/prepare-bidi-physical-epoch.mjs',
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
                'scripts/select-dialog-finite-source-v8.mjs',
                'scripts/select-program-transition-source-v2.mjs',
                'scripts/select_dialog_finite_source_successor_v8.py',
                'scripts/select_program_transition_source_v2.py',
                'scripts/tooltip-material16-routing-epoch.mjs',
                'tests/current_sass_focus_source_probe.mjs',
                'tests/select_dialog_source_v8_test.mjs',
                'tests/stepper_form_field_source_probe.mjs',
                'tests/test_current_sass_source.py',
                'tests/test_select_dialog_python_v8.py',
                'tests/test_stepper_form_field_source.py',
            ]:
                if path.startswith('projects/') and path not in frames and path != 'projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts':
                    continue
                revisions = browser_git('log','--format=%H','--reverse',latest_seal+'..'+controls,'--',path).splitlines()
                assert revisions
                for revision in revisions:
                    extend_reader(path, browser_git('rev-parse',revision+'^'), revision, checker_blob(revision,path))
            extend_reader(registry, control_reader, control_seal, control_registry)
            extend_reader(verifier, control_reader, control_seal, control_program)
            assert control_seal == '665d4f2b3f907b9a94508c5bdce253afa9a22751'
            role_base = '99eeef41e91163190e7a8192075e7885224df572'
            role_reader = browser_git('rev-parse', role_seal+'^')
            browser_git('merge-base', '--is-ancestor', control_seal, role_base)
            for parent, commit, paths in [(role_base, role_reader, reader_paths), (role_reader, role_seal, replay_paths)]:
                assert browser_git('rev-list','--parents','-n','1',commit) == commit+' '+parent
                assert browser_git('diff','--name-only','--no-renames',parent,commit).splitlines() == paths
            listing = subprocess.check_output(['git','--no-replace-objects','ls-tree','-rz',role_reader],cwd=self.root,env=env)
            replay_data['current_frame'] = dict(commit=role_reader, tree=browser_git('rev-parse',role_reader+'^{tree}'),
                tree_listing_sha256=hashlib.sha256(listing).hexdigest(), members=listing.count(b'\0'))
            role_registry = (json.dumps(replay_data,ensure_ascii=False,indent=2)+'\n').encode()
            role_program = control_program.replace(hashlib.sha256(control_registry).hexdigest().encode(),
                hashlib.sha256(role_registry).hexdigest().encode())
            for path, commit in [
                ('scripts/api-attribute-mode-partition.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-attribute-owned-mode-successor.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-combined-token-signatures.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-direct-owned-mode-context.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-focus-portal-combined-image.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-form-field-peer-state-image.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-full-combined-viewport-successor.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-menu-artifact.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-paginator-tabbody-combined-successor.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-paginator-tabbody-contract.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-pseudo-checkbox-motion-image.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-tab-header-context.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-tab-portal-context.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/api-tablink-combined-viewport-successor.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'),
                ('scripts/browser-zone-source-successor.mjs', 'ee1900d6c6bcccb754cb835d60cde37c07687a42'),
                ('scripts/current-inventory-source-subject.mjs', 'a7ff310d7c6693b7af06459caabc5695d9689cd7'),
                ('scripts/current-inventory-source-subject.mjs', 'bb574e79e18b98eff3490f8577e1e2604852a5ca'),
                ('scripts/rc-verify.py', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'),
                ('scripts/retained-current-context-identity.mjs', 'a7ff310d7c6693b7af06459caabc5695d9689cd7'),
                ('scripts/retained-selection-metadata-context.mjs', 'a7ff310d7c6693b7af06459caabc5695d9689cd7'),
                ('scripts/sass-aggregate-source-successor-v2.mjs', '32ffb867e5fe2bbac867d6e97b33e3f132122914'),
                ('scripts/sass-api-inventory.mjs', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'),
                ('scripts/sass-mixin-arguments.mjs', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'),
                ('scripts/sass-ordered-aggregate-contract.mjs', '32ffb867e5fe2bbac867d6e97b33e3f132122914'),
                ('scripts/sass-ordered-button-source-guard.mjs', '32ffb867e5fe2bbac867d6e97b33e3f132122914'),
                ('scripts/sass-ordered-button-source-guard.mjs', 'e452e6385ec16eb81e133dcf7de4f369448dbe6b'),
                ('scripts/sass-ordinary-density-gate.mjs', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'),
                ('scripts/sass-seal.mjs', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'),
                ('scripts/sass-spinner-snack-gate-integration.mjs', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'),
                ('scripts/sass-strong-focus-infrastructure.mjs', '99eeef41e91163190e7a8192075e7885224df572'),
                ('scripts/sass_mixin_argument_admission.py', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'),
                ('scripts/sass_ordered_aggregate_admission.py', '32ffb867e5fe2bbac867d6e97b33e3f132122914'),
                ('scripts/sass_ordered_button_source_guard.py', '32ffb867e5fe2bbac867d6e97b33e3f132122914'),
                ('scripts/sass_ordered_button_source_guard.py', 'e452e6385ec16eb81e133dcf7de4f369448dbe6b'),
                ('scripts/sass_ordinary_density_gate.py', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'),
                ('scripts/sass_spinner_snack_gate_integration.py', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'),
                ('scripts/sass_strong_focus_infrastructure.py', '99eeef41e91163190e7a8192075e7885224df572'),
                ('tests/browser_reference_independent_support.py', 'ee1900d6c6bcccb754cb835d60cde37c07687a42'),
            ]:
                extend_reader(path, browser_git('rev-parse',commit+'^'), commit, checker_blob(commit,path))
            extend_reader(registry, role_reader, role_seal, role_registry)
            extend_reader(verifier, role_reader, role_seal, role_program)
            for path, frame in frames.items():
                before, after, old, current, base, commits, comparisons = frame
                observed = browser_git('log','--format=%H','--reverse',base+'..HEAD','--',path).splitlines()
                if path in source_paths and len(observed) > len(commits):
                    assert observed[:len(commits)] == commits
                    successors = observed[len(commits):]
                    if path == 'scripts/check-dependency-eligibility.py':
                        images, parents, caller_proof = namespace['eligible_dependency_checker_source'](
                            browser_git,checker_blob,current,successors)
                        if caller_proof:
                            self._member(caller_proof)
                        if len(successors) >= 9:
                            self._member(namespace['pnpm_12_28_review_reference'](checker_blob))
                    elif path in private_npm_refresh_helpers:
                        transitions = (
                            ('4836a15e5db7413e8438796e3b51e6579561445b', '700abb1c4977452467948e65d36dd1cf18195700',
                             ['scripts/current-sass-tool-references.mjs', 'scripts/current_sass_tool_references.py',
                              *private_npm_refresh_helpers, 'scripts/historical-source-replay.mjs']),
                            ('5a1129918fec917e9b5a7ad026179c65c23a46d4', 'a78531d19fd676dfd11adba4d6b7585f36f6d57d',
                             [*private_npm_refresh_helpers, 'scripts/historical-source-replay.mjs']),
                        )
                        assert successors == [commit for commit, _, _ in transitions]
                        previous = current
                        images, parents = [], []
                        for commit, parent, paths in transitions:
                            assert browser_git('rev-list', '--parents', '-n', '1', commit) == f'{commit} {parent}'
                            assert browser_git('diff', '--name-only', '--no-renames', parent, commit).splitlines() == paths
                            assert checker_blob(parent, path) == previous
                            previous = checker_blob(commit, path)
                            images.append(previous)
                            parents.append(parent)
                        assert previous == helper_bytes[path]
                    else:
                        next_lock = pnpm_bootstrap if path == 'pnpm-lock.yaml' else None
                        assert len(successors) == (2 if next_lock else 1)
                        commit = successors[0]
                        if path == 'chainman.toml':
                            updated, patch = namespace['karma_patch_binding_source'](browser_git,checker_blob,current,commit)
                        else:
                            updated, patch = namespace['karma_dependency_source'](browser_git,checker_blob,path,current,commit)
                        self._member(patch)
                        images = [updated]
                        parents = [browser_git('rev-parse',commit+'^')]
                        if next_lock:
                            assert successors[1] == next_lock
                            bootstrap_parent = browser_git('rev-parse',next_lock+'^')
                            assert checker_blob(bootstrap_parent,path) == updated
                            lock = checker_blob(next_lock,path)
                            _matches(lock,bootstrap_refs[path])
                            images.append(lock)
                            parents.append(bootstrap_parent)
                    for image, parent in zip(images,parents,strict=True):
                        comparisons[after['sha256']] = (after,current,parent)
                        after = dict(path=path,sha256=hashlib.sha256(image).hexdigest(),bytes=len(image))
                        current = image
                    commits = observed
                    frame = (before,after,old,current,base,commits,comparisons)
                assert observed == commits, 'unregistered verifier source history: ' + path
                assert self._read(path) == current, 'unregistered verifier source bytes: ' + path
                if before is not None:
                    self._verifier_sass_readers[path] = frame
                if path == 'scripts/retained-upstream-validation-source.mjs':
                    self._member(after)
            packet = json.loads(self._member(dict(path='compatibility/rc/main-browser-fixture-reader-continuation-v1.json',
                sha256='a293f5539eda3f03c815daf673668d801b0a19351411ba7abab74520ee8a6c92', bytes=2887)))
            assert packet['role'] == 'main-current-browser-fixture-reader-continuation'
            parent, commit, updates = packet['parent'], packet['commit'], packet['updates']
            env = dict(PATH=os.environ['PATH'], GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
            def git(*args):
                return subprocess.check_output(
                    ['git', '--no-replace-objects', *args], cwd=self.root, env=env, text=True).strip()
            git('merge-base', '--is-ancestor', parent, commit)
            git('merge-base', '--is-ancestor', commit, 'HEAD')
            source = _git_images(self.root, [dict(commit=revision, path=update[key]['path'])
                for update in updates for key, revision in (('before', parent), ('after', commit))])
            for update in updates:
                before, after = update['before'], update['after']
                path = before['path']
                assert path == after['path']
                assert git('log', '--format=%H', '--reverse', parent+'..'+self._tool_history_end(path), '--', path).splitlines() == update['commits']
                old, current = source[parent, path], source[commit, path]
                _matches(old, before)
                _matches(current, after)
                assert self._member(after) == current
                self._browser_readers[path] = (before, after, old, current)
            frame = json.loads(self._member(dict(
                path='compatibility/rc/main-retained-build-current-source-frame-v1.json',
                sha256='9d256b483695cbaac27f6f9fe4397419b5ebe85d262b087b51060f001d246169', bytes=9428)))
            assert frame['schema_version'] == 1
            assert frame['role'] == 'main-retained-build-current-source-frame'
            assert frame['line'] == self.line and frame['source_only'] is True
            parent, commit = frame['source_parent'], frame['source_commit']
            git('merge-base', '--is-ancestor', parent, commit)
            git('merge-base', '--is-ancestor', commit, 'HEAD')
            assert git('rev-parse', commit + '^{tree}') == frame['source_tree']
            build_input_paths.extend(['.node-version', '.npm-version', 'package.json', 'toolchain-lock.json'])
            images = _git_images(self.root, [dict(commit=rev, path=path)
                for path in build_input_paths for rev in (parent, commit)])
            for path in build_input_paths:
                rows = [row for row in frame['transitions'] if row['path'] == path]
                assert len(rows) == 1
                row, = rows
                before, after = ({k: row[side][k] for k in ('path', 'sha256', 'bytes')}
                    for side in ('before', 'after'))
                assert before['path'] == after['path'] == path
                old, current = images[parent, path], images[commit, path]
                _matches(old, before)
                _matches(current, after)
                commits = row['commits']
                prospective = bootstrap_refs.get(path)
                if prospective:
                    previous = git('rev-parse', pnpm_bootstrap + '^')
                    pair = _git_images(self.root,[dict(commit=rev,path=path) for rev in (previous,pnpm_bootstrap)])
                    assert pair[previous,path] == current
                    self._bootstrap_comparisons[path] = (after,current)
                    current, after = pair[pnpm_bootstrap,path], prospective
                    _matches(current, after)
                    commits = [*commits,pnpm_bootstrap]
                assert git('log', '--format=%H', '--reverse', parent + '..HEAD', '--', path).splitlines() == commits
                assert self._read(path) == current and path not in self._terminal_sass_readers
                self._terminal_sass_readers[path] = (before, after, old, current, parent)
                self._terminal_reader_commits[path] = commits
        planner_before = None
        planner_old = dict(path='scripts/canonical-source-guard-plan.mjs', sha256='4f632a3fe97975804edf5b89c1cc5abadc002ef78fe16c3a40edbadde460fc9f', bytes=4609)
        planner_current = dict(path=planner_old['path'], sha256='3a3663ce06af2107f55c410fff458100a808593fa9a968e18a94d8490c7fc664', bytes=5014)
        if self.line == 'main':
            _matches(_physical(self.root, planner_old['path']), planner_current)
            assert self._read(package_path) == package_image
            plan = json.loads(self._member(dict(path='compatibility/rc/current-tool-planner-source-successor-v1.json', sha256='7a986f7e700c45cc7137432e0573705f6aed6245c3963e9aa8953f93f8eec7fb', bytes=1162)))
            parent, commit = '2fbecd1b2687e26515c205cbd5c0024e9474b4b8', '8baa761eca624c9d71293c3d31750a2b3fdeebf0'
            assert plan['schema_version'] == 1 and plan['role'] == 'current-tool-planner-source-successor' and plan['source_parent'] == parent and plan['source_commit'] == commit and plan['historical_programs_executed'] is False
            assert plan['before'] == planner_old and plan['after'] == planner_current
            env = dict(PATH=os.environ['PATH'], LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')
            ancestry = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents', '-n', '1', commit], cwd=self.root, env=env, text=True).strip()
            assert ancestry == commit + ' ' + parent
            images = _git_images(self.root, [dict(commit=c, path=planner_old['path']) for c in (parent, commit)])
            planner_before = images[(parent, planner_old['path'])]
            _matches(planner_before, planner_old)
            after = _edited(planner_before, plan['edits'])
            _matches(after, planner_current)
            assert after == images[(commit, planner_old['path'])] and self._member(planner_current) == after
        assert self._read(SELF) == _IMAGE
        successor_ref = dict(path=INPUTS, sha256=INPUTS_SHA)
        successor_raw = self._member(successor_ref)
        successor = json.loads(successor_raw)
        main_v4 = json.loads(self._member(V4_INPUTS)) if self.line == 'main' else None
        if main_v4 is not None:
            assert main_v4['previous_epoch'] == {**successor_ref, 'bytes': len(successor_raw)}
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
        assert self._read(package_path) == package_image
        domain_overlays = {}
        select_layout_images = {}
        bidi_owner=bidi_checker=bidi_helper=None; bidi_programs={}
        if self.line=='main':
            bidi_owner=json.loads(self._member(dict(path='compatibility/rc/main-bidi-current-inventory-owner-source-v2.json',sha256='33979b1cbf7f7fcf86004ac808d79960d263b91e16e99df948119d8528642daa',bytes=14334)))
            assert bidi_owner['schema_version']==1 and bidi_owner['role']=='main-bidi-current-inventory-owner-source-successor' and bidi_owner['source_scope_only'] is True and bidi_owner['historical_programs_executed'] is False and bidi_owner['artifact_or_audit_admission_granted'] is False and bidi_owner['g11_claim']=='not-passed' and bidi_owner['source_base']=='39192f29e224da08cc0f883401208fc8ac88d7c9' and bidi_owner['before']['path']==bidi_owner['after']['path']=='scripts/current-inventory-source-subject.mjs'
            bidi_env=dict(PATH=os.environ.get('PATH'),LANG='C',LC_ALL='C',GIT_CONFIG_GLOBAL='/dev/null',GIT_CONFIG_SYSTEM='/dev/null',GIT_NO_LAZY_FETCH='1',GIT_NO_REPLACE_OBJECTS='1',GIT_TERMINAL_PROMPT='0');subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',bidi_owner['source_base'],'HEAD'],cwd=self.root,env=bidi_env)
            bidi_owner_before=_git_images(self.root,[dict(commit=bidi_owner['source_base'],path=bidi_owner['before']['path'])])[(bidi_owner['source_base'],bidi_owner['before']['path'])];_matches(bidi_owner_before,bidi_owner['before']);bidi_owner_after=_edited(bidi_owner_before,bidi_owner['edits']);_matches(bidi_owner_after,bidi_owner['after'])
            owner38=json.loads(self._member(dict(path='compatibility/rc/current-inventory-frozen-38-owner-source-v1.json',sha256='453ba175383681f16a03a568039a298da916c79bd6b20b7a3592e90a68220aad',bytes=7908)));assert owner38['schema_version']==1 and owner38['role']=='current-inventory-frozen-38-owner-source-successor' and owner38['source_base']=='5b6aa9a1dba79b52d63c712c261aa5914bba2f2a' and owner38['source_only'] is True and owner38['historical_programs_executed'] is False and owner38['artifact_or_audit_admission_granted'] is False and owner38['g11_claim']=='not-passed' and owner38['before']==bidi_owner['after'];subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',owner38['source_base'],'HEAD'],cwd=self.root,env=bidi_env);assert _git_images(self.root,[dict(commit=owner38['source_base'],path=owner38['before']['path'])])[(owner38['source_base'],owner38['before']['path'])]==bidi_owner_after;owner38_bytes=_edited(bidi_owner_after,owner38['edits']);_matches(owner38_bytes,owner38['after']);self._member(owner38['roster_packet'])
            owner_source = json.loads(self._member(dict(path='compatibility/rc/current-sass-inventory-owner-source-v1.json',
                sha256='2591f05e899f847148710d7f47b1d15b1a6975aecd8312ae4187bcede5b733af', bytes=111337)))
            assert owner_source['schema_version'] == 1 and owner_source['role'] == 'current-sass-inventory-owner-source'
            assert owner_source['source_only'] is True and owner_source['artifact_or_audit_admission_granted'] is False
            admission = json.loads(self._member(dict(
                path='compatibility/rc/current-main-form-field-admission-source-v1.json',
                sha256='0885c9c362be9b0a1a23092ab54ba76748a66a27d6ceebc01c89d31fb3aa91be', bytes=14135)))
            assert admission['schema_version'] == 1
            assert admission['role'] == 'main-current-form-field-admission-source'
            assert admission['line'] == 'main' and admission['source_only'] is True
            assert admission['historical_programs_executed'] is False
            assert admission['artifact_or_audit_admission_granted'] is False and admission['g11_claim'] == 'not-passed'
            admission_base, admission_tip = admission['source_base'], admission['source_tip']
            assert admission_base == 'e6d95eb58f5e39c73ae5f98ffcc363082fb8c991'
            assert admission_tip == '9bc03e83b50d598d3acd6256b1092731e656c913'

            def admission_git(*args):
                return subprocess.check_output(['git', '--no-replace-objects', *args],
                                               cwd=self.root, env=bidi_env, text=True)

            control_transition = json.loads(self._member(dict(
                path='compatibility/rc/qualification/api-autocomplete-control-state-v1/transition.json',
                sha256='73ae712bb60c5e1a16bce099cbf553ab6f32d8ca1a6c7f808fbb7231b83e8d31',bytes=2887)))
            assert control_transition['role'] == 'Exact legacy Autocomplete writable control API artifact transition'
            assert control_transition['line'] == 'main' and control_transition['source_or_artifact_identity_only'] is True
            assert control_transition['full_release_admission_granted'] is False
            control_parent, control_commit = control_transition['source_parent'], control_transition['source_commit']
            control_source = control_transition['source']
            control_path = 'projects/ngx-material-legacy/legacy-autocomplete/internal/autocomplete-trigger-base.ts'
            assert control_source['path'] == control_path
            assert admission_git('rev-list', '--parents', '-n', '1', control_commit).split() == [control_commit, control_parent]
            assert admission_git('log', '--format=%H', control_parent + '..HEAD', '--', control_path).strip() == control_commit
            control_images = _git_images(self.root, [dict(commit=revision, path=control_path)
                for revision in (control_parent, control_commit)])
            control_before = dict(path=control_path, **control_source['before'])
            control_after = dict(path=control_path, **control_source['after'])
            old_control, current_control = (control_images[revision, control_path] for revision in (control_parent, control_commit))
            _matches(old_control, control_before)
            _matches(current_control, control_after)
            assert self._read(control_path) == current_control
            self._terminal_sass_readers[control_path] = (control_before, control_after, old_control, current_control, control_parent)
            self._terminal_reader_commits[control_path] = [control_commit]

            api_terminal = json.loads(self._member(dict(path='compatibility/rc/main-autocomplete-control-api-programs-v1.json', sha256='63cf31a0c27282e98ff3829ff4ea61180bb14be2601c6c2699b35f09127f0298', bytes=4940)))
            assert api_terminal['schema_version'] == 1 and api_terminal['role'] == 'main-autocomplete-control-api-verification-programs'
            assert api_terminal['line'] == 'main' and api_terminal['source_only'] is True
            assert api_terminal['historical_programs_executed'] is False and api_terminal['artifact_or_audit_admission_granted'] is False
            api_terminal_parent, api_terminal_commit = api_terminal['source_parent'], api_terminal['source_commit']
            assert admission_git('rev-list', '--parents', '-n', '1', api_terminal_commit).split() == [
                api_terminal_commit, api_terminal_parent]
            admission_git('merge-base', '--is-ancestor', api_terminal_commit, 'HEAD')
            assert len({row['path'] for row in api_terminal['programs']}) == 9
            assert admission_git('diff', '--name-status', '--no-renames', api_terminal_parent, api_terminal_commit,
                '--', 'scripts').splitlines() == [('M' if row['before'] else 'A') + '\t' + row['path']
                    for row in api_terminal['programs']]
            final_api_owner = api_terminal['final_constructor_owner']
            final_api_owner_path = 'scripts/api-full-combined-viewport-successor.mjs'
            assert final_api_owner['before']['path'] == final_api_owner['after']['path'] == final_api_owner_path
            assert admission_git('rev-list', '--parents', '-n', '1', final_api_owner['commit']).split() == [
                final_api_owner['commit'], final_api_owner['parent']]
            assert admission_git('diff', '--name-only', '--no-renames', final_api_owner['parent'],
                                 final_api_owner['commit']).splitlines() == [final_api_owner_path]
            api_terminal_images = _git_images(self.root, [dict(commit=revision, path=row['path'])
                for row in api_terminal['programs'] for revision in
                ((api_terminal_parent, api_terminal_commit) if row['before'] else (api_terminal_commit,))])
            for member in api_terminal['programs']:
                path, before, after = member['path'], member['before'], member['after']
                assert after['path'] == path
                correction = path == final_api_owner_path
                expected = [final_api_owner['commit'], api_terminal_commit] if correction else [api_terminal_commit]
                assert admission_git('log', '--format=%H', api_terminal_parent + '..' + self._tool_history_end(path), '--', path).splitlines() == expected
                current = api_terminal_images[api_terminal_commit, path]
                _matches(current, after)
                if correction:
                    owner_parent, owner_commit = final_api_owner['parent'], final_api_owner['commit']
                    assert after == final_api_owner['before']
                    owner_images = _git_images(self.root, [dict(commit=revision, path=path)
                        for revision in (owner_parent, owner_commit)])
                    assert owner_images[owner_parent, path] == current
                    current, after = owner_images[owner_commit, path], final_api_owner['after']
                    _matches(current,after)
                assert self._member(after) == current
                if before:
                    assert before['path'] == path
                    old = api_terminal_images[api_terminal_parent, path]
                    _matches(old, before)
                    self._terminal_sass_readers[path] = (before, after, old, current, api_terminal_parent)
                    self._terminal_reader_commits[path] = list(reversed(expected))

            ledger_continuations = json.loads(self._member(dict(path='compatibility/rc/main-current-ledger-source-continuations-v1.json',
                sha256='7483ed854395f0a106916834af079ae768098932cf1c98229f03e6944aceda89', bytes=6958)))
            assert ledger_continuations['schema_version'] == 1
            assert ledger_continuations['role'] == 'main-current-ledger-source-continuations' and ledger_continuations['line'] == 'main'
            assert ledger_continuations['source_scope_only'] is True and ledger_continuations['historical_programs_executed'] is False
            assert ledger_continuations['artifact_or_audit_admission_granted'] is False and ledger_continuations['g11_claim'] == 'not-passed'
            assert [update['path'] for update in ledger_continuations['updates']] == [
                'compatibility/f10/disposition-ledger/ledger.json', 'compatibility/f10/authored-dependency-current-dispositions.json',
                'scripts/inventory-reference-live-source-epoch.mjs']
            current_authored = json.loads(self._member(dict(path='compatibility/rc/main-current-authored-role-review-source-v1.json',
                sha256='889c06eb4fc50f1add8f59db9e9e4a1de04914ebbde54b984a30e94302a95eb8', bytes=2422)))
            assert current_authored['schema_version'] == 1 and current_authored['line'] == 'main'
            assert current_authored['role'] == 'main current authored role review source continuation'
            assert current_authored['source_only'] is True and current_authored['artifact_or_audit_admission_granted'] is False
            current_roster = ledger_continuations['updates'][1]
            assert current_roster['steps'][-1]['after'] == current_authored['before']
            assert len(current_authored['changed_roles']) == 12
            current_roster['steps'].append(current_authored['step'])
            demo_ledger = json.loads(self._member(dict(path='compatibility/rc/main-current-demo-ledger-continuation-v1.json',
                sha256='f265aad38814327da00bf7672b38ebaa4a814f6d034fccb1039a43856d289399', bytes=1773)))
            assert demo_ledger['schema_version'] == 1 and demo_ledger['line'] == 'main'
            assert demo_ledger['role'] == 'main-current-demo-ledger-continuation'
            assert demo_ledger['source_only'] is True and demo_ledger['artifact_or_audit_admission_granted'] is False
            disposition_ledger = ledger_continuations['updates'][0]
            assert demo_ledger['before'] == disposition_ledger['steps'][-1]['after']
            assert len(demo_ledger['step']['changed_sha_ids']) == 16
            disposition_ledger['steps'].append(demo_ledger['step'])
            slider_ledger = json.loads(self._member(dict(path='compatibility/rc/main-current-slider-ledger-continuation-v1.json',
                sha256='3970968fb1ed82a32e8e25bd6d23bc50dc6358a65f87dd29ea1cda813fe9f10e', bytes=2306)))
            assert slider_ledger['schema_version'] == 1 and slider_ledger['line'] == 'main'
            assert slider_ledger['role'] == 'main-current-slider-ledger-continuation'
            assert slider_ledger['source_only'] is True and slider_ledger['artifact_or_audit_admission_granted'] is False
            assert slider_ledger['before'] == demo_ledger['step']['after']
            assert len(slider_ledger['step']['changed_sha_ids']) == 4
            slider_owner = slider_ledger['source_owner']
            assert slider_owner['path'] == 'scripts/upstream-slider-range-followups.mjs'
            assert [step['commit'] for step in slider_owner['steps']] == [slider_ledger['step']['commit']]
            disposition_ledger['steps'].append(slider_ledger['step'])
            tooltip_ledger = json.loads(self._member(dict(path='compatibility/rc/main-current-tooltip-ledger-continuation-v1.json',
                sha256='55d5d97131251163fa3777f28c50216270e1a33e106b3fa609420c4aef5875e8', bytes=1233)))
            assert tooltip_ledger['schema_version'] == 1 and tooltip_ledger['line'] == 'main'
            assert tooltip_ledger['role'] == 'main-current-tooltip-ledger-continuation'
            assert tooltip_ledger['source_only'] is True and tooltip_ledger['artifact_or_audit_admission_granted'] is False
            assert tooltip_ledger['before'] == slider_ledger['step']['after']
            assert len(tooltip_ledger['step']['changed_sha_ids']) == 5
            disposition_ledger['steps'].append(tooltip_ledger['step'])
            tooltip_css_ledger = json.loads(self._member(dict(path='compatibility/rc/main-current-tooltip-css-ledger-continuation-v1.json',
                sha256='1fc2aa8768fcf09af80b63b4a006c75d3a62b033c58e401f66b0ceef2c38b883', bytes=1282)))
            assert tooltip_css_ledger['schema_version'] == 1 and tooltip_css_ledger['line'] == 'main'
            assert tooltip_css_ledger['role'] == 'main-current-tooltip-css-ledger-continuation'
            assert tooltip_css_ledger['source_only'] is True and tooltip_css_ledger['artifact_or_audit_admission_granted'] is False
            assert tooltip_css_ledger['before'] == tooltip_ledger['step']['after']
            assert len(tooltip_css_ledger['step']['changed_sha_ids']) == 2
            disposition_ledger['steps'].append(tooltip_css_ledger['step'])
            tooltip_aria = json.loads(self._member(dict(path='compatibility/rc/main-current-tooltip-aria-verifier-programs-v1.json',
                sha256='9724e81988bc488fd18b7a2d4266b1e76a1b1f760021e592dd3ea1eccc1a58e3', bytes=3097)))
            assert tooltip_aria['schema_version'] == 1 and tooltip_aria['line'] == 'main'
            assert tooltip_aria['role'] == 'main-current-tooltip-aria-verifier-programs'
            assert tooltip_aria['source_only'] is True and tooltip_aria['artifact_or_audit_admission_granted'] is False
            assert tooltip_aria['before'] == tooltip_css_ledger['step']['after']
            assert tooltip_aria['step']['changed_sha_ids'] == ['fd416a30e8de0e741ac45f3fb45e695abecf5ded']
            disposition_ledger['steps'].append(tooltip_aria['step'])
            tooltip_owned = json.loads(self._member(dict(path='compatibility/rc/main-current-tooltip-owned-verifier-programs-v1.json',
                sha256='b773e91288c7c57100d91eeb5ab612f84250998e03608677ac69adf84c2dacb3', bytes=4210)))
            assert tooltip_owned['schema_version'] == 1 and tooltip_owned['line'] == 'main'
            assert tooltip_owned['role'] == 'main-current-tooltip-owned-verifier-programs'
            assert tooltip_owned['source_only'] is True and tooltip_owned['artifact_or_audit_admission_granted'] is False
            assert tooltip_owned['before'] == tooltip_aria['step']['after']
            assert [len(step['changed_sha_ids']) for step in tooltip_owned['steps']] == [6,2]
            disposition_ledger['steps'].extend(tooltip_owned['steps'])
            packed_behavior = json.loads(self._member(dict(path='compatibility/rc/main-current-packed-behavior-reader-v1.json',
                sha256='c0c3533cf7ea0c50fcb53828b06847efa4336e364eaf16d4741dfcd0c77f4f15', bytes=1950)))
            assert packed_behavior['schema_version'] == 1 and packed_behavior['line'] == 'main'
            assert packed_behavior['role'] == 'main-current-packed-behavior-reader'
            assert packed_behavior['source_only'] is True and packed_behavior['artifact_or_audit_admission_granted'] is False
            assert packed_behavior['before'] == tooltip_owned['steps'][-1]['after']
            assert len(packed_behavior['step']['changed_sha_ids']) == 8
            disposition_ledger['steps'].append(packed_behavior['step'])
            overlay_lifecycle = json.loads(self._member(dict(
                path='compatibility/rc/main-current-overlay-lifecycle-review-v1.json',
                sha256='4caa2165cc3f6486cf75935bf7456896009c09e5c132fbd4c6818fdfecab9bff', bytes=5234)))
            assert overlay_lifecycle['schema_version'] == 1 and overlay_lifecycle['line'] == 'main'
            assert overlay_lifecycle['role'] == 'main-current-overlay-lifecycle-qualification-source'
            assert overlay_lifecycle['source_only'] is True and overlay_lifecycle['artifact_or_audit_admission_granted'] is False
            assert overlay_lifecycle['before'] == packed_behavior['step']['after']
            lifecycle_step = overlay_lifecycle['step']
            assert lifecycle_step['changed_sha_ids'] == ['b3e4d576b9f0060bb1110766d74c982e4620b2a6',
                '52720a368855b1fd2baaab8263341060a77a7173']
            lifecycle_programs = ['scripts/rc_acceptance.py','scripts/upstream-overlay-inherited-evidence.mjs']
            assert [row['path'] for row in overlay_lifecycle['programs']] == lifecycle_programs
            lifecycle_fixtures = {row['path']: row for row in overlay_lifecycle['fixtures']}
            assert len(overlay_lifecycle['support_paths']) == 6
            assert admission_git('diff','--name-only','--no-renames',lifecycle_step['parent'],lifecycle_step['commit']).splitlines() == sorted(
                [overlay_lifecycle['before']['path'],*lifecycle_programs,*lifecycle_fixtures,*overlay_lifecycle['support_paths']])
            datepicker_ledger = json.loads(self._member(dict(path='compatibility/rc/main-current-datepicker-ledger-source-v1.json',
                sha256='5984affdaa8a0bbed1d9bf89d599ab6a9ae337086b66ba3024249f8280bb07a2', bytes=2163)))
            assert datepicker_ledger['schema_version'] == 1 and datepicker_ledger['line'] == 'main'
            assert datepicker_ledger['role'] == 'main-current-datepicker-native-ledger-source'
            assert datepicker_ledger['source_only'] is True and datepicker_ledger['artifact_or_audit_admission_granted'] is False
            assert datepicker_ledger['before'] == lifecycle_step['after']
            datepicker_step = datepicker_ledger['step']
            datepicker_shas = ['e8b28fa6ba15f536e72d13c0b22765924efaf1f6','2d5942cb0fe86f9c3d26b1925b1d4390cfc6613b',
                '5db8dca18b5967c203a5898dfa713ff03d9e7134','0d36e863ba6752596b6cee5810b5d953d536a9a9']
            assert datepicker_step['changed_sha_ids'] == datepicker_shas
            datepicker_review_path = 'compatibility/f10/disposition-ledger/evidence/main-current-datepicker-four-native-source-v1.json'
            assert [r['path'] for r in datepicker_step['evidence']] == [datepicker_review_path,
                *['compatibility/rc/datepicker-inherited-original-patches/' + sha + '.diff' for sha in datepicker_shas]]
            assert admission_git('diff','--name-only','--no-renames',datepicker_step['parent'],datepicker_step['commit']).splitlines() == [
                datepicker_review_path,datepicker_ledger['before']['path']]
            package_ledger = json.loads(self._member(dict(path='compatibility/rc/main-current-package-audit-ledger-source-v1.json',
                sha256='3854751b25428a0d1583db11c8cfb806faa5c0d7c9762f578e379a4251595e79', bytes=4122)))
            assert package_ledger['schema_version'] == 1 and package_ledger['line'] == 'main'
            assert package_ledger['role'] == 'main-current-package-source-ledger-transition'
            assert package_ledger['source_only'] is True and package_ledger['artifact_or_audit_admission_granted'] is False
            assert package_ledger['before'] == datepicker_step['after']
            package_step = package_ledger['step']
            package_review_ref = package_step['evidence'][0]
            assert package_review_ref['path'] == 'compatibility/f10/disposition-ledger/evidence/main-current-package-asset-source-rebind-v1.json'
            package_review = json.loads(self._member(package_review_ref))
            assert package_review['role'] == 'main-current-package-source-disposition-review'
            assert package_review['current_packaging_source'] == package_step['parent']
            assert len(package_review['reviews']) == 47
            assert package_step['changed_sha_ids'] == [row['sha'] for row in package_review['reviews']]
            assert package_step['evidence'][1:] == [*package_review['package_reviews'],
                *[row['after'] for row in package_review['affected_subjects'].values()]]
            assert admission_git('diff','--name-only','--no-renames',package_step['parent'],package_step['commit']).splitlines() == [
                package_review_ref['path'],package_ledger['before']['path']]
            factory_ledger = json.loads(self._member(dict(path='compatibility/rc/main-current-legacy-factory-ledger-source-v1.json',
                sha256='c23e8e7af5cee97f1b22c78050e9e755f291415e2a0d342b219b3b3fa9f1bf83', bytes=1194)))
            assert factory_ledger['schema_version'] == 1 and factory_ledger['line'] == 'main'
            assert factory_ledger['role'] == 'main-current-legacy-factory-source-ledger-transition'
            assert factory_ledger['source_only'] is True and factory_ledger['artifact_or_audit_admission_granted'] is False
            assert factory_ledger['before'] == package_step['after']
            factory_step = factory_ledger['step']
            assert len(factory_step['evidence']) == 1
            factory_review_ref = factory_step['evidence'][0]
            assert factory_review_ref['path'] == 'compatibility/f10/disposition-ledger/evidence/main-current-legacy-factories-and-cdk-comment-v1.json'
            factory_review = json.loads(self._member(factory_review_ref))
            assert factory_review['role'] == 'current packed legacy factory and CDK comment review'
            assert factory_review['source_conclusion_only'] is True
            assert len(factory_review['reviews']) == 4
            assert factory_step['changed_sha_ids'] == [row['sha'] for row in factory_review['reviews']]
            assert not admission_git('diff','--name-only','--no-renames',factory_review['source_commit'],factory_step['parent'],
                '--','projects','migration')
            assert admission_git('diff','--name-only','--no-renames',factory_step['parent'],factory_step['commit']).splitlines() == [
                factory_review_ref['path'],factory_ledger['before']['path']]
            review_ledger = json.loads(self._member(dict(path='compatibility/rc/main-current-package-review-ledger-source-v1.json',
                sha256='63277dad9d294e851f129235d804b1b562f6e310871602824193c311a621b975', bytes=3345)))
            assert review_ledger['schema_version'] == 1 and review_ledger['line'] == 'main'
            assert review_ledger['role'] == 'main-current-package-review-source-ledger-transition'
            assert review_ledger['source_only'] is True and review_ledger['artifact_or_audit_admission_granted'] is False
            assert review_ledger['before'] == factory_step['after']
            review_step = review_ledger['step']
            assert len(review_step['evidence']) == 1
            review_ref = review_step['evidence'][0]
            assert review_ref['path'] == 'compatibility/f10/disposition-ledger/evidence/main-current-package-individual-review-proofs-v1.json'
            reviewed_proofs = json.loads(self._member(review_ref))
            assert reviewed_proofs['role'] == 'main current individual review records for package assets'
            assert reviewed_proofs['source_only'] is True
            assert reviewed_proofs['base'] == review_step['parent']
            assert reviewed_proofs['packaging_source_review'] == package_review_ref
            assert review_step['changed_sha_ids'] == package_step['changed_sha_ids']
            assert review_step['changed_sha_ids'] == [row['sha'] for row in reviewed_proofs['reviews']]
            assert admission_git('diff','--name-only','--no-renames',review_step['parent'],review_step['commit']).splitlines() == [
                review_ref['path'],review_ledger['before']['path']]
            disposition_ledger['steps'].extend([lifecycle_step,datepicker_step,package_step,factory_step,review_step])
            component_reviews = (
                ('initialization-and-tab-focus','9e03ae472a19dd79edd559ce9695dc2a7ac98b13d37431c9b596401945b22dee',1204,
                 'Current individual initialization and tab navigation source reviews',4),
                ('explicit-change-detection','67a588bc15756911ca930cafe5ec7ffdaaf892ef19b0c789b1fee98867871811',1848,
                 'current explicit change detection source reviews',17),
                ('disabled-interaction','359b376f781cffe32ad3cfbd65f387ee795b7b2e33f3748928e8a4f2d6a2ce9f',1088,
                 'current disabled interaction source decisions',2),
                ('dialog-naming-and-peer-trusted-types','d92cee355b3af74e9e6f00d5ccb406a904e48bf8aa5c687e18c7edfbef0c43c9',1121,
                 'current dialog naming and peer trusted types source reviews',2),
                ('animation-import-dependency','9e5d2c2356bb8091d548b7cb32d80fe9f1b32550c61355ff171c88b9d4333a07',1052,
                 'current animation import dependency source decision',1),
                ('form-field-label-lifetime','0fdb68eda87b9f6292c2be903efc2dea07da8e2a5c076ec3b2550c8bb79139ae',1603,
                 'current Form Field projected label and linked source decisions',6),
                ('retained-fixture-inventory','e99c7a6a27178e29eb4be1ac72a25881cf6886a4e4fa754887b62dbcab1c93dd',1150,
                 'current historical inventory references for unchanged family decisions',3),
            )
            def append_component_review(reference):
                subject, sha256, size, role, count = reference
                name = 'main-current-'+subject
                ledger_packet = json.loads(self._member(dict(
                    path='compatibility/rc/'+name+'-ledger-source-v1.json',sha256=sha256,bytes=size)))
                assert ledger_packet['schema_version'] == 1 and ledger_packet['line'] == 'main'
                assert ledger_packet['role'] == name+'-ledger-transition'
                assert ledger_packet['source_only'] is True and ledger_packet['artifact_or_audit_admission_granted'] is False
                assert ledger_packet['before'] == disposition_ledger['steps'][-1]['after']
                step = ledger_packet['step']
                assert len(step['evidence']) == 1
                ref = step['evidence'][0]
                assert ref['path'] == 'compatibility/f10/disposition-ledger/evidence/'+name+'-source-v1.json'
                review = json.loads(self._member(ref))
                assert review['role'] == role and review['source_conclusion_only'] is True
                if subject == 'form-field-label-lifetime':
                    source = ledger_packet['review_source']
                    assert review['source_commit'] == source['commit']
                    assert admission_git('rev-parse',step['parent']+'^').strip() == source['commit']
                    assert admission_git('diff','--name-only','--no-renames',source['commit'],
                                         step['parent']).splitlines() == source['verifier_only_paths']
                else:
                    assert review['source_commit'] == step['parent'] and len(review['reviews']) == count
                assert step['changed_sha_ids'] == [row['sha'] for row in review['reviews']]
                assert admission_git('diff','--name-only','--no-renames',step['parent'],step['commit']).splitlines() == [
                    ref['path'], ledger_packet['before']['path']]
                disposition_ledger['steps'].append(step)
            for review_reference in component_reviews:
                append_component_review(review_reference)
            chip_ledger_ref = dict(path='compatibility/rc/main-current-chip-lifecycle-ledger-source-v1.json',
                sha256='daa01e5684b7018786b4ddfcbae600e1c42ead7d6dd38ac36421a72e98b7fc68',bytes=1113)
            chip_runtime_ledger_ref = dict(path='compatibility/rc/main-current-chip-lifecycle-ledger-source-v2.json',
                sha256='5986faed9d1648fb1dc83ddce76ee3bda54bde4ce03024e702c82a2a36d9695b',bytes=1326)
            chip_ledger = json.loads(self._member(chip_ledger_ref))
            chip_runtime_ledger = json.loads(self._member(chip_runtime_ledger_ref))
            assert chip_ledger['schema_version'] == 1 and chip_ledger['role'] == 'main-current-chip-lifecycle-ledger-transition'
            assert chip_runtime_ledger['schema_version'] == 2 and chip_runtime_ledger['role'] == 'main-current-chip-lifecycle-ledger-execution-transition'
            assert chip_runtime_ledger['previous'] == chip_ledger_ref
            assert chip_runtime_ledger['step']['changed_sha_ids'] == chip_ledger['step']['changed_sha_ids']
            assert chip_runtime_ledger['step']['evidence'] == chip_ledger['step']['evidence']
            chip_report, = chip_ledger['step']['evidence']
            assert chip_report['path'] == 'compatibility/rc/packed-upstream-source-chip-lifecycle-main-current-v2.json'
            chip_review = json.loads(self._member(chip_report))
            assert chip_review['source_scope_only'] is True and chip_review['actual_native_packed_or_floor_qualified'] is False
            assert sorted(chip_ledger['step']['changed_sha_ids']) == sorted(
                row['sha'] for row in chip_review['reviews'] if row['native_admission_required'])
            for ledger_packet, files in ((chip_ledger, [disposition_ledger['path'], chip_report['path']]),
                                         (chip_runtime_ledger, [disposition_ledger['path']])):
                assert ledger_packet['line'] == 'main' and ledger_packet['source_only'] is True
                assert ledger_packet['artifact_or_audit_admission_granted'] is False
                assert ledger_packet['before'] == disposition_ledger['steps'][-1]['after']
                step = ledger_packet['step']
                assert admission_git('diff','--name-only','--no-renames',step['parent'],step['commit']).splitlines() == files
                disposition_ledger['steps'].append(step)
            append_component_review(('component-examples-and-stepper',
                'a3a0f28a93f3e743dd9ebcf6969d9fb777cae788c5859a3c30a07e4575789ed7',1308,
                'Current source decisions for companion Stepper and component examples',6))
            append_component_review(('build-and-fixture',
                'c485068d897db64e1ba3780090acfbdf6caba9df64b12946ec6d2b1c70a1296a',1582,
                'Current main build, compiler and historical fixture source reviews',12))
            append_component_review(('scrolling-boundary',
                'f80f9bec926c05537c031c9ac57a8ae69917e0bdeed3629f038b6921fab8b923',1786,
                'Current scrolling peer and owned source boundary reviews',16))
            append_component_review(('historical-fixture-semantics',
                '784ca4985ed5d9f0ae1961449a7e12550d94b4bfbd41d226ee47bf233210ae28',1655,
                'Current historical fixture and private scheduler source reviews',13))
            append_component_review(('factories-and-virtual-table',
                '785eb0d49abb70354dafeac83fe9250249e32b459897470b5f9e3b2ebf84d225',1302,
                'Current source decisions for retained factories and virtual table fixtures',6))
            append_component_review(('services-and-peer-metadata',
                'ddd3840d24820b6ed23e41c98b9d4c4be613de93cfc879fda0ca54f57ca6b276',1350,
                'Current source decisions for owned services and peer metadata',7))
            append_component_review(('modules-and-selectors',
                '6e05332183c8d4e4a53c96755207ec4a10f71b59fbe2e2c2f92767082645b7b5',1541,
                'Current source reviews for legacy modules and peer selectors',11))
            append_component_review(('tooltip-event-routing',
                '5bb8837d03024813dafba4aa03e5068865cfa4ac83d38d1759b364d3ae996bf7',1040,
                'Current source decision for the legacy Tooltip keyboard and pointer boundary',1))
            tooltip_runtime_step = tooltip_owned['steps'][-1]
            tooltip_fixture_comparisons = {}
            tooltip_fixtures = [ref for ref in tooltip_runtime_step['evidence'] if ref['path'].startswith('testing/overlay-inherited/')]
            assert [ref['path'] for ref in tooltip_fixtures] == ['testing/overlay-inherited/consumer.ts',
                'testing/overlay-inherited/contracts-fixture.mjs']
            assert list(lifecycle_fixtures) == [ref['path'] for ref in tooltip_fixtures]
            for after in tooltip_fixtures:
                path = after['path']
                before = next(ref for ref in tooltip_aria['step']['evidence'] if ref['path'] == path)
                lifecycle_fixture = lifecycle_fixtures[path]
                assert lifecycle_fixture['before'] == after
                fixture_first, fixture_next = tooltip_aria['step']['commit'], tooltip_runtime_step['commit']
                assert admission_git('log','--format=%H','--reverse',fixture_first+'..HEAD','--',path).splitlines() == [
                    fixture_next,lifecycle_step['commit']]
                cuts = (fixture_first,fixture_next,lifecycle_step['parent'],lifecycle_step['commit'])
                fixture_images = _git_images(self.root,[dict(commit=cut,path=path) for cut in cuts])
                fixture_prior = fixture_images[fixture_first,path]
                fixture_previous = fixture_images[fixture_next,path]
                _matches(fixture_prior,before)
                _matches(fixture_previous,after)
                assert fixture_previous == fixture_images[lifecycle_step['parent'],path]
                assert self._member(lifecycle_fixture['after']) == fixture_images[lifecycle_step['commit'],path]
                tooltip_fixture_comparisons[path] = [(before,fixture_prior),(after,fixture_previous)]
            current_review_ref = dict(path='compatibility/rc/main-current-build-and-test-review-programs-v1.json',
                sha256='b0fe032e386f8fb3d52070c222d84bc9392c5678f42b6d0a0e7e44a8d6a0ae71', bytes=3455)
            current_review_raw = self._member(current_review_ref)
            current_review = json.loads(current_review_raw)
            assert current_review['schema_version'] == 1 and current_review['line'] == 'main'
            assert current_review['role'] == 'main-current-build-and-test-review-program-continuation'
            assert current_review['source_only'] is True and current_review['artifact_or_audit_admission_granted'] is False
            review_programs = {row['path']: row for row in current_review['programs']}
            assert list(review_programs) == ['scripts/retained-current-build-context.mjs',
                'scripts/retained-current-consolidation-context.mjs', 'scripts/retained-current-context-identity.mjs',
                'scripts/upstream-test-import-cleanup-evidence.mjs']
            validator_path = 'scripts/retained-validator-program-source.mjs'
            current_review_validator = dict(path=validator_path, source_parent='4610c00f1c7ff71c223dd7fc6d28cec6b939b6c2',
                source_commit='4d82e9e3d40ff9af2bd796caf38132baf41b7e11',
                before=dict(path=validator_path, sha256='730d15d2aa759e0873c4b7728aab41b98bf4d56018d6fcb44052087f5779a764', bytes=21248),
                after=dict(path=validator_path, sha256='e1f6c2f802d6f9ca3dbaf8db2352150a316a20646b41cecf9a230dea11147077', bytes=22890))
            review_programs[validator_path] = current_review_validator
            def build_review_ref(ref):
                return {key: ref[key] for key in ('path', 'sha256', 'bytes')}
            review_updates = [dict(path=path, base=step['source_parent'], before=build_review_ref(step['before']), steps=[
                dict(parent=step['source_parent'], commit=step['source_commit'], after=build_review_ref(step['after']),
                    evidence=(current_review['support'] if index == 0 else [current_review_ref] if path == validator_path else []))])
                for index, (path, step) in enumerate(review_programs.items())]
            matrix_control = json.loads(self._member(dict(path='compatibility/rc/main-current-matrix-control-owner-v1.json',
                sha256='b501681b1916365869022de4a80f1387bfac592c7408617b7c4795767ddaeb26', bytes=1759)))
            assert matrix_control['schema_version'] == 1 and matrix_control['line'] == 'main'
            assert matrix_control['role'] == 'main-current-autocomplete-control-matrix-source-owner'
            assert matrix_control['source_scope_only'] is True and matrix_control['artifact_or_audit_admission_granted'] is False
            assert [update['path'] for update in matrix_control['updates']] == [
                'scripts/current-tool-matrix-source.mjs', 'scripts/current_tool_matrix_source.py']
            frozen_inventory_owner = json.loads(self._member(dict(path='compatibility/rc/main-current-frozen-inventory-programs-v1.json',
                sha256='b7ea8de9181558302fe7aae674b431bf097dd3a77b691b66d3c35f9054a9abbf', bytes=1195)))
            assert frozen_inventory_owner['schema_version'] == 1 and frozen_inventory_owner['line'] == 'main'
            assert frozen_inventory_owner['role'] == 'main-current-frozen-inventory-programs'
            assert frozen_inventory_owner['source_only'] is True and frozen_inventory_owner['artifact_or_audit_admission_granted'] is False
            build_inventory_owner = json.loads(self._member(dict(path='compatibility/rc/main-current-build-test-inventory-owner-v1.json',
                sha256='06be72468c07d90a50c1eae87fa47820db3e92386755008626adabd0df68cf51', bytes=1009)))
            assert build_inventory_owner['schema_version'] == 1 and build_inventory_owner['line'] == 'main'
            assert build_inventory_owner['role'] == 'main-current-build-and-test-inventory-owner-continuation'
            assert build_inventory_owner['source_only'] is True and build_inventory_owner['artifact_or_audit_admission_granted'] is False
            assert build_inventory_owner['previous'] == dict(path='compatibility/rc/main-current-frozen-inventory-programs-v1.json',
                sha256='b7ea8de9181558302fe7aae674b431bf097dd3a77b691b66d3c35f9054a9abbf', bytes=1195)
            assert build_inventory_owner['step']['before'] == frozen_inventory_owner['step']['after']
            historical_reader = json.loads(self._member(dict(path='compatibility/rc/main-current-historical-sass-reader-and-owner-v1.json',
                sha256='582668337edfa35c87647892c6504d972e7a5ccec8c0d2cee39abe747aa47193', bytes=2081)))
            assert historical_reader['schema_version'] == 1 and historical_reader['line'] == 'main'
            assert historical_reader['role'] == 'main-current-historical-sass-reader-and-owner'
            assert historical_reader['source_only'] is True and historical_reader['artifact_or_audit_admission_granted'] is False
            assert historical_reader['previous'] == dict(path='compatibility/rc/main-current-build-test-inventory-owner-v1.json',
                sha256='06be72468c07d90a50c1eae87fa47820db3e92386755008626adabd0df68cf51', bytes=1009)
            assert historical_reader['step']['before'] == build_inventory_owner['step']['after']
            assert historical_reader['reader']['path'] == 'scripts/historical-repair-live-source-successor.mjs'
            assert historical_reader['bound_inputs'] == build_inventory_owner['bound_inputs'] + 2
            historical_support = historical_reader['support']
            assert [ref['path'] for ref in historical_support] == [
                'compatibility/rc/current-inventory-historical-repair-source-v7.json',
                'compatibility/rc/historical-repair-current-form-field-retirement-v1.json']
            history_support_requests = [dict(commit=historical_reader[key]['commit'],path=ref['path'])
                for key,ref in zip(('step','reader'),historical_support)]
            history_support_images = _git_images(self.root,history_support_requests)
            for request,ref in zip(history_support_requests,historical_support):
                assert self._member(ref) == history_support_images[request['commit'],ref['path']]
            self._member(frozen_inventory_owner['previous'])
            frozen_current_peer = json.loads(self._member(frozen_inventory_owner['frozen']))
            assert frozen_current_peer['role'] == 'main-current-frozen-peer-source-continuation'
            frozen_current_programs = {row['path']: row for row in frozen_current_peer['programs']}
            assert list(frozen_current_programs) == ['scripts/authored-use-inventory.mjs','scripts/prepare-bidi-physical-epoch.mjs']
            frozen_updates = [dict(path=row['path'],base=row['source_parent'],before=row['before'],
                steps=[dict(parent=row['source_parent'],commit=row['source_commit'],after=row['after'],evidence=[])])
                for row in frozen_current_programs.values()]
            frozen_roster_steps = frozen_current_peer['transitions']
            assert [len(row['rows']) for row in frozen_roster_steps] == [62,33,24]
            frozen_updates.append(dict(path='compatibility/f10/authored-dependency-dispositions.json',
                base=frozen_roster_steps[0]['source_parent'],before=frozen_roster_steps[0]['before'],
                steps=[dict(parent=row['source_parent'],commit=row['source_commit'],after=row['after'],
                            evidence=[*row['evidence'], *row['support']]) for row in frozen_roster_steps]))
            for update in [*ledger_continuations['updates'], slider_owner, *review_updates,
                    *matrix_control['updates'], *frozen_updates]:
                path, base, before, steps = (update[key] for key in ('path', 'base', 'before', 'steps'))
                assert before['path'] == path and steps and path not in self._terminal_sass_readers
                commits = [step['commit'] for step in steps]
                assert admission_git('log', '--format=%H', '--reverse', base + '..' + self._tool_history_end(path), '--', path).splitlines() == commits
                requests = [dict(commit=base, path=path)]
                for step in steps:
                    requests.extend([dict(commit=step['parent'], path=path), dict(commit=step['commit'], path=path)])
                    requests.extend(dict(commit=step['commit'], path=ref['path']) for ref in step['evidence'])
                images = _git_images(self.root, requests)
                old = current = images[base, path]
                _matches(old, before)
                for step in steps:
                    commit, parent, after, evidence = (step[key] for key in ('commit', 'parent', 'after', 'evidence'))
                    assert after['path'] == path
                    assert admission_git('rev-list', '--parents', '-n', '1', commit).split() == [commit, parent]
                    assert images[parent, path] == current
                    current = images[commit, path]
                    _matches(current, after)
                    for ref in evidence:
                        fixture_comparisons = tooltip_fixture_comparisons.get(ref['path'], [])
                        archived_bytes = next((image for identity,image in fixture_comparisons if identity == ref),None)
                        evidence_bytes = self._member(ref) if archived_bytes is None else archived_bytes
                        assert evidence_bytes == images[commit, ref['path']]
                assert self._member(steps[-1]['after']) == current
                self._terminal_sass_readers[path] = (before, after, old, current, base)
                self._terminal_reader_commits[path] = commits

            api_runtime = json.loads(self._member(dict(path='compatibility/rc/main-current-packed-api-node-runtime-followup-v1.json',
                sha256='591847ffe961b2e0da022e699d18368d028b26791c97d5dc3a9046620be21d58', bytes=6394)))
            assert api_runtime['role'] == 'main-current-packed-api-node-runtime-followup'
            assert api_runtime['schema_version'] == 1 and api_runtime['line'] == 'main' and api_runtime['source_only'] is True
            assert api_runtime['historical_programs_executed'] is False and api_runtime['artifact_or_audit_admission_granted'] is False
            assert (api_runtime['old_node'], api_runtime['current_node']) == ('24.21.0', '24.22.3')
            api_parent, api_commit = api_runtime['source_parent'], api_runtime['source_commit']
            assert admission_git('rev-list', '--parents', '-n', '1', api_commit).split() == [api_commit, api_parent]
            admission_git('merge-base', '--is-ancestor', api_commit, 'HEAD')
            api_paths = [row['path'] for row in api_runtime['changes']]
            assert len(set(api_paths)) == 12
            assert admission_git('diff', '--name-only', '--no-renames', api_parent, api_commit).splitlines() == api_paths
            api_images = _git_images(self.root, [dict(commit=revision, path=path)
                for path in api_paths for revision in (api_parent, api_commit)])
            for row in api_runtime['changes']:
                path, before, after = row['path'], row['before'], row['after']
                assert re.fullmatch(r'scripts/api-[a-z-]+\.mjs', path)
                assert path == before['path'] == after['path']
                assert admission_git('log', '--format=%H', api_parent + '..' + self._tool_history_end(path), '--', path).strip() == api_commit
                old, current = (api_images[revision, path] for revision in (api_parent, api_commit))
                _matches(old, before)
                _matches(current, after)
                old_node, new_node = api_runtime['old_node'].encode(), api_runtime['current_node'].encode()
                assert old.count(old_node) == row['runtime_pin_replacements'] and old.replace(old_node, new_node) == current
                assert self._member(after) == current
                self._node_api_readers[path] = (before, after, old, current, api_commit)

            verifier = json.loads(self._member(dict(path='compatibility/rc/main-current-sass-and-overlay-verifier-programs-v1.json',
                sha256='4650a164eb241c20bf57cc93d61c11802af15f25169c20b9ae740edb4b30083b', bytes=12134)))
            assert verifier['schema_version'] == 1 and verifier['line'] == 'main'
            assert verifier['role'] == 'Current main Sass and inherited Overlay verification source programs'
            assert verifier['source_only'] is True and verifier['artifact_or_audit_admission_granted'] is False
            base, tip = verifier['base'], verifier['tip']
            admission_git('merge-base','--is-ancestor',base,tip)
            admission_git('merge-base','--is-ancestor',tip,'HEAD')
            paths = [row['path'] for row in [*verifier['programs'], *verifier['resources']]]
            assert len(set(paths)) == len(paths) == 16
            assert admission_git('diff','--name-only','--no-renames',base,tip).splitlines() == sorted(paths)
            for ref in verifier['resources']:
                current = _git_images(self.root,[dict(commit=tip,path=ref['path'])])[tip,ref['path']]
                assert self._member(ref) == current
            aria_programs = [row['path'] for row in tooltip_aria['programs']]
            assert aria_programs == ['scripts/overlay-inherited-native-run.mjs',
                'scripts/upstream-artifact-behavior-evidence.mjs', 'scripts/upstream-overlay-inherited-evidence.mjs']
            aria_commit, aria_parent, aria_inputs = (tooltip_aria['step'][key] for key in ('commit','parent','evidence'))
            aria_paths = sorted([tooltip_aria['before']['path'], *aria_programs, *(ref['path'] for ref in aria_inputs)])
            assert admission_git('diff','--name-only','--no-renames',aria_parent,aria_commit).splitlines() == aria_paths
            verifier_programs = {row['path']: row for row in verifier['programs']}
            aggregate_guard_steps = (
                dict(path='compatibility/rc/main-current-ordered-aggregate-source-guard-programs-v1.json', sha256='7889fae1ca789c3959a4c79e9c742f04f8d75502379ea3aca5d813b40aa2962b', bytes=1479),
                dict(path='compatibility/rc/main-current-ordered-aggregate-source-guard-programs-v2.json', sha256='96983a851314cd05ad6e2dac97164d76ea029be2f62e2b0b0fd4986715c77972', bytes=1479),
                dict(path='compatibility/rc/main-current-ordered-aggregate-source-guard-programs-v3.json', sha256='8334965da37649c34578cb21e5cd8dccbde714af2234eb59169e7ea1655bfc57', bytes=1479),
                dict(path='compatibility/rc/main-current-ordered-aggregate-source-guard-programs-v4.json', sha256='855160e0a45b41bc52ea788f331f1dd9c5115117c7d1b7ffbe403bd1089cc53e', bytes=1479),
            )
            for version, ref in enumerate(aggregate_guard_steps, 1):
                aggregate_guard = json.loads(self._member(ref))
                assert aggregate_guard['schema_version'] == 1 and aggregate_guard['line'] == 'main'
                assert aggregate_guard['role'] == 'main-current-ordered-aggregate-source-guard-programs'
                assert aggregate_guard['source_only'] is True and aggregate_guard['artifact_or_audit_admission_granted'] is False
                parent, commit, resource = (aggregate_guard[key] for key in ('source_parent','source_commit','resource'))
                paths = [row['path'] for row in aggregate_guard['programs']]
                assert paths == ['scripts/sass-ordered-button-source-guard.mjs','scripts/sass_ordered_button_source_guard.py']
                assert resource['path'] == f'fixtures/sass/main-ordered-aggregate-density-reader-continuation-v{version}.json'
                assert admission_git('rev-list','--parents','-n','1',commit).split() == [commit,parent]
                assert admission_git('diff','--name-only','--no-renames',parent,commit).splitlines() == [resource['path'], *paths]
                image = _git_images(self.root,[dict(commit=commit,path=resource['path'])])
                assert self._member(resource) == image[commit,resource['path']]
                for row in aggregate_guard['programs']:
                    program = verifier_programs[row['path']]
                    assert program['steps'][-1]['after'] == row['before']
                    program['steps'].append(dict(commit=commit,parent=parent,before=row['before'],after=row['after']))
            owned_programs = [row['path'] for row in tooltip_owned['programs']]
            assert owned_programs == ['scripts/upstream-artifact-behavior-evidence.mjs',
                'scripts/upstream-overlay-inherited-evidence.mjs']
            owned_paths = sorted([tooltip_owned['before']['path'], *owned_programs,
                *(ref['path'] for ref in tooltip_runtime_step['evidence'])])
            assert admission_git('diff','--name-only','--no-renames',tooltip_runtime_step['parent'],
                tooltip_runtime_step['commit']).splitlines() == owned_paths
            for programs, source_step in [(tooltip_aria['programs'],tooltip_aria['step']),
                    (tooltip_owned['programs'],tooltip_runtime_step)]:
                for row in programs:
                    path, before, after = (row[key] for key in ('path','before','after'))
                    prior_program = verifier_programs.get(path)
                    if prior_program:
                        assert prior_program['steps'][-1]['after'] == before
                    step = dict(commit=source_step['commit'],parent=source_step['parent'],before=before,after=after)
                    verifier_programs[path] = dict(path=path,before=prior_program['before'] if prior_program else before,
                        steps=[*(prior_program['steps'] if prior_program else []),step])
            historical_program = historical_reader['reader']
            packed_behavior_program = packed_behavior['program']
            packed_behavior_path = packed_behavior_program['path']
            assert packed_behavior_path == 'scripts/upstream-artifact-behavior-evidence.mjs'
            assert verifier_programs[packed_behavior_path]['steps'][-1]['after'] == packed_behavior_program['before']
            verifier_programs[packed_behavior_path]['steps'].append(
                {key:value for key,value in packed_behavior_program.items() if key != 'path'})
            table_verifier = json.loads(self._member(dict(path='compatibility/rc/main-current-table-verifier-programs-v1.json',
                sha256='dd0bca9e56064a1a30b031c005d56a0c42bbf00e2efe1977d314f6de04f9c848', bytes=3403)))
            assert table_verifier['schema_version'] == 1 and table_verifier['line'] == 'main'
            assert table_verifier['role'] == 'main-current-inherited-table-verifier-programs'
            assert table_verifier['source_only'] is True and table_verifier['artifact_or_audit_admission_granted'] is False
            table_parent, table_commit = (table_verifier[key] for key in ('source_parent','source_commit'))
            table_paths = [row['path'] for row in table_verifier['programs']]
            assert table_paths == ['scripts/table-inherited-native-run.mjs','scripts/upstream-table-inherited-evidence.mjs']
            assert admission_git('diff','--name-only','--no-renames',table_parent,table_commit).splitlines() == table_paths
            self._member(table_verifier['toolchain_record'])
            assert [row['path'] for row in table_verifier['tool_inputs']] == ['pnpm-lock.yaml','toolchain-lock.json','package.json']
            for table_input in table_verifier['tool_inputs']:
                path, tool_previous, before, after, commits, patch = (table_input[key] for key in
                    ('path','before_commit','before','after','commits','patch_sha256'))
                tool_images = _git_images(self.root,[dict(commit=revision,path=path) for revision in (tool_previous,table_parent)])
                _matches(tool_images[tool_previous,path],before)
                assert self._member(after) == tool_images[table_parent,path]
                history_end = table_parent if path == 'pnpm-lock.yaml' else 'HEAD'
                if history_end == 'HEAD' and path in bootstrap_refs:
                    commits = [*commits,pnpm_bootstrap]
                assert admission_git('log','--format=%H','--reverse',
                    tool_previous+'..'+history_end,'--',path).splitlines() == commits
                delta = admission_git('diff','--full-index','--no-ext-diff','--no-textconv',tool_previous,table_parent,'--',path)
                assert hashlib.sha256(delta.encode()).hexdigest() == patch
            for table_program in table_verifier['programs']:
                path, before, after = (table_program[key] for key in ('path','before','after'))
                prior_program = verifier_programs.get(path)
                if prior_program:
                    assert prior_program['steps'][-1]['after'] == before
                step = dict(commit=table_commit,parent=table_parent,before=before,after=after)
                verifier_programs[path] = dict(path=path,before=prior_program['before'] if prior_program else before,
                    steps=[*(prior_program['steps'] if prior_program else []),step])
            native_seal = json.loads(self._member(dict(path='compatibility/rc/main-current-native-seal-historical-reader-v1.json',
                sha256='07b8139bcc26ee901dbb739e148bd4a980b5d4b57652e15658a283098a1ffdd0', bytes=7599)))
            assert native_seal['schema_version'] == 1 and native_seal['line'] == 'main'
            assert native_seal['role'] == 'main-current-native-seal-and-historical-input-programs'
            assert native_seal['source_only'] is True and native_seal['artifact_or_audit_admission_granted'] is False
            assert native_seal['previous'] == dict(path='compatibility/rc/main-current-historical-sass-reader-and-owner-v1.json',
                sha256='582668337edfa35c87647892c6504d972e7a5ccec8c0d2cee39abe747aa47193', bytes=2081)
            assert native_seal['owner']['before'] == historical_reader['step']['after']
            assert native_seal['owner_bound_inputs'] == historical_reader['bound_inputs']+1
            native_paths = [row['path'] for row in native_seal['programs']]
            assert native_paths == ['scripts/datepicker-inherited-native-run.mjs','scripts/historical-contract-repair-source.mjs',
                'scripts/rc_acceptance.py','scripts/revalidate-datepicker-inherited.mjs','scripts/revalidate-table-inherited.mjs']
            native_support = [ref['path'] for ref in native_seal['support']]
            assert native_support == ['compatibility/rc/main-current-historical-toolchain-reader-v1.json',
                'compatibility/rc/datepicker-inherited-sass-toolchain-main-x64.json']
            native_tip = native_seal['tip']
            assert admission_git('diff','--name-only','--no-renames',native_seal['base'],native_tip).splitlines() == sorted(
                [*native_paths,native_seal['owner']['after']['path'],*native_support])
            native_images = _git_images(self.root,[dict(commit=native_tip,path=path) for path in native_support])
            for ref in native_seal['support']:
                assert self._member(ref) == native_images[native_tip,ref['path']]
            for native_program in native_seal['programs']:
                assert native_program['path'] not in verifier_programs
                verifier_programs[native_program['path']] = native_program
            replay_source = json.loads(self._member(dict(
                path='compatibility/rc/main-relocated-native-browser-replay-source-v1.json',
                sha256='b54a1a41b21ef8533539d203819e00820805e3573c55ce050033bb05b161b2cc', bytes=2834)))
            assert replay_source['schema_version'] == 1 and replay_source['line'] == 'main'
            assert replay_source['role'] == 'main-relocated-native-browser-replay-source'
            assert replay_source['source_only'] is True and replay_source['artifact_or_audit_admission_granted'] is False
            replay_commit, replay_parent = replay_source['source_commit'], replay_source['source_parent']
            assert admission_git('rev-list','--parents','-n','1',replay_commit).split() == [replay_commit, replay_parent]
            admission_git('merge-base','--is-ancestor',replay_commit,'HEAD')
            replay_paths = ['scripts/browser-evidence-paths.mjs','scripts/rc_acceptance.py',
                'scripts/revalidate-datepicker-inherited.mjs','scripts/revalidate-overlay-inherited.mjs',
                'scripts/revalidate-table-inherited.mjs','tests/overlay-inherited-live-test.mjs']
            assert [row['path'] for row in replay_source['programs']] == replay_paths
            assert admission_git('diff','--name-only','--no-renames',replay_parent,replay_commit).splitlines() == replay_paths
            replay_programs = {row['path']:row for row in replay_source['programs']}
            for path in ('scripts/browser-evidence-paths.mjs','tests/overlay-inherited-live-test.mjs'):
                before, after = (replay_programs[path][key] for key in ('before','after'))
                if before is None:
                    assert path == replay_paths[0]
                    assert not admission_git('ls-tree','-z',replay_parent,'--',path)
                else:
                    assert before['path'] == path
                    _matches(_git_images(self.root,[dict(commit=replay_parent,path=path)])[replay_parent,path],before)
                assert after['path'] == path
                _matches(_git_images(self.root,[dict(commit=replay_commit,path=path)])[replay_commit,path],after)
                self._member(after)
            overlay_ref = dict(path='compatibility/rc/main-current-overlay-seal-source-v1.json',
                sha256='0e5f86334c80b79f9c6e0a419a0dabc0c7ed0e11d6496325c890cb2fd18bf005', bytes=2330)
            overlay_seal = json.loads(self._member(overlay_ref))
            assert overlay_seal['schema_version'] == 1 and overlay_seal['line'] == 'main'
            assert overlay_seal['role'] == 'main-current-overlay-seal-source-programs'
            assert overlay_seal['source_only'] is True and overlay_seal['artifact_or_audit_admission_granted'] is False
            overlay_commit, overlay_parent = overlay_seal['source_commit'], overlay_seal['source_parent']
            assert admission_git('rev-list','--parents','-n','1',overlay_commit).split() == [overlay_commit, overlay_parent]
            overlay_paths = ['scripts/check-upstream-audit-disposition.mjs', 'scripts/rc_acceptance.py',
                'scripts/revalidate-overlay-inherited.mjs', 'scripts/upstream-overlay-inherited-evidence.mjs']
            assert [row['path'] for row in overlay_seal['programs']] == overlay_paths
            assert admission_git('diff','--name-only','--no-renames',overlay_parent,overlay_commit).splitlines() == overlay_paths
            for row in overlay_seal['programs']:
                path, before, after = row['path'], row['before'], row['after']
                assert after['path'] == path
                patch = admission_git('diff','--full-index','--no-ext-diff','--no-textconv',overlay_parent,overlay_commit,'--',path)
                assert hashlib.sha256(patch.encode()).hexdigest() == row['patch_sha256']
                if before is None:
                    assert path == 'scripts/revalidate-overlay-inherited.mjs'
                    assert not admission_git('ls-tree','-z',overlay_parent,'--',path)
                    assert admission_git('log','--format=%H','--reverse',overlay_parent+'..HEAD','--',path).splitlines() == [overlay_commit,replay_commit]
                    replay = replay_programs[path]
                    assert replay['before'] == after
                    history = _git_images(self.root,[dict(commit=c,path=path) for c in (overlay_commit,replay_parent,replay_commit)])
                    old, current = history[overlay_commit,path], history[replay_commit,path]
                    _matches(old,after)
                    assert history[replay_parent,path] == old
                    assert replay['after']['path'] == path
                    _matches(current,replay['after'])
                    assert self._member(replay['after']) == current
                    self._verifier_sass_readers[path] = (after,replay['after'],old,current,overlay_commit,
                        [replay_commit],{after['sha256']:(after,old,overlay_commit)})
                    continue
                assert before['path'] == path
                prior_overlay_program = verifier_programs.get(path)
                if prior_overlay_program:
                    assert prior_overlay_program['steps'][-1]['after'] == before
                step = dict(commit=overlay_commit,parent=overlay_parent,before=before,after=after)
                verifier_programs[path] = dict(path=path,before=prior_overlay_program['before'] if prior_overlay_program else before,
                    steps=[*(prior_overlay_program['steps'] if prior_overlay_program else []),step])
            for lifecycle_program in overlay_lifecycle['programs']:
                path = lifecycle_program['path']
                program_steps = verifier_programs[path]['steps']
                assert program_steps[-1]['after'] == lifecycle_program['before']
                program_steps.append(dict(commit=lifecycle_step['commit'],parent=lifecycle_step['parent'],
                    before=lifecycle_program['before'],after=lifecycle_program['after']))
            for path in ('scripts/rc_acceptance.py','scripts/revalidate-datepicker-inherited.mjs',
                         'scripts/revalidate-table-inherited.mjs'):
                before, after = (replay_programs[path][key] for key in ('before','after'))
                steps = verifier_programs[path]['steps']
                assert steps[-1]['after'] == before
                steps.append(dict(commit=replay_commit,parent=replay_parent,before=before,after=after))
            historical_path, historical_before = (historical_program[key] for key in ('path','before'))
            assert historical_path not in verifier_programs
            verifier_programs[historical_path] = dict(path=historical_path,before=historical_before,
                steps=[{key:value for key,value in historical_program.items() if key != 'path'}])
            for program in verifier_programs.values():
                path,before,steps = (program[key] for key in ('path','before','steps'))
                assert before['path'] == path and steps
                commits = [step['commit'] for step in steps]
                continuation = self._verifier_sass_readers.get(path)
                terminal_revision = continuation[4] if continuation else 'HEAD'
                assert admission_git('log','--format=%H','--reverse',base+'..'+terminal_revision,'--',path).splitlines() == commits
                requests = [dict(commit=base,path=path)]
                requests.extend(dict(commit=step[key],path=path) for step in steps for key in ('parent','commit'))
                images = _git_images(self.root,requests)
                old = current = images[base,path]
                prior, comparisons = before, {}
                _matches(old,before)
                for step in steps:
                    commit,parent,after = (step[key] for key in ('commit','parent','after'))
                    assert admission_git('rev-list','--parents','-n','1',commit).split() == [commit,parent]
                    assert step['before'] == prior and images[parent,path] == current
                    comparisons[prior['sha256']] = (prior,current,parent)
                    current = images[commit,path]
                    assert after['path'] == path
                    _matches(current,after)
                    prior = after
                if continuation:
                    later_before, later_after, later_old, later_current, _, later_commits, later_comparisons = continuation
                    assert prior == later_before and current == later_old
                    self._verifier_sass_readers[path] = (before,later_after,old,later_current,base,
                        commits+later_commits,{**comparisons,**later_comparisons})
                else:
                    assert self._read(path) == current
                    self._verifier_sass_readers[path] = (before,prior,old,current,base,commits,comparisons)

            terminal = json.loads(self._member(dict(path='compatibility/rc/main-current-sass-terminal-verification-programs-v1.json',
                sha256='487ef5a6d8d2fa71d8523a35e24a0577e055dedaa92c438d23783a42c09aa44f', bytes=10825)))
            assert terminal['schema_version'] == 1 and terminal['role'] == 'main-sass-current-toolchain-verification-programs'
            assert terminal['line'] == 'main' and terminal['source_only'] is True
            assert terminal['historical_programs_executed'] is False and terminal['artifact_or_audit_admission_granted'] is False
            terminal_base, terminal_tip = terminal['source_base'], terminal['source_tip']
            admission_git('merge-base', '--is-ancestor', terminal_base, terminal_tip)
            admission_git('merge-base', '--is-ancestor', terminal_tip, 'HEAD')
            terminal_paths = [row['path'] for row in terminal['programs']]
            assert len(set(terminal_paths)) == 18
            assert admission_git('diff', '--name-only', '--no-renames', terminal_base, terminal_tip,
                                 '--', 'scripts').splitlines() == terminal_paths
            terminal_images = _git_images(self.root, [dict(commit=revision, path=path)
                for path in terminal_paths for revision in (terminal_base, terminal_tip)])
            for row in terminal['programs']:
                path, before, after = row['path'], row['before'], row['after']
                assert path == before['path'] == after['path']
                post = self._verifier_sass_readers.get(path)
                end = post[4] if post else 'HEAD'
                assert admission_git('log', '--format=%H', '--reverse', terminal_base + '..' + end,
                                     '--', path).splitlines() == row['commits']
                old, current = (terminal_images[revision, path] for revision in (terminal_base, terminal_tip))
                _matches(old, before)
                _matches(current, after)
                assert self._member(after) == current
                self._terminal_sass_readers[path] = (before, after, old, current, terminal_base)
                self._terminal_reader_commits[path] = row['commits']

            sass_runtime = json.loads(self._member(dict(path='compatibility/rc/main-current-sass-node-runtime-followup-v1.json',
                sha256='8904d0bd0494d0690e972a0ce7b4a50e9a98293dbef000d1cdeaefa923a15e0c', bytes=10323)))
            assert sass_runtime['role'] == 'main-current-sass-node-runtime-followup'
            assert sass_runtime['schema_version'] == 1 and sass_runtime['line'] == 'main' and sass_runtime['source_only'] is True
            assert sass_runtime['historical_programs_executed'] is False and sass_runtime['artifact_or_audit_admission_granted'] is False
            assert (sass_runtime['old_node'], sass_runtime['current_node']) == (api_runtime['old_node'], api_runtime['current_node'])
            sass_parent, sass_commit = sass_runtime['source_parent'], sass_runtime['source_commit']
            assert admission_git('rev-list', '--parents', '-n', '1', sass_commit).split() == [sass_commit, sass_parent]
            admission_git('merge-base', '--is-ancestor', sass_commit, 'HEAD')
            sass_paths = [row['path'] for row in sass_runtime['changes']]
            assert len(set(sass_paths)) == 21
            assert admission_git('diff', '--name-only', '--no-renames', sass_parent, sass_commit).splitlines() == sass_paths
            sass_images = _git_images(self.root, [dict(commit=revision, path=path)
                for path in sass_paths for revision in (sass_parent, sass_commit)])
            engine_path = 'scripts/sass-expected-snapshot-engine.mjs'
            old_engine, current_engine = (sass_images[revision, engine_path] for revision in (sass_parent, sass_commit))
            old_version, current_version = sass_runtime['old_node'].encode(), sass_runtime['current_node'].encode()
            old_engine_sha, current_engine_sha = sass_runtime['old_engine'], sass_runtime['current_engine']
            assert _hash(old_engine) == old_engine_sha and _hash(current_engine) == current_engine_sha
            assert old_engine.replace(old_version, current_version) == current_engine
            for row in sass_runtime['changes']:
                path, before, after = row['path'], row['before'], row['after']
                assert re.fullmatch(r'scripts/[a-z0-9_-]+\.(mjs|py)', path)
                assert path == before['path'] == after['path']
                assert admission_git('log', '--format=%H', sass_parent + '..' + self._tool_history_end(path), '--', path).strip() == sass_commit
                old, current = (sass_images[revision, path] for revision in (sass_parent, sass_commit))
                _matches(old, before)
                _matches(current, after)
                edited = old.replace(old_version, current_version).replace(old_engine_sha.encode(), current_engine_sha.encode())
                manifests = re.search(rb"const oldManifest='([a-f0-9]{64})',newManifest='([a-f0-9]{64})';", edited)
                if manifests:
                    previous_projection = _hash(old_engine.replace(*manifests.groups())).encode()
                    current_projection = _hash(current_engine.replace(*manifests.groups())).encode()
                    edited = edited.replace(previous_projection, current_projection)
                assert edited == current, 'unexpected Sass runtime edit ' + path
                assert self._member(after) == current
                self._node_sass_readers[path] = (before, after, old, current, sass_commit)

            admission_git('merge-base', '--is-ancestor', admission_base, admission_tip)
            admission_git('merge-base', '--is-ancestor', admission_tip, 'HEAD')
            changes = admission['changes']
            assert len({row['path'] for row in changes}) == 26
            expected = [('M' if row['before'] else 'A') + '\t' + row['path'] for row in changes]
            assert admission_git('diff', '--name-status', '--no-renames',
                                 admission_base+'..'+admission_tip).splitlines() == expected
            authored_tests = json.loads(self._member(dict(path='compatibility/rc/main-current-authored-use-verifier-tests-v1.json',
                sha256='069388d35a6aca5d303a5cb40832e4eb324158741661acca1eca46dd04cdc2a4', bytes=1279)))
            assert authored_tests['schema_version'] == 1 and authored_tests['line'] == 'main'
            assert authored_tests['role'] == 'main current authored use verifier test source transitions'
            assert authored_tests['source_only'] is True and authored_tests['artifact_or_audit_admission_granted'] is False
            test_parent, test_commit = (authored_tests[key] for key in ('parent','commit'))
            assert (test_parent, test_commit) == (current_authored['step']['parent'], current_authored['step']['commit'])
            test_paths = [row['path'] for row in authored_tests['programs']]
            assert test_paths == ['tests/current_authored_full_admission_probe.mjs','tests/current_authored_physical_frame_probe.mjs']
            assert admission_git('diff','--name-only','--no-renames',test_parent,test_commit,'--','tests/').splitlines() == test_paths
            images = _git_images(self.root,[dict(commit=revision,path=path) for revision in (test_parent,test_commit) for path in test_paths])
            for program in authored_tests['programs']:
                path,before,after = (program[key] for key in ('path','before','after'))
                old,current = (images[revision,path] for revision in (test_parent,test_commit))
                assert next(row for row in changes if row['path']==path)['after'] == before
                _matches(old,before)
                _matches(current,after)
                assert self._member(after) == current
                assert admission_git('log','--format=%H','--reverse',test_parent+'..HEAD','--',path).splitlines() == [test_commit]
                assert path not in self._verifier_sass_readers
                self._verifier_sass_readers[path] = (before,after,old,current,test_parent,[test_commit],
                    {before['sha256']:(before,old,test_parent)})
            admission_images = _git_images(self.root, [
                dict(commit=revision, path=row['path']) for row in changes
                for revision in ((admission_base, admission_tip) if row['before'] else (admission_tip,))])
            for row in changes:
                path, before, after = row['path'], row['before'], row['after']
                assert path == after['path']
                node_api = self._node_api_readers.get(path)
                if node_api:
                    assert after == node_api[0]
                expected_history = [*row['commits'], node_api[4]] if node_api else row['commits']
                assert admission_git('log', '--format=%H', '--reverse', admission_base+'..'+self._tool_history_end(path),
                                     '--', path).splitlines() == expected_history
                current = admission_images[admission_tip, path]
                _matches(current, after)
                assert self._member(after) == current
                if before:
                    assert path == before['path']
                    old = admission_images[admission_base, path]
                    _matches(old, before)
                    assert path not in self._form_field_readers
                    self._form_field_readers[path] = (before, after, old, current)
                    form_field_admission[path] = row
            owner_path = bidi_owner['before']['path']
            history = owner_source['owner_history']
            assert [row['path'] for row in history] == [owner_path] * 35
            owner_runtime = json.loads(self._member(dict(path='compatibility/rc/main-current-inventory-node-runtime-owner-v1.json',
                sha256='5bf2fe0abbbf20271d34a54ecec5b09926a8f168fda131f5f02c1deac50a04f1', bytes=772)))
            assert owner_runtime['schema_version'] == 1 and owner_runtime['role'] == 'main-current-inventory-node-runtime-owner'
            assert owner_runtime['line'] == 'main' and owner_runtime['source_only'] is True
            assert owner_runtime['historical_programs_executed'] is False and owner_runtime['artifact_or_audit_admission_granted'] is False
            owner_parent, owner_commit = owner_runtime['parent'], owner_runtime['commit']
            assert owner_parent == sass_commit
            assert owner_runtime['before']['path'] == owner_runtime['after']['path'] == owner_path
            assert admission_git('rev-list', '--parents', '-n', '1', owner_commit).split() == [owner_commit, owner_parent]
            owner_terminal = json.loads(self._member(dict(path='compatibility/rc/main-current-inventory-terminal-owner-v1.json',
                sha256='951ec7d206db6986aaeb55fc297df1364ddfe8efe5c9cf7cac398fd6dc1dbba7', bytes=1610)))
            assert owner_terminal['schema_version'] == 1 and owner_terminal['role'] == 'main-current-inventory-source-terminal-owner'
            assert owner_terminal['line'] == 'main' and owner_terminal['source_only'] is True
            assert owner_terminal['historical_programs_executed'] is False and owner_terminal['artifact_or_audit_admission_granted'] is False
            assert owner_terminal['previous'] == dict(path='compatibility/rc/main-current-inventory-node-runtime-owner-v1.json',
                sha256='5bf2fe0abbbf20271d34a54ecec5b09926a8f168fda131f5f02c1deac50a04f1', bytes=772)
            assert len(owner_terminal['steps']) == 2
            overlay_owner = json.loads(self._member(dict(path='compatibility/rc/main-current-overlay-seal-owner-v1.json',
                sha256='8ad50c00ef97fc18c814cb0576980943d538839adc52091c38d906d39fbf2fb7', bytes=996)))
            assert overlay_owner['schema_version'] == 1 and overlay_owner['line'] == 'main'
            assert overlay_owner['role'] == 'main-current-overlay-seal-inventory-owner'
            assert overlay_owner['source_only'] is True and overlay_owner['artifact_or_audit_admission_granted'] is False
            assert overlay_owner['source_programs'] == overlay_ref
            assert overlay_owner['owner']['before'] == native_seal['owner']['after']
            assert overlay_owner['bound_inputs'] == native_seal['owner_bound_inputs'] + 1
            assert admission_git('diff','--name-only','--no-renames',overlay_owner['owner']['parent'],
                overlay_owner['owner']['commit']).splitlines() == [overlay_ref['path'],owner_path]
            owner_transitions = [*owner_terminal['steps'], frozen_inventory_owner['step'],
                build_inventory_owner['step'], historical_reader['step'], native_seal['owner'],overlay_owner['owner']]
            actual_history = subprocess.check_output(['git', '--no-replace-objects', 'log', '--format=%H',
                '--reverse', owner38['source_base'] + '..' + self._tool_history_end(owner_path), '--', owner_path],
                cwd=self.root, env=bidi_env, text=True).splitlines()
            assert actual_history == [*[row['commit'] for row in history], owner_commit,
                *[row['commit'] for row in owner_transitions]]
            assert [row['path'] for row in owner_source['live']] == ['scripts/check-upstream-audit-disposition.mjs',
                'scripts/authored-use-inventory.mjs', 'compatibility/f10/authored-dependency-dispositions.json']
            current_inputs = [*owner_source['live'], *owner_source['authored_tool_support'],
                              owner_source['ordinary_density_source'], *owner_source['isolated_density_sources']]
            owner_images = _git_images(self.root, history + current_inputs)
            def reference_at(row):
                return {key: row[key] for key in ('path', 'sha256', 'bytes')}
            def committed_at(row):
                return owner_images[row['commit'], row['path']]
            for row in history + owner_source['live']:
                _matches(committed_at(row), reference_at(row))
            assert reference_at(history[0]) == owner38['after']
            assert committed_at(history[0]) == owner38_bytes
            assert owner_runtime['before'] == reference_at(history[-1])
            owner_runtime_images = _git_images(self.root, [dict(commit=revision, path=owner_path)
                for revision in (owner_parent, owner_commit)])
            assert owner_runtime_images[owner_parent, owner_path] == committed_at(history[-1])
            current_owner_bytes = owner_runtime_images[owner_commit, owner_path]
            owner_current = owner_runtime['after']
            _matches(current_owner_bytes, owner_current)
            owner_steps = [(owner_current, current_owner_bytes)]
            for step in owner_transitions:
                step_commit, step_parent = step['commit'], step['parent']
                assert admission_git('rev-list', '--parents', '-n', '1', step_commit).split() == [step_commit, step_parent]
                assert step['before'] == owner_current and step['after']['path'] == owner_path
                step_images = _git_images(self.root, [dict(commit=revision, path=owner_path)
                    for revision in (step_parent, step_commit)])
                assert step_images[step_parent, owner_path] == current_owner_bytes
                current_owner_bytes = step_images[step_commit, owner_path]
                owner_current = step['after']
                _matches(current_owner_bytes, owner_current)
                owner_steps.append((owner_current, current_owner_bytes))
            assert self._member(owner_current) == current_owner_bytes
            # These current members also participate in the JS inventory owner's physical guard.
            inventory_support = owner_source['live_owner_support']
            assert len({ref['path'] for ref in inventory_support}) == len(inventory_support)
            for ref in inventory_support:
                self._member(ref)
            peer_ref = owner_source['form_field_peer_programs']
            assert peer_ref in inventory_support
            form_field_peer = json.loads(self._member(peer_ref))
            assert form_field_peer['schema_version'] == 1
            assert form_field_peer['role'] == 'main-current-form-field-peer-state-programs'
            assert form_field_peer['line'] == 'main' and form_field_peer['source_only'] is True
            assert form_field_peer['historical_programs_executed'] is False
            assert form_field_peer['release_admission_granted'] is False
            assert form_field_peer['g11_claim'] == 'not-passed'
            peer_parent, peer_commit = form_field_peer['parent'], form_field_peer['commit']
            assert peer_parent == 'fb4395c867538ab9bbe01c4b7eaf00b77008d49a'
            assert peer_commit == 'df139355c43977f4676cc5e2cf0c9ea0802a9a2f'

            def peer_git(*args):
                return subprocess.check_output(['git', '--no-replace-objects', *args],
                                               cwd=self.root, env=bidi_env)

            followup = json.loads(self._member(dict(
                path='compatibility/rc/current-main-sass-source-reader-followups-v1.json',
                sha256='1389654a1a2732d2450a634fbf49007ac9190e7d6780ef43ff802eb87416a880', bytes=9667)))
            assert followup['schema_version'] == 1 and followup['role'] == 'current-main-sass-source-reader-followups'
            assert followup['line'] == 'main' and followup['source_only'] is True
            assert followup['historical_programs_executed'] is False and followup['artifact_or_audit_admission_granted'] is False
            followup_base, followup_tip, groups = followup['source_base'], followup['source_tip'], followup['groups']
            assert list(groups) == ['select_layout', 'tool_history', 'isolated_density']
            assert [len(rows) for rows in groups.values()] == [2, 10, 4]
            peer_git('merge-base', '--is-ancestor', followup_base, followup_tip)
            peer_git('merge-base', '--is-ancestor', followup_tip, 'HEAD')
            followup_rows = [row for rows in groups.values() for row in rows]
            assert peer_git('diff', '--name-only', '--no-renames', followup_base, followup_tip).decode().splitlines() == sorted(
                row['path'] for row in followup_rows)
            followup_images = _git_images(self.root, [dict(commit=commit, path=row['path'])
                for row in followup_rows for commit in (followup_base, followup_tip)])
            sass_reader_followups = {}
            for row in followup_rows:
                path = row['path']
                assert path == row['before']['path'] == row['after']['path'] and path not in sass_reader_followups
                runtime_reader = self._node_sass_readers.get(path)
                if runtime_reader:
                    assert row['after'] == runtime_reader[0]
                expected_history = [*row['commits'], runtime_reader[4]] if runtime_reader else row['commits']
                followup_history = peer_git('log', '--format=%H', '--reverse', followup_base + '..' + self._tool_history_end(path), '--', path)
                assert followup_history.decode().splitlines() == expected_history
                old, current = (followup_images[commit, path] for commit in (followup_base, followup_tip))
                _matches(old, row['before'])
                _matches(current, row['after'])
                assert self._member(row['after']) == current
                sass_reader_followups[path] = (row, old, current)

            assert peer_git('rev-list', '--parents', '-n', '1', peer_commit).decode().split() == [peer_commit, peer_parent]
            peer_git('merge-base', '--is-ancestor', peer_commit, 'HEAD')
            expected_peer_paths = ['scripts/current-sass-source.mjs', 'scripts/current_sass_source.py',
                                   'scripts/current-tool-matrix-source.mjs', 'scripts/current_tool_matrix_source.py',
                                   'scripts/main-sass-graph-successor-v2.mjs', 'scripts/main_sass_graph_successor_v2.py']
            assert [row['path'] for row in form_field_peer['transitions']] == expected_peer_paths
            form_field_programs = {}
            for row in form_field_peer['transitions']:
                path = row['path']
                assert path == row['before']['path'] == row['after']['path']
                old = peer_git('show', peer_parent + ':' + path)
                current = peer_git('show', peer_commit + ':' + path)
                _matches(old, row['before'])
                _matches(current, row['after'])
                assert self._member(row['after']) == current
                form_field_programs[path] = ({**row}, old, current)
                self._form_field_readers[path] = (row['before'], row['after'], old, current)
            for ref in form_field_peer['support']:
                raw = peer_git('show', peer_commit + ':' + ref['path'])
                _matches(raw, ref)
                assert self._member(ref) == raw

            product_ref = next(ref for ref in form_field_peer['support']
                               if ref['path'] == 'compatibility/rc/current-main-form-field-peer-state-source-v1.json')
            product = json.loads(self._member(product_ref))
            assert product['commit'] == peer_parent
            assert product['parent'] == 'adac06a848dae9e39412f6f321b70379b555c7d1'
            assert peer_git('rev-list', '--parents', '-n', '1', product['commit']).decode().split() == [product['commit'], product['parent']]
            assert [row['path'] for row in product['transitions']] == [
                'projects/ngx-material-legacy/legacy-form-field/form-field.ts',
                'projects/ngx-material-legacy/legacy-form-field/form-field.html']
            for row in product['transitions']:
                path = row['path']
                old = peer_git('show', product['parent'] + ':' + path)
                current = peer_git('show', product['commit'] + ':' + path)
                _matches(old, row['before'])
                _matches(current, row['after'])
                assert self._member(row['after']) == current
                self._form_field_readers[path] = (row['before'], row['after'], old, current)
            tooltip_and_spinner = json.loads(self._member(owner_source['tooltip_and_spinner_successor']))
            assert tooltip_and_spinner['schema_version'] == 1
            assert tooltip_and_spinner['role'] == 'current-inventory-main-tooltip-and-spinner-source-successor'
            assert tooltip_and_spinner['previous'] == owner_source['active_tabs_successor']
            for key, value in {'source_scope_only': True, 'historical_programs_executed': False,
                    'historical_packets_rewritten': False, 'artifact_or_audit_admission_granted': False,
                    'g11_claim': 'not-passed'}.items():
                assert tooltip_and_spinner[key] == value
            tooltip_helper = tooltip_and_spinner['product_helper']
            tooltip_helper_commit = '2f24ce4167b5a75f21a5bb881fa85e4a62f9b4a3'
            tooltip_helper_before = _git_images(self.root, [dict(commit=tooltip_helper_commit, path=tooltip_helper['path'])])
            _matches(tooltip_helper_before[tooltip_helper_commit, tooltip_helper['path']], tooltip_helper)
            tooltip_product = json.loads(self._member(tooltip_and_spinner['product_packet']))
            assert tooltip_product['role'] == 'current-tooltip-material16-routing-source-transition'
            tooltip_transitions = [*tooltip_product['product_changes'], tooltip_product['inventory_change']]
            assert [row['path'] for row in tooltip_transitions] == [
                'projects/ngx-material-legacy/legacy-tooltip/internal/tooltip-base.ts',
                'projects/ngx-material-legacy/legacy-tooltip/tooltip.spec.ts',
                'testing/legacy-runner/historical-inventory.json']
            tooltip_programs = {row['path']: row for row in tooltip_and_spinner['bidi_programs']}
            assert list(tooltip_programs) == ['scripts/authored-use-inventory.mjs', 'scripts/prepare-bidi-physical-epoch.mjs']
            tabs_helper = owner_source['tabs_review_helper']
            tabs_helper_path = owner_source['live'][1]['path']
            frozen_helper = owner_source['frozen_review_helper']
            frozen_proof = frozen_helper['evidence']
            assert tabs_helper['before'] == tooltip_programs[tabs_helper_path]['after']
            assert tabs_helper['after'] == frozen_helper['before']
            assert frozen_helper['after'] == reference_at(owner_source['live'][1])
            assert frozen_helper['commit'] == owner_source['live'][1]['commit']
            tabs_parent, tabs_commit = tabs_helper['parent'], tabs_helper['commit']
            actual_tabs_parent = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                '-n', '1', tabs_commit], cwd=self.root, env=bidi_env, text=True).split()
            assert actual_tabs_parent == [tabs_commit, tabs_parent]
            tabs_changes = subprocess.check_output(['git', '--no-replace-objects', 'diff', '--name-only',
                '--no-renames', tabs_parent, tabs_commit], cwd=self.root, env=bidi_env, text=True).splitlines()
            assert tabs_changes == [tabs_helper_path]
            tabs_before = _git_images(self.root, [dict(commit=tabs_parent, path=tabs_helper_path)])[
                tabs_parent, tabs_helper_path]
            _matches(tabs_before, tabs_helper['before'])
            frozen_parent, frozen_commit = frozen_helper['parent'], frozen_helper['commit']
            actual_frozen_parent = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                '-n', '1', frozen_commit], cwd=self.root, env=bidi_env, text=True).split()
            assert actual_frozen_parent == [frozen_commit, frozen_parent]
            frozen_changes = subprocess.check_output(['git', '--no-replace-objects', 'diff', '--name-only',
                '--no-renames', frozen_parent, frozen_commit], cwd=self.root, env=bidi_env, text=True).splitlines()
            assert frozen_changes == [frozen_proof['path'], tabs_helper_path]
            frozen_inputs = _git_images(self.root, [dict(commit=commit, path=path) for commit, path in
                ((tabs_commit, tabs_helper_path), (frozen_parent, tabs_helper_path), (frozen_commit, frozen_proof['path']))])
            tabs_after = frozen_inputs[tabs_commit, tabs_helper_path]
            _matches(tabs_after, tabs_helper['after'])
            assert tabs_after == frozen_inputs[frozen_parent, tabs_helper_path]
            assert self._member(frozen_proof) == frozen_inputs[frozen_commit, frozen_proof['path']]
            tooltip_fixtures = {row['path']: row for row in tooltip_and_spinner['bidi_fixtures']}
            assert list(tooltip_fixtures) == ['tests/test_authored_f9_physical_successor.py',
                                              'tests/test_prepare_bidi_physical_epoch.py']
            assert {row['source_commit'] for row in tooltip_fixtures.values()} == {
                'febb9651012e2abe2d97005587e375e59569a935'}
            tooltip_inventory_path = tooltip_product['inventory_change']['path']
            verified_inventory = next(row for row in owner_source['inventory_support_history']
                                      if row['path'] == tooltip_inventory_path)
            for row in [*tooltip_transitions, *tooltip_programs.values(), *tooltip_fixtures.values()]:
                path, parent, commit = row['path'], row['source_parent'], row['source_commit']
                assert row['before']['path'] == row['after']['path'] == path
                actual_parent = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                    '-n', '1', commit], cwd=self.root, env=bidi_env, text=True).split()
                assert actual_parent == [commit, parent]
                path_history = subprocess.check_output(['git', '--no-replace-objects', 'log', '--format=%H',
                    '--reverse', parent + '..' + (self._tool_history_end(path)
                        if path in frozen_current_programs or path in
                        (tooltip_inventory_path, 'tests/test_authored_f9_physical_successor.py',
                         'tests/test_prepare_bidi_physical_epoch.py') else 'HEAD'),
                    '--', path], cwd=self.root, env=bidi_env, text=True).splitlines()
                frames = _git_images(self.root, [dict(commit=revision, path=path) for revision in (parent, commit)])
                _matches(frames[parent, path], row['before'])
                if path == tabs_helper_path:
                    assert path_history == [commit, tabs_commit, frozen_commit]
                    assert tabs_before == frames[commit, path]
                    assert self._member(frozen_helper['after']) == committed_at(owner_source['live'][1])
                elif path == tooltip_inventory_path:
                    assert path_history == [commit, verified_inventory['commits'][-1]]
                    _matches(frames[commit, path], row['after'])
                    self._member(verified_inventory['after'])
                else:
                    assert path_history == [commit]
                    assert self._member(row['after']) == frames[commit, path]
            late_program = json.loads(self._member(owner_source['late_program_successor']))
            assert late_program['schema_version'] == 1
            assert late_program['role'] == 'current-inventory-late-program-source-successor'
            self._member(late_program['previous'])
            autocomplete_readers_ref = next(ref for ref in inventory_support
                if ref['path'] == 'compatibility/rc/current-inventory-autocomplete-test-readers-v1.json')
            autocomplete_readers = json.loads(self._member(autocomplete_readers_ref))
            assert autocomplete_readers['role'] == 'main-current-autocomplete-test-readers'
            assert autocomplete_readers['prior'] == owner_source['late_program_successor']
            autocomplete_updates = {row['path']: row for row in autocomplete_readers['transitions']}
            for row in late_program['updates']:
                transition = {key: val for key, val in row.items() if key != 'source_parent'}
                declared = next(item for item in owner_source['domain_tool_history'] if item['path'] == row['path'])
                autocomplete_update = autocomplete_updates.get(row['path'])
                if autocomplete_update is not None:
                    assert autocomplete_update['before'] == transition['after']
                    assert declared == {**transition, 'after': autocomplete_update['after'],
                        'commits': [*transition['commits'], autocomplete_readers['commit']]}
                else:
                    assert declared == transition
                commit, = row['commits']
                revs = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                    '-n', '1', commit], cwd=self.root, env=bidi_env, text=True).split()
                assert revs == [commit, row['source_parent']]
                images = _git_images(self.root, [dict(commit=revision, path=row['path'])
                    for revision in (row['base'], row['source_parent'], commit)])
                before = images[row['base'], row['path']]
                _matches(before, row['before'])
                assert before == images[row['source_parent'], row['path']]
                _matches(images[commit, row['path']], row['after'])
                if autocomplete_update is None:
                    assert self._member(row['after']) == images[commit, row['path']]
            retained_build = json.loads(self._member(owner_source['retained_build_successor']))
            assert retained_build['schema_version'] == 1
            assert retained_build['role'] == 'current-inventory-retained-build-source-continuation'
            assert retained_build['source_only'] is True
            assert retained_build['historical_programs_executed'] is False
            assert retained_build['historical_packets_rewritten'] is False
            assert retained_build['artifact_or_audit_admission_granted'] is False
            assert retained_build['g11_claim'] == 'not-passed'
            self._member(retained_build['previous'])
            context = retained_build['context']
            context_image = _git_images(self.root, [context])[context['commit'], context['path']]
            assert self._member(reference_at(context)) == context_image
            retained_context = json.loads(context_image)
            assert retained_context['role'] == 'retained-validator-current-input-option-sources'
            self._member(retained_context['product_context'])
            programs = retained_context['programs'] + retained_build['updates']
            assert len({program['path'] for program in programs}) == len(programs) == 8
            test_ledger = json.loads(self._member(owner_source['test_ledger_tool_successor']))
            assert test_ledger['role'] == 'main-current-inventory-test-ledger-tool-source'
            assert test_ledger['line'] == 'main'
            proof_ref, validator = test_ledger['proof'], test_ledger['validator']
            assert validator['path'] == 'scripts/retained-validator-program-source.mjs'
            proof_raw = self._member(proof_ref)
            proof_commit = validator['source_commit']
            assert proof_raw == _git_images(self.root, [
                dict(commit=proof_commit, path=proof_ref['path'])])[proof_commit, proof_ref['path']]
            proof = json.loads(proof_raw)
            assert proof['role'] == 'main-current-test-ledger-program-continuation'
            retained_tooltip = tooltip_and_spinner['retained_context']
            assert proof['tooltip_identity']['source_commit'] == retained_tooltip['source_commit']
            assert reference_at(proof['tooltip_identity']['after']) == retained_tooltip['after']
            assert [row['path'] for row in proof['programs']] == [retained_tooltip['path'],
                'scripts/retained-current-consolidation-context.mjs', 'scripts/upstream-test-import-cleanup-evidence.mjs']
            test_programs = {step['path']: step for step in [*proof['programs'], validator]}
            layout_ref = owner_source['select_layout_program_successor']
            layout = json.loads(self._member(layout_ref))
            assert layout['role'] == 'current-main-select-layout-program-source' and layout['line'] == 'main'
            layout_steps = {step['path']: step for step in layout['transitions']}
            assert len(layout_steps) == 8
            for step in [*layout['transitions'], *owner_source['select_layout_sass_successor']]:
                path = step['path']
                parent, commit = step['source_parent'], step['source_commit']
                actual_parent = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                    '-n', '1', commit], cwd=self.root, env=bidi_env, text=True).split()
                assert actual_parent == [commit, parent]
                path_history = subprocess.check_output(['git', '--no-replace-objects', 'log', '--format=%H',
                    parent + '..' + self._tool_history_end(path), '--', path], cwd=self.root, env=bidi_env, text=True).splitlines()
                peer = form_field_programs.get(path) or sass_reader_followups.get(path)
                expected_history = [*reversed(peer[0].get('commits', [peer_commit])), commit] if peer else [commit]
                runtime = self._node_sass_readers.get(path)
                if runtime:
                    expected_history.insert(0, runtime[4])
                    assert reference_at(peer[0]['after'] if peer else step['after']) == runtime[0]
                assert path_history == expected_history
                images = _git_images(self.root, [dict(commit=revision, path=path) for revision in (parent, commit)])
                _matches(images[parent, path], step['before'])
                _matches(images[commit, path], step['after'])
                if peer:
                    assert reference_at(step['after']) == peer[0]['before']
                    assert peer[1] == images[commit, path]
                else:
                    assert self._member(reference_at(step['after'])) == images[commit, path]
                assert path not in select_layout_images
                select_layout_images[path] = (reference_at(step['before']), reference_at(step['after']), images[commit, path])
            assert len(select_layout_images) == 10
            layout_validator = owner_source['select_layout_validator_successor']
            assert layout_validator['path'] == validator['path']
            assert layout_validator['before'] == validator['after']
            layout_retained = {step['path']: step for step in [layout_steps[retained_tooltip['path']],
                layout_steps['scripts/retained-current-consolidation-context.mjs'], layout_validator]}
            for program in programs:
                member, steps = program['path'], program['steps']
                if member == retained_tooltip['path']:
                    assert retained_tooltip['source_commit'] == '59d51bc9e708abeb4441a62d1929a768ca46c863'
                    assert retained_tooltip['before'] == reference_at(steps[-1]['after'])
                    steps = [*steps, retained_tooltip]
                if member in test_programs:
                    steps = [*steps, test_programs[member]]
                if member in layout_retained:
                    steps = [*steps, layout_retained[member]]
                if member in review_programs:
                    steps = [*steps, review_programs[member]]
                refs = [(step['source_parent'], step['before'], step['source_commit'], step['after']) for step in steps]
                history_start = refs[0][0]
                history_end = 'HEAD'
                if member in self._verifier_sass_readers:
                    current_program = self._verifier_sass_readers[member]
                    assert reference_at(refs[-1][3]) == current_program[0], member
                    history_end = current_program[4]
                actual = subprocess.check_output(['git', '--no-replace-objects', 'log', '--format=%H',
                    '--reverse', history_start + '..' + history_end, '--', member],
                    cwd=self.root, env=bidi_env, text=True).splitlines()
                assert actual == [commit for _, _, commit, _ in refs], member
                previous_after = None
                for parent, before, commit, after in refs:
                    assert before['path'] == after['path'] == member
                    if previous_after is not None:
                        assert reference_at(before) == reference_at(previous_after)
                    actual_parent = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                        '-n', '1', commit], cwd=self.root, env=bidi_env, text=True).strip()
                    assert actual_parent == commit + ' ' + parent
                    images = _git_images(self.root, [dict(commit=revision, path=member) for revision in (parent, commit)])
                    _matches(images[parent, member], before)
                    _matches(images[commit, member], after)
                    previous_after = after
                assert self._member(previous_after) == images[commit, member]
            bidi_live = {row['path']: reference_at(row) for row in owner_source['live']}
            for row in current_inputs:
                followup = sass_reader_followups.get(row['path'])
                if followup:
                    assert reference_at(row) == followup[0]['before']
                    assert committed_at(row) == followup[1]
                elif row['path'] == overlay_paths[0]:
                    before, after, older, current, *_ = self._verifier_sass_readers[row['path']]
                    assert reference_at(row) == before and committed_at(row) == older
                    assert self._member(after) == current
                    bidi_live[row['path']] = after
                else:
                    assert self._member(reference_at(row)) == committed_at(row)
            roster_packet = json.loads(self._member(owner_source['roster_successor']))
            assert roster_packet['schema_version'] == 1
            assert roster_packet['role'] == 'current-inventory-main-select-roster-source-successor'
            assert roster_packet['source_scope_only'] is True
            assert roster_packet['historical_programs_executed'] is False
            assert roster_packet['historical_packets_rewritten'] is False
            assert roster_packet['artifact_or_audit_admission_granted'] is False
            assert roster_packet['g11_claim'] == 'not-passed'
            roster_step = roster_packet['transition']
            parent, commit = roster_step['source_parent'], roster_step['source_commit']
            assert parent == '3e072739281f5f8a43bbf3c772c5fe8646a9e736'
            assert commit == 'b52438edb7ecd21de9b52f0e62f70f905dec1551'
            actual_parent = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                '-n', '1', commit], cwd=self.root, env=bidi_env, text=True).strip()
            assert actual_parent == commit + ' ' + parent
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', commit, 'HEAD'],
                                  cwd=self.root, env=bidi_env)
            roster_path = 'compatibility/f10/authored-dependency-dispositions.json'
            assert roster_step['before']['path'] == roster_path
            original = _git_images(self.root, [dict(commit=parent, path=roster_path)])[parent, roster_path]
            _matches(original, roster_step['before'])
            previous_roster = json.loads(self._member(roster_packet['previous']))
            assert previous_roster['roster_transitions'][-1]['after'] == roster_step['before']
            assert len(roster_step['rows']) == 20
            for ref in [*roster_step['support'], roster_packet['evidence']]:
                raw = _git_images(self.root, [dict(commit=commit, path=ref['path'])])[commit, ref['path']]
                assert self._member(ref) == raw
            frozen_roster = json.loads(self._member(owner_source['frozen_roster_successor']))
            assert frozen_roster['schema_version'] == 1
            assert frozen_roster['role'] == 'current-inventory-main-reviewed-roster-source-successor'
            for property in ('source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
                             'artifact_or_audit_admission_granted', 'g11_claim'):
                assert frozen_roster[property] == roster_packet[property]
            assert frozen_roster['previous'] == owner_source['roster_successor']
            frozen_steps = frozen_roster['transitions']
            assert len(frozen_steps) == 10 and sum(len(step['rows']) for step in frozen_steps) == 82
            base = frozen_roster['base']
            assert base == 'e78aadbaded5f4763f482c1584b60a885ef64112'
            assert frozen_steps[0]['source_parent'] == base
            frozen_history = subprocess.check_output(['git', '--no-replace-objects', 'log', '--format=%H',
                '--reverse', base + '..HEAD', '--', roster_path], cwd=self.root, env=bidi_env,
                text=True).splitlines()
            retained_bidi = json.loads(self._member(owner_source['retained_bidi_successor']))
            assert retained_bidi['schema_version'] == 1
            assert retained_bidi['role'] == 'current-inventory-main-retained-bidi-source-successor'
            assert retained_bidi['previous_roster'] == owner_source['frozen_roster_successor']
            for property in ('source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
                             'artifact_or_audit_admission_granted', 'g11_claim'):
                assert retained_bidi[property] == frozen_roster[property]
            retained_bidi_step = retained_bidi['roster']
            assert retained_bidi_step['before'] == frozen_steps[-1]['after']
            peer_role = json.loads(self._member(owner_source['peer_role_successor']))
            assert peer_role['schema_version'] == 1
            assert peer_role['role'] == 'current-inventory-main-peer-role-source-successor'
            assert peer_role['previous'] == owner_source['retained_bidi_successor']
            for property in ('source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
                             'artifact_or_audit_admission_granted', 'g11_claim'):
                assert peer_role[property] == frozen_roster[property]
            peer_steps = peer_role['transitions']
            assert [len(step['rows']) for step in peer_steps] == [12, 1]
            viewport_motion = json.loads(self._member(owner_source['viewport_motion_successor']))
            assert viewport_motion['schema_version'] == 1
            assert viewport_motion['role'] == 'current-inventory-main-owned-viewport-motion-source-successor'
            assert viewport_motion['previous'] == owner_source['peer_role_successor']
            for field in ('source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
                          'artifact_or_audit_admission_granted', 'g11_claim'):
                assert viewport_motion[field] == peer_role[field]
            viewport_steps = viewport_motion['transitions']
            assert [len(step['rows']) for step in viewport_steps] == [6, 3]
            tab_base = json.loads(self._member(owner_source['tab_base_successor']))
            assert tab_base['schema_version'] == 1
            assert tab_base['role'] == 'current-inventory-main-tab-base-source-successor'
            assert tab_base['previous'] == owner_source['viewport_motion_successor']
            for field in ('source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
                          'artifact_or_audit_admission_granted', 'g11_claim'):
                assert tab_base[field] == viewport_motion[field]
            tab_base_step = tab_base['transition']
            assert len(tab_base_step['rows']) == 10
            f9_fixture = tab_base['f9_fixture']
            fixture_path = f9_fixture['path']
            assert fixture_path == 'tests/test_authored_f9_physical_successor.py'
            fixture_commit, fixture_parent = f9_fixture['source_commit'], f9_fixture['source_parent']
            assert fixture_parent == tab_base_step['source_commit']
            assert f9_fixture['after']['path'] == fixture_path
            assert f9_fixture['before'] == next(ref for ref in previous_roster['support'] if ref['path'] == fixture_path)
            actual_parent = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                '-n', '1', fixture_commit], cwd=self.root, env=bidi_env, text=True).strip()
            assert actual_parent == fixture_commit + ' ' + fixture_parent
            current_fixture = tooltip_fixtures[fixture_path]
            actual_fixture_history = subprocess.check_output(['git', '--no-replace-objects', 'log', '--format=%H',
                '--reverse', fixture_parent + '..' + self._tool_history_end(fixture_path), '--', fixture_path],
                cwd=self.root, env=bidi_env, text=True).splitlines()
            assert actual_fixture_history == [fixture_commit, current_fixture['source_commit']]
            archived_fixture = '0bb3b83cadead8e414ff1ca5538a237e8dce48e6'
            fixture_images = _git_images(self.root, [dict(commit=rev, path=fixture_path)
                for rev in (archived_fixture, fixture_parent, fixture_commit)])
            fixture_before = fixture_images[fixture_parent, fixture_path]
            _matches(fixture_before, f9_fixture['before'])
            assert fixture_images[archived_fixture, fixture_path] == fixture_before
            _matches(fixture_images[fixture_commit, fixture_path], f9_fixture['after'])
            assert current_fixture['before'] == f9_fixture['after']
            autocomplete = json.loads(self._member(owner_source['autocomplete_successor']))
            assert autocomplete['schema_version'] == 1
            assert autocomplete['role'] == 'current-inventory-main-autocomplete-source-successor'
            assert autocomplete['previous'] == owner_source['tab_base_successor']
            for field in ('source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
                          'artifact_or_audit_admission_granted', 'g11_claim'):
                assert autocomplete[field] == tab_base[field]
            autocomplete_step = autocomplete['transition']
            assert len(autocomplete_step['rows']) == 10
            reviewed_input = autocomplete['reviewed_input']
            reviewed_image = _git_images(self.root, [
                dict(commit=autocomplete_step['source_commit'], **reviewed_input)
            ])[autocomplete_step['source_commit'], reviewed_input['path']]
            assert self._member(reviewed_input) == reviewed_image
            final_steps = [retained_bidi_step, *peer_steps, *viewport_steps, tab_base_step, autocomplete_step]
            roster_successors = (
                ('snack_successor', 'autocomplete_successor', 'snack', 3),
                ('active_tabs_successor', 'snack_successor', 'active-tabs', 13),
            )
            for roster_key, roster_parent_key, roster_role, roster_count in roster_successors:
                roster_step_packet = json.loads(self._member(owner_source[roster_key]))
                assert roster_step_packet['schema_version'] == 1
                assert roster_step_packet['role'] == f'current-inventory-main-{roster_role}-source-successor'
                assert roster_step_packet['previous'] == owner_source[roster_parent_key]
                for roster_flag in ('source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
                              'artifact_or_audit_admission_granted', 'g11_claim'):
                    assert roster_step_packet[roster_flag] == autocomplete[roster_flag]
                reviewed_roster_step = roster_step_packet['transition']
                assert len(reviewed_roster_step['rows']) == roster_count
                final_steps.append(reviewed_roster_step)
            tooltip_steps = tooltip_and_spinner['transitions']
            assert [len(step['rows']) for step in tooltip_steps] == [49, 1, 1]
            assert [step['source_commit'] for step in tooltip_steps] == [
                '31ce2973f765738748f26876aaa8c161f0ca1f11', 'f56b16de424f30010dd6d64a8793f8ebcdd5fe1f',
                'e5b123e81872c2cfe882c7a9d16c79b26ddea080']
            final_steps.extend(tooltip_steps)
            assert frozen_roster_steps[0]['before'] == bidi_live[roster_path]
            final_steps.extend(frozen_roster_steps)
            authored_roster = json.loads(self._member(dict(
                path='compatibility/rc/main-current-authored-use-roster-source-v1.json',
                sha256='282d1a9764bde112d1b8121b2dd9e1d678c2baf4e5bca778d530b541b9fc7685', bytes=76531)))
            assert authored_roster['schema_version'] == 1 and authored_roster['line'] == 'main'
            assert authored_roster['role'] == 'main current authored-use roster source transition'
            assert authored_roster['previous'] == frozen_inventory_owner['frozen']
            assert authored_roster['source_scope_only'] is True
            assert authored_roster['artifact_or_audit_admission_granted'] is False
            authored_step = authored_roster['transition']
            assert authored_step['before'] == frozen_roster_steps[-1]['after']
            assert len(authored_step['rows']) == 60
            assert authored_step['evidence'] == authored_step['support']
            assert [row['path'] for row in authored_step['support']] == [
                'compatibility/f10/authored-use-reviews/main-current-dialog-form-field-radio-v1.json']
            final_steps.append(authored_step)
            inert_focus = json.loads(self._member(dialog_inert_focus_ref))
            inert_roster_step = inert_focus['frozen_roster_transition']
            assert inert_roster_step['before'] == authored_step['after']
            assert len(inert_roster_step['rows']) == 4
            assert inert_roster_step['evidence'] == inert_roster_step['support']
            assert inert_roster_step['source_commit'] == inert_focus['steps'][-1]['commit']
            final_steps.append(inert_roster_step)
            modal_roster_ref = dict(path='compatibility/rc/main-current-select-modal-frozen-roster-v1.json',
                sha256='4d0c616e755d8e730d65efd692391f2a670c8dae0a543c8f6bf31867e4425a3c', bytes=94662)
            modal_roster = json.loads(self._member(modal_roster_ref))
            assert modal_roster['schema_version'] == 1 and modal_roster['line'] == 'main'
            assert modal_roster['role'] == 'main current Select and Radio frozen roster transitions'
            assert modal_roster['source_scope_only'] is True
            assert modal_roster['artifact_or_audit_admission_granted'] is False
            modal_steps = modal_roster['transitions']
            assert [step['source_commit'] for step in modal_steps] == [
                '3f7e450d956d0f20e8e37cd53e8f3acef217d308', 'c8a1cbbeb5dc22a8778c5ff9a667783c2f8d7d03']
            assert [len(step['rows']) for step in modal_steps] == [59, 19]
            assert all(step['evidence'] == step['support'] and len(step['support']) == 1 for step in modal_steps)
            final_steps.extend(modal_steps)
            radio_sort_roster_ref = dict(path='compatibility/rc/main-current-radio-after-sort-frozen-roster-v1.json',
                sha256='a35463f3d785ba5ea143f4d8fdd9ab3018102d1aba2cf98979323e5ae91533fb', bytes=23151)
            radio_sort_roster = json.loads(self._member(radio_sort_roster_ref))
            assert radio_sort_roster['schema_version'] == 1 and radio_sort_roster['line'] == 'main'
            assert radio_sort_roster['role'] == 'main current Radio frozen roster after Sort guidance'
            assert radio_sort_roster['source_scope_only'] is True
            assert radio_sort_roster['artifact_or_audit_admission_granted'] is False
            assert radio_sort_roster['previous'] == modal_roster_ref
            radio_sort_step = radio_sort_roster['transition']
            assert radio_sort_step['source_commit'] == 'a82711ad7dd878345c005d35f59bb4a5a2250502'
            assert radio_sort_step['before'] == modal_steps[-1]['after']
            assert len(radio_sort_step['rows']) == 19
            assert all(row['key'][0] == 'legacy-radio/internal/radio-base.ts' for row in radio_sort_step['rows'])
            assert radio_sort_step['support'] == radio_sort_step['evidence']
            assert [ref['path'] for ref in radio_sort_step['support']] == [
                'compatibility/f10/authored-use-reviews/radio-after-sort-readme-source-v1.json']
            final_steps.append(radio_sort_step)
            menu_roster_ref = dict(
                path='compatibility/rc/main-current-lazy-menu-authored-source-v1.json',
                sha256='80426a9b82522c415eebe6068244a7ef02aca4987c615254af1d9a05768b9d33', bytes=53826)
            menu_roster = json.loads(self._member(menu_roster_ref))
            assert menu_roster['schema_version'] == 1 and menu_roster['line'] == 'main'
            assert menu_roster['role'] == 'main current lazy Menu frozen authored roster'
            assert menu_roster['source_scope_only'] is True and menu_roster['artifact_or_audit_admission_granted'] is False
            assert menu_roster['previous'] == radio_sort_roster_ref
            menu_roster_step = menu_roster['transition']
            assert menu_roster_step['source_commit'] == 'bea41081a17bee8d2b6145200f6aa6a1c32385d4'
            assert menu_roster_step['before'] == radio_sort_step['after']
            assert len(menu_roster_step['rows']) == 41
            assert all(row['key'][0] == 'legacy-menu/internal/menu-trigger-base.ts' for row in menu_roster_step['rows'])
            assert menu_roster_step['support'] == menu_roster_step['evidence']
            assert [ref['path'] for ref in menu_roster_step['support']] == [
                'compatibility/f10/authored-use-reviews/main-current-lazy-menu-timing-v1.json']
            final_steps.append(menu_roster_step)
            docs_roster_ref = dict(
                path='compatibility/rc/main-current-release-documentation-roster-v1.json',
                sha256='b192656ce286c5a4d40c52c1367b8fe4f5dee75ff54f5e554da821c50d517cae', bytes=37582)
            docs_roster = json.loads(self._member(docs_roster_ref))
            assert docs_roster['schema_version'] == 1 and docs_roster['line'] == 'main'
            assert docs_roster['role'] == 'Current authored-use roster for the reviewed release documentation'
            assert docs_roster['source_scope_only'] is True and docs_roster['artifact_or_audit_admission_granted'] is False
            assert docs_roster['previous'] == menu_roster_ref
            docs_roster_step = docs_roster['transition']
            assert docs_roster_step['source_commit'] == '86b7965136749842080dbbbcb74b40594e9f2716'
            assert docs_roster_step['before'] == menu_roster_step['after']
            assert len(docs_roster_step['rows']) == 30
            assert docs_roster_step['support'] == docs_roster_step['evidence']
            assert [ref['path'] for ref in docs_roster_step['support']] == [
                'compatibility/f10/authored-use-reviews/main-current-release-documentation-source-v1.json']
            final_steps.append(docs_roster_step)
            audit_roster = json.loads(self._member(dict(
                path='compatibility/rc/main-current-split-audit-guidance-roster-v1.json',
                sha256='92f525c4a86a313a2aa077be148a9c26983e470ff2c855f265c3632a2516c84b', bytes=14253)))
            assert audit_roster['schema_version'] == 1 and audit_roster['line'] == 'main'
            assert audit_roster['role'] == 'Current authored-use roster for the split audit documentation'
            assert audit_roster['source_scope_only'] is True and audit_roster['artifact_or_audit_admission_granted'] is False
            assert audit_roster['previous'] == docs_roster_ref
            audit_roster_step = audit_roster['transition']
            assert audit_roster_step['source_commit'] == 'dd23b802471e0f5338104c9966949d5083d389d6'
            assert audit_roster_step['before'] == docs_roster_step['after']
            assert len(audit_roster_step['rows']) == 11
            assert all(row['key'][0] in ('legacy-table/row.ts', 'legacy-table/cell.ts')
                       for row in audit_roster_step['rows'])
            assert audit_roster_step['support'] == audit_roster_step['evidence']
            assert [ref['path'] for ref in audit_roster_step['support']] == [
                'compatibility/f10/authored-use-reviews/main-split-audit-guidance-source-v1.json']
            final_steps.append(audit_roster_step)
            assert frozen_history == [step['source_commit'] for step in [*frozen_steps, *final_steps]]
            previous_after = roster_step['after']
            for step in [*frozen_steps, *final_steps]:
                step_parent, step_commit = step['source_parent'], step['source_commit']
                assert step['before'] == previous_after and step['after']['path'] == roster_path
                actual_parent = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                    '-n', '1', step_commit], cwd=self.root, env=bidi_env, text=True).strip()
                assert actual_parent == step_commit + ' ' + step_parent
                images = _git_images(self.root, [dict(commit=revision, path=roster_path) for revision in (step_parent, step_commit)])
                _matches(images[step_parent, roster_path], step['before'])
                _matches(images[step_commit, roster_path], step['after'])
                previous_after = step['after']
            assert previous_after == audit_roster_step['after']
            retained_bidi_commit = retained_bidi_step['source_commit']
            assert [row['key'] for row in retained_bidi_step['rows']] == [
                ['legacy-core/internal/common-module.ts', '@angular/cdk/bidi', 'BidiModule'],
                ['legacy-core/pseudo-checkbox/pseudo-checkbox-module.ts', '@angular/cdk/bidi', 'BidiModule']]
            for step in final_steps:
                step_parent, step_commit = step['source_parent'], step['source_commit']
                images = _git_images(self.root, [
                    dict(commit=revision, path=roster_path) for revision in (step_parent, step_commit)])
                old_roster = json.loads(images[step_parent, roster_path])
                new_roster = json.loads(images[step_commit, roster_path])
                before_rows, after_rows = old_roster['symbol_uses'], new_roster['symbol_uses']
                assert len(before_rows) == len(after_rows) == 1736
                assert {**new_roster, 'symbol_uses': before_rows} == old_roster
                changed_rows = [(index, old, new) for index, (old, new) in enumerate(zip(before_rows, after_rows))
                                if old != new]
                assert len(changed_rows) == len(step['rows'])
                for (index, old, new), row in zip(changed_rows, step['rows']):
                    assert row['index'] == index and row['key'] == [old['file'], old['module'], old['symbol']]
                    assert row['before_review'] == old['source_review'] and row['after_review'] == new['source_review']
                    normalized = {**new, 'source_review': old['source_review']}
                    if step not in frozen_roster_steps:
                        assert row['appended_history']['prior_source_review'] == old['source_review']
                        assert new['source_review_history'] == [*old.get('source_review_history', []), row['appended_history']]
                        if 'source_review_history' in old:
                            normalized['source_review_history'] = old['source_review_history']
                        else:
                            del normalized['source_review_history']
                    assert normalized == old
                evidence = retained_bidi['evidence'] if step is retained_bidi_step else step['evidence']
                if step in frozen_roster_steps or step in (
                    authored_step, inert_roster_step, *modal_steps, radio_sort_step, menu_roster_step, docs_roster_step,
                    audit_roster_step):
                    refs = [*step['support'], *evidence]
                else:
                    refs = [*step['support'], evidence]
                for ref in refs:
                    raw = _git_images(self.root, [dict(commit=step_commit, path=ref['path'])])
                    assert self._member(ref) == raw[step_commit, ref['path']]
            bidi_wrapper = json.loads(self._member(retained_bidi['previous_wrapper']))
            wrapper_members = {member['path']: (transition['source_commit'], member['after'])
                               for transition in bidi_wrapper['transitions'] for member in transition['members']}
            prepare_fixture = 'tests/test_prepare_bidi_physical_epoch.py'
            assert tooltip_fixtures[prepare_fixture]['before'] == wrapper_members[prepare_fixture][1]
            retained_bidi_programs = retained_bidi['programs']
            assert [row['path'] for row in retained_bidi_programs] == [
                'tests/test_bidi_module_public.py', 'scripts/prepare-bidi-physical-epoch.mjs']
            assert retained_bidi_programs[0]['source_commit'] == retained_bidi_commit
            assert retained_bidi_programs[1]['source_parent'] == retained_bidi_commit
            for row in retained_bidi_programs:
                path, source_parent, source_commit = row['path'], row['source_parent'], row['source_commit']
                archived_commit, archived = wrapper_members[path]
                assert row['before'] == archived and row['after']['path'] == path
                actual_parent = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                    '-n', '1', source_commit], cwd=self.root, env=bidi_env, text=True).strip()
                assert actual_parent == source_commit + ' ' + source_parent
                continuation = tooltip_programs.get(path)
                program_history = subprocess.check_output(['git', '--no-replace-objects', 'log', '--format=%H',
                    '--reverse', archived_commit + '..' + (self._tool_history_end(path) if path in frozen_current_programs else 'HEAD'), '--', path],
                    cwd=self.root, env=bidi_env, text=True).splitlines()
                assert program_history == [source_commit, *([continuation['source_commit']] if continuation else [])]
                images = _git_images(self.root, [dict(commit=revision, path=path)
                    for revision in (archived_commit, source_parent, source_commit)])
                archived_bytes = images[archived_commit, path]
                _matches(archived_bytes, archived)
                assert images[source_parent, path] == archived_bytes
                if continuation:
                    assert continuation['before'] == row['after']
                    _matches(images[source_commit, path], row['after'])
                else:
                    assert self._member(row['after']) == images[source_commit, path]
            bidi=json.loads(self._member(bidi_owner['bidi_packet']));assert bidi['schema_version']==1 and bidi['role']=='main-bidi-current-inventory-source-routing' and bidi['source_scope_only'] is True and bidi['historical_programs_executed'] is False and bidi['historical_packets_rewritten'] is False and bidi['artifact_or_audit_admission_granted'] is False and bidi['g11_claim']=='not-passed'
            assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',bidi['source_commit']],cwd=self.root,env=bidi_env,text=True).strip()==bidi['source_commit']+' '+bidi['source_parent'];subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',bidi['source_commit'],'HEAD'],cwd=self.root,env=bidi_env)
            assert [x['path'] for x in bidi['updates']]==['scripts/check-upstream-audit-disposition.mjs','scripts/authored-use-inventory.mjs'];bidi_checker,bidi_helper=bidi['updates']
            for update in bidi['updates']:
                ims=_git_images(self.root,[dict(commit=bidi['source_parent'],path=update['path']),dict(commit=bidi['source_commit'],path=update['path'])]);old=ims[(bidi['source_parent'],update['path'])];committed=ims[(bidi['source_commit'],update['path'])];_matches(old,update['before']);_matches(committed,update['after']);assert _edited(old,update['edits'])==committed;bidi_programs[update['path']]=(update,old,committed)
            assert bidi['roster']['before']['path']==bidi['roster']['after']['path']=='compatibility/f10/authored-dependency-dispositions.json';roster_path=bidi['roster']['before']['path'];roster_images=_git_images(self.root,[dict(commit=bidi['source_parent'],path=roster_path),dict(commit=bidi['source_commit'],path=roster_path)]);roster_old=roster_images[(bidi['source_parent'],roster_path)];roster_new=roster_images[(bidi['source_commit'],roster_path)];_matches(roster_old,bidi['roster']['before']);_matches(roster_new,bidi['roster']['after'])
            roster_a=json.loads(roster_old);roster_b=json.loads(roster_new);assert len(roster_a['symbol_uses'])==len(roster_b['symbol_uses'])==1736;changed=[]
            for old,now in zip(roster_a['symbol_uses'],roster_b['symbol_uses']):
                if old==now:continue
                normalized={**now,'source_review':old['source_review']};assert normalized==old and old['module']=='@angular/cdk/bidi' and old['symbol']=='BidiModule' and old['source_review']==dict(path='compatibility/f10/authored-use-reviews/public-bidi-module-boundary.json',sha256='63b2265f6296d54dec0d8f7d76aedece8821348682a46e86158acdce9fe297fc') and now['source_review']==dict(path='compatibility/f10/authored-use-reviews/frozen-public-bidi-retired-source-v1.json',sha256='7a2f68a993197d6df546f1007d81c6fa0baeb65b5d8872a407ae5c6c9ad0be4b');changed.append([old['file'],old['module'],old['symbol']])
            assert len(changed)==len({tuple(x) for x in changed})==23 and changed==bidi['roster']['changed_keys'] and {**roster_b,'symbol_uses':roster_a['symbol_uses']}==roster_a
            radio_parent='0babfed50b9462daf46eee855082beefc653e37a';radio_commit='69f3b50c4f2352a9cf886023c9d8f9384dac75d7';assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',radio_commit],cwd=self.root,env=bidi_env,text=True).strip()==radio_commit+' '+radio_parent;subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',radio_commit,'HEAD'],cwd=self.root,env=bidi_env)
            radio_images=_git_images(self.root,[dict(commit=c,path=roster_path) for c in (radio_parent,radio_commit)]);assert radio_images[(radio_parent,roster_path)]==roster_new;radio_after=radio_images[(radio_commit,roster_path)];radio_ref=dict(path=roster_path,sha256='b68685f4754d323af1b8c9b8c74d29434d195ee3605f16744511069229156f43',bytes=3072157);_matches(radio_after,radio_ref);ra=json.loads(roster_new);rb=json.loads(radio_after);radio_changed=[];assert len(ra['symbol_uses'])==len(rb['symbol_uses'])==1736
            for old,now in zip(ra['symbol_uses'],rb['symbol_uses']):
                if old==now:continue
                assert [old['file'],old['module'],old['symbol']]==['legacy-radio/internal/radio-base.ts','@angular/cdk/a11y','FocusOrigin'] and {**now,'source_review':old['source_review']}==old and old['source_review']==dict(path='compatibility/f10/authored-use-reviews/radio-boundary-main-28-v3.json',sha256='cb471605d8fcd578624cbde36cd308f701c9acb49226b4ea7c7e3fbccb5d3244') and now['source_review']==dict(path='compatibility/f10/authored-use-reviews/radio-focus-origin-current-source-v1.json',sha256='fa16cd9637a3e63c0f61631345a61d0343ac22ef5f81e387f9a0689629bd1827',bytes=59645);radio_changed.append(old)
            assert len(radio_changed)==1 and {**rb,'symbol_uses':ra['symbol_uses']}==ra
            frozen38=json.loads(self._member(owner38['roster_packet']));assert frozen38['schema_version']==1 and frozen38['role']=='current-inventory-frozen-38-roster-source-successor' and frozen38['source_parent']=='5b6aa9a1dba79b52d63c712c261aa5914bba2f2a' and frozen38['source_commit']=='fdef9be37d516b922efc5301c8f16d0e456f4d48' and frozen38['source_only'] is True and frozen38['historical_programs_executed'] is False and frozen38['artifact_or_audit_admission_granted'] is False and frozen38['g11_claim']=='not-passed' and frozen38['before']==radio_ref;assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',frozen38['source_commit']],cwd=self.root,env=bidi_env,text=True).strip()==frozen38['source_commit']+' '+frozen38['source_parent'];subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',frozen38['source_commit'],'HEAD'],cwd=self.root,env=bidi_env);ims=_git_images(self.root,[dict(commit=c,path=roster_path) for c in (frozen38['source_parent'],frozen38['source_commit'])]);before38=ims[(frozen38['source_parent'],roster_path)];after38=ims[(frozen38['source_commit'],roster_path)];_matches(before38,frozen38['before']);_matches(after38,frozen38['after']);assert before38==radio_after;fa=json.loads(before38);fb=json.loads(after38);keys=[];assert len(fa['symbol_uses'])==len(fb['symbol_uses'])==1736
            for old,now in zip(fa['symbol_uses'],fb['symbol_uses']):
                if old==now:continue
                assert {**now,'source_review':old['source_review']}==old;keys.append([old['file'],old['module'],old['symbol']])
            assert len(keys)==len({tuple(x) for x in keys})==38 and keys==frozen38['changed_keys'] and {**fb,'symbol_uses':fa['symbol_uses']}==fa and len(frozen38['support'])==4
            for ref in frozen38['support']:
                data=_git_images(self.root,[dict(commit=frozen38['source_commit'],path=ref['path'])])[(frozen38['source_commit'],ref['path'])];_matches(data,ref);assert self._member(ref)==data
            radio_support=[dict(path='compatibility/f10/authored-use-reviews/radio-focus-origin-current-source-v1.json',sha256='fa16cd9637a3e63c0f61631345a61d0343ac22ef5f81e387f9a0689629bd1827',bytes=59645),dict(path='compatibility/rc/radio-focus-origin-current-source-proof-v1.json',sha256='75b847678b793231aadae8aefd08e0d5b0caacc75b6da624aabc48e7a7880525',bytes=4043)];radio_support_images=_git_images(self.root,[dict(commit=radio_commit,path=x['path']) for x in radio_support])
            for ref in radio_support:
                data=radio_support_images[(radio_commit,ref['path'])];_matches(data,ref);assert self._member(ref)==data
            assert [r['path'] for r in bidi['support']]==['scripts/bidi-physical-pins.json','compatibility/f10/authored-dependency-inventory-seed.json','compatibility/f10/authored-use-reviews/public-bidi-module-boundary.json','compatibility/f10/authored-use-reviews/frozen-public-bidi-retired-source-v1.json','compatibility/rc/qualification/frozen-public-bidi-source-v2/reviewed-per-use.json']
            bidi_support_images=_git_images(self.root,[dict(commit=bidi['source_commit'],path=r['path']) for r in bidi['support']])
            for ref in bidi['support']:
                data=bidi_support_images[(bidi['source_commit'],ref['path'])];_matches(data,ref);assert self._member(ref)==data
            next_review=json.loads(self._member(bidi['support'][3]));independent=json.loads(self._member(bidi['support'][4]));assert next_review['schema_version']==1 and next_review['line']=='main' and next_review['status']=='reviewed' and len(next_review['reviews'])==23 and independent['line']=='main' and independent['status']=='reviewed-finite-source-dispositions' and len(independent['reviews'])==25
            for key in changed:
                old=next(r for r in roster_a['symbol_uses'] if [r['file'],r['module'],r['symbol']]==key);rr=[r for r in next_review['reviews'] if [r['file'],r['module'],r['symbol']]==key];proof=[r for r in independent['reviews'] if [r['file'],r['module'],r['symbol']]==key];assert len(rr)==len(proof)==1 and rr[0]['conclusion']==proof[0]['conclusion']=='removed-use' and proof[0]['prior_row']==old and rr[0]['candidate_source_sha256']==proof[0]['historical_source']['sha256'] and all(rr[0][f]==proof[0][f] for f in ('file','module','symbol','conclusion','reviewer','decision'))
            helper_prior = bidi_live[bidi_helper['path']]
            helper_continuation = frozen_current_programs[bidi_helper['path']]
            assert helper_continuation['before'] == helper_prior
            helper_current = helper_continuation['after']
            _, helper_before, helper_after = bidi_programs[bidi_helper['path']]
            domain_overlays[bidi_helper['path']] = ({**bidi_helper, 'after': helper_current},
                [(bidi_helper['before'], helper_before), (bidi_helper['after'], helper_after),
                 (tabs_helper['before'], tabs_before),
                 (tabs_helper['after'], tabs_after),
                 (helper_prior, self._member(helper_prior)),
                 (helper_current, self._member(helper_current))])
            domain_overlays[owner_path] = (dict(path=owner_path, before=bidi_owner['before'], after=owner_current),
                [(bidi_owner['before'], bidi_owner_before), (bidi_owner['after'], bidi_owner_after)]
                + [(reference_at(row), committed_at(row)) for row in history] + owner_steps)
            bidi_owner = {**bidi_owner, 'after': owner_current}
        tooltip_programs = {}
        late_resource_programs = {}
        retained_test_before = {}
        inspection_programs = {}
        stage_programs = {}
        retained_stage_before = {}
        guard_test_programs = {}
        checker_comparison_programs = {}
        checker_owner_before = {}
        checker_context_programs = {}
        checker_context_before = {}
        browser_owner_programs = {}
        independent_programs = {}
        cold_programs = {}
        fault_execution_programs = {}
        def fault_execution_data(ref):
            continuation = fault_execution_programs.get(ref['path'])
            if continuation is None:
                return self._member(ref)
            update, identities = continuation
            meta = _metadata(ref)
            found = [raw for identity, raw in identities if identity == meta]
            assert len(found) == 1, 'unknown current source fault execution program ' + ref['path']
            self._member(update['after'])
            return bytes(found[0])
        if self.line == 'main':
            execution = json.loads(self._member(dict(path='compatibility/rc/main-current-source-fault-execution-followup-v1.json',
                sha256='d651a7a21d4a990f470035e2b1cef8a0d86cd53bca7797c17690df4670613598', bytes=1712)))
            assert execution['schema_version'] == 1 and execution['role'] == 'main-current-source-fault-execution-followup'
            assert execution['line'] == 'main' and execution['source_only'] is True
            assert execution['artifact_or_audit_admission_granted'] is False
            execution_base, execution_tip = execution['source_base'], execution['source_tip']
            assert peer_git('rev-list', '--parents', '-n', '1', execution_tip).decode().split() == [execution_tip, execution_base]
            peer_git('merge-base', '--is-ancestor', execution_tip, 'HEAD')
            execution_paths = ['scripts/check-source-contract-regressions.py', 'tests/browser_reference_source_probe.mjs',
                               'tests/checker_reference_source_probe.mjs']
            assert [row['path'] for row in execution['transitions']] == execution_paths
            assert peer_git('diff', '--name-only', '--no-renames', execution_base, execution_tip).decode().splitlines() == execution_paths
            execution_images = _git_images(self.root, [dict(commit=commit, path=path)
                for path in execution_paths for commit in (execution_base, execution_tip)])
            for update in execution['transitions']:
                path = update['path']
                assert path == update['before']['path'] == update['after']['path']
                assert peer_git('log', '--format=%H', execution_base + '..' + self._tool_history_end(path), '--', path).decode().strip() == execution_tip
                before, after = (execution_images[commit, path] for commit in (execution_base, execution_tip))
                _matches(before, update['before'])
                _matches(after, update['after'])
                assert self._member(update['after']) == after
                fault_execution_programs[path] = (update, [(update['before'], before), (update['after'], after)])
            p = json.loads(self._member(dict(path='compatibility/rc/main-browser-cold-fault-source-routing-v15.json', sha256='18cd12cfc56e47cc5ea4d7d93363a972c1af691423408fb45637619e99b564e6', bytes=12895)))
            assert p['schema_version'] == 1 and p['role'] == 'main-browser-cold-fault-source-routing'
            assert p['base_head'] == 'fe7bbe6cdb1fea0f7b574a680726b5d677b2749f'
            assert p['previous_packet'] == dict(path='compatibility/rc/main-browser-independent-terminal-source-routing-v14.json', sha256='5d81b11b54001f750889df5bc4c4d7cdb3723eaf9c483a3c027a9b8969286caf', bytes=15493)
            assert p['product_paths'] == []
            paths = ['tests/browser_reference_source_probe.mjs', 'tests/test_browser_reference_source.py', 'tests/test_browser_reference_proposal.py', 'tests/test_retained_landscape_tool_replay.py']
            assert [row['path'] for row in p['updates']] == paths
            assert [row['path'] for row in p['support']] == ['tests/browser_reference_owned_process.py', 'tests/test_browser_reference_owned_process.py', 'tests/browser_reference_cold_partition_protocol.mjs', 'tests/browser_reference_cold_lifecycle.mjs']
            for support in p['support']: self._member(support)
            for key, value in dict(source_scope_only=True, cold_worker_count=4,
                                  cold_constructions_parallelized=True, ordered_same_subject_late_loop_preserved=True,
                                  full_fault_lifetimes_preserved=True, own_process_groups_only=True,
                                  original_deadlines_preserved=True, root_transaction_policy_changed=False,
                                  historical_programs_executed=False, historical_packets_rewritten=False,
                                  original_ledger_metadata_recipe_changed=False, source_judgments_changed=0,
                                  css_or_artifact_admission_granted=False, artifact_or_audit_admission_granted=False,
                                  g11_claim='not-passed').items():
                assert p[key] == value
            comparison_env = dict(PATH=os.environ['PATH'], GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                                  GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', p['base_head'], 'HEAD'], cwd=self.root, env=comparison_env)
            originals = _git_images(self.root, [dict(commit=p['base_head'], path=path) for path in paths])
            for update in p['updates']:
                assert update['before']['path'] == update['after']['path'] == update['path']
                before = originals[(p['base_head'], update['path'])]; _matches(before, update['before'])
                after = _edited(before, update['edits']); _matches(after, update['after'])
                assert fault_execution_data(update['after']) == after
                cold_programs[update['path']] = (update, [(update['before'], before), (update['after'], after)])
        c02_images={};hint_images={};de40_images={}
        tool_history = {}
        inventory_support_history = {}
        routing_tool_history = {}
        if self.line=='main':
            def authenticate_history(transition):
                path, base, commits = transition['path'], transition['base'], transition['commits']
                assert transition['before']['path'] == transition['after']['path'] == path
                assert commits
                observed = subprocess.check_output(['git', '--no-replace-objects', 'log', '--format=%H',
                    '--reverse', base + '..HEAD', '--', path], cwd=self.root, env=bidi_env, text=True).splitlines()
                continued = form_field_admission.get(path)
                if continued is None and path in sass_reader_followups:
                    continued = sass_reader_followups[path][0]
                if continued:
                    assert transition['after'] == continued['before']
                    transition = dict(transition, after=continued['after'], commits=commits+continued['commits'])
                node_api = self._node_api_readers.get(path) or self._node_sass_readers.get(path)
                if node_api:
                    assert transition['after'] == node_api[0]
                    intermediate = [*transition.get('intermediate', []), dict(commit=transition['commits'][-1], ref=transition['after'])]
                    transition = dict(transition, after=node_api[1], commits=[*transition['commits'], node_api[4]], intermediate=intermediate)
                terminal = self._terminal_sass_readers.get(path)
                if terminal:
                    assert transition['after'] == terminal[0]
                    intermediate = [*transition.get('intermediate', []), dict(commit=transition['commits'][-1], ref=transition['after'])]
                    transition = dict(transition, after=terminal[1], commits=[*transition['commits'],
                        *self._terminal_reader_commits[path]], intermediate=intermediate)
                verifier = self._verifier_sass_readers.get(path)
                if verifier:
                    before,after,_,_,_,commits,comparisons = verifier
                    assert transition['after'] == before
                    intermediate = [*transition.get('intermediate', []),
                        *(dict(commit=commit,ref=ref) for ref,_,commit in comparisons.values())]
                    transition = dict(transition,after=after,commits=[*transition['commits'],*commits],intermediate=intermediate)
                assert observed == transition['commits']
                last = transition['commits'][-1]
                latest = _git_images(self.root, [dict(commit=last, path=path)])[last, path]
                assert self._member(transition['after']) == latest
                return transition, latest
            for transition in owner_source['c02_tool_history'] + owner_source['de40_tool_history'] + owner_source['hint_tool_history'] + owner_source['retained_tool_history'] + owner_source['domain_tool_history'] + owner_source['v3_support_history']:
                path = transition['path']
                assert path not in tool_history
                tool_history[path] = authenticate_history(transition)
            tab_motion = owner_source['retained_tabs_motion_source']
            assert tab_motion['path'] == 'compatibility/rc/main-tabs-finite-motion-source-v1.json'
            tab_motion_tool, _ = tool_history['scripts/tabs-finite-source-successor.mjs']
            assert tab_motion_tool['commits'][-2:] == [tab_motion['commit'],'82d732f268b9b287f9e7c5246fe0f448b9bf0e6c']
            tab_motion_bytes = _git_images(self.root, [tab_motion])[tab_motion['commit'], tab_motion['path']]
            assert self._member(reference_at(tab_motion)) == tab_motion_bytes
            for transition in owner_source['inventory_support_history']:
                key = transition['base'], transition['path']
                assert key not in inventory_support_history
                inventory_support_history[key] = authenticate_history(transition)
            for transition in owner_source['routing_tool_history']:
                path = transition['path']
                assert path not in routing_tool_history
                assert [row['commit'] for row in transition['intermediate']] == transition['commits'][:-1]
                history = _git_images(self.root, [dict(commit=row['commit'], path=path)
                                                  for row in transition['intermediate']])
                intermediate = []
                for row in transition['intermediate']:
                    ref = row['ref']
                    assert ref['path'] == path
                    historical = history[row['commit'], path]
                    _matches(historical, ref)
                    intermediate.append((ref, historical))
                routing_tool_history[path] = (*authenticate_history(transition), intermediate)
            def committed_packet(ref,role,parent,commit,updates_key,target):
                packet=json.loads(self._member(ref));assert packet['schema_version']==1 and packet['role']==role and packet['source_parent']==parent and packet['source_commit']==commit and packet.get('source_only',packet.get('source_scope_only')) is True and packet['historical_programs_executed'] is False and packet['artifact_or_audit_admission_granted'] is False and packet['g11_claim']=='not-passed'
                assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',commit],cwd=self.root,env=bidi_env,text=True).strip()==commit+' '+parent;subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',commit,'HEAD'],cwd=self.root,env=bidi_env)
                updates=packet[updates_key];ims=_git_images(self.root,[dict(commit=c,path=x['path']) for x in updates for c in (parent,commit)])
                for update in updates:
                    path = update['path']
                    old = ims[parent, path]
                    after = _edited(old, update['edits'])
                    _matches(old, update['before']); _matches(after, update['after'])
                    assert after == ims[commit, path]
                    continuation = tool_history.get(path)
                    if continuation:
                        transition, _ = continuation
                        assert transition['base'] == commit and transition['before'] == update['after']
                    else:
                        assert self._member(update['after']) == after
                    target[path] = update, old, after
                for member in packet.get('new_committed_inputs',packet.get('support',[])):
                    raw=_git_images(self.root,[dict(commit=commit,path=member['path'])])[(commit,member['path'])];_matches(raw,member);assert self._member(member)==raw
                return packet
            d=committed_packet(dict(path='compatibility/rc/main-current-inventory-de40-helper-source-v1.json',sha256='2137114a9bb60a19e3c1537f5709180349bde7a635fff1408d0ff2cb06da427e',bytes=3254),'main-current-inventory-de40-helper-source-successor','69f3b50c4f2352a9cf886023c9d8f9384dac75d7','16d813c667e6e0a40462a95cf5550feddb9dbc1f','updates',de40_images);assert [x['path'] for x in d['updates']]==['scripts/upstream-candidate-source-evidence.mjs','scripts/upstream-individual-evidence-scope.mjs']
            c=committed_packet(dict(path='compatibility/rc/current-sass-c02-source-successor-v1.json',sha256='c04e7b8045118269356d8459107b48aada152bf466cea85f226ebccb2e2d8319',bytes=86474),'current-sass-c02-source-successor','b266037512764956bf88ad508756bc90373bd7f2','c8be86cbda8f21c9aa3a73caa4c11e786994d77f','transitions',c02_images);assert len(c['transitions'])==12
            h=committed_packet(dict(path='compatibility/rc/current-sass-authored-hint-source-v1.json',sha256='c3b6d4d2a671ce3155995cffbfbca7ae9fea211a4bbd5367fb571559cc06db26',bytes=16631),'current-sass-authored-hint-source-successor','2f67cf16620b7a91cd25c029f814f9744d187a88','5d366f7a97e96dffa390d3b4da102e7d113066bf','updates',hint_images);assert [x['path'] for x in h['updates']]==['scripts/authored-additional-use-baseline.mjs','scripts/form-field-retired-use.mjs','compatibility/f10/authored-dependency-current-dispositions.json']
            _,old,new=hint_images['compatibility/f10/authored-dependency-current-dispositions.json'];a=json.loads(old);b=json.loads(new);assert len(a['symbol_uses'])==len(b['symbol_uses'])==336 and sum(x!=y for x,y in zip(a['symbol_uses'],b['symbol_uses']))==13 and {**b,'symbol_uses':a['symbol_uses'],'current_source_population_sha256':a['current_source_population_sha256'],'current_source_files':a['current_source_files'],'source_snapshot_history':a['source_snapshot_history']}==a
        inspection_scope_path = 'scripts/current-sass-inspection-scope.mjs'
        inspection_scope_continuation = tool_history.get(inspection_scope_path)
        def cold_data(ref):
            execution = fault_execution_programs.get(ref['path'])
            if execution and any(identity == _metadata(ref) for identity, _ in execution[1]):
                return fault_execution_data(ref)
            if ref['path'] in (inspection_scope_path, 'scripts/upstream-chip-lifecycle-admission.mjs', 'compatibility/rc/fixed-report-catalog.json', 'scripts/rc-verify.py') and ref['path'] in tool_history:
                transition, _ = tool_history[ref['path']]
                live = self._member(transition['after'])
                selected = _metadata(ref)
                if selected == transition['after']:
                    return live
                histories = [dict(commit=transition['base'], ref=transition['before']),
                             *transition.get('intermediate', [])]
                prior = [entry['commit'] for entry in histories if entry['ref'] == selected]
                assert len(prior) == 1, 'unknown historical cold input'
                commit, = prior
                old = _git_images(self.root, [dict(commit=commit, path=ref['path'])])[commit, ref['path']]
                _matches(old, selected)
                return old
            found=c02_images.get(ref['path']) or de40_images.get(ref['path'])
            if found is not None:
                update,old,after=found
                continuation = tool_history.get(ref['path'])
                live_ref = continuation[0]['after'] if continuation else update['after']
                self._member(live_ref)
                if ref == update['before']: return old
                if ref == update['after']: return after
                assert continuation and ref == live_ref
                return continuation[1]
            overlay = cold_programs.get(ref['path'])
            if overlay is None: return fault_execution_data(ref)
            update, identities = overlay; meta = _metadata(ref)
            found = [raw for identity, raw in identities if identity == meta]
            assert len(found) == 1, 'unknown cold fault program'
            fault_execution_data(update['after']); return bytes(found[0])
        if self.line == 'main':
            p = json.loads(self._member(dict(path='compatibility/rc/main-browser-independent-terminal-source-routing-v14.json',
                sha256='5d81b11b54001f750889df5bc4c4d7cdb3723eaf9c483a3c027a9b8969286caf', bytes=15493)))
            assert p['schema_version'] == 1 and p['role'] == 'main-browser-independent-terminal-source-routing'
            assert p['base_head'] == 'fca2e66cb4fcfdc24c960640e8a7237978f3a0c8'
            assert p['previous_packet'] == dict(path='compatibility/rc/main-browser-private-owner-source-routing-v13.json',
                sha256='e93f90dbb4bf9c546b9c411398037dd98e381b88069714f047d2cfa9db9bbcda', bytes=45174)
            assert p['support'] == [] and p['product_paths'] == []
            paths = ['tests/browser_reference_independent_support.py', 'tests/test_browser_reference_independent_metadata.py', 'tests/test_retained_landscape_tool_replay.py']
            assert [row['path'] for row in p['updates']] == paths
            for key, value in dict(source_scope_only=True, independent_helper_terminal_validation_extended=True,
                                  historical_physical_contracts_preserved=True, full_fault_lifetimes_preserved=True,
                                  root_transaction_policy_changed=False, historical_programs_executed=False,
                                  historical_packets_rewritten=False, original_ledger_metadata_recipe_changed=False,
                                  source_judgments_changed=0, css_or_artifact_admission_granted=False,
                                  artifact_or_audit_admission_granted=False, g11_claim='not-passed').items():
                assert p[key] == value
            comparison_env = dict(PATH=os.environ['PATH'], GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                                  GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', p['base_head'], 'HEAD'], cwd=self.root, env=comparison_env)
            originals = _git_images(self.root, [dict(commit=p['base_head'], path=path) for path in paths])
            for update in p['updates']:
                assert update['before']['path'] == update['after']['path'] == update['path']
                before = originals[(p['base_head'], update['path'])]; _matches(before, update['before'])
                after = _edited(before, update['edits']); _matches(after, update['after'])
                assert cold_data(update['after']) == after
                independent_programs[update['path']] = (update, [(update['before'], before), (update['after'], after)])
        def independent_data(ref):
            overlay = independent_programs.get(ref['path'])
            if overlay is None: return cold_data(ref)
            update, identities = overlay; meta = _metadata(ref)
            found = [raw for identity, raw in identities if identity == meta]
            assert len(found) == 1, 'unknown independent checker program'
            cold_data(update['after']); return bytes(found[0])
        if self.line == 'main':
            p = json.loads(self._member(dict(path='compatibility/rc/main-browser-private-owner-source-routing-v13.json',
                sha256='e93f90dbb4bf9c546b9c411398037dd98e381b88069714f047d2cfa9db9bbcda', bytes=45174)))
            assert p['schema_version'] == 1 and p['role'] == 'main-browser-private-owner-source-routing'
            assert p['base_head'] == '0c24cebe1908e645ae83617d6acab678010f5a94'
            assert p['previous_packet'] == dict(path='compatibility/rc/main-checker-context-source-routing-v12.json',
                sha256='5ef9d0199c90e100468bb3bdc59650e55317506459256b484ceff10e03f0c666', bytes=9894)
            assert p['support'] == [] and p['product_paths'] == []
            paths = ['scripts/browser-reference-owner.mjs', 'scripts/browser-reference-proposal.mjs', 'scripts/browser-reference-source.mjs', 'tests/test_retained_landscape_tool_replay.py']
            assert [row['path'] for row in p['updates']] == paths
            for key, value in dict(source_scope_only=True,
                                  root_transaction_policy_changed=False, historical_programs_executed=False,
                                  historical_packets_rewritten=False, original_ledger_metadata_recipe_changed=False,
                                  source_judgments_changed=0, css_or_artifact_admission_granted=False,
                                  artifact_or_audit_admission_granted=False, g11_claim='not-passed').items():
                assert p[key] == value
            comparison_env = dict(PATH=os.environ['PATH'], GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                                  GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', p['base_head'], 'HEAD'], cwd=self.root, env=comparison_env)
            originals = _git_images(self.root, [dict(commit=p['base_head'], path=path) for path in paths])
            for update in p['updates']:
                assert update['before']['path'] == update['after']['path'] == update['path']
                before = originals[(p['base_head'], update['path'])]; _matches(before, update['before'])
                after = _edited(before, update['edits']); _matches(after, update['after'])
                assert independent_data(update['after']) == after
                browser_owner_programs[update['path']] = (update, [(update['before'], before), (update['after'], after)])
        def browser_owner_data(ref):
            overlay = browser_owner_programs.get(ref['path'])
            if overlay is None: return independent_data(ref)
            update, identities = overlay; meta = _metadata(ref)
            found = [raw for identity, raw in identities if identity == meta]
            assert len(found) == 1, 'unknown browser owner program'
            independent_data(update['after']); return bytes(found[0])
        if self.line == 'main':
            p = json.loads(self._member(dict(path='compatibility/rc/main-checker-context-source-routing-v12.json',
                sha256='5ef9d0199c90e100468bb3bdc59650e55317506459256b484ceff10e03f0c666', bytes=9894)))
            assert p['schema_version'] == 1 and p['role'] == 'main-checker-context-source-routing'
            assert p['base_head'] == 'ca20a693b0b3e07cfea1a58c5faad97bbc12c5a4'
            assert p['previous_packet'] == dict(path='compatibility/rc/main-checker-owned-comparison-source-routing-v11.json',
                sha256='38ccf3df4541a68bf931b3d07be9ebb203d25031436a79ac94488c2e6b02cd30', bytes=8860)
            assert p['support'] == [] and p['product_paths'] == []
            paths = ['scripts/checker-reference-proposal.mjs', 'tests/test_retained_landscape_tool_replay.py']
            assert [row['path'] for row in p['updates']] == paths
            owner = p['source_owner_update']; assert owner['path'] == 'scripts/checker-reference-owner.mjs'
            for key, value in dict(source_owner_is_metadata_alias=True, source_scope_only=True,
                                  root_transaction_policy_changed=False, historical_programs_executed=False,
                                  historical_packets_rewritten=False, original_ledger_metadata_recipe_changed=False,
                                  source_judgments_changed=0, css_or_artifact_admission_granted=False,
                                  artifact_or_audit_admission_granted=False, g11_claim='not-passed').items():
                assert p[key] == value
            comparison_env = dict(PATH=os.environ['PATH'], GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                                  GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', p['base_head'], 'HEAD'], cwd=self.root, env=comparison_env)
            originals = _git_images(self.root, [dict(commit=p['base_head'], path=path) for path in paths + [owner['path']]])
            anchor = dict(packet=dict(path='compatibility/rc/c04-checker-owner-inputs.json',
                sha256='f909f0a47fa49c1c3ba9e84718ad7ba461216cb7da12b61b972be87aa3ba7afc', bytes=12073), source_member_index=0)
            assert p['source_owner_anchor'] == anchor
            anchor_raw = _git_images(self.root, [dict(commit=p['base_head'], path=anchor['packet']['path'])])[(p['base_head'], anchor['packet']['path'])]
            _matches(anchor_raw, anchor['packet'])
            assert json.loads(anchor_raw)['source_members'][anchor['source_member_index']] == owner['before']
            checker_context_before[owner['path']] = owner['before']
            for update in p['updates'] + [owner]:
                assert update['before']['path'] == update['after']['path'] == update['path']
                before = originals[(p['base_head'], update['path'])]; _matches(before, update['before'])
                after = _edited(before, update['edits']); _matches(after, update['after'])
                assert browser_owner_data(update['after']) == after
                checker_context_programs[update['path']] = (update, [(update['before'], before), (update['after'], after)])
        def checker_context_data(ref):
            overlay = checker_context_programs.get(ref['path'])
            if overlay is None: return browser_owner_data(ref)
            update, identities = overlay; meta = _metadata(ref)
            found = [raw for identity, raw in identities if identity == meta]
            assert len(found) == 1, 'unknown checker comparison program'
            browser_owner_data(update['after']); return bytes(found[0])
        if self.line == 'main':
            p = json.loads(self._member(dict(path='compatibility/rc/main-checker-owned-comparison-source-routing-v11.json',
                sha256='38ccf3df4541a68bf931b3d07be9ebb203d25031436a79ac94488c2e6b02cd30', bytes=8860)))
            assert p['schema_version'] == 1 and p['role'] == 'main-checker-owned-comparison-source-routing'
            assert p['base_head'] == '4dd0eb3f25e4b769664e054179c93d3b8bfef67d'
            assert p['previous_packet'] == dict(path='compatibility/rc/main-current-tool-guard-test-source-routing-v10.json',
                sha256='58d00dcfa4fa2c008534a7b3a4450767633f7f1040a5b4c71f1c29eadbd23bf9', bytes=13938)
            assert p['support'] == [] and p['product_paths'] == []
            paths = ['scripts/checker-reference-proposal.mjs', 'tests/checker_reference_source_probe.mjs',
                     'tests/test_retained_landscape_tool_replay.py']
            assert [row['path'] for row in p['updates']] == paths
            owner = p['source_owner_update']; assert owner['path'] == 'scripts/checker-owner-source.mjs'
            for key, value in dict(source_owner_is_metadata_alias=True, source_scope_only=True,
                                  root_transaction_policy_changed=False, historical_programs_executed=False,
                                  historical_packets_rewritten=False, original_ledger_metadata_recipe_changed=False,
                                  source_judgments_changed=0, css_or_artifact_admission_granted=False,
                                  artifact_or_audit_admission_granted=False, g11_claim='not-passed').items():
                assert p[key] == value
            comparison_env = dict(PATH=os.environ['PATH'], GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                                  GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', p['base_head'], 'HEAD'], cwd=self.root, env=comparison_env)
            originals = _git_images(self.root, [dict(commit=p['base_head'], path=path) for path in paths + [owner['path']]])
            anchor = dict(packet=dict(path='compatibility/rc/c04-browser-owner-inputs.json',
                sha256='d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb', bytes=15192), code_transition_index=1)
            assert p['source_owner_anchor'] == anchor
            anchor_raw = _git_images(self.root, [dict(commit=p['base_head'], path=anchor['packet']['path'])])[(p['base_head'], anchor['packet']['path'])]
            _matches(anchor_raw, anchor['packet'])
            assert json.loads(anchor_raw)['code_transitions'][anchor['code_transition_index']]['after'] == owner['before']
            checker_owner_before[owner['path']] = owner['before']
            for update in p['updates'] + [owner]:
                assert update['before']['path'] == update['after']['path'] == update['path']
                before = originals[(p['base_head'], update['path'])]; _matches(before, update['before'])
                after = _edited(before, update['edits']); _matches(after, update['after'])
                assert checker_context_data(update['after']) == after
                checker_comparison_programs[update['path']] = (update, [(update['before'], before), (update['after'], after)])
        def checker_comparison_data(ref):
            overlay = checker_comparison_programs.get(ref['path'])
            if overlay is None: return checker_context_data(ref)
            update, identities = overlay; meta = _metadata(ref)
            found = [raw for identity, raw in identities if identity == meta]
            assert len(found) == 1, 'unknown checker comparison program'
            checker_context_data(update['after']); return bytes(found[0])
        if self.line == 'main':
            p = json.loads(self._member(dict(path='compatibility/rc/main-current-tool-guard-test-source-routing-v10.json',
                sha256='58d00dcfa4fa2c008534a7b3a4450767633f7f1040a5b4c71f1c29eadbd23bf9', bytes=13938)))
            assert p['schema_version'] == 1 and p['role'] == 'main-current-tool-guard-test-source-routing'
            assert p['base_head'] == '3dd2288fd9fa8b663921953e2950e423346bccb0'
            assert p['previous_packet'] == dict(path='compatibility/rc/main-current-inventory-source-routing-v9.json',
                sha256='2573413b3ecc56dd465cf0139fb8e150e206990982246e967aad630a230b85ca', bytes=26489)
            assert p['support'] == [] and p['product_paths'] == []
            paths = ['tests/finite_reference_batch_probe.mjs', 'tests/test_finite_reference_batch.py',
                     'tests/current_tool_guard_graph_probe.mjs', 'tests/test_current_tool_guard_graph.py',
                     'tests/test_retained_landscape_tool_replay.py']
            assert [row['path'] for row in p['updates']] == paths
            for key, value in dict(source_scope_only=True, root_transaction_policy_changed=False,
                                  historical_programs_executed=False, historical_packets_rewritten=False,
                                  original_ledger_metadata_recipe_changed=False, source_judgments_changed=0,
                                  css_or_artifact_admission_granted=False, artifact_or_audit_admission_granted=False,
                                  g11_claim='not-passed').items():
                assert p[key] == value
            guard_env = dict(PATH=os.environ['PATH'], GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                             GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', p['base_head'], 'HEAD'], cwd=self.root, env=guard_env)
            originals = _git_images(self.root, [dict(commit=p['base_head'], path=path) for path in paths])
            for update in p['updates']:
                assert update['before']['path'] == update['after']['path'] == update['path']
                before = originals[(p['base_head'], update['path'])]; _matches(before, update['before'])
                after = _edited(before, update['edits']); _matches(after, update['after'])
                assert checker_comparison_data(update['after']) == after
                guard_test_programs[update['path']] = (update, [(update['before'], before), (update['after'], after)])
        def guard_test_comparison(ref):
            overlay = guard_test_programs.get(ref['path'])
            if overlay is None: return checker_comparison_data(ref)
            update, identities = overlay; meta = _metadata(ref)
            found = [raw for identity, raw in identities if identity == meta]
            assert len(found) == 1, 'unknown guard test program comparison'
            checker_comparison_data(update['after']); return bytes(found[0])
        if self.line == 'main':
            p = json.loads(self._member(dict(path='compatibility/rc/main-current-inventory-source-routing-v9.json',
                sha256='2573413b3ecc56dd465cf0139fb8e150e206990982246e967aad630a230b85ca', bytes=26489)))
            assert p['schema_version'] == 1 and p['role'] == 'main-current-inventory-sass-stage-routing'
            assert p['base_head'] == '3fe0132d7e4e4132de684f780750881040c3d78e'
            assert p['previous_packet'] == dict(path='compatibility/rc/main-current-inventory-source-routing-v8.json',
                sha256='b45853d028402964a7b08c79b38c80991a65d623e84aae7d1ae0121cc9d8bd9c', bytes=24734)
            assert p['support'] == []
            paths = ['scripts/packed-upstream-ledger-epoch.mjs', 'scripts/sass-wrapper-notice-subject.mjs',
                     'scripts/upstream-sass-inspection-admission.mjs', 'tests/test_retained_landscape_tool_replay.py']
            assert [row['path'] for row in p['updates']] == paths
            for key, value in dict(source_scope_only=True, historical_programs_executed=False,
                                  historical_packets_rewritten=False, original_ledger_metadata_recipe_changed=False,
                                  source_judgments_changed=0, theme_module_contract_changed=False,
                                  css_or_artifact_admission_granted=False, artifact_or_audit_admission_granted=False,
                                  g11_claim='not-passed').items():
                assert p[key] == value
            stage_env = dict(PATH=os.environ['PATH'], GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                             GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', p['base_head'], 'HEAD'], cwd=self.root, env=stage_env)
            originals = _git_images(self.root, [dict(commit=p['base_head'], path=path) for path in paths])
            for update in p['updates']:
                assert update['before']['path'] == update['after']['path'] == update['path']
                before = originals[(p['base_head'], update['path'])]; _matches(before, update['before'])
                after = _edited(before, update['edits']); _matches(after, update['after'])
                assert guard_test_comparison(update['after']) == after
                stage_programs[update['path']] = (update, [(update['before'], before), (update['after'], after)])
            anchor = dict(path='compatibility/rc/dialog-title-current-source-reader-successors.json',
                          sha256='8ec37f431f8da2aee653a62fb4676cd86e67f3fea233b530cf440e15cbf44d71', bytes=36762)
            raw = _git_images(self.root, [dict(commit=p['base_head'], path=anchor['path'])])[(p['base_head'], anchor['path'])]
            _matches(raw, anchor); row = json.loads(raw)['code_subjects'][7]
            assert row['path'] == 'scripts/sass-wrapper-notice-subject.mjs'
            before = dict(path=row['path'], **row['after']); assert stage_programs[row['path']][0]['before'] == before
            retained_stage_before[row['path']] = before
        def stage_comparison(ref):
            overlay = stage_programs.get(ref['path'])
            if overlay is None: return guard_test_comparison(ref)
            update, identities = overlay; meta = _metadata(ref)
            found = [raw for identity, raw in identities if identity == meta]
            assert len(found) == 1, 'unknown Sass stage program comparison'
            guard_test_comparison(update['after']); return bytes(found[0])
        if self.line == 'main':
            p = json.loads(self._member(dict(path='compatibility/rc/main-current-inventory-source-routing-v8.json',
                sha256='b45853d028402964a7b08c79b38c80991a65d623e84aae7d1ae0121cc9d8bd9c', bytes=24734)))
            assert p['schema_version'] == 1 and p['role'] == 'main-current-inventory-sass-source-routing'
            assert p['base_head'] == '94f7fdf857ef3472001091e0e443cd64718f3810'
            assert p['previous_packet'] == dict(path='compatibility/rc/main-current-inventory-source-routing-v7.json',
                sha256='6988117f3e1da0fcd53c5993b2402d997464775155b2310462ecd1dab3148f9a', bytes=2037)
            assert p['support'] == []
            paths = ['scripts/current-sass-inspection-scope.mjs', 'tests/current_sass_c04_scope_probe.mjs',
                     'tests/current_sass_c04_fresh_probe.mjs', 'tests/test_current_sass_c04_scope.py',
                     'tests/sass_inspection_scope_probe.mjs', 'tests/test_sass_inspection_scope.py',
                     'tests/test_retained_landscape_tool_replay.py']
            assert [row['path'] for row in p['updates']] == paths
            for key, value in dict(source_scope_only=True, historical_programs_executed=False,
                                  historical_packets_rewritten=False, original_ledger_metadata_recipe_changed=False,
                                  source_judgments_changed=0, theme_module_contract_changed=False,
                                  css_or_artifact_admission_granted=False, artifact_or_audit_admission_granted=False,
                                  g11_claim='not-passed').items():
                assert p[key] == value
            inspection_env = dict(PATH=os.environ['PATH'], GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                                  GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', p['base_head'], 'HEAD'], cwd=self.root, env=inspection_env)
            originals = _git_images(self.root, [dict(commit=p['base_head'], path=path) for path in paths])
            for update in p['updates']:
                assert update['before']['path'] == update['after']['path'] == update['path']
                before = originals[(p['base_head'], update['path'])]; _matches(before, update['before'])
                after = _edited(before, update['edits']); _matches(after, update['after'])
                assert stage_comparison(update['after']) == after
                identities = [(update['before'], before), (update['after'], after)]
                if update['path'] == inspection_scope_path and inspection_scope_continuation is not None:
                    transition, _ = inspection_scope_continuation
                    assert transition['before'] == update['after']
                    identities.append((transition['after'], self._member(transition['after'])))
                    update = {**update, 'after': transition['after']}
                inspection_programs[update['path']] = (update, identities)
        # Historical program data remains private; reads and guards bind afterimages.
        def inspection_comparison(ref):
            overlay = inspection_programs.get(ref['path'])
            if overlay is None: return stage_comparison(ref)
            update, identities = overlay; meta = _metadata(ref)
            found = [raw for identity, raw in identities if identity == meta]
            assert len(found) == 1, 'unknown inspection program comparison'
            stage_comparison(update['after']); return bytes(found[0])
        graph_program_packet = dict(path='compatibility/rc/main-sass-graph-resource-source-programs-v2.json',
            sha256='e5a02ae6f0f4532dbc550e9e8e436fce69b9592dd81eb06a28ed1e8a689f1a98', bytes=6928)
        if self.line == 'main':
            definitions = [(graph_program_packet, 'main-sass-graph-resource-source-program-continuation',
                ['scripts/current-sass-source.mjs', 'scripts/current_sass_source.py']),
                (dict(path='compatibility/rc/main-sass-resource-contract-programs-v1.json',
                      sha256='e8db18d114f9a32c946caaf72b0f3ea1ed8377c3bba6b518f5162ab947673d2a', bytes=14946),
                 'main-sass-resource-contract-program-continuation',
                 ['scripts/current-sass-spinner-snack-contract.mjs', 'scripts/current_sass_spinner_snack_admission.py']),
                (dict(path='compatibility/rc/main-current-inventory-source-routing-v7.json',
                      sha256='6988117f3e1da0fcd53c5993b2402d997464775155b2310462ecd1dab3148f9a', bytes=2037),
                 'main-current-inventory-test-source-routing', ['tests/test_retained_landscape_tool_replay.py'])]
            late_env = dict(PATH=os.environ['PATH'], GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                            GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
            form_ref = dict(path='compatibility/rc/current-main-sass-form-field-executable-source-v1.json',
                            sha256='647204a1fa07e975e4a5548e1fa375f510743665cc6724203bc46d5555ba5604', bytes=22092)
            form = json.loads(self._member(form_ref))
            graph_paths = definitions[0][2]
            assert form['schema_version'] == 1 and form['role'] == 'main-sass-form-field-executable-source-continuation'
            assert form['previous_packet'] == graph_program_packet
            assert [row['path'] for row in form['updates']] == graph_paths
            for key, value in dict(source_scope_only=True, historical_programs_executed=False,
                                   historical_packets_rewritten=False, css_or_artifact_admission_granted=False,
                                   g11_claim='not-passed').items():
                assert form[key] == value
            density = json.loads(self._member(dict(path='compatibility/rc/current-main-density-source-ae9-successor-v1.json',
                sha256='131257b8e6861e23d77aaf9a347bbccb4ad571a00039f98d8b4300fe91d52790', bytes=35487)))
            assert density['schema_version'] == 1 and density['role'] == 'main-density-current-source-ae9-successor'
            for key in ('source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
                        'css_or_artifact_admission_granted', 'g11_claim'):
                assert density[key] == form[key]
            assert density['source_commit'] == density['spinner_parent'] == form['commit']
            assert density['source_parent'] == form['parent']
            assert sorted(row['path'] for row in density['updates']) == sorted(graph_paths + definitions[1][2])
            form_git = ['git', '--no-replace-objects']
            for commit, parent in ((form['commit'], form['parent']), (density['spinner_commit'], density['spinner_parent'])):
                parents = subprocess.check_output(form_git + ['rev-list', '--parents', '-n', '1', commit],
                                                  cwd=self.root, env=late_env, text=True).strip()
                assert parents == commit + ' ' + parent
                subprocess.check_call(form_git + ['merge-base', '--is-ancestor', commit, 'HEAD'],
                                      cwd=self.root, env=late_env)
            next_programs = {row['path']: row for row in density['updates']}
            for row in form['updates']:
                assert next_programs[row['path']] == {**row, 'parent': form['parent'], 'commit': form['commit']}
            support_sets = ((form['commit'], form['support']), (density['spinner_commit'], density['support']))
            form_images = _git_images(self.root, [dict(commit=row[cut], path=row['path'])
                for row in density['updates'] for cut in ('parent', 'commit')] +
                [dict(commit=commit, path=ref['path']) for commit, refs in support_sets for ref in refs])
            for commit, refs in support_sets:
                for ref in refs:
                    archived = form_images[commit, ref['path']]
                    layout = select_layout_images.get(ref['path'])
                    if layout:
                        assert layout[0] == ref
                        _matches(archived, ref)
                    else:
                        assert self._member(ref) == archived
            for packet_ref, role, paths in definitions:
                p = json.loads(self._member(packet_ref))
                assert p['schema_version'] == 1 and p['role'] == role
                assert p['base_head'] == ('c2ae34b7664907b3add5951f357a922b9fed0d8e' if role == 'main-current-inventory-test-source-routing' else 'ecc1051cfb829f0b67ba9cb50e4b733d6684ebff')
                assert [row['path'] for row in p['updates']] == paths
                for key, value in dict(source_scope_only=True, historical_programs_executed=False,
                                       historical_packets_rewritten=False, theme_module_contract_changed=False,
                                       css_or_artifact_admission_granted=False, g11_claim='not-passed').items():
                    assert p[key] == value
                if packet_ref['path'] == graph_program_packet['path']:
                    assert p['previous_packet'] == dict(path='compatibility/rc/main-tooltip-resource-source-programs-v1.json',
                        sha256='b7c7ef0e2a3a7b0f8d471983751e87155b7880b61a097c5f9254cf17fa0ec211', bytes=15324)
                    assert [row['path'] for row in p['support']] == ['compatibility/rc/parent-main-sass-domain-source-successor-v1.json']
                    for ref in p['support']: self._member(ref)
                elif role == 'main-sass-resource-contract-program-continuation': assert p['source_program_packet'] == graph_program_packet
                else:
                    assert p['previous_packet'] == dict(path='compatibility/rc/main-current-inventory-source-routing-v6.json',
                        sha256='233fa6a574a7124c0e1cc41bec2b307ae5d7517ae1e6e3f09e1b614e9c05f9a1', bytes=8161)
                    assert p['source_anchor'] == dict(packet=dict(path='compatibility/rc/main-current-inventory-source-routing-v4.json',
                        sha256='b4d4fc742323ec0bb6858a5b6165dc0c1307d0d0a1d4c3f49b6ef017df97ab1c', bytes=32578), support_index=80)
                    assert p['support'] == [] and p['original_ledger_metadata_recipe_changed'] is False
                    assert p['source_judgments_changed'] == 0 and p['artifact_or_audit_admission_granted'] is False
                    anchor = json.loads(self._member(p['source_anchor']['packet']))['support'][80]
                    assert p['updates'][0]['before'] == anchor
                    retained_test_before[paths[0]] = anchor
                subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', p['base_head'], 'HEAD'], cwd=self.root, env=late_env)
                originals = _git_images(self.root, [dict(commit=p['base_head'], path=path) for path in paths])
                for update in p['updates']:
                    assert update['before']['path'] == update['after']['path'] == update['path']
                    before = originals[(p['base_head'], update['path'])]; _matches(before, update['before'])
                    after = _edited(before, update['edits']); _matches(after, update['after'])
                    path = update['path']
                    identities = [(update['before'], before), (update['after'], after)]
                    live = update['after']
                    continuation = next_programs.get(path)
                    if continuation is not None:
                        assert continuation['before'] == update['after'] and form_images[continuation['parent'], path] == after
                        current = _edited(after, continuation['edits'])
                        _matches(current, continuation['after'])
                        assert current == form_images[continuation['commit'], path]
                        live = continuation['after']
                        identities.append((live, current))
                    layout = select_layout_images.get(path)
                    if layout:
                        assert layout[0] == live
                        live = layout[1]
                        identities.append((live, layout[2]))
                    peer = form_field_programs.get(path) or sass_reader_followups.get(path)
                    if peer:
                        peer_update, peer_before, peer_after = peer
                        assert live == peer_update['before'] and identities[-1][1] == peer_before
                        live = peer_update['after']
                        identities.append((live, peer_after))
                    runtime = self._node_sass_readers.get(path)
                    if runtime:
                        assert live == runtime[0] and identities[-1][1] == runtime[2]
                        live = runtime[1]
                        identities.append((live, runtime[3]))
                    assert (self._member(live) if layout else inspection_comparison(live)) == identities[-1][1]
                    assert path not in late_resource_programs
                    late_resource_programs[path] = ({**update, 'after': live}, identities)
        def late_resource_comparison(ref):
            if bidi_checker is not None and ref['path']==bidi_checker['path'] and ref['sha256'] in (bidi_checker['before']['sha256'],bidi_checker['after']['sha256']):
                prior=bidi_checker['before'] if ref['sha256']==bidi_checker['before']['sha256'] else bidi_checker['after'];assert _metadata(ref)==prior;self._member(bidi_live[ref['path']]);return bytes(bidi_programs[ref['path']][1 if prior==bidi_checker['before'] else 2])
            overlay = late_resource_programs.get(ref['path'])
            if overlay is None: return inspection_comparison(ref)
            update, identities = overlay; meta = _metadata(ref)
            found = [raw for identity, raw in identities if identity == meta]
            assert len(found) == 1, 'unknown late resource program comparison'
            if ref['path'] in select_layout_images:
                self._member(update['after'])
            else:
                inspection_comparison(update['after'])
            return bytes(found[0])
        if self.line == 'main':
            continuation = json.loads(self._member(dict(path='compatibility/rc/main-tooltip-resource-source-programs-v1.json',
                sha256='b7c7ef0e2a3a7b0f8d471983751e87155b7880b61a097c5f9254cf17fa0ec211', bytes=15324)))
            assert continuation['schema_version'] == 1 and continuation['role'] == 'main-tooltip-resource-source-program-continuation'
            assert continuation['base_head'] == '8fe95564c981a9dd73605d27beaa0496824e8444'
            for key, value in dict(source_scope_only=True, historical_programs_executed=False,
                                   historical_packets_rewritten=False, theme_module_contract_changed=False,
                                   css_or_artifact_admission_granted=False, g11_claim='not-passed').items():
                assert continuation[key] == value
            assert [row['path'] for row in continuation['updates']] == ['scripts/current-sass-source.mjs',
                'scripts/current_sass_source.py', 'scripts/sass-spinner-snack-c04-source.mjs']
            assert [row['path'] for row in continuation['support']] == ['compatibility/rc/current-main-tooltip-resource-source-v1.json',
                'compatibility/rc/parent-main-tooltip-original-selector-todo-v1.json',
                'compatibility/rc/parent-main-untouched-tooltip-css-oracle-v1.json']
            tooltip_env = dict(PATH=os.environ['PATH'], GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                               GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', continuation['base_head'], 'HEAD'], cwd=self.root, env=tooltip_env)
            originals = _git_images(self.root, [dict(commit=continuation['base_head'], path=row['path']) for row in continuation['updates']])
            for ref in continuation['support']: self._member(ref)
            for update in continuation['updates']:
                assert update['before']['path'] == update['after']['path'] == update['path']
                before = originals[(continuation['base_head'], update['path'])]; _matches(before, update['before'])
                after = _edited(before, update['edits']); _matches(after, update['after'])
                assert late_resource_comparison(update['after']) == after
                tooltip_programs[update['path']] = (update, [(update['before'], before), (update['after'], after)])
        # Historical program bytes are comparison data; every physical read
        # stays bound to the exact current program and the existing guards.
        def tooltip_program_comparison(ref):
            overlay = tooltip_programs.get(ref['path'])
            if overlay is None: return late_resource_comparison(ref)
            update, identities = overlay; meta = _metadata(ref)
            found = [raw for identity, raw in identities if identity == meta]
            assert len(found) == 1, 'unknown tooltip source program comparison'
            late_resource_comparison(update['after']); return bytes(found[0])
        routing_images={}
        retained_rules_js_path='scripts/upstream-rules-js-build-admission.mjs'
        retained_landscape_paths=['scripts/autocomplete-landscape-source-judgment.mjs','tests/autocomplete_landscape_probe.mjs']
        if self.line=='main':
            program=json.loads(self._member(dict(path='compatibility/rc/main-retained-rules-js-program-source-v1.json',sha256='dea173286cd6de2dddb4bc932a83fdb6a26ec788cea9e098ef2e66b76894708d',bytes=4229)))
            assert program['schema_version']==1 and program['role']=='main-retained-rules-js-program-source' and program['base_head']=='0f2c3373afd5d6c917b4d47f874da31a26df2551'
            for key,value in dict(source_scope_only=True,historical_programs_executed=False,historical_packets_rewritten=False,original_source_judgments_changed=False,artifact_or_audit_admission_granted=False,g11_claim='not-passed').items():assert program[key]==value
            update=program['update'];assert update['path']==retained_rules_js_path and update['before']['path']==update['path']==update['after']['path'] and len(program['support'])==9
            assert program['usage']['path']=='compatibility/rc/sass-wrapper-notice-reader-successors.json'
            usage=json.loads(self._member(program['usage']));assert usage['line']=='main'
            hook=next(row for row in usage['code_subjects'] if row['path']==update['path']);assert dict(path=hook['path'],**hook['after'])==update['before']
            program_env=dict(PATH=os.environ['PATH'],LC_ALL='C',GIT_CONFIG_GLOBAL='/dev/null',GIT_CONFIG_SYSTEM='/dev/null',GIT_NO_REPLACE_OBJECTS='1',GIT_NO_LAZY_FETCH='1',GIT_TERMINAL_PROMPT='0')
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',program['base_head'],'HEAD'],cwd=self.root,env=program_env)
            program_images=_git_images(self.root,[dict(commit=program['base_head'],path=update['path'])]+[dict(commit=program['base_head'],path=ref['path']) for ref in program['support']])
            for ref in program['support']:
                committed = program_images[program['base_head'], ref['path']]
                _matches(committed, ref)
                continuation = tool_history.get(ref['path'])
                if continuation:
                    transition, _ = continuation
                    assert transition['base'] == program['base_head'] and transition['before'] == ref
                else:
                    assert self._member(ref) == committed
            before=program_images[(program['base_head'],update['path'])];_matches(before,update['before']);after=_edited(before,update['edits']);_matches(after,update['after']);assert self._member(update['after'])==after
            domain_overlays[update['path']]=(update,[(update['before'],before),(update['after'],after)])
        if self.line=='main':
            self._member(dict(path='scripts/retained-landscape-program-source.mjs',sha256='fbe4525cba1f99c772455b92d92662920a2a84da0c524c51c0fe7c2f610af352',bytes=7975))
            program=json.loads(self._member(dict(path='compatibility/rc/main-retained-landscape-program-source-v1.json',sha256='3e0db22fc8764f8b82afeb5f99251cc6f86ebe0f7cf49a4906730041e63a3354',bytes=11763)))
            assert program['schema_version']==1 and program['role']=='finite-main-retained-landscape-program-source' and program['base_head']=='62e961dd19e519ad47220a9a36c5d8c9e60fd18c'
            for key,value in dict(source_scope_only=True,historical_programs_executed=False,historical_packets_rewritten=False,original_report_bodies_changed=False,source_judgments_changed=0,artifact_or_audit_admission_granted=False,g11_claim='not-passed').items():assert program[key]==value
            assert program['loaded_function_sha256']=='db951752d675bf74361db59fe385cc5a0900b8dc7356a6b6980a16375682e59e'
            assert [row['path'] for row in program['updates']]==retained_landscape_paths and len(program['support'])==9
            assert [ref['path'] for ref in program['usages']]==['compatibility/rc/autocomplete-selection-source-reader-successors.json','compatibility/rc/autocomplete-landscape-current-source-review.json']
            usages=[json.loads(self._member(ref)) for ref in program['usages']];assert all(row['line']=='main' for row in usages)
            clean=lambda ref:{key:ref[key] for key in ('path','sha256','bytes')}
            hook=next(row for row in usages[0]['code_subjects'] if row['path']==retained_landscape_paths[0]);assert dict(path=hook['path'],**hook['after'])==clean(program['updates'][0]['before']);assert usages[1]['diagnostic_producer']==clean(program['updates'][1]['before'])
            program_env=dict(PATH=os.environ['PATH'],LC_ALL='C',GIT_CONFIG_GLOBAL='/dev/null',GIT_CONFIG_SYSTEM='/dev/null',GIT_NO_REPLACE_OBJECTS='1',GIT_NO_LAZY_FETCH='1',GIT_TERMINAL_PROMPT='0')
            for commit in {program['base_head'],*[row['before_commit'] for row in program['updates']]}:
                assert re.fullmatch(r'[a-f0-9]{40}',commit);subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',commit,program['base_head']],cwd=self.root,env=program_env)
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',program['base_head'],'HEAD'],cwd=self.root,env=program_env)
            program_images=_git_images(self.root,[dict(commit=row['before_commit'],path=row['path']) for row in program['updates']]+[dict(commit=program['base_head'],path=ref['path']) for ref in program['support']])
            for ref in program['support']:
                raw=program_images[(program['base_head'],ref['path'])];_matches(raw,ref);assert self._member(ref)==raw
            for row in program['updates']:
                before=program_images[(row['before_commit'],row['path'])];assert row['before']['path']==row['path']==row['after']['path'];_matches(before,row['before'])
                after=_edited(before,row['edits']);_matches(after,row['after']);assert self._member(row['after'])==after;update={**row,'before':clean(row['before']),'after':clean(row['after'])}
                assert row['path'] not in domain_overlays;domain_overlays[row['path']]=(update,[(update['before'],before),(update['after'],after)])
        if self.line=='main':
            routing_packet=json.loads(self._member(dict(path='compatibility/rc/main-current-inventory-source-routing-v2.json',sha256='3815beb1e21779e54deaee5da2bf7bb316732e98a3dc9938ef6d2fdf18707280',bytes=24306)))
            assert routing_packet['schema_version']==1 and routing_packet['role']=='main-current-inventory-source-routing' and routing_packet['base_head']=='54aa9b85bdd38c1ebb93ce2eeaeee34f39161cc0'
            assert routing_packet['source_scope_only'] is True and routing_packet['historical_programs_executed'] is False and routing_packet['historical_packets_rewritten'] is False and routing_packet['artifact_or_audit_admission_granted'] is False and routing_packet['g11_claim']=='not-passed'
            routing_paths=['scripts/packed-upstream-ledger-epoch.mjs','scripts/inventory-reference-owner.mjs','scripts/inventory-finite-tool-successor.mjs','scripts/historical-repair-live-source-successor.mjs'];assert [row['path'] for row in routing_packet['updates']]==routing_paths
            self._member(bidi_owner['after'])
            routing_env=dict(PATH=os.environ['PATH'],GIT_NO_LAZY_FETCH='1',GIT_NO_REPLACE_OBJECTS='1',GIT_TERMINAL_PROMPT='0');subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',routing_packet['base_head'],'HEAD'],cwd=self.root,env=routing_env)
            routing_originals=_git_images(self.root,[dict(commit=routing_packet['base_head'],path=routing_path) for routing_path in routing_paths])
            routing_next=json.loads(self._member(dict(path='compatibility/rc/main-current-inventory-source-routing-v3.json',sha256='d533e0e694d406ec9968b4748fb9da4a846a88df413fa800bae384403ea3402b',bytes=13219)))
            assert routing_next['schema_version']==1 and routing_next['role']=='main-current-inventory-retained-source-routing'
            assert routing_next['base_head']=='b7ad00c881420e8621f23d77ab2feba7a3475e78' and routing_next['support_commit']==routing_next['base_head']
            assert routing_next['previous_packet']==dict(path='compatibility/rc/main-current-inventory-source-routing-v2.json',sha256='3815beb1e21779e54deaee5da2bf7bb316732e98a3dc9938ef6d2fdf18707280',bytes=24306)
            for key,value in dict(source_scope_only=True,historical_programs_executed=False,historical_packets_rewritten=False,original_ledger_metadata_recipe_changed=False,source_judgments_changed=0,artifact_or_audit_admission_granted=False,g11_claim='not-passed').items():assert routing_next[key]==value
            assert [row['path'] for row in routing_next['updates']]==[routing_paths[0]] and len(routing_next['support'])==23
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',routing_next['base_head'],'HEAD'],cwd=self.root,env=routing_env)
            continuations=_git_images(self.root,[dict(commit=routing_next['base_head'],path=row['path']) for row in routing_next['updates']]+[dict(commit=routing_next['support_commit'],path=ref['path']) for ref in routing_next['support']])
            def check_retained_support(ref, base, committed, read):
                _matches(committed, ref)
                current = inventory_support_history.get((base, ref['path']))
                if current:
                    transition, _ = current
                    assert transition['before'] == ref
                    self._member(transition['after'])
                else:
                    assert read(ref) == committed
            for ref in routing_next['support']:
                base = routing_next['support_commit']
                check_retained_support(ref, base, continuations[base, ref['path']], self._member)
            routing_late=json.loads(self._member(dict(path='compatibility/rc/main-current-inventory-source-routing-v4.json',sha256='b4d4fc742323ec0bb6858a5b6165dc0c1307d0d0a1d4c3f49b6ef017df97ab1c',bytes=32578)))
            assert routing_late['schema_version']==1 and routing_late['role']=='main-current-inventory-retained-source-routing' and routing_late['base_head']=='9f794fdbe4ab6787a632193dec5c4650672bfec1' and routing_late['support_commit']==routing_late['base_head']
            assert routing_late['previous_packet']==dict(path='compatibility/rc/main-current-inventory-source-routing-v3.json',sha256='d533e0e694d406ec9968b4748fb9da4a846a88df413fa800bae384403ea3402b',bytes=13219)
            for key,value in dict(source_scope_only=True,historical_programs_executed=False,historical_packets_rewritten=False,original_ledger_metadata_recipe_changed=False,source_judgments_changed=0,artifact_or_audit_admission_granted=False,g11_claim='not-passed').items():assert routing_late[key]==value
            assert [row['path'] for row in routing_late['updates']]==[routing_paths[0]] and len(routing_late['support'])==84
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',routing_late['base_head'],'HEAD'],cwd=self.root,env=routing_env)
            late_images=_git_images(self.root,[dict(commit=routing_late['base_head'],path=row['path']) for row in routing_late['updates']]+[dict(commit=routing_late['support_commit'],path=ref['path']) for ref in routing_late['support']])
            for ref in routing_late['support']:
                base = routing_late['support_commit']
                check_retained_support(ref, base, late_images[base, ref['path']], late_resource_comparison)
            routing_identity=json.loads(self._member(dict(path='compatibility/rc/main-current-inventory-source-routing-v5.json',sha256='47061b1a2794efe6c735d5bf7805ae79f00e96eb1454918bbf27555d4202616c',bytes=3548)))
            assert routing_identity['schema_version']==1 and routing_identity['role']=='main-current-inventory-retained-source-routing' and routing_identity['base_head']=='97e568a761396b22efb63630b8c50a62fe2be8db' and routing_identity['support_commit']==routing_identity['base_head']
            assert routing_identity['previous_packet']==dict(path='compatibility/rc/main-current-inventory-source-routing-v4.json',sha256='b4d4fc742323ec0bb6858a5b6165dc0c1307d0d0a1d4c3f49b6ef017df97ab1c',bytes=32578)
            for key,value in dict(source_scope_only=True,historical_programs_executed=False,historical_packets_rewritten=False,original_ledger_metadata_recipe_changed=False,source_judgments_changed=0,artifact_or_audit_admission_granted=False,g11_claim='not-passed').items():assert routing_identity[key]==value
            assert [row['path'] for row in routing_identity['updates']]==[routing_paths[0]] and len(routing_identity['support'])==3
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',routing_identity['base_head'],'HEAD'],cwd=self.root,env=routing_env)
            identity_images=_git_images(self.root,[dict(commit=routing_identity['base_head'],path=row['path']) for row in routing_identity['updates']]+[dict(commit=routing_identity['support_commit'],path=ref['path']) for ref in routing_identity['support']])
            for ref in routing_identity['support']:
                committed=identity_images[(routing_identity['support_commit'],ref['path'])];_matches(committed,ref);assert self._member(ref)==committed
            routing_wrapper=json.loads(self._member(dict(path='compatibility/rc/main-current-inventory-source-routing-v6.json',sha256='233fa6a574a7124c0e1cc41bec2b307ae5d7517ae1e6e3f09e1b614e9c05f9a1',bytes=8161)))
            wrapper_before=[dict(path='scripts/sass-wrapper-notice-metadata.mjs',sha256='624093a294bbfaf06b66eeb54a81fb10c71140624d80e82620c1210586aa89aa',bytes=8020),dict(path='scripts/historical-chip-wrapper-metadata.mjs',sha256='f9e5fa9808a1553c216a95de42d6a3d251aac01d0066b87c8e630cb2d7d34a0e',bytes=11824)]
            wrapper_anchors=[dict(path=wrapper_before[0]['path'],packet=dict(path='compatibility/rc/sass-wrapper-notice-ledger-successor.json',sha256='7f5f042a3c45b96c3f128c454d71acc9bc059d96be8d5cc927b99296ed5d565e',bytes=144768)),dict(path=wrapper_before[1]['path'],packet=dict(path='compatibility/rc/historical-chip-source-wrapper-ledger-successor.json',sha256='3e8a3e66ae603768d60d22f646b19ec283e6c599b0df5274363533a7d70efd30',bytes=57256))]
            assert routing_wrapper['schema_version']==1 and routing_wrapper['role']=='main-current-inventory-retained-source-routing' and routing_wrapper['base_head']=='646cc5ff7701db3455929a1af7325c928bd54cad' and routing_wrapper['support_commit']==routing_wrapper['base_head']
            assert routing_wrapper['previous_packet']==dict(path='compatibility/rc/main-current-inventory-source-routing-v5.json',sha256='47061b1a2794efe6c735d5bf7805ae79f00e96eb1454918bbf27555d4202616c',bytes=3548)
            for key,value in dict(source_scope_only=True,historical_programs_executed=False,historical_packets_rewritten=False,original_ledger_metadata_recipe_changed=False,source_judgments_changed=0,artifact_or_audit_admission_granted=False,g11_claim='not-passed').items():assert routing_wrapper[key]==value
            assert [row['path'] for row in routing_wrapper['updates']]==[routing_paths[0]]+[row['path'] for row in wrapper_before] and routing_wrapper['support']==[] and routing_wrapper['code_subject_anchors']==wrapper_anchors
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',routing_wrapper['base_head'],'HEAD'],cwd=self.root,env=routing_env)
            wrapper_images=_git_images(self.root,[dict(commit=routing_wrapper['base_head'],path=row['path']) for row in routing_wrapper['updates']]+[dict(commit=routing_wrapper['base_head'],path=row['packet']['path']) for row in wrapper_anchors])
            for index,anchor in enumerate(wrapper_anchors):
                raw=wrapper_images[(routing_wrapper['base_head'],anchor['packet']['path'])];_matches(raw,anchor['packet']);assert json.loads(raw)['code_subject']==wrapper_before[index]
            for routing_update in routing_packet['updates']:
                assert routing_update['before']['path']==routing_update['after']['path']==routing_update['path']
                routing_before=routing_originals[(routing_packet['base_head'],routing_update['path'])];_matches(routing_before,routing_update['before']);routing_after=_edited(routing_before,routing_update['edits']);_matches(routing_after,routing_update['after'])
                identities=[(routing_update['before'],routing_before),(routing_update['after'],routing_after)]
                continuation=next((row for row in routing_next['updates'] if row['path']==routing_update['path']),None)
                current=routing_update;actual=routing_after
                if continuation:
                    assert continuation['before']==routing_update['after'] and continuation['after']['path']==routing_update['path']
                    assert continuations[(routing_next['base_head'],routing_update['path'])]==routing_after
                    actual=_edited(actual,continuation['edits']);_matches(actual,continuation['after'])
                    identities.append((continuation['after'],actual));current={**routing_update,'after':continuation['after']}
                further=next((row for row in routing_late['updates'] if row['path']==routing_update['path']),None)
                if further:
                    assert further['before']==current['after'] and further['after']['path']==routing_update['path']
                    assert late_images[(routing_late['base_head'],routing_update['path'])]==actual
                    actual=_edited(actual,further['edits']);_matches(actual,further['after']);identities.append((further['after'],actual));current={**routing_update,'after':further['after']}
                normalized=next((row for row in routing_identity['updates'] if row['path']==routing_update['path']),None)
                if normalized:
                    assert normalized['before']==current['after'] and normalized['after']['path']==routing_update['path']
                    assert identity_images[(routing_identity['base_head'],routing_update['path'])]==actual
                    actual=_edited(actual,normalized['edits']);_matches(actual,normalized['after']);identities.append((normalized['after'],actual));current={**routing_update,'after':normalized['after']}
                finalized=next((row for row in routing_wrapper['updates'] if row['path']==routing_update['path']),None)
                if finalized:
                    assert finalized['before']==current['after'] and finalized['after']['path']==routing_update['path']
                    assert wrapper_images[(routing_wrapper['base_head'],routing_update['path'])]==actual
                    actual=_edited(actual,finalized['edits']);_matches(actual,finalized['after']);identities.append((finalized['after'],actual));current={**routing_update,'after':finalized['after']}
                live = routing_tool_history.get(routing_update['path'])
                if live:
                    transition, latest, intermediate = live
                    assert current['after'] == transition['before'] and transition['base'] == routing_next['base_head']
                    immutable = _git_images(self.root, [dict(commit=transition['base'], path=routing_update['path'])])
                    assert immutable[transition['base'], routing_update['path']] == actual
                    identities.extend([*intermediate, (transition['after'], latest)])
                    current = {**current, 'after': transition['after']}
                    actual = latest
                assert stage_comparison(current['after'])==actual
                routing_images[routing_update['path']]=(current,identities)
            for index,update in enumerate(routing_wrapper['updates'][1:]):
                assert update['before']==wrapper_before[index] and update['path']==update['before']['path']==update['after']['path']
                before=wrapper_images[(routing_wrapper['base_head'],update['path'])];_matches(before,update['before']);after=_edited(before,update['edits']);_matches(after,update['after']);assert self._member(update['after'])==after
                assert update['path'] not in routing_images
                routing_images[update['path']]=(update,[(update['before'],before),(update['after'],after)])
        def routing_comparison(ref):
            overlay=routing_images.get(ref['path'])
            if overlay is None:return stage_comparison(ref)
            update,identities=overlay;meta=_metadata(ref);matches=[raw for identity,raw in identities if identity==meta];assert len(matches)==1,'unknown current inventory routing comparison'
            stage_comparison(update['after']);return bytes(matches[0])
        retained_reader_paths=set();retained_reader_images={}
        if self.line=='main':
            retained_packet=json.loads(self._member(dict(path='compatibility/rc/main-retained-current-reader-source-successors-v1.json',sha256='1c0ccfdd33c5f264960cb598c74f4a4f7aea3ffb8779570b47182ea660dd589d',bytes=8704)))
            assert retained_packet['schema_version']==1 and retained_packet['role']=='main-retained-current-reader-source-successors' and retained_packet['base_head']=='a796c018da3023e916b37088917f6adca56fbc9d'
            assert retained_packet['source_scope_only'] is True and retained_packet['historical_programs_executed'] is False and retained_packet['artifact_or_audit_admission_granted'] is False and retained_packet['g11_claim']=='not-passed'
            retained_paths=['scripts/historical-repair-live-source-successor.mjs','scripts/autocomplete-selection-spec-subject.mjs'];assert [row['path'] for row in retained_packet['updates']]==retained_paths
            assert retained_packet['new_helpers']==[dict(path='scripts/current-authored-tab-source-successor.mjs',sha256='1be9161f5b5b6c5999f951f7c1eacf62d532587b1f6824a417e3b9a741baee93',bytes=6807),dict(path='scripts/autocomplete-current-spec-source-successor.mjs',sha256='1679a61ffc4ec0ce385a689574be5b997037ab87a61d735bf42a0e0304375225',bytes=4028)]
            assert retained_packet['support']==[dict(path='compatibility/rc/main-autocomplete-current-spec-source-successor-v1.json',sha256='507db85b892cb051ebbaee3214a48b275bae5be1a03234f53692966f47b1607d',bytes=4231)]
            for ref in retained_packet['new_helpers'] + retained_packet['support']:
                current = tool_history.get(ref['path'])
                if current:
                    transition, _ = current
                    assert transition['before'] == ref
                    base, path = transition['base'], ref['path']
                    _matches(_git_images(self.root, [dict(commit=base, path=path)])[base, path], ref)
                    self._member(transition['after'])
                else:
                    self._member(ref)
            retained_env=dict(PATH=os.environ['PATH'],GIT_NO_LAZY_FETCH='1',GIT_NO_REPLACE_OBJECTS='1',GIT_TERMINAL_PROMPT='0');subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',retained_packet['base_head'],'HEAD'],cwd=self.root,env=retained_env)
            retained_originals=_git_images(self.root,[dict(commit=retained_packet['base_head'],path=path) for path in retained_paths])
            for retained_update in retained_packet['updates']:
                assert retained_update['before']['path']==retained_update['after']['path']==retained_update['path']
                path = retained_update['path']
                before = retained_originals[retained_packet['base_head'], path]
                _matches(before, retained_update['before'])
                after = _edited(before, retained_update['edits'])
                _matches(after, retained_update['after'])
                identities = [(retained_update['before'], before), (retained_update['after'], after)]
                current = tool_history.get(path)
                terminal = retained_update
                if current:
                    transition, latest = current
                    assert transition['before'] == retained_update['after']
                    base = transition['base']
                    assert _git_images(self.root, [dict(commit=base, path=path)])[base, path] == after
                    identities.append((transition['after'], latest))
                    terminal = {**retained_update, 'after': transition['after']}
                else:
                    assert routing_comparison(retained_update['after']) == after
                assert path not in domain_overlays
                retained_overlay = terminal, identities
                domain_overlays[path] = retained_overlay
                retained_reader_images[path] = retained_overlay
                retained_reader_paths.add(path)
        def retained_reader_comparison(ref):
            hint=hint_images.get(ref['path'])
            if hint is not None:
                update,old,after=hint;assert ref==update['before']
                continuation=tool_history.get(ref['path'])
                self._member(continuation[0]['after'] if continuation else update['after']);return old
            overlay=retained_reader_images.get(ref['path'])
            if overlay is None:return self._member(ref)
            update,identities=overlay;meta=_metadata(ref);matches=[raw for identity,raw in identities if identity==meta];assert len(matches)==1,'unknown retained reader comparison'
            routing_comparison(update['after']);return bytes(matches[0])
        self._matrix_owner = None
        if self.line == 'main':
            matrix_next=json.loads(self._member(dict(path='compatibility/rc/current-tool-matrix-hint-id-owner-successor-v1.json',sha256='03cb5530b3dc59ea244f087c6f37bb7e405605e4c5eb9466abf16078d5fd9b17',bytes=10198)))
            assert matrix_next['schema_version']==1 and matrix_next['role']=='hint-id-current-matrix-owner-source-successor' and matrix_next['source_only'] is True and matrix_next['historical_programs_executed'] is False and matrix_next['artifact_or_audit_admission_granted'] is False and matrix_next['g11_claim']=='not-passed' and matrix_next['source_base']=='7e9ecb0a8fe31d44c1f37b8a509fc58c6ab705ad' and matrix_next['factory_sha256']=='cf4a5d8f52d76b64dea8e4ac5ffb7a5bbe4b6b4b634561f6b2b828a1a1b8cdc1'
            assert [x['path'] for x in matrix_next['transitions']]==['scripts/current-tool-matrix-source.mjs','scripts/current_tool_matrix_source.py']; self._member(matrix_next['hint_source_packet'])
            roster_source_ref = dict(
                path='compatibility/rc/current-tool-matrix-roster-owner-source-v1.json',
                sha256='6654987f3361920b91cb8a22f35a613641564e04eadbab9220910d2d82a85740', bytes=1453)
            roster_source = json.loads(self._member(roster_source_ref))
            assert roster_source['schema_version'] == 1 and roster_source['role'] == 'current-matrix-roster-owner-source'
            assert roster_source['historical_programs_executed'] is False
            assert roster_source['artifact_or_audit_admission_granted'] is False
            matrix_paths = [transition['path'] for transition in matrix_next['transitions']]
            for field in ('before', 'after'):
                assert [owner[field]['path'] for owner in roster_source['owners']] == matrix_paths
            matrix_env = dict(PATH=os.environ['PATH'], GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1',
                              GIT_TERMINAL_PROMPT='0')
            hint_base, hint_commit = matrix_next['source_base'], roster_source['hint_owner_commit']
            roster_parent, roster_commit = roster_source['source_parent'], roster_source['source_commit']
            for base, head in ((hint_base, hint_commit), (hint_commit, roster_parent), (roster_commit, 'HEAD')):
                subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor', base, head],
                                      cwd=self.root, env=matrix_env)
            parents = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents', '-n', '1',
                                               roster_commit], cwd=self.root, env=matrix_env, text=True).strip()
            assert parents == f'{roster_commit} {roster_parent}'
            tooltip_matrix_ref = dict(
                path='compatibility/rc/current-tool-matrix-tooltip-owner-source-v1.json',
                sha256='283625ee2979f2ca70fa3a105bb400ecbc1cc45472c3d3e18e652edfe34392e3', bytes=2605)
            tooltip_matrix = json.loads(self._member(tooltip_matrix_ref))
            assert tooltip_matrix['schema_version'] == 1
            assert tooltip_matrix['role'] == 'current-matrix-tooltip-owner-source-continuation'
            assert tooltip_matrix['previous'] == roster_source_ref
            for key, value in {'source_only': True, 'historical_cases_changed': False, 'historical_programs_executed': False,
                    'artifact_or_audit_admission_granted': False, 'g11_claim': 'not-passed'}.items():
                assert tooltip_matrix[key] == value
            assert [row['after']['path'] for row in tooltip_matrix['owners']] == matrix_paths
            tooltip_parent, tooltip_commit = tooltip_matrix['source_parent'], tooltip_matrix['source_commit']
            parents = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                '-n', '1', tooltip_commit], cwd=self.root, env=matrix_env, text=True).split()
            assert parents == [tooltip_commit, tooltip_parent]
            review_owner = tooltip_matrix['review_owner']
            review_parent, review_commit = review_owner['source_parent'], review_owner['source_commit']
            parents = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                '-n', '1', review_commit], cwd=self.root, env=matrix_env, text=True).split()
            assert parents == [review_commit, review_parent]
            assert [row['after']['path'] for row in review_owner['owners']] == matrix_paths
            autocomplete_matrix = json.loads(self._member(dict(
                path='compatibility/rc/current-tool-matrix-autocomplete-test-owner-source-v1.json',
                sha256='7551041cc37362c2a8132e0db649a80cccc51c85e736aefb5b255145558df0df', bytes=1525)))
            assert autocomplete_matrix['schema_version'] == 1
            assert autocomplete_matrix['role'] == 'current-matrix-autocomplete-test-owner-source'
            assert autocomplete_matrix['g11_claim'] == 'not-passed'
            assert autocomplete_matrix['previous'] == tooltip_matrix_ref
            assert [row['after']['path'] for row in autocomplete_matrix['owners']] == matrix_paths
            autocomplete_parent, autocomplete_commit = autocomplete_matrix['parent'], autocomplete_matrix['commit']
            parents = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                '-n', '1', autocomplete_commit], cwd=self.root, env=matrix_env, text=True).split()
            assert parents == [autocomplete_commit, autocomplete_parent]
            self._member(autocomplete_matrix['support'])
            spec_inventory_matrix = owner_source['matrix_spec_inventory_owner']
            new_parent, new_commit = spec_inventory_matrix['parent'], spec_inventory_matrix['commit']
            assert [term['after']['path'] for term in spec_inventory_matrix['owners']] == matrix_paths
            parents = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents',
                '-n', '1', new_commit], cwd=self.root, env=matrix_env, text=True).split()
            assert parents == [new_commit, spec_inventory_matrix['commit_parent']]
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor',
                autocomplete_commit, new_parent], cwd=self.root, env=matrix_env)
            subprocess.check_call(['git', '--no-replace-objects', 'merge-base', '--is-ancestor',
                spec_inventory_matrix['intermediate_commit'], spec_inventory_matrix['commit_parent']],
                cwd=self.root, env=matrix_env)
            roster_ref = roster_source['roster']
            matrix_images = _git_images(self.root, [dict(commit=commit, path=path)
                for commit in (hint_base, hint_commit, roster_parent, roster_commit, tooltip_parent, tooltip_commit,
                               review_parent, review_commit, autocomplete_parent, autocomplete_commit, new_parent, new_commit)
                for path in matrix_paths]
                + [dict(commit=roster_commit, path=roster_ref['path'])])
            for transition, owner, current, review, autocomplete, live in zip(matrix_next['transitions'],
                    roster_source['owners'], tooltip_matrix['owners'], review_owner['owners'],
                    autocomplete_matrix['owners'], spec_inventory_matrix['owners'], strict=True):
                path = transition['path']
                historical = matrix_images[hint_base, path]
                _matches(historical, transition['before'])
                hint_after = _edited(historical, transition['edits'])
                _matches(hint_after, transition['after'])
                assert hint_after == matrix_images[hint_commit, path]
                _matches(matrix_images[roster_parent, path], owner['before'])
                _matches(matrix_images[roster_commit, path], owner['after'])
                assert current['before'] == owner['after']
                assert matrix_images[tooltip_parent, path] == matrix_images[roster_commit, path]
                tooltip_body = matrix_images[tooltip_commit, path]
                _matches(tooltip_body, current['after'])
                assert review['before'] == current['after']
                assert matrix_images[review_parent, path] == tooltip_body
                assert autocomplete['before'] == review['after']
                reviewed = matrix_images[review_commit, path]
                _matches(reviewed, review['after'])
                assert reviewed == matrix_images[autocomplete_parent, path]
                assert live['before'] == autocomplete['after']
                autocomplete_after = matrix_images[autocomplete_commit, path]
                _matches(autocomplete_after, live['before'])
                assert autocomplete_after == matrix_images[new_parent, path]
                history = subprocess.check_output(['git', '--no-replace-objects', 'log', '--format=%H',
                    '--reverse', roster_commit + '..' + self._tool_history_end(path), '--', path],
                    cwd=self.root, env=matrix_env, text=True).splitlines()
                assert history == [tooltip_commit, review_commit, autocomplete_commit,
                                   spec_inventory_matrix['intermediate_commit'], new_commit, peer_commit]
                peer_update, peer_before, peer_after = form_field_programs[path]
                assert peer_update['before'] == live['after'] and peer_before == matrix_images[new_commit, path]
                assert self._member(peer_update['after']) == peer_after
            assert self._member(roster_ref) == matrix_images[roster_commit, roster_ref['path']]
            assert matrix_next['transitions'][1]['before'] == MATRIX_OWNER
            matrix_before, matrix_current, _, _, _ = self._terminal_sass_readers[matrix_paths[1]]
            assert matrix_before == form_field_programs[matrix_paths[1]][0]['after']
            matrix_continuation = self._verifier_sass_readers.get(matrix_paths[1])
            if matrix_continuation:
                matrix_current = matrix_continuation[1]
            owner_raw = _physical(self.root, MATRIX_OWNER['path']); _matches(owner_raw, matrix_current)
            local_path = Path(__file__).with_name('current_tool_matrix_source.py'); local_raw = local_path.read_bytes(); _matches(local_raw, matrix_current)
            spec = importlib.util.spec_from_file_location('_current_tool_matrix_source_guard', local_path)
            if spec is None or spec.loader is None: raise RuntimeError('missing current matrix source loader')
            module = importlib.util.module_from_spec(spec); spec.loader.exec_module(module)
            assert module._IMAGE == local_raw and self._member(matrix_current) == owner_raw
            self._matrix_owner = module.CurrentToolMatrixSource(self.root, read=self._read)
            domain = json.loads(self._member(DOMAIN_PACKET))
            assert domain['schema_version'] == 1 and domain['role'] == 'current-tool-domain-source-successor' and domain['line'] == 'main'
            assert domain['source_scope_only'] is True and domain['historical_programs_executed'] is False and domain['artifact_or_audit_admission_granted'] is False
            assert domain['domain_counts'] == {'Sass gate and source-authentication frame':10, 'Sass graph, focus infrastructure and seal frame':14, 'sandboxed browser launcher cells':1, 'stepper peer-output and historical-model source':5}
            assert len(domain['updates']) == len({row['path'] for row in domain['updates']}) == 30 and len(domain['supports']) == 7
            sass_review, domain_review, browser_review, density_v1, density_v2, domain_executable, stepper = [json.loads(self._member(ref)) for ref in domain['supports']]
            assert sass_review['line'] == 'main' and sass_review['source_parent'] == '2fbecd1b2687e26515c205cbd5c0024e9474b4b8' and sass_review['actual_full_sass_pass'] is False and sass_review['g11_claim'] == 'not-passed'
            assert domain_review['parent'] == '5f93a4dd74f3fc58a529ce9999abc3143405c300' and browser_review['parent'] == 'fdcdadee28c4552e3500b5099de9f42e456adb5c'
            assert density_v1['role'] == 'main-ordinary-density-exact-source-successor' and density_v2['line'] == domain_executable['line'] == stepper['line'] == 'main'
            assert stepper['focused_tests']['count'] == 11 and stepper['focused_tests']['result'] == 'pass' and stepper['artifact_or_audit_admission_granted'] is False
            parents = {'33d7d9e31fd96cbfa6c4e1f592c0bade985c0878':'dfa4dfe18a17a117aaae3af1a8089f4615840cb0', '8baa761eca624c9d71293c3d31750a2b3fdeebf0':'2fbecd1b2687e26515c205cbd5c0024e9474b4b8', '19ee6343365c391deb97362caec413b113665e1b':'5f93a4dd74f3fc58a529ce9999abc3143405c300', '8e9e7316806fe9266373865b0784e9917659e5e8':'fdcdadee28c4552e3500b5099de9f42e456adb5c'}
            env = dict(PATH=os.environ['PATH'], LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')
            for commit, parent in parents.items():
                assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',commit],cwd=self.root,env=env,text=True).strip() == commit + ' ' + parent
            requests = [dict(commit=commit,path=row['path']) for row in domain['updates'] for step in row['steps'] for commit in (step['parent'],step['commit'])]
            images = _git_images(self.root, requests)
            for row in domain['updates']:
                path = row['path']; assert _tool_path(path) and row['before']['path'] == row['after']['path'] == path and 1 <= len(row['steps']) <= 2
                expected, prior, identities = row['before'], None, []
                for step in row['steps']:
                    assert parents.get(step['commit']) == step['parent'] and step['before'] == dict(sha256=expected['sha256'],bytes=expected['bytes'])
                    old = images[(step['parent'],path)]; after = _edited(old,step['edits']); _matches(old,step['before']); _matches(after,step['after'])
                    assert after == images[(step['commit'],path)] and (prior is None or prior == old)
                    identities.extend([(dict(path=path,**step['before']),old),(dict(path=path,**step['after']),after)])
                    prior, expected = after, dict(path=path,**step['after'])
                    if step['commit'] == '8baa761eca624c9d71293c3d31750a2b3fdeebf0': assert path in sass_review['patch']['paths']
                assert expected == row['after']
                current = tool_history.get(path)
                latest = current if current and current[0]['base'] == row['steps'][-1]['commit'] else None
                if latest:
                    transition, live = latest
                    assert transition['before'] == row['after']
                    assert self._member(transition['after']) == live
                    identities.append((transition['after'], live))
                else:
                    assert tooltip_program_comparison(row['after']) == prior
                if row['domain'] == 'Sass graph, focus infrastructure and seal frame':
                    found = [x for x in domain_review['afterimages_verified'] if x['path'] == path]; assert len(found) == 1 and found[0]['sha256'] == row['after']['sha256'] and found[0]['bytes'] == row['after']['bytes']
                elif row['domain'] == 'Sass gate and source-authentication frame': assert path in sass_review['patch']['paths']
                elif row['domain'] == 'sandboxed browser launcher cells':
                    found = [x for x in browser_review['sources'] if x['path'] == path]; assert len(found) == 1 and found[0]['before_sha256'] == row['before']['sha256'] and found[0]['after_sha256'] == row['after']['sha256']
                elif row['domain'] == 'stepper peer-output and historical-model source':
                    found = [x for x in stepper['paths'] if x['path'] == path]; assert len(found) == 1 and found[0]['before'] == row['before'] and found[0]['after'] == row['after']
                else: raise AssertionError('unknown current tool domain')
                domain_overlays[path] = ({**row, 'after': latest[0]['after']} if latest else row, identities)
            checker = json.loads(self._member(CHECKER_PACKET))
            assert checker['schema_version'] == 1 and checker['role'] == 'current-tool-individual-checker-source-successor' and checker['line'] == 'main' and checker['source_scope_only'] is True and checker['historical_programs_executed'] is False and checker['artifact_or_audit_admission_granted'] is False
            checker_path = 'scripts/check-upstream-audit-disposition.mjs'; checker_commits=['8647ee8a69167ae432313bda47e502f2416c450d','6c5d7a2ba37204074d7d212f8e839621d2a4988d','547abe83d86c4682a173a6e01d2c783b6bb1d855']
            assert checker['before']['path'] == checker['after']['path'] == checker_path and len(checker['steps']) == 3 and len(checker['supports']) == 7
            reviews = [json.loads(self._member(ref)) for ref in checker['supports']]
            ids = ['1dcc195853a74d1e0b724b742673eb5fd744cb67','1de6a3aa37118e4153fb995a8c8f4daecdf6d0b5','4d0a3eff7c5d5186516fe5c8f1af8c003d02882d','6962c858378b52e0a90f7e2cada0f71c297840ed','ef14c286986f9451addeada26ab7b51402aa143f']
            for review, sha in zip(reviews[:5], ids): assert review['sha'] == sha and review['review_depth'] == 'individual-compatibility' and type(review['decision']) is str and bool(review['decision'])
            assert reviews[5]['parent'] == '107ccae1864dc4cbc56c4af1b8e70983a1fe947f' and reviews[6]['parent'] == '4c29be143432bcb5b2ca99d4f83ca6ff162b4554'
            images = _git_images(self.root, [dict(commit=c,path=checker_path) for step in checker['steps'] for c in (step['parent'],step['commit'])])
            expected, prior, identities = checker['before'], None, []
            for index, step in enumerate(checker['steps']):
                assert step['commit'] == checker_commits[index] and subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',step['commit']],cwd=self.root,env=env,text=True).strip() == step['commit'] + ' ' + step['parent']
                assert step['before'] == dict(sha256=expected['sha256'],bytes=expected['bytes'])
                old = images[(step['parent'],checker_path)]; after = _edited(old,step['edits']); _matches(old,step['before']); _matches(after,step['after'])
                assert after == images[(step['commit'],checker_path)] and (prior is None or prior == old)
                identities.extend([(dict(path=checker_path,**step['before']),old),(dict(path=checker_path,**step['after']),after)]); expected, prior = dict(path=checker_path,**step['after']), after
            # Replay the live coordinator checker separately from the committed
            # predecessor; this binds source bytes and grants no audit result.
            epoch = json.loads(self._member(dict(path='compatibility/rc/current-tool-ledger-source-epoch-21-successor-v1.json',sha256='1bc33b626f1cdd75ade57bb4b9c6370df0a775b2a40e39f84d46894653919f31',bytes=10511)))
            assert epoch['schema_version']==1 and epoch['role']=='current-tool-ledger-source-epoch-21-successor' and epoch['source_only'] is True and epoch['historical_programs_executed'] is False and epoch['artifact_or_audit_admission_granted'] is False and epoch['g11_claim']=='not-passed'
            assert epoch['before']==dict(path='scripts/inventory-reference-live-source-epoch.mjs',sha256='3836c4358edc6c5a15d0578f5df06b19beed563fbd4b094d694cfa9e5cc1175e',bytes=18156)
            assert epoch['after']==dict(path=epoch['before']['path'],sha256='bbb222bf919e88e294f70d4d1b94caa1934a8a0e36303fd6a42d08e0197bc6bc',bytes=24685)
            old_epoch=self._member(epoch['archive']); _matches(old_epoch,epoch['before']); new_epoch=_edited(old_epoch,epoch['edits']); _matches(new_epoch,epoch['after'])
            epoch22=json.loads(self._member(dict(path='compatibility/rc/current-tool-ledger-source-epoch-22-successor-v1.json',sha256='5ac3931ad65636fc9fdfff84c05172860cd0017d3cb8b0bdca0d44f91a69a071',bytes=5558)))
            assert epoch22['schema_version']==1 and epoch22['role']=='current-tool-ledger-source-epoch-22-successor' and epoch22['source_only'] is True and epoch22['historical_programs_executed'] is False and epoch22['artifact_or_audit_admission_granted'] is False and epoch22['g11_claim']=='not-passed' and epoch22['before']==epoch['after']
            assert epoch22['base_head']=='a796c018da3023e916b37088917f6adca56fbc9d' and epoch22['source_commit']=='0feac873886782da408d5894bbf1bb26862ec45c' and epoch22['source_parent']=='f569667b366b23b36280c5c2a10e9f87351472bd'
            assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',epoch22['source_commit']],cwd=self.root,env=env,text=True).strip()==epoch22['source_commit']+' '+epoch22['source_parent']
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',epoch22['base_head'],'HEAD'],cwd=self.root,env=env)
            epoch22_bytes=_edited(new_epoch,epoch22['edits']); _matches(epoch22_bytes,epoch22['after']); assert epoch22['ledger_before']==epoch['ledger_after']
            epoch22_images=_git_images(self.root,[dict(commit=epoch22['source_parent'],path=epoch22['ledger_before']['path']),dict(commit=epoch22['source_commit'],path=epoch22['ledger_after']['path'])]); _matches(epoch22_images[(epoch22['source_parent'],epoch22['ledger_before']['path'])],epoch22['ledger_before']); _matches(epoch22_images[(epoch22['source_commit'],epoch22['ledger_after']['path'])],epoch22['ledger_after']); self._member(epoch22['receipt'])
            epoch23=json.loads(self._member(dict(path='compatibility/rc/current-tool-ledger-source-epoch-23-successor-v1.json',sha256='58f0762acdd7643a59820a5647598918e3408032859c3cb1f799d9044a591f02',bytes=8116)));epoch24=json.loads(self._member(dict(path='compatibility/rc/current-tool-ledger-source-epoch-24-successor-v1.json',sha256='0172350986a5616adf4a3c2dd552c0ca466d3d0228c654cc08be54b1903e6b6a',bytes=5508)));assert epoch23['before']==epoch22['after'] and epoch23['ledger_before']==epoch22['ledger_after'] and epoch24['before']==epoch23['after'] and epoch24['ledger_before']==epoch23['ledger_after'];epoch_current=epoch22_bytes
            for step,parent,commit in [(epoch23,'39192f29e224da08cc0f883401208fc8ac88d7c9','b266037512764956bf88ad508756bc90373bd7f2'),(epoch24,'16d813c667e6e0a40462a95cf5550feddb9dbc1f','2f67cf16620b7a91cd25c029f814f9744d187a88')]:
                assert step['source_parent']==parent and step['source_commit']==commit and step['source_only'] is True and step['historical_programs_executed'] is False and step['artifact_or_audit_admission_granted'] is False and step['g11_claim']=='not-passed';assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',commit],cwd=self.root,env=env,text=True).strip()==commit+' '+parent;subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',commit,'HEAD'],cwd=self.root,env=env);epoch_current=_edited(epoch_current,step['edits']);_matches(epoch_current,step['after']);ims=_git_images(self.root,[dict(commit=parent,path=step['ledger_before']['path']),dict(commit=commit,path=step['ledger_after']['path'])]);_matches(ims[(parent,step['ledger_before']['path'])],step['ledger_before']);_matches(ims[(commit,step['ledger_after']['path'])],step['ledger_after'])
            current_epoch, live_epoch_source = tool_history[epoch24['after']['path']]
            assert current_epoch['before'] == epoch24['after']
            epoch_path = epoch24['after']['path']
            prior_epoch = _git_images(self.root, [dict(commit=current_epoch['base'], path=epoch_path)])
            assert prior_epoch[current_epoch['base'], epoch_path] == epoch_current
            assert self._member(current_epoch['after']) == live_epoch_source
            self._member(epoch23['receipt'])
            ledger_current, _ = tool_history[epoch24['ledger_after']['path']]
            assert ledger_current['base'] == epoch24['source_commit']
            assert ledger_current['before'] == epoch24['ledger_after']
            assert epoch['source_commit']=='252689f364aee65c5d755d4b16e91987f6e305a5' and epoch['source_parent']=='862f511840c7bbeb81236ac6d74ba1a8a2d5f7a7'
            assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',epoch['source_commit']],cwd=self.root,env=env,text=True).strip()==epoch['source_commit']+' '+epoch['source_parent']
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',epoch['source_commit'],'HEAD'],cwd=self.root,env=env)
            assert epoch['ledger_before']==dict(path='compatibility/f10/disposition-ledger/ledger.json',sha256='4a59fbfc14cc0f11c1563f5b4de51adc8cd0a58bfca186069ffc25b03635f068',bytes=5068290)
            ledger_images=_git_images(self.root,[dict(commit=c,path=epoch['ledger_before']['path']) for c in ('e28364f10bc9c1f9219c9a18f0dbf9cffb267f57',epoch['source_commit'])]); _matches(ledger_images[('e28364f10bc9c1f9219c9a18f0dbf9cffb267f57',epoch['ledger_before']['path'])],epoch['ledger_before']); live_ledger=ledger_images[(epoch['source_commit'],epoch['ledger_after']['path'])]; _matches(live_ledger,epoch['ledger_after']); assert epoch22_images[(epoch22['source_parent'],epoch22['ledger_before']['path'])]==live_ledger
            for ref in epoch['receipts']: self._member(ref)
            def epoch_member(ref):
                if ref['path']==epoch['before']['path']:
                    assert ref==epoch['before']; return self._member(current_epoch['after'])
                if ref['path']==epoch['ledger_before']['path']:
                    assert ref==epoch['ledger_before']; return self._member(ledger_current['after'])
                return self._member(ref)
            live_checker = json.loads(self._member(dict(path='compatibility/rc/current-tool-live-checker-source-successor-v1.json',sha256='639574a3836d851ba8917db3091cc62e819951f80b1f92190cd6002c39bfc4a1',bytes=2481)))
            assert expected == checker['after'] == live_checker['before']
            assert live_checker['schema_version'] == 1 and live_checker['role'] == 'current-tool-live-checker-source-successor' and live_checker['base_head'] == 'a798ff9c58cdd539f115eda00b7cdd898d035353'
            assert live_checker['source_only'] is True and live_checker['historical_programs_executed'] is False and live_checker['artifact_or_audit_admission_granted'] is False and live_checker['g11_claim'] == 'not-passed'
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',live_checker['base_head'],'HEAD'],cwd=self.root,env=env)
            assert _git_images(self.root,[dict(commit=live_checker['base_head'],path=checker_path)])[(live_checker['base_head'],checker_path)] == prior
            live_bytes = _edited(prior, live_checker['edits'])
            _matches(live_bytes, live_checker['after'])
            assert live_checker['after'] == bidi_checker['before'] and live_bytes == bidi_programs[checker_path][1]
            bidi_checker_bytes = bidi_programs[checker_path][2]
            checker_current, checker_current_bytes = tool_history[checker_path]
            assert checker_current['before'] == bidi_checker['after']
            assert checker_current['after'] == bidi_live[checker_path]
            sass_callback = json.loads(self._member(dict(
                path='compatibility/rc/main-sass-checker-callback-source-v1.json',
                sha256='50a8f6933696ace677bc7ee653ea6fa84ceff37e322ec4c876ff2831eb1f47d2', bytes=2601)))
            seal_before,_,seal_old,*_ = self._verifier_sass_readers[checker_path]
            assert sass_callback['after'] == seal_before
            intermediate_key = (sass_callback['source_parent'], checker_path)
            intermediate_checker = _git_images(
                self.root, [dict(commit=intermediate_key[0], path=checker_path)])[intermediate_key]
            _matches(intermediate_checker, sass_callback['before'])
            assert _edited(intermediate_checker, sass_callback['edits']) == seal_old
            epoch_member(live_checker['helper'])
            identities.extend([(live_checker['after'], live_bytes), (bidi_checker['after'], bidi_checker_bytes),
                               (sass_callback['before'], intermediate_checker),
                               (seal_before, seal_old), (checker_current['after'], checker_current_bytes)])
            domain_overlays[checker_path] = ({**checker, 'after': checker_current['after'],
                'path': checker_path, 'domain': 'reviewed checker dispatch source'}, identities)
            cva_path = 'scripts/packed-cva-source-requalification.mjs'
            cva_before = dict(path=cva_path, sha256='be8c26049e58848d0b7b0ac1e1dba78151d3d8e867ec49b9dc523f28cb304e33', bytes=27417)
            cva_after = dict(path=cva_path, sha256='ac955ef53f1c530572d82d6b58f2e736787b04757a72a498a3a77bbcdcad3ad5', bytes=27422)
            matches = [x for x in reviews[6]['root_forwarding_manifest']['callsite_changes'] if x['path'] == cva_path]
            assert matches == [dict(path=cva_path, calls=1, before_sha256=cva_before['sha256'], after_sha256=cva_after['sha256'])]
            parent, commit = '4c29be143432bcb5b2ca99d4f83ca6ff162b4554', '547abe83d86c4682a173a6e01d2c783b6bb1d855'
            images = _git_images(self.root, [dict(commit=c,path=cva_path) for c in (parent,commit)])
            old, new = images[(parent,cva_path)], images[(commit,cva_path)]
            _matches(old,cva_before); _matches(new,cva_after)
            before_call = b'currentAuthoredUseAdmission({current: live, frozen: frozen.symbol_uses, candidate: added, line, readMember: proposed})'
            after_call = b'currentAuthoredUseAdmission({root,current: live, frozen: frozen.symbol_uses, candidate: added, line, readMember: proposed})'
            assert old.count(before_call) == 1 and old.replace(before_call,after_call) == new
            cva_next = json.loads(self._member(dict(path='compatibility/rc/current-tool-retired-adapter-checker-source-successor-v1.json', sha256='c15eb5d8be6bed62d9dfe3476b16fdf2a4eee6e9d4a337cee551848fe7a9c62a', bytes=2094)))
            assert cva_next['schema_version'] == 1 and cva_next['role'] == 'current-tool-retired-adapter-checker-source-successor' and cva_next['source_parent'] == '3be4d6b7aa54e97ee6622bc869d564313f1f7743' and cva_next['source_commit'] == 'df6213c96e19af5c4a0c68f49e010d89e15f0c2c' and cva_next['historical_programs_executed'] is False and cva_next['artifact_or_audit_admission_granted'] is False and cva_next['before'] == cva_after
            assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',cva_next['source_commit']],cwd=self.root,env=env,text=True).strip() == cva_next['source_commit'] + ' ' + cva_next['source_parent']
            review = json.loads(self._member(cva_next['review']))
            assert review['base_head'] == cva_next['source_parent'] and review['independent_review']['sha256'] == 'a015a5f5570d98557454eee86bfbed635edc1f4fc9a586885a3d12085f3c63f2'
            next_images = _git_images(self.root, [dict(commit=c,path=cva_path) for c in (cva_next['source_parent'],cva_next['source_commit'])])
            base = next_images[(cva_next['source_parent'],cva_path)]; final = _edited(base,cva_next['edits'])
            assert base == new; _matches(final,cva_next['after']); assert final == next_images[(cva_next['source_commit'],cva_path)] and self._member(cva_next['after']) == final
            domain_overlays[cva_path] = (dict(path=cva_path,before=cva_before,after=cva_next['after']), [(cva_before,old),(cva_after,new),(cva_next['after'],final)])
            test_packet = json.loads(self._member(dict(path='compatibility/rc/current-tool-maintained-test-source-successor-v1.json', sha256='bc88fc8797fe8f96a8d97077c6f6945c013394087bcec9d2e70cfaae51b14c27', bytes=5156)))
            assert test_packet['schema_version'] == 1 and test_packet['role'] == 'current-tool-maintained-test-source-successor' and test_packet['source_parent'] == '1cb122d2d4ee39949d0be4203aedea0131c20f75' and test_packet['historical_programs_executed'] is False and test_packet['artifact_or_audit_admission_granted'] is False
            test_path = 'tests/test_current_sass_tool_references.py'
            assert test_packet['before']['path'] == test_packet['after']['path'] == test_path
            old = _git_images(self.root, [dict(commit=test_packet['source_parent'],path=test_path)])[(test_packet['source_parent'],test_path)]
            new = _edited(old,test_packet['edits']); _matches(old,test_packet['before']); _matches(new,test_packet['after'])
            assert self._member(test_packet['after']) == new
            domain_overlays[test_path] = (dict(path=test_path,before=test_packet['before'],after=test_packet['after']), [(test_packet['before'],old),(test_packet['after'],new)])
            main_probe = json.loads(self._member(dict(path='compatibility/rc/current-tool-maintained-main-probe-source-successor-v1.json', sha256='c0c575f6295fa85d0bf4236b8f9a246e917651e64ef38b1afa80bf0b8466ae16', bytes=10547)))
            assert main_probe['schema_version'] == 1 and main_probe['role'] == 'current-tool-maintained-main-probe-source-successor' and main_probe['source_parent'] == test_packet['source_parent'] and main_probe['historical_programs_executed'] is False and main_probe['artifact_or_audit_admission_granted'] is False
            main_path = 'tests/current_sass_tool_reference_probe.mjs'
            assert main_probe['before']['path'] == main_probe['after']['path'] == main_path
            old = _git_images(self.root, [dict(commit=main_probe['source_parent'],path=main_path)])[(main_probe['source_parent'],main_path)]
            new = _edited(old,main_probe['edits']); _matches(old,main_probe['before']); _matches(new,main_probe['after'])
            assert self._member(main_probe['after']) == new
            domain_overlays[main_path] = (dict(path=main_path,before=main_probe['before'],after=main_probe['after']), [(main_probe['before'],old),(main_probe['after'],new)])
            probe = json.loads(self._member(dict(path='compatibility/rc/current-tool-maintained-probe-source-successor-v1.json', sha256='b1809b6d89c9cdbd29f9355ed11d82e995d77a8f549be7f69bca0e785b8b428f', bytes=1924)))
            assert probe['schema_version'] == 1 and probe['role'] == 'current-tool-maintained-probe-source-successor' and probe['source_parent'] == test_packet['source_parent'] and probe['historical_programs_executed'] is False and probe['artifact_or_audit_admission_granted'] is False
            probe_path = 'tests/current_sass_tool_reference_v4_probe.mjs'
            assert probe['before']['path'] == probe['after']['path'] == probe_path
            old = _git_images(self.root, [dict(commit=probe['source_parent'],path=probe_path)])[(probe['source_parent'],probe_path)]
            new = _edited(old,probe['edits']); _matches(old,probe['before']); _matches(new,probe['after'])
            assert self._member(probe['after']) == new
            live_tests = json.loads(self._member(dict(path='compatibility/rc/current-tool-live-matrix-test-source-successor-v1.json',sha256='48c790715a8ae0d154bd5db0968675fe4031c84f80a70207de8411861bc8e1e7',bytes=1887)))
            assert live_tests['schema_version'] == 1 and live_tests['role'] == 'current-tool-live-matrix-test-source-successor' and live_tests['source_only'] is True and live_tests['historical_programs_executed'] is False and live_tests['artifact_or_audit_admission_granted'] is False
            assert live_tests['matrix_owner'] == dict(path='scripts/current-tool-matrix-source.mjs',sha256='42d5d1251e8cacf69f0d1519bd6ba9a356c9c9eaac0bf5c5af1eb8aba5b20f1c',bytes=24939)
            assert [x['path'] for x in live_tests['updates']] == ['tests/test_current_sass_tool_reference_v5.py','tests/test_current_tool_planner_successor.py']
            hint_tests=json.loads(self._member(dict(path='compatibility/rc/current-tool-matrix-hint-id-test-successor-v1.json',sha256='e9840c20968c9e1a405c228c04ab51371e1a8162907a32e60178b443dd893dfc',bytes=4608)))
            assert hint_tests['schema_version']==1 and hint_tests['role']=='hint-id-current-matrix-test-source-successor' and hint_tests['source_only'] is True and hint_tests['historical_programs_executed'] is False and hint_tests['artifact_or_audit_admission_granted'] is False and hint_tests['g11_claim']=='not-passed' and hint_tests['source_base']=='7e9ecb0a8fe31d44c1f37b8a509fc58c6ab705ad' and [x['path'] for x in hint_tests['transitions']]==[x['path'] for x in live_tests['updates']]
            v5_fixtures = json.loads(self._member(dict(path='compatibility/rc/current-tool-v5-maintained-fixtures-v1.json',
                sha256='e04c8fc713e5d26209eb501bb1b4a90e9f7670a36bf7bae7757e92693c61475a', bytes=2686)))
            assert v5_fixtures['schema_version'] == 1
            assert v5_fixtures['role'] == 'current-tool-v5-maintained-fixture-sources'
            assert v5_fixtures['source_only'] is True
            assert v5_fixtures['historical_programs_executed'] is False
            assert v5_fixtures['artifact_or_audit_admission_granted'] is False
            assert v5_fixtures['g11_claim'] == 'not-passed'
            assert [ref['path'] for ref in v5_fixtures['previous']] == [
                'compatibility/rc/current-tool-maintained-v5-tests-source-successor-v1.json',
                'compatibility/rc/current-tool-matrix-hint-id-test-successor-v1.json']
            for ref in v5_fixtures['previous']:
                self._member(ref)
            assert [row['path'] for row in v5_fixtures['updates']] == [
                'tests/test_current_sass_tool_reference_v5.py', 'tests/current_sass_tool_reference_v5_probe.mjs']
            assert [len(row['transitions']) for row in v5_fixtures['updates']] == [2, 1]

            def register_test(path, ref, raw):
                fixture = next((row for row in v5_fixtures['updates'] if row['path'] == path), None)
                if fixture is not None:
                    transitions = fixture['transitions']
                    options = dict(cwd=self.root, env=env, text=True)
                    history = subprocess.check_output(['git', '--no-replace-objects', 'log', '--reverse',
                        '--format=%H', transitions[0]['source_parent'] + '..HEAD', '--', path], **options)
                    assert history.splitlines() == [step['source_commit'] for step in transitions]
                    for step in transitions:
                        parent, commit = step['source_parent'], step['source_commit']
                        assert step['before'] == ref and step['after']['path'] == path
                        actual_parent = subprocess.check_output(['git', '--no-replace-objects', 'rev-list',
                            '--parents', '-n', '1', commit], **options).strip()
                        assert actual_parent == commit + ' ' + parent
                        images = _git_images(self.root, [dict(commit=revision, path=path)
                            for revision in (parent, commit)])
                        assert images[parent, path] == raw
                        raw, ref = images[commit, path], step['after']
                        _matches(raw, ref)
                assert self._member(ref) == raw

            def test_member(update, next_image):
                live = next((x for x in live_tests['updates'] if x['path'] == update['path']),None)
                if live is None:
                    register_test(update['path'], update['after'], next_image)
                    return
                assert live['before'] == update['after']
                final = _edited(next_image, live['edits'])
                _matches(final, live['after'])
                current = next(row for row in hint_tests['transitions'] if row['path'] == update['path'])
                assert current['before'] == live['after']
                latest = _edited(final, current['edits'])
                _matches(latest, current['after'])
                register_test(update['path'], current['after'], latest)
            v5_tests = json.loads(self._member(dict(path='compatibility/rc/current-tool-maintained-v5-tests-source-successor-v1.json', sha256='61b144081fd0aa72065962b283110951c4f9af54a359c4887191938b4513d444', bytes=6833)))
            assert v5_tests['schema_version'] == 1 and v5_tests['role'] == 'current-tool-maintained-v5-tests-source-successor' and v5_tests['source_parent'] == test_packet['source_parent'] and v5_tests['historical_programs_executed'] is False and v5_tests['artifact_or_audit_admission_granted'] is False
            assert [update['path'] for update in v5_tests['updates']] == ['tests/test_current_sass_tool_reference_v5.py','tests/current_sass_tool_reference_v5_probe.mjs']
            images = _git_images(self.root, [dict(commit=v5_tests['source_parent'],path=update['path']) for update in v5_tests['updates']])
            for update in v5_tests['updates']:
                assert update['before']['path'] == update['after']['path'] == update['path']
                old = images[(v5_tests['source_parent'],update['path'])]; new = _edited(old,update['edits']); _matches(old,update['before']); _matches(new,update['after']); test_member(update,new)
            planner_tests = json.loads(self._member(dict(path='compatibility/rc/current-tool-maintained-planner-tests-source-successor-v1.json', sha256='92e8b053bab86a45ccad938be30a81678be921ae5dbfbd48e89059b605cf9379', bytes=15282)))
            assert planner_tests['schema_version'] == 1 and planner_tests['role'] == 'current-tool-maintained-planner-tests-source-successor' and planner_tests['source_parent'] == test_packet['source_parent'] and planner_tests['historical_programs_executed'] is False and planner_tests['artifact_or_audit_admission_granted'] is False
            assert [update['path'] for update in planner_tests['updates']] == ['tests/test_current_tool_planner_successor.py','tests/current_tool_planner_successor_probe.mjs']
            images = _git_images(self.root, [dict(commit=planner_tests['source_parent'],path=update['path']) for update in planner_tests['updates']])
            for update in planner_tests['updates']:
                assert update['before']['path'] == update['after']['path'] == update['path']
                old = images[(planner_tests['source_parent'],update['path'])]; new = _edited(old,update['edits']); _matches(old,update['before']); _matches(new,update['after']); test_member(update,new)
            repair = json.loads(self._member(dict(path='compatibility/rc/current-tool-historical-repair-source-successor-v1.json', sha256='6b036e7da92ffa3046aaf575ee487253c51508a50c12d3655257b479a3a11473', bytes=15104)))
            assert repair['schema_version'] == 1 and repair['role'] == 'current-tool-historical-repair-source-successor' and repair['source_parent'] == '68606c1ee64a6f529ef71b4576cc13c7863dbc85' and repair['historical_programs_executed'] is False and repair['artifact_or_audit_admission_granted'] is False
            repair_path='scripts/historical-contract-repair-source.mjs'
            assert repair['before'] == dict(path=repair_path,sha256='bd7cfbf2235438c604fdc6bc7c4b37e7c365c755d1f8287ce51393389ce6f78d',bytes=22621)
            assert repair['after'] == dict(path=repair_path,sha256='00beaadf9fb7dac4ce3981c60d04cadc84b7d23607ffcbc47c4b3d764b9f20cd',bytes=31620)
            assert [ref['path'] for ref in repair['supports']] == ['compatibility/rc/historical-repair-table-signature-source-successor-v1.json','compatibility/rc/parent-main-table-column-diagnostic-v1.json','compatibility/rc/api/signature-differences.json','tests/historical_repair_table_planner_successor_probe.mjs','compatibility/rc/current-tool-historical-repair-source-review-v1.json']
            images = _git_images(self.root,[dict(commit=repair['source_parent'],path=repair_path)])
            old = images[(repair['source_parent'],repair_path)]; new = _edited(old,repair['edits']); _matches(old,repair['before']); _matches(new,repair['after'])
            live_repair = json.loads(self._member(dict(path='compatibility/rc/current-tool-historical-repair-live-source-successor-v1.json',sha256='12a0cadacb08783923c3c40a99cbcd51b1727f6758090d3870f8351b05d0c675',bytes=2605)))
            assert live_repair['schema_version'] == 1 and live_repair['role'] == 'current-tool-historical-repair-live-source-successor' and live_repair['source_parent'] == '1c8111243f93811083c8490d9fdf260a80a29a86' and live_repair['source_commit'] == 'a5aa2d7f08ec6e01f3d24fe0a0a23c9187c851d4'
            assert live_repair['source_only'] is True and live_repair['historical_programs_executed'] is False and live_repair['artifact_or_audit_admission_granted'] is False and live_repair['before'] == repair['after']
            assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',live_repair['source_commit']],cwd=self.root,env=env,text=True).strip() == live_repair['source_commit'] + ' ' + live_repair['source_parent']
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',live_repair['source_commit'],'HEAD'],cwd=self.root,env=env)
            live_images = _git_images(self.root,[dict(commit=c,path=repair_path) for c in (live_repair['source_parent'],live_repair['source_commit'])]); final_repair = _edited(new,live_repair['edits']); assert new == live_images[(live_repair['source_parent'],repair_path)]; _matches(final_repair,live_repair['after']); assert final_repair == live_images[(live_repair['source_commit'],repair_path)]
            repair_composition=json.loads(self._member(dict(path='compatibility/rc/current-tool-historical-repair-composition-successor-v1.json',sha256='f48bc079216f0e13a342696eadcb9fe2742d922a70e45e363958252245f25480',bytes=15572)))
            assert repair_composition['schema_version']==1 and repair_composition['role']=='current-tool-historical-repair-composition-successor' and repair_composition['source_only'] is True and repair_composition['historical_programs_executed'] is False and repair_composition['artifact_or_audit_admission_granted'] is False and repair_composition['g11_claim']=='not-passed' and repair_composition['before']==live_repair['after']
            assert repair_composition['intermediate']==dict(path=repair_path,sha256='bc58e869db60240b973094b985f64ee0feda29ff0935b7fab9d5f3ae7134bce7',bytes=36206) and repair_composition['after']==dict(path=repair_path,sha256='b63c419933c0015c8ac7b9fb6238ad3c14a43a384af29a4f346954ac75900855',bytes=37024) and repair_composition['focus_patch']['sha256']=='cb287796debf160898772f625c1d194dd8424511b52b6f425e3c45107bdc613d'
            assert self._member(repair_composition['archive'])==final_repair; self._member(repair_composition['focus_patch']); self._member(repair_composition['independent_review'])
            focused_repair=_edited(final_repair,repair_composition['focus_edits']); _matches(focused_repair,repair_composition['intermediate']); composed_repair=_edited(focused_repair,repair_composition['composition_edits']); _matches(composed_repair,repair_composition['after'])
            repair_current, repair_current_bytes = tool_history[repair_path]
            assert repair_current['before'] == repair_composition['after']
            repair_base = _git_images(self.root, [dict(commit=repair_current['base'],path=repair_path)])
            assert repair_base[repair_current['base'], repair_path] == composed_repair
            for ref in repair_composition['supports']:
                if ref['path'] != 'compatibility/f10/authored-dependency-current-dispositions.json': retained_reader_comparison(ref); continue
                assert ref==dict(path=ref['path'],sha256='460262e16c118c495e37b56c5218f0c2eadfd7bad0a71cf62fddccba05b130f4',bytes=718774)
                parent='0feac873886782da408d5894bbf1bb26862ec45c'; commit='a796c018da3023e916b37088917f6adca56fbc9d'
                assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',commit],cwd=self.root,env=env,text=True).strip()==commit+' '+parent
                roster_images=_git_images(self.root,[dict(commit=c,path=ref['path']) for c in (parent,commit)]); roster_old=roster_images[(parent,ref['path'])]; next_bytes=roster_images[(commit,ref['path'])]; _matches(roster_old,ref)
                current=dict(path=ref['path'],sha256='dede4ab944da8fee8881644e27c0b2224c70e4120246c54e99976c48084ab2a5',bytes=720149); _matches(next_bytes,current); hint_roster=hint_images[ref['path']]; assert hint_roster[0]['before']==current and hint_roster[1]==next_bytes;self._member(tool_history[ref['path']][0]['after'])
                a=json.loads(roster_old); b=json.loads(next_bytes); changed=[]; assert len(a['symbol_uses'])==len(b['symbol_uses'])==336
                for x,y in zip(a['symbol_uses'],b['symbol_uses']):
                    assert [x[k] for k in ('file','module','symbol')]==[y[k] for k in ('file','module','symbol')]
                    if x!=y:
                        changed.append([x[k] for k in ('file','module','symbol')]); z=dict(y); z['source_review']=x['source_review']
                        if x['file']=='legacy-tabs/tab-label.ts': z['candidate_source_sha256']=x['candidate_source_sha256']
                        assert z==x
                assert changed==[['legacy-tabs/internal/public-constructor-context.ts','@angular/core',x] for x in ('Injector','ProviderToken','runInInjectionContext')]+[['legacy-tabs/tab-label.ts','@angular/core',x] for x in ('Inject','Optional','TemplateRef','ViewContainerRef')]
                normalized=dict(b); normalized['symbol_uses']=a['symbol_uses']; normalized['current_source_population_sha256']=a['current_source_population_sha256']; normalized['source_snapshot_history']=a['source_snapshot_history']; assert normalized==a
                for path,sha,size in [('compatibility/rc/parent-main-tab-label-source-context-v1.json','a2810e63d5761d88639e2cbbd42ad3356a104d18c1a4493bee47cd3ccae72431',4191),('compatibility/rc/tab-owned-label-field-context-proof-v1.json','a22145ce4008bd7efc79e1651e95d547877d16753fe7ecd352ef1595fb8d0de0',16382),('compatibility/f10/authored-use-reviews/tab-owned-label-field-context-v1.json','77f1d0aca087662c5ffc135fb636a15a74cef549e0ba800da507fae511acca52',117149),('projects/ngx-material-legacy/legacy-tabs/tab-label.ts','db06eed7f8ceb42cecfcd9242d44a9cff315a59285c262cbdc2e101a339969ad',1514),('projects/ngx-material-legacy/legacy-tabs/internal/tab-base.ts','880575b7a0c3a6b30bfb363c68e3a574fcb585e11e4b10d362eeea5731785639',4870)]: self._member(dict(path=path,sha256=sha,bytes=size))
                type_parent='d809eb8ab440a0fc0a7b8fe65423016255cbed0e'; type_commit='f569667b366b23b36280c5c2a10e9f87351472bd'
                assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',type_commit],cwd=self.root,env=env,text=True).strip()==type_commit+' '+type_parent
                type_changes=[('projects/ngx-material-legacy/legacy-tabs/tab-label.ts','5ff08854377bb33070d69ee6fb4f7a346d37bebf4aefb6f0fd7a48f6a98621ff','db06eed7f8ceb42cecfcd9242d44a9cff315a59285c262cbdc2e101a339969ad',b']);\n    label._closestTab',b']) as MatLegacyTabLabel;\n    label._closestTab'),('projects/ngx-material-legacy/legacy-tabs/internal/tab-base.ts','c2c5c4a69762261f8e8241e1325f381d6ad2c431a2734d354c85c84244d3291a','880575b7a0c3a6b30bfb363c68e3a574fcb585e11e4b10d362eeea5731785639',b'value && value._closestTab === this',b'value && (value as MatTabLabel & {_closestTab?: unknown})._closestTab === this')]
                type_images=_git_images(self.root,[dict(commit=c,path=path) for path,_,_,_,_ in type_changes for c in (type_parent,type_commit)])
                for path,prior_sha,current_sha,before_text,after_text in type_changes:
                    prior=type_images[(type_parent,path)];current_bytes=type_images[(type_commit,path)];assert _hash(prior)==prior_sha and _hash(current_bytes)==current_sha and prior.count(before_text)==1 and prior.replace(before_text,after_text)==current_bytes and self._read(path)==current_bytes
            # Keep table support as historical Git evidence; bind the separately
            # reviewed successor's physical final source and receipts.
            sig = json.loads(self._member(dict(path='compatibility/rc/current-tool-signature-differences-live-source-successor-v1.json',sha256='d27970b1fd18bd836dc9dcb0e0382fbc7fde0f568ab3f1738049364925519efa',bytes=8907)))
            assert sig['schema_version'] == 1 and sig['role'] == 'current-tool-signature-differences-live-source-successor' and sig['source_only'] is True and sig['historical_programs_executed'] is False and sig['artifact_or_audit_admission_granted'] is False and len(sig['steps']) == 2
            commits=[('356eb587f706c07f213553c8c8edb086b33e1e4e','87ba1a73bfb5fad632b7232a7ed0e98f2ad7ad14'),('a798ff9c58cdd539f115eda00b7cdd898d035353','66875e0e810e0b2b7173c05fe4597a1809e57374')]; sig_expected=repair['supports'][2]; sig_prior=None
            for step, (parent, commit) in zip(sig['steps'],commits):
                assert (step['source_parent'],step['source_commit']) == (parent,commit) and step['before'] == sig_expected
                assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',commit],cwd=self.root,env=env,text=True).strip() == commit+' '+parent
                subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',commit,'HEAD'],cwd=self.root,env=env)
                ims=_git_images(self.root,[dict(commit=c,path=step['before']['path']) for c in (parent,commit)]); sig_old=ims[(parent,step['before']['path'])]; sig_new=_edited(sig_old,step['edits']); _matches(sig_old,step['before']); _matches(sig_new,step['after']); assert sig_new == ims[(commit,step['after']['path'])] and (sig_prior is None or sig_old == sig_prior)
                self._member(step['receipt']); sig_expected=step['after']; sig_prior=sig_new
            assert self._member(sig_expected) == sig_prior
            supports = [None if i == 2 else self._member(ref) for i,ref in enumerate(repair['supports'])]; table, receipt, independent = json.loads(supports[0]), json.loads(supports[1]), json.loads(supports[4])
            assert table['schema_version'] == 1 and table['role'] == 'historical-repair-table-signature-source-successor' and table['source_parent'] == 'c394ef616bfae381e0676c8f84af01e0553cad1d' and table['source_commit'] == '68606c1ee64a6f529ef71b4576cc13c7863dbc85' and table['historical_programs_executed'] is False and table['artifact_or_audit_admission_granted'] is False
            assert table['review'] == repair['supports'][1] and table['after'] == repair['supports'][2]
            assert receipt['base_head'] == table['source_parent'] and receipt['independent_review']['sha256'] == 'e9bb997595db0a8d165a30fbf38c54ddb4e572402f27d9cb842d4aae8714fe85' and receipt['root_preflight']['before'][table['before']['path']] == table['before']['sha256'] and receipt['root_preflight']['after'][table['after']['path']] == table['after']['sha256']
            assert independent['schema_version'] == 1 and independent['role'] == 'embedded-independent-historical-repair-table-planner-review' and independent['historical_programs_executed'] is False and independent['artifact_or_audit_admission_granted'] is False
            assert independent['original_sha256'] == '3f37b9ad190072bebc30e198b06ad7d49fc09f05a9183f22c58ae8240c6617e4' and len(independent['text'].encode()) == independent['original_bytes'] and _hash(independent['text'].encode()) == independent['original_sha256']
            assert subprocess.check_output(['git','--no-replace-objects','rev-list','--parents','-n','1',table['source_commit']],cwd=self.root,env=env,text=True).strip() == table['source_commit'] + ' ' + table['source_parent']
            table_images = _git_images(self.root,[dict(commit=table['source_parent'],path=table['before']['path']),dict(commit=table['source_commit'],path=table['after']['path'])])
            table_old = table_images[(table['source_parent'],table['before']['path'])]; table_new = _edited(table_old,table['edits']); _matches(table_old,table['before']); _matches(table_new,table['after']); assert table_new == table_images[(table['source_commit'],table['after']['path'])]; _matches(table_new,repair['supports'][2])
            old_table, new_table = json.loads(table_old), json.loads(table_new); assert len(old_table['differences']) == 113 and len(new_table['differences']) == 114
            first = new_table['differences'][0]; assert first['symbol_id'] == 'legacy-table/primary/MatLegacyColumnDef' and first['historical_signature'] == 'protected method _updateColumnCssClassName():*' and first['owned_signature'] is None
            assert {**new_table,'differences':new_table['differences'][1:]} == old_table
            domain_overlays[repair_path] = (dict(path=repair_path,before=repair['before'],after=repair_current['after']), [(repair['before'],old),(repair['after'],new),(live_repair['after'],final_repair),(repair_composition['intermediate'],focused_repair),(repair_composition['after'],composed_repair),(repair_current['after'],repair_current_bytes)])
            guard = json.loads(self._member(dict(path='compatibility/rc/current-tool-inventory-guard-live-source-successor-v1.json',sha256='77ff8036af2be230586ea8ef9aead9f5b6d36357d2398b3b5d9befb052816db0',bytes=43066)))
            assert guard['schema_version'] == 1 and guard['role'] == 'current-tool-inventory-guard-live-source-successor' and guard['source_parent'] == 'a798ff9c58cdd539f115eda00b7cdd898d035353' and guard['source_only'] is True and guard['historical_programs_executed'] is False and guard['artifact_or_audit_admission_granted'] is False
            assert [x['path'] for x in guard['transitions']] == ['scripts/inventory-reference-proposal.mjs','scripts/inventory-finite-tool-successor.mjs','tests/inventory_finite_source_probe.mjs'] and len(guard['support']) == 7
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',guard['source_parent'],'HEAD'],cwd=self.root,env=env)
            for ref in guard['support']:
                if ref['path'] == 'testing/legacy-runner/historical-inventory.json':
                    base = '9f794fdbe4ab6787a632193dec5c4650672bfec1'
                    inventory, _ = inventory_support_history[base, ref['path']]
                    assert ref == inventory['before']
                    assert inventory['after'] == next(row for row in self._matrix_owner.bound if row['path'] == ref['path'])
                    self._member(inventory['after'])
                else:
                    epoch_member(ref)
            guard_images = _git_images(self.root,[dict(commit=guard['source_parent'],path=x['path']) for x in guard['transitions']])
            for update in guard['transitions']:
                assert update['before']['path'] == update['after']['path'] == update['path'] and update['path'] not in domain_overlays
                before=guard_images[(guard['source_parent'],update['path'])]; after=_edited(before,update['edits']); _matches(before,update['before']); _matches(after,update['after'])
                if update['path']=='scripts/inventory-finite-tool-successor.mjs':
                    tool_successor=json.loads(self._member(dict(path='compatibility/rc/main-retained-ci-tool-source-successor-v1.json',sha256='04a71083f8185094f496ffe6f110298177a7a1515d6e77c5d922212d96733d49',bytes=3133)))
                    assert tool_successor['schema_version']==1 and tool_successor['role']=='main-retained-ci-tool-source-successor' and tool_successor['source_scope_only'] is True and tool_successor['historical_programs_executed'] is False and tool_successor['full_Actions_execution_qualified'] is False and tool_successor['g11_claim']=='not-passed' and tool_successor['base_head']=='a796c018da3023e916b37088917f6adca56fbc9d' and tool_successor['before']==update['after']
                    subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',tool_successor['base_head'],'HEAD'],cwd=self.root,env=env);next_tool=_edited(after,tool_successor['edits']);_matches(next_tool,tool_successor['after']);assert routing_comparison(tool_successor['after'])==next_tool
                    domain_overlays[update['path']] = ({**update,'after':tool_successor['after']},[(update['before'],before),(update['after'],after),(tool_successor['after'],next_tool)])
                else:
                    identities = [(update['before'], before), (update['after'], after)]
                    current = tool_history.get(update['path'])
                    if current:
                        transition, live_bytes = current
                        assert transition['before'] == update['after']
                        committed = _git_images(self.root, [dict(commit=transition['base'],path=update['path'])])
                        assert committed[transition['base'], update['path']] == after
                        identities.append((transition['after'], live_bytes))
                        update = {**update, 'after': transition['after']}
                    else:
                        assert self._member(update['after']) == after
                    domain_overlays[update['path']] = (update, identities)
        if self.line=='main':
            owner=json.loads(self._member(dict(path='compatibility/rc/main-inventory-owner-verify-lite-source-successor-v1.json',sha256='b802918f6d264ea0f85e132a36830f2ea706d4e1e6036346e01ab87276baa20c',bytes=3256)))
            assert owner['schema_version']==1 and owner['role']=='main-inventory-owner-verify-lite-source-successor' and owner['source_scope_only'] is True and owner['historical_programs_executed'] is False and owner['full_Actions_execution_qualified'] is False and owner['g11_claim']=='not-passed' and owner['base_head']=='a796c018da3023e916b37088917f6adca56fbc9d'
            subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',owner['base_head'],'HEAD'],cwd=self.root,env=env);owner_old=_git_images(self.root,[dict(commit=owner['base_head'],path=owner['before']['path'])])[(owner['base_head'],owner['before']['path'])];_matches(owner_old,owner['before']);owner_new=_edited(owner_old,owner['edits']);_matches(owner_new,owner['after']);assert routing_comparison(owner['after'])==owner_new and owner['before']['path'] not in domain_overlays
            domain_overlays[owner['before']['path']]=(dict(path=owner['before']['path'],before=owner['before'],after=owner['after']),[(owner['before'],owner_old),(owner['after'],owner_new)])
        checker_source_anchor=json.loads(self._member(dict(path='compatibility/rc/c04-checker-reference-proposal.json',sha256='fe1a877f6d427b0eb598391ee11502b49c65d0242c55956f25bd5284314d71db',bytes=16215))) if self.line=='main' else None
        if self.line=='main':
            authored=json.loads(self._member(dict(path='compatibility/rc/historical-repair-live-authored-v1.json',sha256='e0b1e0c866e73f4f4c9913a9bfe6c464570fa3e59baa4de64b6bb8d2f0bd6dfe',bytes=1350)))
            assert authored['schema_version']==1 and authored['role']=='historical-repair-live-authored-use-source-successor' and authored['source_parent']=='4c29be143432bcb5b2ca99d4f83ca6ff162b4554' and authored['source_commit']=='547abe83d86c4682a173a6e01d2c783b6bb1d855' and authored['source_only'] is True and authored['historical_programs_executed'] is False and authored['artifact_or_audit_admission_granted'] is False
            authored_images=_git_images(self.root,[dict(commit=authored['source_parent'],path=authored['before']['path']),dict(commit=authored['source_commit'],path=authored['after']['path'])]);authored_before=authored_images[(authored['source_parent'],authored['before']['path'])];authored_committed=authored_images[(authored['source_commit'],authored['after']['path'])];_matches(authored_before,authored['before']);authored_after=_edited(authored_before,authored['edits']);_matches(authored_after,authored['after']);assert authored_committed==authored_after and self._member(authored['after'])==authored_after and authored['before']['path'] not in domain_overlays
            domain_overlays[authored['before']['path']]=(dict(path=authored['before']['path'],before=authored['before'],after=authored['after']),[(authored['before'],authored_before),(authored['after'],authored_after)])
        if self.line=='main':
            zone_packet=json.loads(self._member(dict(path='compatibility/rc/main-retained-browser-source-successors-v2.json',sha256='b3e41ad092991cd6270e98a0efac58514d5f3cf779081363165eda046ff6f475',bytes=24658)))
            assert zone_packet['schema_version']==1 and zone_packet['role']=='main-retained-browser-source-successors' and zone_packet['base_head']=='a796c018da3023e916b37088917f6adca56fbc9d'
            assert zone_packet['source_scope_only'] is True and zone_packet['historical_programs_executed'] is False and zone_packet['artifact_or_audit_admission_granted'] is False and zone_packet['g11_claim']=='not-passed'
            zone_paths=['scripts/browser-zone-source-successor.mjs','scripts/browser-form-zone-source-successor.mjs','scripts/browser-peer-zone-source-successor.mjs'];assert [u['path'] for u in zone_packet['updates']]==zone_paths
            assert zone_packet['new_helper']==dict(path='scripts/browser-sandbox-source-successor.mjs',sha256='e24f607fa2f559eee1209d9ec8dcb845feb8c2a8db61b21821c08aeb54179999',bytes=4017)
            self._member(zone_packet['new_helper']);self._member(zone_packet['support'])
            lineage_env=dict(PATH=os.environ['PATH'],GIT_NO_LAZY_FETCH='1',GIT_NO_REPLACE_OBJECTS='1',GIT_TERMINAL_PROMPT='0');subprocess.check_call(['git','--no-replace-objects','merge-base','--is-ancestor',zone_packet['base_head'],'HEAD'],cwd=self.root,env=lineage_env)
            zone_images=_git_images(self.root,[dict(commit=zone_packet['base_head'],path=p) for p in zone_paths])
            for update in zone_packet['updates']:
                assert update['before']['path']==update['path']==update['after']['path']
                before=zone_images[(zone_packet['base_head'],update['path'])];_matches(before,update['before']);after=_edited(before,update['edits']);_matches(after,update['after']);assert self._member(update['after'])==after and update['path'] not in domain_overlays
                domain_overlays[update['path']]=(update,[(update['before'],before),(update['after'],after)])
        for routing_path,(routing_update,routing_identities) in routing_images.items():
            routing_prior=domain_overlays.get(routing_path)
            if routing_prior is not None:
                assert routing_prior[0]['after']==routing_update['before'],'routing successor must follow the exact previous source'
                domain_overlays[routing_path]=({**routing_prior[0],'after':routing_update['after']},routing_prior[1]+routing_identities)
            else:domain_overlays[routing_path]=(routing_update,routing_identities)
        for path, (update, identities) in tooltip_programs.items():
            prior = domain_overlays.get(path)
            if prior is not None:
                assert prior[0]['after'] == update['before'], 'tooltip program must follow exact source frame'
                domain_overlays[path] = ({**prior[0], 'after': update['after']}, prior[1] + identities)
            else: domain_overlays[path] = (update, identities)
        for path, (update, identities) in late_resource_programs.items():
            prior = domain_overlays.get(path)
            if prior is not None:
                assert prior[0]['after'] == update['before'], 'late resource program must follow exact source frame'
                domain_overlays[path] = ({**prior[0], 'after': update['after']}, prior[1] + identities)
            else: domain_overlays[path] = (update, identities)
        for path, (update, identities) in inspection_programs.items():
            prior = domain_overlays.get(path)
            if prior is not None:
                assert prior[0]['after'] == update['before'], 'inspection program must follow exact source frame'
                domain_overlays[path] = ({**prior[0], 'after': update['after']}, prior[1] + identities)
            else: domain_overlays[path] = (update, identities)
        for path, (update, identities) in stage_programs.items():
            prior = domain_overlays.get(path)
            if prior is not None:
                assert prior[0]['after'] == update['before'], 'Sass stage program must follow exact source frame'
                domain_overlays[path] = ({**prior[0], 'after': update['after']}, prior[1] + identities)
            else: domain_overlays[path] = (update, identities)
        for path, (update, identities) in guard_test_programs.items():
            prior = domain_overlays.get(path)
            if prior is not None:
                assert prior[0]['after'] == update['before'], 'guard test program must follow exact source frame'
                domain_overlays[path] = ({**prior[0], 'after': update['after']}, prior[1] + identities)
            else: domain_overlays[path] = (update, identities)
        for path, (update, identities) in checker_comparison_programs.items():
            prior = domain_overlays.get(path)
            if prior is not None:
                assert prior[0]['after'] == update['before'], 'checker comparison program must follow exact source frame'
                domain_overlays[path] = ({**prior[0], 'after': update['after']}, prior[1] + identities)
            else: domain_overlays[path] = (update, identities)
        for path, (update, identities) in checker_context_programs.items():
            prior = domain_overlays.get(path)
            if prior is not None:
                assert prior[0]['after'] == update['before'], 'checker context program must follow exact source frame'
                domain_overlays[path] = ({**prior[0], 'after': update['after']}, prior[1] + identities)
            else: domain_overlays[path] = (update, identities)
        for path, (update, identities) in browser_owner_programs.items():
            prior = domain_overlays.get(path)
            if prior is not None:
                assert prior[0]['after'] == update['before'], 'browser owner program must follow exact source frame'
                domain_overlays[path] = ({**prior[0], 'after': update['after']}, prior[1] + identities)
            else: domain_overlays[path] = (update, identities)
        for path, (update, identities) in independent_programs.items():
            prior = domain_overlays.get(path)
            if prior is not None:
                assert prior[0]['after'] == update['before'], 'independent checker program must follow exact source frame'
                domain_overlays[path] = ({**prior[0], 'after': update['after']}, prior[1] + identities)
            else: domain_overlays[path] = (update, identities)
        for path, (update, identities) in cold_programs.items():
            prior = domain_overlays.get(path)
            if prior is not None:
                assert prior[0]['after'] == update['before'], 'cold fault program must follow exact source frame'
                domain_overlays[path] = ({**prior[0], 'after': update['after']}, prior[1] + identities)
            else: domain_overlays[path] = (update, identities)
        for path, (update, identities) in fault_execution_programs.items():
            prior = domain_overlays.get(path)
            if prior is None:
                domain_overlays[path] = (update, identities)
            else:
                assert prior[0]['after'] == update['before'], 'source fault execution must follow exact source frame'
                domain_overlays[path] = ({**prior[0], 'after': update['after']}, [*prior[1], identities[-1]])
        inventory_prior = dict(path='testing/legacy-runner/historical-inventory.json', sha256='a3ebe782d8757db92b392c9c5ced70de7f25cca550a705363ccab825037d6403', bytes=106309)
        inventory_current = next((ref for ref in self._matrix_owner.bound if ref['path'] == inventory_prior['path']), None) if self._matrix_owner else None
        if self.line == 'main':
            frames = [
                (
                    dict(path='compatibility/rc/main-current-native-downstream-readers-v1.json',
                         sha256='3db147781ef1c7866dae808d7ec7b1ecd2b78140ebd9d70efabe382be18fd7ac', bytes=1370),
                    'main-current-native-downstream-readers',
                    '8bd7ea862a1e54aa13b09b948f250e6a34e7c650', 'c40eb94fe5ae0806aa28fce41d29728415a7feea',
                    ['scripts/current-native-tab-downstream-source.mjs'],
                    ['compatibility/rc/current-native-tab-downstream-source-epochs-v6.json',
                     'tests/current_native_tab_source_composition_v5_probe.mjs',
                     'tests/test_current_native_tab_source_composition_v5.py'],
                ),
                (
                    dict(path='compatibility/rc/main-current-native-individual-readers-v1.json',
                         sha256='336ba178b572abc01ff90441ddb09c7305a9dd2bf4611c9b0cd06fa4d4927f9e', bytes=2197),
                    'main-current-native-individual-readers',
                    'c40eb94fe5ae0806aa28fce41d29728415a7feea', '3d03c46392a9b3b137a4069a5979ef7d3df6b00c',
                    ['scripts/native-individual-zone-source-successor.mjs',
                     'tests/native_individual_zone_api_probe.mjs', 'tests/test_native_individual_zone_source_successor.py'],
                    ['compatibility/rc/main-native-individual-zone-source-successors-v2.json'],
                ),
                (
                    dict(path='compatibility/rc/main-current-ripple-replay-report-readers-v1.json',
                         sha256='e18513cb429cd58a085f2bf85bd7ba91607677d62de851a1b4f45e7e830130bf', bytes=1608),
                    'main-current-ripple-replay-report-readers',
                    'd7a419da04ae36ac1eeaf5409d1d58392bf536c9', 'aa00e0912cf62fbfea899d1a36e4bc1ac64da760',
                    ['scripts/current-native-tab-downstream-source.mjs'],
                    ['compatibility/rc/current-native-tab-downstream-source-epochs-v7.json',
                     'tests/current_native_tab_source_composition_v5_probe.mjs',
                     'tests/test_current_native_tab_source_composition_v5.py'],
                ),
                (
                    dict(path='compatibility/rc/main-current-rc-evidence-downstream-readers-v1.json',
                         sha256='5db8e927d02cfe34fee9697e254431d9e27171a3ba06443ab0f255a396668e0a', bytes=1612),
                    'main-current-rc-evidence-downstream-readers',
                    '9008809970cb40f3a0a2aabed6a7ecb254f3ba34', 'e4ff117ccd5006e779eed4d8287eabba7e06abf9',
                    ['scripts/current-native-tab-downstream-source.mjs'],
                    ['compatibility/rc/current-native-tab-downstream-source-epochs-v8.json',
                     'tests/current_native_tab_source_composition_v5_probe.mjs',
                     'tests/test_current_native_tab_source_composition_v5.py'],
                ),
                (
                    dict(path='compatibility/rc/main-current-sass-assertion-downstream-readers-v1.json',
                         sha256='220c0631bef9598e9a63b972f2d1a98db7d3f1ee3f6fe0a83e13ad852eac107f', bytes=1618),
                    'main-current-sass-assertion-downstream-readers',
                    'fd0673549793f3f21fc00fff6f15f4cadc0eb422', '45ef9f0143fd226b1a1ecc7b474fcd55e3802336',
                    ['scripts/current-native-tab-downstream-source.mjs'],
                    ['compatibility/rc/current-native-tab-downstream-source-epochs-v9.json',
                     'tests/current_native_tab_source_composition_v5_probe.mjs',
                     'tests/test_current_native_tab_source_composition_v5.py'],
                ),
            ]
            env = dict(PATH=os.environ['PATH'], LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null',
                       GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0',
                       GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')
            def native_git(*args):
                return subprocess.check_output(['git', '--no-replace-objects', *args],
                                               cwd=self.root, env=env, text=True).strip()
            native_members = {}
            native_programs = set()
            previous_frame = None
            for packet_ref, role, parent, commit, programs, support_paths in frames:
                native_packet = json.loads(self._member(packet_ref))
                updates = [native_packet['update']] if previous_frame is None else native_packet['updates']
                assert native_packet['schema_version'] == 1 and native_packet['line'] == self.line and native_packet['role'] == role
                assert native_packet.get('previous') == previous_frame
                assert native_packet['source_parent'] == parent and native_packet['source_commit'] == commit
                assert native_packet['source_scope_only'] is True and native_packet['artifact_or_audit_admission_granted'] is False
                assert [update['path'] for update in updates] == programs
                assert [item['path'] for item in native_packet['support']] == support_paths
                assert native_git('rev-list', '--parents', '-n', '1', commit) == commit + ' ' + parent
                native_git('merge-base', '--is-ancestor', commit, 'HEAD')
                assert native_git('diff', '--name-only', '--no-renames', parent, commit).splitlines() == sorted(programs + support_paths)
                requests = [dict(commit=revision, path=path) for path in programs for revision in (parent, commit)]
                requests.extend(dict(commit=commit, path=path) for path in support_paths)
                requests.extend(dict(commit=parent, path=path) for path in support_paths if path in native_members)
                images = _git_images(self.root, requests)
                for update in updates:
                    path = update['path']
                    assert update['before']['path'] == update['after']['path'] == path
                    before, after = images[parent, path], images[commit, path]
                    _matches(before, update['before'])
                    _matches(after, update['after'])
                    if path in native_programs:
                        prior_update, identities = domain_overlays[path]
                        assert prior_update['after'] == update['before'] and native_members[path][1] == before
                        domain_overlays[path] = ({**prior_update, 'after': update['after']},
                                                 [*identities, (update['after'], after)])
                    else:
                        assert path not in domain_overlays and path not in native_members
                        domain_overlays[path] = (update, [(update['before'], before), (update['after'], after)])
                        native_programs.add(path)
                    native_members[path] = (update['after'], after)
                for item in native_packet['support']:
                    support_path = item['path']
                    assert support_path not in native_programs
                    if support_path in native_members:
                        assert native_members[support_path][1] == images[parent, support_path]
                    content = images[commit, support_path]
                    _matches(content, item)
                    native_members[support_path] = (item, content)
                previous_frame = packet_ref
            for member_ref, content in native_members.values():
                assert self._member(member_ref) == content
        def current_comparison(ref):
            if self._matrix_owner and ref['path'] == inventory_prior['path']:
                assert _metadata(ref) == inventory_prior
                self._matrix_owner.assert_current()
                self._member(inventory_current)
                commit = '948e8290b74953c83d11268368f38952d0b51fd7'
                old = _git_images(self.root, [dict(commit=commit, path=inventory_prior['path'])])[(commit, inventory_prior['path'])]
                _matches(old, inventory_prior)
                return old
            if self._matrix_owner and ref['path'] == self._matrix_owner.current['path']:
                meta = _metadata(ref)
                if meta == self._matrix_owner.current: return self._member(self._matrix_owner.current)
                return self._matrix_owner.comparison_bytes(meta)
            overlay = domain_overlays.get(ref['path'])
            if overlay is None: return cold_data(ref)
            row, identities = overlay; meta = _metadata(ref)
            matches = [data for identity, data in identities if identity == meta]
            assert matches and all(data == matches[0] for data in matches), 'unknown current domain comparison'
            cold_data(row['after']); return bytes(matches[0])
        rc_successors = {}
        if self.line == 'main':
            rc_packet = dict(path='compatibility/rc/current-tool-rc-verify-source-successor-v1.json', sha256='35834cc2d98bb4a05e4bae35f3a1f51199ab81e86027858214a0144e911d2826', bytes=6911)
            data = json.loads(self._member(rc_packet))
            parent, commit, path = 'dfa4dfe18a17a117aaae3af1a8089f4615840cb0', '33d7d9e31fd96cbfa6c4e1f592c0bade985c0878', 'scripts/rc-verify.py'
            assert data['schema_version'] == 1 and data['role'] == 'current-tool-rc-verify-source-successor' and data['source_parent'] == parent and data['source_commit'] == commit and data['historical_programs_executed'] is False
            assert data['before'] == dict(path=path, sha256='3a3a68dd67abf6b0c535853beea818f003867b5a1a1734e6bea683c82b51521c', bytes=103517)
            assert data['after'] == dict(path=path, sha256='92b12b9f95207d32160a6a8df98e09a1ac9ee5264fdaf6a2f9057ff8bc3deadd', bytes=103230)
            env = dict(PATH=os.environ['PATH'], LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')
            ancestry = subprocess.check_output(['git', '--no-replace-objects', 'rev-list', '--parents', '-n', '1', commit], cwd=self.root, env=env, text=True).strip()
            assert ancestry == commit + ' ' + parent
            images = _git_images(self.root, [dict(commit=c, path=path) for c in (parent, commit)])
            before = images[(parent, path)]; _matches(before, data['before'])
            after = _edited(before, data['edits']); _matches(after, data['after'])
            assert after == images[(commit, path)] and current_comparison(data['after']) == after
            rc_successors[path] = (data, before, after)
            assert [row['path'] for row in data['authored_updates']] == ['tests/test_current_sass_tool_references.py', 'tests/current_sass_tool_reference_probe.mjs']
            v5 = json.loads(self._member(V5_INPUTS))
            for update in data['authored_updates']:
                assert update['before']['path'] == update['after']['path'] == update['path']
                v5update = next(row for row in v5['authored_updates'] if row['path'] == update['path'])
                assert v5update['after'] == update['before']
                base = _git_images(self.root, [dict(commit=V5_COMMIT, path=update['path'])])[(V5_COMMIT, update['path'])]
                _matches(base, v5update['before'])
                historical = _edited(base, v5update['edits']); _matches(historical, update['before'])
                current = _edited(historical, update['edits']); _matches(current, update['after'])
                assert current_comparison(update['after']) == current
                rc_successors[update['path']] = (update, historical, current)
        def v5_member(ref):
            if ref['path'] in rc_successors:
                data, before, after = rc_successors[ref['path']]
                assert _metadata(ref) == data['before'], 'unknown rc predecessor'
                assert current_comparison(data['after']) == after
                return before
            return current_comparison(ref)
        v5_overlays = {}
        if self.line == 'main':
            v5 = json.loads(self._member(V5_INPUTS))
            assert v5['schema_version'] == 5 and v5['role'] == successor['role'] and v5['previous_epoch'] == V4_INPUTS
            assert v5['source_parent'] == V5_PARENT and v5['source_commit'] == V5_COMMIT and v5['product_paths'] == []
            assert v5['historical_programs_executed'] is False and v5['historical_reports_rewritten'] == 0 and v5['artifact_or_audit_admission_granted'] is False
            assert [u['path'] for u in v5['updates']] == V5_PATHS
            assert len(v5['additional_inputs']) == 1 and v5['additional_inputs'][0]['path'] == 'compatibility/rc/fixed-report-catalog.json'
            env = dict(PATH=os.environ['PATH'], LANG='C', LC_ALL='C', GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null', GIT_TERMINAL_PROMPT='0', GIT_NO_REPLACE_OBJECTS='1', GIT_NO_LAZY_FETCH='1')
            ancestry = subprocess.check_output(['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0', 'rev-list', '--parents', '-n', '1', V5_COMMIT], cwd=self.root, env=env, text=True).strip()
            assert ancestry == V5_COMMIT + ' ' + V5_PARENT, 'V5 source commit has unexpected parent'
            requests = [dict(commit=commit, path=u['path']) for u in v5['updates'] for commit in (V5_PARENT, V5_COMMIT)]
            assert [u['path'] for u in v5['authored_updates']] == ['tests/test_current_sass_tool_references.py', 'tests/current_sass_tool_reference_probe.mjs', 'scripts/current-native-tab-downstream-source.mjs']
            requests.extend(dict(commit=V5_COMMIT, path=u['path']) for u in v5['authored_updates'])
            requests.append(dict(commit=V5_COMMIT, path=v5['additional_inputs'][0]['path']))
            images = _git_images(self.root, requests)
            for update in v5['updates']:
                path = update['path']
                assert set(update) == {'path', 'before', 'after', 'edits'} and update['before']['path'] == update['after']['path'] == path
                before = images[(V5_PARENT, path)]
                _matches(before, update['before'])
                after = _edited(before, update['edits'])
                _matches(after, update['after'])
                assert after == images[(V5_COMMIT, path)] and v5_member(update['after']) == after
                v5_overlays[path] = (update, before, after)
            for update in v5['authored_updates']:
                path = update['path']
                assert set(update) == {'path', 'before', 'after', 'edits'} and update['before']['path'] == update['after']['path'] == path
                before = images[(V5_COMMIT, path)]
                _matches(before, update['before'])
                after = _edited(before, update['edits'])
                _matches(after, update['after'])
                assert v5_member(update['after']) == after
                v5_overlays[path] = (update, before, after)
            assert len(v5['authored_support']) == 1 and v5['authored_support'][0]['path'] == 'compatibility/rc/current-native-tab-downstream-source-epochs-v5.json'
            self._member(v5['authored_support'][0])
            ref = v5['additional_inputs'][0]
            assert cold_data(ref) == images[(V5_COMMIT, ref['path'])]

        # Historical comparison bytes are never returned by the physical reader.
        def v4_comparison(ref):
            if self.line == 'main' and ref['path'] == planner_old['path']:
                assert _metadata(ref) == planner_old, 'unknown planner predecessor'
                self._member(planner_current)
                return planner_before
            overlay = v5_overlays.get(ref['path'])
            if overlay is None:
                return current_comparison(ref)
            update, before, after = overlay
            assert _metadata(ref) == update['before'], 'unknown V4 comparison identity'
            assert v5_member(update['after']) == after
            return before

        v4_overlays = {}
        if self.line == 'main':
            v4 = main_v4
            assert v4['schema_version'] == 4 and v4['role'] == successor['role']
            assert v4['source_parent'] == V4_PARENT
            assert v4['product_paths'] == [] and v4['historical_programs_executed'] is False
            assert v4['historical_reports_rewritten'] == 0 and v4['artifact_or_audit_admission_granted'] is False
            assert sorted(row['path'] for row in v4['updates']) == sorted(V4_COMMITS)
            requests = [dict(commit=V4_PARENT, path=row['path']) for row in v4['updates']]
            requests += [dict(commit=row['source_commit'], path=row['path']) for row in v4['updates'] if row['source_commit'] != 'authored']
            images = _git_images(self.root, requests)
            for update in v4['updates']:
                path = update['path']
                assert set(update) == {'path', 'before', 'after', 'edits', 'source_commit'}
                assert update['source_commit'] == V4_COMMITS[path]
                assert update['before']['path'] == update['after']['path'] == path
                before = images[(V4_PARENT, path)]
                _matches(before, update['before'])
                after = _edited(before, update['edits'])
                _matches(after, update['after'])
                if update['source_commit'] != 'authored':
                    assert images[(update['source_commit'], path)] == after
                if path == 'scripts/rc_acceptance.py':
                    current, current_bytes = tool_history[path]
                    assert current['base'] == update['source_commit'] and current['before'] == update['after']
                    assert path not in domain_overlays
                    domain_overlays[path] = ({**update, 'before': update['after'], 'after': current['after']},
                        [(update['after'], after), (current['after'], current_bytes)])
                assert v4_comparison(update['after']) == after
                v4_overlays[path] = (update, before, after)
            browser = json.loads(self._member(dict(path='compatibility/rc/c04-browser-owner-inputs.json', sha256='d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb', bytes=15192)))
            audit = next(row for row in v4['updates'] if row['path'] == 'scripts/check-upstream-audit-disposition.mjs')
            assert next(ref for ref in browser['source_members'] if ref['path'] == audit['path']) == audit['before']
            for receipt in v4['receipts']:
                self._member(receipt)
            native = json.loads(self._member(v4['receipts'][4]))
            assert native['role'] == 'main-native-tab-source-composition-qualification'
            assert native['source_parent'] == '70fecd1e31cb0e2a881b3b3e803fae3fcbddefde'
            assert native['sources'][0] == next(row['after'] for row in v4['updates'] if row['path'] == 'scripts/remaining-native-tab-lifecycle-review.mjs')
            assert native['archive'] == v4['receipts'][5]
            for ref in native['sources']:
                v4_comparison(ref)
            inventory = json.loads(self._member(v4['receipts'][6]))
            assert inventory['role'] == 'main-nine-spec-inventory-source-qualification'
            assert inventory['source_parent'] == '70fecd1e31cb0e2a881b3b3e803fae3fcbddefde'
            assert inventory['archive'] == v4['receipts'][7]
            for ref in inventory['sources']:
                update = next ( (row for row in v4['updates'] if row['path'] == ref['path']), None)
                if update is not None:
                    assert update['after'] == ref
                v4_comparison(ref)

        def v3_member(ref):
            overlay = v4_overlays.get(ref['path'])
            if overlay is None:
                return v4_comparison(ref)
            update, before, after = overlay
            assert _metadata(ref) == update['before'], 'unknown V3 predecessor identity'
            assert v4_comparison(update['after']) == after
            return before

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
        assert v3_member(archived) == registry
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
                    anchor_packet = json.loads(v3_member(anchor['packet']))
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
            if ref['path'] in ('tests/current_sass_guard_node_probe.mjs', 'tests/current_sass_source_probe.mjs',
                                'scripts/tabs-finite-source-successor.mjs') and ref['path'] in tool_history:
                transition, _ = tool_history[ref['path']]
                base, path = transition['base'], ref['path']
                assert ref == transition['before']
                committed = _git_images(self.root, [dict(commit=base,path=path)])
                _matches(committed[base, path], ref)
                self._member(transition['after'])
            else:
                v3_member(ref)
        for update, before, after in v4_overlays.values():
            path = update['path']
            row = self._rows.get(path)
            if row is not None:
                assert update['before'] == dict(path=path, **row['after']), 'V4 overlay does not follow exact V3 current row'
            else:
                assert update['before'] in next_branch['additional_inputs'] or path == 'scripts/check-upstream-audit-disposition.mjs', 'unknown V4 predecessor'
                row = dict(path=path, before=dict(sha256=update['before']['sha256'], bytes=update['before']['bytes']), identities={})
                self._rows[path] = row
            self._add(row, update['before'], before)
            self._add(row, update['after'], after)
            row['after'] = dict(sha256=update['after']['sha256'], bytes=update['after']['bytes'])
        for update, before, after in v5_overlays.values():
            path = update['path']
            row = self._rows.get(path)
            if row is not None:
                assert update['before'] == dict(path=path, **row['after']), 'V5 overlay does not follow exact V4 current row'
            else:
                if path == 'scripts/current-native-tab-downstream-source.mjs':
                    assert update['before'] == dict(path=path, sha256='86e46cca50f8c3658cfaf12bdd94f0475452ce8e5e1f4da35d953f81e72f21fa', bytes=12850)
                else:
                    assert path == 'scripts/packed-consumer-evidence.mjs'
                row = dict(path=path, before=dict(sha256=update['before']['sha256'], bytes=update['before']['bytes']), identities={})
                self._rows[path] = row
            self._add(row, update['before'], before)
            self._add(row, update['after'], after)
            row['after'] = dict(sha256=update['after']['sha256'], bytes=update['after']['bytes'])
        for update, before, after in rc_successors.values():
            row = self._rows[update['before']['path']]
            assert dict(path=row['path'], **row['after']) == update['before'], 'rc successor must follow V5'
            self._add(row, update['before'], before)
            self._add(row, update['after'], after)
            row['after'] = dict(sha256=update['after']['sha256'], bytes=update['after']['bytes'])
        if self._matrix_owner:
            matrix = self._matrix_owner
            current = matrix.current
            row = self._rows[current['path']]
            assert dict(path=row['path'], **row['after']) == matrix.before
            for ref in (matrix.before, matrix.intermediate, matrix.after):
                self._add(row, ref, matrix.comparison_bytes(ref))
            self._add(row, current, self._member(current))
            row['after'] = dict(sha256=current['sha256'], bytes=current['bytes'])
        for update, identities in domain_overlays.values():
            path=update['path']; row=self._rows.get(path)
            if row is not None: assert dict(path=path,**row['after']) == update['before'], 'domain successor must follow previous frame'
            else:
                if path in retained_test_before: assert update['before'] == retained_test_before[path]
                if path in retained_stage_before: assert update['before'] == retained_stage_before[path]
                if path in checker_owner_before: assert update['before'] == checker_owner_before[path]
                if path in checker_context_before: assert update['before'] == checker_context_before[path]
                assert (self.line=='main' and (path==retained_rules_js_path or path in retained_landscape_paths)) or path in retained_test_before or path in retained_stage_before or path in checker_owner_before or path in checker_context_before or path in retained_reader_paths or path in routing_images or update['before'] in next_branch['additional_inputs'] or (path=='scripts/authored-current-use-inventory.mjs' and checker_source_anchor is not None and update['before'] in checker_source_anchor['source_members']) or (self.line=='main' and ((path==bidi_helper['path'] and update['before']==bidi_helper['before']) or (path==bidi_owner['before']['path'] and update['before']==bidi_owner['before']))), 'domain predecessor is not an existing input: ' + path
                row=dict(path=path,before=dict(sha256=update['before']['sha256'],bytes=update['before']['bytes']),identities={}); self._rows[path]=row
            for ref, raw in identities: self._add(row,ref,raw)
            row['after']=dict(sha256=update['after']['sha256'],bytes=update['after']['bytes'])
        for update, old, after in c02_images.values():
            path = update['path']
            row = self._rows.get(path)
            assert row is not None and dict(path=path, **row['after']) == update['before']
            self._add(row, update['before'], old)
            self._add(row, update['after'], after)
            continuation = tool_history.get(path)
            live = update['after']
            if continuation:
                transition, latest = continuation
                live = transition['after']
                self._add(row, live, latest)
            row['after'] = dict(sha256=live['sha256'], bytes=live['bytes'])
        for update,old,after in hint_images.values():
            row=self._rows.get(update['path'])
            if row is None:continue
            assert dict(path=row['path'], **row['after']) == update['before']
            self._add(row, update['before'], old)
            self._add(row, update['after'], after)
            continuation = tool_history.get(update['path'])
            live = update['after']
            if continuation:
                transition, latest = continuation
                live = transition['after']
                self._add(row, live, latest)
            row['after'] = dict(sha256=live['sha256'], bytes=live['bytes'])
        if self.line == 'main':
            path = 'scripts/dialog-title-source-context.mjs'
            continuation = json.loads(self._member(dict(
                path='compatibility/rc/main-sass-notice-title-reader-source-v1.json',
                sha256='728065a96b317dbda89a30ae08f023c87929bb1fc6e72a07b6bc39c9624a3954', bytes=2372)))
            assert continuation['schema_version'] == 1
            assert continuation['role'] == 'retained-sass-notice-title-reader-source-continuation'
            assert continuation['source_only'] is True
            assert continuation['historical_programs_executed'] is False
            assert continuation['artifact_or_audit_admission_granted'] is False
            before, after = continuation['before'], continuation['after']
            parent, commit = continuation['source_parent'], continuation['source_commit']
            assert before['path'] == after['path'] == path
            row = self._rows[path]
            assert before == dict(path=path, **row['after'])
            env = dict(PATH=os.environ['PATH'], GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                       GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')

            def git(*args):
                return subprocess.check_output(
                    ['git', '--no-replace-objects', '-c', 'gc.auto=0', '-c', 'maintenance.auto=0', *args],
                    cwd=self.root, env=env, text=True).strip()

            assert git('rev-list', '--parents', '-n', '1', commit) == commit + ' ' + parent
            assert git('log', '--format=%H', parent + '..' + self._tool_history_end(path), '--', path) == commit
            history = _git_images(self.root, [dict(commit=revision, path=path) for revision in (parent, commit)])
            old, current = history[(parent, path)], history[(commit, path)]
            assert len(continuation['edits']) == 1 and _edited(old, continuation['edits']) == current
            self._add(row, before, old)
            self._add(row, after, current)
            row['after'] = dict(sha256=after['sha256'], bytes=after['bytes'])
        for path in ('scripts/upstream-chip-lifecycle-admission.mjs', 'scripts/rc-verify.py'):
            if path not in tool_history:
                continue
            transition, _ = tool_history[path]
            row = self._rows[path]
            before, after = transition['before'], transition['after']
            assert before == dict(path=path, **row['after'])
            self._add(row, before, cold_data(before))
            if path in form_field_admission:
                old, _, raw, _ = self._form_field_readers[path]
                self._add(row, old, raw)
            self._add(row, after, self._member(after))
            row['after'] = dict(sha256=after['sha256'], bytes=after['bytes'])
        for path, (before, after, old, current) in self._browser_readers.items():
            row = self._rows.get(path)
            if row is None:
                continue
            assert before == dict(path=path, **row['after'])
            self._add(row, before, old)
            self._add(row, after, current)
            row['after'] = dict(sha256=after['sha256'], bytes=after['bytes'])
        for path, (before, after, old, current, _) in {**self._node_api_readers, **self._node_sass_readers}.items():
            row = self._rows.get(path)
            if row is None:
                continue
            later = self._terminal_sass_readers.get(path)
            if later:
                assert later[0] == after, 'terminal source must continue the Node runtime input ' + path
            verifier = self._verifier_sass_readers.get(path)
            assert dict(path=path, **row['after']) in (before, after, later[1] if later else None,
                verifier[1] if verifier else None), 'Node runtime input continuity ' + path
            self._add(row, before, old)
            self._add(row, after, current)
            row['after'] = dict(sha256=after['sha256'], bytes=after['bytes'])
        for path, (before, after, old, current, _) in self._terminal_sass_readers.items():
            row = self._rows.get(path)
            if row is None:
                continue
            verifier = self._verifier_sass_readers.get(path)
            assert dict(path=path, **row['after']) in (before, after, verifier[1] if verifier else None), 'Sass terminal input continuity ' + path
            self._add(row, before, old)
            self._add(row, after, current)
            row['after'] = dict(sha256=after['sha256'], bytes=after['bytes'])
        # The retained browser owner compares these programs at its capture
        # point and reads their current code through the verified reader frame.
        browser_owner_test_paths = {
            'tests/browser_reference_owner_probe.mjs',
            'tests/checker_reference_owner_probe.mjs',
            'tests/test_browser_reference_owner.py',
        } if self.line == 'main' else set()
        for path, (before,after,_,current,_,_,comparisons) in self._verifier_sass_readers.items():
            row = self._rows.get(path)
            if row is None and path in browser_owner_test_paths:
                initial = dict(sha256=before['sha256'], bytes=before['bytes'])
                row = dict(path=path, before=initial, after=initial, identities={})
                self._rows[path] = row
            if row is None:
                continue
            assert dict(path=path, **row['after']) in (before,after), 'Sass verifier program continuity ' + path
            for ref,raw,_ in comparisons.values():
                self._add(row,ref,raw)
            self._add(row,after,current)
            row['after'] = dict(sha256=after['sha256'],bytes=after['bytes'])
        for path in build_input_paths:
            assert path not in self._rows
            before, after, old, current, _ = self._terminal_sass_readers[path]
            row = dict(path=path, before={k: before[k] for k in ('sha256', 'bytes')},
                       after={k: after[k] for k in ('sha256', 'bytes')}, identities={})
            self._add(row, before, old)
            intermediate = self._bootstrap_comparisons.get(path)
            if intermediate:
                self._add(row, *intermediate)
            self._add(row, after, current)
            self._rows[path] = row
        for row in self._rows.values():
            self._member(dict(path=row['path'], **row['after']))
        self.epoch = 7 if self.line == 'main' else 3
        self._assert_current_core()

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
            assert not self._prebound, 'unbound current tool input ' + path
            self._bound[path] = ref
        self._bind_image(path, raw)
        if self._provided is not None:
            if self._strict_callbacks or not self._consuming: self._assert_physical()
            provided = self._provided(path)
            _check_tool_transaction(self.root)
            assert type(provided) is bytes and provided == raw
            if self._strict_callbacks or not self._consuming: self._assert_physical()
        assert _physical(self.root, path) == raw
        return raw

    def _tool_history_end(self, path):
        successor = self._terminal_sass_readers.get(path) or self._verifier_sass_readers.get(path)
        return successor[4] if successor else 'HEAD'

    def _member(self, ref):
        raw = self._read(ref['path'])
        verifier = self._verifier_sass_readers.get(ref['path'])
        if verifier:
            _,after,old,_,_,_,comparisons = verifier
            _matches(raw,after)
            if ref['sha256'] == after['sha256']:
                _matches(raw,ref)
                return raw
            if ref['sha256'] in comparisons:
                comparison = comparisons[ref['sha256']][1]
                _matches(comparison,ref)
                return comparison
            raw = old
        terminal = self._terminal_sass_readers.get(ref['path'])
        before_runtime = raw
        if terminal:
            before, after, old, _, _ = terminal
            _matches(raw, after)
            if ref['sha256'] == after['sha256']:
                _matches(raw, ref)
                return raw
            if ref['sha256'] == before['sha256']:
                _matches(old, ref)
                return old
            intermediate = self._bootstrap_comparisons.get(ref['path'])
            if intermediate and ref['sha256'] == intermediate[0]['sha256']:
                _matches(intermediate[1], ref)
                return intermediate[1]
            before_runtime = old
        reader = self._browser_readers.get(ref['path']) or self._form_field_readers.get(ref['path'])
        node_api = self._node_api_readers.get(ref['path']) or self._node_sass_readers.get(ref['path'])
        if node_api:
            before, after, old, _, _ = node_api
            _matches(before_runtime, after)
            if ref['sha256'] == before['sha256']:
                _matches(old, ref)
                return old
        # An archived comparison still binds the actual current file in _read.
        if reader is not None and ref['sha256'] == reader[0]['sha256']:
            _, after, old, _ = reader
            _matches(old, ref)
            _matches(node_api[2] if node_api else before_runtime, after)
            return old
        _matches(raw, ref)
        return raw

    def _assert_physical(self):
        self._sweep_physical()

    @property
    @_public_tool_method
    def bound(self):
        return copy.deepcopy(list(self._bound.values()))

    @property
    @_public_tool_method
    def transitions(self):
        return [dict(path=row['path'], before=dict(row['before']), after=dict(row['after'])) for row in self._rows.values()]

    @_public_tool_method
    def assert_current(self):
        return self._assert_current_core()

    def _assert_current_core(self):
        assert not self._consuming, 'reentrant current tool guard consumption'
        self._assert_physical()
        self._consuming = True
        try:
            if self._matrix_owner: self._matrix_owner.assert_current()
            for ref in list(self._bound.values()):
                self._member(ref)
            self._assert_physical()
            if self._matrix_owner: self._matrix_owner.assert_current()
            self._assert_physical()
        finally:
            self._consuming = False

    @_public_tool_method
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

    @_public_tool_method
    def qualify(self, ref):
        return self._side(ref, 'after')

    @_public_tool_method
    def predecessor_reference(self, ref):
        return self._side(ref, 'before')

    @_public_tool_method
    def comparison_bytes(self, incoming):
        snapshot = _metadata(incoming)
        row = self._rows[snapshot['path']]
        raw = row['identities'][snapshot['sha256']]
        _matches(raw, snapshot)
        self._member(dict(path=row['path'], **row['after']))
        assert _metadata(incoming) == snapshot
        self._assert_physical()
        return raw
