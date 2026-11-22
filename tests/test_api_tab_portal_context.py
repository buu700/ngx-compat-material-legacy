"""Portal resolver retirement and public-parent/lifetime evidence are finite and mandatory."""
from pathlib import Path
import subprocess
import unittest
ROOT=Path(__file__).resolve().parents[1]
class TabPortalContextTests(unittest.TestCase):
    def test_original_resolver_parent_and_serialized_evidence(self):
        code=r'''
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {originalFactoryContract} from './scripts/api-surface.mjs';import {originalCompilerFactoryContext} from './scripts/api-original-factory-contexts.mjs';import {TAB_PORTAL_SYMBOL,tabPortalContract,tabPortalObservationProblems} from './scripts/api-tab-portal-context.mjs';
const originalFactory=originalFactoryContract('/original/src/material/legacy-tabs/tab-body.ts','MatLegacyTabBodyPortal'),symbol={symbol_id:TAB_PORTAL_SYMBOL,family:'legacy-tabs',kind:'primary',name:'MatLegacyTabBodyPortal',shape:{originalFactory,originalFactoryContext:originalCompilerFactoryContext(originalFactory)}};
const contract=tabPortalContract(symbol);assert.equal(contract.original_arity,4);assert.equal(contract.owned_arity,3);assert.equal(contract.removed_index,0);assert.deepEqual(contract.runtime_requests.map(p=>p.ident),['ViewContainerRef','MatLegacyTabBody','DOCUMENT']);let originalRejected=0;
for(const change of [x=>x.family='foreign',x=>x.kind='testing',x=>x.name='Foreign',x=>x.shape.originalFactory.declaration+=' ',x=>x.shape.originalFactoryContext.parameter_factory_key='foreign',x=>x.shape.originalFactoryContext.factory_parameters[0].optional=true,x=>x.shape.originalFactoryContext.factory_parameters[2].unresolved_expression='forwardRef(() => Foreign)',x=>x.shape.originalFactoryContext.factory_parameters.pop(),x=>x.shape.originalFactoryContext.source_sha256='0'.repeat(64)]){const bad=structuredClone(symbol);change(bad);assert.throws(()=>tabPortalContract(bad));originalRejected++;}assert.equal(originalRejected,9);
const evidence=JSON.parse(readFileSync('tests/fixtures/api-tab-portal-21x-qualified.json','utf8'));
assert.equal(evidence.tarball_sha256,'ee5320afb5ce045fa5d8891569d705695c2a12f832a7695cd12ab70b24e93405');
const fixture=evidence.row;
const parent=fixture.factory_tab_portal_parent_context;
const row={...fixture,symbol};assert.deepEqual(tabPortalObservationProblems(row),[]);let rejected=0;
for(const change of [x=>x.symbol_id='foreign',x=>x.original_arity++,x=>x.owned_arity++,x=>x.removed_index++,x=>x.removed_ident='Foreign',x=>x.constructor_calls++,x=>x.original_inputs_identical=false,x=>x.public_parent_identity_matched=false,x=>x.parent_source.module='foreign',x=>x.parent_source.sha256='',x=>x.parent_source.parent_text_sha256='',x=>x.parent_source.extra='waiver',x=>delete x.packed_helper,x=>x.packed_helper.file='foreign',x=>x.packed_helper.sha256='',x=>x.packed_helper.constructor_sha256='',x=>x.packed_helper.helper_sha256.LegacyTabPortalConstructorInjector='',x=>x.packed_helper.extra='waiver',x=>delete x.parent_source,x=>x.packed_helper.class_text_sha256='',x=>x.packed_helper.helper_sha256.constructLegacyTabBodyPortal='',x=>x.outer_requests++,x=>x.public_control_requests++,x=>x.requests.pop(),x=>x.requests.reverse(),x=>x.manual_argument_overrides=false,x=>x.independent_public_parent_view_control=false,x=>x.fixture_sibling_outlet_isolated=false,x=>x.attach_detach_preserve_reattach=false,x=>x.attached_events++,x=>x.owned_views_destroyed=false,x=>x.parent_subscriptions_removed=false,x=>x.borrowed_parent_view_alive=false,x=>x.extra='waiver']){const bad=structuredClone(row);change(bad.factory_tab_portal_context);assert.ok(tabPortalObservationProblems(bad).length);rejected++;}
for(const index of [0,1,2])for(const change of [x=>x.ident='Twin',x=>x.spec='private',x=>x.identity_matched=false,x=>x.unresolved=true,x=>x.optional=!x.optional,x=>x.self=true,x=>x.skipSelf=true,x=>x.host=true,x=>x.extra='waiver']){const bad=structuredClone(row);change(bad.factory_tab_portal_context.requests[index]);assert.ok(tabPortalObservationProblems(bad).length);rejected++;}
for(const key of Object.keys(parent)){const bad=structuredClone(row);bad.factory_tab_portal_parent_context[key]=false;assert.ok(tabPortalObservationProblems(bad).length);rejected++;}
for(const key of ['factory_tab_portal_context','factory_tab_portal_parent_context']){const bad=structuredClone(row);delete bad[key];assert.ok(tabPortalObservationProblems(bad).length);rejected++;}
assert.equal(rejected,71);for(const id of ['foreign','constructor','__proto__'])assert.equal(tabPortalContract({symbol_id:id}),null);
'''
        result=subprocess.run(['node','--input-type=module','-e',code],cwd=ROOT,capture_output=True,text=True,timeout=10)
        self.assertEqual(result.returncode,0,(result.stdout+result.stderr)[-5000:])
