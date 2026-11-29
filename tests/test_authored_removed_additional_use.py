# @license
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by an MIT-style license that can be
# found in the LICENSE file at https://angular.io/license
"""A qualified live import removal cannot shrink the original audit roster."""
import json
import os
from pathlib import Path
import subprocess
import unittest
from tests.retained_source_checkout import retained_source_checkout

ROOT = Path(__file__).resolve().parents[1]
REVIEW_COMMIT = 'f116664caf4d078bead55434cc1170da15ee7ff5'
REVIEW_TREE = 'c7e274b2ad89c5109b4a469aad0d237a7ef651c4'

class AuthoredRemovedAdditionalUse(unittest.TestCase):
    def test_original_roster_retirement_and_actual_predicate_faults(self):
        command = ['node', 'tests/authored_removed_additional_use_probe.mjs']
        if os.environ.get('NGX_AUTHORED_REMOVED_DIAGNOSTIC'):
            command.append(str(Path(os.environ['NGX_AUTHORED_REMOVED_DIAGNOSTIC']).resolve()))
        with retained_source_checkout(ROOT, REVIEW_COMMIT, REVIEW_TREE) as archived:
            # The admission probe imports mutated modules from private copies.
            env = {**os.environ, 'NODE_PATH': str((ROOT / 'node_modules').resolve(strict=True))}
            child = subprocess.run(command, cwd=archived, env=env, capture_output=True, text=True, timeout=120)
        self.assertEqual(child.returncode, 0, (child.stdout + child.stderr)[-7000:])
        report = json.loads(child.stdout)
        self.assertEqual(report['current_live_uses'], 1964)
        self.assertEqual(report['live_additional_uses'], 314)
        self.assertEqual(report['retained_additional_obligations'], 315)
        self.assertEqual(report['retained_removed_obligations'], 1)
        self.assertTrue(report['positive_complete_validator_fixture'])
        self.assertGreaterEqual(report['admission_controls_rejected'], 25)
        self.assertEqual(report['late_changes_rejected'], 1)
        self.assertEqual(report['actual_admission_mutants_detected'], 2)
        self.assertTrue(report['supplied_candidate_metadata_cannot_shrink_original_roster'])
        self.assertFalse(report['synthetic_review_records_written_to_canonical_ledgers'])
        self.assertFalse(report['product_semantic_or_G11_qualification'])
if __name__ == '__main__':
    unittest.main()
