# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Finite source controls for eight M2 themes and the Menu template; no CSS claim."""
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
from current_sass_source import CurrentSassSource
import stepper_current_peer_source_v6 as v6
import stepper_current_peer_source_v7 as v7

BASE = '656409dc465f24ab15d09149ddf6480b78b25254'
OWNED = 'projects/ngx-material-legacy/'
THEMES = [OWNED + 'styles/' + path for path in (
    'button/_fab-theme.scss', 'chips/_chips-theme.scss', 'dialog/_dialog-theme.scss', 'list/_list-theme.scss',
    'menu/_menu-theme.scss', 'slider/_slider-theme.scss', 'tabs/_tabs-theme.scss', 'tooltip/_tooltip-theme.scss')]
MENU = OWNED + 'legacy-menu/menu.html'
MAIN = json.loads((ROOT / OWNED / 'package.json').read_text())['version'].startswith('22.')


def reference(path, raw):
    return dict(path=path, sha256=hashlib.sha256(raw).hexdigest(), bytes=len(raw))


def git_bytes(revision, path):
    return subprocess.check_output(['git', '--no-replace-objects', 'show', revision + ':' + path], cwd=ROOT)


def fixture(destination):
    """Copy exactly the files bound by the paired source readers, plus real peer packages."""
    javascript = ("import {createCurrentSassSource as create} from './scripts/current-sass-source.mjs';"
                  "console.log(JSON.stringify(create({root: process.cwd()}).bound));")
    rows = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', javascript], cwd=ROOT, timeout=60))
    # The JavaScript reader checks this frozen helper by digest without listing it as bound.
    helper = 'scripts/dialog-focus-finite-source-successor.mjs'
    rows.append(reference(helper, (ROOT / helper).read_bytes()))
    for row in rows + CurrentSassSource(ROOT).bound:
        if row['path'].startswith('node_modules/'): continue
        raw = (ROOT / row['path']).read_bytes()
        assert reference(row['path'], raw) == row
        target = destination / row['path']
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(raw)
    (destination / 'node_modules/@angular').mkdir(parents=True)
    for name in ('@angular/core', '@angular/material', '@angular/cdk', 'sass'):
        (destination / 'node_modules' / name).symlink_to((ROOT / 'node_modules' / name).resolve(), target_is_directory=True)
    git_dir = subprocess.check_output(['git', 'rev-parse', '--absolute-git-dir'], cwd=ROOT, text=True).strip()
    (destination / '.git').write_text('gitdir: ' + git_dir + '\n')


