# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Provisional epoch census on a disposable Git checkout; no source admission."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

ROOT=Path(__file__).resolve().parents[1]
NODE=shutil.which('node')
SOURCE='c22d3446936d25a34503881b96c0d16bf5be5793'
SCRIPT='scripts/prepare-bidi-physical-epoch.mjs'
TOOLTIP_ROUTING='scripts/tooltip-material16-routing-epoch.mjs'

IMPORTS = (
    'scripts/current-historical-spec-inventory.mjs',
    'scripts/current-main-form-field-peer-state-source.mjs',
    'scripts/main-lazy-menu-historical-source.mjs',
    'scripts/upstream-packed-run-evidence.mjs',
    'scripts/packed-consumer-evidence.mjs',
)

class ProvisionalBidiEpoch(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if NODE is None or subprocess.check_output([NODE,'--version'],text=True).strip() != 'v'+(ROOT/'.node-version').read_text().strip():
            raise RuntimeError('Run in the pinned workspace Node environment')
        cls.tmp=tempfile.TemporaryDirectory(prefix='ngx-bidi-epoch-fixture-')
        cls.root=Path(cls.tmp.name)/'repo'
        cls.env={k:v for k,v in os.environ.items() if k not in {'GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_COMMON_DIR','GIT_OBJECT_DIRECTORY','GIT_ALTERNATE_OBJECT_DIRECTORIES','GIT_CONFIG_COUNT','GIT_CONFIG_PARAMETERS'}}
        cls.env.update(GIT_CONFIG_GLOBAL='/dev/null',GIT_CONFIG_SYSTEM='/dev/null',GIT_NO_REPLACE_OBJECTS='1',GIT_NO_LAZY_FETCH='1',GIT_TERMINAL_PROMPT='0')
        subprocess.run(['git','clone','--shared','--quiet','--no-checkout',str(ROOT),str(cls.root)],check=True,env=cls.env)
        subprocess.run(['git','-c','core.hooksPath=/dev/null','checkout','--quiet','--detach',SOURCE],cwd=cls.root,check=True,env=cls.env)
        shutil.copyfile(ROOT/SCRIPT,cls.root/SCRIPT)
        for path in (TOOLTIP_ROUTING, *IMPORTS):
            shutil.copyfile(ROOT / path, cls.root / path)

    @classmethod
    def tearDownClass(cls): cls.tmp.cleanup()

    def run_census(self,commit=SOURCE):
        return subprocess.run([NODE,SCRIPT,commit],cwd=self.root,env=self.env,capture_output=True,text=True,timeout=90)

    def test_actual_git_census_and_physical_conflicts(self):
        positive=self.run_census();self.assertEqual(positive.returncode,0,positive.stderr[-4000:])
        body=json.loads(positive.stdout);self.assertEqual((body['old_members'],body['current_members'],len(body['transitions'])),(510,510,27))
        self.assertEqual(sum(row['was_bidi_pinned'] for row in body['transitions']),13)
        self.assertIn('not-qualification',body['role'])
        mismatch=self.run_census('0'*40);self.assertNotEqual(mismatch.returncode,0);self.assertIn('target differs from actual HEAD',mismatch.stderr)
        target=self.root/'projects/ngx-material-legacy/legacy-button/button.ts';before=target.read_bytes()
        try:
            target.write_bytes(before+b'\n// fixture change\n');result=self.run_census();self.assertNotEqual(result.returncode,0);self.assertIn('physical differs from committed source',result.stderr)
        finally: target.write_bytes(before)
        extra=self.root/'projects/ngx-material-legacy/legacy-button/fixture-untracked.ts'
        try:
            extra.write_text('// fixture\n');result=self.run_census();self.assertNotEqual(result.returncode,0);self.assertIn('physical membership',result.stderr)
        finally: extra.unlink(missing_ok=True)
        self.assertEqual(self.run_census().returncode,0)
        # A later metadata-only commit may bind the actual prior source cut.
        (self.root/'fixture-epoch-marker').write_text('metadata only\n')
        subprocess.run(['git','add','fixture-epoch-marker'],cwd=self.root,env=self.env,check=True)
        subprocess.run(['git','-c','user.name=fixture','-c','user.email=fixture@example.invalid',
                        '-c','core.hooksPath=/dev/null','commit','-qm','metadata only'],cwd=self.root,env=self.env,check=True)
        code="import {inspectBidiEpoch as f} from './scripts/prepare-bidi-physical-epoch.mjs'; const x=f({target:'"+SOURCE+"',requireHead:false}); if(x.current_members!==510) throw Error('population');"
        later=subprocess.run([NODE,'--input-type=module','-e',code],cwd=self.root,env=self.env,capture_output=True,text=True,timeout=90)
        self.assertEqual(later.returncode,0,later.stderr[-4000:])
        self.assertNotEqual(self.run_census().returncode,0)  # CLI capture requires actual HEAD.
        extra.write_text('// committed unreviewed membership\n')
        subprocess.run(['git','add',str(extra.relative_to(self.root))],cwd=self.root,env=self.env,check=True)
        subprocess.run(['git','-c','user.name=fixture','-c','user.email=fixture@example.invalid',
                        '-c','core.hooksPath=/dev/null','commit','-qm','unreviewed product member'],cwd=self.root,env=self.env,check=True)
        latest=subprocess.check_output(['git','rev-parse','HEAD'],cwd=self.root,env=self.env,text=True).strip()
        membership=self.run_census(latest)
        self.assertNotEqual(membership.returncode,0);self.assertIn('unreviewed product membership transition',membership.stderr)

    def test_motion_changes_retain_the_exact_f9_census(self):
        source = '''
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inspectBidiEpoch} from './scripts/prepare-bidi-physical-epoch.mjs';
const expected = JSON.parse(readFileSync('compatibility/rc/bidi-product-epoch-f9-v1.json'));
const target = 'f9aac126ea70fd83731b62305c07fdb993aa3334';
assert.deepEqual(inspectBidiEpoch({target, requireHead:false}), expected);
'''
        # Use a disposable checkout for mutations, including an exact rollback
        # of one file to its f9 image. The current worktree stays untouched.
        with tempfile.TemporaryDirectory(prefix='ngx-retained-bidi-') as temp:
            root = Path(temp) / 'repo'
            subprocess.run(['git', 'clone', '--quiet', '--shared', str(ROOT), str(root)],
                           env=self.env, check=True)
            shutil.copyfile(ROOT / SCRIPT, root / SCRIPT)
            def run():
                return subprocess.run([NODE, '--input-type=module', '-e', source], cwd=root,
                                      env=self.env, capture_output=True, text=True, timeout=120)

            positive = run()
            self.assertEqual(positive.returncode, 0, positive.stderr[-2000:])
            for path in ('compatibility/rc/a11y-caller-current-source-continuation-main-v5.json',
                         'projects/ngx-material-legacy/legacy-core/internal/legacy-animations.ts',
                         'projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts'):
                target = root / path
                raw = target.read_bytes()
                target.write_bytes(raw + b' ')
                self.assertNotEqual(run().returncode, 0, path)
                if path.endswith('.ts'):
                    target.write_bytes(subprocess.check_output(
                        ['git', 'show', 'f9aac126ea70fd83731b62305c07fdb993aa3334:' + path],
                        cwd=root, env=self.env))
                    self.assertNotEqual(run().returncode, 0, path)
                target.write_bytes(raw)
            self.assertEqual(run().returncode, 0)

    def test_live_wrapper_cannot_be_replaced_with_historical_source(self):
        probe = 'tests/bidi_module_public_probe.mjs'
        helper = 'tests/common-module-evidence/current-bidi-retained-source.mjs'
        source = '''
import assert from 'node:assert/strict';
import {bidiWrapperPredecessors} from './scripts/prepare-bidi-physical-epoch.mjs';
assert.deepEqual([...bidiWrapperPredecessors().keys()], [
  'tests/bidi_module_public_probe.mjs', 'tests/test_bidi_module_public.py',
]);
'''
        with tempfile.TemporaryDirectory(prefix='ngx-bidi-wrapper-fixture-') as temp:
            root = Path(temp).resolve()
            for path in (SCRIPT, TOOLTIP_ROUTING, *IMPORTS, probe, helper, 'tests/test_bidi_module_public.py'):
                target = root / path
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(ROOT / path, target)
            git_dir = subprocess.check_output(['git', 'rev-parse', '--absolute-git-dir'], cwd=ROOT, text=True).strip()
            (root / '.git').write_text('gitdir: ' + git_dir + '\n')

            def run():
                return subprocess.run([NODE, '--input-type=module', '-e', source], cwd=root,
                                      env=self.env, capture_output=True, text=True, timeout=90)

            accepted = run()
            self.assertEqual(accepted.returncode, 0, accepted.stderr)
            previous = subprocess.check_output(['git', '--no-replace-objects', 'show',
                f'0ded8e52b799acfe2575468004d9259552ccbc02:{probe}'], cwd=ROOT, env=self.env)
            for path, replacement in ((probe, previous), (helper, b'changed helper')):
                target = root / path
                original = target.read_bytes()
                try:
                    target.write_bytes(replacement)
                    rejected = run()
                    self.assertNotEqual(rejected.returncode, 0)
                    self.assertIn('changed physical Bidi wrapper ' + path, rejected.stderr)
                finally:
                    target.write_bytes(original)
            self.assertEqual(run().returncode, 0)

if __name__=='__main__': unittest.main()
