# @license
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by an MIT-style license that can be
# found in the LICENSE file at https://angular.io/license
import json
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]


class HostedBrowserRuntimeReaderTests(unittest.TestCase):
    def test_both_readers_apply_every_exact_step(self):
        result = subprocess.run(['node', 'tests/hosted_browser_runtime_readers_probe.mjs'], cwd=ROOT,
                                capture_output=True, text=True, timeout=120)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual(json.loads(result.stdout)['result'], 'pass')


if __name__ == '__main__':
    unittest.main()
