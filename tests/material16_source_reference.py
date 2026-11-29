# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Provide the authenticated Material 16 reference to source signature tests."""
from contextlib import contextmanager
from io import BytesIO
from pathlib import Path
import subprocess
import tarfile
from tempfile import TemporaryDirectory

BASELINE_TAG = 'refs/tags/baseline/angular-components-16.2.x'
BASELINE_OBJECT = '80789dcc95e82e515f1e290f84ec3357db87fe17'


@contextmanager
def material16_source_reference(root):
    git = ['git', '--no-replace-objects']
    tag = subprocess.check_output([*git, 'rev-parse', '--verify', BASELINE_TAG],
                                  cwd=root, text=True, timeout=30).strip()
    if tag != BASELINE_OBJECT:
        raise AssertionError('Unexpected Material 16 baseline tag object')
    archived = subprocess.check_output([*git, 'archive', BASELINE_OBJECT, 'src/material'],
                                       cwd=root, timeout=60)
    with TemporaryDirectory(prefix='material16-signature-source-') as directory:
        with tarfile.open(fileobj=BytesIO(archived), mode='r:') as source:
            source.extractall(directory, filter='data')
        yield Path(directory) / 'src/material'
