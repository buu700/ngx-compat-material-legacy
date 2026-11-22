# @license
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by an MIT-style license that can be
# found in the LICENSE file at https://angular.io/license
"""Whole tab header replay with genuine public render/zone hooks and explicit protocols."""
import json
import os
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1]


class TabHeaderRenderRuntimeTests(unittest.TestCase):
    def test_initial_alignment_and_pending_render_cleanup(self):
        command = ['node', '--max-old-space-size=512', 'tests/tab_header_render_runtime_probe.mjs']
        if os.environ.get('CLOSEOUT_TAB_HEADER_RENDER_REPORT'):
            command.append(os.environ['CLOSEOUT_TAB_HEADER_RENDER_REPORT'])
        result = subprocess.run(command, cwd=ROOT, capture_output=True, text=True, timeout=120)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        report = json.loads(result.stdout)
        self.assertEqual(report['subjects'], 10)
        self.assertEqual(report['line'], 'main')
        # The motion resolver adds one control in each of the eight current peer cases.
        self.assertEqual(report['mutation_rejections'], 50)
        self.assertFalse(report['native_executed'])
        self.assertFalse(report['actual_legacy_instances_qualified'])
