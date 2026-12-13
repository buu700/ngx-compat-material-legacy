"""Completeness checks for the existing RC run/report format.

This module does not run product tests or authorize publication. The coordinator
supplies the matrix digest and invocation identities captured BEFORE execution.
A self-written passing report is not a trusted execution or reviewer decision.
"""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
from pathlib import Path, PurePosixPath
from typing import Any


# Keep this crosswalk independent of the candidate's enabled/required flags.
# Changing the contract itself requires review, not merely a matrix edit.
# (gates, subject kind, subject IDs, mandatory finite case groups)
CHECK_CONTRACT = {
    "pack-library": (("G01",), "artifact", ("library",), ("fresh-build", "artifact-negatives")),
    "packed-exports": (("G01", "G02"), "artifact", ("library",), ("entrypoints",)),
    "packed-consumer": (("G01", "G02"), "artifact", ("library",), ("aot", "declarations", "harness")),
    "motion-smoke": (("G04",), "source", ("source",), ("host-motion",)),
    "historical-legacy-artifact": (("G09",), "artifact", ("library",), ("original-and-shared-cases", "discovery-negatives")),
    "sass-seal": (("G06", "G08"), "artifact", ("library",), ("sass-api-and-values", "ordered-css-dom", "isolation-negatives", "owned-rendered")),
    "migration-packaged": (("G04", "G05"), "artifact", ("library", "migrate-cli"), ("old-workspace-cli", "packaged-schematic", "transaction-negatives", "frontend-parity")),
    "browser-matrix": (("G10",), "artifact", ("library",), ("release-engine-runtime-state-matrix",)),
    "api-completeness": (("G02",), "artifact", ("library",), ("export-contract", "typescript-signatures", "runtime-di-identity")),
    "engine-free-consumer": (("G04",), "artifact", ("library",), ("engine-absence", "strict-consumer", "testing-entrypoints")),
    "source-contract-regressions": (("G11",), "source", ("source",), ("current-source-regressions",)),
    "upstream-audit-disposition": (("G03", "G08", "G11"), "source", ("source",), ("upstream-shas", "authored-symbols", "installed-peer-fixes", "current-advisories")),
    "typeahead-execution": (("G11",), "artifact", ("library",), ("focused-typeahead",)),
    "source-policy": (("G03",), "source", ("source",), ("authored-boundary", "packed-boundary")),
    "companion-bridge-tokens": (("G07",), "source", ("source",), ("compiled-override-tokens",)),
    "companion-computed-styles": (("G07",), "artifact", ("library",), ("thirteen-companion-dimensions", "independent-peer-oracle")),
    "m3-coexistence": (("G07",), "artifact", ("library",), ("inclusion-order", "nested-lazy-overlay", "shared-style-boundary")),
    "native-motion": (("G04", "G10"), "artifact", ("library",), ("enabled-disabled-reduced", "interruption-destruction", "exactly-once-notification")),
    "csp-ssr": (("G04", "G10"), "artifact", ("library",), ("nonce-and-negative", "dom-free-server-and-leaks")),
    "consumer-floors": (("G12",), "artifact", ("library", "migrate-cli"), ("public-engines-peers", "cli-runtime", "line-isolation", "library-runtime", "cli-runtime-floors")),
    "dependency-eligibility": (("G08", "G11", "G13"), "source", ("source",), ("locks-tools-maturity", "vendor-provenance-license")),
    "release-metadata": (("G01", "G13"), "artifact", ("library", "migrate-cli"), ("package-metadata-license", "instructions-provenance")),
}
TYPEAHEAD_CASES = ('MatSelectionList without forms > with list option > should be able to jump focus down to an item by typing', 'MatSelectionList without forms > with list option > should not select items while using the typeahead', 'MatMenu > should route typeahead focus through the public menu keydown and skip disabled matches', 'MatMenu > should update menu typeahead targets after dynamic items change', 'MatSelect > core > accessibility > for select > should be able to select options by typing on a closed select', 'MatSelect > core > accessibility > for select > should skip a disabled option after the closed select options change during typeahead', 'MatSelect > core > accessibility > for select > should not open the select when pressing space while typing', 'MatSelect > core > accessibility > for select > should be able to customize the typeahead debounce interval', 'MatSelect > core > accessibility > for select > should cancel the typeahead selection on blur')

SOURCE_REGRESSION_CASES = (
    "source-contract-regressions/checker-source/full-fault-lifetimes",
    "source-contract-regressions/browser-source/full-fault-lifetimes",
)
GATES = {f"G{i:02d}" for i in range(1, 14)}
REQUIRED_REVIEWS = ("independent-release-review", "applicable-exception-authorizations")
_HEX64 = re.compile(r"[0-9a-f]{64}\Z")
_HEX40 = re.compile(r"[0-9a-f]{40}\Z")
_INVOCATION = re.compile(r"[A-Za-z0-9][A-Za-z0-9_-]{0,191}\Z")


class EvidenceError(ValueError):
    """Missing, contradictory or untrusted acceptance evidence."""


def require(condition: bool, message: str) -> None:
    if not condition:
        raise EvidenceError(message)


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def json_digest(value: Any) -> str:
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(",", ":"), allow_nan=False).encode()).hexdigest()


