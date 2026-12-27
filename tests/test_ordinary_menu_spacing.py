# @license
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by an MIT-style license that can be
# found in the LICENSE file at https://angular.io/license
"""The ordinary M2 menu theme keeps Material 16 item and divider spacing."""
import json
import os
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]
PROBE = 'tests/ordinary_menu_spacing_probe.mjs'


class OrdinaryMenuSpacingTest(unittest.TestCase):
    def run_probe(self, *args, timeout):
        result = subprocess.run(['node', PROBE, *args], cwd=ROOT,
                                capture_output=True, text=True, timeout=timeout)
        self.assertEqual(result.returncode, 0, (result.stdout + result.stderr)[-8000:])
        return json.loads(result.stdout.strip().splitlines()[-1])

    def test_sass_contract(self):
        self.assertEqual(self.run_probe(timeout=120)['sass_cases'], 19)

    @unittest.skipUnless(os.environ.get('CHROME_BIN'), 'CHROME_BIN is not set')
    def test_rendered_menus(self):
        self.assertEqual(self.run_probe('--browser', timeout=420)['browser_scenarios'], 6)


if __name__ == '__main__':
    unittest.main()
