# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Authenticate a finite owned source successor; no historical source reads are exposed."""
import hashlib
import json
import os
from pathlib import Path
import subprocess

PACKETS = [
    ('compatibility/rc/parent-select-dialog-finite-source-v1.json','fe029afba0dbf7b1d9ecf51661cdc98240b6b0c2ee70a352dfdf99fd48ce27a6',17132),
    ('compatibility/rc/parent-select-dialog-menu-finite-source-v2.json','67f279d9631a48a4cf69ef41c3ae4c3ab3446bca457d023b7e22e323506c6d88',34319),
    ('compatibility/rc/parent-select-dialog-menu-snack-finite-source-v3.json','bb2be03706f10cc22029facdb916d3527bf40cef120f0746d4ddd8794371159d',49370),
    ('compatibility/rc/parent-select-dialog-menu-snack-d61-menu-finite-source-v4.json',
     'f8f9423c7dff2ffd5ee72fa812f137bb5db8e59a4b88b7c1868086e3bdb28777', 112277),
]
PATHS = [
 'projects/ngx-material-legacy/legacy-select/select.html',
 'projects/ngx-material-legacy/legacy-select/select.spec.ts',
 'projects/ngx-material-legacy/legacy-dialog/internal/dialog-base.ts',
 'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts',
 'projects/ngx-material-legacy/legacy-menu/menu.spec.ts',
 'projects/ngx-material-legacy/legacy-snack-bar/snack-bar-container.ts',
 'projects/ngx-material-legacy/legacy-snack-bar/internal/snack-bar-base.ts',
 'projects/ngx-material-legacy/legacy-snack-bar/snack-bar.spec.ts',
]
D61_PATHS = (
    'projects/ngx-material-legacy/legacy-dialog/internal/dialog-base.ts',
    'projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts',
    'projects/ngx-material-legacy/legacy-menu/internal/menu-trigger-base.ts',
    'projects/ngx-material-legacy/legacy-menu/menu.spec.ts',
)
FIXTURE_REPAIRS_21 = (
    ('projects/ngx-material-legacy/legacy-select/select.spec.ts',
        'fe45d079195f02d12071d73f2cf3d4804a47ef1a', '2cf94d1943f854b25dfeb3ee387bf523a17342a4',
    ),
    ('projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts',
        '2cf94d1943f854b25dfeb3ee387bf523a17342a4', 'abdfdca31b5fd328ab2016275522b78b2dcf6e9e',
    ),
    ('projects/ngx-material-legacy/legacy-select/select.spec.ts',
        'e06a799019794bfef3d152292e74631044af4a21', '0c719ea833d793c27d1bf14b54eb357cd470c7d5',
    ),
    ('projects/ngx-material-legacy/legacy-select/select.spec.ts',
        '743d9d463b7578eb96bc386533c9ea5d9bc4e89f', '4241e91b93f25c7627c322917338bd24173856ad',
    ),
    ('projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts',
        '35bc4bfd11e41076e3bee55dcfb8c105a5c68b2b', '8c6da91f59cb5f90c006536e1fed669dece3ab8b',
    ),
    ('projects/ngx-material-legacy/legacy-menu/menu.spec.ts',
        'aaaddf3f182b920edaddc3f9ccd4e519e8714fdd', '95f6d9d27e0663cc540f237e0c0241904ca7b83f',
    ),
)

def sha(raw): return hashlib.sha256(raw).hexdigest()
def need(ok, message):
    if not ok: raise ValueError(message)
def physical(root, path):
    need(isinstance(path,str) and not path.startswith('/') and '\\' not in path, 'invalid product path')
    cur = Path(root)
    for part in path.split('/'):
        need(part not in ('','.','..'), 'invalid product path');cur = cur / part
        need(not cur.is_symlink(), 'symlink product input: '+path)
    need(cur.is_file(), 'missing product input: '+path)
    return cur.read_bytes()
