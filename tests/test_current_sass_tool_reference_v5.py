# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""V5 exact physical and comparison contracts on a disposable tool fixture."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
sys.path.insert(0, str(ROOT / 'tests'))
from current_sass_tool_references import CurrentSassToolReferences, V5_INPUTS, MATRIX_OWNER
from test_current_sass_tool_references import current_tool_fixture

NODE = 'node'
MATRIX_ROSTER_OWNER = 'compatibility/rc/current-tool-matrix-roster-owner-source-v1.json'
# The child constructs fresh subjects for each cold or callback rejection and
# rechecks the bound checkout after every restored mutation.
V5_NODE_TIMEOUT_SECONDS = 720

class CaptureV5Tests(unittest.TestCase):
    def test_exact_transition_concordance_and_unknown_sources(self):
        if not (ROOT / V5_INPUTS['path']).is_file():
            self.skipTest('no main V5 packet')
        with tempfile.TemporaryDirectory(prefix='tool-v5-fixture-') as temp:
            root = Path(temp)
            if current_tool_fixture(root) != 'main':
                self.skipTest('main-line transition only')
            packet = json.loads((ROOT / V5_INPUTS['path']).read_bytes())
            for path in [V5_INPUTS['path'], *(r['path'] for r in packet['updates']), packet['additional_inputs'][0]['path']]:
                dest = root / path
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes((ROOT / path).read_bytes())
            source = CurrentSassToolReferences(root)
            self.assertEqual(source.epoch, 7)
            for row in packet['updates']:
                latest = next(item for item in source.transitions if item['path'] == row['path'])
                self.assertEqual(source.qualify(row['before']), dict(path=row['path'], **latest['after']))
                self.assertEqual(hashlib.sha256(source.comparison_bytes(row['before'])).hexdigest(), row['before']['sha256'])
                self.assertEqual(hashlib.sha256(source.comparison_bytes(row['after'])).hexdigest(), row['after']['sha256'])
                self.assertIsNone(source.qualify(dict(row['before'], sha256='0'*64)))
                old_bytes = source.comparison_bytes(row['before'])
                def wrong(path):
                    return old_bytes if path == row['path'] else (root / path).read_bytes()
                with self.assertRaises(AssertionError):
                    CurrentSassToolReferences(root, read=wrong)
            paths = [r['path'] for r in packet['updates']] + [packet['additional_inputs'][0]['path'], V5_INPUTS['path']]
            state = {'armed': False, 'file': None, 'saved': None}
            last = source.bound[-1]['path']
            def callback(member):
                raw = (root / member).read_bytes()
                if state['armed'] and member == last:
                    state['armed'] = False
                    state['file'].write_bytes(state['saved'] + b' late')
                return raw
            live = CurrentSassToolReferences(root, read=callback)
            for path in paths:
                file = root / path
                saved = file.read_bytes()
                try:
                    file.write_bytes(saved + b'\n// unknown mutation')
                    with self.assertRaises(AssertionError): CurrentSassToolReferences(root)
                    with self.assertRaises(AssertionError): source.assert_current()
                finally:
                    file.write_bytes(saved)
                source.assert_current()
                try:
                    state.update(armed=True, file=file, saved=saved)
                    with self.assertRaises(AssertionError): live.assert_current()
                finally:
                    file.write_bytes(saved)
                live.assert_current()
            child = subprocess.run(
                [NODE, str(ROOT / 'tests/current_sass_tool_reference_v5_probe.mjs'), str(root)],
                cwd=ROOT, capture_output=True, text=True, timeout=V5_NODE_TIMEOUT_SECONDS,
            )
            self.assertEqual(child.returncode, 0, child.stderr)
            js = json.loads(child.stdout)
            self.assertEqual(js['epoch'], source.epoch)
            self.assertEqual(js['transitions'], source.transitions)
            matrix_owner = json.loads((ROOT / MATRIX_ROSTER_OWNER).read_bytes())
            matrix_after = {row['after']['path']: row['after'] for row in matrix_owner['owners']}
            self.assertEqual(next(r for r in source.bound if r['path'] == MATRIX_OWNER['path']),
                             matrix_after[MATRIX_OWNER['path']])
            js_matrix_path = 'scripts/current-tool-matrix-source.mjs'
            self.assertEqual(next(r for r in js['bound'] if r['path'] == js_matrix_path),
                             matrix_after[js_matrix_path])
            js_bound = {r['path']: r for r in js['bound'] if r['path'] not in ('scripts/current-sass-tool-references.mjs',)}
            py_bound = {r['path']: r for r in source.bound if r['path'] not in ('scripts/current_sass_tool_references.py',)}
            self.assertEqual(js_bound, py_bound)
            self.assertEqual((js['cold'], js['late'], js['callback']), (4, 4, 4))

if __name__ == '__main__': unittest.main()