def _pairs(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    obj: dict[str, Any] = {}
    for key, value in pairs:
        require(key not in obj, f"duplicate JSON key: {key}")
        obj[key] = value
    return obj


def parse_json_value(data: bytes, label: Any) -> Any:
    try:
        value = json.loads(data.decode("utf-8"), object_pairs_hook=_pairs,
                           parse_constant=lambda text: require(False, f"non-finite JSON number: {text}"))
    except (OSError, UnicodeError, json.JSONDecodeError) as error:
        raise EvidenceError(f"cannot read JSON {label}: {error}") from error
    return value


def parse_json(data: bytes, label: Any) -> dict[str, Any]:
    value = parse_json_value(data, label)
    require(isinstance(value, dict), f"{label}: expected a JSON object")
    return value


def read_json(path: Path) -> dict[str, Any]:
    try:
        return parse_json(path.read_bytes(), path)
    except OSError as error:
        raise EvidenceError(f"cannot read JSON {path}: {error}") from error


class EvidenceSnapshot:
    """Hash the same bytes that are parsed and retain every consulted identity.

    The sealer revalidates this inventory after evaluation. This is a mutation
    detector under exclusive trusted run ownership, not a filesystem snapshot
    against a hostile process continuously replacing files.
    """
    def __init__(self, root: Path, run_dir: Path):
        self.roots = {"repository": root, "run": run_dir}
        self.files: dict[tuple[str, str], dict[str, Any]] = {}
        self.roles: dict[tuple[str, str], str] = {}

    def capture(self, scope: str, relative: str, role: str, expected=None) -> tuple[Path, bytes]:
        path = contained_file(self.roots[scope], relative, single_link=scope == 'run')
        data = path.read_bytes()
        record = {"root": scope, "path": relative, "sha256": hashlib.sha256(data).hexdigest(), "bytes": len(data)}
        if expected is not None:
            require(isinstance(expected, dict) and type(expected.get("bytes")) is int and expected["bytes"] > 0,
                    f"{role}: invalid byte length")
            require(record["bytes"] == expected["bytes"] and record["sha256"] == expected.get("sha256"),
                    f"{role}: bytes/hash mismatch")
        key = (scope, relative)
        if key in self.files:
            require(self.files[key] == record, f"{role}: file changed during evaluation: {relative}")
            require(self.roles[key] == role, f"{role}: one file has conflicting evidence roles: {relative}")
        self.files[key], self.roles[key] = record, role
        return path, data

    def checked(self, scope: str, record: Any, role: str) -> Path:
        require(isinstance(record, dict), f"{role}: missing file identity")
        return self.capture(scope, record.get("path"), role, record)[0]

    def json(self, scope: str, relative: str, role: str, expected=None) -> dict[str, Any]:
        _, data = self.capture(scope, relative, role, expected)
        return parse_json(data, relative)

    def revalidate(self) -> None:
        for (scope, relative), record in self.files.items():
            checked_file(self.roots[scope], record, f"evidence changed during evaluation: {relative}",
                         single_link=scope == 'run')

    def inventory(self) -> list[dict[str, Any]]:
        return [self.files[key] for key in sorted(self.files)]


TYPEAHEAD_CHECKER_FILES = frozenset({
    "scripts/revalidate-typeahead.mjs", "scripts/upstream-typeahead-evidence.mjs",
    "scripts/typeahead-run-projection.mjs", "scripts/upstream-packed-run-evidence.mjs",
    "scripts/packed-consumer-evidence.mjs", "scripts/run-typeahead-execution.py",
    "compatibility/rc/matrices/library-exports.json",
})
TYPEAHEAD_SOURCE_PREFIXES = ("projects/ngx-material-legacy/", "testing/legacy-runner/",
    "compatibility/rc/typeahead-fixture/", "compatibility/rc/typeahead-runner/", "node_modules/")


def register_typeahead_files(snapshot: EvidenceSnapshot, records: Any) -> None:
    require(isinstance(records, list) and bool(records), "typeahead: missing validated file inventory")
    seen = set()
    for record in records:
        require(isinstance(record, dict) and set(record) == {"root", "path", "sha256", "bytes"}, "typeahead: invalid inventory record")
        path = record.get("path")
        require(record.get("root") == "repository" and isinstance(path, str) and
                (path in TYPEAHEAD_CHECKER_FILES or path.startswith(TYPEAHEAD_SOURCE_PREFIXES)),
                "typeahead: invalid inventory role/path")
        require(path not in seen, "typeahead: duplicate inventory path")
        seen.add(path)
        key = ("repository", path)
        if key in snapshot.files:
            require(snapshot.files[key] == record, "typeahead: inconsistent existing identity")
            checked_file(snapshot.roots["repository"], record, "typeahead existing identity")
        else:
            snapshot.checked("repository", record, "typeahead-input")
    require(TYPEAHEAD_CHECKER_FILES <= seen, "typeahead: missing loaded checker identity")


def assertion_directory(check_id: str, invocation_id: str) -> str:
    require(check_id in CHECK_CONTRACT, "unknown assertion owner")
    require(isinstance(invocation_id, str) and bool(_INVOCATION.fullmatch(invocation_id)), "invalid invocation identity")
    return f"evidence/{check_id}/{invocation_id}"


DATEPICKER_RANGE_FILTER_SUBJECT = '2d5942cb0fe86f9c3d26b1925b1d4390cfc6613b'
DATEPICKER_RANGE_END_POLICY = 'compatibility/rc/datepicker-range-end-main-rc0-exception.json'

DATEPICKER_SHAS = frozenset({
    "29a8a2fddcc67ac82fbc9c6d744959945f5ae139",
    "4cc5880d42eacf4d0793e2f84d925f4b7cabd29e",
    "3665b433ea3c30c0ad612ee717cde67d5b73e103",
    "8010c7cde8e05661a978023dfd3c8c01a2861f97",
    "9c018d16fd0f7cf0c9fe64fc8e398ba38a3d6926",
    "0d36e863ba6752596b6cee5810b5d953d536a9a9", "2d5942cb0fe86f9c3d26b1925b1d4390cfc6613b",
    "5db8dca18b5967c203a5898dfa713ff03d9e7134", "e8b28fa6ba15f536e72d13c0b22765924efaf1f6",
    "bc7b351a4fd9354553411f5ca1f95acb7d93ec0b", "9a247a8da23f2c9d5ed03c68d21659f814ae29c6",
    "b9fedfe9f900111d749262b2e25cc2fff8aac01f",
    "e8d009fe9a888ec6c1a61cc3dae69b2eaa239cd5",
    "f15a9395a89b00b74a973f65f3c323d56462879a",
})

DATEPICKER_LOADED_FILES = frozenset({
    "scripts/browser-evidence-paths.mjs",
    "scripts/revalidate-datepicker-inherited.mjs", "scripts/datepicker-inherited-live-evidence.mjs",
    "scripts/datepicker-inherited-identities.mjs", "scripts/datepicker-inherited-fixture-pins.mjs",
    "scripts/datepicker-inherited-native-run.mjs", "scripts/upstream-datepicker-inherited-evidence.mjs",
    "scripts/datepicker-range-end-release-exception.mjs", DATEPICKER_RANGE_END_POLICY,
    "compatibility/f10/disposition-ledger/evidence/main-datepicker-touch-styles-current-v1.json",
    "compatibility/f10/disposition-ledger/evidence/main-datepicker-accessibility-current-v1.json",
    "compatibility/f10/disposition-ledger/evidence/main-datepicker-header-labels-current-v1.json",
    "compatibility/f10/disposition-ledger/evidence/main-datepicker-navigation-and-forms-current-v1.json",
    "projects/ngx-material-legacy/package.json",
    "scripts/datepicker-inherited-peers.mjs", "scripts/datepicker-inherited-sass-toolchain.mjs",
    "scripts/inherited-native-profiles.mjs", "scripts/overlay-inherited-toolchain.mjs",
    "scripts/overlay-inherited-archive.mjs", "scripts/upstream-packed-run-evidence.mjs",
    "scripts/upstream-inherited-execution-evidence.mjs", "scripts/upstream-individual-evidence-scope.mjs",
    "scripts/check-upstream-audit-disposition.mjs", "scripts/check-companion-computed-styles.mjs",
    "tests/browser_reference_owned_process.py", "scripts/rc_acceptance.py",
    "testing/datepicker-inherited/contracts-fixture.mjs", "compatibility/rc/inherited-native-profiles.json",
    "compatibility/rc/overlay-inherited-toolchain-main.json", "compatibility/rc/overlay-inherited-toolchain-main-x64-provisional.json",
    "compatibility/rc/overlay-inherited-toolchain-main-x64-current.json",
    "compatibility/rc/datepicker-inherited-sass-toolchain-main-x64.json",
    "compatibility/rc/datepicker-inherited-sass-toolchain-main.json", "compatibility/rc/datepicker-inherited-source-proposals-original.json",
    *["compatibility/rc/datepicker-inherited-original-patches/" + sha + ".diff" for sha in DATEPICKER_SHAS],
    *["tests/datepicker-inherited/" + n for n in ("run.mjs", "supervised.py", "main.ts", "index.html", "theme.scss", "tsconfig.json", "typecheck.ts")],
})

def validate_datepicker_live_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    """Capture and replay live outputs even if the upstream child reported failure."""
    cid = "upstream-audit-disposition"
    prefix = assertion_directory(cid, invocation) + "/"
    outputs = report.get("outputs")
    require(isinstance(outputs, list), "datepicker: missing output roster")
    ledger_path = root / "compatibility/f10/disposition-ledger/ledger.json"
    live_present = any(isinstance(r, dict) and isinstance(r.get("path"), str)
                       and r["path"].startswith(prefix + "datepicker-live-") for r in outputs)
    if not ledger_path.is_file() and not live_present:
        return []
    ledger = snapshot.json("repository", "compatibility/f10/disposition-ledger/ledger.json", "datepicker-ledger")
    required = {e.get("sha") for e in ledger.get("entries", []) if isinstance(e, dict)
                and e.get("sha") in DATEPICKER_SHAS and isinstance(e.get("individual_proof"), dict)
                and e["individual_proof"].get("proof_kind") == "main-datepicker-inherited-native"}
    if not required and not live_present:
        return []
    assertion_path = prefix + "disposition-observations.json"
    assertions = [r for r in outputs if isinstance(r, dict) and r.get("path") == assertion_path]
    require(len(assertions) == 1, "datepicker: missing or duplicate audit assertion")
    assertion = snapshot.json("run", assertion_path, "assertion-output", assertions[0])
    require(assertion.get("run_id") == run["run_id"] and assertion.get("invocation_id") == invocation
            and assertion.get("binding") == binding, "datepicker: stale audit assertion")
    entries = assertion.get("inherited_execution_evidence")
    require(isinstance(entries, list), "datepicker: missing inherited evidence")
    rows = [r for r in entries if isinstance(r, dict) and r.get("execution") == "live-packed-native-datepicker"]
    require({r.get("sha") for r in rows} == required and len(rows) == len(required), "datepicker: missing or duplicate subject result")
    expected = {}
    for row in rows:
        nonce, filename = row.get("nonce"), row.get("output")
        require(isinstance(nonce, str) and bool(_HEX64.fullmatch(nonce)) and filename == f"datepicker-live-{nonce}.json"
                and row.get("run_id") == run["run_id"] and row.get("invocation_id") == invocation,
                "datepicker: wrong subject output identity")
        record = {"path": prefix + filename, "sha256": row.get("sha256"), "bytes": row.get("bytes")}
        require(record["path"] not in expected or expected[record["path"]] == record, "datepicker: conflicting live output")
        expected[record["path"]] = record
    live_outputs = [r for r in outputs if isinstance(r, dict) and isinstance(r.get("path"), str)
                    and r["path"].startswith(prefix + "datepicker-live-")]
    require(len(live_outputs) == len(expected) and {r.get("path") for r in live_outputs} == set(expected), "datepicker: missing, duplicate or substituted live output")
    # The source epoch is retained in the sealer snapshot alongside raw evidence.
    for path in DATEPICKER_LOADED_FILES:
        key = ("repository", path)
        if key in snapshot.files:
            checked_file(root, snapshot.files[key], "datepicker existing source identity")
        else:
            snapshot.capture("repository", path, "datepicker-checker")
    replays = {}
    for record in live_outputs:
        require(record == expected[record["path"]], "datepicker: changed output identity")
        snapshot.checked("run", record, "assertion-output")
        args = {"root": str(root), "runDir": str(run_path.parent), "record": record, "binding": binding,
                "runId": run["run_id"], "invocation": invocation, "library": library}
        completed = subprocess.run(["node", str(root / "scripts/revalidate-datepicker-inherited.mjs")],
                                   input=json.dumps(args), text=True, capture_output=True, cwd=root)
        require(completed.returncode == 0, "datepicker: revalidation failed: " + completed.stderr.strip())
        replay = parse_json_value(completed.stdout.encode(), "datepicker revalidation")
        require(replay.get("ok") is True and replay.get("record") == record, "datepicker: wrong revalidation identity")
        stage_inputs = replay.get("validated_run_files")
        require(isinstance(stage_inputs, list) and len(stage_inputs) >= 6, "datepicker: missing staged inputs")
        seen = set()
        for item in stage_inputs:
            require(isinstance(item, dict) and isinstance(item.get("path"), str)
                    and item["path"].startswith(prefix) and item["path"] not in seen,
                    "datepicker: wrong or duplicate staged input")
            seen.add(item["path"])
            snapshot.checked("run", item, "datepicker-live-input")
        replays[record["path"]] = replay
    for row in rows:
        replay = replays[prefix + row["output"]]
        observed = replay.get("cases", {}).get(row["sha"])
        require(isinstance(observed, dict) and set(observed) == {"zoneful", "zoneless"}
                and observed == row.get("cases"), "datepicker: reported subject differs from re-evaluated observations")
        passed = all(mode.get("baseline") is True and mode.get("negative") is True for mode in observed.values())
        exception = replay.get("range_end_release_exception") if row["sha"] == DATEPICKER_RANGE_FILTER_SUBJECT else None
        if exception is not None:
            require(isinstance(exception, dict) and exception.get("id") == 'main-rc0-datepicker-range-end-filter'
                    and exception.get("path") == DATEPICKER_RANGE_END_POLICY and binding.get("source_line") == 'main'
                    and all(mode.get("baseline") is False and mode.get("negative") is True for mode in observed.values()),
                    "datepicker: release exception outside its recorded scope")
            snapshot.checked("repository", exception, snapshot.roles[('repository', DATEPICKER_RANGE_END_POLICY)])
        require(row.get("release_exception") == exception and row.get("ok") is (passed or exception is not None),
                "datepicker: reported subject differs from re-evaluated observations or release exception")
    return [assertion_path, *expected]


OVERLAY_INHERITED_SHAS = frozenset({
    "01cc6f3265903cc6c3a58ea4ae5e03c917597e8f", "09df51d8ebb86a3ee76614b6775dd62136660567",
    "0ca0c3112c762f449673f5cc1f3f4d7e8e3c20af", "1a92e22eff7728d92b6af8834701f78acbb4d2cc",
    "332f78607b409c7158e7153ef0ed044a09922a99",
    "52720a368855b1fd2baaab8263341060a77a7173", "b3e4d576b9f0060bb1110766d74c982e4620b2a6",
})
OWNED_TOOLTIP_NATIVE_SHAS = frozenset({
    "fd416a30e8de0e741ac45f3fb45e695abecf5ded", "01540bb924472fd22276b62a9d72b401a13bfe77",
    "cdcae54a471906dbccdfbe905520eea855bebc23",
})
OVERLAY_LOADED_FILES = frozenset({
    "scripts/browser-evidence-paths.mjs",
    "scripts/revalidate-overlay-inherited.mjs", "scripts/upstream-overlay-inherited-evidence.mjs",
    "scripts/upstream-packed-run-evidence.mjs", "scripts/upstream-artifact-behavior-evidence.mjs",
    "scripts/upstream-inherited-execution-evidence.mjs", "scripts/check-upstream-audit-disposition.mjs",
    "scripts/rc_acceptance.py", "scripts/inherited-native-profiles.mjs", "scripts/overlay-inherited-native-run.mjs",
    "scripts/overlay-inherited-browser.mjs", "scripts/overlay-inherited-archive.mjs", "scripts/overlay-inherited-toolchain.mjs",
    "testing/overlay-inherited/consumer.ts", "testing/overlay-inherited/contracts-fixture.mjs",
    "compatibility/rc/inherited-native-profiles.json", "compatibility/rc/overlay-inherited-deps-main.json",
    "compatibility/rc/main-overlay-current-owned-caller-source-v1.json",
    "compatibility/rc/overlay-inherited-toolchain-main.json",
    "compatibility/rc/overlay-inherited-toolchain-main-x64-provisional.json",
    "compatibility/rc/overlay-inherited-toolchain-main-x64-current.json",
})


def validate_overlay_live_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    prefix = assertion_directory("upstream-audit-disposition", invocation) + "/"
    outputs = report.get("outputs")
    require(isinstance(outputs, list), "overlay: missing output roster")
    live_outputs = [row for row in outputs if isinstance(row, dict) and isinstance(row.get("path"), str)
                    and row["path"].startswith(prefix + "overlay-live-")]
    ledger_path = "compatibility/f10/disposition-ledger/ledger.json"
    if binding.get("source_line") != "main" or not (root / ledger_path).is_file():
        require(not live_outputs, "overlay: live output outside main scope")
        return []
    ledger_key = ("repository", ledger_path)
    ledger = snapshot.json("repository", ledger_path, snapshot.roles.get(ledger_key, "overlay-ledger"))
    scopes = (
        ("inherited_execution_evidence", "live-packed-native-overlay", "main-overlay-inherited-native", OVERLAY_INHERITED_SHAS),
        ("artifact_behavior_evidence", "live-packed-native-owned-tooltip", "artifact-required-individual-behavior", OWNED_TOOLTIP_NATIVE_SHAS),
    )
    required = {}
    for group, execution, proof_kind, shas in scopes:
        required[group] = {row["sha"] for row in ledger.get("entries", []) if isinstance(row, dict)
                           and row.get("sha") in shas and isinstance(row.get("individual_proof"), dict)
                           and row["individual_proof"].get("proof_kind") == proof_kind}
    if not any(required.values()) and not live_outputs:
        return []
    assertion_path = prefix + "disposition-observations.json"
    assertions = [row for row in outputs if isinstance(row, dict) and row.get("path") == assertion_path]
    require(len(assertions) == 1, "overlay: expected one disposition assertion")
    assertion = snapshot.json("run", assertion_path, "assertion-output", assertions[0])
    require(assertion.get("run_id") == run["run_id"] and assertion.get("invocation_id") == invocation
            and assertion.get("binding") == binding, "overlay: stale disposition assertion")

    rows = []
    for group, execution, _, _ in scopes:
        entries = assertion.get(group)
        require(isinstance(entries, list), f"overlay: missing {group}")
        selected = [row for row in entries if isinstance(row, dict) and row.get("execution") == execution]
        require({row.get("sha") for row in selected} == required[group] and len(selected) == len(required[group]),
                f"overlay: missing, duplicate or unexpected {group} subject")
        rows.extend(selected)
    require(rows and len(live_outputs) == 1, "overlay: expected one shared raw observation")
    record = live_outputs[0]
    for row in rows:
        nonce = row.get("nonce")
        require(isinstance(nonce, str) and re.fullmatch(r"[a-f0-9]{32}", nonce) and
                row.get("output") == f"overlay-live-{nonce}.json" and row.get("run_id") == run["run_id"]
                and row.get("invocation_id") == invocation and row.get("library") == library and
                record == {"path": prefix + row["output"], "sha256": row.get("sha256"), "bytes": row.get("bytes")},
                "overlay: wrong raw observation identity")
    snapshot.checked("run", record, "assertion-output")
    for path in OVERLAY_LOADED_FILES:
        key = ("repository", path)
        if key in snapshot.files:
            checked_file(root, snapshot.files[key], "overlay existing source identity")
        else:
            snapshot.capture("repository", path, "overlay-checker")
    args = {"root": str(root), "runDir": str(run_path.parent), "record": record, "binding": binding,
            "runId": run["run_id"], "invocation": invocation, "library": library}
    completed = subprocess.run(["node", str(root / "scripts/revalidate-overlay-inherited.mjs")],
                               input=json.dumps(args), text=True, capture_output=True, cwd=root)
    require(completed.returncode == 0, "overlay: revalidation failed: " + completed.stderr.strip())
    replay = parse_json_value(completed.stdout.encode(), "overlay revalidation")
    require(replay.get("ok") is True and replay.get("record") == record, "overlay: wrong revalidated output")
    contracts = replay.get("contracts")
    require(isinstance(contracts, list) and all(isinstance(case, dict) for case in contracts),
            "overlay: missing revalidated contracts")
    for row in rows:
        matching = [case for case in contracts if case.get("sha") == row["sha"]]
        require(row.get("ok") is True and row.get("contracts") == contracts and len(matching) == 1
                and matching[0].get("baseline") is True and matching[0].get("fault_accepted") is False,
                "overlay: reported subject differs from re-evaluated observations")
    stage_inputs = replay.get("validated_run_files")
    require(isinstance(stage_inputs, list) and len(stage_inputs) >= 5, "overlay: missing staged inputs")
    seen = set()
    for item in stage_inputs:
        require(isinstance(item, dict) and isinstance(item.get("path"), str) and
                item["path"].startswith(prefix + "overlay-native-") and item["path"] not in seen,
                "overlay: wrong or duplicate staged input")
        seen.add(item["path"])
        snapshot.checked("run", item, "overlay-live-input")
    return [assertion_path, record["path"]]


OVERLAY_STRUCTURE_SHAS = frozenset({
    "560878a231373dca51ecac07f913503ee3e860aa",
    "91a0cf9b02ba34d3775ba7ec73a88a1a1624cc7f",
    "e4a1f54d80f8cf2ea05cd7153b798eb5e6c2bd03",
    "bd522451c1827e56a3f11e1c544a9e4ad85b7253",
    "2297547355419ca04c4c090102ebff0f9d3db51d",
    "df5180434327dd7a0b468f9eab467600e2222cac",
    "93bdd110363e8f004fbf095f459374627837f19c",
    "a3b985fd85cb25c594871a2a579673a7b00c3128",
    "1fb58e94615143f9e6758f79d51c9a8dcb9d7726",
    "d5e734437b78f050e00e80d90c5bd71f35cda6af",
    "59812dffb9f50abb2fd4dc5248212ccd99dc9204",
    "8e1890ba3e09f36b79295ed80c577be70acc400c",
    "c63d7353b0cc4d328fabd358e1f2568fc7c34486",
    "02542de3b8798bd91a5eb5ae7b353df6849ba9d3",
    "8f60b62c9482c1e0044a0da57edf31bf29609e6c",
    "82cd076bfb3084e258f8e20af6cac570349822ce",
    "1dd643e20880a5116809416b5d3efa942ed11dc6",
    "136841e7a834147df2235d72ba701d61aa6d0233",
})
OVERLAY_STRUCTURE_CHECKER = "scripts/upstream-overlay-structure-evidence.mjs"
OVERLAY_STRUCTURE_REVIEW = "compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v7.json"
OVERLAY_LIFECYCLE_SHAS = frozenset({
    "643484111146cdbc5dec10605e944d189300281e",
    "f9973ee231166e02bb176f5c6172f1d4a1e0bfef",
    "3a62ab11fe6e97931ec4d758b03cb660ffdd4fc5",
    "33b6fc1c850ea892278309999ea1d2b4c62ba7a0",
    "b513b50bb44fc17d28e9d022f9eba609d5e4b509",
    "5a6b94db577ba2580c18d43e6a3a8cf2a894a3a1",
    "af71c3114a48d83d336df12f7750ed07cae0c3a6",
    "67a5031db78e1e6e6e683b864a49e47c38ab81bd",
    "7ec1e48ccc40b4075d607f8b0e54fc31a27bd601",
    "108cce33bfb331fcdce18527480b3a89f5f81a28",
    "1ffe70646eb585e3f0ce0b69919db25b9f2e85eb",
})


def _validate_inherited_browser_outputs(
    snapshot, root, run_path, run, report, binding, invocation, library, *,
    label, stage, proof_kind, subject_shas, checker, review_path, staged_count, case_passed, stage_directory=None,
    reviewed_successors=(),
):
    prefix = assertion_directory("upstream-audit-disposition", invocation) + "/"
    outputs = report.get("outputs")
    require(isinstance(outputs, list), f"{label}: missing output roster")
    records = [row for row in outputs if isinstance(row, dict) and isinstance(row.get("path"), str)
               and row["path"].startswith(prefix + stage + "-live-")]
    if binding.get("source_line") != "main":
        require(not records, f"{label}: output outside main")
        return []
    ledger_path = "compatibility/f10/disposition-ledger/ledger.json"
    ledger_key = ("repository", ledger_path)
    ledger = snapshot.json("repository", ledger_path, snapshot.roles.get(ledger_key, stage + "-ledger"))
    required = {row["sha"] for row in ledger["entries"] if row.get("sha") in subject_shas
                and (row.get("individual_proof") or {}).get("proof_kind") == proof_kind}
    if not required and not records:
        return []
    require(required == subject_shas and len(records) == 1,
            f"{label}: incomplete subject or observation roster")
    assertion_path = prefix + "disposition-observations.json"
    assertions = [row for row in outputs if isinstance(row, dict) and row.get("path") == assertion_path]
    require(len(assertions) == 1, f"{label}: missing current disposition assertion")
    assertion = snapshot.json("run", assertion_path, "assertion-output", assertions[0])
    require(assertion.get("run_id") == run["run_id"] and assertion.get("invocation_id") == invocation
            and assertion.get("binding") == binding, f"{label}: stale disposition assertion")
    rows = [row for row in assertion.get("inherited_execution_evidence", []) if isinstance(row, dict)
            and row.get("execution") == "live-packed-native-" + stage]
    require(len(rows) == len(required) and {row.get("sha") for row in rows} == required,
            f"{label}: missing, duplicate, or unexpected subject")
    record = records[0]
    for row in rows:
        nonce = row.get("nonce")
        require(isinstance(nonce, str) and re.fullmatch(r"[a-f0-9]{32}", nonce)
                and row.get("output") == f"{stage}-live-{nonce}.json"
                and row.get("run_id") == run["run_id"] and row.get("invocation_id") == invocation
                and row.get("library") == library and row.get("ok") is True
                and record == {"path": prefix + row["output"], "sha256": row.get("sha256"), "bytes": row.get("bytes")},
                f"{label}: wrong observation identity")
    snapshot.checked("run", record, "assertion-output")
    for path in (checker, review_path):
        key = ("repository", path)
        if key in snapshot.files:
            checked_file(root, snapshot.files[key], f"{label} existing identity")
        else:
            snapshot.capture("repository", path, stage + "-checker")
    review = snapshot.json("repository", review_path, snapshot.roles["repository", review_path])
    successors = {before["path"]: (before, after) for before, after in reviewed_successors}
    for before, _ in successors.values():
        require(review["reviewed_sources"].count(before) == 1, f"{label}: missing or duplicate original reviewed source")
    for ref in review["reviewed_sources"]:
        successor = successors.get(ref["path"])
        if successor is not None and ref == successor[0]:
            # The matching native revalidator checks the exact Git transition.
            # Retain the current physical afterimage for the seal inventory.
            ref = successor[1]
        key = ("repository", ref["path"])
        snapshot.checked("repository", ref, snapshot.roles.get(key, stage + "-checker"))

    args = {"root": str(root), "runDir": str(run_path.parent), "record": record, "binding": binding,
            "runId": run["run_id"], "invocation": invocation, "library": library}
    child = subprocess.run(["node", str(root / checker)], input=json.dumps(args),
                           text=True, capture_output=True, cwd=root, timeout=120)
    require(child.returncode == 0, f"{label}: revalidation failed: " + child.stderr.strip())
    replay = parse_json_value(child.stdout.encode(), f"{label} revalidation")
    require(replay.get("ok") is True and replay.get("record") == record,
            f"{label}: wrong revalidated observation")
    contracts = replay["contracts"]
    require(len(contracts) == len(required) and {case.get("sha") for case in contracts} == required
            and all(case_passed(case) for case in contracts)
            and all(row.get("contracts") == contracts for row in rows), f"{label}: wrong revalidated contract")
    staged = replay["validated_run_files"]
    paths = [item["path"] for item in staged]
    require(len(paths) == len(set(paths)) == staged_count
            and all(path.startswith(prefix + (stage_directory or stage) + "-") for path in paths),
            f"{label}: incomplete staged input set")
    for item in staged:
        snapshot.checked("run", item, stage + "-live-input")
    return [assertion_path, record["path"]]


PORTAL_LIFECYCLE_SHAS = frozenset({
    "acc24ee97543f55acd0756414ae7b3f31006355f",
    "873eb01e018018f19434a4187a6b2a871272d09a",
    "d0d5de489750f396c63a92402623cf3b7abea523",
    "83df4cb991ab6945de04fb046dac8089f935a843",
    "b09504802e3fa27793ff2ef86d7e62fe22b67c7c",
    "24115c02189ca0b1b3f09a909b8962d330f55f91",
})


def validate_overlay_structure_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="overlay structure", stage="overlay-structure", proof_kind="main-overlay-structural-native",
        subject_shas=OVERLAY_STRUCTURE_SHAS, checker=OVERLAY_STRUCTURE_CHECKER,
        review_path=OVERLAY_STRUCTURE_REVIEW, staged_count=6,
        case_passed=lambda case: case.get("baseline") is True and case.get("faultAccepted") is False,
    )


