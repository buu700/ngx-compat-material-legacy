# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Exercise both Form Field source readers against exact and mismatched Git histories."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
NODE = shutil.which('node')
JS = 'scripts/current-main-form-field-peer-state-source.mjs'
PY = 'scripts/current_main_form_field_peer_state_source.py'
PEER_PACKET = 'compatibility/rc/current-main-form-field-peer-state-source-v1.json'
LABEL_PACKET = 'compatibility/rc/current-main-form-field-label-lifetime-source-v1.json'
FIELD = 'projects/ngx-material-legacy/legacy-form-field/form-field.ts'
TEMPLATE = 'projects/ngx-material-legacy/legacy-form-field/form-field.html'
MEMBERS = (JS, PY, PEER_PACKET, LABEL_PACKET, FIELD, TEMPLATE,
           'scripts/upstream-packed-run-evidence.mjs', 'scripts/packed-consumer-evidence.mjs')
PEER_COMMIT = 'fb4395c867538ab9bbe01c4b7eaf00b77008d49a'
LABEL_COMMIT = 'ddc0f75cf2fcd47845529cb29b39e7b6d9225177'
CONTROL_PARENT = '656409dc465f24ab15d09149ddf6480b78b25254'
CONTROL_COMMIT = '21fc54a5bad48d416edd8bfbbae4f1c92088ee77'
CONTROL_REF = {'path': FIELD, 'bytes': 30233,
               'sha256': 'baf35eff18c74ab8e66b5ee19ef446394b24093d248db5888d042e8ce4dc6687'}
JS_CODE = """
const {currentMainFormFieldPeerStateSource: read} = await import('./%s');
const source = read(process.cwd());
const paths = process.argv.slice(1);
console.log(JSON.stringify({bound: source.bound,
  transitions: Object.fromEntries(paths.map(path => [path, source.getTransition(path)])),
  current: source.getCurrent(paths[0])}));
""" % JS
PY_CODE = """
import json, sys
sys.path.insert(0, 'scripts')
from current_main_form_field_peer_state_source import current_main_form_field_peer_state_source as read
bound, transitions = read('.')
print(json.dumps({'bound': bound, 'transitions': transitions}))
"""


