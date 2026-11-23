"""The new owner grant is exact,temporary and does not clear security review."""
import importlib.util,json,unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('braces_eligibility',ROOT/'scripts/check-dependency-eligibility.py');ELIGIBILITY=importlib.util.module_from_spec(spec);spec.loader.exec_module(ELIGIBILITY)

class BracesExceptionTests(unittest.TestCase):
    @staticmethod
    def historical_record(dispositions):
        return next(record for record in dispositions["braces@3.0.3"]
                    if record["_file"] == "braces-3.0.3.json")

    def test_new_braces_authority_does_not_validate_the_historical_claim(self) -> None:
        import copy
        rows = {'braces@3.0.3': {'name':'braces','version':'3.0.3','vulns':[{'id':'GHSA-vfj7-8cjw-p6xm'}]}}
        dispositions=ELIGIBILITY.load_finding_dispositions(ROOT);record=self.historical_record(dispositions)
        self.assertEqual(record['classification'],'temporary-exception');self.assertTrue(record['_dependency_scope_ok'])
        self.assertEqual(record['prior_unverified_record']['classification'],'temporary-exception')
        self.assertEqual(record['granted_on'],'2026-10-07');self.assertEqual(record['prior_unverified_record']['granted_on'],'2026-10-04')
        self.assertIn("I'll defer to your recommendations",record['authority']);self.assertIsNone(record['fixed_version']);self.assertEqual(record['expires_on'],'2026-11-04')
        current=datetime(2026,10,7,23,tzinfo=timezone.utc)
        self.assertEqual(ELIGIBILITY.classify_live_findings(rows,['braces@3.0.3'],dispositions,current)['excepted'],[])
        rows['braces@3.0.3']['vulns'][0].update(patch_lookup_result='queried',available_fixed_versions=[])
        self.assertEqual(ELIGIBILITY.classify_live_findings(rows,['braces@3.0.3'],dispositions,current)['excepted'],['braces@3.0.3'])
        for day in [datetime(2026,10,4,tzinfo=timezone.utc),datetime(2026,11,5,tzinfo=timezone.utc)]:
            classified=ELIGIBILITY.classify_live_findings(rows,['braces@3.0.3'],dispositions,day);self.assertEqual(classified['excepted'],[]);self.assertIn('braces@3.0.3',classified['unresolved'])
        pending=copy.deepcopy(dispositions);self.historical_record(pending)['classification']='pending-owner-authority'
        self.assertEqual(ELIGIBILITY.classify_live_findings(rows,['braces@3.0.3'],pending,current)['excepted'],[])
        wrong=copy.deepcopy(rows);wrong['braces@3.0.3']['vulns'].append({'id':'GHSA-unreviewed'})
        self.assertEqual(ELIGIBILITY.classify_live_findings(wrong,['braces@3.0.3'],dispositions,current)['excepted'],[])

    def test_braces_no_patch_grant_requires_fresh_detail_and_stops_on_a_patch(self) -> None:
        import copy
        now=datetime(2026,10,7,23,tzinfo=timezone.utc);dispositions=ELIGIBILITY.load_finding_dispositions(ROOT);advisory='GHSA-vfj7-8cjw-p6xm'
        body={'id':advisory,'affected':[{'package':{'ecosystem':'npm','name':'braces'},'ranges':[{'type':'SEMVER','events':[{'introduced':'0'},{'last_affected':'3.0.3'}]}]}]}
        for status,value,error,expected in [(200,body,'',True),(503,None,'unavailable',False),(200,{},'',False),(200,{**body,'id':'foreign'},'',False),(200,{**body,'affected':[]},'',False),(200,{**body,'affected':[{'package':[]} ]},'',False),(200,{**body,'affected':[{'package':{'ecosystem':'npm','name':'braces'},'ranges':[{'type':'SEMVER','events':[{'introduced':'0'},{'fixed':True}]}]}]},'',False)]:
            rows={'braces@3.0.3':{'name':'braces','version':'3.0.3','vulns':[{'id':advisory}]}}
            ELIGIBILITY.refresh_exception_patch_status(rows,dispositions,now,lambda *args,**kwargs:(status,value,error))
            classified=ELIGIBILITY.classify_live_findings(rows,['braces@3.0.3'],dispositions,now);self.assertEqual(bool(classified['excepted']),expected)
        fixed=copy.deepcopy(body);fixed['affected'][0]['ranges'][0]['events']=[{'introduced':'0'},{'fixed':'3.0.4'}]
        rows={'braces@3.0.3':{'name':'braces','version':'3.0.3','vulns':[{'id':advisory}]}}
        ELIGIBILITY.refresh_exception_patch_status(rows,dispositions,now,lambda *args,**kwargs:(200,fixed,''))
        self.assertEqual(rows['braces@3.0.3']['vulns'][0]['available_fixed_versions'],['3.0.4'])
        classified=ELIGIBILITY.classify_live_findings(rows,['braces@3.0.3'],dispositions,now);self.assertEqual(classified['excepted'],[]);self.assertIn('braces@3.0.3',classified['unresolved'])

    def test_braces_grant_rejects_additional_or_changed_dependency_paths(self) -> None:
        import copy,tempfile
        record=self.historical_record(ELIGIBILITY.load_finding_dispositions(ROOT));self.assertTrue(ELIGIBILITY.karma_braces_scope_ok(ROOT,record))
        wrong=copy.deepcopy(record);wrong['dependency_paths'].append(['devDependency other@1.0.0','braces@3.0.3']);self.assertFalse(ELIGIBILITY.karma_braces_scope_ok(ROOT,wrong))
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);manifest=json.loads((ROOT/'package.json').read_bytes());text=(ROOT/'pnpm-lock.yaml').read_text();(root/'package.json').write_text(json.dumps(manifest));(root/'pnpm-lock.yaml').write_text(text)
            self.assertTrue(ELIGIBILITY.karma_braces_scope_ok(root,record))
            for additional in ['\n  other@1.0.0:\n    dependencies:\n      braces: 3.0.3\n','\n  other@1.0.0:\n    dependencies:\n      chokidar: 3.6.0\n','\n  other@1.0.0:\n    dependencies:\n      aliased: braces@3.0.3\n']:
                (root/'pnpm-lock.yaml').write_text(text+additional);self.assertFalse(ELIGIBILITY.karma_braces_scope_ok(root,record))
            (root/'pnpm-lock.yaml').write_text(text);manifest['dependencies']={'karma':'6.4.4'};(root/'package.json').write_text(json.dumps(manifest));self.assertFalse(ELIGIBILITY.karma_braces_scope_ok(root,record))


    def test_main_rc0_authority_scope_and_expiry(self):
        import shutil
        import tempfile

        package = "braces@3.0.3"
        directory = Path("compatibility/rc/dependency-dispositions")
        record_path = directory / ELIGIBILITY.MAIN_RC0_BRACES_FILE
        manifest_path = Path("projects/ngx-material-legacy/package.json")
        watcher_path = Path("testing/legacy-runner/karma.conf.cjs")
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            for name in (record_path, manifest_path, watcher_path, Path("package.json"), Path("pnpm-lock.yaml")):
                (root / name).parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(ROOT / name, root / name)
            dispositions = ELIGIBILITY.load_finding_dispositions(root)
            record, = dispositions[package]
            authorized = ELIGIBILITY.parse_time(record["recorded_at_utc"])
            expires = ELIGIBILITY.parse_time(record["expires_at_utc"])
            self.assertEqual(expires - authorized, timedelta(days=30))
            for day, result in ((authorized - timedelta(seconds=1), False), (authorized, True),
                                (expires - timedelta(seconds=1), True), (expires, False)):
                with self.subTest(now=day):
                    self.assertIs(ELIGIBILITY._temporary_exception_applies(record, ELIGIBILITY.BRACES_CVE, day), result)
            self.assertIs(ELIGIBILITY._temporary_exception_applies(record, ELIGIBILITY.BRACES_GHSA, authorized), True)
            self.assertIs(ELIGIBILITY._temporary_exception_applies(record, "CVE-other", authorized), False)
            for name, data in (
                (record_path, (root / record_path).read_bytes().replace(b"30 days", b"90 days")),
                (manifest_path, (root / manifest_path).read_bytes().replace(b"22.0.0-rc.0", b"22.0.0-rc.1")),
                (watcher_path, (root / watcher_path).read_bytes().replace(b"autoWatch: false", b"autoWatch: true")),
            ):
                with self.subTest(path=name):
                    old = (root / name).read_bytes()
                    self.assertNotEqual(data, old)
                    (root / name).write_bytes(data)
                    self.assertEqual(ELIGIBILITY.load_finding_dispositions(root), {})
                    (root / name).write_bytes(old)

    def test_issuer_and_registry_must_confirm_available_fix_status(self):
        from copy import deepcopy

        source = {
            "cveMetadata": {
                "cveId": ELIGIBILITY.BRACES_CVE, "assignerOrgId": "83251b91-4cc7-4094-a5c7-464a1b83ea10",
                "state": "PUBLISHED", "dateUpdated": "2026-11-05T14:42:54.668Z",
            },
            "containers": {"cna": {"affected": [{
                "packageURL": "pkg:npm/braces", "defaultStatus": "unaffected",
                "versions": [{"version": "0", "status": "affected", "versionType": "semver",
                              "lessThanOrEqual": "3.0.3"}],
            }]}},
        }
        registry = {"name": "braces", "dist-tags": {"latest": "3.0.3"}, "versions": {"3.0.3": {}}}
        dispositions = ELIGIBILITY.load_finding_dispositions(ROOT)
        record = next(record for record in dispositions["braces@3.0.3"]
                      if record["_file"] == ELIGIBILITY.MAIN_RC0_BRACES_FILE)
        approved = ELIGIBILITY.parse_time(record["recorded_at_utc"])

        def read(url, **kwargs):
            return responses[url]

        for change, expected in (("current", "temporary-exception"), ("changed-issuer", "unknown"),
                                 ("new-release", "unknown"), ("registry-failure", "unknown"),
                                 ("publication-rejected", "rejected"), ("expired", "affected")):
            with self.subTest(change=change):
                cve = deepcopy(source)
                releases = deepcopy(registry)
                now = approved
                failures = ""
                if change == "changed-issuer":
                    cve["cveMetadata"]["assignerOrgId"] = "other"
                elif change == "new-release":
                    releases["versions"]["3.0.4"] = {}
                elif change == "registry-failure":
                    failures = "registry unavailable"
                elif change == "publication-rejected":
                    cve["cveMetadata"]["state"] = "REJECTED"
                elif change == "expired":
                    now = ELIGIBILITY.parse_time(record["expires_at_utc"])
                responses = {
                    ELIGIBILITY.BRACES_ADVISORY_SOURCE: (200, cve, ""),
                    ELIGIBILITY.BRACES_REGISTRY_SOURCE: (503 if failures else 200, releases, failures),
                }
                result = ELIGIBILITY.observe_main_braces_cve(read, dispositions, now)
                self.assertEqual(result["result"], expected)

        key = "braces@3.0.3"
        current = {"id": ELIGIBILITY.BRACES_CVE, "patch_lookup_result": "queried",
                   "available_fixed_versions": [], "issuer_verified": True}
        aliases = {key: {"vulns": [current]}}
        self.assertEqual(ELIGIBILITY.classify_live_findings(aliases, [key], dispositions, approved)["excepted"], [key])
        del current["issuer_verified"]
        self.assertEqual(ELIGIBILITY.classify_live_findings(aliases, [key], dispositions, approved)["unresolved"], [key])
        current["issuer_verified"] = True
        aliases[key]["vulns"].append(
            {"id": ELIGIBILITY.BRACES_GHSA, "patch_lookup_result": "queried", "available_fixed_versions": ["3.0.4"]})
        self.assertEqual(ELIGIBILITY.classify_live_findings(aliases, [key], dispositions, approved)["unresolved"], [key])
