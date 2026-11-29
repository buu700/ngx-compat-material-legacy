"""Synthetic validator receipts around retained default source CSS;never qualification."""
import copy
import hashlib
import json
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]

def default_aggregate_receipt(active,case,invocation):
    c=json.loads((ROOT/'fixtures/sass/default-aggregate-contracts.json').read_bytes());f=json.loads((ROOT/'tests/sass_default_aggregate_fixture.json').read_bytes());source=json.loads((ROOT/'tests'/f['source_fixture']).read_bytes())
    line=active.binding['source_line'];e=c['cases'][case];m=copy.deepcopy(f['measurements'][case+'-'+line])
    if 'source_fixture' in m:source=json.loads((ROOT/'tests'/m.pop('source_fixture')).read_bytes())
    m['sources']=copy.deepcopy(source['source_sets'][m.pop('source_set')])
    peer=copy.deepcopy(f['peers'][e['profile']+'-'+line]);peer['sources']=copy.deepcopy(c['peer_inputs'][peer.pop('source_set')]['sources'])
    return dict(case_id=case,result='pass',kind='assertion',check_id='sass-seal',group='sass-api-and-values',exit_code=0,line=line,run_id=active.manifest['run_id'],invocation_id=invocation,binding=active.binding,
        tarball_sha256=next(a['sha256'] for a in active.manifest['artifacts'] if a['id']=='library'),oracle='compatibility/rc/oracles/material-16.2.14-sass-api.json',oracle_sha256=c['oracle_sha256'],
        expected_sha256=e['original_sha256'],expected_bytes=e['original_bytes'],actual_sha256=m['css_sha256'],actual_bytes=m['css_bytes'],comparison='historical-default-aggregate-with-qualified-public-members',actual_measurement=m,
        current_companion=dict(classification='conforming-current-companion',contract='historical-default-aggregate-with-qualified-public-members',peer=peer))


def ordinary_density_receipts(active, invocation, destination):
    """Model candidate CSS with the historical inputs and a compiled public peer."""
    from sass_aggregate_density_admission import aggregate_density_expected_css
    from sass_default_aggregate_admission import default_aggregate_expected_css
    from sass_mixin_fixture import mixin_receipt
    from sass_ordinary_aggregate_composition import compose_ordinary_aggregate_density
    from sass_ordinary_density_gate import OrdinaryDensityGateContext, _CONTEXTS

    context = OrdinaryDensityGateContext(ROOT)
    state = _CONTEXTS[context]
    proof = 'fixtures/sass/ordinary-density-proof-inputs.json'
    paths = {proof, 'compatibility/rc/original16-sass-source-diagnostic-identity.json',
             'compatibility/rc/current-main-density-input-successor-v1.json'}
    paths.update(row['path'] for row in json.loads((ROOT / proof).read_bytes())['files'])
    for path in sorted(paths):
        target = destination / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes((ROOT / path).read_bytes())

    program = """
import {createRequire} from 'node:module';
import {realpathSync} from 'node:fs';
import {resolve} from 'node:path';
import {measureOrdinaryDensityPeer, ORDINARY_DENSITY_CASES} from './scripts/sass-ordinary-density-peer.mjs';
const sass = createRequire(resolve('package.json'))('sass');
const materialRoot = realpathSync('node_modules/@angular/material');
const cdkRoot = realpathSync('node_modules/@angular/cdk');
const rows = ORDINARY_DENSITY_CASES.map(caseId => [
  caseId, measureOrdinaryDensityPeer({sass, materialRoot, cdkRoot, caseId, line: process.argv[1]}),
]);
console.log(JSON.stringify(rows));
"""
    result = subprocess.run(['node', '--input-type=module', '-e', program, state['line']],
                            cwd=ROOT, capture_output=True, text=True, timeout=120, check=True)

    def css_fields(css):
        raw = css.encode()
        return dict(css=css, css_bytes=len(raw), css_sha256=hashlib.sha256(raw).hexdigest())

    rows = []
    for case, peer in json.loads(result.stdout):
        default = case.startswith('mixin-css/')
        if default:
            body = default_aggregate_receipt(active, case, invocation)
            base = default_aggregate_expected_css(case, body['current_companion']['peer'], state['line'])
            measurement = body['actual_measurement']
        else:
            body = mixin_receipt(ROOT, active, case, invocation)
            body['expected']['sources'] = copy.deepcopy(state['original_sources'])
            base = aggregate_density_expected_css(body)
            measurement = body['actual']
        css = compose_ordinary_aggregate_density(dict(caseId=case, css=base))
        if css is None:
            raise ValueError(f'Cannot compose modeled density CSS for {case}')
        measurement.update(css_fields(css), line=state['line'], program_sha256=state['plans'][case],
                           sass_version=peer['sass_version'], sources=copy.deepcopy(state['sources']))
        body['current_ordinary_density'] = {
            'contract': 'historical-aggregate-with-ordinary-density-peer',
            'source': copy.deepcopy(state['descriptor']), 'peer': peer,
        }
        if default:
            body.update(actual_bytes=measurement['css_bytes'], actual_sha256=measurement['css_sha256'])
        else:
            body['mutation'] = css_fields(css + '\n.wrong-nonempty-mixin { color: red; }\n')
        rows.append(body)
    return rows
