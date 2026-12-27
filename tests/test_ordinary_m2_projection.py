# Copyright Google LLC All Rights Reserved.
# Copyright (c) 2026 Ryan Lester.
# Use of this source code is governed by the MIT license in LICENSE.
"""Check the public role comparison against historical inputs and wrong-but-nonempty controls."""
from hashlib import sha256
import json
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from sass_ordinary_roles import CASES, project, role_matches, compose_roles

def measure(css):
    return dict(css=css, css_sha256=sha256(css.encode()).hexdigest(), css_bytes=len(css.encode()))

class OrdinaryRoleTests(unittest.TestCase):
    def test_roles_and_order(self):
        reference = json.loads((ROOT/'fixtures/sass/material16-role-inputs.json').read_text())['original']
        oracle = json.loads((ROOT/'compatibility/rc/oracles/material-16.2.14-sass-api.json').read_text())
        self.assertEqual(len(CASES), 75)
        leaves = {}
        for case in sorted(CASES):
            kind, name, *_ = case.split('/')
            css = reference[case]
            historical = measure(css)
            scope = '.sass-argument-probe'
            if kind == 'mixin-css':
                entry = oracle['members']['mixins'][name]['invocation']
                self.assertEqual(entry['css_sha256'], historical['css_sha256'])
                self.assertEqual(entry['css_bytes'], historical['css_bytes'])
                scope = '.sass-api-probe'
            projected = project(name, css, scope)
            self.assertNotEqual(projected, css, case)
            expected = measure(projected)
            self.assertTrue(role_matches(case, historical, expected), case)
            self.assertFalse(role_matches(case, measure(css+' '), expected), case)
            self.assertFalse(role_matches(case, historical, measure(projected.replace('--mat-', '--wrong-', 1))), case)
            self.assertFalse(role_matches(case, historical, historical), case)
            self.assertFalse(role_matches(case, historical, dict(expected, css_bytes=True)), case)
            leaves[case] = [historical, expected]
        self.assertNotIn('mixin-css/menu-color', CASES)
        self.assertNotIn('mixin-css/legacy-menu-theme', CASES)
        checks = []
        for group,dim,variant in [('themes','theme','custom-dark-theme'),('colors','color','raw-color-config'),
                                  ('typographies','typography','raw-typography-config'),
                                  ('densities','density','raw-density-config')]:
            for prefix, suffix in [('mixin-css/', ''), ('mixin-argument/','/custom-full-theme'),
                                   ('mixin-argument/', '/'+variant)]:
                case = prefix + 'all-component-' + group + suffix
                parts = [v for k,v in sorted(reference.items()) if k.startswith(prefix)
                         and k.endswith('-'+dim+suffix)]
                self.assertTrue(parts,case)
                prior = '\n'.join(['/* before */', *parts, '/* after */'])
                updated = compose_roles(case, prior)
                self.assertTrue(updated.startswith('/* before */\n') and updated.endswith('\n/* after */'))
                with self.assertRaises(ValueError):
                    compose_roles(case, prior + '\n' + parts[0])
                with self.assertRaises(ValueError):
                    compose_roles(case, prior.replace(parts[0],''))
                checks.append([case,prior,updated])
        self.assertEqual(len(checks),12)
        program = """
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isOrdinaryRoleCase, checkOrdinaryRole, composeOrdinaryRoles} from './scripts/sass-ordinary-roles.mjs';
const {leaves, checks} = JSON.parse(readFileSync(0, 'utf8'));
assert.equal(isOrdinaryRoleCase('mixin-css/menu-color'),false);
assert.equal(isOrdinaryRoleCase('mixin-css/legacy-menu-theme'),false);
for (const [id,[original,current]] of Object.entries(leaves)) {
  assert.ok(checkOrdinaryRole(id,original,current),id);
  assert.ok(!checkOrdinaryRole(id,original,original),id);
  assert.ok(!checkOrdinaryRole(id,{...original,css_bytes:false},current),id);
  assert.ok(!checkOrdinaryRole(id,original,{...current,css:current.css+' '}),id);
  assert.ok(!checkOrdinaryRole(id,original,{...current,css_sha256:'0'.repeat(64)}),id);
}
for (const [id,prior,expected] of checks) {
  assert.equal(composeOrdinaryRoles(id,prior),expected,id);
  assert.throws(()=>composeOrdinaryRoles(id,prior+'\\n'+prior));
  assert.throws(()=>composeOrdinaryRoles(id,''));
}
"""
        subprocess.run(['node','--input-type=module','-e',program],cwd=ROOT,check=True,
                       input=json.dumps(dict(leaves=leaves,checks=checks)),text=True,timeout=60)

if __name__ == '__main__':
    unittest.main()
