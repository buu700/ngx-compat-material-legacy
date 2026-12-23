/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import{join,resolve}from'node:path';
const root=resolve(process.argv[2]);const {prepareInventoryReferenceSourceMetadata:make}=await import(root+'/scripts/inventory-reference-proposal.mjs');let bad=null;const read=p=>p===bad?Buffer.from('corrupt'):readFileSync(join(root,p));const result=make({root,read});
assert.equal(result.ledgerRefresh.current_source_bindings_changed,13);
assert.equal(result.ledgerRefresh.derived_summary_scalars_changed,2);
assert.equal(result.verifier.execution_claims_changed,0);
if (result.line === '21.x') {
 assert.equal(result.verifier.source_bindings_changed,2);
 assert.equal(result.verifier.derived_summary_scalars_changed,0);
 assert.equal(result.verifier.current_inventory_sha256,'289e0d98d46158373ddac99648484444a04aae5f726a111befd7072e67c7b274');
 assert.equal(result.ledgerInventory.sha256,'810b917ff7702ff8e759291b5265d3060edb39866bc691ed0700ee6158a02659');
 assert.equal(result.metadata_reference_updates,19);
 assert.equal(result.historical.length,20);
} else assert.equal(result.verifier.source_bindings_changed,13);
for(const path of ['testing/legacy-runner/historical-inventory.json','scripts/inventory-reference-proposal.mjs','scripts/historical_inventory_rebinding.py','scripts/select_dialog_finite_source_successor.py','compatibility/rc/parent-inventory-python-product-successor-v1.json','projects/ngx-material-legacy/legacy-select/select.spec.ts','projects/ngx-material-legacy/legacy-menu/menu.spec.ts','projects/ngx-material-legacy/legacy-snack-bar/snack-bar.spec.ts']){bad=path;assert.throws(()=>result.assertCurrent(),undefined,'late '+path);assert.throws(()=>make({root,read}),undefined,'cold '+path);}bad=null;result.assertCurrent();console.log('PASS inventory old cohort plus cold/late controls');
