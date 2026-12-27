# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Source-only check of the direct lifecycle inventory callers; no execution or admission claim."""
import json
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from current_tool_matrix_source import CurrentToolMatrixSource  # noqa: E402


class LifecycleSpecCallersTest(unittest.TestCase):
    def test_node_callers(self):
        child = subprocess.run(['node', str(ROOT / 'tests/lifecycle_spec_callers_probe.mjs')],
                               cwd=ROOT, capture_output=True, text=True, timeout=300)
        self.assertEqual(child.returncode, 0, child.stderr)
        result = json.loads(child.stdout)
        self.assertEqual(result['result'], 'pass')
        self.assertEqual(result['callers'], ['tooltip', 'autocomplete', 'matrix'])
        self.assertEqual(result['rejected'], 33)

    def test_node_and_python_matrix_readers_bind_the_same_specs(self):
        script = ("import {currentToolMatrixSource} from './scripts/current-tool-matrix-source.mjs';"
                  "console.log(JSON.stringify(currentToolMatrixSource({root: process.cwd()}).bound));")
        child = subprocess.run(['node', '--input-type=module', '-e', script],
                               cwd=ROOT, capture_output=True, text=True, timeout=120)
        self.assertEqual(child.returncode, 0, child.stderr)

        def subjects(refs):
            return {ref['path']: ref for ref in refs
                    if ref['path'].endswith(('.spec.ts', 'historical-inventory.json'))}
        self.assertEqual(subjects(json.loads(child.stdout)), subjects(CurrentToolMatrixSource(ROOT).bound))


if __name__ == '__main__':
    unittest.main()
