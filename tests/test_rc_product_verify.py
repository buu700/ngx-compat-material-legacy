"""Exercise the split product and audit commands with synthetic release evidence."""

from importlib.util import module_from_spec, spec_from_file_location
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tomllib
import unittest
from unittest.mock import patch

import test_rc_run_writer_and_sealer as fixtures


ROOT = Path(__file__).resolve().parents[1]
ENTRY = Path('scripts/rc-product-verify.py')
AUDIT_CHECKS = {'dependency-eligibility', 'upstream-audit-disposition', 'source-contract-regressions'}


def read_json(path):
    return json.loads(path.read_bytes())


def load_product_cli():
    spec = spec_from_file_location('rc_product_test', ROOT/ENTRY)
    cli = module_from_spec(spec)
    spec.loader.exec_module(cli)
    return cli


class ProductAuditTests(unittest.TestCase):
    def fixture(self, case_type, method):
        case = case_type(method)
        self.addCleanup(case.doCleanups)
        case.setUp()
        return case

    def test_chainman_verify_uses_the_product_entry_point(self):
        tasks = tomllib.loads((ROOT/'chainman.toml').read_text())['tasks']
        self.assertEqual(tasks['verify']['commands'], [['python3', ENTRY.as_posix()]])
        self.assertIn(f'python3 {ENTRY.as_posix()} --audit "$@"', (ROOT/'justfile').read_text())

    @unittest.skipUnless(shutil.which('node') and shutil.which('git'), 'Node and Git are needed')
    def test_audit_failure_preserves_the_product_closure(self):
        case = self.fixture(fixtures.CoordinatorEntryTests, 'test_all_slice_children_zero_still_returns_incomplete')
        shutil.copy2(ROOT/ENTRY, case.root/ENTRY)
        subprocess.run(['git','add','--',ENTRY], cwd=case.root, check=True, capture_output=True)
        subprocess.run(['git','commit','-qm','Install synthetic product coordinator'], cwd=case.root,
                       check=True, capture_output=True)
        command = [sys.executable, '-B', ENTRY]
        options = dict(cwd=case.root, env=case.env, capture_output=True, text=True, timeout=45)
        verify = subprocess.run([*command,'--out',str(case.out),'--line','main'], **options)
        self.assertEqual(verify.returncode, 2, verify.stdout+verify.stderr)
        names = ('run.json','verify-summary.json','execution-record.json','closure-index.json')
        original = {name: (case.out/name).read_bytes() for name in names}
        product = json.loads(original['execution-record.json'])
        summary = json.loads(original['verify-summary.json'])
        self.assertEqual(set(summary['pending_audit_checks']), AUDIT_CHECKS)
        self.assertEqual(set(product['invocation_ids']), set(fixtures.acceptance.CHECK_CONTRACT)-AUDIT_CHECKS)
        self.assertTrue(AUDIT_CHECKS.isdisjoint(summary['completeness']['incomplete_checks']))

        for check in AUDIT_CHECKS:
            self.assertFalse((case.out/'reports'/f'{check}.json').exists())

        failures = {
            'dependency-eligibility': 'scripts/check-dependency-eligibility.py',
            'source-contract-regressions': 'scripts/check-source-contract-regressions.py',
        }
        for failed_check, script in failures.items():
            with self.subTest(failed_check=failed_check):
                case.env['SYNTHETIC_FAIL'] = script
                audited = case.root/'artifacts'/f'audited-{failed_check}'
                audit = subprocess.run([*command,'--audit','--run',str(case.out/'run.json'),'--out',str(audited)], **options)
                self.assertEqual(audit.returncode, 2, audit.stdout+audit.stderr)
                self.assertTrue((audited/'closure-index.json').is_file(), audit.stdout+audit.stderr)
                self.assertEqual({name: (case.out/name).read_bytes() for name in names}, original)
                combined = read_json(audited/'execution-record.json')
                self.assertEqual(combined['binding'], product['binding'])
                self.assertEqual(combined['process_results'][failed_check], 7)
                self.assertEqual(set(combined['invocation_ids'])-product['invocation_ids'].keys(), AUDIT_CHECKS)
                for check, invocation in product['invocation_ids'].items():
                    self.assertEqual(combined['invocation_ids'][check], invocation)
                self.assertEqual((audited/'pack-execution.json').read_bytes(), (case.out/'pack-execution.json').read_bytes())
                audited_summary = read_json(audited/'verify-summary.json')
                self.assertEqual(audited_summary['audit_result'], 'incomplete')
                self.assertIn(failed_check, audited_summary['failed_required'])
                self.assertTrue((audited/'reports'/'source-contract-regressions.json').is_file())

    @unittest.skipUnless(shutil.which('node') and shutil.which('git'), 'Node and Git are needed')
    def test_complete_product_evidence_still_requires_audit_to_seal(self):
        case = self.fixture(fixtures.FullSealerTests, 'test_full_seal_requires_caller_matrix_identity')
        subject = case.f
        for check in AUDIT_CHECKS:
            (subject.run_dir/'reports'/f'{check}.json').unlink()
            del subject.exits[check], subject.invocations[check]
        case.save_record()
        cli = load_product_cli()
        evidence = cli.coordinator.RunEvidence(subject.run,subject.run_dir,subject.matrix_sha)
        evidence.exit_codes.update(subject.exits)
        evidence.invocations.update(subject.invocations)
        with patch.object(cli.coordinator, 'ROOT', case.root):
            product = cli.evaluate_product_run(subject.run_path, evidence)
        self.assertEqual(product['automatic_product_result'], 'pass', product['incomplete_checks'])
        self.assertEqual(set(product['pending_audit_checks']), AUDIT_CHECKS)
        before = subject.run_path.read_bytes()
        sealed = case.seal()
        self.assertNotEqual(sealed.returncode, 0, sealed.stdout)
        for check in AUDIT_CHECKS:
            self.assertIn(check, sealed.stderr)
        self.assertEqual(subject.run_path.read_bytes(), before)

    @unittest.skipUnless(shutil.which('node') and shutil.which('git'), 'Node and Git are needed')
    def test_audit_restores_the_validated_typeahead_observation(self):
        case = self.fixture(fixtures.FullSealerTests, 'test_full_seal_requires_caller_matrix_identity')
        subject = case.f
        for check in AUDIT_CHECKS:
            (subject.run_dir / 'reports' / f'{check}.json').unlink()
            del subject.exits[check], subject.invocations[check]
        case.save_record()
        cli = load_product_cli()
        coordinator = cli.coordinator
        check = 'typeahead-execution'
        invocation = subject.invocations[check]
        observation = f'{fixtures.acceptance.assertion_directory(check, invocation)}/observation.json'
        output = next(record for record in subject.reports[check]['outputs'] if record['path'] == observation)
        expected = {'run_id': subject.run['run_id'], 'invocation_id': invocation, 'exit_code': 0, 'output': output}
        evidence = coordinator.RunEvidence(subject.run, subject.run_dir, subject.matrix_sha)
        evidence.invocations.update(subject.invocations)
        evidence.exit_codes.update(subject.exits)

        with patch.object(coordinator, 'ROOT', case.root), patch.object(coordinator, 'MATRIX_PATH', subject.matrix_path):
            completeness = cli.evaluate_product_run(subject.run_path, evidence)
            self.assertIn(check, completeness['complete_checks'], completeness['incomplete_checks'])
            summary_path = subject.run_dir / 'verify-summary.json'
            summary = {'run_id': subject.run['run_id'], 'out': str(subject.run_dir),
                       'completeness': completeness, 'pending_audit_checks': list(cli.RELEASE_AUDIT_CHECKS),
                       'implemented_ran': list(subject.invocations), 'results': {}, 'failed_required': []}
            fixtures.write_json(summary_path, summary)
            original = cli.write_closure(subject.run_dir)

            def audit_child(out_dir, run_id, line):
                self.assertEqual(coordinator.typeahead_execution_attestation(coordinator.ACTIVE_RUN), expected)
                self.assertEqual((out_dir / observation).read_bytes(), (subject.run_dir / observation).read_bytes())
                return {}

            with patch.object(cli, 'run_audit_checks', side_effect=audit_child) as audit:
                result = cli.audit_existing_run(['--run', str(subject.run_path), '--out', 'artifacts/audited'])
                self.assertEqual(result, 2)
                audit.assert_called_once()
            self.assertEqual(cli.check_closure(subject.run_dir, case.root), original)

            completeness['validated_reports'][check] = '0' * 64
            fixtures.write_json(summary_path, summary)
            cli.write_closure(subject.run_dir)
            with patch.object(cli, 'run_audit_checks') as audit:
                with self.assertRaisesRegex(cli.EvidenceError, 'Typeahead report differs from its verification summary'):
                    cli.audit_existing_run(['--run', str(subject.run_path), '--out', 'artifacts/rejected'])
                audit.assert_not_called()


if __name__ == '__main__':
    unittest.main()
