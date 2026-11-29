# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by an MIT-style license in LICENSE.
"""Exact main-only erased position type source review."""
from pathlib import Path
import subprocess
import unittest
from tests.retained_source_checkout import retained_source_checkout

ROOT = Path(__file__).resolve().parents[1]
REVIEW_COMMIT = '8e2c49b8e1ed39fbac29627aecf845da3ca2a9fd'
REVIEW_TREE = '460d95ac11fa4b8e3da10aae57dc06f7bea23181'


class AuthoredCdkPositionMainReviewTests(unittest.TestCase):
    def test_source_and_composition_controls(self):
        version = subprocess.check_output(['node', '--version'], text=True).strip()
        self.assertEqual(version, 'v' + (ROOT / '.node-version').read_text().strip())
        with retained_source_checkout(ROOT, REVIEW_COMMIT, REVIEW_TREE) as archived:
            validator = archived / 'scripts/authored-cdk-position-main-review-validator.mjs'
            original = validator.read_text()
            recorded_node = 'v' + (archived / '.node-version').read_text().strip()
            old_check = f"assert.equal(live.node,'{recorded_node}')"
            receipt_check = "for(const r of report.reviews){assert.equal(r.module"
            self.assertEqual(original.count(old_check), 1)
            self.assertEqual(original.count(receipt_check), 1)
            # The live replay runs on the pinned workspace Node. Keep checking
            # the archived receipt's own Node version and all semantic cases.
            validator.write_text(original.replace(old_check, 'assert.equal(live.node,process.version)')
                                 .replace(receipt_check, f"assert.equal(current.node,'{recorded_node}');\n {receipt_check}"))
            result = subprocess.run(['node', 'tests/authored_cdk_position_main_review_probe.mjs'],
                                    cwd=archived, capture_output=True, text=True, timeout=120)
        self.assertEqual(result.returncode, 0, (result.stderr or result.stdout)[-4800:])
        self.assertIn('"rows":7', result.stdout)
