"""Complete slider-input patches cannot borrow legacy-source applicability."""
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# MIT-style license: see LICENSE.
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]


class SliderInputScopeTests(unittest.TestCase):
    def test_original_contexts_and_applicability_counterexamples(self):
        run = subprocess.run(['node', 'tests/upstream_slider_input_scope_probe.mjs'],
            cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)
        report = json.loads(run.stdout)
        self.assertEqual(report['reviewed_shas'], 3)
        self.assertEqual(report['full_changed_files'], 8)
        self.assertEqual(report['retained_original_contexts'], 8)
        package = json.loads((ROOT / 'projects/ngx-material-legacy/package.json').read_text())
        self.assertEqual(report['negative_controls'], 23 if package['version'].startswith('22.') else 20)
        self.assertFalse(report['native_iOS_browser_or_packed_qualified'])

    def test_shipped_checker_rejects_missing_public_guard_and_test_hunks(self):
        ledger = json.loads((ROOT / 'compatibility/f10/disposition-ledger/ledger.json').read_text())
        anchor = next(row for row in ledger['entries'] if row['sha'] == '776e530f7d9dbec0208f5f6302ad46db66a4da16')
        body = json.loads((ROOT / anchor['evidence_report']).read_text())
        subjects = [{'sha': row['sha']} for row in body['reviews']]
        selected = {row['sha'] for row in subjects}
        ledger['entries'] = [row for row in ledger['entries'] if row['sha'] in selected]
        self.assertEqual(len(ledger['entries']), 3)
        with tempfile.TemporaryDirectory(prefix='.slider-input-review-', dir=ROOT) as directory:
            temporary = Path(directory)
            seed = temporary / 'seed.json'
            seed.write_text(json.dumps({'commits': subjects, 'fixture_only': True}))
            candidate = temporary / 'ledger.json'
            candidate.write_text(json.dumps(ledger))
            command = ['node', 'scripts/check-upstream-audit-disposition.mjs', '--admission',
                       '--line', body['line'], '--seed', str(seed), '--ledger', str(candidate)]
            baseline_path = temporary / 'baseline.json'
            baseline = subprocess.run([*command, '--report', str(baseline_path)],
                                      cwd=ROOT, capture_output=True, text=True, timeout=120)
            self.assertIn(baseline.returncode, [0, 1], baseline.stderr)
            baseline_report = json.loads(baseline_path.read_text())
            self.assertEqual(baseline_report['evidence_failures'], [])
            body['reviews'][0]['paths'] = [p for p in body['reviews'][0]['paths']
                if not p.endswith('.spec.ts') and not p.startswith('tools/')]
            altered = temporary / 'altered.json'
            altered.write_text(json.dumps(body))
            for entry in ledger['entries']:
                entry['evidence_report'] = str(altered.relative_to(ROOT))
            candidate.write_text(json.dumps(ledger))
            observed_path = temporary / 'observed.json'
            run = subprocess.run([*command, '--report', str(observed_path)],
                                 cwd=ROOT, capture_output=True, text=True, timeout=120)
            self.assertEqual(run.returncode, 1)
            observed = json.loads(observed_path.read_text())
            # Only the first commit lost hunks; the two complete reviews remain valid.
            self.assertEqual(observed['missing_evidence'], baseline_report['missing_evidence'] + 1)
            self.assertEqual(observed['g11_claim'], 'not-passed')
