# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Browser peer predecessor and mode successor guards on a disposable copy."""
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
ROOT = Path(__file__).resolve().parents[1]
class BrowserPeerZoneSourceSuccessorTest(unittest.TestCase):
    def test_source_guards(self):
        node = shutil.which('node')
        self.assertIsNotNone(node)
        required = json.loads((ROOT / 'toolchain-lock.json').read_bytes())['repository']['node']
        self.assertEqual(subprocess.check_output([node, '--version'], text=True).strip().removeprefix('v'), required)
        with tempfile.TemporaryDirectory(prefix='browser-peer-zone-') as temp:
            fixture = Path(temp) / 'checkout'
            copy = subprocess.run(['cp', '-a', '--reflink=auto', str(ROOT), str(fixture)], capture_output=True, text=True, timeout=180)
            if copy.returncode:
                if fixture.exists(): shutil.rmtree(fixture)
                shutil.copytree(ROOT, fixture, symlinks=True)
            child = subprocess.run([node, 'tests/browser_peer_zone_source_probe.mjs'], cwd=fixture, capture_output=True, text=True, timeout=180)
            self.assertEqual(child.returncode, 0, child.stdout + child.stderr)
            report = json.loads(child.stdout)
            self.assertTrue(report['positive'])
            expected = 15 if report['line'] == 'main' else 8
            self.assertEqual(report['bound'], expected)
            for key in ('cold', 'late', 'callbackCold', 'callbackLate'): self.assertEqual(report[key], expected)
            self.assertTrue(report['callback_mutation_rejected'])
            self.assertFalse(report['native_executed'])
if __name__ == '__main__':
    unittest.main()
