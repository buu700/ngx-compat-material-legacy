# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Compile the ordinary tabs mixins and compare them with Material 16 values."""
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]

class TabsM2BridgeTest(unittest.TestCase):
    def test_current_tabs_receive_material_16_values(self):
        result = subprocess.run(
            ['node', 'tests/tabs_m2_bridge_probe.mjs'], cwd=ROOT,
            capture_output=True, text=True, timeout=90,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

if __name__ == '__main__':
    unittest.main()
