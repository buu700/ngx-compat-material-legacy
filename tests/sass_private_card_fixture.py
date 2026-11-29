"""Model a private-card receipt from retained Material 16 CSS and the public peer."""

import hashlib
import json
from pathlib import Path

from sass_private_card_gate import (
    PrivateCardGateContext, _CASE, _CONTEXTS, _ORIGINAL, _PINS, _PROGRAM,
    _isolated_expected_computation,
)

ROOT = Path(__file__).resolve().parents[1]


def private_card_receipt(active, invocation, destination):
    context = PrivateCardGateContext(ROOT)
    state = _CONTEXTS[context]
    line = state['line']
    historical = json.loads((ROOT / 'tests/sass_private_card_original.json').read_bytes())
    if hashlib.sha256(historical.encode()).hexdigest() != _ORIGINAL:
        raise ValueError('Historical private-card fixture differs from the Material 16 oracle')

    isolation_manifest = 'fixtures/sass/private-card-expected-isolation-inputs.json'
    isolation = json.loads((ROOT / isolation_manifest).read_bytes())
    required = {*_PINS, isolation_manifest, 'scripts/sass_private_card_gate.py',
                'scripts/sass-expected-snapshot-engine.mjs'}
    required.update(row['path'] for row in isolation['files']
                    if not row['path'].startswith('node_modules/'))
    for path in sorted(required):
        target = destination / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes((ROOT / path).read_bytes())

    def css_fields(css):
        raw = css.encode()
        return dict(css=css, css_bytes=len(raw), css_sha256=hashlib.sha256(raw).hexdigest())

    modeled = _isolated_expected_computation(ROOT, line, 'private-card', {'originalCss': historical})['css']
    original = dict(css_fields(historical), program_sha256=_PROGRAM, sources=state['original_sources'])
    actual = dict(css_fields(modeled), line=line, program_sha256=_PROGRAM,
                  sass_version=state['info'], sources=state['sources'])
    library = next(row for row in active.manifest['artifacts'] if row['id'] == 'library')
    oracle = state['identity']['catalog']
    return dict(
        case_id=_CASE, kind='assertion', check_id='sass-seal', group='sass-api-and-values',
        result='pass', exit_code=0, line=line, run_id=active.manifest['run_id'],
        invocation_id=invocation, binding=active.binding, tarball_sha256=library['sha256'],
        mixin='private-check-duplicate-theme-styles', variant='historical-duplicate-theme',
        call=state['call'], oracle=oracle, oracle_sha256=_PINS[oracle], error=None,
        expected=original, expected_sha256=original['css_sha256'], expected_bytes=original['css_bytes'],
        actual=actual, actual_measurement=actual, actual_sha256=actual['css_sha256'],
        actual_bytes=actual['css_bytes'], identity=state['identity'],
        comparison=state['descriptor']['contract'], current_private_card=state['descriptor'],
        mutation=css_fields(modeled + '\n.wrong-nonempty-mixin { color: red; }\n'),
        mutation_rejected=True,
    )
