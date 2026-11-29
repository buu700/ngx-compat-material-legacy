"""Synthetic admission receipts from retained whole source outputs,not qualification."""
import copy
import json
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]

def ordered_aggregate_receipt(active,case,invocation):
    c=json.loads((ROOT/'fixtures/sass/ordered-aggregate-contracts.json').read_bytes());f=json.loads((ROOT/'tests/sass_ordered_aggregate_fixture.json').read_bytes());source=json.loads((ROOT/'tests'/f['source_fixture']).read_bytes())
    line=active.binding['source_line'];e=c['cases'][case];m=copy.deepcopy(f['measurements'][line]);m['sources']=copy.deepcopy(source['source_sets'][m.pop('source_set')]);peers={}
    for group in ['core','light','dark','panel']:
        p=copy.deepcopy(f['peers'][group+'-'+line])
        if group!='core':p['sources']=copy.deepcopy(c['peer_inputs'][p.pop('source_set')]['sources'])
        peers[group]=p
    return dict(case_id=case,result='pass',kind='assertion',check_id='sass-seal',group='ordered-css-dom',exit_code=0,line=line,run_id=active.manifest['run_id'],invocation_id=invocation,binding=active.binding,
        tarball_sha256=next(a['sha256'] for a in active.manifest['artifacts'] if a['id']=='library'),status='conforming-current-companion',raw_status='blocked',baseline_sha256=e['reference_sha256'],candidate_sha256=m['css_sha256'],
        fixture=e['fixture'],fixture_sha256=e['fixture_sha256'],reference=e['reference'],reference_sha256=e['reference_sha256'],comparison='historical-ordered-aggregate-with-qualified-public-members',actual_measurement=m,
        current_companion=dict(classification='conforming-current-companion',contract='historical-ordered-aggregate-with-qualified-public-members',peers=peers))


def current_main_ordered_aggregate_receipt(active, case, invocation):
    body = ordered_aggregate_receipt(active, case, invocation)
    program = """
import {readFileSync} from 'node:fs';
import {aggregateExpectedSuccessor, aggregateProjectedSources} from './scripts/sass-aggregate-source-successor-v2.mjs';
const root = process.cwd();
const peers = JSON.parse(readFileSync(0, 'utf8'));
const output = aggregateExpectedSuccessor(root, 'main', peers);
const sources = aggregateProjectedSources(root);
process.stdout.write(JSON.stringify({output, sources}));
"""
    call = subprocess.run(['node', '--input-type=module', '-e', program], cwd=ROOT,
                          input=json.dumps(body['current_companion']['peers']), text=True,
                          capture_output=True, check=True, timeout=120)
    computed = json.loads(call.stdout)
    modeled = computed['output']
    body['actual_measurement'].update(css=modeled['css'], css_sha256=modeled['css_sha256'],
                                      css_bytes=modeled['css_bytes'], sources=computed['sources'])
    body['candidate_sha256'] = modeled['css_sha256']
    return body
