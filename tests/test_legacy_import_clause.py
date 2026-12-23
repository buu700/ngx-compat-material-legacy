# Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT.
"""Exercise legacy import handling in both published migration entry points."""
from pathlib import Path
import subprocess
import unittest


class LegacyImportClauseTests(unittest.TestCase):
    def test_schematic_and_cli(self):
        subprocess.run(
            ['node', '--test', 'tests/migration/legacy-import-clause.test.cjs'],
            cwd=Path(__file__).resolve().parents[1],
            check=True,
            timeout=60,
        )
