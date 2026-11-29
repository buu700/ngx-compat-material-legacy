"""Movable run closure. The producing machine path is not an input."""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from archive_run_closure import ClosureError, check_closure, write_closure


def _sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _write(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)


class ClosureTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix='rc-closure-')
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name) / 'origin'
        self.library = b'library-bytes-a'
        self.cli = b'cli-bytes'
        self.execution = b'{"schema_version":1}\n'
        self.pack_exec = b'{"status":"completed"}\n'
        self.observation = b'{"case":"api"}\n'
        self._populate(self.root)

    def _populate(self, root: Path) -> None:
        library = _sha(self.library)
        cli = _sha(self.cli)
        execution = _sha(self.execution)
        pack_exec = _sha(self.pack_exec)
        observation = _sha(self.observation)
        _write(root / 'ngx-compat-material-legacy-22.0.0-rc.0.tgz', self.library)
        _write(root / 'inputs/migrate-cli.tgz', self.cli)
        _write(root / 'execution-record.json', self.execution)
        _write(root / 'pack-execution.json', self.pack_exec)
        _write(root / 'pack-meta.json', json.dumps({'tarball': 'ngx-compat-material-legacy-22.0.0-rc.0.tgz'}).encode() + b'\n')
        _write(root / 'evidence/api-completeness/invocation/api-observations.json', self.observation)
        report = {
            'outputs': [{
                'path': 'evidence/api-completeness/invocation/api-observations.json',
                'sha256': observation,
                'bytes': len(self.observation),
            }],
        }
        _write(root / 'reports/api-completeness.json', json.dumps(report).encode() + b'\n')
        run = {
            'run_id': 'verify-main-test',
            'artifacts': [
                {'id': 'library', 'path': 'ngx-compat-material-legacy-22.0.0-rc.0.tgz', 'sha256': library, 'bytes': len(self.library)},
                {'id': 'migrate-cli', 'path': 'inputs/migrate-cli.tgz', 'sha256': cli, 'bytes': len(self.cli)},
            ],
            'execution_record': {'path': 'execution-record.json', 'sha256': execution, 'bytes': len(self.execution)},
            'pack_execution': {'path': 'pack-execution.json', 'sha256': pack_exec, 'bytes': len(self.pack_exec)},
            'pack_metadata': {'path': 'pack-meta.json', 'sha256': _sha((root / 'pack-meta.json').read_bytes()), 'bytes': (root / 'pack-meta.json').stat().st_size},
            'expected_matrix': {'path': 'compatibility/rc/matrices/full-verify.json', 'sha256': _sha(b'matrix-v1\n')},
        }
        _write(root / 'run.json', json.dumps(run).encode() + b'\n')
        summary = {
            'run_id': 'verify-main-test',
            'out': '/tmp/this-machine-does-not-exist/artifacts/main/closure',
            'completeness': {'automatic_product_result': 'incomplete', 'validated_files': [
                {'root': 'run', 'path': 'run.json', 'sha256': _sha((root / 'run.json').read_bytes()), 'bytes': (root / 'run.json').stat().st_size},
                {'root': 'run', 'path': 'reports/api-completeness.json', 'sha256': _sha((root / 'reports/api-completeness.json').read_bytes()), 'bytes': (root / 'reports/api-completeness.json').stat().st_size},
            ]},
        }
        _write(root / 'verify-summary.json', json.dumps(summary).encode() + b'\n')

    def test_moved_failed_run_rechecks_without_the_origin_path(self):
        write_closure(self.root)
        moved = Path(self.temp.name) / 'rehydrated'
        shutil.copytree(self.root, moved)
        self.assertFalse(Path('/tmp/this-machine-does-not-exist/artifacts/main/closure').exists())
        index = check_closure(moved)
        self.assertEqual(index['run_id'], 'verify-main-test')
        listed = {item['path'] for item in index['files']}
        for name in (
            'run.json', 'pack-execution.json', 'pack-meta.json', 'execution-record.json',
            'inputs/migrate-cli.tgz', 'ngx-compat-material-legacy-22.0.0-rc.0.tgz',
            'reports/api-completeness.json', 'evidence/api-completeness/invocation/api-observations.json',
        ):
            self.assertIn(name, listed)

    def test_missing_manifest_fails(self):
        write_closure(self.root)
        moved = Path(self.temp.name) / 'missing'
        shutil.copytree(self.root, moved)
        (moved / 'execution-record.json').unlink()
        with self.assertRaises(ClosureError) as caught:
            check_closure(moved)
        self.assertIn('execution-record.json', str(caught.exception))

    def test_bytes_from_another_run_are_rejected(self):
        write_closure(self.root)
        other = b'library-bytes-from-another-run'
        self.assertNotEqual(other, self.library)
        (self.root / 'ngx-compat-material-legacy-22.0.0-rc.0.tgz').write_bytes(other)
        with self.assertRaises(ClosureError) as caught:
            check_closure(self.root)
        self.assertIn('hash mismatch', str(caught.exception))

    def seal_fixture(self):
        run_path = self.root / 'run.json'
        draft_bytes = run_path.read_bytes()
        run = json.loads(draft_bytes)
        summary_path = self.root / 'verify-summary.json'
        summary = json.loads(summary_path.read_bytes())
        digest = _sha(draft_bytes)
        summary['completeness'].update(automatic_product_result='pass', validated_manifest_sha256=digest)
        _write(summary_path, json.dumps(summary).encode() + b'\n')
        run.update(stage='sealed', preseal_manifest_sha256=digest,
                   evidence_files=[summary['completeness']['validated_files'][1]])
        sealed = json.dumps(run).encode() + b'\n'
        _write(run_path, sealed)
        _write(self.root / 'run.json.sha256', f'{_sha(sealed)}  run.json\n'.encode())

    def test_moved_sealed_run_preserves_the_draft_evaluation_and_final_digest(self):
        self.seal_fixture()
        write_closure(self.root)
        moved = Path(self.temp.name) / 'sealed'
        shutil.copytree(self.root, moved)
        index = check_closure(moved)
        self.assertIn('run.json.sha256', {item['path'] for item in index['files']})

    def test_sealed_archive_requires_the_evaluated_draft_identity(self):
        self.seal_fixture()
        summary = self.root / 'verify-summary.json'
        record = json.loads(summary.read_bytes())
        record['completeness']['validated_files'][0]['sha256'] = '0' * 64
        _write(summary, json.dumps(record).encode() + b'\n')
        with self.assertRaisesRegex(ClosureError, 'evaluated draft identity'):
            write_closure(self.root)

    def test_sealed_archive_rejects_a_stale_sidecar(self):
        self.seal_fixture()
        _write(self.root / 'run.json.sha256', b'stale\n')
        with self.assertRaisesRegex(ClosureError, 'does not match run.json.sha256'):
            write_closure(self.root)

    def test_source_matrix_must_match_when_a_checkout_is_supplied(self):
        write_closure(self.root)
        source = Path(self.temp.name) / 'source'
        matrix = source / 'compatibility/rc/matrices/full-verify.json'
        _write(matrix, b'matrix-v1\n')
        check_closure(self.root, source)
        matrix.write_bytes(b'matrix-v2\n')
        with self.assertRaises(ClosureError) as caught:
            check_closure(self.root, source)
        self.assertIn('matrix hash', str(caught.exception))

    def test_index_requires_each_file_identity(self):
        index = write_closure(self.root)
        path = self.root / 'closure-index.json'
        entry = next(row for row in index['files'] if row['path'] == 'inputs/migrate-cli.tgz')
        for field in ('sha256', 'bytes'):
            with self.subTest(field=field):
                original = entry.pop(field)
                path.write_text(json.dumps(index))
                with self.assertRaisesRegex(ClosureError, 'invalid file record'):
                    check_closure(self.root)
                entry[field] = original

    def test_index_identity_must_match_the_manifests(self):
        index = write_closure(self.root)
        path = self.root / 'closure-index.json'
        for field, value, message in (
                ('matrix', {}, 'matrix disagrees'), ('run_id', 'other-run', 'run identity disagrees')):
            with self.subTest(field=field):
                path.write_text(json.dumps({**index, field: value}))
                with self.assertRaisesRegex(ClosureError, message):
                    check_closure(self.root)

    def test_linked_archive_members_are_refused_even_with_identical_bytes(self):
        write_closure(self.root)
        member = self.root / 'inputs/migrate-cli.tgz'
        external = Path(self.temp.name) / 'unrelated.tgz'
        member.rename(external)
        member.hardlink_to(external)
        for action in (write_closure, check_closure):
            with self.subTest(action=action.__name__):
                with self.assertRaisesRegex(ClosureError, 'hard-linked file inputs/migrate-cli.tgz'):
                    action(self.root)

    def test_linked_existing_index_does_not_overwrite_another_file(self):
        external = Path(self.temp.name) / 'existing-index.json'
        external.write_text('unrelated file\n')
        (self.root / 'closure-index.json').hardlink_to(external)
        with self.assertRaisesRegex(ClosureError, 'hard-linked file closure-index.json'):
            write_closure(self.root)
        self.assertEqual(external.read_text(), 'unrelated file\n')

    def test_non_regular_extra_file_is_refused(self):
        write_closure(self.root)
        os.mkfifo(self.root / 'pending.log')
        for action in (write_closure, check_closure):
            with self.subTest(action=action.__name__):
                with self.assertRaisesRegex(ClosureError, 'non-regular or hard-linked file pending.log'):
                    action(self.root)

    def test_moved_archive_rejects_a_linked_evidence_directory(self):
        write_closure(self.root)
        external = Path(self.temp.name) / 'external-inputs'
        (self.root / 'inputs').rename(external)
        (self.root / 'inputs').symlink_to(external, target_is_directory=True)
        for action in (write_closure, check_closure):
            with self.subTest(action=action.__name__):
                with self.assertRaisesRegex(ClosureError, 'symlink inputs/migrate-cli.tgz'):
                    action(self.root)


if __name__ == '__main__':
    unittest.main()
