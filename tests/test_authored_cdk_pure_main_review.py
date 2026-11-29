# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by an MIT-style license in LICENSE.
"""Main-only finite pure CDK review must retain authenticated source provenance."""
from pathlib import Path
import subprocess
import unittest
from tests.retained_source_checkout import retained_source_checkout

ROOT = Path(__file__).resolve().parents[1]
REVIEW_COMMIT = '3cf626fd4dd66f231fb64e36d6fa63cbcb2ae14e'
REVIEW_TREE = '54dbe5acfb4a0460e1cefd0e0d68eb19daf48581'


class AuthoredCdkPureMainReviewTests(unittest.TestCase):
    def test_producer_and_mutation_controls(self):
        with retained_source_checkout(ROOT, REVIEW_COMMIT, REVIEW_TREE) as archived:
            result = subprocess.run(
                ['node', 'tests/authored_cdk_pure_main_review_probe.mjs'],
                cwd=archived, capture_output=True, text=True, timeout=90,
            )
        self.assertEqual(result.returncode, 0, (result.stderr or result.stdout)[-4800:])
        self.assertIn('"rows":70', result.stdout)
