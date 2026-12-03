# @license
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by an MIT-style license that can be
# found in the LICENSE file at https://angular.io/license
"""Historical replay cannot silently replace altered current source subjects."""
import json
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]


def assert_current_replay(test, root, *, env=None):
    # All 97 controls hash the full source graph repeatedly. The retained
    # integration fixture took 205 seconds on a shared host.
    result = subprocess.run(['node', 'tests/historical_source_replay_probe.mjs'],
                            cwd=root, env=env, capture_output=True, text=True, timeout=600)
    test.assertEqual(result.returncode, 0, (result.stdout + result.stderr)[-8000:])
    report = json.loads(result.stdout.strip().splitlines()[-1])
    test.assertEqual(report['controls'], 97)
    registry = root / 'compatibility/rc/historical-source-replay-inputs.json'
    frame = json.loads(registry.read_bytes())['current_frame']['commit']
    members = subprocess.check_output(['git', '--no-replace-objects', 'ls-tree', '-rz', frame,
                                       '--', 'projects/ngx-material-legacy'], cwd=root, env=env)
    test.assertEqual(report['current_product_members'], len(members.split(b'\0')) - 1)
    test.assertEqual(report['historical_probes_executed'], 0)
    test.assertFalse(report['actual_current_native_or_packed_qualified'])


class HistoricalSourceReplayTests(unittest.TestCase):
    def test_current_graph_and_exact_reference_corruption_controls(self):
        assert_current_replay(self, ROOT)