def validate_sort_focused_disable_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="Sort focused disable", stage="sort-focused-disable", proof_kind="main-sort-focused-disable-native",
        subject_shas={"46e189569ed30b63ae8817ff4390bb1274a5a8b9"},
        checker="scripts/upstream-sort-focused-disable-evidence.mjs",
        review_path="compatibility/f10/disposition-ledger/evidence/main-sort-focused-disable-rc0-v1.json",
        staged_count=5, case_passed=lambda case: (
            case.get("passed") is True and
            (case.get("release_exception") or {}).get("id") == "main-rc0-sort-focused-disable"
        ),
    )


def validate_overlay_lifecycle_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="Overlay lifecycle", stage="overlay-lifecycle", proof_kind="main-overlay-lifecycle-native",
        subject_shas=OVERLAY_LIFECYCLE_SHAS, checker="scripts/upstream-overlay-lifecycle-evidence.mjs",
        review_path="compatibility/f10/disposition-ledger/evidence/main-overlay-lifecycle-current-v2.json",
        staged_count=7, case_passed=lambda case: case.get("passed") is True,
    )


def validate_portal_lifecycle_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    dialog = "projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts"
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="Portal lifecycle", stage="portal-lifecycle", proof_kind="main-portal-lifecycle-native",
        subject_shas=PORTAL_LIFECYCLE_SHAS, checker="scripts/upstream-portal-lifecycle-evidence.mjs",
        review_path="compatibility/f10/disposition-ledger/evidence/main-portal-lifecycle-current-v1.json", staged_count=7,
        case_passed=lambda case: case.get("passed") is True,
        reviewed_successors=((
            {"path": dialog, "sha256": "1e48dbcc48eb84b84f7721802d9d2d52549b5efe3fb1662c2f5045fd7a7c3c8e", "bytes": 21797},
            {"path": dialog, "sha256": "9108cc71d86cbcf207886d99259dbc4ac8c7766d02305d19641da3f52a9f4bd8", "bytes": 22147},
        ),),
    )


