# @license
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by an MIT-style license that can be
# found in the LICENSE file at https://angular.io/license
import json
from pathlib import Path
import subprocess
import unittest

from tests.retained_source_checkout import retained_source_checkout

ROOT = Path(__file__).resolve().parents[1]

class RadioBoundaryTests(unittest.TestCase):
    def test_genuine_subjects_and_rejection_controls(self):
        # Compare the two reviewed literal edits against their original source.
        with retained_source_checkout(
            ROOT,
            'de9ec75e67cd3852227bb8e5bef3334fbc15f816',
            '2e4616e2b38135b7a0fe31f1c08371c45bf5edf2',
        ) as checkout:
            result = subprocess.run(
                ['node', 'tests/radio_identity_namespace_probe.mjs'], cwd=checkout,
                text=True, capture_output=True,
            )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        observed = json.loads(result.stdout.strip().splitlines()[-1])
        for field, expected in {'subjects': 3, 'contexts': 9, 'positive': 3, 'negative': 6, 'owned_modules': 8, 'source_requalification_negatives': 4}.items():
            self.assertEqual(observed[field], expected, field)
