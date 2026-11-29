# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Private checkouts for source controls bound to a historical Git tree."""
from contextlib import contextmanager
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory


@contextmanager
def retained_source_checkout(root, commit, tree):
    git_env = {name: value for name, value in os.environ.items() if not name.startswith('GIT_')}
    git_env.update(GIT_CONFIG_GLOBAL='/dev/null', GIT_CONFIG_SYSTEM='/dev/null',
                   GIT_NO_LAZY_FETCH='1', GIT_NO_REPLACE_OBJECTS='1', GIT_TERMINAL_PROMPT='0')

    def git(cwd, *args):
        return subprocess.check_output(['git', '--no-replace-objects', '-c', 'core.hooksPath=/dev/null', *args],
                                       cwd=cwd, env=git_env, text=True, stderr=subprocess.PIPE, timeout=60).strip()

    git(root, 'merge-base', '--is-ancestor', commit, 'HEAD')
    with TemporaryDirectory(prefix='retained-source-review-') as directory:
        checkout = Path(directory) / 'repo'
        git(root, 'clone', '--quiet', '--shared', '--no-checkout', '--', str(root), str(checkout))
        git(checkout, 'switch', '--quiet', '--detach', commit)
        if git(checkout, 'rev-parse', 'HEAD', 'HEAD^{tree}').splitlines() != [commit, tree]:
            raise AssertionError('Unexpected commit or tree for the retained source review')
        (checkout / 'node_modules').symlink_to((root / 'node_modules').resolve(strict=True), target_is_directory=True)
        yield checkout