@unittest.skipUnless(MAIN, 'main-only finite successor')
class CurrentSassThemeSuccessorTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temporary = tempfile.TemporaryDirectory(prefix='ngx-current-sass-source-test-')
        cls.addClassCleanup(cls.temporary.cleanup)
        cls.root = Path(cls.temporary.name)
        fixture(cls.root)
        cls.source = CurrentSassSource(cls.root)
        cls.stepper = v7.StepperCurrentPeerSourceV4(cls.root)

    def test_recorded_rows_are_the_complete_change_since_the_base(self):
        changed = subprocess.check_output(['git', 'diff', '--name-only', '--no-renames', BASE, 'HEAD', '--',
                                           OWNED + '**.scss', OWNED + '**.html'], cwd=ROOT, text=True).split()
        self.assertEqual(sorted(changed), sorted(THEMES + [MENU]))
        self.assertEqual([row['path'] for row in v7.THEME_SUCCESSORS], THEMES)
        self.assertEqual([row['path'] for row in v7.RESOURCE_SUCCESSORS], [MENU])
        self.assertEqual([row['path'] for row in self.source.transitions][9:], THEMES)
        self.assertEqual(self.source.resource_transitions[-1]['path'], MENU)

    def test_old_rows_qualify_only_to_the_exact_physical_successor(self):
        for path in THEMES + [MENU]:
            with self.subTest(path=path):
                file = self.root / path
                saved, before = file.read_bytes(), git_bytes(BASE, path)
                current, prior = reference(path, saved), reference(path, before)
                self.assertNotEqual(prior, current)
                self.assertEqual(self.source.qualify(prior), current)
                self.assertEqual(self.source.qualify(current), current)
                self.assertEqual(self.source.assert_historical_source(path, before)['current_sha256'], current['sha256'])
                with self.assertRaises(AssertionError): self.source.assert_historical_source(path, saved)
                with self.assertRaises(AssertionError): self.source.qualify(dict(prior, bytes=prior['bytes'] + 1))
                with self.assertRaisesRegex(AssertionError, 'unknown owned source hash'):
                    self.source.qualify(dict(prior, sha256='0' * 64))
                for changed in (before, saved + b'\n'):
                    try:
                        file.write_bytes(changed)
                        for make in (v7.StepperCurrentPeerSourceV4, CurrentSassSource):
                            with self.assertRaisesRegex(AssertionError, 'changed Stepper source'): make(self.root)
                        with self.assertRaisesRegex(AssertionError, 'changed Stepper source'): self.stepper.assert_current()
                        with self.assertRaises(AssertionError): self.source.assert_current()
                    finally:
                        file.write_bytes(saved)
        self.stepper.assert_current()
        self.source.assert_current()

    def test_census_and_source_set_contain_the_exact_old_rows(self):
        inputs = json.loads((ROOT / 'compatibility/rc/current-sass-source-inputs-v2.json').read_bytes())
        load = lambda name: json.loads((ROOT / inputs[name]['path']).read_bytes())
        census = next(row for row in load('style_template_census')['lines'] if row['line'] == 'main')
        rows = {row['path']: row for row in census['non_target_owned_style_template_graph']}
        for path in THEMES + [MENU]:
            prior = reference(path, git_bytes(BASE, path))
            self.assertEqual({key: rows[path][key] for key in prior}, prior)
        historical = next(iter(load('historical_css_packet')['branches']['main']['source_sets'].values()))
        [current] = self.source.source_sets.values()
        successors = {row['path']: row['current'] for row in self.source.transitions}
        expected = [dict(row, **{key: successors[OWNED + row['path']][key] for key in ('sha256', 'bytes')})
                    if row['root'] == 0 and OWNED + row['path'] in successors else row for row in historical]
        self.assertEqual(current, expected)
        self.assertEqual(sum(OWNED + row['path'] in THEMES for row in current if row['root'] == 0), 8)
        self.assertFalse(any(OWNED + row['path'] == MENU for row in current if row['root'] == 0))

    def test_v6_is_retained_unchanged_and_never_current(self):
        for path in ('scripts/stepper_current_peer_source_v6.py', 'scripts/stepper-current-peer-source-v6.mjs'):
            self.assertEqual((ROOT / path).read_bytes(), git_bytes(BASE, path))
            self.assertIn(reference(path, git_bytes(BASE, path)), self.source.bound)
        with self.assertRaisesRegex(AssertionError, 'changed Stepper source .*_fab-theme'):
            v6.StepperCurrentPeerSourceV4(self.root)

    def test_exposed_continuation_is_a_copy(self):
        exposed = self.stepper.continuation
        exposed['theme_transitions'][0]['current']['sha256'] = '0' * 64
        self.assertNotEqual(self.stepper.continuation, exposed)

    def test_javascript_controls_and_concordance(self):
        child = subprocess.run(['node', 'tests/current_sass_theme_successor_probe.mjs', str(self.root),
                                json.dumps(dict(base=BASE, paths=THEMES + [MENU]))],
                               cwd=ROOT, capture_output=True, text=True, timeout=180)
        self.assertEqual(child.returncode, 0, child.stderr[-7000:])
        result = json.loads(child.stdout)
        self.assertEqual(result['transitions'], self.source.transitions)
        self.assertEqual(result['resource_transitions'], self.source.resource_transitions)
        self.assertEqual(result['source_sets'], self.source.source_sets)
        self.assertEqual(result['continuation'], self.stepper.continuation)

    def test_git_history_must_be_the_one_recorded_commit(self):
        javascript = ("import {createStepperCurrentPeerSourceV4 as create} from './scripts/stepper-current-peer-source-v7.mjs';"
                      "create({root: process.argv[1]});")
        with tempfile.TemporaryDirectory(prefix='ngx-theme-history-') as temporary:
            clone = Path(temporary) / 'repo'
            subprocess.check_call(['git', 'clone', '-q', '--shared', '--no-checkout', str(ROOT), str(clone)])
            env = dict(os.environ, GIT_INDEX_FILE=str(clone / '.git/control-index'),
                       GIT_AUTHOR_NAME='fixture', GIT_AUTHOR_EMAIL='fixture@invalid',
                       GIT_COMMITTER_NAME='fixture', GIT_COMMITTER_EMAIL='fixture@invalid')
            def git(*args, **options):
                return subprocess.check_output(['git', *args], cwd=clone, env=env, **options).decode().strip()
            def at(revision):
                git('update-ref', '--no-deref', 'HEAD', revision)
            for row in self.stepper.bound:
                target = clone / row['path']
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes((self.root / row['path']).read_bytes())
            # The JavaScript twin binds its own helper files.
            for name in ('stepper-sixth-source.mjs', 'stepper-current-peer-source-v4.mjs',
                         'stepper-current-peer-source-v6.mjs', 'stepper-current-peer-source-v7.mjs'):
                (clone / 'scripts' / name).write_bytes((ROOT / 'scripts' / name).read_bytes())
            def run_javascript():
                return subprocess.run(['node', '--input-type=module', '-e', javascript, str(clone)], cwd=ROOT,
                                      capture_output=True, text=True, timeout=60)
            head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip()
            at(head)
            v7.StepperCurrentPeerSourceV4(clone)
            self.assertEqual(run_javascript().returncode, 0)

            # Correct bytes do not substitute for the recorded commit.
            at(v7.THEME_SUCCESSORS[0]['parent'])
            with self.assertRaises(subprocess.CalledProcessError) as missing:
                v7.StepperCurrentPeerSourceV4(clone)
            self.assertIn('merge-base', missing.exception.cmd)
            self.assertIn('merge-base --is-ancestor', run_javascript().stderr)

            # A later commit to a theme or the template needs its own record.
            for path in (THEMES[0], MENU):
                git('read-tree', head)
                blob = git('hash-object', '-w', '--stdin', input=(self.root / path).read_bytes() + b'\n')
                git('update-index', '--cacheinfo', '100644,' + blob + ',' + path)
                at(git('commit-tree', git('write-tree'), '-p', head, '-m', 'fixture'))
                with self.assertRaisesRegex(AssertionError, 'unrecorded source successor ' + path):
                    v7.StepperCurrentPeerSourceV4(clone)
                self.assertIn('unrecorded source successor ' + path, run_javascript().stderr)
            at(head)
            v7.StepperCurrentPeerSourceV4(clone)


if __name__ == '__main__':
    unittest.main()
