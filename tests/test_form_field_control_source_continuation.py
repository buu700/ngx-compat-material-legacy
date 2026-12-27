# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Follow the Form Field control refresh through the retained Bidi and AfterViewChecked readers."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
NODE = shutil.which('node')
FIELD = 'projects/ngx-material-legacy/legacy-form-field/form-field.ts'
BIDI = 'scripts/prepare-bidi-physical-epoch.mjs'
RETIRED = 'scripts/form-field-retired-use.mjs'
PEER_COMMIT = 'fb4395c867538ab9bbe01c4b7eaf00b77008d49a'
LABEL_COMMIT = 'ddc0f75cf2fcd47845529cb29b39e7b6d9225177'
CONTROL_PARENT = '656409dc465f24ab15d09149ddf6480b78b25254'
CONTROL_COMMIT = '21fc54a5bad48d416edd8bfbbae4f1c92088ee77'
CONTROL_SHA256 = 'baf35eff18c74ab8e66b5ee19ef446394b24093d248db5888d042e8ce4dc6687'
BIDI_CODE = """
const {bidiProductSuccessors} = await import('./%s');
console.log(JSON.stringify(bidiProductSuccessors().filter(row => row.path === '%s')));
""" % (BIDI, FIELD)
RETIRED_CODE = """
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
const {qualifyFormFieldRetiredUse} = await import('./%s');
const path = '%s';
const sha256 = createHash('sha256').update(readFileSync(path)).digest('hex');
const current = {source_files: [{path, sha256}], symbol_uses: []};
console.log(JSON.stringify(qualifyFormFieldRetiredUse(
  {root: process.cwd(), current, readMember: member => readFileSync(member)})));
""" % (RETIRED, FIELD)


class FormFieldControlSourceContinuation(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if NODE is None:
            raise RuntimeError('Run in the pinned workspace Node environment')
        temporary = tempfile.TemporaryDirectory(prefix='form-field-control-source-')
        cls.addClassCleanup(temporary.cleanup)
        cls.root = Path(temporary.name) / 'repo'
        cls.env = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
        cls.env.update(GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                       GIT_NO_LAZY_FETCH='1', GIT_TERMINAL_PROMPT='0',
                       GIT_AUTHOR_NAME='fixture', GIT_AUTHOR_EMAIL='fixture@example.invalid',
                       GIT_COMMITTER_NAME='fixture', GIT_COMMITTER_EMAIL='fixture@example.invalid')
        subprocess.run(['git', 'clone', '--shared', '--quiet', '--no-checkout', str(ROOT), str(cls.root)],
                       check=True, env=cls.env)
        cls.head = cls.git('rev-parse', 'HEAD').decode().strip()
        # The readers need only maintained tools, packets and package source.
        cls.git('sparse-checkout', 'set', '--no-cone', '/scripts/', '/projects/ngx-material-legacy/',
                '/compatibility/rc/*.json', '/compatibility/rc/qualification/*.json',
                '/compatibility/f10/authored-use-reviews/')
        cls.git('checkout', '--quiet', '--detach', cls.head)

    @classmethod
    def git(cls, *args, data=None):
        return subprocess.run(['git', *args], cwd=cls.root, env=cls.env, input=data,
                              check=True, stdout=subprocess.PIPE).stdout

    def setUp(self):
        self.git('update-ref', '--no-deref', 'HEAD', self.head)
        for path in (BIDI, RETIRED, FIELD, 'scripts/current-main-form-field-peer-state-source.mjs'):
            shutil.copyfile(ROOT / path, self.root / path)

    def image(self, commit):
        return self.git('show', commit + ':' + FIELD)

    def write(self, data):
        (self.root / FIELD).write_bytes(data)

    def commit_field(self, parent, data):
        """Create a disposable fixture commit that changes only form-field.ts."""
        blob = self.git('hash-object', '-w', '--stdin', data=data).decode().strip()
        self.git('read-tree', parent)
        self.git('update-index', '--cacheinfo', '100644,' + blob + ',' + FIELD)
        tree = self.git('write-tree').decode().strip()
        return self.git('commit-tree', tree, '-p', parent, '-m', 'fixture').decode().strip()

    def run_code(self, code):
        return subprocess.run([NODE, '--input-type=module', '-e', code], cwd=self.root, env=self.env,
                              capture_output=True, text=True, timeout=60)

    def accepted(self, code):
        result = self.run_code(code)
        self.assertEqual(result.returncode, 0, result.stderr[-2000:])
        return json.loads(result.stdout)

    def rejected(self, *codes):
        for code in codes or (BIDI_CODE, RETIRED_CODE):
            result = self.run_code(code)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn('AssertionError', result.stderr)

    def test_bidi_successor_names_every_form_field_commit(self):
        row, = self.accepted(BIDI_CODE)
        self.assertEqual(row['commits'], [PEER_COMMIT, LABEL_COMMIT, CONTROL_COMMIT])
        self.assertEqual(row['before']['sha256'],
                         'e0fe0631a6adde57f515b82b43156d5da0ab0c2730872df5b792fc27dab14931')
        self.assertEqual(row['after'], {'path': FIELD, 'sha256': CONTROL_SHA256, 'bytes': 30233})

    def test_retirement_continues_to_the_control_refresh(self):
        result = self.accepted(RETIRED_CODE)
        self.assertEqual(result['retired'], {
            'file': 'legacy-form-field/form-field.ts', 'module': '@angular/core', 'symbol': 'AfterViewChecked',
            'candidate_source_sha256': CONTROL_SHA256, 'occurrences': []})
        self.assertEqual(result['original']['candidate_source_sha256'],
                         'a0ed827e6ac47802a886d87ab1c1c270c952c6a8fa45f65c5fdfc0f7472fabff')

    def test_other_physical_images_are_rejected(self):
        for data in (self.image(LABEL_COMMIT), self.image(CONTROL_COMMIT) + b'\n'):
            with self.subTest(size=len(data)):
                self.write(data)
                self.rejected()

    def test_same_bytes_from_another_commit_are_rejected(self):
        self.git('update-ref', '--no-deref', 'HEAD',
                 self.commit_field(CONTROL_PARENT, self.image(CONTROL_COMMIT)))
        self.rejected()

    def test_later_field_changes_are_rejected_even_after_a_revert(self):
        data = self.image(CONTROL_COMMIT)
        later = self.commit_field(self.head, data + b'// fixture change\n')
        self.git('update-ref', '--no-deref', 'HEAD', self.commit_field(later, data))
        self.rejected()

    def test_changed_continuation_constants_are_rejected(self):
        for path, code, values in ((BIDI, BIDI_CODE, (CONTROL_COMMIT,)),
                                   (RETIRED, RETIRED_CODE, (CONTROL_COMMIT, CONTROL_PARENT, CONTROL_SHA256))):
            original = (ROOT / path).read_text()
            for value in values:
                with self.subTest(path=path, value=value):
                    self.assertEqual(original.count(value), 1)
                    (self.root / path).write_text(original.replace(value, '0' * len(value)))
                    self.rejected(code)
            (self.root / path).write_text(original)
            self.accepted(code)


if __name__ == '__main__':
    unittest.main()
