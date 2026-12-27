# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Source-only controls for the direct consumers of the Select V8 helpers."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
import current_sass_source as consumer

MAIN = json.loads((ROOT / 'projects/ngx-material-legacy/package.json').read_text())['version'].startswith('22.')
HELPER = 'scripts/select_dialog_finite_source_successor_v8.py'
PARENT = '2ad38ba1a89a869649eec6c6b993dc896f1fde25'
COMMIT = 'e85cda5dc049d1ffc20ed1d7d18ae40729e68d77'


@unittest.skipUnless(MAIN, 'main-only finite successor')
class SelectV8ConsumerBindingsTest(unittest.TestCase):
    def test_javascript_consumers(self):
        child = subprocess.run(['node', 'tests/select_v8_consumer_binding_probe.mjs'], cwd=ROOT,
                               capture_output=True, text=True, timeout=180)
        self.assertEqual(child.returncode, 0, (child.stdout + child.stderr)[-7000:])
        self.assertIn('PASS: Select V8 JavaScript consumer bindings', child.stdout)

    def test_python_records_both_versions(self):
        self.assertEqual(consumer.SELECT_V8_PRIOR, dict(path=HELPER,
            sha256='aa88cd92172daa59fc6790675b322047616b2e73c63f50c269b6084751146291', bytes=31013))
        self.assertEqual(consumer.SELECT_V8, dict(path=HELPER,
            sha256='cc1e62a103d6355d79cb8f0c0ae23df069234562a804c4ff3923600d6e484322', bytes=32590))
        self.assertEqual((consumer.SELECT_V8_PARENT, consumer.SELECT_V8_COMMIT), (PARENT, COMMIT))
        consumer._assert_select_v8_history(ROOT)
        product = consumer._verified_helper(ROOT, HELPER, consumer.SELECT_V8['sha256'], 'SelectDialogFiniteSourceV8')
        product(ROOT, line='main').assert_physical()

    def test_python_reader_pins_current_javascript(self):
        raw = (ROOT / consumer.SOURCE_JS['path']).read_bytes()
        pin = "sha256='%s', bytes=%d)" % (hashlib.sha256(raw).hexdigest(), len(raw))
        self.assertEqual((ROOT / consumer.SELF).read_text().count(pin), 1)

    def test_python_history_controls(self):
        with tempfile.TemporaryDirectory(prefix='select-v8-consumer-') as tmp:
            root = Path(tmp) / 'repo'
            subprocess.check_call(['git', 'clone', '-q', '--shared', '--no-checkout', str(ROOT), str(root)])
            env = dict(os.environ, GIT_INDEX_FILE=str(root / '.git/control-index'),
                       GIT_AUTHOR_NAME='fixture', GIT_AUTHOR_EMAIL='fixture@invalid',
                       GIT_COMMITTER_NAME='fixture', GIT_COMMITTER_EMAIL='fixture@invalid')
            def git(*args, **options):
                return subprocess.check_output(['git', *args], cwd=root, env=env, **options).decode().strip()
            def at(revision):
                git('update-ref', '--no-deref', 'HEAD', revision)
            head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
            at(head)
            target = root / HELPER
            target.parent.mkdir()
            saved = (ROOT / HELPER).read_bytes()
            old = subprocess.check_output(['git', 'show', PARENT + ':' + HELPER], cwd=ROOT)
            target.write_bytes(saved)
            consumer._assert_select_v8_history(root)

            # The predecessor is retained as history, never accepted as the current helper.
            for changed in (old, saved + b'\n'):
                target.write_bytes(changed)
                with self.assertRaisesRegex(AssertionError, 'changed source executable'):
                    consumer._assert_select_v8_history(root)
            target.write_bytes(saved)

            # A checkout that lacks the recorded commit is rejected.
            at(PARENT)
            with self.assertRaises(subprocess.CalledProcessError) as missing:
                consumer._assert_select_v8_history(root)
            self.assertIn('merge-base', missing.exception.cmd)

            # So is one with a later, unrecorded change to the helper.
            git('read-tree', head)
            blob = git('hash-object', '-w', '--stdin', input=saved + b'\n')
            git('update-index', '--cacheinfo', '100644,' + blob + ',' + HELPER)
            at(git('commit-tree', git('write-tree'), '-p', head, '-m', 'fixture'))
            with self.assertRaisesRegex(AssertionError, 'unrecorded select source successor'):
                consumer._assert_select_v8_history(root)
            at(head)
            consumer._assert_select_v8_history(root)


if __name__ == '__main__':
    unittest.main()
