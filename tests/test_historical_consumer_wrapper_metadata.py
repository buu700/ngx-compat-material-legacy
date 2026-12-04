# @license
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
import json
from pathlib import Path
import subprocess
import sys
import unittest

from tests.retained_source_checkout import retained_source_checkout

ROOT = Path(__file__).resolve().parents[1]
WRAPPER_CHECKPOINT = 'f44ef6fc7c2fc26bcd8eef410040a981cd1900eb'
WRAPPER_TREE = '6d9669a0eda82dc8d5e564595bc519d707164063'


class HistoricalConsumerWrapperMetadataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.root = cls.enterClassContext(retained_source_checkout(ROOT, WRAPPER_CHECKPOINT, WRAPPER_TREE))

    def test_independent_exact_reconstruction(self):
        child = subprocess.run([sys.executable, 'tests/historical_consumer_wrapper_ledger_patch.py'], cwd=self.root,
                               capture_output=True, text=True, timeout=30)
        self.assertEqual(child.returncode, 0, child.stderr[-4000:])
        result = json.loads(child.stdout)
        self.assertEqual(result['metadata_entries'], 65)
        self.assertEqual(result['other_entries_preserved'], 1632)
        self.assertEqual(result['original_hunks_preserved'], 7770)

    def test_shared_owner_classification_and_rejections(self):
        child = subprocess.run(['node', 'tests/run_historical_consumer_wrapper_metadata.mjs', str(self.root)],
                               cwd=ROOT, capture_output=True, text=True, timeout=600)
        self.assertEqual(child.returncode, 0, child.stderr[-5000:])
        report = json.loads(child.stdout)
        self.assertEqual(report['metadata_positive_cases'], 3)
        self.assertEqual(report['rejection_controls'], 12)
        self.assertEqual(report['metadata_entries'], 65)
        self.assertFalse(report['actual_native_artifact_browser_floor_or_full_audit_qualified'])


if __name__ == '__main__':
    unittest.main()
