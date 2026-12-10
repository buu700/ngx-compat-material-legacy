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
AUDIT_CHECKS = {'dependency-eligibility', 'upstream-audit-disposition'}


def read_json(path):
    return json.loads(path.read_bytes())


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
        case.env['SYNTHETIC_FAIL'] = 'scripts/check-dependency-eligibility.py'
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

        audited = case.root/'artifacts/audited'
        audit = subprocess.run([*command,'--audit','--run',str(case.out/'run.json'),'--out',str(audited)], **options)
        self.assertEqual(audit.returncode, 2, audit.stdout+audit.stderr)
        self.assertTrue((audited/'closure-index.json').is_file(), audit.stdout+audit.stderr)
        self.assertEqual({name: (case.out/name).read_bytes() for name in names}, original)
        combined = read_json(audited/'execution-record.json')
        self.assertEqual(combined['binding'], product['binding'])
        self.assertEqual(combined['process_results']['dependency-eligibility'], 7)
        self.assertEqual(set(combined['invocation_ids'])-product['invocation_ids'].keys(), AUDIT_CHECKS)
        for check, invocation in product['invocation_ids'].items():
            self.assertEqual(combined['invocation_ids'][check], invocation)
        self.assertEqual((audited/'pack-execution.json').read_bytes(), (case.out/'pack-execution.json').read_bytes())
        self.assertEqual(read_json(audited/'verify-summary.json')['audit_result'], 'incomplete')

    @unittest.skipUnless(shutil.which('node') and shutil.which('git'), 'Node and Git are needed')
    def test_complete_product_evidence_still_requires_audit_to_seal(self):
        case = self.fixture(fixtures.FullSealerTests, 'test_full_seal_requires_caller_matrix_identity')
        subject = case.f
        for check in AUDIT_CHECKS:
            (subject.run_dir/'reports'/f'{check}.json').unlink()
            del subject.exits[check], subject.invocations[check]
        case.save_record()
        spec = spec_from_file_location('rc_product_test', ROOT/ENTRY)
        cli = module_from_spec(spec)
        spec.loader.exec_module(cli)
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


if __name__ == '__main__':
    unittest.main()
