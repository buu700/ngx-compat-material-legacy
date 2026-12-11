# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Authenticate Main's native and private npm checker pin changes."""

from hashlib import sha256
import json
import re


CHECKER = 'scripts/check-dependency-eligibility.py'
ROUTE_FRAME = 'compatibility/rc/main-current-maintained-evidence-source-v25.json'
PROFILE = 'compatibility/rc/parent-private-npm-current-profile-inputs-v3.json'
PROFILES = (PROFILE, 'compatibility/rc/parent-private-npm-current-profile-review-v3.json',
            'compatibility/rc/parent-main-private-npm-current-source-semantic-review-v3.json',
            'compatibility/rc/parent-main-private-npm-current-support-retirements-v3.json')
REPLAY = 'compatibility/rc/historical-source-replay.md'
REGISTRY = 'compatibility/rc/historical-source-replay-inputs.json'
UNSEALED = 'f528c30e6ac85b5e0284b4386ea752fcf1ca67ef27c09f3dd918a42b4328be0b'
NATIVE = (
    ('MAIN_NATIVE_PNPM_12_21_PROOF', 'compatibility/rc/tool-advisory-triage/main-pnpm-12.21.0-release-graph-v3.json'),
    ('MAIN_NATIVE_PNPM_CURVE25519_PROOF', 'compatibility/rc/tool-advisory-triage/main-pnpm-12.21.0-curve25519-dalek-v3.json'),
)
CALLER_REVIEW_COMMIT = '15f50ff1dbf85a2facb64c1357c177adf0ba532e'
CALLER_REVIEW_PATH = 'compatibility/rc/tool-advisory-triage/main-npm-11.21.2-private-glob-review-v7.json'
KARMA_PATCH_COMMIT = '4aa39f760b8cc704c2e2a71752bbf1c24a6cb6ba'
KARMA_BINDING_COMMIT = 'a11316aea9918f7d343299a13147f6d3327b013a'
KARMA_SOURCE_PARENT = '7e9bd2dfcfcd5ede566826e2f30058bf15470a70'
KARMA_PATCH = 'patches/karma@6.4.4.patch'
CHAINMAN = 'chainman.toml'
KARMA_DEPENDENCY_DIGESTS = {
    'pnpm-lock.yaml': '6053cee23c7d294c6790e03635c9b7551471aa107f416f99d244986058906b51',
    'pnpm-workspace.yaml': 'f76f3a7ccc1d4b5a0b78e63171cb87980f15c77bf8c9bacc71aeefd695523e5e',
}


def digest(raw):
    return sha256(raw).hexdigest()


def reference(path, raw):
    return dict(path=path, sha256=digest(raw), bytes=len(raw))


def replace(source, pattern, canonical):
    matches = list(re.finditer(pattern,source,re.M))
    assert len(matches) == 1, 'dependency checker pin is missing or ambiguous'
    match, = matches
    return source[:match.start()] + canonical(match) + source[match.end():]


def profile_pin(source, before, after):
    def canonical(match):
        assert match[1] == before, 'unexpected private npm profile pin predecessor'
        return 'NPM_CURRENT_PRIVATE_PROFILE_SHA256 = "' + after + '"'

    return replace(source,r'^NPM_CURRENT_PRIVATE_PROFILE_SHA256 = "([a-f0-9]{64})"$',canonical)


def native_pins(source, commit, blob):
    for name,path in NATIVE:
        proof = reference(path,blob(commit,path))
        pattern = (rf'^{name} = \{{\n    "path": "([^"\n]+)",\n    "sha256": "[a-f0-9]{{64}}",'
                   r'\n    "bytes": [1-9][0-9]*,\n\}$')

        def canonical(match):
            assert match[1] == path.removesuffix('-v3.json')+'-v2.json', 'unexpected native proof predecessor'
            return (name+' = {\n    "path": "'+path+'",\n    "sha256": "'+proof['sha256']+'",\n'
                    f'    "bytes": {proof["bytes"]},\n'+'}')

        source = replace(source,pattern,canonical)
    return source


def check_profile_selection(blob, freeze, select, select_parent, frozen, selected):
    selected_profile = blob(select_parent, PROFILE)
    assert profile_pin(frozen.decode(), UNSEALED, digest(selected_profile)).encode() == selected
    marker = '<!-- npm-current-profile-checker-self-pin-v2 -->\n```json\n'
    _, section = blob(select, REPLAY).decode().split(marker)
    declaration = json.loads(section.split('\n```\n<!-- /npm-current-profile-checker-self-pin-v2 -->', 1)[0])
    assert declaration['schema_version'] == 2 and declaration['line'] == 'main' and declaration['brace_manifest'] is None
    assert declaration['profile'] == dict(**reference(PROFILE, selected_profile), commit=select_parent)
    assert declaration['checker_body'] == dict(commit=freeze, sha256=digest(frozen), bytes=len(frozen))
    frame = json.loads(blob(select_parent, REGISTRY))['current_frame']
    assert frame['commit'] == freeze, 'current replay names a different checker source'


def karma_patch_reference(blob, commit):
    patch = reference(KARMA_PATCH, blob(commit, KARMA_PATCH))
    assert patch['sha256'] == 'bfa5bcc80aa2826581b36527f492e897bf7cf635719024df75e861d6e57fd35b'
    return patch


