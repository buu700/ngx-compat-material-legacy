#!/usr/bin/env python3
"""Run product verification or audit an existing verification closure."""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
from importlib.util import module_from_spec, spec_from_file_location
import json
from pathlib import Path
import shutil
import subprocess
import sys

from archive_run_closure import ClosureError, check_closure, write_closure
from rc_acceptance import (
    EvidenceError, assertion_directory, checked_file, contained_file, evaluate_run, read_json,
    sha256_file as evidence_sha256, validate_matrix,
)

# The full acceptance reader also owns the product runners, execution identities,
# packing and report writers. Full sealing continues to use its full evaluator.
spec = spec_from_file_location('rc_evidence_coordinator', Path(__file__).with_name('rc-verify.py'))
coordinator = module_from_spec(spec)
spec.loader.exec_module(coordinator)

RELEASE_AUDIT_CHECKS = (
    'dependency-eligibility', 'upstream-audit-disposition', 'source-contract-regressions',
)


def run_audit_checks(out_dir, run_id, line):
    commands = (
        (
            'dependency-eligibility', 'scripts/check-dependency-eligibility.py',
            ['--lookup', '--report', str(out_dir / 'dependency-eligibility-observation.json')],
            ['Live registry maturity and advisory disposition for the release dependencies and toolchain.'],
        ),
        (
            'upstream-audit-disposition', 'scripts/check-upstream-audit-disposition.mjs',
            ['--admission', '--line', line, '--report', str(out_dir / 'upstream-audit-structural.json')],
            ['Consumes the product run and its source-bound dependency observation.'],
        ),
    )
    results = {}
    for check_id, script, arguments, limitations in commands:
        code = coordinator.run_node(script, arguments)
        coordinator.write_check_report(out_dir, run_id, line, check_id, exit_code=code, limitations=limitations)
        results[check_id] = 'pass' if code == 0 else 'fail'
    # The fault suites qualify the upstream audit's source readers.
    coordinator.run_source_contract_regressions(out_dir, run_id, line, results, [])
    return results


def write_execution_record(evidence):
    draft = evidence.manifest
    record = {
        'schema_version': 1, 'run_id': draft['run_id'], 'binding': evidence.binding,
        'invocation_ids': evidence.invocations, 'process_results': evidence.exit_codes,
        'recorded_at': datetime.now(timezone.utc).isoformat(),
    }
    record_path = evidence.run_dir / 'execution-record.json'
    record_path.write_text(json.dumps(record, indent=2) + '\n')
    draft['execution_record'] = {'path': record_path.name, 'sha256': evidence_sha256(record_path),
                                 'bytes': record_path.stat().st_size}
    run_path = evidence.run_dir / 'run.json'
    run_path.write_text(json.dumps(draft, indent=2) + '\n')
    return run_path


def evaluate_product_run(run_path, evidence):
    """Scope the full evaluator's result to checks owned by product verification."""
    if set(RELEASE_AUDIT_CHECKS) & (evidence.invocations.keys() | evidence.exit_codes.keys()):
        raise EvidenceError('product verification must not invoke the audit checks')
    result = evaluate_run(coordinator.ROOT, run_path, matrix_sha256=evidence.matrix_digest,
        binding=evidence.binding, process_results=evidence.exit_codes, invocation_ids=evidence.invocations)
    for check in RELEASE_AUDIT_CHECKS:
        result['incomplete_checks'].pop(check, None)
    result['automatic_product_result'] = 'incomplete' if result['incomplete_checks'] else 'pass'
    result['pending_audit_checks'] = list(RELEASE_AUDIT_CHECKS)
    return result


