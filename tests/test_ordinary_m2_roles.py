# @license
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by an MIT-style license that can be
# found in the LICENSE file at https://angular.io/license
"""Ordinary M2 mixins must set the roles their peer components consume."""
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class OrdinaryM2RolesTest(unittest.TestCase):
    def test_list_slider_tooltip(self):
        self.check_roles('list_slider_tooltip')

    def test_dialog_chips_fab(self):
        self.check_roles('dialog_chips_fab')

    def check_roles(self, family):
        result = subprocess.run(
            ['node', f'tests/ordinary_{family}_probe.mjs'], cwd=ROOT,
            capture_output=True, text=True, timeout=240)
        self.assertEqual(result.returncode, 0, (result.stdout + result.stderr)[-4000:])
