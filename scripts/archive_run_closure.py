#!/usr/bin/env python3
"""Index a verifier run and recheck it after the directory has moved.

Paths are relative to the directory on the command line. verify-summary.json
records the machine that produced the run in "out"; this tool never opens that
path. A failed run may still have a complete index. The index is not durable
storage beyond the CI artifact lifetime.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import stat
import sys
import tempfile
from pathlib import Path

INDEX_NAME = 'closure-index.json'
REQUIRED = (
    'run.json',
    'verify-summary.json',
    'pack-execution.json',
    'pack-meta.json',
    'execution-record.json',
)
REFUSED = {'node_modules', '.cache', '.git'}
SHA256 = re.compile(r'[0-9a-f]{64}\Z')


class ClosureError(Exception):
    pass


def _sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _load_json(path: Path):
    try:
        value = json.loads(path.read_bytes())
    except (OSError, UnicodeError, json.JSONDecodeError) as error:
        raise ClosureError(f'cannot read {path.name}: {error}') from error
    if not isinstance(value, dict):
        raise ClosureError(f'{path.name} must contain a JSON object')
    return value


def _path_parts(relative: str) -> list[str]:
    if not isinstance(relative, str) or '\\' in relative or '\0' in relative:
        raise ClosureError(f'invalid relative closure path: {relative!r}')
    parts = relative.split('/')
    if any(part in ('', '.', '..') or part in REFUSED for part in parts):
        raise ClosureError(f'invalid relative closure path: {relative!r}')
    return parts


def _closure_file(root: Path, relative: str) -> Path:
    parts = _path_parts(relative)
    path = root
    for position, part in enumerate(parts):
        path /= part
        try:
            info = path.lstat()
        except OSError as error:
            raise ClosureError(f'missing closure file {relative}') from error
        if stat.S_ISLNK(info.st_mode):
            raise ClosureError(f'refusing symlink {relative}')
        if position < len(parts) - 1 and not stat.S_ISDIR(info.st_mode):
            raise ClosureError(f'refusing non-directory path to {relative}')
    if not stat.S_ISREG(info.st_mode) or info.st_nlink != 1:
        raise ClosureError(f'refusing non-regular or hard-linked file {relative}')
    return path


def _relative_files(root: Path) -> list[dict]:
    def walk_error(error: OSError) -> None:
        raise ClosureError(f'cannot enumerate the run directory: {error}') from error

    files = []
    for dirpath, dirnames, filenames in os.walk(root, followlinks=False, onerror=walk_error):
        current = Path(dirpath)
        kept = []
        for name in sorted(dirnames):
            child = current / name
            if child.is_symlink():
                raise ClosureError(f'refusing symlink directory {child.relative_to(root).as_posix()}')
            if name in REFUSED:
                raise ClosureError(f'refusing to archive {child.relative_to(root).as_posix()}')
            kept.append(name)
        dirnames[:] = kept
        for name in sorted(filenames):
            path = current / name
            relative = path.relative_to(root).as_posix()
            path = _closure_file(root, relative)
            if relative == INDEX_NAME:
                continue
            data = path.read_bytes()
            files.append({'path': relative, 'sha256': _sha256(data), 'bytes': len(data)})
    return files


def _identity_paths(root: Path, run: dict, summary: dict) -> list[tuple[str, str | None, int | None]]:
    """Run-relative paths a present manifest says must exist, with optional recorded hashes."""
    required: list[tuple[str, str | None, int | None]] = [(name, None, None) for name in REQUIRED]
    run_path = root / 'run.json'
    preseal_digest = None
    if run.get('stage') == 'sealed':
        sidecar = _closure_file(root, 'run.json.sha256')
        expected = f'{_sha256(run_path.read_bytes())}  run.json\n'.encode()
        if sidecar.read_bytes() != expected:
            raise ClosureError('sealed run.json does not match run.json.sha256')
        required.append((sidecar.name, None, None))
        preseal_digest = run.get('preseal_manifest_sha256')
        if preseal_digest is not None and (
                not isinstance(preseal_digest, str) or not SHA256.fullmatch(preseal_digest)):
            raise ClosureError('invalid evaluated draft digest')
        for record in run.get('evidence_files') or []:
            if not isinstance(record, dict):
                raise ClosureError('invalid sealed evidence record')
            if record.get('root') == 'run':
                relative, digest, size = (record.get(key) for key in ('path', 'sha256', 'bytes'))
                if (not isinstance(relative, str) or not isinstance(digest, str)
                        or not SHA256.fullmatch(digest) or type(size) is not int or size <= 0):
                    raise ClosureError('invalid sealed run evidence identity')
                required.append((relative, digest, size))
    for key in ('execution_record', 'pack_execution', 'pack_metadata'):
        record = run.get(key)
        if isinstance(record, dict) and isinstance(record.get('path'), str):
            required.append((record['path'], record.get('sha256'), record.get('bytes')))
    for artifact in run.get('artifacts') or []:
        if isinstance(artifact, dict) and isinstance(artifact.get('path'), str):
            required.append((artifact['path'], artifact.get('sha256'), artifact.get('bytes')))
    meta = _load_json(_closure_file(root, 'pack-meta.json'))
    if isinstance(meta.get('tarball'), str):
        required.append((meta['tarball'], None, None))
    completeness = summary.get('completeness') or {}
    draft_records = []
    for record in completeness.get('validated_files') or []:
        if isinstance(record, dict) and record.get('root') == 'run' and isinstance(record.get('path'), str):
            if preseal_digest is not None and record['path'] == run_path.name:
                draft_records.append(record.get('sha256'))
            else:
                required.append((record['path'], record.get('sha256'), record.get('bytes')))
    if preseal_digest is not None and (
            completeness.get('automatic_product_result') != 'pass'
            or completeness.get('validated_manifest_sha256') != preseal_digest
            or draft_records != [preseal_digest]):
        raise ClosureError('sealed run does not match the evaluated draft identity')
    reports = root / 'reports'
    if reports.is_dir():
        for path in sorted(reports.glob('*.json')):
            report = _load_json(_closure_file(root, path.relative_to(root).as_posix()))
            for output in report.get('outputs') or []:
                if isinstance(output, dict) and isinstance(output.get('path'), str):
                    required.append((output['path'], output.get('sha256'), output.get('bytes')))
    return required


def _check_identity(root: Path, relative: str, sha256: str | None, size: int | None) -> None:
    path = _closure_file(root, relative)
    data = path.read_bytes()
    if isinstance(sha256, str) and _sha256(data) != sha256:
        raise ClosureError(f'hash mismatch {relative}: recorded bytes were not reused from another run')
    if isinstance(size, int) and size != len(data):
        raise ClosureError(f'byte mismatch {relative}')


def _run_metadata(root: Path) -> tuple[dict, dict, dict]:
    run = _load_json(_closure_file(root, 'run.json'))
    summary = _load_json(_closure_file(root, 'verify-summary.json'))
    run_id = run.get('run_id')
    if not isinstance(run_id, str) or not run_id or run_id != summary.get('run_id'):
        raise ClosureError('verify-summary run_id does not match run.json')
    matrix = run.get('expected_matrix')
    if not isinstance(matrix, dict) or not isinstance(matrix.get('sha256'), str) or not SHA256.fullmatch(matrix['sha256']):
        raise ClosureError('run.json has no valid expected matrix identity')
    _path_parts(matrix.get('path'))
    return run, summary, {'path': matrix['path'], 'sha256': matrix['sha256']}


def write_closure(root: Path) -> dict:
    root = root.resolve()
    if not root.is_dir():
        raise ClosureError(f'missing run directory {root}')
    run, summary, matrix = _run_metadata(root)
    for relative, sha256, size in _identity_paths(root, run, summary):
        _check_identity(root, relative, sha256, size)
    index = {
        'schema_version': 1,
        'role': 'run closure index',
        'run_id': run.get('run_id'),
        'summary_run_id': summary.get('run_id'),
        'origin_ignored': True,
        'matrix': matrix,
        'files': _relative_files(root),
        'limitations': [
            'Does not open verify-summary out. Rehydration uses the directory it is given.',
            'A complete index of a failed run is still a failed run.',
            'GitHub artifact retention is not durable engineering-admission storage.',
        ],
    }
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=root, delete=False) as stream:
            temporary = Path(stream.name)
            stream.write(json.dumps(index, indent=2) + '\n')
        temporary.replace(root / INDEX_NAME)
    except OSError as error:
        raise ClosureError(f'cannot write {INDEX_NAME}: {error}') from error
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)
    return index


def check_closure(root: Path, source: Path | None = None) -> dict:
    root = root.resolve()
    index_path = _closure_file(root, INDEX_NAME)
    index = _load_json(index_path)
    if type(index.get('schema_version')) is not int or index['schema_version'] != 1 or index.get('origin_ignored') is not True:
        raise ClosureError('closure index is not a movable run index')
    run, summary, matrix = _run_metadata(root)
    if index.get('run_id') != run['run_id'] or index.get('summary_run_id') != summary['run_id']:
        raise ClosureError('closure index run identity disagrees with its manifests')
    if index.get('matrix') != matrix:
        raise ClosureError('closure index matrix disagrees with run.json')
    records = index.get('files')
    if not isinstance(records, list) or not records:
        raise ClosureError('closure index has no file inventory')
    listed = {}
    for record in records:
        if (not isinstance(record, dict) or not isinstance(record.get('path'), str)
                or not isinstance(record.get('sha256'), str) or not SHA256.fullmatch(record['sha256'])
                or type(record.get('bytes')) is not int or record['bytes'] < 0):
            raise ClosureError('closure index has an invalid file record')
        relative = record['path']
        if relative in listed:
            raise ClosureError(f'duplicate closure path {relative}')
        _check_identity(root, relative, record.get('sha256'), record.get('bytes'))
        listed[relative] = record
    for name in REQUIRED:
        if name not in listed:
            raise ClosureError(f'missing closure file {name}')
    present = {item['path'] for item in _relative_files(root)}
    extra = sorted(present - set(listed))
    missing = sorted(set(listed) - present)
    if extra or missing:
        raise ClosureError(f'closure files diverged extra={extra[:8]} missing={missing[:8]}')
    for relative, sha256, size in _identity_paths(root, run, summary):
        _check_identity(root, relative, sha256, size)
    if 'out' not in summary:
        raise ClosureError('verify-summary has no origin field to ignore')
    if source is not None:
        candidate = _closure_file(source.resolve(), matrix['path'])
        data = candidate.read_bytes()
        if _sha256(data) != matrix['sha256']:
            raise ClosureError(f'matrix hash does not match this source checkout: {matrix["path"]}')
    return index


def main(argv: list[str]) -> int:
    if len(argv) not in (2, 4) or argv[0] not in ('--write', '--check'):
        print('usage: archive_run_closure.py --write <run-dir> | --check <run-dir> [--source <checkout>]', file=sys.stderr)
        return 2
    root = Path(argv[1])
    source = None
    if len(argv) == 4:
        if argv[0] != '--check' or argv[2] != '--source':
            print('usage: archive_run_closure.py --check <run-dir> --source <checkout>', file=sys.stderr)
            return 2
        source = Path(argv[3])
    try:
        index = write_closure(root) if argv[0] == '--write' else check_closure(root, source)
    except ClosureError as error:
        print(f'closure: {error}', file=sys.stderr)
        return 2
    print(f"closure: {index['run_id']} files={len(index['files'])}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main(sys.argv[1:]))