def restore_typeahead_output(evidence, completeness):
    """Restore the archived output identity forwarded to upstream admission."""
    check_id = 'typeahead-execution'
    if check_id not in completeness['complete_checks']:
        return
    report_path = contained_file(evidence.run_dir, f'reports/{check_id}.json', single_link=True)
    if evidence_sha256(report_path) != completeness['validated_reports'].get(check_id):
        raise EvidenceError('product Typeahead report differs from its verification summary')
    report = read_json(report_path)
    invocation = evidence.invocations.get(check_id)
    output_path = f'{assertion_directory(check_id, invocation)}/observation.json'
    if (report.get('run_id') != evidence.manifest['run_id'] or report.get('check_id') != check_id
            or report.get('line') != evidence.manifest['source']['line']
            or report.get('invocation_id') != invocation or report.get('binding') != evidence.binding
            or report.get('result') != 'pass' or report.get('coverage') != 'complete'
            or type(report.get('exit_code')) is not int or report['exit_code'] != 0
            or type(evidence.exit_codes.get(check_id)) is not int or evidence.exit_codes[check_id] != 0):
        raise EvidenceError('product Typeahead report differs from its recorded execution')
    outputs = [record for record in report['outputs'] if record.get('path') == output_path]
    if len(outputs) != 1:
        raise EvidenceError('product Typeahead report must identify one owned observation')
    checked_file(evidence.run_dir, outputs[0], 'product Typeahead observation', single_link=True)
    evidence.outputs[check_id] = outputs


def audit_existing_run(argv):
    """Preserve the product closure and write audit evidence into a new run directory."""
    parser = argparse.ArgumentParser(prog='just audit')
    parser.add_argument('--run', type=Path, required=True, help='Product verification run.json')
    parser.add_argument('--out', type=Path, required=True, help='New directory for the audited closure')
    args = parser.parse_args(argv)
    run_path = (coordinator.ROOT / args.run).resolve(strict=True)
    if run_path.name != 'run.json':
        raise EvidenceError('--run must name the product run.json')
    source_dir = run_path.parent
    out_dir = coordinator.run_output_directory(coordinator.ROOT / args.out)
    if out_dir.is_relative_to(source_dir) or out_dir.exists():
        raise EvidenceError('--out must be a new directory outside the product run')
    original = check_closure(source_dir, coordinator.ROOT)
    product_summary = read_json(source_dir / 'verify-summary.json')
    if product_summary.get('pending_audit_checks') != list(RELEASE_AUDIT_CHECKS):
        raise EvidenceError('audit requires a product-only candidate run')
    before = coordinator.source_fingerprint(coordinator.ROOT)
    if not before['clean'] or before != read_json(run_path).get('execution_inputs'):
        raise EvidenceError('the checkout differs from the product verification source')
    shutil.copytree(source_dir, out_dir, symlinks=True)
    if check_closure(out_dir, coordinator.ROOT) != original:
        raise EvidenceError('product closure changed during copying')
    (out_dir / 'closure-index.json').unlink()

    draft = read_json(out_dir / 'run.json')
    summary_path = out_dir / 'verify-summary.json'
    summary = read_json(summary_path)
    if (draft.get('stage') != 'draft' or draft.get('purpose') != 'candidate'
            or summary.get('pending_audit_checks') != list(RELEASE_AUDIT_CHECKS)
            or 'source-drift' in summary['completeness']['incomplete_checks']):
        raise EvidenceError('audit requires a product-only candidate run with stable source inputs')
    if before != draft.get('execution_inputs'):
        raise EvidenceError('the checkout differs from the product verification source')
    matrix_digest = evidence_sha256(coordinator.MATRIX_PATH)
    record = read_json(checked_file(out_dir, draft.get('execution_record'), 'product execution record'))
    coordinator.ACTIVE_RUN = coordinator.RunEvidence(draft, out_dir, matrix_digest)
    if (record.get('schema_version') != 1 or record.get('run_id') != draft['run_id']
            or record.get('binding') != coordinator.ACTIVE_RUN.binding):
        raise EvidenceError('product execution record differs from its run')
    coordinator.ACTIVE_RUN.invocations.update(record['invocation_ids'])
    coordinator.ACTIVE_RUN.exit_codes.update(record['process_results'])
    if set(RELEASE_AUDIT_CHECKS) & (coordinator.ACTIVE_RUN.invocations.keys() | coordinator.ACTIVE_RUN.exit_codes.keys()):
        raise EvidenceError('product execution record already contains audit invocations')
    restore_typeahead_output(coordinator.ACTIVE_RUN, summary['completeness'])

    audit_results = run_audit_checks(out_dir, draft['run_id'], draft['source']['line'])
    if coordinator.source_fingerprint(coordinator.ROOT) != before:
        raise EvidenceError('source, checker or tool inputs changed during audit')
    for member in original['files']:
        path = contained_file(out_dir, member['path'], single_link=True)
        if path.stat().st_size != member['bytes'] or evidence_sha256(path) != member['sha256']:
            raise EvidenceError(f'product closure changed during audit: {member["path"]}')
    product_manifest = (out_dir / 'run.json').read_bytes()
    run_path = write_execution_record(coordinator.ACTIVE_RUN)
    completeness = evaluate_run(coordinator.ROOT, run_path, matrix_sha256=matrix_digest,
        binding=coordinator.ACTIVE_RUN.binding, process_results=coordinator.ACTIVE_RUN.exit_codes, invocation_ids=coordinator.ACTIVE_RUN.invocations)
    if coordinator.source_fingerprint(coordinator.ROOT) != before:
        # Remove the manifest's audit binding if the checkout changed while
        # the full evaluator was reading the evidence.
        run_path.write_bytes(product_manifest)
        raise EvidenceError('source, checker or tool inputs changed during audit evaluation')
    audit_passed = set(RELEASE_AUDIT_CHECKS) <= set(completeness['complete_checks']) and 'run' not in completeness['incomplete_checks']
    summary.update(
        role='rc-audit-orchestration', out=str(out_dir), completeness=completeness,
        implemented_ran=[*summary['implemented_ran'], *audit_results],
        results={**summary['results'], **audit_results},
        failed_required=[*summary['failed_required'], *(key for key, value in audit_results.items() if value != 'pass')],
        pending_audit_checks=[], audit_result='pass' if audit_passed else 'incomplete',
        finished_at=datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z'),
    )
    summary_path.write_text(json.dumps(summary, indent=2) + '\n')
    write_closure(out_dir)
    for check in RELEASE_AUDIT_CHECKS:
        reasons = completeness['incomplete_checks'].get(check, ())
        if reasons:
            print(f'audit: incomplete {check}: {reasons[0]}', file=sys.stderr)
    print(f"audit: {summary['audit_result']}; independent review and release admission remain separate")
    return 0 if audit_passed else 2


