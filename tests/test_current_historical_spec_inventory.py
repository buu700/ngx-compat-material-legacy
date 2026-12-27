# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Source-only check of the committed inventory sequence in both readers; no execution or admission claim."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import unittest
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import current_tool_matrix_source as source  # noqa: E402

INVENTORY = source.LIFECYCLE_SPEC_INVENTORY['path']
SPECS = [step['ref']['path'] for step in source.LIFECYCLE_SPECS]


def git(*args):
    return subprocess.check_output(['git', '--no-replace-objects', *args], cwd=ROOT)


class CurrentHistoricalSpecInventoryTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.before = git('show', source.PSEUDO_MOTION_INVENTORY_COMMIT + ':' + INVENTORY)

    def run_python(self, git=git):
        return source._lifecycle_spec_inventory(ROOT, git, self.before)

    def test_node_reader_and_shared_references(self):
        child = subprocess.run(['node', str(ROOT / 'tests/current_historical_spec_inventory_probe.mjs')],
                               cwd=ROOT, capture_output=True, text=True, timeout=120)
        self.assertEqual(child.returncode, 0, child.stderr)
        result = json.loads(child.stdout)
        self.assertEqual(result['after'], source.LIFECYCLE_SPEC_INVENTORY)
        refs = {ref['path']: ref for ref in result['sources']}
        for step in source.LIFECYCLE_SPECS:
            self.assertEqual(refs[step['ref']['path']], step['ref'])
        helper = (ROOT / source.SPEC_INVENTORY_HELPER['path']).read_bytes()
        self.assertEqual(source.SPEC_INVENTORY_HELPER['sha256'], hashlib.sha256(helper).hexdigest())
        self.assertEqual(source.SPEC_INVENTORY_HELPER['bytes'], len(helper))

    def test_python_reader_accepts_the_committed_sequence(self):
        self.assertEqual(self.run_python(), (ROOT / INVENTORY).read_bytes())
        select = git('show', source.SELECT_MODAL_INVENTORY_COMMIT + ':' + INVENTORY)
        self.assertEqual(source._lazy_menu_inventory(ROOT, git, select),
                         git('show', source.LAZY_MENU_TIMING_COMMIT + ':' + INVENTORY))

    def test_python_reader_rejects_changed_working_files(self):
        physical = source._physical
        for path in (INVENTORY, *SPECS):
            def changed(root, name, path=path):
                return physical(root, name) + (b'\n' if name == path else b'')
            with self.subTest(path=path), mock.patch.object(source, '_physical', changed):
                with self.assertRaises(AssertionError):
                    self.run_python()

    def test_python_reader_rejects_unregistered_history(self):
        for path in SPECS:
            def later(*args, path=path):
                return git(*args) + (b'0' * 40 + b'\n' if args[0] == 'log' and args[-1] == path else b'')

            def missing(*args, path=path):
                value = git(*args)
                if args[0] == 'log' and args[-1] == path:
                    return b''.join(value.splitlines(keepends=True)[:-1])
                return value
            for label, reader in (('later', later), ('missing', missing)):
                with self.subTest(path=path, case=label), self.assertRaises(AssertionError):
                    self.run_python(reader)

        def replaced(*args):
            if args == ('show', source.LIFECYCLE_SPEC_INVENTORY_COMMIT + ':' + INVENTORY):
                return self.before
            return git(*args)
        with self.assertRaises(AssertionError):
            self.run_python(replaced)


if __name__ == '__main__':
    unittest.main()