def karma_dependency_source(git, blob, path, previous, commit):
    assert commit == KARMA_PATCH_COMMIT
    assert git('rev-list', '--parents', '-n', '1', commit).split() == [commit, KARMA_SOURCE_PARENT]
    assert git('diff', '--name-only', '--no-renames', KARMA_SOURCE_PARENT, commit).splitlines() == [
        KARMA_PATCH, *KARMA_DEPENDENCY_DIGESTS]
    assert blob(KARMA_SOURCE_PARENT, path) == previous
    current = blob(commit, path)
    assert digest(current) == KARMA_DEPENDENCY_DIGESTS[path]
    return current, karma_patch_reference(blob, commit)


def karma_patch_binding_source(git, blob, previous, commit):
    assert commit == KARMA_BINDING_COMMIT
    assert git('rev-list', '--parents', '-n', '1', commit).split() == [commit, KARMA_PATCH_COMMIT]
    assert git('diff', '--name-only', '--no-renames', KARMA_PATCH_COMMIT, commit).splitlines() == [CHAINMAN, CHECKER]
    assert blob(KARMA_PATCH_COMMIT, CHAINMAN) == previous
    setup = replace(previous.decode(), r'^  "pnpm-workspace\.yaml",$',
                    lambda match: match[0] + f'\n  "{KARMA_PATCH}",').encode()
    assert blob(commit, CHAINMAN) == setup
    return setup, karma_patch_reference(blob, commit)


def eligible_dependency_checker_source(git, blob, previous, commits):
    assert len(commits) in (3, 4, 6, 7), 'unexpected eligible dependency checker history'
    prove, freeze, select = commits[:3]
    parents = []
    for commit in commits:
        name,parent = git('rev-list','--parents','-n','1',commit).split()
        assert name == commit
        parents.append(parent)
    proof_parent, freeze_parent, select_parent = parents[:3]
    shapes = [[f'M\t{CHECKER}', *(f'A\t{path}' for _,path in NATIVE)],
              [f'M\t{CHECKER}', *(f'D\t{path}' for path in PROFILES)], [f'M\t{CHECKER}',f'M\t{REPLAY}']]
    if len(commits) >= 4:
        assert commits[3] == CALLER_REVIEW_COMMIT
        shapes.append([f'M\t{CHECKER}', f'A\t{CALLER_REVIEW_PATH}'])
    if len(commits) >= 6:
        shapes.extend(shapes[1:3])
    if len(commits) == 7:
        assert commits[6] == KARMA_BINDING_COMMIT
        shapes.append([f'M\t{CHAINMAN}', f'M\t{CHECKER}'])
    for parent,commit,shape in zip(parents,commits,shapes,strict=True):
        assert sorted(git('diff','--name-status','--no-renames',parent,commit).splitlines()) == sorted(shape)
    assert git('ls-tree',proof_parent,'--',ROUTE_FRAME), 'eligible dependency context must precede the native proof'
    images = [blob(commit,CHECKER) for commit in commits]
    for parent,body in zip(parents,[previous,*images[:-1]],strict=True):
        assert blob(parent,CHECKER) == body, 'discontinuous dependency checker source'
    assert native_pins(previous.decode(),prove,blob).encode() == images[0]
    assert profile_pin(images[0].decode(),digest(blob(freeze_parent,PROFILE)),UNSEALED).encode() == images[1]
    check_profile_selection(blob, freeze, select, select_parent, images[1], images[2])
    caller_proof = None
    if len(commits) >= 4:
        assert parents[3] == select
        caller_proof = reference(CALLER_REVIEW_PATH, blob(commits[3], CALLER_REVIEW_PATH))
        old_path = CALLER_REVIEW_PATH.removesuffix('-v7.json') + '-v6.json'
        old_proof = reference(old_path, blob(parents[3], old_path))

        def pin(ref):
            return ('MAIN_PRIVATE_NPM_GLOB_PROOF = {\n    "path": "' + ref['path'] + '\",\n'
                    '    "sha256": "' + ref['sha256'] + '\",\n' + f'    "bytes": {ref["bytes"]},\n' + '}')

        def canonical(match):
            assert match[0] == pin(old_proof)
            return pin(caller_proof)

        pattern = (r'^MAIN_PRIVATE_NPM_GLOB_PROOF = \{\n    "path": "[^"\n]+",\n'
                   r'    "sha256": "[a-f0-9]{64}",\n    "bytes": [1-9][0-9]*,\n\}$')
        assert replace(images[2].decode(), pattern, canonical).encode() == images[3]
    if len(commits) >= 6:
        assert profile_pin(images[3].decode(), digest(blob(parents[4],PROFILE)), UNSEALED).encode() == images[4]
        check_profile_selection(blob, commits[4], commits[5], parents[5], images[4], images[5])
    if len(commits) == 7:
        karma_patch_binding_source(git, blob, blob(KARMA_PATCH_COMMIT, CHAINMAN), commits[6])
        checker = replace(images[5].decode(), r'^        paths\.add\("testing/legacy-runner/karma\.conf\.cjs"\)$',
                          lambda _: f'        paths.update({{"testing/legacy-runner/karma.conf.cjs", "{KARMA_PATCH}"}})')
        assert checker.encode() == images[6]
    return images, parents, caller_proof