PEER_COLLECTIONS_SHAS = frozenset({
    "58d4958384a6435e14a18237f68f8547becc4c75",
    "1167d063882d8f85f30c682244f92804f59afc2b",
    "29f7a4a73d7b79386da1e04e6397371450834432",
    "3cbeaf97c29bb6461989f3bdf16e003049d5616a",
    "864dcadeeae85295d54b080e6da1335ced4d909c",
})


def validate_peer_collections_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    select = "projects/ngx-material-legacy/legacy-select/internal/select-base.ts"
    producer = "scripts/peer-collections-native-run.mjs"
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="CDK Collections", stage="peer-collections", proof_kind="main-peer-collections-native",
        subject_shas=PEER_COLLECTIONS_SHAS, checker="scripts/upstream-peer-collections-evidence.mjs",
        review_path="compatibility/f10/disposition-ledger/evidence/main-peer-collections-current-v1.json",
        staged_count=15, case_passed=lambda case: case.get("passed") is True,
        reviewed_successors=(
            (
                {"path": select, "sha256": "66e8e28ad78a5bf18cb2563f95fe8df48be821dddc9e124d13fe821ef0734c00", "bytes": 47471},
                {"path": select, "sha256": "3e7d77991fbef900e0e21feaa6b7a3943fc6cc7bf583bfa19cf60ad83f3367de", "bytes": 47440},
            ),
            (
                {"path": producer, "sha256": "661e8d243f7118dddeb8ad2ed6bceb53ea9ea96fe58c7679ca3a8789abc4f7e7", "bytes": 10157},
                {"path": producer, "sha256": "bb2aeecb15384b234b64bca5528006d142c608fb0fc2dbfec3a0e1554c6b2071", "bytes": 10291},
            ),
        ),
    )


TABLE_CELL_ROLE_SHAS = frozenset({
    "46eb9321cc522aaf55c9473ed5eed8af2548abb6",
    "80fdf19c5a46ee82f869ab429ef2b42d2fd34d6f",
})


def validate_table_cell_roles_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="Table cell roles", stage="table-cell-roles", proof_kind="main-table-cell-roles-native",
        subject_shas=TABLE_CELL_ROLE_SHAS, checker="scripts/upstream-table-cell-roles-evidence.mjs",
        review_path="compatibility/f10/disposition-ledger/evidence/main-table-cell-roles-current-v1.json",
        staged_count=5, case_passed=lambda case: case.get("passed") is True,
    )


KEY_MANAGER_SIGNALS_SHAS = frozenset({
    "da980a80b8775dac782eae0df468de4157550ca6",
    "d9c8813ca1478374cb2b8113467b50faf63752ac",
    "ddae8770496849327f73142733b42fa4fdae1bf6",
    "6dc2f3ba50ba4a42708b32c8ae67461bdf982eaa",
    "17ff5befb6f7d94f0f56c0c20ee10310cf986a10",
})


def validate_key_manager_signals_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="Key manager signals", stage="key-manager-signals", proof_kind="main-key-manager-signals-native",
        subject_shas=KEY_MANAGER_SIGNALS_SHAS, checker="scripts/upstream-key-manager-signals-evidence.mjs",
        review_path="compatibility/f10/disposition-ledger/evidence/main-key-manager-signals-current-v2.json",
        staged_count=7, stage_directory="key-manager", case_passed=lambda case: case.get("passed") is True,
    )

INPUT_INHERITED_SHAS = frozenset({
    "54ae0b2aef8cfdece2f63d0e2bee62fbbe3c14ac",
    "43d58eb2018dd30acd2005dd9ff8e7b2052dfca5",
})


def validate_input_inherited_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="Inherited Input", stage="input-inherited", proof_kind="main-input-inherited-native",
        subject_shas=INPUT_INHERITED_SHAS, checker="scripts/upstream-input-inherited-evidence.mjs",
        review_path="compatibility/f10/disposition-ledger/evidence/main-input-inherited-current-v1.json",
        staged_count=6, case_passed=lambda case: case.get("passed") is True,
    )


FOCUS_TRAPS_SHAS = frozenset({
    "70d416fe3f04c0088419d64c8f4d7465f80be281",
    "02c668cdb196bec0a1ce09e0ab817fd371a4fb8b",
    "c40cb8003d6ad41178e5290e4c2bc86ab47e832d",
    "e7312037f75dad5482b06868542ec2a715c116fc",
    "5f7680f76f0c6c5d81f4159fb1d103e8801f2b94",
    "d2253b9768e3d6c6e4bf2a1890dc43d6a8fff3d5",
    "f3e6276c969f33e527b616ef8bf7b0404685721d",
})


def validate_focus_traps_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="Focus traps", stage="focus-traps", proof_kind="main-focus-traps-native",
        subject_shas=FOCUS_TRAPS_SHAS, checker="scripts/upstream-focus-traps-evidence.mjs",
        review_path="compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v3.json",
        staged_count=6, case_passed=lambda case: case.get("passed") is True,
    )


