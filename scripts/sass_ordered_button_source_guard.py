# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Bound full source closure and immutable finite 06 inputs."""
import hashlib,json,subprocess,shutil,os
_TOOL_PATH=os.environ.get("PATH","")
_NODE=shutil.which("node",path=_TOOL_PATH)
from pathlib import Path
from sass_ordinary_density_gate import OrdinaryDensityGateContext
from current_sass_spinner_snack_admission import CurrentSpinnerSnackContract
_ROOT=Path(__file__).resolve().parents[1]
_SELF=Path(__file__).read_bytes()
_HASHES={'21.x':'2a95566f4495533efe5150bcfb2a371b54e6c9f1b9c95be32e5e63e3eaea0544','main':'f8c847d9b1feb3c01e6cd7e849890cc0828fee606fe979370182594ba32b1f9a'}
def _check(line):
    if Path(__file__).read_bytes()!=_SELF: raise ValueError('guard changed')
    raw=(_ROOT/'fixtures/sass/ordered-button-proof-inputs.json').read_bytes()
    if hashlib.sha256(raw).hexdigest()!=_HASHES[line]:raise ValueError('manifest changed')
    m=json.loads(raw);rows=m['files']
    if m['schema_version']!=1 or type(rows) is not list or len({e['path'] for e in rows})!=len(rows):raise ValueError('invalid manifest')
    updates={}

    # Keep the exact original inputs and validate each successor independently.
    for before, after in [
  [
    {
      "path": "scripts/sass-ordered-aggregate-contract.mjs",
      "sha256": "a6dc605d3be4b13afaf9bfc9fb44161d78c8bea220cd13f7b69fdbfa73852f77",
      "bytes": 4810
    },
    {
      "path": "scripts/sass-ordered-aggregate-contract.mjs",
      "sha256": "d9435c0c023c0f80c8723f2ba7fd9f6d242474302fdc980f412f58ce40751fe2",
      "bytes": 5987
    }
  ],
  [
    {
      "path": "scripts/sass_ordered_aggregate_admission.py",
      "sha256": "0654a2fbb7215ef9e5a395b19e463f027d2ec8e73a472868a145041c49c56b77",
      "bytes": 17562
    },
    {
      "path": "scripts/sass_ordered_aggregate_admission.py",
      "sha256": "8571d64c50b7cfcb8ef1f161aefbb5e5e5c87911a3b12559be7662ad4155f7bd",
      "bytes": 18695
    }
  ],
  [
    {
      "path": "scripts/sass-ordinary-density-gate.mjs",
      "sha256": "316b6e5b7d5aede8ed5642c68b0006b099867371b679a93cfa081250eefe47d8",
      "bytes": 7637
    },
    {
      "path": "scripts/sass-ordinary-density-gate.mjs",
      "sha256": "df39aace16f1f9d48d5f433afc8e0ab1c7c1d166b0af17b1958acf2944c66fab",
      "bytes": 8529
    }
  ],
  [
    {
      "path": "scripts/sass_ordinary_density_gate.py",
      "sha256": "b245d4f549ba653f699a50569a1a6303fb4abe512938c811f25ec596ff8a871b",
      "bytes": 6632
    },
    {
      "path": "scripts/sass_ordinary_density_gate.py",
      "sha256": "5e3a2ea6d7fb1fa4cb3d76d5e4fcf164df076d0587f24f4d023fa701c53e2103",
      "bytes": 7618
    }
  ]
]:
        prior=updates.get(before['path']) or next(entry for entry in rows if entry['path']==before['path'])
        if prior!=before or before['path']!=after['path']:raise ValueError('aggregate predecessor')
        updates[after['path']]=after
    for original in rows:
        e=updates.get(original['path'],original)
        p=_ROOT
        for part in e['path'].split('/'):
            if part in ('','.','..'):raise ValueError('invalid path')
            p=p/part
            if p.is_symlink():raise ValueError('linked input')
        b=p.read_bytes()
        if len(b)!=e['bytes'] or hashlib.sha256(b).hexdigest()!=e['sha256']:raise ValueError('changed input')
