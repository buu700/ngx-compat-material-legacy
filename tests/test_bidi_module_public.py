# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester. MIT.
"""Finite BidiModule reexport scope with authentic public peer behavior."""
from pathlib import Path
import io
import json
import os
import subprocess
import tarfile
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
BIDI_CHECKPOINT = '646cc5ff7701db3455929a1af7325c928bd54cad'
MATERIAL_SUBJECTS = 'compatibility/rc/material-public-subjects.json'
BIDI_HISTORICAL_PATHS = (
    'projects/ngx-material-legacy',
    'tests/bidi_module_public_probe.mjs',
    'tests/bidi_module_public_subject.mjs',
    'tests/common-module-evidence/bidi-source-successor.mjs',
    'scripts/bidi-module-use-review.mjs',
    'scripts/material-public-subjects.mjs',
    'compatibility/f10/authored-dependency-inventory-seed.json',
    MATERIAL_SUBJECTS,
    'compatibility/rc/element-ref-public-subjects.json',
)


class BidiModulePublicTests(unittest.TestCase):
    def assert_module_observations(self, root, source_controls, *arguments):
        result = subprocess.run(['node', 'tests/bidi_module_public_probe.mjs', *arguments],
                                cwd=root, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        observed = json.loads(result.stdout.strip().splitlines()[-1])
        self.assertEqual(observed['uses'], 25)
        self.assertEqual(observed['subjects'], 6)
        self.assertEqual(observed['cases'], 36)
        self.assertEqual(observed['source_negative_controls'], source_controls)
        self.assertEqual(observed['runtime_mutation_rejections'], 17)
        self.assertFalse(observed['native_or_packed_qualified'])

    def test_module_exports_scoped_identity_and_direction_lifecycle(self):
        package = json.loads((ROOT / 'projects/ngx-material-legacy/package.json').read_bytes())
        if not package['version'].startswith('22.'):
            self.assert_module_observations(ROOT, 73)
            return

        git = ['git', '--no-replace-objects']
        env = dict(PATH=os.environ['PATH'], GIT_NO_LAZY_FETCH='1', GIT_TERMINAL_PROMPT='0',
                   GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null')
        subprocess.run(git + ['merge-base', '--is-ancestor', BIDI_CHECKPOINT, 'HEAD'],
                       cwd=ROOT, env=env, check=True)
        capsule = json.loads(subprocess.check_output(git + ['show', f'{BIDI_CHECKPOINT}:{MATERIAL_SUBJECTS}'],
                                                     cwd=ROOT, env=env))
        assets = sorted({member['path'] for subject in capsule['subjects'] for member in subject['members']})
        archived = subprocess.check_output(git + ['archive', BIDI_CHECKPOINT, '--', *BIDI_HISTORICAL_PATHS,
                                                   capsule['tagged_original_mixin']['path'], *assets],
                                           cwd=ROOT, env=env)
        git_dir = subprocess.check_output(git + ['rev-parse', '--absolute-git-dir'],
                                          cwd=ROOT, env=env, text=True).strip()
        with tempfile.TemporaryDirectory(prefix='bidi-historical-') as temporary:
            root = Path(temporary)
            with tarfile.open(fileobj=io.BytesIO(archived)) as archive:
                for member in archive.getmembers():
                    self.assertTrue(member.isfile() or member.isdir(), member.name)
                archive.extractall(root, filter='data')
            (root / '.git').write_text('gitdir: ' + git_dir + '\n')
            (root / 'node_modules').symlink_to(ROOT / 'node_modules', target_is_directory=True)
            self.assert_module_observations(root, 73)

        self.assert_module_observations(ROOT, 8, '--retained-main')

    def test_historical_review_bindings_and_current_fail_closed(self):
        code = r'''

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const fixtureCommit='ad6423dedecd68d323e61d7fbeefc96fdaf300b5';
execFileSync('git',['--no-replace-objects','merge-base','--is-ancestor',fixtureCommit,'HEAD']);
const immutable=new Map(),historical=p=>{if(!immutable.has(p))immutable.set(p,execFileSync('git',['--no-replace-objects','-c','gc.auto=0','show',fixtureCommit+':'+p],{env:{...process.env,GIT_NO_LAZY_FETCH:'1'}}));return Buffer.from(immutable.get(p));};
import {createHash} from 'node:crypto';
import {authoredUseInventory,authoredUseReviewEvidence,authoredUseReviewEvidencePhysical} from './scripts/authored-use-inventory.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const ledger=JSON.parse(historical('compatibility/f10/authored-dependency-dispositions.json'));
const seed=JSON.parse(historical('compatibility/f10/authored-dependency-inventory-seed.json'));
assert.equal(authoredUseInventory(seed.symbol_uses,ledger).complete,true);
const rows=ledger.symbol_uses.filter(r=>r.module==='@angular/cdk/bidi'&&r.symbol==='BidiModule');
assert.equal(rows.length,25);assert.ok(rows.every(r=>r.status==='reviewed'&&r.disposition==='closed'));
const observe=(changed={},line=ledger.line)=>authoredUseReviewEvidence({symbol_uses:rows},line,p=>
 Object.hasOwn(changed,p)?changed[p]:historical(p),hash);
assert.deepEqual(observe(),{reviewed:25,insufficient:0,insufficient_uses:[]});
for(const row of rows)assert.equal(observe({['projects/ngx-material-legacy/'+row.file]:Buffer.from('changed source')}).insufficient,1);
const report=JSON.parse(historical(rows[0].source_review.path));
for(const e of report.reviews[0].independent_evidence)assert.equal(observe({[e.path]:Buffer.from('changed evidence')}).insufficient,25);
assert.equal(observe({},ledger.line==='main'?'21.x':'main').insufficient,25);
assert.equal(observe({[rows[0].source_review.path]:Buffer.from('changed review')}).insufficient,25);

const bidi = row => row.module === '@angular/cdk/bidi' && row.symbol === 'BidiModule';
const retained = new Set(['legacy-core/internal/common-module.ts', 'legacy-core/pseudo-checkbox/pseudo-checkbox-module.ts']);
const currentLedger = JSON.parse(readFileSync('compatibility/f10/authored-dependency-dispositions.json'));
const currentRows = currentLedger.symbol_uses.filter(bidi);
assert.equal(currentRows.length, 25);
const evaluate = (symbol_uses, changes = {}) => authoredUseReviewEvidence(
    {symbol_uses}, currentLedger.line, path => changes[path] ?? readFileSync(path), hash);
assert.equal(evaluate(rows).insufficient, 25);
const current = evaluate(currentRows);
assert.equal(current.reviewed, 2);
assert.equal(current.insufficient, 23);
assert.deepEqual(current.insufficient_uses.map(row => row.file),
    currentRows.filter(row => !retained.has(row.file)).map(row => row.file));
for (const row of currentRows.filter(row => retained.has(row.file))) {
  assert.equal(evaluate([row], {['projects/ngx-material-legacy/' + row.file]: Buffer.from('changed source')}).insufficient, 1);
  const review = JSON.parse(readFileSync(row.source_review.path)).reviews.find(item => item.file === row.file);
  for (const ref of review.independent_evidence) {
    assert.equal(evaluate([row], {[ref.path]: Buffer.from('changed evidence')}).insufficient, 1);
  }
}
const physical = authoredUseReviewEvidencePhysical();
assert.equal(physical.inventory.complete, true);
assert.deepEqual(physical.review_evidence.insufficient_uses.filter(bidi), []);
console.log(JSON.stringify({result:'pass', fixture_commit:fixtureCommit, historical_bindings:25,
  current_old_reviews_rejected:25, current_retained_reviews:2, physically_qualified_retirements:23,
  g11_admission:false}));
'''
        result = subprocess.run(['node', '--input-type=module', '-e', code],
            cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