TREE_ROVING_FOCUS_SHAS = frozenset({
    "8b34fb7e8d6276de269a9c1dc2507458eaf7d594",
    "b15b48df980b1f86885d4d25fdc8ba58b2bac62b",
})


def validate_tree_roving_focus_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="Tree roving focus", stage="tree-roving-focus", proof_kind="main-tree-roving-focus-native",
        subject_shas=TREE_ROVING_FOCUS_SHAS, checker="scripts/upstream-tree-roving-focus-evidence.mjs",
        review_path="compatibility/f10/disposition-ledger/evidence/main-tree-roving-focus-current-v1.json",
        staged_count=5, case_passed=lambda case: case.get("passed") is True,
    )


TABLE_STICKY_LAYOUT_SHAS = frozenset({
    "f1c417353964c6bb7f22cee4376595931615de5d",
    "bf94082f818eae53a75d5aaa319a03e7e55d5d4a",
    "8c52b6d8f14516db3873b6626902ffdf348c006a",
    "7f9970fb1880d498e6dfe0edbe35e2e31b3a12d5",
    "8950ec3720e4220b830a591261f4579e7fea42c2",
    "d3e8a28389dd77b865feaef0160911fd2c41f496",
    "add3cd4a94ea9e10aef8c932fac478cbb5b08641",
    "b1cc0501e969362d8c051568eee98767442cc3fd",
    "c1739192e30172da5201b324a91b212aec1ac345",
    "d721f0c2bcfb4bdfe4cc0655d61ca0537a6e4bf5",
})


def validate_table_sticky_layout_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="Table sticky layout", stage="table-sticky-layout", proof_kind="main-table-sticky-layout-native",
        subject_shas=TABLE_STICKY_LAYOUT_SHAS, checker="scripts/upstream-table-sticky-layout-evidence.mjs",
        review_path="compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v5.json",
        staged_count=5, case_passed=lambda case: case.get("passed") is True,
    )


PEER_INTERACTIVE_STYLE_SHAS = frozenset({
    "737c69fce7c362a4e49fb7f7869ed7237f4f8a35",
    "4ff346bbb56bb8f6b117c9d03b6f80eac32bc2f8",
    "d81320fadf92e5f865a851e6325cf94040b45197",
    "204788b9458a24145cce55cc3744b0bc793fbb0f",
    "bee55117c674ac1ab3ec44acc624e92d1f960e14",
    "0669de57f2eb0b80b418545ab5a8d9725c1c8f51",
    "a31f6eeaab3e0f952b76c7f1efa1a11ef2eb39ed",
    "fe865b12ce52f3469e7749b81dc3fc2a3206d3dc",
    "4f96ef3e64fd4d420bcfc2c5e4841b53fa299a76",
    "14d896a9366bca6df253af2aade8de4c09f98ba7",
    "663d8160eea50cf7c90207cc2611bbc2bac5813e",
})


def validate_peer_interactive_style_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    return _validate_inherited_browser_outputs(
        snapshot, root, run_path, run, report, binding, invocation, library,
        label="Interactive Material styles", stage="peer-interactive-styles", proof_kind="main-peer-interactive-styles-native",
        subject_shas=PEER_INTERACTIVE_STYLE_SHAS, checker="scripts/upstream-peer-interactive-style-evidence.mjs",
        review_path="compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v3.json",
        staged_count=11, case_passed=lambda case: case.get("passed") is True,
    )


TABLE_LOADED_FILES = frozenset({
    'scripts/browser-evidence-paths.mjs',
    'scripts/packed-consumer-evidence.mjs',
    'compatibility/rc/inherited-native-profiles.json',
    'compatibility/rc/overlay-inherited-toolchain-main-x64-provisional.json',
    'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json',
    'compatibility/rc/overlay-inherited-toolchain-main.json',
    'compatibility/rc/table-inherited-deps-main.json',
    'compatibility/rc/table-inherited-review/27dae25a420e76817a1209f373326084ae6dd11c.patch',
    'compatibility/rc/table-inherited-review/3b6ca5c9880996b57e08caffb408f6c12ed78de4.patch',
    'compatibility/rc/table-inherited-review/59b8f433c28e81c213668ccf7d220f12e3524635.patch',
    'compatibility/rc/table-inherited-toolchain-main.json',
    'fixtures/sass/stepper-historical-bridge-oracle.json',
    'package.json',
    'pnpm-lock.yaml',
    'projects/ngx-material-legacy/legacy-core/internal/common-module.ts',
    'projects/ngx-material-legacy/legacy-core/internal/sanity-checks.ts',
    'projects/ngx-material-legacy/legacy-core/internal/test-environment.ts',
    'projects/ngx-material-legacy/legacy-core/public-api.ts',
    'projects/ngx-material-legacy/legacy-table/cell.ts',
    'projects/ngx-material-legacy/legacy-table/internal/column-classes.ts',
    'projects/ngx-material-legacy/legacy-table/internal/definition-owner.ts',
    'projects/ngx-material-legacy/legacy-table/internal/public-constructor-context.ts',
    'projects/ngx-material-legacy/legacy-table/internal/table-construction-context.ts',
    'projects/ngx-material-legacy/legacy-table/internal/table-outlet.ts',
    'projects/ngx-material-legacy/legacy-table/row.ts',
    'projects/ngx-material-legacy/legacy-table/table-module.ts',
    'projects/ngx-material-legacy/legacy-table/table.ts',
    'projects/ngx-material-legacy/legacy-table/text-column.ts',
    'scripts/badge-high-contrast-contract.mjs',
    'scripts/bundle-consumer-harness.mjs',
    'scripts/check-companion-computed-styles.mjs',
    'scripts/check-upstream-audit-disposition.mjs',
    'scripts/chromium-debug-endpoint.mjs',
    'scripts/companion-bridge-peer-oracle.mjs',
    'scripts/companion-computed-cases.mjs',
    'scripts/consumer-animation-engine.mjs',
    'scripts/inherited-native-profiles.mjs',
    'scripts/npm-tooling-options.mjs',
    'scripts/overlay-inherited-archive.mjs',
    'scripts/rc_acceptance.py',
    'scripts/resolve-run-library.mjs',
    'scripts/revalidate-table-inherited.mjs',
    'scripts/safe-package-extract.mjs',
    'scripts/table-inherited-live-evidence.mjs',
    'scripts/table-inherited-native-run.mjs',
    'scripts/table-inherited-toolchain.mjs',
    'scripts/upstream-individual-evidence-scope.mjs',
    'scripts/upstream-inherited-execution-evidence.mjs',
    'scripts/upstream-packed-run-evidence.mjs',
    'scripts/upstream-table-inherited-evidence.mjs',
    'testing/table-inherited/consumer.ts',
    'testing/table-inherited/contracts.mjs',
    'testing/table-inherited/negative.ts',
    'testing/table-inherited/readonly-negative.ts',
    'testing/table-inherited/supplemental.ts',
    'tests/fixtures/stepper-material-16/shape-observation.json',
    'tests/fixtures/stepper-material-16/source-manifest.json',
    'toolchain-lock.json',
})
TABLE_SHAS = frozenset({
    '27dae25a420e76817a1209f373326084ae6dd11c',
    '3b6ca5c9880996b57e08caffb408f6c12ed78de4',
    '59b8f433c28e81c213668ccf7d220f12e3524635',
})

def validate_table_live_outputs(snapshot, root, run_path, run, report, binding, invocation, library):
    """Retain and replay both-mode table evidence even if the child failed."""
    cid = "upstream-audit-disposition"
    prefix = assertion_directory(cid, invocation) + "/"
    outputs = report.get("outputs")
    require(isinstance(outputs, list), "table: missing output roster")
    live_present = any(isinstance(r, dict) and isinstance(r.get("path"), str)
                       and r["path"].startswith(prefix + "table-live-") for r in outputs)
    ledger_path = root / "compatibility/f10/disposition-ledger/ledger.json"
    if not ledger_path.is_file() and not live_present:
        return []
    ledger_key = ("repository", "compatibility/f10/disposition-ledger/ledger.json")
    ledger = snapshot.json("repository", ledger_key[1], snapshot.roles.get(ledger_key, "table-ledger"))
    required = {e.get("sha") for e in ledger.get("entries", []) if isinstance(e, dict)
                and e.get("sha") in TABLE_SHAS and isinstance(e.get("individual_proof"), dict)
                and e["individual_proof"].get("proof_kind") == "main-table-inherited-native"}
    if not required and not live_present:
        return []
    assertion_path = prefix + "disposition-observations.json"
    assertions = [r for r in outputs if isinstance(r, dict) and r.get("path") == assertion_path]
    require(len(assertions) == 1, "table: missing or duplicate audit assertion")
    assertion = snapshot.json("run", assertion_path, "assertion-output", assertions[0])
    require(assertion.get("run_id") == run["run_id"] and assertion.get("invocation_id") == invocation
            and assertion.get("binding") == binding, "table: stale audit assertion")
    entries = assertion.get("inherited_execution_evidence")
    require(isinstance(entries, list), "table: missing inherited evidence")
    rows = [r for r in entries if isinstance(r, dict) and r.get("execution") == "live-packed-native-table"]
    require({r.get("sha") for r in rows} == required and len(rows) == len(required), "table: missing or duplicate subject result")
    expected = {}
    for row in rows:
        nonce, filename = row.get("nonce"), row.get("output")
        require(isinstance(nonce, str) and bool(re.fullmatch(r"[a-f0-9]{32}", nonce)) and filename == f"table-live-{nonce}.json"
                and row.get("run_id") == run["run_id"] and row.get("invocation_id") == invocation
                and row.get("library") == library, "table: wrong subject output identity")
        record = {"path": prefix + filename, "sha256": row.get("sha256"), "bytes": row.get("bytes")}
        require(record["path"] not in expected or expected[record["path"]] == record, "table: conflicting live output")
        expected[record["path"]] = record
    live_outputs = [r for r in outputs if isinstance(r, dict) and isinstance(r.get("path"), str)
                    and r["path"].startswith(prefix + "table-live-")]
    require(len(live_outputs) == len(expected) and {r.get("path") for r in live_outputs} == set(expected), "table: missing, duplicate or substituted live output")
    bootstrap_reader = "scripts/main-pnpm-bootstrap-source.mjs"
    table_loaded = TABLE_LOADED_FILES
    if (root / bootstrap_reader).is_file():
        table_loaded |= {bootstrap_reader, "scripts/source-verification-git.mjs"}
    for path in table_loaded:
        key = ("repository", path)
        if key in snapshot.files:
            checked_file(root, snapshot.files[key], "table existing source identity")
        else:
            snapshot.capture("repository", path, "table-checker")
    replays = {}
    for record in live_outputs:
        require(record == expected[record["path"]], "table: changed output identity")
        snapshot.checked("run", record, "assertion-output")
        args = {"root": str(root), "runDir": str(run_path.parent), "record": record, "binding": binding,
                "runId": run["run_id"], "invocation": invocation, "library": library}
        completed = subprocess.run(["node", str(root / "scripts/revalidate-table-inherited.mjs")],
                                   input=json.dumps(args), text=True, capture_output=True, cwd=root)
        require(completed.returncode == 0, "table: revalidation failed: " + completed.stderr.strip())
        replay = parse_json_value(completed.stdout.encode(), "table revalidation")
        require(replay.get("ok") is True and replay.get("record") == record, "table: wrong revalidation identity")
        inputs = replay.get("validated_run_files")
        require(isinstance(inputs, list) and len(inputs) >= 2, "table: missing validated stage inputs")
        seen_inputs = set()
        for item in inputs:
            require(isinstance(item, dict) and isinstance(item.get("path"), str)
                    and item["path"].startswith(prefix + "table-live-") and item["path"] not in seen_inputs,
                    "table: wrong or duplicate stage input")
            seen_inputs.add(item["path"])
            snapshot.checked("run", item, "table-live-input")
        replays[record["path"]] = replay
    for row in rows:
        replay = replays[prefix + row["output"]]
        modes = replay.get("modes")
        require(isinstance(modes, dict) and set(modes) == {"zoneful", "zoneless"} and modes == row.get("modes")
                and all(modes[m].get("cases", {}).get(row["sha"]) is True for m in modes)
                and row.get("ok") is True, "table: reported subject differs from re-evaluated observations")
    return [assertion_path, *expected]