def main() -> int:
    coordinator.ACTIVE_RUN = None
    if sys.argv[1:2] == ['--check-run']:
        return coordinator.check_existing_run(sys.argv[2:])
    if sys.argv[1:2] == ['--audit']:
        return audit_existing_run(sys.argv[2:])
    if sys.argv[1:] == ['--check-matrix']:
        validate_matrix(read_json(coordinator.MATRIX_PATH))
        print('verify: matrix structure valid; no product checks executed')
        return 0
    out_dir, line = coordinator.parse_args(sys.argv[1:])
    out_dir = coordinator.run_output_directory(out_dir)
    coordinator.check_inventory_source_bindings(
        json.loads((coordinator.ROOT / "testing/legacy-runner/historical-inventory.json").read_text()),
        json.loads((coordinator.ROOT / "testing/legacy-runner/historical-specs.json").read_text()))
    if out_dir.exists() and (not out_dir.is_dir() or any(out_dir.iterdir())):
        coordinator.fail(f"--out must be an empty or nonexisting directory: {out_dir}")
    out_dir.mkdir(parents=True, exist_ok=True)

    if not coordinator.MATRIX_PATH.is_file():
        coordinator.fail(f"missing full-verify matrix: {coordinator.MATRIX_PATH}")
    matrix = read_json(coordinator.MATRIX_PATH)
    required = [row for key, row in validate_matrix(matrix).items() if key not in RELEASE_AUDIT_CHECKS]
    expected_matrix_digest = evidence_sha256(coordinator.MATRIX_PATH)
    source_before_obs = coordinator.observe_inputs(coordinator.ROOT)
    source_before = source_before_obs['fingerprint']
    coordinator.require_line_matches_checkout(line, source_before['line'])

    print("verify: packing once into", out_dir)
    pack_execution = coordinator.execute_pack(out_dir, line, source_before, expected_matrix_digest)
    pack_code = pack_execution['exit_code']
    if pack_code != 0:
        coordinator.fail(f"pack-draft failed ({pack_code})", code=pack_code or 1)

    run_path = out_dir / "run.json"
    meta_path = out_dir / "pack-meta.json"
    if not run_path.is_file() or not meta_path.is_file():
        coordinator.fail("pack-draft did not write run.json / pack-meta.json")

    draft = read_json(run_path)
    run_id = draft.get('run_id')
    if run_id != pack_execution['run_id']:
        coordinator.fail('pack manifest did not preserve the coordinator run identity')
    meta = json.loads(meta_path.read_text())
    tarball_name = meta.get("tarball")
    if not isinstance(tarball_name, str):
        coordinator.fail("pack-meta.json missing tarball")
    tarball = out_dir / tarball_name
    if not tarball.is_file():
        coordinator.fail(f"packed tarball missing: {tarball}")

    if draft.get('source', {}).get('commit') != source_before['commit'] or draft.get('source', {}).get('git_tree_sha') != source_before['tree'] or draft.get('source', {}).get('line') != line:
        coordinator.fail('pack manifest source/tree/line does not match the selected checkout')
    draft['expected_matrix'] = {'path': 'compatibility/rc/matrices/full-verify.json', 'sha256': expected_matrix_digest}
    draft['execution_inputs'] = source_before
    pack_record_path = out_dir / 'pack-execution.json'
    draft['pack_execution'] = {'path': pack_record_path.name, 'sha256': evidence_sha256(pack_record_path),
                               'bytes': pack_record_path.stat().st_size}
    draft['pack_metadata'] = {'path': meta_path.name, 'sha256': evidence_sha256(meta_path),
                              'bytes': meta_path.stat().st_size}
    packed_obs = coordinator.observe_inputs(coordinator.ROOT)
    packed_drift = coordinator.describe_input_drift(source_before_obs, packed_obs)
    if packed_drift or packed_obs['fingerprint'] != source_before:
        coordinator.fail('source/checker inputs changed during packing\n' + '\n'.join(coordinator.format_input_drift(packed_drift)))
    run_path.write_text(json.dumps(draft, indent=2) + '\n')
    coordinator.ACTIVE_RUN = coordinator.RunEvidence(draft, out_dir, expected_matrix_digest, pack_execution=pack_execution)
    # The pack child's exit stays in the execution record. Observation failures
    # keep this check incomplete without claiming the pack itself did not finish.
    pack_report_code = coordinator.run_node("scripts/check-pack-library.mjs", ["--run", str(run_path)], record=False)
    pack_report_path = out_dir / "reports" / "pack-library.json"
    if pack_report_code != 0 and pack_report_path.is_file():
        observed = read_json(pack_report_path)
        if observed.get("coverage") == "complete":
            observed["coverage"] = "incomplete"
            observed["result"] = "fail"
            observed["exit_code"] = pack_report_code
            pack_report_path.write_text(json.dumps(observed, indent=2) + "\n")
    coordinator.write_check_report(out_dir, run_id, line, "pack-library", exit_code=pack_report_code)

    results: dict[str, str] = {"pack-library": "pass" if pack_report_code == 0 else "fail"}
    implemented_ran: list[str] = ["pack-library"]

    def run_check(check, script, arguments, *, limitations=None, writer=coordinator.write_check_report):
        code = coordinator.run_node(script, arguments)
        writer(out_dir, run_id, line, check, exit_code=code, limitations=limitations)
        results[check] = 'pass' if code == 0 else 'fail'
        implemented_ran.append(check)

    run_check("packed-exports", "scripts/check-packed-exports.mjs", ["--tarball", str(tarball)])

    run_check("packed-consumer", "scripts/packed-consumer-aot-smoke.mjs", ["--run", str(run_path)])

    run_check(
        "motion-smoke", "scripts/motion-lifecycle-smoke.mjs", [],
        limitations=["Source/host motion smoke; not yet rebound as a packed-artifact subject."],
    )

    run_check(
        "engine-free-consumer", "scripts/engine-free-consumer.mjs", ["--tarball", str(tarball)],
        limitations=[
            "Installs declared peers without @angular/animations.",
            "Does not compile templates; not a sealed release certificate by itself.",
        ],
    )

    # migration-packaged: exact artifact verification plus this line
    # old-workspace/transaction/frontend groups. A failed child or missing
    # source-rostered assertion keeps the report incomplete. Foreign line
    # groups remain separate. The report is the acceptance input; this comment does
    # not accept the check and does not add a G04 or G05 claim field.
    code_verify = coordinator.run_node("scripts/build-migrate-legacy-cli.mjs", ["--verify"])
    code_iso = coordinator.run_node("scripts/migration-cli-isolation.mjs", [])
    code_workspace = coordinator.run_node(
        "scripts/check-old-workspace-cli.mjs",
        ["--run", str(run_path), "--out", str(out_dir / "old-workspace-cli.json")],
    )
    code_tx = coordinator.run_node(
        "scripts/migration-transaction.mjs",
        ["--run", str(run_path), "--out", str(out_dir / "migration-transaction.json")],
    )
    code_parity = coordinator.run_node(
        "scripts/check-frontend-parity.mjs",
        ["--run", str(run_path), "--out", str(out_dir / "frontend-parity.json")],
    )
    code_schematic = coordinator.run_node(
        "scripts/check-packaged-schematic.mjs",
        ["--run", str(run_path), "--out", str(out_dir / "packaged-schematic.json")],
    )
    code = 0 if code_verify == 0 and code_iso == 0 and code_workspace == 0 and code_tx == 0 and code_parity == 0 and code_schematic == 0 else (code_verify or code_iso or code_workspace or code_tx or code_parity or code_schematic or 1)
    coordinator.write_migration_packaged_report(
        out_dir,
        run_id,
        line,
        exit_code=code,
        limitations=[
            "Checks the committed migrate-legacy CLI tarball identity and isolation. That tarball is not old-workspace-cli acceptance.",
            "old-workspace-cli runs the exact run CLI on the authenticated Material 16.2.14 environment, then upgrades that workspace and strictly compiles/renders the migrated application.",
            "transaction-negatives runs node on package/bin/migrate-legacy.js extracted from that tarball. It does not import a transform function and does not run the schematic runner.",
            "Ten artifact-bound transaction cases include real mid-replacement EIO recovery, preservation of concurrent edits and retained backups after rollback failure; injected errors and before-write hooks are identified separately.",
            "Recoverable file application is not crash-atomic and does not exclude noncooperating writers between validation and rename.",
            "frontend-parity runs the extracted CLI bin and ng generate of the packed library collection on two copies of one temp fixture. It does not use an in-memory schematic host. That comparison stays a CLI byte match.",
            "packaged-schematic compares ng generate output with expected_after. It reuses the ng generate frontend from scripts/check-frontend-parity.mjs and does not define the roster as bytes matched the CLI. Foreign-line groups remain separate. Missing assertions keep coverage slice. Does not mark migration-packaged accepted. Does not claim G04 or G05.",
        ],
    )
    results["migration-packaged"] = "pass" if code == 0 else "fail"
    implemented_ran.append("migration-packaged")

    run_check(
        "sass-seal", "scripts/sass-seal.mjs", ["--run", str(run_path)],
        writer=coordinator.write_line_coordinator_report,
        limitations=[
            "Peer-aware packed facade compile, three sealed value fixtures, the 16.2.14 Sass API inventory (values, signatures, invoked mixin CSS digests, aggregate membership), 31 ordered-CSS fixtures, and archived-import, mutated-golden, hidden-resolution and api-drift negatives.",
            "Cases covered by a recorded pending decision in compatibility/rc/sass-pending-decisions.json have no assertion and keep coverage incomplete. Pending decisions are not passes and are not exceptions.",
            "Does not execute DOM or 21.x. Does not mark sass-seal accepted. Does not close companion bridge computed styles or G06-G08.",
        ],
    )

    run_check(
        "companion-bridge-tokens", "scripts/check-companion-bridges.mjs", [],
        writer=coordinator.write_line_coordinator_report,
        limitations=[
            "Compiled token inventory plus the in-run current-peer M2 oracle comparison; no rendered computed styles.",
            "Complete only on main when every rostered token has a passing assertion from this run. 21.x stays a slice.",
            "Does not claim G06-G08.",
        ],
    )

    run_check(
        "companion-computed-styles", "scripts/check-companion-computed-styles.mjs", ["--run", str(run_path)],
        writer=coordinator.write_line_coordinator_report,
        limitations=[
            "Rendered current-peer components in Chromium; candidate bridges vs the in-page peer M2 oracle on consuming computed properties.",
            "Complete only on main when every rostered case has a passing assertion from this run. 21.x stays a slice.",
            "Does not claim RC-05-A02 / G06-G08.",
        ],
    )

    run_check(
        "m3-coexistence", "scripts/check-m3-inclusion-order.mjs", ["--run", str(run_path), "--out", str(out_dir / "m3-inclusion-order-workspace.json")],
        writer=coordinator.write_line_coordinator_report,
        limitations=[
            "Run library tarball: packed compile and Chromium-rendered computed styles of a fresh consumer install for the four inclusion orders, nested-theme-scope, lazy-body-overlay, and separate current/legacy shared-style scopes.",
            "The main workspace compile also runs and stays in the child report. Contamination fixtures are rejected or detected and are not rostered.",
            "21.x m3 groups stay null. A 21.x line stays an incomplete slice. Does not mark m3-coexistence accepted. Does not claim G07.",
        ],
    )

    run_check(
        "browser-matrix", "scripts/run-browser-matrix-slice.mjs", ["--run", str(run_path)],
        limitations=[
            "Executes dialog/select (zoneful/zoneless/CSP/reduced-motion) plus menu/snack-bar/tooltip/autocomplete/tabs defaults; does not fan out to unexecuted cells.",
            "Firefox/WebKit, remaining families/states, SSR, enabled-motion, and other CSP remain not-executed.",
            "Does not claim G10.",
        ],
    )

    run_check(
        "native-motion", "scripts/native-motion-acceptance.mjs", ["--run", str(run_path)],
        limitations=[
            "Artifact-native motion on Chromium, Firefox, and WebKitGTK. WebKitGTK is not Safari.",
            "Does not claim G04 or G10.",
        ],
    )

    run_check(
        "csp-ssr", "scripts/csp-ssr-acceptance.mjs", ["--run", str(run_path)],
        limitations=[
            "Chromium CSP nonce and style hash. No unsafe-inline. WebKitGTK is not Safari and is not this check.",
            "Server imports and renders start without a document. Hydration is unclaimed.",
            "Does not claim G04 or G10.",
        ],
    )

    run_check(
        "api-completeness", "scripts/api-completeness.mjs", ["--run", str(run_path)],
        limitations=[
            "Export-name completeness vs Material 16.2.14 with reviewed allowlist.",
            "Structural member-name signatures for shared class/interface exports.",
            "Does not claim G02 (full overload/generics/protected/DI identity).",
        ],
    )

    run_check(
        "historical-legacy-artifact", "scripts/rc-test-legacy-family.mjs", ["--run", str(run_path)],
        limitations=[
            "Runs the inventory family suite against the rehashed packed library.",
            "Requires a usable Chromium/Chrome (CHROME_BIN).",
            "Passing this cell alone is not G09 or G01 closure.",
        ],
    )

    run_check(
        "source-policy", "scripts/check-source-policy.py", ["--root", "projects/ngx-material-legacy", "--tarball", str(tarball),
         "--report", str(out_dir / "source-policy-observation.json")],
        limitations=[
            "Installed peer annotation comparison is unknown unless declaration files from node_modules/@angular are present.",
            "Owned helpers replace animations-module imports, deep private modules, and underscore platform imports. A packed digest is still scanned separately.",
        ],
    )

    # Run the finite packed typeahead producer before the audit consumes its identity.
    if line == 'main':
        code = coordinator.run_node('scripts/run-typeahead-execution.py', ['--run', str(run_path)])
        complete = coordinator.write_typeahead_report(out_dir, run_id, line, code)
        results['typeahead-execution'] = 'pass' if code == 0 and complete else 'fail'
        implemented_ran.append('typeahead-execution')

    # Diagnostic ranges and actual artifact-bound runtime configurations share one invocation.
    diagnostic_code = coordinator.run_node(
        "scripts/check-consumer-floors.mjs",
        ["--out", str(out_dir / "consumer-floors-workspace.json")],
    )
    runtime_code = coordinator.run_node("scripts/run-consumer-floor-configurations.mjs", ["--run", str(out_dir / "run.json")])
    code = diagnostic_code or runtime_code
    coordinator.write_line_coordinator_report(
        out_dir, run_id, line, "consumer-floors", exit_code=code,
        limitations=["Only this source line's reviewed configurations are executed against this run's artifacts."],
    )
    results["consumer-floors"] = "pass" if code == 0 else "fail"
    implemented_ran.append("consumer-floors")

    run_check(
        "release-metadata", "scripts/check-release-metadata.mjs", ["--out", str(out_dir / "release-metadata-workspace.json")],
        writer=coordinator.write_line_coordinator_report,
        limitations=[
            "Compares declared library and migrate-cli name, version, and license fields, plus the existing provenance file.",
            "instructions-provenance rosters only provenance fields that were compared. No instruction file was compared.",
            "21.x release-metadata groups stay null. A 21.x line stays an incomplete slice. Does not mark release-metadata accepted. Does not claim G01 or G13.",
        ],
    )

    missing: list[str] = []
    failed: list[str] = []
    for check in required:
        check_id = check.get("check_id")
        if not isinstance(check_id, str) or not check_id:
            coordinator.fail("full-verify matrix has a check without check_id")
        if check_id in results:
            if results[check_id] != "pass":
                failed.append(check_id)
            continue
        if not check.get("implemented"):
            coordinator.write_missing_report(
                out_dir,
                run_id,
                line,
                check_id,
                f"Required check {check_id} is not implemented in automatic verify yet.",
            )
            missing.append(check_id)
            results[check_id] = "missing"
            continue
        # Marked implemented but no runner wired here — still fail closed.
        coordinator.write_missing_report(
            out_dir,
            run_id,
            line,
            check_id,
            f"Required check {check_id} is marked implemented but was not invoked.",
        )
        missing.append(check_id)
        results[check_id] = "missing"

    write_execution_record(coordinator.ACTIVE_RUN)
    completeness = evaluate_product_run(run_path, coordinator.ACTIVE_RUN)
    source_after_obs = coordinator.observe_inputs(coordinator.ROOT)
    source_drift = coordinator.describe_input_drift(source_before_obs, source_after_obs)
    (out_dir / 'source-inputs.json').write_text(json.dumps({
        'schema_version': 1,
        'role': 'source input observation',
        'run_id': run_id,
        'before': {'fingerprint': source_before, 'locks': source_before_obs['locks']},
        'after': {'fingerprint': source_after_obs['fingerprint'], 'locks': source_after_obs['locks']},
        'changes': source_drift,
    }, indent=2) + '\n')
    if source_drift or source_after_obs['fingerprint'] != source_before:
        named = coordinator.format_input_drift(source_drift) or ['source, checker or tool inputs changed during execution']
        completeness['incomplete_checks']['source-drift'] = named
        completeness['automatic_product_result'] = 'incomplete'
        print('verify: source drift\n' + '\n'.join(named), file=sys.stderr)
    summary = {
        "schema_version": 1,
        "role": "rc-verify-orchestration",
        "run_id": run_id,
        "line": line,
        "out": str(out_dir),
        "matrix": str(coordinator.MATRIX_PATH.relative_to(coordinator.ROOT)),
        "implemented_ran": implemented_ran,
        "results": results,
        "completeness": completeness,
        "missing_required": missing,
        "failed_required": failed,
        "pending_audit_checks": list(RELEASE_AUDIT_CHECKS),
        "g01_claimed": False,
        "g_gates_claimed": [],
        "finished_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "limitations": [
            "Incremental RC-02.04 orchestration only.",
            "Missing required matrix cells keep this gate failed.",
            "Does not claim G01-G13 or RC engineering ready.",
        ],
    }
    (out_dir / "verify-summary.json").write_text(json.dumps(summary, indent=2) + "\n")
    archive_error = ''
    try:
        write_closure(out_dir)
    except ClosureError as error:
        archive_error = str(error)
        print(f'verify: {archive_error}', file=sys.stderr)

    print("verify: implemented checks:", ", ".join(implemented_ran))
    if missing:
        print("verify: missing required checks:")
        for item in missing:
            print(f"  - {item}")
    if failed:
        print("verify: failed required checks:")
        for item in failed:
            print(f"  - {item}")
    print("verify: this command did not claim G01-G13")
    # Keep a stable phrase so older tooling can detect non-success subsets:
    print("verify: did not run verify-lite or any historical family as a stand-in for omitted product gates")

    for cid, reasons in completeness['incomplete_checks'].items():
        print(f"verify: incomplete {cid}: {reasons[0]}")
    if archive_error or missing or failed or completeness['automatic_product_result'] != 'pass':
        return 2
    print('verify: product checks complete; run just audit for release audit evidence')
    return 0


if __name__ == "__main__":
    try:
        if '--out' in sys.argv[1:] or sys.argv[1:2] == ['--audit']:
            with coordinator.verifier_lock(coordinator.ROOT):
                raise SystemExit(main())
        raise SystemExit(main())
    except (ClosureError, EvidenceError, OSError, ValueError, subprocess.CalledProcessError) as error:
        print(f'verify: {error}', file=sys.stderr)
        raise SystemExit(2)