def make_finite_product_successor(root):
    root=Path(root).resolve(); version=json.loads(physical(root,'projects/ngx-material-legacy/package.json'))['version']
    line='21.x' if version.startswith('21.') else 'main' if version.startswith('22.') else None
    need(line is not None,'wrong product line'); packets=[]; bound=[]
    for path,digest,size in PACKETS:
        raw=physical(root,path);need(len(raw)==size and sha(raw)==digest,'changed product packet: '+path);packets.append(json.loads(raw));bound.append((path,digest,size))
    old,mid,new,current=packets
    need(all(packet['schema_version'] == 1 for packet in packets), 'wrong product packet schema')
    need([packet['role'] for packet in packets] == [
        'finite-select-dialog-current-source-successor',
        'finite-select-dialog-menu-current-source-successor',
        'finite-select-dialog-menu-snack-current-source-successor',
        'finite-select-dialog-menu-snack-d61-menu-current-source-successor',
    ], 'wrong product packet roles')
    for i,packet in enumerate(packets[1:],start=1):
        path,digest,size=PACKETS[i-1];need(packet['previous_packet']=={'path':path,'sha256':digest,'bytes':size},'changed predecessor packet')
    rows=new['branches'][line]['transitions'];need([r['path'] for r in rows]==PATHS,'changed finite product path set')
    need(rows[:3]==old['branches'][line]['transitions'] and rows[:5]==mid['branches'][line]['transitions'],'changed previous product transforms')
    branch = current['branches'][line]
    need(branch['transitions'] == rows, 'changed V4 predecessor transitions')
    followup = branch['d61_menu_transitions']
    need(tuple(row['path'] for row in followup) == D61_PATHS, 'changed V4 source path set')
    env={k:v for k,v in os.environ.items() if not k.startswith('GIT_')};env.update(GIT_NO_LAZY_FETCH='1',GIT_NO_REPLACE_OBJECTS='1',GIT_TERMINAL_PROMPT='0')

    def committed(revision, path):
        need(len(revision) == 40 and all(c in '0123456789abcdef' for c in revision), 'bad source revision')
        return subprocess.check_output(['git','--no-replace-objects','-c','gc.auto=0',
            '-c','maintenance.auto=0','show',revision+':'+path], cwd=root, env=env)

    histories = {}
    for row in rows + followup:
        path = row['path']
        before = committed(row['source_parent'], path)
        b=row['before'];a=row['after'];need(b['path']==a['path']==path and len(before)==b['bytes'] and sha(before)==b['sha256'],'bad product preimage')
        need(hashlib.sha1(b'blob '+str(len(before)).encode()+b'\0'+before).hexdigest()==b['git_blob'],'bad product blob')
        chunks=[];cursor=0
        for edit in row['edits']:
            need(set(edit)=={'offset','before','after'},'bad edit');offset=edit['offset'];oldbytes=edit['before'].encode();need(type(offset) is int and offset>=cursor and before[offset:offset+len(oldbytes)]==oldbytes,'bad finite product edit');chunks.extend((before[cursor:offset],edit['after'].encode()));cursor=offset+len(oldbytes)
        derived=b''.join(chunks)+before[cursor:];need(len(derived)==a['bytes'] and sha(derived)==a['sha256'],'bad product afterimage');need(hashlib.sha1(b'blob '+str(len(derived)).encode()+b'\0'+derived).hexdigest()==a['git_blob'],'bad product after blob')
        historical = histories.setdefault(path, [b])
        need(historical[-1] == b, 'nonconsecutive V4 source transition: ' + path)
        historical.append(a)
    if line == '21.x':
        for path, parent, commit in FIXTURE_REPAIRS_21:
            history = histories[path]
            before = committed(parent, path)
            need(sha(before) == history[-1]['sha256'] and len(before) == history[-1]['bytes'],
                 'fixture repair does not match prior source: ' + path)
            after = committed(commit, path)
            need(after != before, 'empty fixture repair: ' + path)
            history.append({'path': path, 'sha256': sha(after), 'bytes': len(after)})
    for path, history in histories.items():
        terminal = history[-1]
        bound.append((path, terminal['sha256'], terminal['bytes']))

    def sweep():
        for path,digest,size in bound:
            raw=physical(root,path);need(len(raw)==size and sha(raw)==digest,'changed finite product input: '+path)

    def qualify(path, digest):
        history = histories.get(path)
        if history is None:
            return digest
        need(any(digest == item['sha256'] for item in history), 'unknown product predecessor: ' + path)
        sweep()
        return history[-1]['sha256']
    sweep();return qualify,sweep
