# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""The committed current focus source is a finite physical successor."""
import json, subprocess, tempfile, unittest
from pathlib import Path
from test_current_sass_source import candidate_fixture, ROOT
from current_sass_source import CurrentSassSource

class CurrentSassFocusSuccessorTests(unittest.TestCase):
    def test_exact_and_cold_late_concordance(self):
        with tempfile.TemporaryDirectory(prefix='focus-source-') as temp:
            root=Path(temp)
            if candidate_fixture(root)!='main':self.skipTest('main only')
            packet=json.loads((root/'compatibility/rc/current-main-strong-focus-source-v1.json').read_bytes())
            source=CurrentSassSource(root);self.assertEqual(source.qualify(packet['before']),packet['after'])
            with self.assertRaises(AssertionError):source.qualify(dict(packet['before'],sha256='0'*64))
            for name in (packet['before']['path'],'compatibility/rc/current-main-strong-focus-source-v1.json',packet['review']['path'],'scripts/stepper_current_peer_source_v6.py'):
                file=root/name;old=file.read_bytes()
                try:
                    file.write_bytes(old+b' foreign')
                    with self.assertRaises(AssertionError):CurrentSassSource(root)
                    with self.assertRaises(AssertionError):source.assert_current()
                finally:file.write_bytes(old)
                armed=[False];last=source.bound[-1]['path']
                def reader(path):
                    raw=(root/path).read_bytes()
                    if armed[0] and path==last:armed[0]=False;file.write_bytes(old+b' late')
                    return raw
                live=CurrentSassSource(root,read=reader)
                try:
                    armed[0]=True
                    with self.assertRaises(AssertionError):live.assert_current()
                finally:file.write_bytes(old)
                live.assert_current()
            result=subprocess.run(['node',str(ROOT/'tests/current_sass_focus_successor_probe.mjs'),str(root)],cwd=ROOT,capture_output=True,text=True,timeout=120)
            self.assertEqual(result.returncode,0,result.stderr);js=json.loads(result.stdout)
            self.assertEqual(js['transitions'],source.transitions);self.assertEqual(js['source_sets'],source.source_sets)
            py = {r['path']: r for r in source.bound}
            js_bound = {r['path']: r for r in js['bound']}
            self.assertEqual(len(py), len(source.bound))
            self.assertEqual(len(js_bound), len(js['bound']))
            self.assertEqual(py.keys() - js_bound.keys(), {
                'scripts/current_main_form_field_peer_state_source.py',
                'scripts/current_sass_source.py',
                'scripts/dialog_focus_finite_source_successor_v7.py',
                'scripts/main_sass_graph_successor_v2.py',
                'scripts/select-dialog-finite-source-v6.mjs',
                'scripts/select_dialog_finite_source_successor_v8.py',
                'scripts/stepper_sixth_source.py',
            })
            self.assertEqual(js_bound.keys() - py.keys(), {
                'scripts/canonical-source-guard-plan.mjs',
                'scripts/dialog-focus-finite-source-v7.mjs',
                'scripts/main-sass-graph-successor-v2.mjs',
                'scripts/select-dialog-finite-source-v8.mjs',
                'scripts/select_dialog_finite_source_successor_v6.py',
                'scripts/stepper-sixth-source.mjs',
            })
            for path in py.keys() & js_bound.keys():
                self.assertEqual(py[path], js_bound[path], path)