class FormFieldPeerStateSource(unittest.TestCase):
    def setUp(self):
        self.assertIsNotNone(NODE, 'Run in the pinned workspace Node environment')
        temporary = tempfile.TemporaryDirectory(prefix='form-field-peer-source-')
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name) / 'repo'
        self.env = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
        self.env.update(GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                        GIT_NO_LAZY_FETCH='1', GIT_TERMINAL_PROMPT='0',
                        GIT_AUTHOR_NAME='fixture', GIT_AUTHOR_EMAIL='fixture@example.invalid',
                        GIT_COMMITTER_NAME='fixture', GIT_COMMITTER_EMAIL='fixture@example.invalid')
        subprocess.run(['git', 'clone', '--shared', '--quiet', '--no-checkout', str(ROOT), str(self.root)],
                       check=True, env=self.env)
        for path in MEMBERS:
            self.write(path, (ROOT / path).read_bytes())

    def git(self, *args, data=None):
        return subprocess.run(['git', *args], cwd=self.root, env=self.env, input=data,
                              check=True, stdout=subprocess.PIPE).stdout

    def write(self, path, data):
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)

    def set_head(self, commit):
        self.git('update-ref', '--no-deref', 'HEAD', commit)

    def commit_field(self, parent, data):
        """Create a disposable fixture commit that changes only form-field.ts."""
        blob = self.git('hash-object', '-w', '--stdin', data=data).decode().strip()
        self.git('read-tree', parent)
        self.git('update-index', '--cacheinfo', '100644,' + blob + ',' + FIELD)
        tree = self.git('write-tree').decode().strip()
        return self.git('commit-tree', tree, '-p', parent, '-m', 'fixture').decode().strip()

    def run_js(self):
        return subprocess.run([NODE, '--input-type=module', '-e', JS_CODE, FIELD, TEMPLATE],
                              cwd=self.root, env=self.env, capture_output=True, text=True, timeout=60)

    def run_py(self):
        return subprocess.run([sys.executable, '-B', '-c', PY_CODE],
                              cwd=self.root, env=self.env, capture_output=True, text=True, timeout=60)

    def accepted(self):
        results = []
        for run in (self.run_js, self.run_py):
            result = run()
            self.assertEqual(result.returncode, 0, result.stderr)
            results.append(json.loads(result.stdout))
        return results

    def rejected(self, *runs):
        for run in runs or (self.run_js, self.run_py):
            result = run()
            self.assertNotEqual(result.returncode, 0, run.__name__)
            self.assertIn('AssertionError', result.stderr)

    def test_current_history_binds_the_control_successor(self):
        js, py = self.accepted()
        self.assertEqual(js['current'], CONTROL_REF)
        self.assertEqual(js['transitions'], py['transitions'])
        self.assertEqual(js['transitions'][FIELD]['after']['sha256'],
                         '7fe6a5df75c3b8e48a1d3fc81fb0dccd22af8cf215c14e66fe7fbb3b096d99aa')
        self.assertEqual([row['path'] for row in js['bound']],
                         [PEER_PACKET, JS, FIELD, TEMPLATE, LABEL_PACKET])
        self.assertEqual([row['path'] for row in py['bound']],
                         [PEER_PACKET, JS, PY, FIELD, TEMPLATE, LABEL_PACKET])
        self.assertEqual([row for row in py['bound'] if row['path'] != PY], js['bound'])

    def test_original_peer_history_without_the_label_packet_is_retained(self):
        self.set_head(PEER_COMMIT)
        self.write(FIELD, self.git('show', PEER_COMMIT + ':' + FIELD))
        (self.root / LABEL_PACKET).unlink()
        js, py = self.accepted()
        self.assertEqual(js['current'], js['transitions'][FIELD]['after'])
        self.assertEqual(js['transitions'], py['transitions'])

    def test_history_without_the_successor_is_rejected(self):
        for commit in (LABEL_COMMIT, CONTROL_PARENT):
            for source in (commit, CONTROL_COMMIT):
                with self.subTest(commit=commit, source=source):
                    self.set_head(commit)
                    self.write(FIELD, self.git('show', source + ':' + FIELD))
                    self.rejected()

    def test_same_bytes_from_another_commit_are_rejected(self):
        data = self.git('show', CONTROL_COMMIT + ':' + FIELD)
        self.set_head(self.commit_field(CONTROL_PARENT, data))
        self.rejected()

    def test_later_field_changes_are_rejected_even_after_a_revert(self):
        data = self.git('show', CONTROL_COMMIT + ':' + FIELD)
        head = self.git('rev-parse', 'HEAD').decode().strip()
        later = self.commit_field(head, data + b'// fixture change\n')
        self.set_head(later)
        self.write(FIELD, data + b'// fixture change\n')
        self.rejected()
        self.set_head(self.commit_field(later, data))
        self.write(FIELD, data)
        self.rejected()

    def test_other_physical_images_are_rejected(self):
        for data in (self.git('show', LABEL_COMMIT + ':' + FIELD),
                     self.git('show', CONTROL_COMMIT + ':' + FIELD) + b'\n'):
            with self.subTest(size=len(data)):
                self.write(FIELD, data)
                self.rejected()

    def test_changed_successor_constants_are_rejected(self):
        mutations = (
            (CONTROL_COMMIT, LABEL_COMMIT),
            (CONTROL_PARENT, LABEL_COMMIT),
            (CONTROL_REF['sha256'], '0' * 64),
            ('f74303f683d447702f5ce319cbe9584f2253f367', '0' * 40),
            ('30233', '30234'),
            ('15877', '15876'),
            ('markForCheck();\\n', 'detectChanges();\\n'),
            ('tests/form-field-control-replacement/run.mjs', 'tests/form-field-control-replacement/other.mjs'),
        )
        for path, run in ((JS, self.run_js), (PY, self.run_py)):
            original = (ROOT / path).read_text()
            for before, after in mutations:
                with self.subTest(path=path, before=before):
                    self.assertEqual(original.count(before), 1)
                    self.write(path, original.replace(before, after).encode())
                    self.rejected(run)
            self.write(path, original.encode())
        self.accepted()

    def test_python_reader_pins_the_exact_javascript_reader(self):
        _, py = self.accepted()
        raw = (ROOT / JS).read_bytes()
        self.assertIn({'path': JS, 'sha256': hashlib.sha256(raw).hexdigest(), 'bytes': len(raw)}, py['bound'])
        self.write(JS, raw + b'\n')
        self.rejected(self.run_py)


if __name__ == '__main__':
    unittest.main()