def prepack_binding_for(run_id: str, inputs: dict[str, Any], environment: dict[str, Any],
                        oracles: dict[str, Any], matrix_sha256: str) -> dict[str, Any]:
    """Input identity assigned before packing; deliberately has no output digest."""
    require(isinstance(run_id, str) and bool(run_id.strip()), "missing prepack run ID")
    require(isinstance(matrix_sha256, str) and bool(_HEX64.fullmatch(matrix_sha256)), "invalid prepack matrix identity")
    require(isinstance(inputs, dict) and inputs.get("line") in ("main", "21.x"), "invalid prepack source line")
    for key in ("commit", "tree"):
        require(isinstance(inputs.get(key), str) and bool(_HEX40.fullmatch(inputs[key])), f"invalid prepack {key}")
    require(isinstance(inputs.get("inputs_sha256"), str) and bool(_HEX64.fullmatch(inputs["inputs_sha256"])), "invalid prepack source digest")
    require(type(inputs.get("clean")) is bool, "invalid prepack clean state")
    require(isinstance(environment, dict) and bool(environment) and isinstance(oracles, dict) and bool(oracles), "missing prepack environment/oracles")
    return {"phase": "prepack", "run_id": run_id, "source_commit": inputs["commit"],
            "source_tree": inputs["tree"], "source_line": inputs["line"],
            "inputs_sha256": inputs["inputs_sha256"], "input_clean": inputs["clean"],
            "environment_sha256": json_digest(environment), "oracles_sha256": json_digest(oracles),
            "matrix_sha256": matrix_sha256}


def strings(value: Any, label: str, *, nonempty: bool = True) -> list[str]:
    require(isinstance(value, list), f"{label}: expected a list")
    require(not nonempty or bool(value), f"{label}: empty set")
    require(all(isinstance(v, str) and v.strip() == v and bool(v) for v in value), f"{label}: invalid identifier")
    require(len(value) == len(set(value)), f"{label}: duplicate identifier")
    return value


def contained_file(root: Path, value: Any, *, single_link: bool = False) -> Path:
    require(isinstance(value, str) and bool(value) and "\\" not in value, "invalid relative evidence path")
    rel = PurePosixPath(value)
    require(not rel.is_absolute() and all(p not in ("..", ".", "") for p in value.split("/")), f"unsafe evidence path: {value}")
    base = root.resolve()
    cursor = base
    for component in rel.parts:
        cursor = cursor / component
        require(not cursor.is_symlink(), f"symlink in evidence path: {value}")
    require(cursor.is_file(), f"missing evidence file: {value}")
    if single_link:
        require(cursor.stat().st_nlink == 1, f"hard-linked run evidence file: {value}")
    require(cursor.resolve().is_relative_to(base), f"evidence path leaves its root: {value}")
    return cursor


def checked_file(root: Path, record: Any, label: str, *, single_link: bool = False) -> Path:
    require(isinstance(record, dict), f"{label}: missing file identity")
    path = contained_file(root, record.get("path"), single_link=single_link)
    require(isinstance(record.get("sha256"), str) and bool(_HEX64.fullmatch(record["sha256"])), f"{label}: invalid SHA-256")
    require(type(record.get("bytes")) is int and record["bytes"] > 0, f"{label}: invalid byte length")
    require(path.stat().st_size == record["bytes"] and sha256_file(path) == record["sha256"], f"{label}: bytes/hash mismatch")
    return path


def validate_matrix(matrix: dict[str, Any]) -> dict[str, dict[str, Any]]:
    require(type(matrix.get("schema_version")) is int and matrix["schema_version"] == 1 and matrix.get("id") == "full-verify", "not the full-verify matrix")
    rows = matrix.get("checks")
    require(isinstance(rows, list) and bool(rows), "full-verify matrix has no checks")
    by_id: dict[str, dict[str, Any]] = {}
    covered: set[str] = set()
    for row in rows:
        require(isinstance(row, dict), "invalid matrix row")
        cid = row.get("check_id")
        require(isinstance(cid, str) and cid in CHECK_CONTRACT, f"unknown required check: {cid}")
        require(cid not in by_id, f"duplicate check: {cid}")
        require(row.get("required") is True and type(row.get("implemented")) is bool, f"{cid}: required/implemented must be booleans, required must stay true")
        spec = row.get("acceptance")
        require(isinstance(spec, dict), f"{cid}: acceptance contract missing")
        gates, kind, subjects, groups = CHECK_CONTRACT[cid]
        require(set(strings(spec.get("gates"), f"{cid}.gates")) == set(gates), f"{cid}: gate routing changed")
        require(spec.get("subject_kind") == kind and strings(spec.get("subject_ids"), f"{cid}.subject_ids") == list(subjects), f"{cid}: subject contract changed")
        cases = spec.get("cases_by_line")
        require(isinstance(cases, dict) and set(cases) == {"main", "21.x"}, f"{cid}: both source-line case sets required")
        for line, case_groups in cases.items():
            require(isinstance(case_groups, dict) and set(case_groups) == set(groups), f"{cid}/{line}: missing or unknown case group")
            seen: set[str] = set()
            for group, ids in case_groups.items():
                if ids is None:
                    continue  # A documented unresolved roster is valid config, not acceptance.
                listed = strings(ids, f"{cid}/{line}/{group}")
                require(not seen.intersection(listed), f"{cid}/{line}: case occurs in multiple groups")
                seen.update(listed)
        if cid == "typeahead-execution":
            require(cases["main"]["focused-typeahead"] == list(TYPEAHEAD_CASES) and cases["21.x"]["focused-typeahead"] is None, f"{cid}: fixed main roster required")
        if cid == "source-contract-regressions":
            for line, case_groups in cases.items():
                require(case_groups["current-source-regressions"] == list(SOURCE_REGRESSION_CASES),
                        f"{cid}/{line}: both exact full source regression cases are mandatory")
        covered.update(gates)
        by_id[cid] = row
    require(set(by_id) == set(CHECK_CONTRACT), f"matrix omitted mandatory checks: {sorted(set(CHECK_CONTRACT) - set(by_id))}")
    require(covered == GATES, "matrix does not route every G01-G13 automatic prerequisite")
    require(matrix.get("required_reviews") == list(REQUIRED_REVIEWS), "manual review requirements must remain explicit")
    return by_id


def expected_cases(row: dict[str, Any], line: str) -> list[str]:
    result: list[str] = []
    for group, ids in row["acceptance"]["cases_by_line"][line].items():
        require(ids is not None, f"{row['check_id']}/{line}: unresolved case roster {group}")
        result.extend(strings(ids, f"{row['check_id']}/{group}"))
    return result


def binding_for(run: dict[str, Any], matrix_sha256: str) -> dict[str, Any]:
    """The coordinator freezes this before any checks run; children copy it."""
    source = run.get("source")
    require(isinstance(source, dict), "missing source identity")
    for key in ("commit", "git_tree_sha"):
        require(isinstance(source.get(key), str) and bool(_HEX40.fullmatch(source[key])), f"invalid source {key}")
    require(isinstance(source.get("content_sha256"), str) and bool(_HEX64.fullmatch(source["content_sha256"])), "invalid source content identity")
    require(source.get("line") in ("main", "21.x"), "invalid source line")
    for key in ("environment", "oracles"):
        require(isinstance(run.get(key), dict) and bool(run[key]), f"missing {key} identity")
    environment = run['environment']
    for key in ('lock_sha256', 'install_policy_sha256'):
        require(isinstance(environment.get(key), str) and bool(_HEX64.fullmatch(environment[key])), f'invalid environment {key}')
    require(isinstance(environment.get('chainman_revision'), str) and bool(_HEX40.fullmatch(environment['chainman_revision'])), 'missing pinned Chainman identity')
    versions = environment.get('tool_versions')
    require(isinstance(versions, dict) and all(isinstance(versions.get(k), str) and versions[k].strip() for k in ('node', 'npm', 'pnpm')), 'missing tool versions')
    for key in ('historical', 'current_peer'):
        require(isinstance(run['oracles'].get(key), list) and bool(run['oracles'][key]), f'missing oracle set {key}')
    inputs = run.get('execution_inputs')
    require(isinstance(inputs, dict) and inputs.get('commit') == source['commit'] and inputs.get('tree') == source['git_tree_sha'], 'missing checker/source input snapshot')
    require(inputs.get('line') == source['line'] and type(inputs.get('clean')) is bool and type(source.get('clean')) is bool, 'invalid source-line/clean input binding')
    require(isinstance(inputs.get('inputs_sha256'), str) and bool(_HEX64.fullmatch(inputs['inputs_sha256'])), 'invalid checker/source input digest')
    artifacts = run.get('artifacts')
    require(isinstance(artifacts, list) and bool(artifacts), 'missing frozen artifact identities')
    return {
        'run_id': run.get('run_id'),
        'pack_execution_sha256': json_digest(run.get('pack_execution')),
        'pack_metadata_sha256': json_digest(run.get('pack_metadata')),
        'artifacts_sha256': json_digest(artifacts),
        'inputs_sha256': inputs['inputs_sha256'],
        'input_clean': inputs['clean'],
        'source_clean': source['clean'],
        'source_line': source['line'],
        "source_commit": source["commit"],
        "source_tree": source["git_tree_sha"],
        "source_content_sha256": source["content_sha256"],
        "environment_sha256": json_digest(run["environment"]),
        "oracles_sha256": json_digest(run["oracles"]),
        "matrix_sha256": matrix_sha256,
    }