_EXPECTED_ENGINE='356337aa30fed58fcc25afeaabca5ebb3695623c0f17a0aff497a3bd92b4a383'
def _expected_plain(value):
    if value is None or type(value) in (str,bool):return value
    if type(value) is int and abs(value)<=9007199254740991:return value
    if type(value) is list:return [_expected_plain(v) for v in value]
    if type(value) is dict and all(type(k) is str for k in value):return {k:_expected_plain(v) for k,v in value.items()}
    raise ValueError('plain expected input required')
def _isolated_expected_computation(root,line,operation,value):
    if not __debug__:raise ValueError('assertions required')
    payload=_expected_plain(value)
    if line=='21.x' and operation=='ordered-aggregate-06':
        path=Path(root)/'scripts/sass-aggregate-source-successor-v2.mjs';raw=path.read_bytes();digest='7a5322ddeff8cd619bdf57f9f076325e639c90bdc085135cde650de72a15cec7'
        if hashlib.sha256(raw).hexdigest()!=digest:raise ValueError('successor helper changed')
        node=_NODE
        if not node:raise ValueError('pinned Node unavailable')
        suffix="\nconst __root=process.argv[1],__input=JSON.parse(readFileSync(0,'utf8'));process.stdout.write(JSON.stringify(aggregateExpectedSuccessor(__root,'21.x',__input.peers)));"
        result=subprocess.run([node,'--input-type=module','--eval',raw.decode()+suffix,str(root)],input=json.dumps(payload,separators=(',',':'),ensure_ascii=False),text=True,capture_output=True,cwd=root,env={'PATH':_TOOL_PATH,'LANG':'C.UTF-8','LC_ALL':'C.UTF-8','TZ':'UTC'},timeout=150)
        if result.returncode!=0 or hashlib.sha256(path.read_bytes()).hexdigest()!=digest:raise ValueError('successor expected failed: '+result.stderr[:1000])
        return _expected_plain(json.loads(result.stdout))
    path=Path(root)/'scripts/sass-expected-snapshot-engine.mjs';raw=path.read_bytes()
    if hashlib.sha256(raw).hexdigest()!=_EXPECTED_ENGINE:raise ValueError('trusted expected bootstrap changed')
    node=shutil.which('node')
    if not node:raise ValueError('pinned Node unavailable')
    result=subprocess.run([node,'--input-type=module','--eval',raw.decode(),str(root),line,operation],input=json.dumps(payload,separators=(',',':'),ensure_ascii=False),text=True,capture_output=True,cwd=root,env={'LANG':'C.UTF-8','LC_ALL':'C.UTF-8','TZ':'UTC'},timeout=150)
    if result.returncode!=0:raise ValueError('expected isolation failed: '+result.stderr[:1000])
    out=_expected_plain(json.loads(result.stdout))
    if out['line']!=line or out['operation']!=operation or out['schema_version']!=1 or type(out['css']) is not str or out['css_sha256']!=hashlib.sha256(out['css'].encode()).hexdigest() or out['css_bytes']!=len(out['css'].encode()) or payload!=_expected_plain(value):raise ValueError('expected output identity')
    if path.read_bytes()!=raw:raise ValueError('bootstrap changed during evaluation')
    return out

def ordered_button_source_guard(line,sources,peers,actual_css):
    if not __debug__:return False
    try:
        _check(line);d=OrdinaryDensityGateContext(_ROOT);s=CurrentSpinnerSnackContract(_ROOT);sets=list(s.source_sets.values())
        if s.line!=line or len(sets)!=1 or type(sources) is not list or sources!=sets[0]:return False
        d.assert_current();s.assert_current();result=_isolated_expected_computation(_ROOT,line,'ordered-aggregate-06',dict(peers=peers))['css']==actual_css;d.assert_current();s.assert_current();_check(line);return result
    except Exception:return False
