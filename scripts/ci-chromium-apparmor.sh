#!/bin/bash
# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
set -euo pipefail

userns_policy=/proc/sys/kernel/apparmor_restrict_unprivileged_userns
if [ ! -r "$userns_policy" ] || [ "$(cat "$userns_policy")" != 1 ]; then
  exit 0
fi

# AppArmor attaches to the executable behind the verified Nix wrapper.
chrome_executable=$(realpath -e "$1")
if ! [[ "$chrome_executable" =~ ^/nix/store/[a-z0-9]{32}-[a-z0-9.-]+/chrome-linux(64)?/\.chrome-wrapped$ ]]; then
  printf 'Unexpected Chromium executable path: %s\n' "$chrome_executable" >&2
  exit 1
fi

profile=$(mktemp)
trap 'rm -f -- "$profile"' EXIT
cat > "$profile" <<EOF
abi <abi/4.0>,
include <tunables/global>

profile ngx-compat-ci-chromium "$chrome_executable" flags=(unconfined) {
  userns,
}
EOF
sudo apparmor_parser -r "$profile"