def validate_typeahead_observation(snapshot, run, binding, invocation, output_paths):
    """Bind the focused report to actual selected results and retained input bytes."""
    prefix = assertion_directory("typeahead-execution", invocation)
    observation_path = prefix + "/observation.json"
    require(observation_path in output_paths, "typeahead: observation is not an output")
    obs = snapshot.json("run", observation_path, "assertion-output")
    library = next(a for a in run["artifacts"] if a["id"] == "library")
    require(obs.get("schema_version") == 1 and obs.get("kind") == "typeahead-execution" and obs.get("sha") == "ff36c80f9c7a14f0e9f36eafc3e1423d34e7c916", "typeahead: wrong observation identity")
    require(obs.get("run_id") == run["run_id"] and obs.get("line") == "main" and obs.get("invocation_id") == invocation and obs.get("binding") == binding, "typeahead: wrong execution binding")
    require(obs.get("library") == {"sha256": library["sha256"], "bytes": library["bytes"]} and obs.get("inputs_unchanged") is True, "typeahead: wrong artifact or changed inputs")
    files = obs.get("files")
    required = {"raw-report.json", "commands.json", "inputs-before.json", "metafile.json", "bundle.js", "bundle-inputs.json", "entry.generated.ts"}
    require(isinstance(files, dict) and set(files) == required, "typeahead: missing or unknown support files")
    for name, identity in files.items():
        path = prefix + "/" + name
        require(path in output_paths and isinstance(identity, dict) and set(identity) == {"sha256", "bytes"}, "typeahead: missing support output")
        snapshot.checked("run", {"path": path, **identity}, "assertion-output")
    raw = snapshot.json("run", prefix + "/raw-report.json", "assertion-output")
    specs = raw.get("specs")
    require(isinstance(specs, list) and all(isinstance(r, dict) and type(r.get("skipped")) is bool for r in specs), "typeahead: invalid spec statuses")
    selected = [r for r in specs if r["skipped"] is False]
    require(raw.get("subject_mode") == "artifact" and raw.get("mode") == "normal" and raw.get("run_id") == run["run_id"] and raw.get("artifact_sha256") == library["sha256"], "typeahead: raw result binding mismatch")
    require(isinstance(raw.get("totals"), dict) and all(type(v) is int for v in raw["totals"].values()) and raw.get("totals") == {"executed": 496, "passed": 9, "failed": 0, "skipped": 487} and obs.get("counts") == raw["totals"] and raw.get("failures") == [] and len(raw.get("specs", [])) == 496, "typeahead: incomplete results")
    require(obs.get("selected_cases") == selected and [r.get("full_name") for r in selected] == list(TYPEAHEAD_CASES) and all(r.get("success") is True for r in selected), "typeahead: selected case results differ")
    require(all(sum(r.get("full_name") == name for r in specs) == 1 for name in TYPEAHEAD_CASES), "typeahead: duplicate case")
    peers = {"fesm2022/_list-key-manager-chunk.mjs": "63042ad0a8264bfedfaac1c03d2b0eee450bcd7890a09792dc83256195e00057", "fesm2022/_typeahead-chunk.mjs": "c26eed04140a44b175020b75b3a16bf73c2913a064ae61c79dc744d5fa3e4622"}
    require(obs.get("peer_version") == "22.1.7" and obs.get("peer_members") == peers and type(obs.get("extracted_files")) is int and obs["extracted_files"] > 0, "typeahead: invalid peer or extraction identity")
    initial = snapshot.json("run", prefix + "/inputs-before.json", "assertion-output")
    require(initial.get("artifact") == library["sha256"] and initial.get("peer") == peers, "typeahead: wrong input snapshot")
    _, log_bytes = snapshot.capture("run", prefix + "/commands.json", "assertion-output")
    log = parse_json_value(log_bytes, prefix + "/commands.json")
    require(isinstance(log, list) and len(log) == 3, "typeahead: incomplete command log")
    commands = ["testing/legacy-runner/build.mjs", "testing/legacy-runner/build.mjs", "node_modules/karma/bin/karma"]
    require(all(isinstance(row, dict) and type(row.get("exit_code")) is int and row["exit_code"] == 0 and isinstance(row.get("command"), list) and len(row["command"]) >= 2 and row["command"][1] == expected for row, expected in zip(log, commands)), "typeahead: failed or unexpected command")
    meta = snapshot.json("run", prefix + "/metafile.json", "assertion-output")
    graph = snapshot.json("run", prefix + "/bundle-inputs.json", "assertion-output")
    require(isinstance(meta.get("inputs"), dict) and isinstance(graph.get("inputs"), list) and graph.get("schema_version") == 1 and graph["inputs"] and all(isinstance(row, dict) for row in graph["inputs"]), "typeahead: invalid bundle graph")
    rows = graph["inputs"]
    require([row.get("key") for row in rows] == list(meta["inputs"]) and any(row.get("origin") == "artifact" for row in rows) and any(row.get("origin") == "generated" and row.get("path") == "entry.generated.ts" for row in rows), "typeahead: incomplete bundle graph")
    require(all(any(row.get("origin") == "dependency" and isinstance(row.get("path"), str) and row["path"].endswith("@angular/cdk/" + path) and row.get("sha256") == digest for row in rows) for path, digest in peers.items()), "typeahead: missing peer inputs")
    return obs


def evaluate_run(
    root: Path,
    run_path: Path,
    *,
    matrix_sha256: str,
    binding: dict[str, Any],
    process_results: dict[str, int],
    invocation_ids: dict[str, str],
) -> dict[str, Any]:
    """Read-only evaluation; process_results/IDs come from the coordinator, not reports.

    Checks mechanics and completeness, not honesty of a compromised test runner
    or human approval. Call only for trusted, reviewed execution. No approvals
    are inferred from reviewer names or arbitrary status strings in JSON.
    """
    errors: dict[str, list[str]] = {}
    passed: list[str] = []
    validated_reports: dict[str, str] = {}
    typeahead_files: list[dict[str, Any]] = []
    audit_files: list[dict[str, Any]] = []
    snapshot = EvidenceSnapshot(root, run_path.parent)
    assertion_paths: list[tuple[str, str]] = []
    run_id = None
    line = None
    try:
        run = snapshot.json("run", run_path.name, "manifest")
        manifest_digest = snapshot.files[("run", run_path.name)]["sha256"]
        run_id = run.get("run_id")
        require(isinstance(run_id, str) and bool(run_id.strip()), "missing run ID")
        require(run.get("template") is False and type(run.get("schema_version")) is int and run["schema_version"] == 1, "not an executed schema_version 1 run")
        require(run.get("stage") == "draft" and run.get("purpose") == "candidate", "full acceptance requires an unsealed candidate run")
        require(run.get("source", {}).get("clean") is True and run.get('execution_inputs', {}).get('clean') is True, "full acceptance requires clean source")
        require(binding_for(run, matrix_sha256) == binding, "run identity changed during execution")
        require(run["environment"].get("mode") == "host-nix", "full acceptance requires the declared host-nix execution mode")
        line = run["source"]["line"]
        matrix_rel = "compatibility/rc/matrices/full-verify.json"
        matrix = snapshot.json("repository", matrix_rel, "matrix")
        require(snapshot.files[("repository", matrix_rel)]["sha256"] == matrix_sha256, "reviewed expected matrix changed during execution")
        require(run.get("expected_matrix") == {"path": "compatibility/rc/matrices/full-verify.json", "sha256": matrix_sha256}, "run is not bound to the full expected matrix")
        checks = validate_matrix(matrix)
        require(isinstance(process_results, dict) and isinstance(invocation_ids, dict), 'invalid coordinator execution record')
        require(set(process_results) <= set(checks) and set(invocation_ids) <= set(checks), "unknown invocation/check result")
        require(all(isinstance(v, str) and bool(_INVOCATION.fullmatch(v)) for v in invocation_ids.values()), 'invalid invocation identity')
        require(len(set(invocation_ids.values())) == len(invocation_ids), "duplicate invocation identity")
        artifacts: dict[str, dict[str, Any]] = {}
        paths: set[str] = set()
        require(isinstance(run.get("artifacts"), list), "missing artifacts")
        for artifact in run["artifacts"]:
            require(isinstance(artifact, dict) and artifact.get("id") in ("library", "migrate-cli"), "unknown artifact")
            aid = artifact["id"]
            require(aid not in artifacts, f"duplicate artifact ID: {aid}")
            path = snapshot.checked("run", artifact, "artifact")
            require(str(path) not in paths, "different artifact subjects share one path")
            paths.add(str(path))
            artifacts[aid] = {"sha256": artifact["sha256"], "bytes": artifact["bytes"]}
        require("library" in artifacts, "missing library artifact")
        metadata_identity = run.get("pack_metadata")
        require(isinstance(metadata_identity, dict), "missing pack metadata identity")
        metadata = snapshot.json("run", metadata_identity.get("path"), "pack-metadata", metadata_identity)
        library_record = next(item for item in run['artifacts'] if item['id'] == 'library')
        require(metadata.get('tarball') == library_record['path'], "pack metadata names a different library artifact")
        pack_identity = run.get("pack_execution")
        require(isinstance(pack_identity, dict), "missing prepack execution identity")
        pack = snapshot.json("run", pack_identity.get("path"), "pack-execution", pack_identity)
        expected_prepack = prepack_binding_for(run_id, run["execution_inputs"], run["environment"], run["oracles"], matrix_sha256)
        require(type(pack.get("schema_version")) is int and pack["schema_version"] == 1 and pack.get("check_id") == "pack-library" and pack.get("run_id") == run_id,
                "invalid pack execution record")
        require(pack.get("binding") == expected_prepack and pack.get("invocation_id") == invocation_ids.get("pack-library"),
                "pack execution does not match prepack input/invocation identity")
        require(pack.get("status") == "completed" and type(pack.get("exit_code")) is int
                and pack["exit_code"] == 0 and pack["exit_code"] == process_results.get("pack-library"),
                "pack child failed or was not completed")
        require(isinstance(pack.get("command"), list) and bool(pack["command"]) and isinstance(pack.get("started_at"), str)
                and isinstance(pack.get("finished_at"), str), "missing pack invocation chronology/command")
        execution_identity = run.get("execution_record")
        require(isinstance(execution_identity, dict), "missing coordinator execution record")
        execution = snapshot.json("run", execution_identity.get("path"), "execution-record", execution_identity)
        require(type(execution.get("schema_version")) is int and execution["schema_version"] == 1 and execution.get("run_id") == run_id
                and execution.get("binding") == binding and execution.get("process_results") == process_results
                and execution.get("invocation_ids") == invocation_ids,
                "coordinator execution record disagrees with captured execution")
    except (EvidenceError, TypeError, KeyError, AttributeError, OSError) as error:
        errors["run"] = [str(error)]
        return _summary(run_id, line, passed, errors)

    for cid, row in checks.items():
        try:
            require(row["implemented"] is True, f"{cid}: runner not implemented")
            expected = expected_cases(row, line)
            actual_exit = process_results.get(cid)
            invocation = invocation_ids.get(cid)
            require(isinstance(invocation, str) and bool(invocation), f"{cid}: missing invocation identity")
            report_rel = f"reports/{cid}.json"
            report = snapshot.json("run", report_rel, "report")
            if cid == "upstream-audit-disposition":
                prior_files = set(snapshot.files)
                require(report.get("run_id") == run_id and report.get("invocation_id") == invocation and report.get("binding") == binding,
                        "datepicker: wrong report identity")
                captured = validate_datepicker_live_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured)
                captured = validate_sort_focused_disable_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_table_live_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_overlay_live_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_overlay_structure_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_overlay_lifecycle_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_portal_lifecycle_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_peer_collections_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_table_cell_roles_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_key_manager_signals_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_input_inherited_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_focus_traps_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_tree_roving_focus_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_table_sticky_layout_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                captured = validate_peer_interactive_style_outputs(snapshot, root, run_path, run, report, binding, invocation, artifacts["library"])
                assertion_paths.extend((cid, path) for path in captured if (cid, path) not in assertion_paths)
                audit_files = [snapshot.files[key] for key in sorted(snapshot.files.keys() - prior_files)
                               if snapshot.roles[key] != "assertion-output"]
            require(type(actual_exit) is int and actual_exit == 0, f"{cid}: child failed or was not invoked (exit={actual_exit})")
            report_path = run_path.parent / report_rel
            report_digest = snapshot.files[("run", report_rel)]["sha256"]
            require(report.get("schema_version") == 1 and type(report.get("schema_version")) is int and report.get("template") is False, f"{cid}: invalid report schema")
            require(report.get("run_id") == run_id and report.get("check_id") == cid and report.get("line") == line, f"{cid}: wrong run/check/line")
            require(report.get("invocation_id") == invocation and report.get("binding") == binding, f"{cid}: stale or mismatched execution identity")
            if cid == "pack-library":
                require(report.get("evidence_origin") == "coordinator" and report.get("prepack_binding") == expected_prepack,
                        "pack-library: coordinator-owned evidence must preserve the actual prepack binding")
            require(report.get("coverage") == "complete", f"{cid}: passing slice is not full acceptance")
            require(report.get("result") == "pass" and type(report.get("exit_code")) is int and report["exit_code"] == 0, f"{cid}: unsuccessful report")
            spec = row["acceptance"]
            require(report.get("subject_kind") == spec["subject_kind"] and report.get("subject_ids") == spec["subject_ids"], f"{cid}: wrong evidence subject")
            subjects = {aid: artifacts[aid] for aid in spec["subject_ids"] if aid != "source" and aid in artifacts}
            require(all(aid == "source" or aid in subjects for aid in spec["subject_ids"]), f"{cid}: missing required artifact subject")
            require(report.get("artifacts") == subjects, f"{cid}: wrong library/CLI bytes")
            for key in ("expected_case_ids", "discovered_case_ids", "executed_case_ids", "passed_case_ids"):
                got = strings(report.get(key), f"{cid}.{key}")
                missing = sorted(set(expected) - set(got))
                extra = sorted(set(got) - set(expected))
                require(not missing and not extra, f"{cid}.{key}: missing={len(missing)} {missing[:8]}, unexpected={len(extra)} {extra[:8]}")
            for key, expected_count in (("passed", len(expected)), ("failed", 0), ("skipped", 0)):
                require(type(report.get(key)) is int and report[key] == expected_count, f"{cid}: invalid {key} count")
            for key in ("failed_case_ids", "skipped_case_ids", "unresolved_case_ids", "exceptions"):
                require(report.get(key) == [], f"{cid}: {key} must be empty; declarations cannot approve deviations")
            outputs = report.get("outputs")
            require(isinstance(outputs, list) and bool(outputs), f"{cid}: missing assertion outputs")
            output_paths: set[str] = set()
            for output in outputs:
                require(isinstance(output, dict), f"{cid}: invalid assertion output")
                prefix = assertion_directory(cid, invocation) + "/"
                require(isinstance(output.get("path"), str) and output["path"].startswith(prefix),
                        f"{cid}: assertion output must be in its check-owned invocation directory")
                path = snapshot.checked("run", output, "assertion-output")
                require(path.stat().st_nlink == 1, f"{cid}: hard-linked input/report bytes cannot serve as assertion evidence")
                require(path.name not in ("run.json", "execution-record.json", "pack-execution.json", "pack-meta.json", "full-verify.json")
                        and not path.name.endswith((".sha256", ".sha512", ".sha1")), f"{cid}: input/control file is not an assertion output")
                assertion_paths.append((cid, output["path"]))
                require(output["path"] not in output_paths, f"{cid}: duplicate output")
                output_paths.add(output["path"])
            if cid == "typeahead-execution":
                validate_typeahead_observation(snapshot, run, binding, invocation, output_paths)
                # Replay the very same finite validator used by upstream admission,
                # with identities from the coordinator, not from the child report.
                observation = next(item for item in outputs if item["path"] == assertion_directory(cid, invocation) + "/observation.json")
                request = {"line": line, "runId": run_id, "runDir": str(run_path.parent), "binding": binding,
                           "packedConsumerExecution": {"run_id": run_id, "exit_code": process_results.get("packed-consumer"), "invocation_id": invocation_ids.get("packed-consumer")},
                           "typeaheadExecution": {"run_id": run_id, "exit_code": actual_exit, "invocation_id": invocation, "output": observation}}
                completed = subprocess.run(["node", str(root / "scripts/revalidate-typeahead.mjs")], input=json.dumps({"root": str(root), "request": request}), text=True, capture_output=True, cwd=root)
                require(completed.returncode == 0, f"{cid}: shared finite validation failed: {completed.stderr.strip()}")
                outcome = parse_json_value(completed.stdout.encode(), "typeahead shared validator")
                require(outcome.get("ok") is True and outcome.get("invocation_id") == invocation and outcome.get("output") == observation, f"{cid}: shared validator identity mismatch")
                register_typeahead_files(snapshot, outcome.get("validated_files"))
                typeahead_files = outcome["validated_files"]
            cases = report.get("case_results")
            require(isinstance(cases, list) and len(cases) == len(expected), f"{cid}: missing per-case assertion results")
            case_ids: set[str] = set()
            for case in cases:
                require(isinstance(case, dict), f"{cid}: invalid case result")
                case_id = case.get("case_id")
                require(isinstance(case_id, str) and case_id in expected and case_id not in case_ids, f"{cid}: duplicate/unknown case result")
                require(case.get("result") == "pass" and case.get("kind") == "assertion", f"{cid}/{case_id}: skipped/name-only/probe is not product coverage")
                refs = strings(case.get("output_paths"), f"{cid}/{case_id}.output_paths")
                require(set(refs) <= output_paths, f"{cid}/{case_id}: missing assertion output reference")
                case_ids.add(case_id)
            require(sha256_file(report_path) == report_digest, f"{cid}: report changed during evaluation")
            validated_reports[cid] = report_digest
            passed.append(cid)
        except (EvidenceError, TypeError, KeyError, AttributeError, OSError) as error:
            errors[cid] = [str(error)]
    # A relocated input, hardlink or copied report is still not assertion evidence.
    if assertion_paths:
        reserved_files = set()
        reserved_contents = set()
        try:
            for key, record in snapshot.files.items():
                if snapshot.roles[key] == "assertion-output":
                    continue
                scope, relative = key
                stat = contained_file(snapshot.roots[scope], relative).stat()
                reserved_files.add((stat.st_dev, stat.st_ino))
                reserved_contents.add((record["sha256"], record["bytes"]))
        except (EvidenceError, OSError) as error:
            for cid, _ in assertion_paths:
                errors[cid] = [str(error)]
        else:
            for cid, relative in assertion_paths:
                try:
                    stat = contained_file(run_path.parent, relative).stat()
                    record = snapshot.files[("run", relative)]
                    require((stat.st_dev, stat.st_ino) not in reserved_files and
                            (record["sha256"], record["bytes"]) not in reserved_contents,
                        f"{cid}: input/report bytes cannot serve as assertion evidence: {relative}")
                except (EvidenceError, OSError) as error:
                    errors[cid] = [str(error)]
    try:
        snapshot.revalidate()
    except (EvidenceError, OSError) as error:
        errors["run"] = [str(error)]
    passed = [cid for cid in passed if cid not in errors]
    summary = _summary(run_id, line, passed, errors)
    summary["validated_reports"] = validated_reports
    summary["validated_manifest_sha256"] = manifest_digest
    summary["validated_files"] = snapshot.inventory()
    summary["typeahead_validated_files"] = typeahead_files
    summary["audit_validated_files"] = audit_files
    return summary


def _summary(run_id: Any, line: Any, passed: list[str], errors: dict[str, list[str]]) -> dict[str, Any]:
    return {
        "schema_version": 1,
        "role": "automatic RC completeness evaluation",
        "run_id": run_id,
        "line": line,
        "automatic_product_result": "pass" if not errors else "incomplete",
        "complete_checks": passed,
        "incomplete_checks": errors,
        "required_review_state": "pending",
        "required_reviews": list(REQUIRED_REVIEWS),
        "engineering_admission": "not-decided",
        "g_gates_claimed": [],
        "limitations": [
            "Validates trusted execution evidence; does not authenticate a self-written approval.",
            "Both-line release-set review, applicable exception authority and publication remain separate.",
        ],
    }
