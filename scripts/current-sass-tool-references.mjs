/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Exact current tool references. Historical programs are authenticated as data. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,lstatSync,realpathSync,openSync,closeSync,readSync,fstatSync,constants} from 'node:fs';
import {resolve,join,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {isDeepStrictEqual, types} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {execSourceGit, sourceVerificationGitImage} from './source-verification-git.mjs';
import {checkerPath,eligibleDependencyCheckerSource,karmaDependencySource,karmaPatchBindingSource} from './eligible-dependency-checker-source.mjs';
import {mainPnpmBootstrapTransition} from './main-pnpm-bootstrap-source.mjs';
import * as planner from './canonical-source-guard-plan.mjs';
const {composeCanonicalSourceGuards}=planner;

const SELF='scripts/current-sass-tool-references.mjs';
const requireLocal=createRequire(import.meta.url);
const PNPM_BOOTSTRAP_INPUTS={path:'compatibility/rc/main-current-pnpm-bootstrap-source-inputs-v1.json',
 sha256:'fb83476880836e14b4f4829144720c107ee2cbd52a2df3cf1d58eea0432d15ed',bytes:1709};
const DOMAIN_PACKET=Object.freeze({path:'compatibility/rc/current-tool-domain-source-successor-v1.json',sha256:'8995184d9e73a6a9aaaebd4c17df00913f12f59ba19a8b1ef3c639777d32d18b',bytes:158538});
const CHECKER_PACKET=Object.freeze({path:'compatibility/rc/current-tool-checker-source-successor-v1.json',sha256:'f295a815a7723fba08656833fe4b2796fd9ce6e126ee2a245c54dc96bdded517',bytes:9056});
const MATRIX_OWNER=Object.freeze({path:'scripts/current-tool-matrix-source.mjs',sha256:'42d5d1251e8cacf69f0d1519bd6ba9a356c9c9eaac0bf5c5af1eb8aba5b20f1c',bytes:24939});
const MATRIX_FACTORY_SHA256='9577b4bb31ad0c4218ad2455abe9c3cb8d13abd48cac10abeec64e1015fe8250';

const GUARD_PLAN=Object.freeze({path:'scripts/canonical-source-guard-plan.mjs',sha256:'4f632a3fe97975804edf5b89c1cc5abadc002ef78fe16c3a40edbadde460fc9f',bytes:4609});
const CURRENT_GUARD_PLAN=Object.freeze({path:'scripts/canonical-source-guard-plan.mjs',sha256:'3a3663ce06af2107f55c410fff458100a808593fa9a968e18a94d8490c7fc664',bytes:5014});
const PLANNER_PACKET=Object.freeze({path:'compatibility/rc/current-tool-planner-source-successor-v1.json',sha256:'7a986f7e700c45cc7137432e0573705f6aed6245c3963e9aa8953f93f8eec7fb',bytes:1162});
const PLANNER_PARENT='2fbecd1b2687e26515c205cbd5c0024e9474b4b8',PLANNER_COMMIT='8baa761eca624c9d71293c3d31750a2b3fdeebf0';
const GUARD_PLAN_FUNCTION_SHA256='fecc474c121931506ce1f0f97e176886957f1504da46e74a085a068910ff9947';
const loadedComposeCanonicalSourceGuards=composeCanonicalSourceGuards, functionToString=Function.prototype.toString;
const INPUTS='compatibility/rc/parent-base-class-tool-successor-inputs-v3.json';
const V4_INPUTS=Object.freeze({path:'compatibility/rc/parent-base-class-tool-successor-inputs-v4.json',sha256:'60088525932c75c41782874396eb72f8bcec479ec2ad4d911090e1e2b3964b24',bytes:109915});
const V5_INPUTS=Object.freeze({path:'compatibility/rc/parent-base-class-tool-successor-inputs-v5.json',sha256:'365ffeba024c5bc28705c1bc42127e2491fadcf0d76ed90bef686a83757e91af',bytes:19314});
const V5_PARENT='c72d88c74944463d1fea960ae718fb30944818c9',V5_COMMIT='5b09618cde44725b8723fe4f6c63c3a4c35ad7e5';
const V5_PATHS=['scripts/rc-verify.py','scripts/packed-consumer-evidence.mjs'];
const V4_PARENT='7870ef230c0e980d8b58eab81374358142eca065';
const V4_COMMITS=Object.freeze({'tests/current_sass_tool_reference_probe.mjs':'authored','scripts/browser-reference-source.mjs':'authored','scripts/checker-reference-proposal.mjs':'authored','tests/checker_reference_source_probe.mjs':'authored','tests/test_current_sass_tool_references.py':'authored','scripts/check-upstream-audit-disposition.mjs':'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde','scripts/rc-verify.py':'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde','scripts/rc_acceptance.py':'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde','compatibility/rc/matrices/full-verify.json':'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde','tests/test_rc_acceptance.py':'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde','scripts/select-dialog-finite-source-successor.mjs':'0da0a92934ffae20098de762d78c329dc932c04c','scripts/select_dialog_finite_source_successor_v4.py':'0da0a92934ffae20098de762d78c329dc932c04c','scripts/remaining-native-tab-lifecycle-review.mjs':'b30c40a7b58513047cdf453c28ae7e33cd40d5f3','scripts/inventory-reference-owner.mjs':'948e8290b74953c83d11268368f38952d0b51fd7','scripts/inventory-reference-proposal.mjs':'948e8290b74953c83d11268368f38952d0b51fd7','scripts/inventory-finite-tool-successor.mjs':'948e8290b74953c83d11268368f38952d0b51fd7','tests/inventory_finite_source_probe.mjs':'948e8290b74953c83d11268368f38952d0b51fd7','scripts/inventory-rc-acceptance-source-successor.mjs':'authored'});
const V2_INPUTS={path:'compatibility/rc/current-sass-tool-reference-inputs-v2.json',sha256:'d25ef6684992ececd518f7932bc68f5d43d433df23868d7a376ebf0a9e56a770',bytes:625566};
const V3_CHECKPOINTS={'21.x':'d8ab97315b6c77b83f42c2bebcf63b2984fff255',main:'59ba0e2aa8b76f71b472ea2831273e44e44b5b57'};
const V3_SOURCE_ANCHORS={
 'scripts/upstream-base-class-removal-admission.cjs':{before:{path:'scripts/upstream-base-class-removal-admission.cjs',sha256:'013cbe4ae44ebebcf8331d2aedca972f15c824dd4e61bc795f0efa188d35b69a',bytes:14322},packet:{path:'compatibility/rc/21x-base-class-removal-admission-canonical-proposal-v6.json',sha256:'720a4fcd0c9d0d67afbeddd106fc9741d7ab34a0848edc1a0f2e6a25019b9881',bytes:3578},member_key:'handler'},
 'scripts/legacy-removal-canonical-stage.mjs':{packet:{path:'compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json',sha256:'1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b',bytes:184121},transition_index:1},
 'tests/test_packed_upstream_ledger_epoch.py':{packet:{path:'compatibility/rc/c04-inventory-owner-inputs.json',sha256:'0d9dfac3813a6dc60644a090a2173ce56eaed1bcbdb32c2be29ce53f32413cdc',bytes:12144},source_member_index:9},
 'scripts/browser-reference-source.mjs':{packet:{path:'compatibility/rc/c04-browser-owner-inputs.json',sha256:'710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a',bytes:15193},transition_index:2},
 'tests/checker_reference_source_probe.mjs':{packet:{path:'compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json',sha256:'1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b',bytes:184121},transition_index:4},
 'scripts/browser-owner-source.mjs':{packet:{path:'compatibility/rc/21x-legacy-removal-admission-owner-inputs.json',sha256:'f64114770b458614c1251e8aae33b245999e64fee8ffa9216324e0f253bd4e0f',bytes:40975},transition_index:2},
 'scripts/checker-owner-source.mjs':{packet:{path:'compatibility/rc/c04-browser-owner-inputs.json',sha256:'710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a',bytes:15193},transition_index:1},
 'scripts/checker-reference-proposal.mjs':{packet:{path:'compatibility/rc/c04-checker-owner-inputs.json',sha256:'3ae63a5b436eab901a7ff22cb8ecc9043a5aea8d2fb89ebd9e7f396ea3105bf3',bytes:12073},transition_index:2},
 'tests/browser_reference_owner_probe.mjs':{packet:{path:'compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json',sha256:'1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b',bytes:184121},transition_index:9},
 'tests/test_browser_reference_owner.py':{packet:{path:'compatibility/rc/21x-table-local-compilation-admission-owner-inputs.json',sha256:'1a35dd57edd9952a23d4bb2e8e9783f19583c00badfd7e9846fdbd2abc94f48b',bytes:184121},transition_index:10},
};
const V3_REGRESSION_SOURCE_ANCHORS={"21.x":{"tests/browser_reference_source_probe.mjs":{"before":{"path":"tests/browser_reference_source_probe.mjs","sha256":"cca4093034ebb6932fc7e822e70e684413b55d8fff12b40dcccbfdc07713a0e7","bytes":7558},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"5a8bd910e0d9a64a73558b5da0f48abdf8546b455d8db0fcb921678a0ee0a5ae","bytes":115478},"source_member_index":50},"scripts/browser-reference-proposal.mjs":{"before":{"path":"scripts/browser-reference-proposal.mjs","sha256":"600a430a33955755561f018f46288acd4beed4b9ad4ca6b4daf8aa7cb5bf1d50","bytes":13492},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a","bytes":15193},"transition_index":3}},"main":{"tests/browser_reference_source_probe.mjs":{"before":{"path":"tests/browser_reference_source_probe.mjs","sha256":"cca4093034ebb6932fc7e822e70e684413b55d8fff12b40dcccbfdc07713a0e7","bytes":7558},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"4b0167af85263a3fb652806e25186e8500e02424749adb860610519d28817e6c","bytes":115393},"source_member_index":48},"tests/checker_reference_source_probe.mjs":{"before":{"path":"tests/checker_reference_source_probe.mjs","sha256":"0c1158d9c1dcbe5a33f6d8f7660e8ad0435b031020a9610f76655f4648f211a8","bytes":15116},"packet":{"path":"compatibility/rc/c04-checker-owner-inputs.json","sha256":"f909f0a47fa49c1c3ba9e84718ad7ba461216cb7da12b61b972be87aa3ba7afc","bytes":12073},"transition_index":0},"scripts/browser-reference-proposal.mjs":{"before":{"path":"scripts/browser-reference-proposal.mjs","sha256":"600a430a33955755561f018f46288acd4beed4b9ad4ca6b4daf8aa7cb5bf1d50","bytes":13492},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb","bytes":15192},"transition_index":3},"scripts/checker-reference-proposal.mjs":{"before":{"path":"scripts/checker-reference-proposal.mjs","sha256":"22c49ba434ee0b1253ad2815b77510adb8259cc3f307005f6b66b73e522502ac","bytes":13095},"packet":{"path":"compatibility/rc/c04-checker-owner-inputs.json","sha256":"f909f0a47fa49c1c3ba9e84718ad7ba461216cb7da12b61b972be87aa3ba7afc","bytes":12073},"transition_index":2},"scripts/browser-reference-source.mjs":{"before":{"path":"scripts/browser-reference-source.mjs","sha256":"59f2ac538149e0d9b2176c231a97147862881fb19b46768a5a4e450d66f9fe38","bytes":10443},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb","bytes":15192},"transition_index":2}}};
// Exact Git predecessors anchored by the untouched T14 source-input rows.
Object.assign(V3_REGRESSION_SOURCE_ANCHORS['21.x'], {"scripts/companion-bridge-peer-oracle.mjs":{"before":{"path":"scripts/companion-bridge-peer-oracle.mjs","sha256":"0bb0c5bc31c6e00b7e60346a008d0ce1a7c1a649c9c64bff504d14ac08554838","bytes":13994},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":174},"scripts/sass-companion-addition-contract.mjs":{"before":{"path":"scripts/sass-companion-addition-contract.mjs","sha256":"6ebac00c6000aeade23d08d25b9bb3679b3497cfc8986fe51df1bc753befaf44","bytes":3002},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":530}});
const PREVIOUS_INPUTS={path:'compatibility/rc/current-sass-tool-reference-inputs-v1.json',sha256:'ffb8fb98babb084a86e4d49f13ef17069f784eb732365c566f6c764efd62e64f',bytes:478008};
const CHECKPOINTS={'21.x':'b25aedd02f7b53e8cd8dfcdad369a806a1301619',main:'5e9f8e51fd53b63500ce9f292a3b0bd9e8b4e2d8'};
for(const [line,anchor] of Object.entries({"21.x":{"before":{"path":"scripts/browser-reference-owner.mjs","sha256":"7f0ae434273c4d19aa1b533bfbe3a61d8ffd4e4d9eb9959ab40f31d441db28e5","bytes":3026},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a","bytes":15193},"source_member_index":0},"main":{"before":{"path":"scripts/browser-reference-owner.mjs","sha256":"7f0ae434273c4d19aa1b533bfbe3a61d8ffd4e4d9eb9959ab40f31d441db28e5","bytes":3026},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb","bytes":15192},"source_member_index":0}})) V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/browser-reference-owner.mjs']=anchor;
for(const [line,anchors] of Object.entries({"21.x":{"tests/test_checker_reference_source.py":{"before":{"path":"tests/test_checker_reference_source.py","sha256":"96a98e5f871d6c2bc586938a08fbcd11205df6b10df9ce14395b38f73ed8c23c","bytes":4657},"packet":{"path":"compatibility/rc/c04-checker-owner-inputs.json","sha256":"3ae63a5b436eab901a7ff22cb8ecc9043a5aea8d2fb89ebd9e7f396ea3105bf3","bytes":12073},"transition_index":1},"tests/test_browser_reference_source.py":{"before":{"path":"tests/test_browser_reference_source.py","sha256":"e5fadb22854af2a821b0a7b21a296eb2cb3c133054e515716ebfa5594747b677","bytes":2926},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"710201dd63bfb326485cd2933a9747d53f54b2cf833c47ce332816b0e0db526a","bytes":15193},"transition_index":4},"tests/test_browser_reference_proposal.py":{"before":{"path":"tests/test_browser_reference_proposal.py","sha256":"3abdbc8221cc4609dfef856affdc790f1b4848815049ab8ec34d50b9a6313c07","bytes":3283},"packet":{"path":"compatibility/rc/c04-browser-reference-proposal.json","sha256":"52d231aca902638226f5065c6622a6f857745990cdd23ee9df211aaf5e5ee56e","bytes":18691},"source_member_index":8}},"main":{"tests/test_checker_reference_source.py":{"before":{"path":"tests/test_checker_reference_source.py","sha256":"96a98e5f871d6c2bc586938a08fbcd11205df6b10df9ce14395b38f73ed8c23c","bytes":4657},"packet":{"path":"compatibility/rc/c04-checker-owner-inputs.json","sha256":"f909f0a47fa49c1c3ba9e84718ad7ba461216cb7da12b61b972be87aa3ba7afc","bytes":12073},"transition_index":1},"tests/test_browser_reference_source.py":{"before":{"path":"tests/test_browser_reference_source.py","sha256":"e5fadb22854af2a821b0a7b21a296eb2cb3c133054e515716ebfa5594747b677","bytes":2926},"packet":{"path":"compatibility/rc/c04-browser-owner-inputs.json","sha256":"d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb","bytes":15192},"transition_index":4},"tests/test_browser_reference_proposal.py":{"before":{"path":"tests/test_browser_reference_proposal.py","sha256":"3abdbc8221cc4609dfef856affdc790f1b4848815049ab8ec34d50b9a6313c07","bytes":3283},"packet":{"path":"compatibility/rc/c04-browser-reference-proposal.json","sha256":"6a5ed7a82947ac170e3a051c3f7801ee1a72797fc0d679e78f959fe483255c07","bytes":20093},"source_member_index":8}}})) Object.assign(V3_REGRESSION_SOURCE_ANCHORS[line],anchors);
for(const [line,anchor] of Object.entries({"21.x":{"before":{"path":"compatibility/rc/consumer-floor-plan.json","sha256":"93f50163001b16d9aea5df9fe381bae7518cebbea229896d66ac139ad011327b","bytes":5273},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"5a8bd910e0d9a64a73558b5da0f48abdf8546b455d8db0fcb921678a0ee0a5ae","bytes":115478},"source_member_index":4},"main":{"before":{"path":"compatibility/rc/consumer-floor-plan.json","sha256":"93f50163001b16d9aea5df9fe381bae7518cebbea229896d66ac139ad011327b","bytes":5273},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"4b0167af85263a3fb652806e25186e8500e02424749adb860610519d28817e6c","bytes":115393},"source_member_index":4}})) V3_REGRESSION_SOURCE_ANCHORS[line]['compatibility/rc/consumer-floor-plan.json']=anchor;
for(const [line,anchor] of Object.entries({"21.x":{"before":{"path":"scripts/consumer-floor-roster.mjs","sha256":"a715032338cbeb1a51ad72799281c29697cfc1bc4f0d414a26333371d56c2b84","bytes":3317},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"5a8bd910e0d9a64a73558b5da0f48abdf8546b455d8db0fcb921678a0ee0a5ae","bytes":115478},"source_member_index":21},"main":{"before":{"path":"scripts/consumer-floor-roster.mjs","sha256":"a715032338cbeb1a51ad72799281c29697cfc1bc4f0d414a26333371d56c2b84","bytes":3317},"packet":{"path":"compatibility/rc/c04-browser-reference-source-inputs.json","sha256":"4b0167af85263a3fb652806e25186e8500e02424749adb860610519d28817e6c","bytes":115393},"source_member_index":21}})) V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/consumer-floor-roster.mjs']=anchor;
for(const [line,anchor] of Object.entries({"21.x":{"before":{"path":"scripts/upstream-chip-lifecycle-admission.mjs","sha256":"492d8a39f326e1af47eb0bf04c1c8b6d3505738a2161a1f50ecc34900dde21ab","bytes":13489},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":690},"main":{"before":{"path":"scripts/upstream-chip-lifecycle-admission.mjs","sha256":"492d8a39f326e1af47eb0bf04c1c8b6d3505738a2161a1f50ecc34900dde21ab","bytes":13489},"packet":{"path":"compatibility/rc/parent-t14-focused-main-final-compat-v1.json","sha256":"b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090","bytes":346656},"source_input_index":664}})) V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/upstream-chip-lifecycle-admission.mjs']=anchor;
for(const [line,anchor]of Object.entries({"21.x":{"before":{"path":"scripts/current-sass-inspection-scope.mjs","sha256":"23cb0ecaa69b6e7e606498a59d390a57c83e8e8132d31f59b9f68343121461e4","bytes":17456},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":211},"main":{"before":{"path":"scripts/current-sass-inspection-scope.mjs","sha256":"23cb0ecaa69b6e7e606498a59d390a57c83e8e8132d31f59b9f68343121461e4","bytes":17456},"packet":{"path":"compatibility/rc/parent-t14-focused-main-final-compat-v1.json","sha256":"b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090","bytes":346656},"source_input_index":206}}))V3_REGRESSION_SOURCE_ANCHORS[line]['scripts/current-sass-inspection-scope.mjs']=anchor;
for(const [line,anchors]of Object.entries({"21.x":{"scripts/sass-ordinary-card-gate.mjs":{"before":{"path":"scripts/sass-ordinary-card-gate.mjs","sha256":"39ad6a5a0d0d43748ef14fed2cb716af7f4cd05149c16f287856fbbb01f14633","bytes":24949},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":545},"scripts/sass_ordinary_card_gate.py":{"before":{"path":"scripts/sass_ordinary_card_gate.py","sha256":"979d3a33c0a60ea77240a2614b0b78fa447f737a72052d99916b5330eadfc165","bytes":15552},"packet":{"path":"compatibility/rc/parent-t14-focused-21-final-compat-v1.json","sha256":"5bd0e2501e2346c9028e69c7c5397ba58ca9cf600634375dace8802e9d77a287","bytes":387987},"source_input_index":577}},"main":{"scripts/sass-ordinary-card-gate.mjs":{"before":{"path":"scripts/sass-ordinary-card-gate.mjs","sha256":"39ad6a5a0d0d43748ef14fed2cb716af7f4cd05149c16f287856fbbb01f14633","bytes":24949},"packet":{"path":"compatibility/rc/parent-t14-focused-main-final-compat-v1.json","sha256":"b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090","bytes":346656},"source_input_index":526},"scripts/sass_ordinary_card_gate.py":{"before":{"path":"scripts/sass_ordinary_card_gate.py","sha256":"979d3a33c0a60ea77240a2614b0b78fa447f737a72052d99916b5330eadfc165","bytes":15552},"packet":{"path":"compatibility/rc/parent-t14-focused-main-final-compat-v1.json","sha256":"b2340423afc90abef7c86ec7c748a23e9bcf13be416bc75b3b87fb900a31a090","bytes":346656},"source_input_index":560}}}))Object.assign(V3_REGRESSION_SOURCE_ANCHORS[line],anchors);
const INPUTS_SHA='51dd68c4a501f1994e2db726abcac3844b08b27bec7cb076ec079c7193cb5c24';
const image=readFileSync(fileURLToPath(import.meta.url));
const hash=raw=>createHash('sha256').update(raw).digest('hex');
const reference=(path,raw)=>({path,sha256:hash(raw),bytes:raw.length});
const bufferEquals=Buffer.prototype.equals;
const equalBytes=(a,b)=>Buffer.isBuffer(b)&&Reflect.apply(bufferEquals,a,[b]);
const toolPath=path=>typeof path==='string'&&/^(?:scripts|tests)\/[a-zA-Z0-9_.-]+\.(?:mjs|cjs|py)$/.test(path);

function plain(value){
 if(value===null||['string','boolean'].includes(typeof value))return value;
 if(typeof value==='number'){assert.ok(Number.isSafeInteger(value));return value;}
 assert.ok(value&&typeof value==='object'&&!types.isProxy(value));const array=Array.isArray(value);assert.equal(Object.getPrototypeOf(value),array?Array.prototype:Object.prototype);
 const descriptors=Object.getOwnPropertyDescriptors(value),out=array?[]:{};
 for(const key of Reflect.ownKeys(descriptors)){
  assert.equal(typeof key,'string');if(array&&key==='length')continue;const d=descriptors[key];assert.ok(Object.hasOwn(d,'value')&&d.enumerable);
  if(array)assert.match(key,/^(?:0|[1-9][0-9]*)$/);Object.defineProperty(out,key,{value:plain(d.value),enumerable:true,writable:true,configurable:true});
 }
 if(array){assert.equal(out.length,descriptors.length.value);assert.equal(Object.keys(out).length,out.length);}return out;
}

function metadata(value){
 assert.ok(value&&typeof value==='object'&&!types.isProxy(value));assert.equal(Object.getPrototypeOf(value),Object.prototype);
 const descriptors=Object.getOwnPropertyDescriptors(value),out={};
 for(const key of ['path','sha256','bytes']){
  const d=descriptors[key];if(key==='bytes'&&!d)continue;
  assert.ok(d&&Object.hasOwn(d,'value')&&d.enumerable,'tool reference requires data properties');out[key]=d.value;
 }
 assert.equal(typeof out.path,'string');assert.match(out.sha256,/^[0-9a-f]{64}$/);
 if(Object.hasOwn(out,'bytes'))assert.ok(Number.isSafeInteger(out.bytes)&&out.bytes>=0);
 return out;
}
function matches(raw,ref){assert.equal(hash(raw),ref.sha256,ref.path);if(ref.bytes!==undefined)assert.equal(raw.length,ref.bytes);}
// Process-local authenticated immutable Git blobs only; current inputs are never cached.
const immutableGitImages=new Map();
function readGitImages(root,requests,runGit){
 const unique=new Map();
 for(const r of requests){
  const commit=r.commit,path=r.path;assert.match(commit,/^[0-9a-f]{40}$/);assert.ok(typeof path==='string'&&path&&!path.includes('..')&&!path.includes('\n')&&!path.includes('\0')&&!path.startsWith('/'));
  unique.set(commit+':'+path,{commit,path});
 }
 if(unique.size===0)return new Map();
 const resolvedRoot=realpathSync(resolve(root));
 const cached=immutableGitImages.get(resolvedRoot)??{images:new Map(),blobs:new Map()};
 const missing=[...unique].filter(([key])=>!cached.images.has(key));
 if(missing.length){
  const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
  const raw=runGit(['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','cat-file','--batch'],{cwd:resolvedRoot,env,input:missing.map(([,r])=>r.commit+':'+r.path).join('\n')+'\n',maxBuffer:32*1024*1024});
  const verified=new Map(),newBlobs=new Map();let cursor=0;
  for(const [key] of missing){
   const end=raw.indexOf(10,cursor);assert.ok(end>cursor);const fields=raw.subarray(cursor,end).toString().split(' ');assert.equal(fields.length,3);
   const [blob,kind,sizeText]=fields;assert.match(blob,/^[0-9a-f]{40}$/);assert.equal(kind,'blob');assert.match(sizeText,/^(?:0|[1-9][0-9]*)$/);
   const size=Number(sizeText);assert.ok(Number.isSafeInteger(size)&&size>=0);const bytes=raw.subarray(end+1,end+1+size);
   assert.equal(bytes.length,size);assert.equal(raw[end+1+size],10);assert.equal(createHash('sha1').update('blob '+size+'\0').update(bytes).digest('hex'),blob);
   let image=cached.blobs.get(blob)??newBlobs.get(blob);
   if(image){
    assert.ok(equalBytes(image,bytes),'conflicting historical Git blob '+blob);
   }else{
    image=Buffer.from(bytes);
    newBlobs.set(blob,image);
   }
   verified.set(key,image);cursor=end+size+2;
  }
  assert.equal(cursor,raw.length);
  for(const [oid,image] of newBlobs)cached.blobs.set(oid,image);
  for(const [key,image] of verified)cached.images.set(key,image);
  immutableGitImages.set(resolvedRoot,cached);
 }
 return new Map([...unique.keys()].map(key=>[key,Buffer.from(cached.images.get(key))]));
}
function edited(before,edits){
 assert.ok(Array.isArray(edits));let cursor=0;const parts=[];
 for(const edit of edits){
  assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor);
  assert.equal(typeof edit.before,'string');assert.equal(typeof edit.after,'string');assert.ok(edit.before!==edit.after);
  const old=Buffer.from(edit.before),next=Buffer.from(edit.after);assert.ok(equalBytes(before.subarray(edit.offset,edit.offset+old.length),old));
  parts.push(before.subarray(cursor,edit.offset),next);cursor=edit.offset+old.length;
 }
 parts.push(before.subarray(cursor));return Buffer.concat(parts);
}

// A failed nested entry poisons the enclosing transaction, even if caught by a reader.
const toolRegistryKey=Symbol.for('ngx-compat-material-legacy.current-tool-root-transactions.v1');
function createToolTransaction(){
 const roots=new Map(),keyOf=root=>realpathSync(resolve(root));
 const transact=(root,fn)=>{
  const key=keyOf(root),active=roots.get(key);
  if(active){active.poisoned=true;throw new Error('reentrant current tool root transaction');}
  const state={poisoned:false};roots.set(key,state);
  try{const result=fn();assert.equal(state.poisoned,false,'reentrant current tool root transaction');return result;}
  finally{roots.delete(key);}
 };
 Object.defineProperty(transact,'check',{value:root=>{const state=roots.get(keyOf(root));assert.ok(state&&!state.poisoned,'reentrant current tool root transaction');}});
 return Object.freeze(transact);
}
if(!Object.hasOwn(globalThis,toolRegistryKey))Object.defineProperty(globalThis,toolRegistryKey,{value:createToolTransaction(),writable:false,configurable:false});
const toolTransaction=globalThis[toolRegistryKey],registryDescriptor=Object.getOwnPropertyDescriptor(globalThis,toolRegistryKey);
assert.ok(typeof toolTransaction==='function'&&Object.isFrozen(toolTransaction)&&typeof toolTransaction.check==='function'&&!registryDescriptor.writable&&!registryDescriptor.configurable,'invalid current tool root registry');
export function currentSassToolReferenceSubject(options={}){
 return toolTransaction(options.root??process.cwd(),()=>{
  if(options.read===undefined)return constructToolSubject(options);
  let activate;
  const subject=constructToolSubject({...options,read:undefined},undefined,undefined,fn=>{activate=fn;});
  activate(options.read);return subject;
 });
}
function constructToolSubject({root=process.cwd(),read:initialRead}={},prebound,captureBound,captureReader){
 let providedRead=initialRead,sealed=prebound!==undefined,consuming=false,batching=false,strictCallbacks=false;
 root=resolve(root);assert.ok(lstatSync(root).isDirectory()&&!lstatSync(root).isSymbolicLink());assert.ok(providedRead===undefined||typeof providedRead==='function');const bound=new Map(prebound?.bound??[]),images=new Map(prebound?.images??[]);let scratch=Buffer.allocUnsafe(1);
 const browserReaders=new Map(), formFieldComparisons=new Map(), formFieldAdmission=new Map(), nodeApiReaders=new Map(), nodeSassReaders=new Map();
 const nodeReader = path => nodeApiReaders.get(path) ?? nodeSassReaders.get(path);
 const terminalSassReaders = new Map();
 const verifierSassReaders = new Map();
 const buildInputPaths = [];
 const bootstrapComparisons = new Map();
 let pnpmBootstrap;
 let formMatrixEntrypointSha;
 let formInventoryOwner;
 let matrixControl;
 const toolHistoryEnd = path => terminalSassReaders.get(path)?.base ?? verifierSassReaders.get(path)?.base ?? 'HEAD';
 const read=path=>{
  const actual=readEvidenceMember(root,path),ref=reference(path,actual);
  if(bound.has(path)){assert.deepEqual(ref,bound.get(path));assert.ok(equalBytes(actual,images.get(path)),'changed current tool image '+path);}else{assert.equal(sealed,false,'unbound current tool input '+path);bound.set(path,ref);images.set(path,Buffer.from(actual));}
  // A finite operation on this same subject owns its full opening/closing
  // sweeps. Every member still consumes physical/provided/physical bytes.
  if(providedRead!==undefined){if(strictCallbacks||(!consuming&&!batching))assertPhysical();assert.ok(equalBytes(actual,providedRead(path)),'nonphysical current tool input '+path);toolTransaction.check(root);if(strictCallbacks||(!consuming&&!batching))assertPhysical();}
  assert.ok(equalBytes(actual,readEvidenceMember(root,path)),'current tool changed during callback '+path);return actual;
 };
 const member=ref=>{
  let raw=read(ref.path);
  const verifier=verifierSassReaders.get(ref.path);
  if(verifier){
   matches(raw,verifier.after);
   if(ref.sha256===verifier.after.sha256){matches(raw,ref);return raw;}
   const comparison=verifier.comparisons.get(ref.sha256);
   if(comparison){matches(comparison.bytes,ref);return Buffer.from(comparison.bytes);}
   raw=verifier.old;
  }
  const reader=browserReaders.get(ref.path) ?? formFieldComparisons.get(ref.path) ?? formFieldAdmission.get(ref.path);
  const terminal = terminalSassReaders.get(ref.path);
  if (terminal) {
   matches(raw,terminal.after);
   if (ref.sha256===terminal.after.sha256) {
    matches(raw,ref);
    return raw;
   }
   if (ref.sha256===terminal.before.sha256) {
    matches(terminal.old,ref);
    return Buffer.from(terminal.old);
   }
   const intermediate=bootstrapComparisons.get(ref.path);
   if (intermediate?.ref.sha256===ref.sha256) {
    matches(intermediate.raw,ref);
    return Buffer.from(intermediate.raw);
   }
  }
  const nodeApi = nodeReader(ref.path);
  if (nodeApi) {
   matches(terminal?.old ?? raw,nodeApi.after);
   if (ref.sha256===nodeApi.before.sha256) {
    matches(nodeApi.old,ref);
    return Buffer.from(nodeApi.old);
   }
  }
  // An archived comparison still binds the actual current file in read().
  if(reader&&ref.sha256===reader.before.sha256){
   matches(reader.old,ref);
   matches(nodeApi?.old ?? terminal?.old ?? raw,reader.after);
   return Buffer.from(reader.old);
  }
  matches(raw,ref);return raw;
 };
 // Every sweep opens and fully rereads each physical member. Scratch and
 // directory deduplication save allocation/syscalls; no validity is retained.
 const assertPhysical=()=>{
  const rootStat=lstatSync(root);assert.ok(rootStat.isDirectory()&&!rootStat.isSymbolicLink());const checked=new Set();
  for(const [relative,image] of images){
   assert.ok(typeof relative==='string'&&!relative.includes('\\'));const parts=relative.split('/');assert.ok(parts.length&&parts.every(part=>part&&part!=='.'&&part!=='..'));
   const path=resolve(root,...parts);assert.ok(path.startsWith(root+sep));let cursor=root;
   for(let i=0;i<parts.length-1;i++){cursor=join(cursor,parts[i]);if(checked.has(cursor))continue;const st=lstatSync(cursor);assert.ok(st.isDirectory()&&!st.isSymbolicLink(),'invalid current tool directory '+relative);checked.add(cursor);}
   const last=lstatSync(path);assert.ok(last.isFile()&&!last.isSymbolicLink(),'invalid current tool member '+relative);
   if(scratch.length<image.length+1)scratch=Buffer.allocUnsafe(image.length+1);
   const fd=openSync(path,constants.O_RDONLY|(constants.O_NOFOLLOW??0));
   try{const st=fstatSync(fd);assert.ok(st.isFile()&&st.size===image.length,'late physical current tool input '+relative);let pos=0;
    while(pos<image.length){const count=readSync(fd,scratch,pos,image.length-pos,null);assert.ok(count>0,'short current tool input '+relative);pos+=count;}
    assert.ok(equalBytes(scratch.subarray(0,image.length),image),'late physical current tool input '+relative);
    assert.equal(readSync(fd,scratch,image.length,1,null),0,'extra current tool input '+relative);
    const final=fstatSync(fd);assert.ok(final.isFile()&&final.size===image.length,'late physical current tool input '+relative);
   }finally{closeSync(fd);}
  }
 };
 const packagePath='projects/ngx-material-legacy/package.json',packageImage=readEvidenceMember(root,packagePath);
 const version=JSON.parse(packageImage).version,line=version.startsWith('21.')?'21.x':version.startsWith('22.')?'main':null;assert.ok(line);
 const runGit=line==='main'?execSourceGit:(args,options)=>execFileSync('git',args,options);
 const gitImages=(root,requests)=>readGitImages(root,requests,runGit);
 if(line==='main'){
  matches(read(sourceVerificationGitImage.path),sourceVerificationGitImage);
  member({path:'scripts/main-pnpm-bootstrap-source.mjs',
   sha256:'a60d9e55b4ebb359fa6dc9f97d5c7de5d024081fa9a989908877f20cbd582258',bytes:3137});
  const bootstrapPacket=JSON.parse(member(PNPM_BOOTSTRAP_INPUTS));
  assert.equal(bootstrapPacket.line,line);
  const bootstrapEnv={PATH:process.env.PATH,LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',
   GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'};
  pnpmBootstrap=mainPnpmBootstrapTransition(args=>runGit(['--no-replace-objects',...args],{cwd:root,env:bootstrapEnv}));
  if(pnpmBootstrap){
   for(const {path,sha256,bytes} of bootstrapPacket.files){
    const ref={path,sha256,bytes};
    assert.deepEqual(pnpmBootstrap.references.get(path),ref);
    member(ref);
   }
  }
  const transportRef={path:'compatibility/rc/main-chromium-verifier-tool-source-v1.json',
   sha256:'a05e18514502ce83c3a7f51936e1e868f53cd8825e2838744df8bcf7558764c8',bytes:4486};
  const sessionRef={path:'compatibility/rc/main-browser-release-session-verifier-tool-source-v1.json',
   sha256:'02fc64ccdee3bad96a1ff8f4c3d966a2ef89f4a4b31c93a1e24f447c624664bc',bytes:3680};
  const apiDocumentationRef={path:'compatibility/rc/main-api-package-documentation-verifier-source-v1.json',
   sha256:'8803a1b46857cb9c00a235e48a7f710cd637eb8738f8edc5753c58251d064966',bytes:6049};
  const faultBudgetRef={path:'compatibility/rc/main-current-source-fault-inspection-budget-v1.json',
   sha256:'a5ff04c6b2b8fc135d48a9c3916aba0675af947a51e227b0be1434e9ad0c3cdb',bytes:1098};
  const formLabelRef={path:'compatibility/rc/main-form-field-label-lifetime-verifier-tool-source-v1.json',
   sha256:'58df724f9025d44085b2a28224a372e065274bd6f0425ecf52f1de7cadc1d4ae',bytes:9392};
  const formOwnerRef={path:'compatibility/rc/main-form-field-label-current-source-owners-v1.json',
   sha256:'95b487fd02e7e76261a1139a66dba0a038757ab3db54055b8e7316e2ca41cfd1',bytes:3261};
  const formHistoricalRef={path:'compatibility/rc/main-form-field-label-current-historical-tool-source-v1.json',
   sha256:'0ba90de304d420712ba21fc948553258758ccea9639ee2de0b0cb414017812d7',bytes:8517};
  const retainedCurrentToolsRef={path:'compatibility/rc/main-retained-review-and-sass-verifier-tool-source-v1.json',
   sha256:'0806cecc46b5d423924d239071c0bb4fd2086c7e3c7e5ef959777ef67d87fb9b',bytes:10939};
  const packedSassLaunchersRef={path:'compatibility/rc/main-packed-sass-launcher-source-v1.json',sha256:'ab7d2b0eef8357c197df42c8b6f8cd515a3d10b57a2bc2d95bbbd253d84ff0b8',bytes:4481};
  const packedSassInventoryRef={path:'compatibility/rc/main-packed-sass-inventory-source-v1.json',sha256:'2553f9ce368a1a350b298e29b42ebfc28222828651b3aaa91d2914ffe310cba1',bytes:1213};
  const rulesAndChipProgramsRef={path:'compatibility/rc/main-current-rules-js-and-chip-programs-v1.json',
   sha256:'b96025a520f82225eed826b88e33057dd4b71cd47822502f7143c91ff16c83fd',bytes:2829};
  const rulesInventoryRef={path:'compatibility/rc/main-current-rules-js-inventory-source-v1.json',
   sha256:'0ac207b1403e2f8f88b3482b24ff07bf45ff72074a56aad7ccd4e1505b17984f',bytes:1225};
  const chipExecutionRef={path:'compatibility/rc/main-current-chip-lifecycle-execution-source-v1.json',
   sha256:'95d4044075c57dca0809086a48c950c27ae33c29730926f6277a4e60cded522a',bytes:1100};
  const chipMatrixReadersRef={path:'compatibility/rc/main-current-chip-lifecycle-matrix-source-v1.json',sha256:'86807d267b14f2bcb851c7a1da5aaa509dbc05489b2b2eb254323efb9e411815',bytes:3520};
  const registeredEvidenceRef={path:'compatibility/rc/main-current-registered-native-evidence-source-v1.json',sha256:'17cf9a72858e4939809ac312d9e83052dfd09ce6f68629ff1d77e92993253f10',bytes:12288};
  const dialogCloseRef={path:'compatibility/rc/main-current-dialog-close-aria-source-v1.json',sha256:'8244900c6fa6726eddc73f3ad7a8a711387309fcbb26563c4611dc2c1e275b7e',bytes:7727};
  const dialogBidiInventoryRef={path:'compatibility/rc/main-current-dialog-bidi-inventory-source-v1.json',
   sha256:'83b52b04d02d6b46e7aca5fd52ecacadc48722c29b8b061abd9363530db34af3',bytes:1226};
  const dialogInjectionRef={path:'compatibility/rc/main-current-dialog-injection-source-v1.json',
   sha256:'268f28747f73e2729510cf3462b323741e56c5aadd8a1c254f00b70d15e0601f',bytes:2635};
  const authoredInventoryRef={path:'compatibility/rc/main-current-authored-use-inventory-source-v1.json',
   sha256:'6afce05fc661cfe21f9be53c5d2912b9003428cbcfb3e189dd7d06aab4be4db3',bytes:2729};
  const dialogHistoricalRef={path:'compatibility/rc/main-current-dialog-historical-inventory-source-v1.json',
   sha256:'2c3f0d19896b97c0f92111f6dbedc9feb2bb646bf910a2bdfa92d63f222908a3',bytes:5322};
  const dialogSassRef={path:'compatibility/rc/main-current-dialog-historical-sass-readers-v1.json',
   sha256:'eaaf701dd06f1b9c6b3571d3bf03d88248333f945aa90e7845d628349bd82bac',bytes:5790};
  const dialogDensityRef={path:'compatibility/rc/main-current-dialog-density-readers-v1.json',
   sha256:'83993a3ced08cfcc33221569a8df7e4700dd75345df6051b550f3a6e11e50e79',bytes:6073};
  const dialogControlsRef={path:'compatibility/rc/main-current-dialog-sass-control-readers-v1.json',
   sha256:'f50acff242fbb75bc43c1a2e47d75d70c98fc9c810b7f0238c056823b1f0e5c2',bytes:3208};
  const inventoryRetainedRef={path:'compatibility/rc/main-current-inventory-retained-sass-readers-v1.json',
   sha256:'e2ee401992a60e7305b0936cd2f60db1b77c4deeed8b74ed853c6c91eee598ae',bytes:3034};
  const retainedProductRef={path:'compatibility/rc/main-current-retained-product-sass-readers-v1.json',
   sha256:'f909123a88d1178b93ba5ea46901b9f4947992a26e5724d3e07bdfb1f608111a',bytes:1928};
  const authoredRoleReaderRef={path:'compatibility/rc/main-current-authored-role-reader-source-v1.json',sha256:'146376ec5b9afc8e813f3482cb42391b71febb7d8c6b1a4c2c62d907fdfe8fdc',bytes:1487};
  const sliderScopeReaderRef={path:'compatibility/rc/main-current-slider-scope-readers-v1.json',sha256:'32b5d305fd6223cf7289043eda6edb0e8ae16e2099252e5f130035c2f401f613',bytes:2780};
  const dialogConsolidationRef={path:'compatibility/rc/main-current-dialog-consolidation-readers-v1.json',
   sha256:'16b4e0a9367253eb96d4b727be97d3ddfa7b816bac65bf02324db14f8651845f',bytes:5060};
  const chipScopeRef={path:'compatibility/rc/main-current-chip-scope-readers-v1.json',
   sha256:'fdd055b25a25ca1adf924f457743966ca225658f40b78dde2cab5855d833c506',bytes:3375};
  const browserHoverRef={path:'compatibility/rc/main-current-browser-hover-readers-v1.json',sha256:'ef65a0477a07744455f124dd23f35bb6d3f44d4f27c3d06bc9397ab9e4977184',bytes:2153};
  const nativeSourceRef={path:'compatibility/rc/main-current-registered-runtime-readers-v1.json',sha256:'5978268c8d83c3a33e8286d119c496957bf58546facc82b3f45ebfc63ff665c1',bytes:1537};
  const packedBehaviorRef={path:'compatibility/rc/main-current-packed-behavior-readers-v1.json',sha256:'454e2c1eedfa5ea844008cdc96b3adb0beb17d388a9d4e54341b928cd37f0e77',bytes:1530};
  const ownedStyleRef={path:'compatibility/rc/main-current-owned-style-readers-v1.json',sha256:'951158a2005de4e634a8572ec336fd6f2a5bb5f0e0d8e00903ef2eb5c8d946c3',bytes:2176};
  const historicalRuntimeRef={path:'compatibility/rc/main-current-historical-runtime-readers-v1.json',sha256:'8973aaf89c46c46f789dd1d90f9cabf89de63a7c2331e7943a95189145eaeae4',bytes:3431};
  const historicalMatrixRef={path:'compatibility/rc/main-current-historical-matrix-readers-v1.json',sha256:'134d98612629f22a387f918638e203c2fdc6d57b09e624017bec366e506b4043',bytes:1672};
  const tabMotionRef={path:'compatibility/rc/main-current-tab-completion-readers-v1.json',sha256:'d6d844983b7c850281763786d36233cbe37bf304d5287e995232fa6960a3b917',bytes:1527};
  const historicalInventoryRef={path:'compatibility/rc/main-current-historical-inventory-reader-v1.json',sha256:'ec14b11564681e675349003ff4bb3db57f300b1fb69ced70ca2116ca780bae85',bytes:1223};
  const portalAliasRef={path:'compatibility/rc/main-current-portal-retired-alias-readers-v1.json',sha256:'44c4cb0d42f94db59c07de80d8fb1b7d31f9ead14f3fb284aa42ee2a39583ff3',bytes:2092};
  const retiredAnimationsRef={path:'compatibility/rc/main-current-retired-animations-and-overlay-docs-readers-v1.json',sha256:'8be4fc79c21fe363bc15260a010e2c0aa58b6593dda860ea39324905a0b170de',bytes:5759};
  const buildInitializerRef={path:'compatibility/rc/main-current-build-and-initializer-scope-readers-v1.json',sha256:'d9c39ec10ac0c3b212053416d1b9a9e5609c52f5156d536847207ff32595d509',bytes:3621};
  const legacyWidgetRef={path:'compatibility/rc/main-current-legacy-widget-scope-readers-v1.json',sha256:'741ee163539ab48f77d008a78f744003220bc7dbb020f62ee67157a02b0e74b7',bytes:3039};
  const legacyButtonStyleRef={path:'compatibility/rc/main-current-legacy-button-style-scope-readers-v1.json',sha256:'f187772f923417186f0db81669abb2e00af11b461d3c981a88537a5c519f5186',bytes:4068};
  const legacyChipStyleRef={path:'compatibility/rc/main-current-legacy-chip-style-scope-readers-v1.json',sha256:'2b39563143fbb9355901a3c7b8f671141e0ed5fe5216cf4fae183b33ba81dd3a',bytes:3560};
  const legacyMotionScopeRef={path:'compatibility/rc/main-current-legacy-motion-scope-readers-v1.json',sha256:'f32d1eb23df72d04cd7976ac9258bd4ae4651675bdc06f1c9cbfa16673ffffc5',bytes:3519};
  const legacySassTokenRef={path:'compatibility/rc/main-current-legacy-sass-token-scope-readers-v1.json',sha256:'9bea58a1dd9e73daf9e4ccf586d98474e78fd6d3f3134b92a43366d88fcb5859',bytes:6971};
  const tabListContractsRef={path:'compatibility/rc/main-current-tab-list-public-contracts-readers-v1.json',sha256:'cffd33422e95eddb98ec6008c13c1de0505e5b9e0b10cb4c2f5b8f8c363c291b',bytes:3580};
  const paginatorContractsRef={path:'compatibility/rc/main-current-paginator-public-contracts-readers-v1.json',sha256:'742bdb3788bd7929fccb4afda0ec6711adea80d9ac1bff250d8fdc7126c06b72',bytes:2599};
  const nativeThemeScopeRef={path:'compatibility/rc/main-current-native-theme-scope-readers-v1.json',sha256:'d386d706fb1511f45b363fa8d7a84839586a782e4a86d39777b512e3c2171aad',bytes:4462};
  const overlayStructureRef={path:'compatibility/rc/main-current-overlay-structure-readers-v1.json',sha256:'3dc108585ba4654b57295945fdeb27c73bd04a328736dffa79c5451580e9597c',bytes:6373};
  const currentVerifierScopeRef={path:'compatibility/rc/main-current-verifier-scope-readers-v1.json',sha256:'268628f4b008ebdabd0bcbaa4421c0d4ae15d2ec2a9834abc2237941eda1e0cc',bytes:2336};
  const overlayInventoryOwnerRef={path:'compatibility/rc/main-current-overlay-inventory-owner-v1.json',sha256:'025fe57e4222ac9a1247b06b902144ef1096ea9f1508e5a347bb0c0086e6ec61',bytes:1228};
  const portalLifecycleReaderRef={path:'compatibility/rc/main-current-portal-lifecycle-readers-v1.json',sha256:'1efbb54d450b259ed9f7ead26232a51c112b77309c2288fe771299c561810c6d',bytes:7499};
  const portalInventoryOwnerRef={path:'compatibility/rc/main-current-portal-inventory-owner-v1.json',sha256:'348c55ebb2006f41493834ce848e9b65f522e5db7b11e60cc86e171351f3ba59',bytes:1928};
  const tableCellRoleSupersessionRef={path:'compatibility/rc/main-current-table-cell-role-supersession-readers-v1.json',sha256:'d255804c50e1dd108a6e3ed587bc77c93280d75e041247b556541da965db3194',bytes:1585};
  const tableCellRolesNativeRef={path:'compatibility/rc/main-current-table-cell-roles-native-readers-v1.json',sha256:'db53ae94fe7e03e2102f46420ffcb5463f8666f72441127bb45bab72a9d8b20b',bytes:5197};
  const tableCellRoleInventoryOwnerRef={path:'compatibility/rc/main-current-table-cell-role-inventory-owner-v1.json',sha256:'62cca7754ef19f1af355fda92006c8c17391d6bb439593f3386d033c6b8c1072',bytes:1236};
  const keyManagerSignalsRef={path:'compatibility/rc/main-current-key-manager-signals-readers-v1.json',sha256:'f3623fbda75250e9650375dd15295d79b4a48fbf8ce94f4daded8733f27e2b45',bytes:6205};
  const keyManagerSignalsOwnerRef={path:'compatibility/rc/main-current-key-manager-signals-owner-v1.json',sha256:'c68cf1fecb31b194a7b9cd0825bb31c625a44994da6bb1913eb614d61f5ec754',bytes:1235};
  const archiveReaderRef={path:'compatibility/rc/main-current-archive-reader-source-v1.json',
   sha256:'0f30151deb9394ca24fb1873b02c59d6323bf2161c0f9f4e406d709b1aef99b7',bytes:2195};
  const focusTrapsRef={path:'compatibility/rc/main-current-focus-traps-readers-v1.json',
   sha256:'6625460a20c4b68d09b66ae305bec8bf205ba8f7d4e71b980c56c74b8a5d522d',bytes:5126};
  const focusTrapsArchiveRef={path:'compatibility/rc/main-current-focus-traps-archive-reader-v1.json',
   sha256:'1aa39614e076b1c8b00096aa5d6d810ea873f98704457c398d24aedd4306837b',bytes:2031};
  const focusTrapsOwnerRef={path:'compatibility/rc/main-current-focus-traps-owner-v1.json',
   sha256:'885b1bfc3ec107e0bd95e95130c4177bb570d345dad4af65570e48420aabd66e',bytes:1226};
  const sourceMetadataBudgetRef={path:'compatibility/rc/main-current-source-metadata-budget-readers-v1.json',
   sha256:'e59f5ea6b4066afdc541f456547a244987a00ee654bd5bdca9c8c163944f96f6',bytes:1582};
  const datepickerTreeRef={path:'compatibility/rc/main-current-datepicker-tree-readers-v1.json',
   sha256:'4be3cd5b1360f68efb06b6fce812ba609dd58915beee149c85653f0c97a92e14',bytes:8509};
  const datepickerTreeOwnerRef={path:'compatibility/rc/main-current-datepicker-tree-owner-v1.json',
   sha256:'bcbd9d483f22075b9e9cd1265620992b0b6437eede57144145c57d4653efaca3',bytes:1596};
  const tableStickyLayoutRef={path:'compatibility/rc/main-current-table-sticky-layout-readers-v1.json',
   sha256:'674c21963fba539323b6e884c95d2a13fcc0765357fffcd16cb08164cb860a59',bytes:6670};
  const tableStickyLayoutOwnerRef={path:'compatibility/rc/main-current-table-sticky-layout-owner-v1.json',
   sha256:'812998cd0f56636fa957e6f1ccd83d81478e994a7c0bd9e0832d4bb0a54b51a8',bytes:1229};
  const datepickerTouchStylesRef={path:'compatibility/rc/main-current-datepicker-touch-style-readers-v1.json',
   sha256:'f339069c208083b60183b0a36b61536cf3f65be5bce07e6778dd0b54c8a6489d',bytes:10543};
  const datepickerTouchStylesOwnerRef={path:'compatibility/rc/main-current-datepicker-touch-style-owner-v1.json',
   sha256:'f8ca6398c66977eb6de86a95d7fb9a9521a4a9a4333ab121b3af6bf7d62c6263',bytes:1243};
  const peerInteractiveStyleRef={path:'compatibility/rc/main-current-peer-interactive-style-readers-v1.json',
   sha256:'0bcd2833ed86bef96e6050c93b63cb2b6a30713e9cef132bdd24efa27c537a3f',bytes:8581};
  const peerInteractiveStyleOwnerRef={path:'compatibility/rc/main-current-peer-interactive-style-owner-v1.json',
   sha256:'2dc0459d61a07981d9e8be7812b434def6b2c657b8ca55cf95419dbb658d4988',bytes:1246};
  const dialogInertFocusRef={path:'compatibility/rc/main-current-dialog-inert-focus-readers-v1.json',
   sha256:'c4271f70650447f43c1fc751fff1e9448ee3741bcd274bf8cfa786004f70dfb0',bytes:14438};
  const dialogInertFocusOwnerRef={path:'compatibility/rc/main-current-dialog-inert-focus-owner-v1.json',
   sha256:'22aa07c17de287bda425aadfba3184b9c60463c291e978864d256070bae3e041',bytes:1235};
  const tableStickyFallbackRef={path:'compatibility/rc/main-current-table-sticky-fallback-readers-v1.json',
   sha256:'77f316b608b361818be3907e875dbc3a34e162e4d7842baa59fb17a611bfb803',bytes:6094};
  const focusTableEdgesRef={path:'compatibility/rc/main-current-focus-table-inherited-edges-readers-v1.json',
   sha256:'33b18fdb4ccc2935aeb92d0a101146ed4f5f25b0c468acde67e358601dd882cc',bytes:7249};
  const inertSassProgramsRef={path:'compatibility/rc/main-current-dialog-inert-sass-programs-v1.json',
   sha256:'5175a7c8b479e4f65eca5e560d4aef81b024658cc75f5aca3678b92e0722b459',bytes:11468};
  const inertSassInventoryRef={path:'compatibility/rc/main-current-dialog-inert-sass-inventory-v1.json',
   sha256:'ab3da04ade666a5f6972fee81cbcdec4c8c672ced8e6c1faf2de030304898af1',bytes:1606};
  const overlayLifecycleRef={path:'compatibility/rc/main-current-overlay-lifecycle-readers-v1.json',
   sha256:'ee71e6ed139af17a75f54bb875c3a3330c453b6b5fc6efd9c2ae67d5b90214dc',bytes:6174};
  const overlayLifecycleInventoryRef={path:'compatibility/rc/main-current-overlay-lifecycle-inventory-v1.json',
   sha256:'9d6b72423aa4a34bf0175a2d5994f82f93e1be94df915f5a3c4a5c9d7e078557',bytes:1233};
  const retainedBuildFrameReadersRef={path:'compatibility/rc/main-current-retained-build-frame-readers-v1.json',
   sha256:'2df47b435b5954fb4b210417e067ab56eb0fbe7b99e86a1814f33777aec8158d',bytes:5450};
  const portalSliderReadersRef={path:'compatibility/rc/main-current-portal-slider-readers-v1.json',
   sha256:'6e69094a57f55aa78e09169bfa6951f1c834ecea35e1ab2e850a05e33a143f0e',bytes:3908};
  const chipLifecycleReadersRef={path:'compatibility/rc/main-current-chip-lifecycle-readers-v1.json',
   sha256:'659061faea00e0c06e86906160267b47cb9fedb9f86c354d2013f85fbc6e23d5',bytes:2992};
  const runtimeToolReadersRef={path:'compatibility/rc/main-current-registered-runtime-tool-readers-v1.json',
   sha256:'179a5e521479965bf8084a730e7630326c1e8d3583bd9d7ffb2ac7590eb589a0',bytes:2929};
  const sassDialogAuthoredReadersRef={path:'compatibility/rc/main-current-sass-inspection-dialog-authored-readers-v1.json',
   sha256:'7cba2e270b7c3e01d2854ada9aaec329eef8da0ba25826b697071b7da90b6f76',bytes:3744};
  const peerCollectionsReadersRef={path:'compatibility/rc/main-current-peer-collections-readers-v1.json',
   sha256:'ee699421940cd6f19040bb99807465b2d5eca190c296ec2c46d397adc6910b6a',bytes:6668};
  const peerCollectionsInventoryRef={path:'compatibility/rc/main-current-peer-collections-inventory-v1.json',
   sha256:'472500a676e99d0619caafc1a39e738bde73a5f1260e8e790d499593fa456e2c',bytes:1596};
  const currentRuntimeCheckerRef={path:'compatibility/rc/main-current-runtime-checker-after-collections-v1.json',
   sha256:'782cab4f3327d2242bbead49d8a3f0f0a0ffaeca5462ad02f54e4c46b9beaad5',bytes:3490};
  const trackBySourceRef={path:'compatibility/rc/main-current-table-trackby-source-v1.json',
   sha256:'bd048491242543787bfc18b3ff8da3dab1ec5c7f5a8da3f5bfcc4b94eaea8ba4',bytes:1942};
  const trackByReview='compatibility/f10/disposition-ledger/evidence/main-table-trackby-revert-review.json';
  const trackByReadmeRef={path:'compatibility/rc/main-current-table-trackby-readme-v1.json',
   sha256:'a1f989ee99d739099d85c3b4e37e951095e3c606fcea571e32ba649356be6021',bytes:1935};
  const trackByReadmeReview='compatibility/f10/disposition-ledger/evidence/main-table-trackby-readme-aot-review.json';
  const tableDataSourceRef={path:'compatibility/rc/main-current-owned-table-data-source-v1.json',
   sha256:'5ec8d022624e2a6f87e872dcc71c2aa2ad361ab8e642e3a9c18560e431d1645e',bytes:1528};
  const tableDataSourceReview='compatibility/f10/disposition-ledger/evidence/main-owned-table-data-source-current-v1.json';
  const apiDialogInertImageRef={path:'compatibility/rc/main-current-api-dialog-inert-image-v1.json',
   sha256:'ecfa99b247199809aaeb3040a59b06ea4300217f36bf7d1da38934c1b0b3747c',bytes:5347};
  const apiDialogInertAdditions=[
   ...[1,2,3,4].map(index=>'compatibility/rc/qualification/api-dialog-inert-focus-v1/prior-'+index+'.gz'),
   'compatibility/rc/qualification/api-dialog-inert-focus-v1/transition.json','scripts/api-dialog-inert-focus-image.mjs',
  ];
  const apiDialogInertOwnerRef={path:'compatibility/rc/main-current-api-dialog-inert-owner-v1.json',
   sha256:'feb3a870776c88377515cd81d12c5e407b2889a2f74fc330d4f36a327f380b18',bytes:1085};
  const selectModalSourceRef={path:'compatibility/rc/main-current-select-modal-ownership-source-v3.json',
   sha256:'286c5908cac5d4b6ed39f9bcb1b7f44926dca777fb0310a7063c5c3fd5dfa19a',bytes:14062};
  const selectModalAdditions=[
   ...[1,2,3].map(index=>'compatibility/rc/qualification/api-select-modal-ownership-v1/prior-'+index+'.gz'),
   'compatibility/rc/qualification/api-select-modal-ownership-v1/transition.json',
   'scripts/api-select-modal-ownership-image.mjs',
  ];
  const selectModalAuthoredRef={path:'compatibility/rc/main-current-select-modal-authored-source-v1.json',
   sha256:'d4715c708f222828e16a033e0c1d2d80b51a918da0ff7f9a072e2f9549b03ff7',bytes:4139};
  const selectModalAuthoredReview='compatibility/f10/authored-use-reviews/select-modal-ownership-current-v1.json';
  const selectModalSourceReview='compatibility/rc/qualification/select-modal-ownership-source-roles-v1.json';
  const radioReadmeReview='compatibility/f10/authored-use-reviews/radio-after-table-readme-source-v1.json';
  const selectModalRosterOwnerRef={path:'compatibility/rc/main-current-select-modal-frozen-roster-owner-v1.json',
   sha256:'93de046c2f92a3b156186b2d860dec72a3f5d03f151140abbe08fa09df0a50b5',bytes:1598};
  const selectModalFrozenRoster='compatibility/rc/main-current-select-modal-frozen-roster-v1.json';
  const selectRetainedSourceRef={path:'compatibility/rc/main-current-select-retained-source-review-v1.json',
   sha256:'64246d9d51ad46174c68eaae5d5b4d1f789feabb4d963f017dcdf7fc113e718e',bytes:11642};
  const selectSassIntegrationRef={path:'compatibility/rc/main-current-select-sass-integration-source-v1.json',
   sha256:'16306654e98872895e8ceeb1cf662ef3866daef0b50507c1084588b87dcc7fd1',bytes:5957};
  const retainedRosterOwnerRef={path:'compatibility/rc/main-current-retained-roster-inventory-owner-v1.json',
   sha256:'ebc44050d5cb31b14de5ac77c79731848a1e67daf79bb4005ec5599b1954ab73',bytes:2381};
  const inputFixtureSourceRef={path:'compatibility/rc/main-current-input-fixture-source-reviews-v1.json',
   sha256:'58bb0da3d48e01a7ed220387e68fb716d8bd90c75a44a8c4a6df6021068daeb5',bytes:2376};
  const selectSassGateReadersRef={path:'compatibility/rc/main-current-select-sass-gate-readers-v1.json',
   sha256:'3b189de9aa45db91352c4427270f09f518fc728fdcd92e7dfed4ea325d1e8066',bytes:6436};
  const selectSassGateOwnerRef={path:'compatibility/rc/main-current-select-sass-gate-inventory-v1.json',
   sha256:'788c46676503f800f75160ac8b54f1574ee0b07089fd38c4e506e605fb9ee4e1',bytes:1219};
  const selectRetainedRuntimeRef={path:'compatibility/rc/main-current-select-retained-runtime-source-v1.json',
   sha256:'54d5c5cec87d64d8134243addb55e45d3629d1ca05a0a554af42c717fd5c081a',bytes:3842};
  const selectCollectionsReaderRef={path:'compatibility/rc/main-current-select-collections-reader-v1.json',
   sha256:'0c7dfaad4baba70931376871d9dc4699781db7c8615f0c32229db06840d508f9',bytes:1098};
  const selectGeneratedProgressRef={path:'compatibility/rc/main-current-select-generated-progress-review-v1.json',
   sha256:'d51188fe3350448eb8943cacd3c703f0b88a4ec55c2369ca917cc4fa56a2db8a',bytes:2236};
  const selectAriaHelperRef={path:'compatibility/rc/main-current-select-aria-helper-source-v1.json',
   sha256:'bdfe53144e11315157ff40ccc28564f99478cce7e9a70de1c9cdfedf0db8046d',bytes:2663};
  const obsoletePlatformDocsRef={path:'compatibility/rc/main-obsolete-platform-and-docs-ledger-source-v1.json',
   sha256:'20228755abf3aa9c040eb532ffef6ec8d234a1efe0b45faf08556e3e09b6b1ee',bytes:1540};
  const nonretainedPeerSpecRef={path:'compatibility/rc/main-nonretained-peer-spec-ledger-source-v1.json',
   sha256:'67145e5f46b08a31dfc322a8c6d5821ccd4fc07c64b82ec072b30c878e393cda',bytes:1528};
  const companionSpecSelectRef={path:'compatibility/rc/main-companion-spec-and-select-boundary-ledger-source-v1.json',
   sha256:'2391eadec6e22b9ffebd82216a4898346a75d8ff14f25f34b259bcd99335648b',bytes:1969};
  const retiredPlatformPortalCompanionRef={path:'compatibility/rc/main-retired-platform-portal-companion-ledger-source-v1.json',
   sha256:'53a14f37139efccf05c04644eb016c9d29980595f29adf28e3a1def911e8f960',bytes:4175};
  const datepickerAccessibilityRef={path:'compatibility/rc/main-datepicker-accessibility-source-v1.json',
   sha256:'9346f140a23a824f2c76130ce34904b768a495ea0e6995cc185c396f58a71a85',bytes:8926};
  const datepickerAccessibilityOwnerRef={path:'compatibility/rc/main-datepicker-accessibility-inventory-owner-v1.json',
   sha256:'0cab70770f241e992fd5fc82016fcfd326dcc8a3053aa55afa7acffcb2ed479d',bytes:1218};
  const liveAuditGuardRef={path:'compatibility/rc/main-current-live-audit-select-guard-v1.json',
   sha256:'70e9cd9c3faf86865d1835636b88e22e4bdd1c3138861fb73c2c58c33c9abc37',bytes:1114};
  const liveAuditOwnerRef={path:'compatibility/rc/main-current-live-audit-inventory-owner-v1.json',
   sha256:'5c3f4ca807267b47a2a126a86d8ff5d4af059a7d2ba08c5274da5ad2bda4ec56',bytes:1575};
  const liveCdkSpecRef={path:'compatibility/rc/main-current-cdk-spec-ledger-source-v1.json',
   sha256:'274b594cd3a8f9059ab69e46e46253755e0490683b4fa55ece091ba303a4af2a',bytes:1505};
  const currentBootstrapSourceRef={path:'compatibility/rc/main-bootstrap-current-fixture-source-history-v1.json',
   sha256:'32959f9b9c14b0a86d81252ec93d311ff3e8ae17bef23ca413487a7353e25da6',bytes:2766};
  const currentMaterialSpecsRef={path:'compatibility/rc/main-current-material-spec-ledger-source-v1.json',
   sha256:'79bef70310b172ea7c1ccb101e7935525d944e8dda18e42581adb30a6a27f630',bytes:1526};
  const currentScrollBidiSourceRef={path:'compatibility/rc/main-current-cdk-scroll-bidi-and-tooltip-ledger-source-v1.json',
   sha256:'92741e390fe41b3317aa49cd99f1a1d86fcdbbba068e363ca34d05a6b11f151c',bytes:1562};
  const currentFormFieldOriginalSourceRef={path:'compatibility/rc/main-owned-form-field-original-ledger-source-v1.json',
   sha256:'56f9e51f145354df43fc3611e6baed66743e0801009ee97ac71471300b6d6d61',bytes:1544};
  const currentHistoricalRuntimeRef={path:'compatibility/rc/main-current-historical-runtime-ledger-source-v4.json',
   sha256:'070b08a6dce72964238ab13935f9f243f5adc731bc6f6038dea23e2be55b87d4',bytes:1545};
  const currentViewportPacketSplitRef={path:'compatibility/rc/main-current-cdk-viewport-source-packet-split-v1.json',
   sha256:'bfce0bba54be5d661f8830b0f8f7d793990b975d98d815dce932e8756105f908',bytes:2263};
  const currentSortExceptionRef={path:'compatibility/rc/main-sort-focused-disable-ledger-source-v1.json',
   sha256:'14e8456f53035da6dbcfa15aef9d37feb5abb3e05f09d0404982e87d30cb0efa',bytes:2990};
  const currentSortCoordinatorRef={path:'compatibility/rc/main-sort-focused-disable-coordinator-source-v1.json',
   sha256:'ffafd2f8abfc3bbcf666dbdc2fe6a2d6419f4e16177a92e5b7617c437985cd41',bytes:6439};
  const currentSortInventoryRef={path:'compatibility/rc/main-sort-focused-disable-inventory-owner-v1.json',
   sha256:'b4596e43a2a20054c5690b36e2476604ec8022b3b611f77521c82a377a6ca881',bytes:1230};
  const currentOverlaySelectModalRef={path:'compatibility/rc/main-overlay-structure-select-modal-source-v1.json',
   sha256:'625926beea0bd6af14a7b166cfae6eb0118d5e430f90683c89fc2eb2f114c190',bytes:1766};
  const currentExampleBoundariesRef={path:'compatibility/rc/main-current-example-boundaries-ledger-source-v1.json',
   sha256:'6558096c7874edcc3300930097352094b46fb3043d598d8fe85bdc7b12a999d8',bytes:1527};
  const currentNavigationSchedulerRef={path:'compatibility/rc/main-current-retained-navigation-fixtures-ledger-source-v1.json',
   sha256:'97f30f8557c40938a9f0ff56b67fe83fbe582e2f7c11f486a218b040585f4aa4',bytes:1583};
  const currentPeerAsyncBoundaryRef={path:'compatibility/rc/main-current-peer-async-and-overlay-ledger-source-v1.json',
   sha256:'22a4049e29263e30e4d6686ad4d5c7e002c93281d02bf94d5b8e717f8fa6f2ae',bytes:1581};
  const currentMixedFixtureBoundaryRef={path:'compatibility/rc/main-current-retained-mixed-fixture-ledger-source-v1.json',
   sha256:'e6d3399b5dbc3d334b0fb91e670a2c411ff0fcef57940fea676f2f4e7af5fd3e',bytes:1568};
  const currentHistoricalFixtureV2Ref={path:'compatibility/rc/main-current-historical-fixture-v2-ledger-source.json',
   sha256:'ca3c6040c58f981e4ce936f2fad2fdc65427696eaa151b0c85954a65d129c7f7',bytes:1563};
  const currentAutocompleteSelectFixtureRef={path:'compatibility/rc/main-current-autocomplete-select-fixture-source-v1.json',
   sha256:'15d1018c7a56e6ac1cc277c9c41f7621b13b11ae4402c300540bab37c5a4eeb0',bytes:1581};
  const currentInputChipTooltipAccordionRef={path:'compatibility/rc/main-current-input-chip-tooltip-accordion-ledger-source-v1.json',
   sha256:'f2215c9d487c625f6dbba9c6f3b209b3a2976b960d65a21b4500bb6eb7969a68',bytes:1605};
  const currentContentObserverAuditReaderRef={path:'compatibility/rc/main-current-content-observer-audit-reader-ledger-source-v1.json',
   sha256:'263634dc84d1559c9e766a1bb312b2e6388aaf55e2b26c65f79e33d14e9e4631',bytes:1562};
  const currentRuntimeAuditReaderRef={path:'compatibility/rc/main-current-runtime-audit-reader-ledger-source-v1.json',
   sha256:'dc2a1ccbff7fb09b023b2ba2d9461022cc0e7a35859cfe7fc03dcefc3c935f0e',bytes:1567};
  const currentRippleAuditReaderRef={path:'compatibility/rc/main-current-ripple-replay-audit-reader-ledger-source-v1.json',
   sha256:'6f4a1b9c7fed7521d3e6ac0cf9d0b7d5637fc3de93a3effd7829e94a91b0ac90',bytes:1545};
  const currentAutocompleteContextRef={path:'compatibility/rc/main-current-autocomplete-contextual-ledger-source-v1.json',
   sha256:'422463617a76413b1ab34b9313362a7648ced4e14c49f2ff02852815c41d2257',bytes:1561};
  const currentSelectDialogContextRef={path:'compatibility/rc/main-current-select-dialog-contextual-ledger-source-v1.json',
   sha256:'cc665b162db20f8a7a8d93c6b08c3f84cadb69224fc57e52e7e336f78d97a479',bytes:1564};
  const currentMenuContextRef={path:'compatibility/rc/main-current-menu-contextual-ledger-source-v1.json',
   sha256:'da2f0707f49d49a7b19dae5196e7baa2e0cf2cf4907cc15929fa649c36de20ad',bytes:1535};
  const currentOwnedPackageBoundaryV2Ref={path:'compatibility/rc/main-current-owned-package-boundaries-v2-ledger-source.json',
   sha256:'8888b074a33727d2e19a0c89e918fa52b2cb892dec55f707d3b9b2b740daefed',bytes:1548};
  const currentDialogSelectOverlayRef={path:'compatibility/rc/main-current-dialog-select-overlay-ledger-source-v1.json',
   sha256:'ed2313496f44da28f9203e74aa52dbadc624026452034eaba9fef163015699af',bytes:1581};
  const currentSelectPackedModalRef={path:'compatibility/rc/main-current-select-packed-modal-ledger-source-v1.json',
   sha256:'252db3ad2edd661f54fd8d5923bddb6ea40e97de83e0fa68bd020655edf14f59',bytes:1549};
  const currentWindowTableSsrRef={path:'compatibility/rc/main-current-window-table-ssr-ledger-source-v1.json',
   sha256:'4fde8d66c3611f4eb6a7acae0ba7725df09d480d50f44106e1b232c95e152cad',bytes:2616};
  const currentFormsPortalSelectRef={path:'compatibility/rc/main-current-forms-portal-select-ledger-source-v1.json',
   sha256:'543bb2ea7af0d3dba4709a7d2c46b2eb7b18562f968e8238c71d298bba76af0d',bytes:1546};
  const currentRetainedAriaRef={path:'compatibility/rc/main-current-retained-aria-ledger-source-v1.json',
   sha256:'7f51a2cd7ccd1ef4fa8424071fd261acd1f9e3d876d21570980ef28c3b203ec8',bytes:1528};
  const currentSmallTypedAndStyleRef={path:'compatibility/rc/main-current-small-typed-and-style-ledger-source-v1.json',
   sha256:'8687a29f81fbffdab576e94c955d35e7373bfb386e6fc23dcdb90836fd5c20fa',bytes:1548};
  const currentFormDescriptionsAndModalRef={path:'compatibility/rc/main-current-form-descriptions-and-modal-ledger-source-v1.json',
   sha256:'cd859d8d285cff673434e8b23fbcb24652d63869f63585e66617ef3626d44d86',bytes:1572};
  const currentEmptyFocusRootRef={path:'compatibility/rc/main-empty-focus-root-coordinator-source-v1.json',
   sha256:'a0d23c15c1eaf235f3826df59da97406cef2766c691d7e3cccd4859d31c442dd',bytes:5129};
  const currentBuildAndModernChipRef={path:'compatibility/rc/main-current-build-and-modern-chip-ledger-source-v1.json',
   sha256:'b049107a0bd8ad9b2d1a7d153bcdee9d12e6a937aa1aafce70772e8289db5ffb',bytes:1563};
  const currentRetainedOwnedStyleRef={path:'compatibility/rc/main-current-owned-style-ledger-source-v1.json',
   sha256:'d6006ad88bfc98e48686abcf848fe9262505738f49d72010121754be44c3d731',bytes:1532};
  const currentPanelOffsetAndInputRef={path:'compatibility/rc/main-current-panel-offset-and-input-search-ledger-source-v1.json',
   sha256:'516797f7deef6d4cd28698eaa4ba5398637467eb069f6d4731af6142f521cab9',bytes:1559};
  const currentStickyRenderMeasurementRef={path:'compatibility/rc/main-sticky-render-measurement-coordinator-source-v1.json',
   sha256:'d96a1407a4284ba7743c66b1c35d0c6c0c58ca5b459b60401be3a9582d769f1c',bytes:5219};
  const currentTableVirtualScrollRef={path:'compatibility/rc/main-current-table-virtual-scroll-ledger-source-v1.json',
   sha256:'8d57eeb396f874065f215ae00553d8c67200ba35c6d21b15d48aa0aed102680a',bytes:1547};
  const currentTableViewportOptOutRef={path:'compatibility/rc/main-current-table-viewport-opt-out-ledger-source-v1.json',
   sha256:'897d78050b3a6e7b9e89c8d78865e3beb3db754f49dae6d01aab99ed6e54ad08',bytes:1554};
  const currentOwnedLifecycleAndAttributesRef={path:'compatibility/rc/main-current-owned-lifecycle-and-attributes-ledger-source-v1.json',
   sha256:'1804cc1505c04123306b192de127cf0effc7d8fd938261d49d8f49f5a5934ced',bytes:1586};
  const currentTabAndMenuLifecycleRef={path:'compatibility/rc/main-current-tab-and-menu-lifecycle-ledger-source-v1.json',
   sha256:'36bf63ad164a960cd579948afae51c9896fd68bf93b6626296db288836e0d05e',bytes:1567};
  const currentRippleTabsAndFormFieldGeometryRef={path:'compatibility/rc/main-current-ripple-tabs-and-form-field-geometry-ledger-source-v1.json',
   sha256:'1352e8610a876af20adc788e87b76ee041fcb72b5644b7c7461be922226846fc',bytes:1591};
  const currentComponentsAndThemeBoundariesRef={path:'compatibility/rc/main-current-components-and-theme-boundaries-ledger-source-v1.json',
   sha256:'79242a45d33372f36f8319c635ff7fe98ffdc7ce5ce13853565817671b1b608c',bytes:1594};
  const currentEarlyTableRef={path:'compatibility/rc/main-early-table-coordinator-source-v1.json',
   sha256:'565779e0a1490841df9fa735a7e434bf9ad8660ed0942942209d7ada65546ebe',bytes:5223};
  const currentStyleAndTokenBoundariesRef={path:'compatibility/rc/main-current-style-and-token-boundaries-ledger-source-v1.json',
   sha256:'77acde3fa577c93ed96d98da271efd66fe5dbded49c88ca308d10220ac3acfb0',bytes:1550};
  const currentM2SystemTokenRef={path:'compatibility/rc/main-current-m2-system-token-ledger-source-v1.json',
   sha256:'fa9389214115841e0be2124fde5e36835d52aaaa5c93838d23ef0bcea43b1d8f',bytes:1535};
  const currentIdAndConstructorRef={path:'compatibility/rc/main-current-id-and-constructor-ledger-source-v1.json',
   sha256:'be81ebe3238214d874caf899c82befed956c684a32418d7e51c978c840ecb937',bytes:1555};
  const currentOverlayMotionAndCoreStyleRef={path:'compatibility/rc/main-current-overlay-motion-and-core-style-ledger-source-v1.json',
   sha256:'aa9375cd9e64916ae46adba065b645d5e2c336274cae22b71957a4a9553c9e7f',bytes:1569};
  const currentInitializationAndDialogRef={path:'compatibility/rc/main-current-initialization-and-dialog-ledger-source-v1.json',
   sha256:'fe6b1044c87a51cf6e78c1b77d253bbf3585de5566c5f7bd4536f785eb2871b5',bytes:1568};
  const currentCompanionAndOwnedThemeRef={path:'compatibility/rc/main-current-companion-and-owned-theme-ledger-source-v1.json',
   sha256:'e6be210a0fe76b8259128e0d05fc931428fcb162b3906c823834deff5b1563a0',bytes:1564};
  const currentSassTokenMigrationRef={path:'compatibility/rc/main-current-sass-token-migration-ledger-source-v1.json',
   sha256:'5ba344507b614e57e5dd0de513fde130f0df85fff542326a646f78e5b44f6658',bytes:1550};
  const currentSortFocusRadioRef={path:'compatibility/rc/main-current-sort-focus-and-radio-source-v1.json',
   sha256:'3e2ea5ccf43405b39cab03041277c071446c01e42efaa014d467b555e0fa0e7b',bytes:8599};
  const currentChipLifecycleNativeRef={path:'compatibility/rc/main-current-chip-lifecycle-native-ledger-source-v1.json',
   sha256:'9d273946a1040d470186b8b882ffdff434aa5e5db669b1f068ebb1d7a27563da',bytes:1540};
  const currentLegacyModuleBoundariesRef={path:'compatibility/rc/main-current-legacy-module-boundaries-ledger-source-v1.json',
   sha256:'cd0c40ae7d6818c6d63be4fbb9679aac53616f7702e078043cbb0a9f9ccff5c5',bytes:1558};
  const currentRadioSortInventoryOwnerRef={path:'compatibility/rc/main-current-radio-after-sort-inventory-owner-v1.json',
   sha256:'43c6e5e44bf906d6720ba4eeae6af5456e19581707357a983c0dfefa76e44b3c',bytes:1491};
  const currentNumberInputWheelRef={path:'compatibility/rc/main-current-number-input-wheel-coordinator-source-v1.json',
   sha256:'80bd6cd2901e45980a0866f61387ed34f13d091953cf345d462ec2357811a3c9',bytes:7981};
  const currentTableSassBoundariesRef={path:'compatibility/rc/main-current-table-and-sass-boundaries-ledger-source-v1.json',
   sha256:'2f5707caa66fda855727203a8b9a35f743e622708fbe37bee4e0e843e4942431',bytes:1563};
  const currentOverlayPopoverResetRef={path:'compatibility/rc/main-current-overlay-popover-reset-source-v1.json',
   sha256:'b77198ba20c328f7626ac9066ca0088713202e5830976c5f075191af40c34238',bytes:5398};
  const currentOverlayPopoverPlacementRef={path:'compatibility/rc/main-current-overlay-popover-placement-source-v1.json',
   sha256:'f5c5d0d3f2f188a99a2c3f1e5c01b44f942dd4a448e7246701672e3e4d54538c',bytes:8022};
  const currentCompanionWidgetBoundariesRef={path:'compatibility/rc/main-current-companion-widget-boundaries-ledger-source-v1.json',
   sha256:'4b42713fbaccdea1a4772aacbaec6923533390bf754171c33172cff53acd9c26',bytes:1564};
  const currentComponentInitializationRef={path:'compatibility/rc/main-current-component-initialization-ledger-source-v1.json',
   sha256:'bfa9066551ade31406ccdd5773e797df88709f11c1cd95a6d847a33cf9be2623',bytes:1563};
  const currentOverlayPopoverOwnershipRef={path:'compatibility/rc/main-current-overlay-popover-ownership-source-v1.json',
   sha256:'3a781993919f023c07d1243ec120f52ab2df22856d6157929b4527533505581e',bytes:5413};
  const currentSupersededOverlayPlacementRef={path:'compatibility/rc/main-current-superseded-overlay-placement-ledger-source-v1.json',
   sha256:'b25f0f899a794726c23b5b12038adb078c59b34988ee34a0bb8b5caab3a11989',bytes:1566};
  const currentOverlayPopoverDirectInsertionRef={path:'compatibility/rc/main-current-overlay-popover-direct-insertion-source-v1.json',
   sha256:'100e4fbca9b33af0bef940768edc8b09751e9d159354e1381da0d6f20bb3e363',bytes:5415};
  const currentPeerFactoryBoundariesRef={path:'compatibility/rc/main-current-peer-factory-boundaries-ledger-source-v1.json',
   sha256:'a234d141e21e070d9008a9f5edb1a23d09bb233c79f0d62ae3d3ad7d2c38735d',bytes:1558};
  const currentStandaloneAndOutlineBoundariesRef={path:'compatibility/rc/main-current-standalone-and-outline-boundaries-ledger-source-v1.json',
   sha256:'5a4c06dc12053b507e6184c4f0cc4e6b79e335146f0ddcaf816abb16be49ef61',bytes:1586};
  const currentTableFixedLayoutRef={path:'compatibility/rc/main-current-table-fixed-layout-ledger-source-v1.json',
   sha256:'1decc8563b6bd5d4566ec20340742a5726f990b0f6c4ed3c4d4dad41da367d19',bytes:1550};
  const currentComboboxModalAndDialogFocusRef={path:'compatibility/rc/main-current-combobox-modal-and-dialog-focus-ledger-source-v1.json',
   sha256:'2fa90743d13a256d390a5816ca57cf29a12d019924a97a3d43329b9e476aa050',bytes:1576};
  const currentTableVirtualAssemblyRef={path:'compatibility/rc/main-current-table-virtual-assembly-ledger-source-v1.json',
   sha256:'d47b34dc45c3291c44ea58a85177ebc15cebf4f1d8fdbf79d5680bc43a602101',bytes:1562};
  const currentTableStickyRenderPhaseRef={path:'compatibility/rc/main-current-table-sticky-render-phase-source-v1.json',
   sha256:'700f6b60f02ec503dc4d45bcb19d258f73ab69d63e60687b5aa9b2cc8af75de1',bytes:5355};
  const currentDatepickerAndMotionBoundariesRef={path:'compatibility/rc/main-current-datepicker-and-motion-boundaries-ledger-source-v1.json',
   sha256:'563df0a4c2d108b08ecf5dfafa404592d9b98d98200d98befd5978bc4ddbef83',bytes:1579};
  const currentPeerServiceProviderRef={path:'compatibility/rc/main-current-peer-service-provider-ledger-source-v1.json',
   sha256:'7797f59a794fc7e6e685b8c6965034af308e4d3a3282e4fc5688888168b7a638',bytes:1559};
  const currentTypedHarnessAndTabBoundariesRef={path:'compatibility/rc/main-current-typed-harness-and-tab-boundaries-ledger-source-v1.json',
   sha256:'87bda8a08a4a058a608eaa053bdc733ff2029d61e598b0dde3a6bbcdc0a464bd',bytes:1581};
  const currentNativeDateAndDocumentRef={path:'compatibility/rc/main-current-native-date-and-document-ledger-source-v1.json',
   sha256:'7d5974c5146061312cbd00dd0d0fcc239f3152f977cbd3a8e007005f52e65f11',bytes:1569};
  const currentOverlayModuleAndNativeScrollRef={path:'compatibility/rc/main-current-overlay-module-and-native-scroll-ledger-source-v1.json',
   sha256:'fa4aa01ff9d9e4baf678d4142405c6567c1673e3a4f65a82a764b8e45c8b6a88',bytes:1585};
  const currentOverlayViewportMarginsRef={path:'compatibility/rc/main-current-overlay-viewport-margins-source-v1.json',
   sha256:'9adef30b373ac17525269b9fe17bb612f8b0c8fb79e28791962c8231973acc2d',bytes:5406};
  const currentThemeSystemBoundariesRef={path:'compatibility/rc/main-current-theme-system-boundaries-ledger-source-v1.json',
   sha256:'5708fe14657a6839c805ed290c1092b087b4ea90ec55847baa79f21ff8138665',bytes:1550};
  const currentFormInitializationAndFocusRef={path:'compatibility/rc/main-current-form-initialization-and-focus-ledger-source-v1.json',
   sha256:'0a3d31e60423c8f58cfe116ac210eea2e258fa3630a73768ea0f001bb3faf0fa',bytes:1574};
  const currentTableSchedulerAndIconRef={path:'compatibility/rc/main-current-table-scheduler-and-icon-ledger-source-v1.json',
   sha256:'9f1317e4193f31822c81c4b4f75a5023c1c6cf30ae0ebee3922a0e9a4cc0e965',bytes:1566};
  const currentLegacyInteractionBoundariesRef={path:'compatibility/rc/main-current-legacy-interaction-boundaries-ledger-source-v1.json',
   sha256:'e8a7c7f0287b96ee1a1179c5dac6a9d5ff87d425015b6790261701655af12dcb',bytes:1575};
  const currentOverlayRenderLifecycleRef={path:'compatibility/rc/main-current-overlay-render-lifecycle-source-v1.json',
   sha256:'08d75e6ebb48d1795c7604936b2a104b6d5fa24f070ab8d7b2f774ce407064b5',bytes:5407};
  const currentAnnouncementAndIdentityRef={path:'compatibility/rc/main-current-announcement-and-identity-ledger-source-v1.json',
   sha256:'3ce7824080246d8eaa96383675e9668b8d6734fbcfb91f8c58f64aefc9854a68',bytes:1556};
  const currentDatepickerHeaderLabelsRef={path:'compatibility/rc/main-current-datepicker-header-labels-source-v1.json',
   sha256:'e268b3d87506080f2679e1aac992513e5910550a13d9ed7ffae7e88fd13411cd',bytes:10668};
  const currentOverlayConfigurationBoundariesRef={path:'compatibility/rc/main-current-overlay-configuration-boundaries-ledger-source-v1.json',
   sha256:'57cc24248f39df337225bb9ccafb451c7da470fb05d7ad5c3919c087432f3c47',bytes:1579};
  const currentDatepickerNavigationAndFormsRef={path:'compatibility/rc/main-current-datepicker-navigation-and-forms-source-v1.json',
   sha256:'de8e321268ae32b7e8cff0d00cbaa348c001f49d440b5923a2eac6c1bc0a4110',bytes:12298};
  const currentPeerImplementationBoundariesRef={path:'compatibility/rc/main-current-peer-implementation-boundaries-ledger-source-v1.json',
   sha256:'8ebd8e7c3ab31cf71aac3d61dc048bbb9162b120fd9e0c31a6863226e626c55d',bytes:1581};
  const currentOverlayInitializationBoundariesRef={path:'compatibility/rc/main-current-overlay-initialization-boundaries-ledger-source-v1.json',
   sha256:'893f389f84db633ce90f317214b57127bb1bd5437acbb625d6382ebf1a22b2cb',bytes:1593};
  const currentOverlayMeasurementsRef={path:'compatibility/rc/main-current-overlay-measurements-source-v1.json',
   sha256:'8afd62c96fef7e3ad952c730d52a3dd1935267a2152a4532521ba6e1ccafa814',bytes:5424};
  const currentTreeAndTypeaheadRef={path:'compatibility/rc/main-current-tree-and-typeahead-ledger-source-v1.json',
   sha256:'183f74dd7696b5614c0dd854d28a9b87bf452fae7fd024fc41f37a49749fa1c1',bytes:1532};
  const currentListboxTabIndexRef={path:'compatibility/rc/main-current-listbox-tabindex-source-v1.json',
   sha256:'97302c2e2d53a49c33c8e30771b5bd48473374f94d8e2c3e18c4227552b6c6a0',bytes:6506};
  const currentInputInheritedRef={path:'compatibility/rc/main-current-input-inherited-source-v1.json',
   sha256:'0931c393718d2dcc1f5685cf0f550420a266186e674fe3feac2718e116e68069',bytes:6627};
  const currentAuditProofBindingsRef={path:'compatibility/rc/main-current-audit-proof-bindings-source-v1.json',
   sha256:'5ad492c4ee66638898cc7abc6fe74824e008b016a521d253e39dd6783a06f3dc',bytes:2928};
  const currentInheritedFixtureInventoryRef={path:'compatibility/rc/main-current-inherited-fixture-inventory-owner-v1.json',
   sha256:'b89fe1810c91c936a972f2dce223a2056ffcab7d95c3d032f1d15753b16004ea',bytes:1239};
  const currentSourceReaderPreflightRef={path:'compatibility/rc/main-source-reader-preflight-source-v1.json',
   sha256:'51d40624ac1f05e461cf1ee6d5e6645917b3ef7b9ed5fa2f5aad03e52992faba',bytes:1873};
  const currentChipCheckerBindingRef={path:'compatibility/rc/main-current-chip-checker-binding-source-v1.json',
   sha256:'22c00f82bb19487282378f971119c4cfb019b292939f9e345df56f670f2ab3b9',bytes:1094};
  const currentAcceptanceLedgerFixtureRef={path:'compatibility/rc/main-current-acceptance-ledger-fixture-source-v1.json',
   sha256:'1dec1b783a579b3d0b47b78bff4460107eb5b3c905dfdd9120776b31949e816f',bytes:1026};
  const currentAuditSealInputsRef={path:'compatibility/rc/main-current-audit-seal-inputs-source-v1.json',
   sha256:'6f8cc80ae4d4c4935acea3430627cd847d679f0ce782591a1b57c7aeabcebee3',bytes:3624};
  const currentRuntimeProofBindingsRef={path:'compatibility/rc/main-current-runtime-proof-bindings-source-v1.json',
   sha256:'1c62cfcb979a4534b2990289b537a384c6d1b7ae97de86a0ab3c487649541c47',bytes:1087};
  const currentSassCoordinatorFixturesRef={path:'compatibility/rc/main-current-sass-coordinator-fixtures-source-v1.json',
   sha256:'5a37c90e3d712a2b46f565a0ac4cbe4d5b81b59f8a070d8e711f4d961c26594c',bytes:6224};
  const releaseInspectionBudgetRef={path:'compatibility/rc/main-current-release-inspection-budget-source-v1.json',
   sha256:'1656025053ee3c3428669bb64c836c065ea3514cc871d69df219648f024baa84',bytes:1080};
  const retainedAuditProofsRef={path:'compatibility/rc/main-current-retained-audit-proofs-source-v1.json',
   sha256:'e7f25929289aaa73c02e68fe269da891502ab322978ffdc4c2f16d1684492b02',bytes:3915};
  const retainedAuditOwnersRef={path:'compatibility/rc/main-current-retained-audit-reader-owners-source-v1.json',
   sha256:'d470de243aebde964abfd3d5efea9c8e09141b74a6e1fb33c44f7f3a50306146',bytes:2332};
  const retainedArtifactFixtureClosureRef={path:'compatibility/rc/main-current-retained-artifact-fixture-closure-source-v1.json',
   sha256:'c77c1e5ce9543daf7d19c78fc8b3e11416a8e7e730d50c61ae049f174df792ae',bytes:1097};
  const maintainedEvidenceRef={path:'compatibility/rc/main-current-maintained-evidence-source-v1.json',
   sha256:'e955340321c8172c330f1a3580e86a42fb75af1f4c720255ca47d7731f240b84',bytes:40123};
  const maintainedEvidenceFollowupRef={path:'compatibility/rc/main-current-maintained-evidence-source-v2.json',
   sha256:'bdf534c7d3337325ecdc7e9aef8d9a212a2a34ef345778967be92686260710ac',bytes:5764};
  const maintainedInventoryRef={path:'compatibility/rc/main-current-maintained-evidence-source-v3.json',
   sha256:'9af68ed35c308ec53c239a797ea2b867a179b222f86b1b1b8358a8f19439a320',bytes:1235};
  const maintainedSourceFaultsRef={path:'compatibility/rc/main-current-maintained-evidence-source-v4.json',
   sha256:'7812da700eeb51812ebc97427f9c2639bd143d830cdcfd47dc0f277521821445',bytes:3979};
  const maintainedCurrentTestsRef={path:'compatibility/rc/main-current-maintained-evidence-source-v5.json',
   sha256:'829ad43b37308f54953e6db8b468880730a029c4d2ba0dbaccafc566a6b38612',bytes:8417};
  const maintainedF9InventoryRef={path:'compatibility/rc/main-current-maintained-evidence-source-v6.json',
   sha256:'5680c6fe75857c92ed01a28b1c7f24da3acb516393063993af731ff87ec0e2d6',bytes:1218};
  const maintainedCompanionAuditRef={path:'compatibility/rc/main-current-maintained-evidence-source-v7.json',
   sha256:'b2d7fd8cd061388638853d84c399c3e036f14641c112f598963f7b6c7de1a318',bytes:1535};
  const maintainedHistoryBudgetRef={path:'compatibility/rc/main-current-maintained-evidence-source-v8.json',
   sha256:'b6ebed21c3f15d8616d2533d31667e8d0f0d8137af95c41d8f3eb93029fc237c',bytes:1542};
  const maintainedArchiveFramesRef={path:'compatibility/rc/main-current-maintained-evidence-source-v9.json',
   sha256:'4b3ec1e4cef4f8b1fa9637ce4e5b50e8dde4fab7de657707073ac63f4c5ffe97',bytes:2548};
  const maintainedNativeMotionPortsRef={path:'compatibility/rc/main-current-maintained-evidence-source-v10.json',
   sha256:'1e86672e9d02ef93dbe9542fbed179491290851ce823a09b6b1883a209c5560c',bytes:2448};
  const maintainedReleaseRef={path:'compatibility/rc/main-current-maintained-evidence-source-v11.json',
   sha256:'ddcbac71f9fc9f5b0e9ceaff24cfca73d5eb233c68b7172ce5e18515470aba06',bytes:85304};
  const maintainedAuditRepairsRef={path:'compatibility/rc/main-current-maintained-evidence-source-v12.json',
   sha256:'fe79f91e659413129543b381159c69cdad358c449eb1c998686d6f8cbc859498',bytes:12958};
  const maintainedArchiveTransportRef={path:'compatibility/rc/main-current-maintained-evidence-source-v13.json',
   sha256:'d289627cc962fb1cf0ade98cf0cd10b21b70f4d879ff49f529d24293fef9679f',bytes:5089};
  const maintainedFullSealFixtureRef={path:'compatibility/rc/main-current-maintained-evidence-source-v14.json',
   sha256:'dbd955958717617a91e52fc87b19a341863280d1440aface712dd9c18083f6f3',bytes:1553};
  const maintainedLazyMenuRef={path:'compatibility/rc/main-current-maintained-evidence-source-v15.json',
   sha256:'f6b2a57b5c41e705391e3000dcc67e82b6ab0b8f6732d9dddf040e57b57b31e8',bytes:64992};
  const maintainedMenuReadersRef={path:'compatibility/rc/main-current-maintained-evidence-source-v16.json',
   sha256:'9dea1862afbf8fde748267ac0b32686dde07282b166fcda06ff64abad8a12ff0',bytes:7125};
  const maintainedTypedAuditRef={path:'compatibility/rc/main-current-maintained-evidence-source-v17.json',
   sha256:'2a8cf58421cd2c08b143c3fbea3b9d3fceb467ea2421ae35fe81a543911d7bc9',bytes:13779};
  const maintainedBuildReviewRef={path:'compatibility/rc/main-current-maintained-evidence-source-v18.json',
   sha256:'44c13aad653344766054088b40eef7c54b704ddf921673a468f726116818aa8e',bytes:2156};
  const maintainedSassReadersRef={path:'compatibility/rc/main-current-maintained-evidence-source-v19.json',
   sha256:'c1a6cc4385070c73ce8c6fa372e2c1898cc0fdf6d6975d797fb24fbf5f9c2ab8',bytes:10676};
  const maintainedOrderedAggregateRef={path:'compatibility/rc/main-current-maintained-evidence-source-v20.json',
   sha256:'4a3a0ea321552d79c233075c4ce4df5bdc8b3297ecb2daf68e6185d15111c8e7',bytes:2348};
  const maintainedAuthoredRosterRef={path:'compatibility/rc/main-current-maintained-evidence-source-v21.json',
   sha256:'a1d60e1ea24097ba44f311b2ea0be7c51384ddb07fc352f2a81940861e7427ac',bytes:2008};
  const browserFaultWorkerLimitsRef={path:'compatibility/rc/main-current-maintained-evidence-source-v22.json',
   sha256:'28575ae90761f87bdf3eaa6e7383e9bca4049eddd8db13d8641fcdf595507198',bytes:1944};
  const dependencyLockRef={path:'compatibility/rc/main-current-maintained-evidence-source-v23.json',
   sha256:'716896a38615ed5274b16eef7a4327253902bc48660f11110071cbbb4fcfc313',bytes:2493};
  const rc0HelperOverlayRef={path:'compatibility/rc/main-current-rc0-helper-and-overlay-source-v1.json',
   sha256:'519f688a914dcf9a7a3508df43ec2ad71900b4873c529386640082f693949c53',bytes:11844};
  const ownerSourceDeadlinesRef={path:'compatibility/rc/main-current-owner-source-metadata-deadlines-v1.json',
   sha256:'bbf4aa5001cbdaaf650df573652d3982ccc36428029af9926c4c40937add5fa4',bytes:1933};
  const inventoryOwnerRuntimeRef={path:'compatibility/rc/main-current-inventory-owner-runtime-source-v1.json',
   sha256:'15876014d6aaaff46ff78aac2a743ef4f40317f6db242f094648d2e97e14a407',bytes:3689};
  const inventoryGitLaunchRef={path:'compatibility/rc/main-current-inventory-git-launch-source-v1.json',
   sha256:'ab1508353e1fcd55f439728c877cb8472816669e9db2a1754f6ce8bac045d720',bytes:1746};
  const retainedHelperReadersRef={path:'compatibility/rc/main-current-retained-helper-readers-v1.json',
   sha256:'75388b5f9d068836871869ca194d947607782d8e489a3ea62604b7fe28cef4c6',bytes:9984};
  const helperCiReadersRef={path:'compatibility/rc/main-current-helper-ci-readers-v1.json',
   sha256:'9d8a88007240d93a67bb4e491f07c10afb22576ce8982684a267ffc9db748cda',bytes:4912};
  const historicalDialogSelectA11yReadersRef={path:'compatibility/rc/main-current-historical-caller-readers-v1.json',
   sha256:'d4c6e41ece15bd1dcd4239edf4d6eae42f51cfc1269f4885147dd7579429ab15',bytes:6315};
  const helperRuntimeBudgetReadersRef={path:'compatibility/rc/main-current-helper-runtime-budget-readers-v1.json',
   sha256:'9538d555dfe0a5eb84b2a2e4482e2348d1353579adadf66adbabcb7dbb8f3f7e',bytes:4553};
  const inventoryLedgerControlRef={path:'compatibility/rc/main-current-inventory-owner-ledger-control-v1.json',
   sha256:'538cbedc515a16a17c7e67bb82be711c95c09cf452f916554d785736ab38daee',bytes:1435};
  const retainedLocalTimeoutReadersRef={path:'compatibility/rc/main-current-retained-local-timeout-readers-v1.json',
   sha256:'8d13e8d94e237209bb22abc121aca03a240c9ee43f7a61c132b6aa507f14a72e',bytes:3194};
  const browserCheckerOwnerReadersRef={path:'compatibility/rc/main-current-browser-checker-owner-ci-readers-v1.json',
   sha256:'51c89da5bd82ce7a99449dc3640c794159190822b206451f82a0f6249c93cd04',bytes:5093};
  const retainedAutocompleteLandscapeReadersRef={path:'compatibility/rc/main-current-retained-autocomplete-landscape-readers-v1.json',
   sha256:'e1ac2c5c878e81fe585cd11749e7cab4501b7bb3f56725b93c08109e7303b0ab',bytes:2171};
  const retainedDispositionReadersRef={path:'compatibility/rc/main-current-retained-disposition-readers-v1.json',
   sha256:'515937e18ff40b09067175eb07559e912995db61d45cf37aa7834057c9b2c98d',bytes:5425};
  const migrationAnimationReexportReadersRef={path:'compatibility/rc/main-current-cyph-animation-reexport-readers-v1.json',
   sha256:'6ffe5586ca0266a5ccb4786d088eeb1e5e4ffb233f740269143b1b5dfbf61ae2',bytes:6907};
  const packageOutputReadersRef={path:'compatibility/rc/main-current-package-output-readers-v1.json',
   sha256:'99d26942324f5888edb7d1fbc7a162fae6aaad053f9aeb57c0fa3ec6daea7783',bytes:8127};
  const cliArtifactIdentityReadersRef={path:'compatibility/rc/main-current-cli-artifact-identity-readers-v1.json',
   sha256:'770b50722934df9e63898db740c4d18ad812ad1552f3a0e698b36743a4bedd18',bytes:2489};
  const eligibleCheckerReadersRef={path:'compatibility/rc/main-current-eligible-checker-readers-v1.json',
   sha256:'8979bb1151cc1b005ddb4409a45d706dd7f695237096456392901ceeb981dfd9',bytes:1596};
  const retainedStageProgramReadersRef={path:'compatibility/rc/main-current-retained-stage-program-readers-v1.json',
   sha256:'f45a1df3217d7a11c52e94432f2be89d9f258f78f3c98dc94e385d7ec0155d9d',bytes:3574};
  const liveLedgerProjectionReadersRef={path:'compatibility/rc/main-current-live-ledger-projection-readers-v1.json',
   sha256:'8d38ecbf6886077538d5da94d5d26966f6aa727a4c19323110e41aef14274f0d',bytes:2107};
  const liveLedgerProbeReadersRef={path:'compatibility/rc/main-current-live-ledger-projection-probe-readers-v1.json',
   sha256:'5ddfc268ed046622ce99b9b27fac7a21cd07017146c0077a4239c458e810af06',bytes:2624};
  const packedLedgerRosterReadersRef={path:'compatibility/rc/main-current-packed-ledger-roster-readers-v1.json',
   sha256:'f2fc1a84b60f71bc10ca4458f01dd8b86a1927c951f1324a4ff85af09dfe02fc',bytes:2127};
  const rosterPlannerReadersRef={path:'compatibility/rc/main-current-authored-roster-planner-readers-v1.json',
   sha256:'e2bc301bd9fb76055f3d0bdbe49e847568254b5fb07a88d5997b875e190064ee',bytes:1441};
  const rosterComparisonReadersRef={path:'compatibility/rc/main-current-authored-roster-comparison-readers-v1.json',
   sha256:'3346acb5d715fc3dc552a4c4850454b02058083be346ed1bc05887a8562cd38b',bytes:2805};
  const retainedFrameComparisonReadersRef={path:'compatibility/rc/main-current-retained-historical-frames-readers-v1.json',
   sha256:'fa22c4a96220d6c421d72217a46e471619d926fcdadc72cc091fc518a25eee0f',bytes:3179};
  const cyphApiArtifactReadersRef={path:'compatibility/rc/main-current-cyph-api-artifact-readers-v1.json',
   sha256:'020021989cd54451baf3d05ffdf7defc78ae04a2c2a0110a35076257913f3d8c',bytes:4359};
  const retainedSelectionPackageOutputReadersRef={path:'compatibility/rc/main-current-retained-selection-package-output-readers-v1.json',
   sha256:'2d832f61b2ebc5606bdfe6dd657328f76ae289db448814a7415b382338b54a8e',bytes:2830};
  const browserOwnerReaderPreflightRef={path:'compatibility/rc/main-current-browser-owner-reader-preflight-v1.json',
   sha256:'9f75c136fd38efb2522864b3090f22ee4a4538ed32a79773f5e40a4bdaf37251',bytes:1423};
  const retainedValidationReadersRef={path:'compatibility/rc/main-current-retained-validation-readers-v1.json',
   sha256:'1085ccef36018904aa36d158395ca02cafda33de852d5f89e4f5ea3cb3ac9b46',bytes:2456};
  const retainedSelectionJudgmentReadersRef={path:'compatibility/rc/main-current-retained-selection-judgment-readers-v1.json',
   sha256:'e8ff6b1cf1250bd787ed1c1aa00c739a02b27d4420f9d017c2793168b91019c5',bytes:2669};
  const windowTableSsrReadersRef={path:'compatibility/rc/main-current-window-table-ssr-readers-v1.json',
   sha256:'889b5b6db8bddf47a93c15f1ae1c03f771d67ef067335c6069b452749b411cbb',bytes:3783};
  const apiTokenIdentityReadersRef={path:'compatibility/rc/main-current-api-token-identity-readers-v1.json',
   sha256:'c74be6e6e871be55f2323981bd5922f1c093ac27eccddfa1959370f784bf8ebf',bytes:2364};
  const crossSpawnLockRef={path:'compatibility/rc/main-current-maintained-evidence-source-v24.json',
   sha256:'fd3ec688082d6b97133f6caff21032ef3cf4c57de4c412b10fb20a51cf8175d8',bytes:2501};
  const crossSpawnRetainedContextRef={path:'compatibility/rc/main-current-maintained-evidence-source-v25.json',
   sha256:'12085c91aadc3efd9249d5ab4383279d1d79b152266538696e692164620d18e3',bytes:3539};
  const upstreamSourceReviewReadersRef={path:'compatibility/rc/main-current-upstream-source-review-readers-v1.json',
   sha256:'c71e9ba3daab3369be67d498515edcd700f0b0e90bf738be465097701d0f90fb',bytes:1888};
  const canonicalGitRelayReadersRef={path:'compatibility/rc/main-current-canonical-git-relay-readers-v1.json',
   sha256:'b1b763da5c09aca66116c95313856cf0a4810db9da0e0a95638fc3441cb6f372',bytes:1446};
  const releaseAuditReadersRef={path:'compatibility/rc/main-current-release-audit-readers-v1.json',
   sha256:'3147ca130ac68c430ff686d32e9e567c37c4c5ad0da12748501948b050f2b035',bytes:3306};
  const productVerificationStabilityRef={path:'compatibility/rc/main-current-product-verification-stability-readers-v1.json',
   sha256:'e5a71980ca5d08c32e27790710cfb58306cb07dfb14745ccd6c9473a534efd1a',bytes:2611};
  const browserLauncherReadersRef={path:'compatibility/rc/main-current-browser-launcher-source-readers-v1.json',
   sha256:'394147ba7fd83023d8c20c939789acc0a6c8fc84afbbfc7014921260965ea6b3',bytes:2522};
  const browserFaultMemoryReadersRef={path:'compatibility/rc/main-current-browser-fault-memory-readers-v1.json',
   sha256:'457401800a2d7780db25888ef3bd2a1cc0e5c937664f26f685d288c32aad8cad',bytes:1980};
  const splitAuditEvidenceReadersRef={path:'compatibility/rc/main-current-split-audit-evidence-readers-v1.json',
   sha256:'f105cfb37b48d403067e7bb4aff4dfe8877c42ae89ae183435f34f5b00bfb80c',bytes:11937};
  const karmaDependencyReadersRef={path:'compatibility/rc/main-current-karma-dependency-readers-v1.json',
   sha256:'ba7a6d2c686f72bd051ed5af09ddab7277e3651ed629cfac2b276f178e027e47',bytes:1972};
  const sourcePreflightReadOrderRef={path:'compatibility/rc/main-current-source-preflight-read-order-v1.json',
   sha256:'d05faa55bf438d099bd48dc1351cbcadd7d82604233cbdddba7a25d1df479ce5',bytes:1397};
  const karmaSourceReviewReadersRef={path:'compatibility/rc/main-current-karma-source-review-readers-v1.json',
   sha256:'4d455d7c8493bb2d640adb6e710c5197867a5a8e824925caff5723bb22e16a94',bytes:1884};
  const npmPackOutputReadersRef={path:'compatibility/rc/main-current-npm-pack-output-readers-v1.json',
   sha256:'53bda8f5555369e331a8054526fa556e9ce8dd63ffae974f0e224f88eaa9205b',bytes:3003};
  const retainedKarmaPackReadersRef={path:'compatibility/rc/main-current-retained-karma-npm-pack-readers-v1.json',
   sha256:'af7b1c754978571a68f80f65a4f3da606741350a6ca526c52c91c5b0696580f1',bytes:3518};
  const datepickerAuditStartupRef={path:'compatibility/rc/main-current-datepicker-audit-startup-readers-v1.json',
   sha256:'ba92077a12088571404c166bbccdf7fcedab5808a34ceebdb8bd59c8e7a49d06',bytes:1475};
  const rcEvidenceSeparationRef={path:'compatibility/rc/main-current-rc-evidence-separation-readers-v1.json',
   sha256:'7904199af3171289f6ba4b02a4fd6bb6493a443f338193fcdf731c5770c26997',bytes:3017};
  const sassAssertionReadersRef={path:'compatibility/rc/main-current-sass-assertion-parallel-readers-v1.json',
   sha256:'305e0687ee245e2bfc9384977044fd2319d388d42d36590b5335d837d83472e4',bytes:8067};
  const auditSourceContractsRef={path:'compatibility/rc/main-current-audit-source-contract-readers-v1.json',
   sha256:'a8b43bd9d19c7e6cfaf27f598ac98237bd6700f5e99b5f398b683397f7105baf',bytes:1884};
  const auditCommandDocsRef={path:'compatibility/rc/main-current-audit-command-docs-readers-v1.json',
   sha256:'fcccd872e92a33820b4c3056c98a6f432fecbff877449b97ad6ff3dc640aed8d',bytes:1439};
  const runtimeCoordinatorReviewRef={path:'compatibility/rc/main-current-runtime-coordinator-readers-v1.json',
   sha256:'927292280f7785ce45d78a24774f201bbfead11fd33e52a2c20eed2572c968b7',bytes:1891};
  const tableLockReaderRef={path:'compatibility/rc/main-current-table-lock-readers-v1.json',
   sha256:'0815863e5987acd2e06db73733164f727e33da5d76252fd785b9a6ac353d1423',bytes:1444};
  const hostedChromiumReaderRef={path:'compatibility/rc/main-current-hosted-chromium-sandbox-readers-v1.json',
   sha256:'6e356b5b5604de7c8673dcdf67dac52261908f9237d2a3d6bc0ae1f520f9b541',bytes:6121};
  const hostedBrowserRuntimeReaderRef={path:'compatibility/rc/main-current-hosted-browser-runtime-readers-v1.json',
   sha256:'3a0eb81b2457639ae3d039696340076221959e6a8e994057ebad642301cbb93f',bytes:6734};
  const hostedBrowserAuxiliaryReaderRef={path:'compatibility/rc/main-current-hosted-browser-runtime-readers-v2.json',
   sha256:'07e9080fc861d2dc41bf3b6a2a5cb42569fd0bb485efece53c1a6ed7877967de',bytes:1426};
  const pnpmBootstrapReaderRef={path:'compatibility/rc/main-current-pnpm-bootstrap-readers-v1.json',
   sha256:'0e3049c29a831f157e3841f40bdcf48862d349861b91c8032b73c95177551f18',bytes:4344};
  const pnpmBootstrapTableReaderRef={path:'compatibility/rc/main-current-pnpm-bootstrap-table-readers-v1.json',
   sha256:'678c3074f71a88493c981fe392b7bb1e6c6329bd4dec9cc404c474026863c5c4',bytes:2414};
  const hostedBrowserUpstreamReviewRef={path:'compatibility/rc/main-current-hosted-browser-audit-readers-v1.json',
   sha256:'8ebc50af166b2d63cee47700c4741e2483fbe0371d98a4e0d9d2ae0c7824dfc2',bytes:1881};
  const auditReportRetentionRef={path:'compatibility/rc/main-current-audit-report-retention-readers-v1.json',
   sha256:'02ceb49da6177769a677cd754a947f1ce4747897d12f3e256020b45e03346392',bytes:2581};
  const pseudoCheckboxMotionReaderRef={path:'compatibility/rc/main-current-pseudo-checkbox-motion-readers-v1.json',
   sha256:'2bc3496a47ff3f5d60c37b245238e219fcf66f0768a30e206c206b1bf1c1f2bf',bytes:19394};
  const auditRoutingTestRef={path:'compatibility/rc/main-current-audit-routing-test-source-v1.json',
   sha256:'001f4da49bf809a04e544ef5367b674d0a6bc7f8cd0975b167506736b6d832d4',bytes:1083};
  const releaseFixtureRef={path:'compatibility/rc/main-current-release-fixture-source-v1.json',
   sha256:'d5f0b26b12bb930458b6abc334110a628f6c4617a61c8da7e0a07fa986e2d77e',bytes:19812};
  const releaseCiRef={path:'compatibility/rc/main-current-release-ci-source-v1.json',
   sha256:'9d4868182386edcd5557b5e3ebfd4161112edd4bdccd21d0c082163defcd1f1b',bytes:3500};
  const releaseChecksRef={path:'compatibility/rc/main-current-release-checks-source-v1.json',
   sha256:'02f1aa535f21db634c68a535cd3f94d2a2483acc305859950f8a95284eb6c0fc',bytes:32358};
  const currentRuntimeReviews=[
   'owned-style-behavior-v2-collections-checker','registered-runtime-bindings-v1-collections-checker',
   'registered-runtime-bindings-v2-collections-checker','registered-runtime-bindings-v2-collections-progress-csp',
   'tab-completion-behavior-v2-collections-checker',
  ].map(name=>'compatibility/f10/disposition-ledger/evidence/main-current-'+name+'-v1.json');
  const peerCollectionsAdditions=[
   'scripts/peer-collections-native-run.mjs','testing/peer-collections/consumer.ts','testing/peer-collections/contracts.mjs',
   'compatibility/f10/disposition-ledger/evidence/main-peer-collections-current-v1.json',
   'scripts/upstream-peer-collections-evidence.mjs',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v12.json',
  ];
  const runtimeToolReviews=['owned-style-behavior-v2','registered-runtime-bindings-v1',
   'registered-runtime-bindings-v2','tab-completion-behavior-v2'].map(name=>
    'compatibility/f10/disposition-ledger/evidence/main-current-'+name+'-tool-source-v1.json');
  const readerPaths=['scripts/browser-reference-source.mjs','scripts/browser-zone-source-successor.mjs',
   'tests/browser_reference_independent_support.py','tests/test_browser_reference_independent_metadata.py'];
  const metadataAuditPaths=[
   "compatibility/f10/disposition-ledger/evidence/95f2de4adae1811836c461e8bf4ffdcec2e81677-source-review.json",
   "compatibility/f10/disposition-ledger/evidence/main-bootstrap-current-fixture-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/29a9ee69fbbaf16bf359b646055cbd60e538d177.json",
   "compatibility/f10/disposition-ledger/evidence/main-companion-documentation-and-package-boundaries-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-autocomplete-and-select-fixture-boundaries-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-companion-widget-boundaries-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-component-examples-and-stepper-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-content-observer-sort-checker-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-datepicker-and-motion-boundaries-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-dialog-select-overlay-source-boundaries-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-example-boundaries-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-historical-fixture-decisions-v2.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-historical-fixture-semantics-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-input-chip-tooltip-and-accordion-boundaries-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-material-spec-scope-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-owned-package-boundaries-v2.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-package-individual-review-proofs-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-panel-offset-and-input-search-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-peer-factory-boundaries-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-peer-implementation-boundaries-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1-collections-checker-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-retained-historical-roster-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-ripple-replay-audit-reader-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-runtime-audit-reader-references-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-standalone-and-outline-boundaries-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-table-scheduler-and-icon-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-current-unowned-peer-scheduler-source-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-obsolete-platform-and-docs-scope-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-retained-radio-table-stepper-review-v1.json",
   "compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/2259c7b4c7810eacbaaeafff116faa6f0fa47ea3.json",
   "compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/232b9fc59535c5f04aaf16e07589e593395df4c1.json",
   "compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/3d89dfc3e9db1bc3acf168e517611ec2ac4ef121.json",
   "compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/65c9b5ec76982cdb16cd92c17a9d7c747549760c.json",
   "compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/6bdd8ae09748821e2050daeab1318b08d7f3c92a.json",
   "compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/814ff1a25a5cb0bfeead32903ea8a23c70bf50da.json",
   "compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/a7fce5e2c39110dca64ed5f9d68f145308d4d990.json",
   "compatibility/f10/disposition-ledger/ledger.json",
   "compatibility/rc/c04-type-only-four/126faaa38be980ec5e8bc8a4af99f1ffa650938e.json",
   "compatibility/rc/c04-type-only-four/93b30773774a739783794d6ec0bd3991261b4908.json",
   "compatibility/rc/c04-type-only-four/aa7280c02026537e47bc627f59dce3150a98169c.json",
  ];
  const packets=[
   [transportRef,'main-chromium-verifier-tool-source-transitions',[
    ['scripts/browser-required-cells.mjs','tests/browser-required-chromium-transport.mjs'],
    ['scripts/checkbox-timer-lifetime-fixture.mjs'],
    ['compatibility/rc/main-browser-chromium-transport-source-v1.json',...readerPaths],
   ]],
   [sessionRef,'main-browser-release-session-verifier-tool-source-transitions',[
    ['scripts/browser-required-cells.mjs'],
    ['compatibility/rc/main-browser-release-session-source-v1.json',...readerPaths],
   ]],
   [apiDocumentationRef,'main-api-package-documentation-verifier-tool-source-transition',[
    [
     'compatibility/rc/qualification/api-package-documentation-v1.json',
     'scripts/api-autocomplete-control-image.mjs',
     'scripts/api-combined-d70-image.mjs',
     'scripts/api-form-field-peer-state-image.mjs',
     'scripts/api-full-combined-viewport-successor.mjs',
     'scripts/api-package-documentation-image.mjs',
    ],
    [
     'scripts/api-combined-d70-image.mjs',
     'scripts/api-full-combined-viewport-successor.mjs',
     'scripts/api-input-disabled-contract.mjs',
     'scripts/api-menu-artifact.mjs',
     'scripts/api-paginator-tabbody-contract.mjs',
    ],
   ]],
   [faultBudgetRef,'main-current-source-fault-inspection-budget-transition',[['scripts/check-source-contract-regressions.py']]],
   [formLabelRef,'main-form-field-label-lifetime-verifier-tool-source-transition',[
    ['projects/ngx-material-legacy/legacy-form-field/form-field.ts'],
    ['projects/ngx-material-legacy/legacy-input/input.spec.ts'],
    [
     'compatibility/rc/current-main-form-field-label-lifetime-source-v1.json',
     'scripts/current-main-form-field-peer-state-source.mjs',
     'scripts/current_main_form_field_peer_state_source.py',
    ],
    [
     'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-1.gz',
     'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-2.gz',
     'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-3.gz',
     'compatibility/rc/qualification/api-form-field-label-lifetime-v1/transition.json',
     'scripts/api-attribute-owned-mode-successor.mjs',
     'scripts/api-combined-d70-image.mjs',
     'scripts/api-form-constructor-contract.mjs',
     'scripts/api-form-field-label-lifetime-image.mjs',
     'scripts/api-form-field-peer-state-image.mjs',
     'scripts/api-owned-node-injector-context.mjs',
     'scripts/api-package-documentation-image.mjs',
    ],
    ['projects/ngx-material-legacy/legacy-input/input.spec.ts'],
   ]],
   [formOwnerRef,'main-form-field-label-current-source-owners-transition',[
    [
     'compatibility/rc/current-main-form-field-label-lifetime-input-spec-v1.json',
     'scripts/current-tool-matrix-source.mjs',
     'scripts/current_tool_matrix_source.py',
    ],
    [
     'scripts/main-sass-graph-successor-v2.mjs',
     'scripts/main_sass_graph_successor_v2.py',
    ],
   ]],
   [formHistoricalRef,'main-form-field-label-current-historical-source-transitions',[
    ['testing/legacy-runner/historical-inventory.json'],
    ['compatibility/rc/matrices/full-verify.json'],
    [
     'scripts/current-authored-tab-source-successor.mjs',
     'scripts/form-field-retired-use.mjs',
    ],
    [
     'compatibility/rc/historical-repair-form-field-label-lifetime-retirement-source-v1.json',
     'scripts/current-historical-spec-inventory.mjs',
     'scripts/current-inventory-source-subject.mjs',
     'scripts/current-tool-matrix-source.mjs',
     'scripts/current_tool_matrix_source.py',
     'scripts/historical-repair-live-source-successor.mjs',
     'scripts/tooltip-material16-routing-epoch.mjs',
     'scripts/upstream-chip-lifecycle-admission.mjs',
    ],
    [
     'compatibility/rc/current-inventory-historical-repair-source-v8.json',
     'scripts/current-inventory-source-subject.mjs',
    ],
   ]],
   [retainedCurrentToolsRef,'main retained review and Sass tool source transitions',[
    [
     'scripts/retained-current-context-identity.mjs',
     'scripts/upstream-test-import-cleanup-evidence.mjs',
    ],
    ['scripts/retained-current-consolidation-context.mjs'],
    ['scripts/retained-current-context-identity.mjs'],
    ['scripts/retained-current-consolidation-context.mjs'],
    [
     'scripts/current-sass-source.mjs',
     'scripts/current_sass_source.py',
    ],
    [
     'compatibility/rc/main-sass-form-field-label-current-runtime-source-v1.json',
     'scripts/current-sass-spinner-snack-contract.mjs',
     'scripts/current_sass_spinner_snack_admission.py',
    ],
    [
     'scripts/main-density-native-owner-v2.mjs',
     'scripts/main-density-resource-owner-v2.mjs',
     'scripts/sass-ordinary-density-gate.mjs',
     'scripts/sass_ordinary_density_gate.py',
     'scripts/sass_spinner_snack_gate_integration.py',
     'scripts/select_program_transition_source_v2.py',
    ],
    [
     'compatibility/rc/main-current-retained-and-sass-programs-v1.json',
     'scripts/current-inventory-source-subject.mjs',
    ],
   ]],
   [packedSassLaunchersRef,'main packed Sass launcher source transitions',[
    [
     'scripts/sass-spinner-snack-gate-integration.mjs',
     'scripts/select-program-transition-source-v2.mjs',
     'scripts/select_program_transition_source_v2.py',
    ],
    [
     'scripts/sass-ordinary-control-gate.mjs',
     'scripts/sass-private-card-gate.mjs',
     'scripts/sass_ordinary_control_gate.py',
    ],
    [
     'scripts/sass_private_card_gate.py',
    ],
   ]],
   [packedSassInventoryRef,'main packed Sass inventory source transition',[['scripts/current-inventory-source-subject.mjs']]],
   [rulesAndChipProgramsRef,'main current rules_js and Chip source transitions',[
    ['scripts/retained-rules-js-current-source.mjs','tests/retained_rules_js_current_source_probe.mjs',
     'tests/test_retained_rules_js_current_source.py'],
    ['scripts/upstream-chip-lifecycle-admission.mjs'],
   ]],
   [rulesInventoryRef,'main current rules_js inventory source transition',[['scripts/current-inventory-source-subject.mjs']]],
   [chipExecutionRef,'main current Chip historical execution transition',[['scripts/upstream-historical-behavior-evidence.mjs']]],
   [chipMatrixReadersRef,'main current Chip matrix and inventory reader transitions',[
    ['scripts/current-tool-matrix-source.mjs', 'scripts/current_tool_matrix_source.py'],
    ['scripts/current-inventory-source-subject.mjs', 'scripts/current-tool-matrix-source.mjs', 'scripts/current_tool_matrix_source.py'],
   ]],
   [registeredEvidenceRef,'main registered native evidence and Datepicker release exception transitions',[
    [
     'compatibility/f10/disposition-ledger/evidence/main-current-peer-fixture-contexts-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
    ],
    [
     'compatibility/f10/disposition-ledger/evidence/main-current-peer-fixture-contexts-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
    ],
    [
     'scripts/upstream-progress-csp-evidence.mjs',
     'tests/test_upstream_progress_csp.py',
     'tests/upstream/progress-csp-admission.mjs',
    ],
    ['scripts/browser-surface-families.mjs'],
    [
     'README.md',
     'compatibility/rc/datepicker-range-end-main-rc0-exception.json',
     'scripts/datepicker-inherited-peers.mjs',
     'scripts/datepicker-range-end-release-exception.mjs',
     'scripts/rc_acceptance.py',
     'scripts/revalidate-datepicker-inherited.mjs',
     'scripts/upstream-datepicker-inherited-evidence.mjs',
     'tests/datepicker-inherited/README.md',
     'tests/datepicker-range-end-release-exception.test.mjs',
     'tests/test_datepicker_inherited_seal.py',
    ],
    ['scripts/upstream-bidi-evidence.mjs'],
    [
     'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
    ],
    ['README.md'],
   ]],
   [dialogCloseRef,'main current Dialog close accessibility transitions',[
    ['projects/ngx-material-legacy/legacy-dialog/dialog.spec.ts'],
    ['projects/ngx-material-legacy/legacy-dialog/dialog-content-directives.ts'],
    ['compatibility/f10/disposition-ledger/evidence/main-legacy-dialog-aria-disabled-v1.json','compatibility/f10/disposition-ledger/ledger.json'],
    ['scripts/dialog-title-source-context.mjs','scripts/prepare-bidi-physical-epoch.mjs'],
    [
     'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-1.gz',
     'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-2.gz',
     'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-3.gz',
     'compatibility/rc/qualification/api-dialog-close-aria-v1/transition.json',
     'scripts/api-combined-d70-image.mjs',
     'scripts/api-dialog-close-aria-image.mjs',
     'scripts/api-form-field-label-lifetime-image.mjs',
     'scripts/api-form-field-peer-state-image.mjs',
    ],
   ]],
   [dialogBidiInventoryRef,'main current Dialog Bidi inventory source transition',[['scripts/current-inventory-source-subject.mjs']]],
   [dialogInjectionRef,'main current Dialog injection verification transition',[[
    'scripts/api-dialog-close-aria-image.mjs','scripts/api-dialog-service-mode-context.mjs',
    'scripts/api-focus-portal-combined-image.mjs','scripts/api-owned-dialog-focus-context.mjs',
   ]]],
   [authoredInventoryRef,'main current authored-use inventory source transitions',[
    ['compatibility/f10/authored-dependency-dispositions.json',
     'compatibility/f10/authored-use-reviews/main-current-dialog-form-field-radio-v1.json'],
    ['compatibility/rc/main-current-authored-use-roster-source-v1.json','scripts/current-inventory-source-subject.mjs'],
   ]],
   [dialogHistoricalRef,'main current Dialog historical inventory source transitions',[
    ['testing/legacy-runner/historical-inventory.json'],
    [
     'scripts/current-historical-spec-inventory.mjs',
     'scripts/current-tool-matrix-source.mjs',
     'scripts/current_tool_matrix_source.py',
     'scripts/retained-current-context-identity.mjs',
     'scripts/tooltip-material16-routing-epoch.mjs',
     'scripts/upstream-test-import-cleanup-evidence.mjs',
    ],
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [dialogSassRef,'main current Dialog historical Sass tool transitions',[
    [
     'scripts/current-sass-source.mjs',
     'scripts/current_sass_source.py',
     'scripts/historical-contract-repair-source.mjs',
     'scripts/inventory-reference-live-source-epoch.mjs',
     'scripts/inventory-reference-proposal.mjs',
     'scripts/select-dialog-finite-source-v8.mjs',
     'scripts/select_dialog_finite_source_successor_v8.py',
    ],
    [
     'compatibility/rc/main-current-dialog-historical-sass-source-v1.json',
     'scripts/current-sass-spinner-snack-contract.mjs',
     'scripts/current_sass_spinner_snack_admission.py',
    ],
   ]],
   [dialogDensityRef,'main current Dialog density tool transitions',[
    [
     'scripts/main-density-native-owner-v2.mjs',
     'scripts/main-density-resource-owner-v2.mjs',
     'scripts/sass-ordinary-density-gate.mjs',
     'scripts/sass_ordinary_density_gate.py',
    ],
    [
     'scripts/sass-spinner-snack-gate-integration.mjs',
     'scripts/sass_spinner_snack_gate_integration.py',
     'scripts/select-program-transition-source-v2.mjs',
     'scripts/select_program_transition_source_v2.py',
    ],
    ['compatibility/rc/main-current-dialog-density-source-v1.json','scripts/current-inventory-source-subject.mjs'],
   ]],
   [dialogControlsRef,'main current Dialog Sass control reader transitions',[
    [
     'scripts/sass-ordinary-control-gate.mjs',
     'scripts/sass-private-card-gate.mjs',
     'scripts/sass_ordinary_control_gate.py',
     'scripts/sass_private_card_gate.py',
    ],
    ['scripts/sass_private_card_gate.py'],
   ]],
   [inventoryRetainedRef,'main current inventory and retained Sass reader transitions',[
    ['compatibility/rc/historical-repair-a11y-caller-current-source-v3.json','scripts/historical-repair-live-source-successor.mjs','tests/a11y_caller_probe.mjs'],
    ['compatibility/rc/current-inventory-historical-repair-source-v9.json','scripts/current-inventory-source-subject.mjs'],
   ]],
   [retainedProductRef,'main current retained Dialog product Sass reader transitions',[
    ['scripts/retained-current-context-identity.mjs'],
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [authoredRoleReaderRef,'main current authored role review verifier source transition',[
    ['compatibility/rc/main-current-authored-role-review-source-v1.json','scripts/current-authored-tab-source-successor.mjs'],
   ]],
   [sliderScopeReaderRef,'main current Slider source scope verifier transition',[
    ['compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/main-current-slider-source-continuation-v2.json','compatibility/rc/packed-upstream-source-slider-destroy-main-current-v3.json','compatibility/rc/packed-upstream-source-slider-input-main-current-v3.json','scripts/upstream-slider-range-followups.mjs'],
   ]],
   [dialogConsolidationRef,'main current Dialog consolidation verifier transitions',[
    ['scripts/retained-current-consolidation-context.mjs'],
    ['scripts/retained-validator-program-source.mjs','tests/retained_validator_program_source_probe.mjs',
     'tests/test_retained_validator_program_source.py'],
    ['scripts/current-inventory-source-subject.mjs'],
    ['tests/test_retained_validator_program_source.py'],
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [chipScopeRef,'main current Chip source verifier transitions',[
    ['compatibility/rc/main-retained-chip-exclusion-reports-v3.json','compatibility/rc/main-retained-modern-chip-source-v3.json',
     'scripts/chip-focus-source-epoch.mjs','scripts/upstream-modern-chip-scope.mjs'],
    ['compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/packed-upstream-source-chip-lifecycle-main-current-v3.json'],
   ]],
   [browserHoverRef,'main current browser hover source verifier transition',[
    ['scripts/browser-zone-source-successor.mjs','tests/browser_reference_independent_support.py','tests/test_browser_reference_independent_metadata.py'],
   ]],
   [nativeSourceRef,'main current mandatory native source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2.json','compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [packedBehaviorRef,'main current packed behavior source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-current-packed-behavior-source-v2.json','compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [ownedStyleRef,'main current owned style source inventory transition',[
    ['tests/test_owned_rendered_styles.py'],
    ['compatibility/f10/disposition-ledger/evidence/main-current-owned-style-behavior-v2.json','compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [historicalRuntimeRef,'main current named historical review source inventory transition',[
    ['scripts/upstream-historical-behavior-evidence.mjs'],
    ['tests/test_historical_main_epoch.py','tests/upstream/historical-main-epoch-admission.mjs'],
    ['compatibility/f10/disposition-ledger/evidence/main-current-historical-runtime-roster-v3.json','compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [historicalMatrixRef,'main current historical matrix source transition',[
    ['scripts/current-tool-matrix-source.mjs','scripts/current_tool_matrix_source.py'],
   ]],
   [tabMotionRef,'main current Tabs motion source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-current-tab-completion-behavior-v2.json','compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [historicalInventoryRef,'main current historical inventory reader transition',[
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [portalAliasRef,'main current retired Portal alias source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-portal-retired-aliases-v1/03c5d34dbd684a37a608cf9d33e20c293163919c.json',
     'compatibility/f10/disposition-ledger/evidence/main-portal-retired-aliases-v1/11599f808f823b38e7c3eca99fb5bbf1b48ad922.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [retiredAnimationsRef,'main current retired animations and Overlay documentation source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/2259c7b4c7810eacbaaeafff116faa6f0fa47ea3.json',
     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/232b9fc59535c5f04aaf16e07589e593395df4c1.json',
     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/3d89dfc3e9db1bc3acf168e517611ec2ac4ef121.json',
     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/65c9b5ec76982cdb16cd92c17a9d7c747549760c.json',
     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/6bdd8ae09748821e2050daeab1318b08d7f3c92a.json',
     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/7d25138f580193f3cf0e09ef2d35659466750a75.json',
     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/814ff1a25a5cb0bfeead32903ea8a23c70bf50da.json',
     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/a7fce5e2c39110dca64ed5f9d68f145308d4d990.json',
     'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/f7da3f2eb42705a3ff4297bea95d0cda3c78e6f8.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [buildInitializerRef,'main current build and initializer source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/29a9ee69fbbaf16bf359b646055cbd60e538d177.json',
     'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/7555b772fe5b954e652c163347a1bdfe9df2ee54.json',
     'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/af065e8fe892e55a9ac0f9f747df003351f7ebf4.json',
     'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/d06d969c8c8abbb23f4dfda77cb329730583686a.json',
     'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/eb4e07d8a84fd16e26fdb81a63154ae0e29a01ea.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [legacyWidgetRef,'main current legacy widget source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/867cee73273760c10945af16257e457945068668.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/8eae1621b8eb389bac4d702c85a8620d4e3d12ff.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/9d48ab30d8f3a8a39aedce56cac100724258089b.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/a2906ddf36de4897b839df46941e59f3c0e0d727.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [legacyButtonStyleRef,'main current legacy button style source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/59c8bb9a14c61c3932d6701994366f05ef719a91.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/6b2f03be33ed0b2fc3329a14217f18e7a8590b31.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/8fb5b6b413f7a80d41d3052b7c4703451767d1f1.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/a6582b51082955cec4c61f04d1407ff02c749c88.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/d27f79357786e6d0b67d3895cb6e79135954ac11.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/f67ffa5c0f3c45ca4ce1661b8be6356dd615feed.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [legacyChipStyleRef,'main current legacy chip style source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/777d1d295aaa8bc6e47a7c76e8fe9246ed30db2e.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/b9d4048c5ff14bbad260fff5e635785233d9c294.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/c5213fd3ef4202e9a6896be0f9202bbba78bde6b.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/d2836227bac16debda752c60e770478b20741eb0.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/d6aed804460d4b75082d7d04e051f2cae9b4f8f6.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [legacyMotionScopeRef,'main current legacy motion source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/0eb901277742e23a0528342252051b8e007a7615.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/4620df14f77d807fe444a11045e61e8de28b4c9b.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/4fa46bccc99e33096d245334b26818edbd6423c3.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/a44b34794b129ba127206f7cf74c7c0a8a54be88.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/eb8e998c6967a29a09531771f908c7fc3fcffaae.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [legacySassTokenRef,'main current legacy Sass token source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/203c1737eb6853c2e1b92afc8ed5f2756d5484de.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/2fabce590f1d6ab2e8773207c906e13d8fa806f1.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/3dfe50aefeb3561b1992d186302db9af380aab07.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/458a17ba4680cc4ed90965f2a71f655699f2bc11.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/4d67427cef1442f2c66feb821a2f2cf20a01001b.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/55b7ba0814863765f42e079dd72ba0313087fc3e.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/623030b50df52162e4a5c931b6d12226c44a4897.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/6d27e0405150855dc5027ebccf356951af2f7c6f.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/8b821cbe346885ab128293aa93811e12884e8605.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/918b6254385ef35c6d95621f6c0c04f294974710.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/951f37e6564c5d0701acdad992b0e0ca23b99882.json',
     'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/ea76df6040bf648679d2e2d91608b29ad10deb55.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [tabListContractsRef,'main current Tabs and List contract inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/4697d8e18046540ed7b632bc8c94c74d980d7e02.json',
     'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/4f518f9fffd1c85cddef9d573ae7bbda4981f7cb.json',
     'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/556bcc3b0ff85bc47fe3727ae90a66b8c6f25348.json',
     'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/8b2b944c88c59e58618c30d4722f154972debac4.json',
     'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/a028b5d8421f1e0094381f30c37f8ec3c02e2c46.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [paginatorContractsRef,'main current Paginator contract inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/4d0719a6a0d0472ee1729750100167d9941b1641.json',
     'compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/99b33120e774768467120b77703ee4fb9d98d411.json',
     'compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/f2cf22987220ac087c665524708fd95f5da15119.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [nativeThemeScopeRef,'main current native theme source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/20ac2b2bd8bf551c6efccd149c21280df18cc31b.json',
     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/28f2763f96427239514b03a87ad6543c7bf1ce98.json',
     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/3f7d2778fb0cae09a49802102ad6c994984ddb93.json',
     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/7bb0a82a434c40d01a0d1aa35bcddaa3f725eccb.json',
     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/9a96db32338dc13407b58ebb29de0a67db34cc52.json',
     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/b77d37aa7034e335bae2a6329c86b07dc2576261.json',
     'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/f6e85844a0f5c033763b30276bf5525e8330417a.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [overlayStructureRef,'main current Overlay structure source inventory transition',[
    ['scripts/overlay-structure-native-run.mjs',
     'testing/overlay-inherited/structure-assertions.mjs',
     'testing/overlay-inherited/structure-consumer.mjs'],
    ['scripts/check-upstream-audit-disposition.mjs',
     'scripts/overlay-structure-native-run.mjs',
     'scripts/rc_acceptance.py',
     'scripts/upstream-individual-evidence-scope.mjs',
     'scripts/upstream-inherited-execution-evidence.mjs',
     'scripts/upstream-overlay-structure-evidence.mjs'],
    ['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
    ['scripts/rc_acceptance.py'],
   ]],
   [currentVerifierScopeRef,'main current Overlay fixture and Sass inspection source inventory transition',[
    ['scripts/upstream-overlay-structure-evidence.mjs'],
    ['scripts/check-upstream-audit-disposition.mjs',
     'scripts/upstream-sass-inspection-admission.mjs'],
   ]],
   [overlayInventoryOwnerRef,'main current Overlay and Sass inventory owner transition',[
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [portalLifecycleReaderRef,'main current Portal lifecycle source inventory transition',[
    ['scripts/portal-lifecycle-native-run.mjs',
     'testing/portal-inherited/lifecycle-assertions.mjs',
     'testing/portal-inherited/lifecycle-consumer.mjs'],
    ['testing/portal-inherited/lifecycle-assertions.mjs',
     'testing/portal-inherited/lifecycle-consumer.mjs'],
    ['scripts/portal-lifecycle-native-run.mjs',
     'testing/portal-inherited/lifecycle-assertions.mjs'],
    ['compatibility/f10/disposition-ledger/evidence/main-portal-lifecycle-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
     'scripts/check-upstream-audit-disposition.mjs',
     'scripts/rc_acceptance.py',
     'scripts/upstream-individual-evidence-scope.mjs',
     'scripts/upstream-inherited-execution-evidence.mjs',
     'scripts/upstream-portal-lifecycle-evidence.mjs'],
   ]],
   [portalInventoryOwnerRef,'main current Portal inventory owner and module import transition',[
    ['scripts/current-inventory-source-subject.mjs'],
    ['scripts/upstream-portal-lifecycle-evidence.mjs'],
   ]],
   [tableCellRoleSupersessionRef,'main current superseded Table role source inventory transition',[
    ['compatibility/f10/disposition-ledger/evidence/main-table-cell-role-v1/1fe1f69303780c11c07ff84313f5fdc10440d55b.json',
     'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [tableCellRolesNativeRef,'main current Table cell roles source inventory transition',[
    ['testing/table-cell-roles/assertions.mjs',
     'testing/table-cell-roles/consumer.mjs'],
    ['scripts/table-cell-roles-native-run.mjs'],
    ['compatibility/f10/disposition-ledger/evidence/main-table-cell-roles-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
     'scripts/check-upstream-audit-disposition.mjs',
     'scripts/rc_acceptance.py',
     'scripts/upstream-individual-evidence-scope.mjs',
     'scripts/upstream-inherited-execution-evidence.mjs',
     'scripts/upstream-table-cell-roles-evidence.mjs'],
   ]],
   [tableCellRoleInventoryOwnerRef,'main current Table cell role inventory owner transition',[
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [keyManagerSignalsRef,'main current key manager signal source inventory transition',[
    ['testing/key-manager-inherited/assertions.mjs',
     'testing/key-manager-inherited/consumer.mjs',
     'testing/key-manager-inherited/public-types.mts'],
    ['scripts/key-manager-native-run.mjs'],
    ['scripts/key-manager-native-run.mjs'],
    ['compatibility/f10/disposition-ledger/evidence/main-key-manager-signals-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
     'scripts/check-upstream-audit-disposition.mjs',
     'scripts/rc_acceptance.py',
     'scripts/upstream-individual-evidence-scope.mjs',
     'scripts/upstream-inherited-execution-evidence.mjs',
     'scripts/upstream-key-manager-signals-evidence.mjs'],
   ]],
   [keyManagerSignalsOwnerRef,'main current key manager signal inventory owner transition',[
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [archiveReaderRef,'main current retained archive reader source transition',[
    ['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v3.json',
     'scripts/inventory-rc-acceptance-source-successor.mjs'],
    ['tests/inventory_rc_acceptance_successor_probe.mjs'],
   ]],
   [focusTrapsRef,'main current focus-trap source inventory transition',[
    ['testing/focus-traps/assertions.mjs','testing/focus-traps/consumer.mjs'],
    ['scripts/focus-traps-native-run.mjs'],
    ['compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
     'scripts/check-upstream-audit-disposition.mjs','scripts/rc_acceptance.py',
     'scripts/upstream-focus-traps-evidence.mjs','scripts/upstream-individual-evidence-scope.mjs',
     'scripts/upstream-inherited-execution-evidence.mjs'],
   ]],
   [focusTrapsArchiveRef,'main current focus-trap archive reader source transition',[
    ['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v4.json',
     'scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs'],
   ]],
   [focusTrapsOwnerRef,'main current focus-trap inventory owner transition',[
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [sourceMetadataBudgetRef,'main current source metadata timeout transition',[
    ['scripts/check-source-contract-regressions.py','scripts/checker-reference-proposal.mjs'],
   ]],
   [datepickerTreeRef,'main current Datepicker and Tree verifier transition',[
    [
     'scripts/datepicker-inherited-fixture-pins.mjs', 'tests/datepicker-inherited/run.mjs'
    ],
    [
     'scripts/tree-roving-focus-native-run.mjs', 'testing/tree-roving-focus/assertions.mjs',
     'testing/tree-roving-focus/consumer.mjs'
    ],
    [
     'testing/tree-roving-focus/consumer.mjs'
    ],
    [
     'compatibility/f10/disposition-ledger/evidence/main-tree-roving-focus-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json', 'scripts/check-upstream-audit-disposition.mjs',
     'scripts/rc_acceptance.py', 'scripts/upstream-individual-evidence-scope.mjs',
     'scripts/upstream-inherited-execution-evidence.mjs',
     'scripts/upstream-tree-roving-focus-evidence.mjs'
    ],
    [
     'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v5.json',
     'scripts/inventory-rc-acceptance-source-successor.mjs',
     'tests/inventory_rc_acceptance_successor_probe.mjs'
    ],
   ]],
   [datepickerTreeOwnerRef,'main current Datepicker and Tree inventory owner transition',[
    [
     'compatibility/rc/main-current-datepicker-tree-readers-v1.json',
     'scripts/current-inventory-source-subject.mjs'
    ],
   ]],
   [tableStickyLayoutRef,'main current sticky Table verifier transition',[
    [
     'scripts/table-sticky-layout-native-run.mjs', 'testing/table-sticky-layout/assertions.mjs',
     'testing/table-sticky-layout/consumer.mjs'
    ],
    [
     'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json', 'scripts/check-upstream-audit-disposition.mjs',
     'scripts/rc_acceptance.py', 'scripts/upstream-individual-evidence-scope.mjs',
     'scripts/upstream-inherited-execution-evidence.mjs',
     'scripts/upstream-table-sticky-layout-evidence.mjs'
    ],
    [
     'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v6.json',
     'scripts/inventory-rc-acceptance-source-successor.mjs',
     'tests/inventory_rc_acceptance_successor_probe.mjs'
    ],
   ]],
   [tableStickyLayoutOwnerRef,'main current sticky Table inventory owner transition',[
    [
     'scripts/current-inventory-source-subject.mjs'
    ],
   ]],
   [datepickerTouchStylesRef,'main current Datepicker touch style verifier transition',[
    [
     'scripts/datepicker-inherited-fixture-pins.mjs', 'tests/datepicker-inherited/run.mjs',
     'tests/datepicker-inherited/theme.scss'
    ],
    [
     'scripts/datepicker-inherited-fixture-pins.mjs', 'scripts/revalidate-datepicker-inherited.mjs',
     'tests/datepicker-inherited/run.mjs'
    ],
    [
     'compatibility/f10/disposition-ledger/evidence/main-datepicker-touch-styles-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
     'compatibility/rc/datepicker-inherited-original-patches/9a247a8da23f2c9d5ed03c68d21659f814ae29c6.diff',
     'compatibility/rc/datepicker-inherited-original-patches/bc7b351a4fd9354553411f5ca1f95acb7d93ec0b.diff',
     'scripts/datepicker-inherited-identities.mjs', 'scripts/datepicker-inherited-live-evidence.mjs',
     'scripts/rc_acceptance.py', 'scripts/upstream-datepicker-inherited-evidence.mjs',
     'testing/datepicker-inherited/contracts-fixture.mjs',
     'tests/datepicker-inherited-identities.test.mjs'
    ],
    [
     'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v7.json',
     'scripts/inventory-rc-acceptance-source-successor.mjs',
     'tests/inventory_rc_acceptance_successor_probe.mjs'
    ],
   ]],
   [datepickerTouchStylesOwnerRef,'main current Datepicker touch style inventory owner transition',[
    [
     'scripts/current-inventory-source-subject.mjs'
    ],
   ]],
   [peerInteractiveStyleRef,'main current interactive Material style verifier transition',[
    [
     'scripts/peer-interactive-style-native-run.mjs', 'testing/peer-interactive-styles/consumer.ts',
     'testing/peer-interactive-styles/contracts.mjs', 'testing/peer-interactive-styles/observe.mjs',
     'testing/peer-interactive-styles/theme.scss'
    ],
    [
     'scripts/peer-interactive-style-native-run.mjs', 'testing/peer-interactive-styles/observe.mjs'
    ],
    [
     'compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json', 'scripts/check-upstream-audit-disposition.mjs',
     'scripts/rc_acceptance.py', 'scripts/upstream-individual-evidence-scope.mjs',
     'scripts/upstream-inherited-execution-evidence.mjs',
     'scripts/upstream-peer-interactive-style-evidence.mjs'
    ],
    [
     'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v8.json',
     'scripts/inventory-rc-acceptance-source-successor.mjs',
     'tests/inventory_rc_acceptance_successor_probe.mjs'
    ],
   ]],
   [peerInteractiveStyleOwnerRef,'main current interactive Material style inventory owner transition',[
    [
     'scripts/current-inventory-source-subject.mjs'
    ],
   ]],
   [dialogInertFocusRef,'main current Dialog inert focus source transition',[
    [
     'projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts',
     'projects/ngx-material-legacy/legacy-dialog/internal/dialog-initial-focus.ts'
    ],
    ['scripts/focus-traps-native-run.mjs', 'testing/focus-traps/assertions.mjs', 'testing/focus-traps/consumer.mjs'],
    ['compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v1.json', 'scripts/upstream-focus-traps-evidence.mjs'],
    ['compatibility/f10/upstream-current-peer-review.md'],
    [
     'compatibility/f10/authored-dependency-current-dispositions.json', 'compatibility/f10/authored-dependency-dispositions.json',
     'compatibility/f10/authored-use-reviews/dialog-inert-focus-current-v1.json', 'scripts/authored-additional-use-baseline.mjs',
     'scripts/current-dialog-retired-use-source.mjs', 'scripts/prepare-bidi-physical-epoch.mjs'
    ],
   ]],
   [dialogInertFocusOwnerRef,'main current Dialog inert focus inventory owner transition',[
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [tableStickyFallbackRef,'main current Table sticky fallback source transition',[
    ['scripts/table-sticky-layout-native-run.mjs', 'testing/table-sticky-layout/assertions.mjs', 'testing/table-sticky-layout/consumer.mjs'],
    [
     'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json', 'scripts/rc_acceptance.py', 'scripts/upstream-table-sticky-layout-evidence.mjs'
    ],
    [
     'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v9.json',
     'scripts/inventory-rc-acceptance-source-successor.mjs', 'tests/inventory_rc_acceptance_successor_probe.mjs'
    ],
   ]],
   [focusTableEdgesRef,'main current FocusTrap and Table edge source transition',[
    [
     'testing/focus-traps/assertions.mjs', 'testing/focus-traps/consumer.mjs',
     'testing/table-sticky-layout/assertions.mjs', 'testing/table-sticky-layout/consumer.mjs'
    ],
    [
     'compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v2.json',
     'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v2.json',
     'compatibility/f10/disposition-ledger/ledger.json', 'scripts/rc_acceptance.py',
     'scripts/upstream-focus-traps-evidence.mjs', 'scripts/upstream-table-sticky-layout-evidence.mjs'
    ],
    [
     'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v10.json',
     'scripts/inventory-rc-acceptance-source-successor.mjs', 'tests/inventory_rc_acceptance_successor_probe.mjs'
    ],
   ]],
   [inertSassProgramsRef,'main current inert Dialog Sass verifier transitions',[
    ['scripts/current-sass-source.mjs', 'scripts/current_sass_source.py',
     'scripts/dialog-focus-finite-source-v7.mjs', 'scripts/dialog_focus_finite_source_successor_v7.py',
     'scripts/historical-contract-repair-source.mjs'],
    ['compatibility/rc/main-current-dialog-inert-sass-source-v1.json',
     'scripts/current-sass-spinner-snack-contract.mjs', 'scripts/current_sass_spinner_snack_admission.py'],
    ['scripts/main-density-native-owner-v2.mjs', 'scripts/main-density-resource-owner-v2.mjs',
     'scripts/sass-ordinary-density-gate.mjs', 'scripts/sass-spinner-snack-gate-integration.mjs',
     'scripts/sass_ordinary_density_gate.py', 'scripts/sass_spinner_snack_gate_integration.py',
     'scripts/select-program-transition-source-v2.mjs', 'scripts/select_program_transition_source_v2.py'],
    ['scripts/sass-ordinary-control-gate.mjs', 'scripts/sass-private-card-gate.mjs',
     'scripts/sass_ordinary_control_gate.py', 'scripts/sass_private_card_gate.py'],
    ['scripts/sass_private_card_gate.py'],
   ]],
   [inertSassInventoryRef,'main current inert Dialog Sass inventory source transition',[
    ['compatibility/rc/main-current-dialog-inert-sass-programs-v1.json','scripts/current-inventory-source-subject.mjs'],
   ]],
   [overlayLifecycleRef,'main current Overlay lifecycle evidence sources',[
    ['scripts/overlay-lifecycle-native-run.mjs','testing/overlay-inherited/lifecycle-assertions.mjs',
     'testing/overlay-inherited/lifecycle-consumer.mjs'],
    ['compatibility/f10/disposition-ledger/evidence/main-overlay-lifecycle-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json','scripts/check-upstream-audit-disposition.mjs',
     'scripts/rc_acceptance.py','scripts/upstream-inherited-execution-evidence.mjs',
     'scripts/upstream-overlay-lifecycle-evidence.mjs'],
    ['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v11.json',
     'scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs'],
   ]],
   [overlayLifecycleInventoryRef,'main current Overlay lifecycle inventory source transition',[
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [retainedBuildFrameReadersRef,'main current retained build and consolidation reader transitions',[
    ['scripts/retained-current-context-identity.mjs'],
    ['scripts/retained-current-consolidation-context.mjs'],
    ['scripts/retained-validator-program-source.mjs'],
    ['scripts/current-inventory-source-subject.mjs','tests/retained_build_context_input_successor_probe.mjs',
     'tests/test_retained_consolidation_source_guards.py','tests/test_upstream_main_menu_context46.py',
     'tests/upstream_main_menu_context46_probe.mjs'],
   ]],
   [portalSliderReadersRef,'main current Portal and Slider source reader transitions',[
    ['scripts/upstream-portal-lifecycle-evidence.mjs'],
    ['compatibility/rc/main-current-slider-source-continuation-v3.json','scripts/upstream-slider-input-scope.mjs',
     'scripts/upstream-slider-range-followups.mjs','scripts/upstream-slider-thumb-destroy-scope.mjs'],
    ['tests/retained_build_context_input_successor_probe.mjs'],
   ]],
   [chipLifecycleReadersRef,'main current Chip exclusion and lifecycle reader transitions',[
    ['compatibility/rc/main-retained-chip-exclusion-reports-v4.json','compatibility/rc/main-retained-modern-chip-source-v4.json',
     'scripts/chip-focus-source-epoch.mjs','scripts/upstream-modern-chip-scope.mjs'],
    ['compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [runtimeToolReadersRef,'main current registered runtime tool source transitions',[
    [...runtimeToolReviews,'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [sassDialogAuthoredReadersRef,'main current Sass inspection Dialog authored reader transitions',[
    ['scripts/current-authored-tab-source-successor.mjs','scripts/historical-repair-live-source-successor.mjs',
     'tests/current_authored_tab_source_successor_probe.mjs'],
    ['scripts/historical-repair-live-source-successor.mjs'],
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [peerCollectionsReadersRef,'main current CDK Collections source reader transitions',[
    peerCollectionsAdditions.slice(0,3),
    [peerCollectionsAdditions[3],'compatibility/f10/disposition-ledger/ledger.json',
     'scripts/check-upstream-audit-disposition.mjs','scripts/rc_acceptance.py',
     'scripts/upstream-individual-evidence-scope.mjs','scripts/upstream-inherited-execution-evidence.mjs',
     peerCollectionsAdditions[4]],
    [peerCollectionsAdditions[5],'scripts/inventory-rc-acceptance-source-successor.mjs',
     'tests/inventory_rc_acceptance_successor_probe.mjs'],
   ]],
   [peerCollectionsInventoryRef,'main current CDK Collections inventory source transition',[
    [peerCollectionsReadersRef.path,'scripts/current-inventory-source-subject.mjs'],
   ]],
   [currentRuntimeCheckerRef,'main current registered runtime checker reference transitions',[
    [...currentRuntimeReviews,'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [trackBySourceRef,'main current Table trackBy source decision transition',[
    ['README.md',trackByReview,'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [trackByReadmeRef,'main current Table trackBy strict README transition',[
    ['README.md',trackByReadmeReview,'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [tableDataSourceRef,'main current owned Table data source decision transition',[
    [tableDataSourceReview,'compatibility/f10/disposition-ledger/ledger.json'],
   ]],
   [apiDialogInertImageRef,'main current packed Dialog inert-focus API image transition',[
    [...apiDialogInertAdditions,'scripts/api-combined-d70-image.mjs',
     'scripts/api-dialog-close-aria-image.mjs','scripts/api-dialog-service-mode-context.mjs',
     'scripts/api-focus-portal-combined-image.mjs','scripts/api-form-field-peer-state-image.mjs'].sort(),
   ]],
   [apiDialogInertOwnerRef,'main current packed Dialog focus factory source transition',[
    ['scripts/api-owned-dialog-focus-context.mjs'],
   ]],
   [selectModalSourceRef,'main current Select modal ownership verifier sources',[
    ['projects/ngx-material-legacy/legacy-select/internal/select-base.ts',
     'projects/ngx-material-legacy/legacy-select/select.spec.ts'],
    ['projects/ngx-material-legacy/legacy-select/select.spec.ts'],
    ['testing/legacy-runner/historical-inventory.json'],
    [...selectModalAdditions,'scripts/api-combined-d70-image.mjs','scripts/api-combined-token-signatures.mjs',
     'scripts/api-dialog-inert-focus-image.mjs','scripts/api-dialog-service-mode-context.mjs',
     'scripts/api-focus-portal-combined-image.mjs','scripts/api-form-field-peer-state-image.mjs',
     'scripts/api-full-combined-viewport-successor.mjs','scripts/api-owned-node-injector-context.mjs',
     'scripts/current-historical-spec-inventory.mjs','scripts/tooltip-material16-routing-epoch.mjs'].sort(),
    ['scripts/current-historical-spec-inventory.mjs','scripts/current-inventory-source-subject.mjs',
     'scripts/current-tool-matrix-source.mjs','scripts/current_tool_matrix_source.py',
     'scripts/select-positioning-test-source-successor.mjs'],
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [selectModalAuthoredRef,'main current Select and retained authored review transitions',[
    ['compatibility/f10/authored-dependency-current-dispositions.json','compatibility/f10/authored-dependency-dispositions.json',
     selectModalAuthoredReview,selectModalSourceReview],
    ['compatibility/f10/authored-dependency-dispositions.json',radioReadmeReview,'scripts/prepare-bidi-physical-epoch.mjs'],
   ]],
   [selectModalRosterOwnerRef,'main current Select and Radio frozen roster owner',[
    [selectModalFrozenRoster,'scripts/current-inventory-source-subject.mjs'],
   ]],
   [selectRetainedSourceRef,'main current Select retained source reviews',[
    [
     'compatibility/f10/disposition-ledger/evidence/main-core-sass-legacy-boundaries-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
    ],
    [
     'compatibility/f10/disposition-ledger/evidence/main-current-retained-wrapper-source-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
    ],
    [
     'scripts/retained-current-context-identity.mjs',
     'scripts/upstream-test-import-cleanup-evidence.mjs',
    ],
    [
     'scripts/retained-current-consolidation-context.mjs',
     'tests/upstream_test_import_roster_successor_probe.mjs',
    ],
    [
     'compatibility/rc/main-current-slider-source-continuation-v4.json',
     'compatibility/rc/main-retained-chip-exclusion-reports-v5.json',
     'compatibility/rc/main-retained-modern-chip-source-v5.json',
     'scripts/chip-focus-source-epoch.mjs',
     'scripts/upstream-modern-chip-scope.mjs',
     'scripts/upstream-slider-input-scope.mjs',
     'scripts/upstream-slider-range-followups.mjs',
    ],
    [
     'scripts/current-sass-source.mjs',
     'scripts/current_sass_source.py',
     'scripts/historical-contract-repair-source.mjs',
     'scripts/inventory-reference-proposal.mjs',
     'scripts/select-dialog-finite-source-v8.mjs',
     'scripts/select_dialog_finite_source_successor_v8.py',
    ],
   ]],
   [selectSassIntegrationRef,'main current Select Sass integration source',[
    [
     'scripts/current-sass-spinner-snack-contract.mjs',
     'scripts/current_sass_spinner_snack_admission.py',
    ],
    [
     'scripts/main-density-native-owner-v2.mjs',
     'scripts/main-density-resource-owner-v2.mjs',
     'scripts/sass-ordinary-density-gate.mjs',
     'scripts/sass-spinner-snack-gate-integration.mjs',
     'scripts/sass_ordinary_density_gate.py',
     'scripts/sass_spinner_snack_gate_integration.py',
     'scripts/select-program-transition-source-v2.mjs',
     'scripts/select_program_transition_source_v2.py',
    ],
   ]],
   [retainedRosterOwnerRef,'main current retained roster and source inventory owner',[
    ['compatibility/f10/disposition-ledger/evidence/main-current-retained-historical-roster-source-v1.json', 'compatibility/f10/disposition-ledger/ledger.json'],
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [inputFixtureSourceRef,'main current Input and fixture source reviews',[
    [
     'compatibility/f10/disposition-ledger/evidence/main-current-owned-input-and-form-field-source-v1.json',
     'compatibility/f10/disposition-ledger/evidence/main-current-unowned-peer-scheduler-source-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
     'compatibility/rc/packed-upstream-source-chip-lifecycle-main-current-v4.json',
    ],
   ]],
   [selectSassGateReadersRef,'main current Select control and card Sass gate readers',[
    ['scripts/sass-ordinary-control-gate.mjs', 'scripts/sass-private-card-gate.mjs', 'scripts/sass_ordinary_control_gate.py', 'scripts/sass_private_card_gate.py'],
    ['scripts/sass-ordinary-control-gate.mjs', 'scripts/sass-private-card-gate.mjs', 'scripts/sass_ordinary_control_gate.py', 'scripts/sass_private_card_gate.py', 'scripts/sass_spinner_snack_gate_integration.py', 'scripts/select_program_transition_source_v2.py'],
    ['scripts/sass_private_card_gate.py'],
   ]],
   [selectSassGateOwnerRef,'main current Select Sass gate inventory owner',[
    ['scripts/current-inventory-source-subject.mjs'],
   ]],
   [selectRetainedRuntimeRef,'main current Select authored and registered runtime source transitions',[
    ['compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1-select-current-v1.json', 'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2-select-current-v1.json', 'compatibility/f10/disposition-ledger/ledger.json'],
    ['scripts/current-authored-tab-source-successor.mjs', 'scripts/upstream-overlay-inherited-evidence.mjs', 'tests/current_authored_tab_source_successor_probe.mjs'],
   ]],
   [selectCollectionsReaderRef,'main current Select CDK Collections evidence reader',[['scripts/upstream-peer-collections-evidence.mjs']]],
   [selectGeneratedProgressRef,'main current Select generated identity and Progress CSP source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1-collections-checker-v1-select-generated-progress-current-v1.json', 'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2-collections-progress-csp-v1-select-generated-progress-current-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]],
   [selectAriaHelperRef,'main current Select ARIA helper and bounded fixture source transitions',[['scripts/aria-reference-use-review.mjs', 'scripts/upstream-inherited-helper-evidence.mjs', 'tests/inherited_helper_execution_probe.mjs', 'tests/upstream/artifact-behavior-fixture.mjs']]],
   [obsoletePlatformDocsRef,'main obsolete platform and documentation build source reviews',[['compatibility/f10/disposition-ledger/evidence/main-obsolete-platform-and-docs-scope-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]],
   [nonretainedPeerSpecRef,'main nonretained peer specification source reviews',[['compatibility/f10/disposition-ledger/evidence/main-nonretained-peer-spec-source-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]],
   [companionSpecSelectRef,'main companion specs and current Select package source review',[['compatibility/f10/disposition-ledger/evidence/main-nonretained-companion-spec-source-v1.json', 'compatibility/f10/disposition-ledger/evidence/main-ordinary-select-package-boundary-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]],
   [retiredPlatformPortalCompanionRef,'main retired platform and Portal and companion ownership source reviews',[['compatibility/f10/disposition-ledger/evidence/main-companion-documentation-and-package-boundaries-v1.json', 'compatibility/f10/disposition-ledger/evidence/main-retired-platform-portal-and-peer-menu-boundaries-v1.json', 'compatibility/f10/disposition-ledger/ledger.json'], ['compatibility/f10/disposition-ledger/evidence/main-companion-documentation-and-package-boundaries-v1.json', 'compatibility/f10/disposition-ledger/evidence/main-retired-platform-portal-and-peer-menu-boundaries-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]],
   [datepickerAccessibilityRef,'main Datepicker accessibility fixture and inventory source transitions',[
    [
     'compatibility/rc/datepicker-inherited-original-patches/b9fedfe9f900111d749262b2e25cc2fff8aac01f.diff',
     'compatibility/rc/datepicker-inherited-original-patches/e8d009fe9a888ec6c1a61cc3dae69b2eaa239cd5.diff',
     'compatibility/rc/datepicker-inherited-original-patches/f15a9395a89b00b74a973f65f3c323d56462879a.diff',
     'scripts/datepicker-inherited-fixture-pins.mjs',
     'scripts/datepicker-inherited-identities.mjs',
     'testing/datepicker-inherited/contracts-fixture.mjs',
     'tests/datepicker-inherited/main.ts',
     'tests/datepicker-inherited/run.mjs',
    ],
    [
     'compatibility/f10/disposition-ledger/evidence/main-datepicker-accessibility-current-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
     'scripts/rc_acceptance.py',
     'scripts/upstream-datepicker-inherited-evidence.mjs',
    ],
    [
     'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v13.json',
     'scripts/inventory-rc-acceptance-source-successor.mjs',
     'tests/inventory_rc_acceptance_successor_probe.mjs',
    ],
    ['tests/test_datepicker_inherited_seal.py'],
   ]],
   [datepickerAccessibilityOwnerRef,'main Datepicker accessibility inventory owner',[['scripts/current-inventory-source-subject.mjs']]],
   [liveAuditGuardRef,'main live audit Select inventory guard source transition',[['scripts/inventory-reference-live-source-epoch.mjs']]],
   [liveAuditOwnerRef,'main live audit Select inventory owner',[['compatibility/rc/main-current-live-audit-select-guard-v1.json','scripts/current-inventory-source-subject.mjs']]],
   [liveCdkSpecRef,'main current CDK specification source review',[['compatibility/f10/disposition-ledger/evidence/main-current-cdk-spec-scope-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentBootstrapSourceRef,'main current bootstrap fixture source reconciliation',[['compatibility/f10/disposition-ledger/evidence/main-bootstrap-current-fixture-source-v1.json', 'compatibility/f10/disposition-ledger/ledger.json', 'compatibility/rc/main-bootstrap-current-reviewed-source-bindings-v1.json', 'scripts/bootstrap-stability-evidence.mjs', 'tests/bootstrap_current_source_binding_probe.mjs']]],
   [currentMaterialSpecsRef,'main current Material test fixture source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-material-spec-scope-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentScrollBidiSourceRef,'main current CDK scrolling, bidi and Tooltip source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-cdk-scroll-bidi-and-tooltip-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentFormFieldOriginalSourceRef,'main original Form Field source decisions',[['compatibility/f10/disposition-ledger/evidence/main-owned-form-field-original-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentHistoricalRuntimeRef,'main current named historical regression source decisions',[['compatibility/f10/disposition-ledger/evidence/main-current-historical-runtime-roster-v4.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentViewportPacketSplitRef,'main current viewport evidence packet size correction',[['compatibility/f10/disposition-ledger/evidence/main-current-cdk-scroll-bidi-and-tooltip-source-v1.json','compatibility/f10/disposition-ledger/evidence/main-current-cdk-viewport-native-boundary-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentSortExceptionRef,'main Sort focused-disable exception source review',[['README.md','compatibility/f10/disposition-ledger/evidence/main-sort-focused-disable-rc0-v1.json','compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/sort-focused-disable-main-rc0-exception.json','scripts/sort-focused-disable-release-exception.mjs','tests/sort-focused-disable-release-exception.test.mjs']]],
   [currentSortCoordinatorRef,'main Sort focused-disable coordinated browser source review',[['compatibility/f10/disposition-ledger/evidence/main-sort-focused-disable-rc0-v1.json','compatibility/f10/disposition-ledger/ledger.json','scripts/check-upstream-audit-disposition.mjs','scripts/rc_acceptance.py','scripts/sort-focused-disable-native-run.mjs','scripts/upstream-individual-evidence-scope.mjs','scripts/upstream-inherited-execution-evidence.mjs','scripts/upstream-sort-focused-disable-evidence.mjs','testing/sort-focused-disable/consumer.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v14.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentSortInventoryRef,'main Sort focused-disable current inventory owner',[['scripts/current-inventory-source-subject.mjs']]],
   [currentOverlaySelectModalRef,'main overlay structure source review after Select modal ownership changes',[['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v1.json','scripts/upstream-overlay-structure-evidence.mjs']]],
   [currentExampleBoundariesRef,'main current example and package boundary source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-example-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentNavigationSchedulerRef,'main current retained navigation fixture scheduler source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-retained-navigation-scheduler-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentPeerAsyncBoundaryRef,'main current mixed peer fixture and overlay boundary source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-peer-async-and-overlay-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentMixedFixtureBoundaryRef,'main current retained mixed component fixture source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-retained-mixed-fixture-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentHistoricalFixtureV2Ref,'main current historical fixture semantics and case roster reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-historical-fixture-decisions-v2.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentAutocompleteSelectFixtureRef,'main current Autocomplete and Select fixture source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-autocomplete-and-select-fixture-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentInputChipTooltipAccordionRef,'main current retained input, chip, tooltip, slider and Accordion source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-input-chip-tooltip-and-accordion-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentContentObserverAuditReaderRef,'main current Content Observer audit reader source review',[['compatibility/f10/disposition-ledger/evidence/main-current-content-observer-sort-checker-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentRuntimeAuditReaderRef,'main current registered runtime proof reader references',[['compatibility/f10/disposition-ledger/evidence/main-current-runtime-audit-reader-references-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentRippleAuditReaderRef,'main current Ripple replay audit reader source review',[['compatibility/f10/disposition-ledger/evidence/main-current-ripple-replay-audit-reader-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentAutocompleteContextRef,'main current owned Autocomplete source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-autocomplete-contextual-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentSelectDialogContextRef,'main current owned Select and Dialog source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-select-dialog-contextual-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentMenuContextRef,'main current owned Menu source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-menu-contextual-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentOwnedPackageBoundaryV2Ref,'main current owned component and package boundary source reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-owned-package-boundaries-v2.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentDialogSelectOverlayRef,'main current Dialog Select and Overlay source scope reviews',[['compatibility/f10/disposition-ledger/evidence/main-current-dialog-select-overlay-source-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentSelectPackedModalRef,'main current packed Select modal ownership source review',[['compatibility/f10/disposition-ledger/evidence/main-current-select-packed-modal-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentWindowTableSsrRef,'main current packed window Table SSR source review',[['compatibility/f10/disposition-ledger/evidence/main-current-window-table-ssr-source-v1.json','compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/window-table-ssr-inherited-scope-main.json','scripts/upstream-window-ssr-evidence.mjs']]],
   [currentFormsPortalSelectRef,'main current forms portal and Select source review',[['compatibility/f10/disposition-ledger/evidence/main-current-forms-portal-select-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentRetainedAriaRef,'main current retained accessibility source review',[['compatibility/f10/disposition-ledger/evidence/main-current-retained-aria-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentSmallTypedAndStyleRef,'main current enum tab slider and hidden style source review',[['compatibility/f10/disposition-ledger/evidence/main-current-small-typed-and-style-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentFormDescriptionsAndModalRef,'main current external form descriptions and modal source review',[['compatibility/f10/disposition-ledger/evidence/main-current-form-descriptions-and-modal-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentEmptyFocusRootRef,'main empty focus-trap root browser and acceptance source review',[['compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v3.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-focus-traps-evidence.mjs','testing/focus-traps/assertions.mjs','testing/focus-traps/consumer.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v15.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentBuildAndModernChipRef,'main current build modern Chips and typed lifecycle source review',[['compatibility/f10/disposition-ledger/evidence/main-current-build-and-modern-chip-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentRetainedOwnedStyleRef,'main current retained owned style source review',[['compatibility/f10/disposition-ledger/evidence/main-current-owned-style-boundaries-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentPanelOffsetAndInputRef,'main current panel offset and input search source review',[['compatibility/f10/disposition-ledger/evidence/main-current-panel-offset-and-input-search-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentStickyRenderMeasurementRef,'main scheduled sticky Table browser and acceptance source review',[['compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v3.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-table-sticky-layout-evidence.mjs','testing/table-sticky-layout/assertions.mjs','testing/table-sticky-layout/consumer.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v16.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentTableVirtualScrollRef,'main current legacy Table virtual-scroll source review',[['compatibility/f10/disposition-ledger/evidence/main-current-table-virtual-scroll-scope-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentTableViewportOptOutRef,'main current legacy Table viewport opt-out source review',[['compatibility/f10/disposition-ledger/evidence/main-current-table-viewport-opt-out-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentOwnedLifecycleAndAttributesRef,'main current retained component lifecycle and attributes source review',[['compatibility/f10/disposition-ledger/evidence/main-current-owned-lifecycle-and-attributes-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentTabAndMenuLifecycleRef,'main current retained Tabs and Menu lifecycle source review',[['compatibility/f10/disposition-ledger/evidence/main-current-tab-and-menu-lifecycle-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentRippleTabsAndFormFieldGeometryRef,'main-current-ripple-tabs-and-form-field-geometry-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-ripple-tabs-and-form-field-geometry-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentComponentsAndThemeBoundariesRef,'main-current-components-and-theme-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-components-and-theme-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentEarlyTableRef,'main early Table render and sticky footer acceptance source review',[['compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v4.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-table-sticky-layout-evidence.mjs','testing/table-sticky-layout/assertions.mjs','testing/table-sticky-layout/consumer.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v17.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentStyleAndTokenBoundariesRef,'main-current-style-and-token-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-style-and-token-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentM2SystemTokenRef,'main-current-m2-system-token-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-m2-system-token-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentIdAndConstructorRef,'main-current-id-and-constructor-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-id-and-constructor-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentOverlayMotionAndCoreStyleRef,'main-current-overlay-motion-and-core-style-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-overlay-motion-and-core-style-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentInitializationAndDialogRef,'main-current-initialization-and-dialog-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-initialization-and-dialog-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentCompanionAndOwnedThemeRef,'main-current-companion-and-owned-theme-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-companion-and-owned-theme-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentSassTokenMigrationRef,'main-current-sass-token-migration-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-sass-token-migration-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentSortFocusRadioRef,'main current packed Sort focus and frozen Radio sources',[['scripts/peer-interactive-style-native-run.mjs','testing/peer-interactive-styles/consumer.ts','testing/peer-interactive-styles/contracts.mjs','testing/peer-interactive-styles/observe.mjs','testing/peer-interactive-styles/theme.scss'],['compatibility/f10/authored-dependency-dispositions.json','compatibility/f10/authored-use-reviews/radio-after-sort-readme-source-v1.json'],['compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v2.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-peer-interactive-style-evidence.mjs','testing/peer-interactive-styles/contracts.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v18.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentChipLifecycleNativeRef,'main-current-chip-lifecycle-native-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-chip-lifecycle-native-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentLegacyModuleBoundariesRef,'main-current-legacy-module-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-legacy-module-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentRadioSortInventoryOwnerRef,'main current Radio roster inventory owner after Sort guidance',[['compatibility/rc/main-current-radio-after-sort-frozen-roster-v1.json','scripts/current-inventory-source-subject.mjs']]],
   [currentNumberInputWheelRef,'main current native number-input wheel sources',[['scripts/peer-interactive-style-native-run.mjs','testing/peer-interactive-styles/consumer.ts','testing/peer-interactive-styles/contracts.mjs','testing/peer-interactive-styles/input-wheel.mjs','testing/peer-interactive-styles/observe.mjs'],['testing/peer-interactive-styles/contracts.mjs','testing/peer-interactive-styles/input-wheel.mjs'],['compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v3.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-peer-interactive-style-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v19.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentTableSassBoundariesRef,'main-current-table-and-sass-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-table-and-sass-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentOverlayPopoverResetRef,'main current overlay popover reset acceptance source',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v2.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v20.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentOverlayPopoverPlacementRef,'main current overlay popover default and placement source',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['testing/overlay-inherited/structure-consumer.mjs'],['testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v3.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v21.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentCompanionWidgetBoundariesRef,'main-current-companion-widget-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-companion-widget-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentComponentInitializationRef,'main-current-component-initialization-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-component-initialization-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentOverlayPopoverOwnershipRef,'main explicit overlay popover selection and global host ownership',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v4.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v22.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentSupersededOverlayPlacementRef,'main-current-superseded-overlay-placement-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-superseded-overlay-placement-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentOverlayPopoverDirectInsertionRef,'main cross-document overlay nodes and direct popover insertion',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v5.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v23.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentPeerFactoryBoundariesRef,'main-current-peer-factory-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-peer-factory-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentStandaloneAndOutlineBoundariesRef,'main-current-standalone-and-outline-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-standalone-and-outline-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentTableFixedLayoutRef,'main-current-table-fixed-layout-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-table-fixed-layout-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentComboboxModalAndDialogFocusRef,'main-current-combobox-modal-and-dialog-focus-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-combobox-modal-and-dialog-focus-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentTableVirtualAssemblyRef,'main-current-table-virtual-assembly-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-table-virtual-assembly-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentTableStickyRenderPhaseRef,'main Table sticky render ordering and teardown',[['testing/table-sticky-layout/assertions.mjs','testing/table-sticky-layout/consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v5.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-table-sticky-layout-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v24.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentDatepickerAndMotionBoundariesRef,'main-current-datepicker-and-motion-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-datepicker-and-motion-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentPeerServiceProviderRef,'main-current-peer-service-provider-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-peer-service-provider-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentTypedHarnessAndTabBoundariesRef,'main-current-typed-harness-and-tab-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-typed-harness-and-tab-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentNativeDateAndDocumentRef,'main-current-native-date-and-document-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-native-date-and-document-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentOverlayModuleAndNativeScrollRef,'main-current-overlay-module-and-native-scroll-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-overlay-module-and-native-scroll-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentOverlayViewportMarginsRef,'main Overlay viewport margin source and evidence',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v6.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v25.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentThemeSystemBoundariesRef,'main-current-theme-system-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-theme-system-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentFormInitializationAndFocusRef,'main-current-form-initialization-and-focus-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-form-initialization-and-focus-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentTableSchedulerAndIconRef,'main-current-table-scheduler-and-icon-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-table-scheduler-and-icon-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentLegacyInteractionBoundariesRef,'main-current-legacy-interaction-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-legacy-interaction-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentOverlayRenderLifecycleRef,'main Overlay render lifetime and scoped motion evidence',[['testing/overlay-inherited/lifecycle-assertions.mjs','testing/overlay-inherited/lifecycle-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-lifecycle-current-v2.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-lifecycle-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v26.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentAnnouncementAndIdentityRef,'main-current-announcement-and-identity-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-announcement-and-identity-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentDatepickerHeaderLabelsRef,'main Datepicker navigation labels and range input presentation evidence',[['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/main.ts','tests/datepicker-inherited/run.mjs'],['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/main.ts','tests/datepicker-inherited/run.mjs'],['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/run.mjs'],['compatibility/f10/disposition-ledger/evidence/main-datepicker-header-labels-current-v1.json','compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/datepicker-inherited-original-patches/8010c7cde8e05661a978023dfd3c8c01a2861f97.diff','compatibility/rc/datepicker-inherited-original-patches/9c018d16fd0f7cf0c9fe64fc8e398ba38a3d6926.diff','scripts/datepicker-inherited-identities.mjs','scripts/rc_acceptance.py','scripts/upstream-datepicker-inherited-evidence.mjs','testing/datepicker-inherited/contracts-fixture.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v27.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentOverlayConfigurationBoundariesRef,'main-current-overlay-configuration-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-overlay-configuration-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentDatepickerNavigationAndFormsRef,'main Datepicker navigation timing and forms update evidence',[['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/main.ts','tests/datepicker-inherited/run.mjs'],['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/run.mjs'],['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/run.mjs'],['scripts/datepicker-inherited-fixture-pins.mjs','tests/datepicker-inherited/main.ts','tests/datepicker-inherited/run.mjs'],['compatibility/f10/disposition-ledger/evidence/main-datepicker-navigation-and-forms-current-v1.json','compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/datepicker-inherited-original-patches/29a8a2fddcc67ac82fbc9c6d744959945f5ae139.diff','compatibility/rc/datepicker-inherited-original-patches/3665b433ea3c30c0ad612ee717cde67d5b73e103.diff','compatibility/rc/datepicker-inherited-original-patches/4cc5880d42eacf4d0793e2f84d925f4b7cabd29e.diff','scripts/datepicker-inherited-identities.mjs','scripts/rc_acceptance.py','scripts/upstream-datepicker-inherited-evidence.mjs','testing/datepicker-inherited/contracts-fixture.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v28.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentPeerImplementationBoundariesRef,'main-current-peer-implementation-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-peer-implementation-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentOverlayInitializationBoundariesRef,'main-current-overlay-initialization-boundaries-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-overlay-initialization-boundaries-source-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentOverlayMeasurementsRef,'main Overlay inline positioning and zoom scroll blocking evidence',[['testing/overlay-inherited/structure-assertions.mjs','testing/overlay-inherited/structure-consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v7.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-overlay-structure-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v29.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentTreeAndTypeaheadRef,'main-current-tree-and-typeahead-ledger-source-v1',[['compatibility/f10/disposition-ledger/evidence/main-current-tree-and-typeahead-review-v1.json','compatibility/f10/disposition-ledger/ledger.json']]],
   [currentListboxTabIndexRef,'main Listbox and key-manager native evidence',[['scripts/key-manager-native-run.mjs','testing/key-manager-inherited/assertions.mjs','testing/key-manager-inherited/consumer.mjs'],['scripts/key-manager-native-run.mjs'],['compatibility/f10/disposition-ledger/evidence/main-key-manager-signals-current-v2.json','compatibility/f10/disposition-ledger/ledger.json','scripts/rc_acceptance.py','scripts/upstream-key-manager-signals-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v30.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentInputInheritedRef,'main inherited Input native evidence',[['scripts/input-inherited-native-run.mjs','testing/input-inherited/assertions.mjs','testing/input-inherited/consumer.mjs'],['compatibility/f10/disposition-ledger/evidence/main-input-inherited-current-v1.json','compatibility/f10/disposition-ledger/ledger.json','scripts/check-upstream-audit-disposition.mjs','scripts/rc_acceptance.py','scripts/upstream-individual-evidence-scope.mjs','scripts/upstream-inherited-execution-evidence.mjs','scripts/upstream-input-inherited-evidence.mjs'],['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v31.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentAuditProofBindingsRef,'main exact audit proof registry and source bindings',[['compatibility/f10/disposition-ledger/evidence/main-current-audit-proof-bindings-v1.json','compatibility/f10/disposition-ledger/ledger.json','compatibility/rc/window-table-ssr-inherited-scope-main-v2.json','scripts/upstream-individual-evidence-scope.mjs','scripts/upstream-window-ssr-evidence.mjs']]],
   [currentInheritedFixtureInventoryRef,'main inventory owner for current Input and Datepicker fixtures',
    [['scripts/current-inventory-source-subject.mjs']]],
   [currentSourceReaderPreflightRef,'main source reader preflight',
    [['scripts/browser-reference-source.mjs', 'scripts/source-reader-preflight.mjs', 'tests/checker_reference_source_probe.mjs']]],
   [currentChipCheckerBindingRef,'main current Chip lifecycle checker binding',[['compatibility/f10/disposition-ledger/ledger.json']]],
   [currentAcceptanceLedgerFixtureRef,'main RC acceptance audit ledger fixture',[['tests/test_rc_acceptance.py']]],
   [currentAuditSealInputsRef,'main upstream audit input seal',
    [['scripts/rc_acceptance.py','scripts/seal-draft-run.mjs','tests/test_rc_run_writer_and_sealer.py'],
     ['compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v32.json','scripts/inventory-rc-acceptance-source-successor.mjs','tests/inventory_rc_acceptance_successor_probe.mjs']]],
   [currentRuntimeProofBindingsRef,'main runtime proof source bindings',[['compatibility/f10/disposition-ledger/ledger.json']]],
   [currentSassCoordinatorFixturesRef,'main Sass coordinator fixture source',
    [['tests/sass-ordinary-density-portable.mjs','tests/test_current_sass_source.py'],
     ['tests/sass-private-card-portable.mjs','tests/sass_default_aggregate_fixture.py','tests/sass_ordered_aggregate_fixture.py',
      'tests/sass_private_card_fixture.py','tests/sass_private_card_original.json','tests/test_current_sass_source.py',
      'tests/test_rc_verify_evidence_integration.py','tests/test_sass_aggregate_source_successor.py'],
     ['scripts/current-inventory-source-subject.mjs']]],
   [releaseInspectionBudgetRef,'main release source inspection budget',[['scripts/check-source-contract-regressions.py']]],
   [retainedAuditProofsRef,'main retained upstream proof source bindings',
    [['compatibility/f10/disposition-ledger/evidence/main-retained-typography-and-test-scope-review-v1.json', 'compatibility/f10/disposition-ledger/ledger.json'],
     ['scripts/upstream-artifact-behavior-evidence.mjs', 'scripts/upstream-historical-behavior-evidence.mjs'],
     ['compatibility/f10/disposition-ledger/evidence/main-retained-radio-table-stepper-review-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]],
   [retainedAuditOwnersRef,'main retained upstream proof reader owners',
    [['scripts/current-inventory-source-subject.mjs', 'scripts/current-tool-matrix-source.mjs', 'scripts/current_tool_matrix_source.py']]],
   [retainedArtifactFixtureClosureRef,'main retained upstream proof fixture import closure',[['tests/upstream/artifact-behavior-fixture.mjs']]],
   [maintainedEvidenceRef,'main current accessibility and Autocomplete source evidence',[
    [
     'compatibility/rc/main-retained-selection-metadata-context-v2.json',
     'scripts/retained-selection-metadata-context.mjs',
    ],
    [
     'scripts/autocomplete-selection-native-subject.mjs',
     'scripts/autocomplete-selection-source-judgment.mjs',
     'scripts/selection-native-registry-source-successor.mjs',
    ],
    [
     'compatibility/rc/main-retained-selection-metadata-context-v3.json',
     'scripts/retained-selection-metadata-context.mjs',
    ],
    [
     'compatibility/rc/main-retained-landscape-current-prototype-v2.json.gz',
     'scripts/autocomplete-landscape-source-judgment.mjs',
    ],
    [
     'scripts/retained-landscape-program-source.mjs',
     'tests/autocomplete_landscape_ledger_patch.py',
     'tests/autocomplete_landscape_source_admission_probe.mjs',
     'tests/autocomplete_selection_ledger_patch.py',
     'tests/autocomplete_selection_native_refs.py',
     'tests/autocomplete_selection_source_refs.py',
     'tests/retained_selection_metadata_context_probe.mjs',
     'tests/test_retained_selection_metadata_context.py',
    ],
    [
     'tests/autocomplete_selection_native_contract_probe.mjs',
     'tests/test_autocomplete_landscape_admission.py',
     'tests/test_autocomplete_selection_native_contract.py',
    ],
    ['scripts/autocomplete-selection-native-subject.mjs'],
    [
     'compatibility/rc/main-retained-selection-metadata-context-v4.json',
     'scripts/retained-selection-metadata-context.mjs',
     'tests/retained_selection_metadata_context_probe.mjs',
     'tests/test_retained_selection_metadata_context.py',
    ],
    ['scripts/retained-landscape-program-source.mjs'],
    ['compatibility/f10/disposition-ledger/ledger.json'],
    [
     'scripts/autocomplete-selection-native-subject.mjs',
     'tests/autocomplete_selection_source_admission_probe.mjs',
    ],
    [
     'compatibility/rc/main-retained-selection-metadata-context-v5.json',
     'scripts/retained-selection-metadata-context.mjs',
     'tests/retained_selection_metadata_context_probe.mjs',
     'tests/test_retained_selection_metadata_context.py',
    ],
    ['scripts/retained-landscape-program-source.mjs'],
    [
     'tests/test_slider_range_followup_existing_context.py',
     'tests/upstream/autocomplete-empty-selection-admission.mjs',
     'tests/upstream/autocomplete-empty-selection-retained-source.mjs',
    ],
    [
     'compatibility/rc/a11y-caller-current-source-continuation-main-v4.json',
     'scripts/a11y-caller-contracts.mjs',
     'tests/a11y_caller_public_type_probe.mjs',
    ],
    [
     'compatibility/rc/a11y-caller-public-types-current-main-v4.json',
     'scripts/a11y-caller-type-evidence.mjs',
    ],
    [
     'compatibility/rc/a11y-caller-current-source-review-main-v4.json',
     'compatibility/rc/a11y-caller-runtime-current-main-v4.json',
     'scripts/a11y-caller-reviews.mjs',
     'scripts/a11y-caller-runtime-evidence.mjs',
     'tests/a11y_caller_current_epoch_integration_probe.mjs',
     'tests/a11y_caller_type_evidence_probe.mjs',
     'tests/test_a11y_caller_current_epoch_integration.py',
     'tests/test_a11y_caller_types.py',
    ],
    ['tests/a11y_caller_probe.mjs'],
    [
     'compatibility/rc/component-config-caller-current-main-v4.json',
     'scripts/component-config-current-contracts.mjs',
     'tests/component_config_current_type_probe.mjs',
    ],
    ['tests/a11y_caller_probe.mjs'],
    [
     'compatibility/rc/component-config-caller-public-types-main-live-v4.json',
     'scripts/component-config-current-type-evidence.mjs',
    ],
    [
     'compatibility/rc/component-config-caller-public-runtime-main-live-v4.json',
     'scripts/component-config-current-public-runtime-evidence.mjs',
    ],
    [
     'compatibility/f10/authored-use-reviews/component-config-callers-current-main-v4.json',
     'compatibility/rc/component-config-caller-owned-main-live-v4.json',
     'scripts/component-config-current-owned-evidence.mjs',
     'scripts/component-config-current-reviews.mjs',
     'tests/a11y_caller_current_epoch_integration_probe.mjs',
     'tests/component_config_current_probe.mjs',
     'tests/component_config_main_adapter.mjs',
     'tests/test_a11y_caller_current_epoch_integration.py',
    ],
    ['tests/test_authored_use_dispositions.py'],
    [
     'scripts/anchor-zone-use-review.mjs',
     'tests/anchor_zone_runtime_probe.mjs',
     'tests/anchor_zone_runtime_subject.mjs',
     'tests/test_anchor_zone_runtime.py',
    ],
   ]],
   [maintainedEvidenceFollowupRef,'main current Autocomplete retained inspector and zone evidence',[
    [
     'tests/autocomplete_landscape_source_admission_probe.mjs',
     'tests/autocomplete_selection_source_refs.py',
     'tests/autocomplete_selection_spec_probe.mjs',
     'tests/autocomplete_selection_spec_reverse.py',
     'tests/autocomplete_selection_state_fixture_imports.mjs',
     'tests/test_autocomplete_selection_spec.py',
     'tests/test_autocomplete_selection_state.py',
    ],
    [
     'scripts/autocomplete-zone-use-review.mjs',
     'tests/autocomplete_zone_use_probe.mjs',
     'tests/autocomplete_zone_use_subject.mjs',
    ],
   ]],
   [maintainedInventoryRef,'main current maintained Autocomplete inventory source owner',[['scripts/current-inventory-source-subject.mjs']]],
   [maintainedSourceFaultsRef,'main Chip import order and complete checker fault execution',[['scripts/upstream-chip-lifecycle-admission.mjs'], ['compatibility/f10/disposition-ledger/ledger.json'], ['scripts/source-reader-preflight.mjs', 'tests/checker_reference_source_probe.mjs', 'tests/test_browser_reference_source.py', 'tests/test_checker_reference_source.py']]],
   [maintainedCurrentTestsRef,'main maintained native audit, retained source and signature test controls',[['scripts/older-audit-history-inputs.mjs', 'tests/audit_test_context.py', 'tests/older_audit_history.py', 'tests/test_audit_test_context.py'], ['tests/test_a11y_platform_cdee_source.py'], ['tests/retained_source_checkout.py', 'tests/test_a11y_platform_cdee_source.py', 'tests/test_animation_token_uses.py', 'tests/test_authored_cdk_pure_main_review.py', 'tests/test_authored_removed_additional_use.py'], ['tests/test_authored_cdk_position_main_review.py', 'tests/test_authored_f9_physical_successor.py'], ['tests/material16_source_reference.py', 'tests/test_api_constructor_signature_coverage.py', 'tests/test_api_ripple_contract.py']]],
   [maintainedF9InventoryRef,'main maintained F9 fixture inventory owner',[['scripts/current-inventory-source-subject.mjs']]],
   [maintainedCompanionAuditRef,'main maintained companion audit controls',[['tests/test_current_audit_native.py', 'tests/test_older_audit_history.py']]],
   [maintainedHistoryBudgetRef,'main complete archived audit test execution budget',[['scripts/older-audit-history-inputs.mjs', 'tests/older_audit_history.py']]],
   [maintainedArchiveFramesRef,'main archived audit execution frames and dependencies',[['scripts/chip-recent-history.mjs', 'scripts/older-audit-history-inputs.mjs', 'scripts/run-older-audit-history.mjs', 'tests/older_audit_history_probe.mjs']]],
   [maintainedNativeMotionPortsRef,'main native-motion debugger port isolation and retained Tab proof',[['scripts/native-motion-run.mjs'], ['compatibility/f10/disposition-ledger/evidence/main-current-runtime-audit-reader-references-v1.json', 'compatibility/f10/disposition-ledger/ledger.json']]],
   [maintainedReleaseRef,'main RC packaging metadata and portable native evidence',[
    [
     "README.md",
     "compatibility/library-package-metadata.json",
     "compatibility/migrate-legacy-cli-artifact.json",
     "migration/dist/ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz",
     "migration/dist/package/README.md",
     "projects/ngx-material-legacy/package.json",
     "scripts/migrate-cli-bundle/package-README.md",
     "tests/test_release_metadata.py",
    ],
    ["scripts/api-combined-d70-image.mjs", "scripts/api-select-modal-ownership-image.mjs"],
    ["scripts/rc_acceptance.py"],
    ["scripts/overlay-inherited-native-run.mjs", "scripts/peer-collections-native-run.mjs", "scripts/table-inherited-native-run.mjs"],
    [
     "scripts/api-autocomplete-viewport-contract.mjs",
     "scripts/api-form-constructor-contract.mjs",
     "scripts/api-full-combined-viewport-successor.mjs",
     "scripts/api-input-disabled-contract.mjs",
     "scripts/api-input-harness-contract.mjs",
     "scripts/api-menu-harness-contract.mjs",
     "scripts/api-menu-owned-signatures.mjs",
     "scripts/api-paginator-tabbody-contract.mjs",
     "scripts/api-select-modal-ownership-image.mjs",
     "scripts/api-select-scroll-token-contract.mjs",
     "scripts/api-select-viewport-contract.mjs",
     "scripts/api-spinner-viewport-contract.mjs",
     "scripts/api-tab-token-contract.mjs",
     "scripts/api-tablink-viewport-contract.mjs",
    ],
    metadataAuditPaths,
    [
     "scripts/rc_acceptance.py",
     "scripts/upstream-overlay-inherited-evidence.mjs",
     "scripts/upstream-peer-collections-evidence.mjs",
     "scripts/upstream-table-inherited-evidence.mjs",
    ],
    metadataAuditPaths,
    [
     "AGENTS.md",
     "compatibility/library-package-metadata.json",
     "projects/ngx-material-legacy/package.json",
     "scripts/api-select-modal-ownership-image.mjs",
     "scripts/pack-library.mjs",
     "tests/test_release_metadata.py",
    ],
    [
     "compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/29a9ee69fbbaf16bf359b646055cbd60e538d177.json",
     "compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/d06d969c8c8abbb23f4dfda77cb329730583686a.json",
     "compatibility/f10/disposition-ledger/evidence/main-current-build-and-modern-chip-boundaries-v1.json",
     "compatibility/f10/disposition-ledger/evidence/main-current-datepicker-and-motion-boundaries-source-v1.json",
     "compatibility/f10/disposition-ledger/evidence/main-current-dialog-select-overlay-source-boundaries-v1.json",
     "compatibility/f10/disposition-ledger/evidence/main-current-legacy-module-boundaries-source-v1.json",
     "compatibility/f10/disposition-ledger/evidence/main-current-table-and-sass-boundaries-source-v1.json",
     "compatibility/f10/disposition-ledger/evidence/main-obsolete-platform-and-docs-scope-v1.json",
     "compatibility/f10/disposition-ledger/ledger.json",
    ],
   ]],
   [maintainedAuditRepairsRef,'main native ripple and migration audit repairs',[
    [
     'AGENTS.md',
     'compatibility/migrate-legacy-cli-artifact.json',
     'migration/README.md',
     'migration/dist/ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz',
     'migration/dist/package/bin/migrate-legacy.js',
     'scripts/migrate-cli-bundle/bin-template.js',
     'scripts/migrate-legacy-cli.mjs',
     'scripts/migration-transaction.mjs',
     'scripts/migration_transaction_admission.py',
     'tests/test_migration_transaction.py',
    ],
    ['tests/test_migration_transaction.py'],
    [
     'scripts/browser-required-probe.js',
     'scripts/ripple-delegation-lifetime-fixture.mjs',
     'tests/ripple_delegation_fixture_subject.mjs',
    ],
    [
     'compatibility/rc/main-browser-ripple-frame-startup-source-v1.json',
     'scripts/browser-zone-source-successor.mjs',
     'tests/browser_reference_independent_support.py',
    ],
    [
     'compatibility/f10/disposition-ledger/evidence/main-current-build-and-fixture-source-v1.json',
     'compatibility/f10/disposition-ledger/evidence/main-current-legacy-module-boundaries-source-v1.json',
     'compatibility/f10/disposition-ledger/evidence/main-current-runtime-audit-reader-references-v1.json',
     'compatibility/f10/disposition-ledger/evidence/main-current-table-and-sass-boundaries-source-v1.json',
     'compatibility/f10/disposition-ledger/ledger.json',
    ],
   ]],
   [maintainedArchiveTransportRef,'main archive transport and release seal identities',[
    [
     'scripts/archive_run_closure.py',
     'scripts/rc_acceptance.py',
     'scripts/seal-draft-run.mjs',
     'tests/test_archive_run_closure.py',
     'tests/test_rc_acceptance.py',
     'tests/test_rc_run_writer_and_sealer.py',
    ],
    [
     'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v33.json',
     'scripts/inventory-rc-acceptance-source-successor.mjs',
     'tests/inventory_rc_acceptance_successor_probe.mjs',
    ],
   ]],
   [maintainedFullSealFixtureRef,'main isolated full seal regression fixtures',[
    [
     'tests/test_rc_run_writer_and_sealer.py',
     'tests/typeahead_sealer_fixture.py',
    ],
   ]],
   [maintainedLazyMenuRef,'main lazy Menu historical release source evidence',null],
   [maintainedMenuReadersRef,'main current Menu readers and documentation evidence',null],
   [maintainedTypedAuditRef,'main current retained audit scope evidence',null],
   [maintainedBuildReviewRef,'main current retained build review references',null],
   [maintainedSassReadersRef,'main current Sass verification readers',null],
   [maintainedOrderedAggregateRef,'main current ordered aggregate Sass source',null],
   [maintainedAuthoredRosterRef,'main current authored dependency roster reader',null],
   [browserFaultWorkerLimitsRef,'main browser source worker limits',null],
   [dependencyLockRef,'main dependency lock and inherited table evidence',null],
   [rc0HelperOverlayRef,'main RC0 helper and Overlay inventory source',null],
   [ownerSourceDeadlinesRef,'main checker and browser source metadata deadlines',null],
   [inventoryOwnerRuntimeRef,'main inventory owner routing and helper transition',null],
   [inventoryGitLaunchRef,'main inventory source Git launch',null],
   [retainedHelperReadersRef,'main retained helper source reader transitions',null],
   [helperCiReadersRef,'main helper CI source reader transitions',null],
   [historicalDialogSelectA11yReadersRef,'main historical caller source reader transitions',null],
   [helperRuntimeBudgetReadersRef,'main helper runtime budget source reader transitions',null],
   [inventoryLedgerControlRef,'main inventory owner ledger diagnostic source',null],
   [retainedLocalTimeoutReadersRef,'main standalone retained phase timeout reader transitions',null],
   [browserCheckerOwnerReadersRef,'main browser and checker owner source reader transitions',null],
   [retainedAutocompleteLandscapeReadersRef,'main retained Autocomplete landscape source reader transitions',null],
   [retainedDispositionReadersRef,'main retained disposition source reader transitions',null],
   [migrationAnimationReexportReadersRef,'main migration animation re-export source reader transitions',null],
   [packageOutputReadersRef,'main package archive verification and draft output source',null],
   [cliArtifactIdentityReadersRef,'main canonical migration CLI archive source',null],
   [eligibleCheckerReadersRef,'main reviewed eligible dependency checker source history',null],
   [retainedStageProgramReadersRef,'main current retained stage program sources',null],
   [liveLedgerProjectionReadersRef,'main live ledger projection source history',null],
   [liveLedgerProbeReadersRef,'main live ledger owner probe source history',null],
   [packedLedgerRosterReadersRef,'main packed ledger roster reader source history',null],
   [rosterPlannerReadersRef,'main authored roster guard planner source history',null],
   [rosterComparisonReadersRef,'main current authored roster comparison source history',null],
   [retainedFrameComparisonReadersRef,'main retained historical ledger comparison source history',null],
   [cyphApiArtifactReadersRef,'main Cyph schematic API artifact source history',null],
   [retainedSelectionPackageOutputReadersRef,'main retained Selection package output source history',null],
   [browserOwnerReaderPreflightRef,'main browser owner reader preflight source history',null],
   [retainedValidationReadersRef,'main retained validation reader source history',null],
   [retainedSelectionJudgmentReadersRef,'main retained Selection judgment reader source history',null],
   [windowTableSsrReadersRef,'main Window Table SSR proof source history',null],
   [apiTokenIdentityReadersRef,'main packed API token identity source history',null],
   [crossSpawnLockRef,'main reviewed dependency lock and inherited table evidence',null],
   [crossSpawnRetainedContextRef,'main retained build context after the reviewed dependency update',null],
   [upstreamSourceReviewReadersRef,'main individually requalified audit proof source',null],
   [canonicalGitRelayReadersRef,'main canonical ledger Git relay source history',null],
   [releaseAuditReadersRef,'main product verification and release audit source history',null],
   [productVerificationStabilityRef,'main product verification archive and Chromium startup source history',null],
   [browserLauncherReadersRef,'main browser launcher reader source history',null],
   [browserFaultMemoryReadersRef,'main browser fault worker memory source history',null],
   [splitAuditEvidenceReadersRef,'main split audit and retained evidence source history',null],
   [karmaDependencyReadersRef,'main Karma dependency reader source history',null],
   [sourcePreflightReadOrderRef,'main source preflight read order',null],
   [karmaSourceReviewReadersRef,'main source reviews for the Karma dependency change',null],
   [npmPackOutputReadersRef,'main npm pack output compatibility source history',null],
   [retainedKarmaPackReadersRef,'main retained Karma and npm pack source history',null],
   [datepickerAuditStartupRef,'main Datepicker audit browser startup retry source history',null],
   [rcEvidenceSeparationRef,'main RC evidence separation source history',null],
   [sassAssertionReadersRef,'main parallel Sass assertion source history',null],
   [auditSourceContractsRef,'main upstream source fault audit source history',null],
   [auditCommandDocsRef,'main release audit command documentation source history',null],
   [runtimeCoordinatorReviewRef,'main retained runtime coordinator source history',null],
   [tableLockReaderRef,'main inherited Table lockfile source history',null],
   [hostedChromiumReaderRef,'main hosted Chromium sandbox source history',null],
   [hostedBrowserRuntimeReaderRef,'main hosted browser runtime source history',null],
   [hostedBrowserAuxiliaryReaderRef,'main hosted browser auxiliary source qualification',null],
   [pnpmBootstrapReaderRef,'main retained pnpm bootstrap source readers',null],
   [pnpmBootstrapTableReaderRef,'main retained Table pnpm bootstrap source readers',null],
   [hostedBrowserUpstreamReviewRef,'main hosted browser upstream review source history',null],
   [auditReportRetentionRef,'main audit report retention source history',null],
   [pseudoCheckboxMotionReaderRef,'main pseudo-checkbox motion source history',null],
   [auditRoutingTestRef,'main audit routing test source history',[['tests/test_source_contract_regression_gate.py']]],
   [releaseFixtureRef,'main release fixture and migration source history',null],
   [releaseCiRef,'main release helper CI source history',null],
   [releaseChecksRef,'main release browser and source regression history',null],
  ];
  const mainSourceFrames=new Map([
   [maintainedLazyMenuRef,['dd76d9bfb55a6e1d11f26742352ffdcb32b55e3e','cd3caf7ec32b28445119edccbc427c318cb62150',417]],
   [maintainedMenuReadersRef,['c4a9fe854a4f009a619df1d3fa96e0eced511540','21b3a736a957ed94b1f5ebdb5c63d06e0038d293',420]],
   [maintainedTypedAuditRef,['973b70af989d521fa5ba629a172abcd54f24b733','d7402faad7c217c60af4c05b8960913c97db783d',421]],
   [maintainedBuildReviewRef,['37ac8149da07a0e4ac793c3c66619eee4eb230e8','349e3f4a40ac1c4817892d5d704b58058a3ebfde',421]],
   [maintainedSassReadersRef,['31754ab49113041c6f572af4f0c17d109e14f035','5b6bdef3183739f7d9b979a37010b9bd3a49fb72',422]],
   [maintainedOrderedAggregateRef,['35a61c5fcd8b2e39fb486956b1b2e3087e53c8d7','763540a676aae691424edb0cfb6f5544ed9847b4',422]],
   [maintainedAuthoredRosterRef,['83a6ffab9865e15f8c74975902559cf934090f32','927157d23d6cdc0dc61cf895a2c18fb01b6783c7',422]],
   [browserFaultWorkerLimitsRef,['36887b4661100b603e61bd8274ba78dd891b4a8f','0277fa6f70cb6fd5e68cd3d58b8ab094f8a63221',422]],
   [dependencyLockRef,['90f8cc250c3fa44e0ad8747dc79b934096d894ef','92c2bead72e64f3295f9a81f69a81e224aa0ed02',422]],
   [rc0HelperOverlayRef,['28a7fcba398464bc6bcb762e13e0d6d9bdfb0e96','75e7af5c42b33a6cdbe78b458114e4c537a23482',423]],
   [ownerSourceDeadlinesRef,['02bab791bf8e361b30b9cc385636fbdbfd93b04d','f4c1abd16e692c9baa6019f21e07846b4d6f67fb',423]],
   [inventoryOwnerRuntimeRef,['7efe0636d612bf418a90a2e89fbb6c36853b1852','c6f1f337fa1bf06b03efcaa9a2f2999f9be8b989',424]],
   [inventoryGitLaunchRef,['9d1953c935299ecc6b9f64c3d1fd76e58e0d207a','ec1d34a576e0e38628612dd8ad3801f530ed430a',425]],
   [retainedHelperReadersRef,['c192ceed4040eb36fe433daf9d6a3c511c895a55','aacb9e887a841fd9fd4480916d16757309802643',430]],
   [helperCiReadersRef,['94d842ad2b53c3899048c6a35bd8db163a76d777','6ee7304a57cb180567d006e2094a166d20c58eaa',433]],
   [historicalDialogSelectA11yReadersRef,['5d53a885936b5840582891b9f13ed961ef390f1f','1a774b5aa752f8c05d9a30bf4bf115d62abaeabd',433]],
   [helperRuntimeBudgetReadersRef,['8ab6fc6870420dc551930143a42f4df0fdab0e85','2d0c283c175353d5ce30deadab1decf66a6b7a7b',436]],
   [inventoryLedgerControlRef,['2f50ae00cca1227025d6b46733fcb3022e5a2931','3d44fefbf3291827b9fcda3c63bb5afa97fa72f8',436]],
   [retainedLocalTimeoutReadersRef,['b94f0ba6c20ebd4e7550b39fd7a914a0691ad4bb','bb7142d212cf9b9853cfa415fa55b34ff6ec28d6',438]],
   [browserCheckerOwnerReadersRef,['261d82a0aee9a2bf86df2e80f27497f0097444b1','4df4fb6c3138088b30140cd19c38c2c54007cbeb',443]],
   [retainedAutocompleteLandscapeReadersRef,['31417b228009ae6f7eaa4275624355489fb8f0db','a208e58e297eafd5cc7ae28c9df60c8d8f733c8f',443]],
   [retainedDispositionReadersRef,['cad4384d31a8f61938056ca7bf574f3a340d8ab7','14c526064ce7f3325a4c20e576fa34870811df1f',443]],
   [migrationAnimationReexportReadersRef,['81674571484ee31409454b5329ad01a9369ac755','9ce21974286660e94fb3bd55dabe9d31ddac3fea',443]],
   [packageOutputReadersRef,['6c4aead3ae40ee2b09d0c846f18c1b6b9824dcda','1d8e8d384c445e498f8b522802c19ffcba648e0c',448]],
   [cliArtifactIdentityReadersRef,['49ae840cec39cb33cb2d7915c07824ec16e0b5df','7481db2ca53f7aab36fdf11266f014434711a5dd',448]],
   [eligibleCheckerReadersRef,['0b4908a8ff781a26a9139017ea8322b7ccb74144','c880ca4d79fd24f51ad2014c098b5c7c5b967e2a',448]],
   [retainedStageProgramReadersRef,['62cc6ff716c2942b0930bd73a848507ce28d2439','ffccb1f7483eb9647c889ee054bcba7d5bfd1fe7',449]],
   [liveLedgerProjectionReadersRef,['184451b64af5d12746b8d6d66681b1ba4adb8b68','3bd5730afa71a1f1af0fbe493ea10cac432c24ce',449]],
   [liveLedgerProbeReadersRef,['169bdf6a0d87c28e4f3eae98b539f08f697a9d70','159f9b58e9778d72c069cee4681dfa62773780f6',449]],
   [packedLedgerRosterReadersRef,['07dbfec67774179b6724d1390673b5a40ae208c4','4f9fe4402ae05ca7d000243d2334897da6dfe010',449]],
   [rosterPlannerReadersRef,['31b4b1797c6f3596e732b16e332370059be7f4bd','e2c32744afbda6f65756a7ee4a1d087ef53dc5bc',449]],
   [rosterComparisonReadersRef,['62cb4401566a26049093bc20891e282050e35c97','0f8e95e72252ab74a3c6eb2cd85186d0f21833d2',449]],
   [retainedFrameComparisonReadersRef,['2882579baebded230daf4311fbce49b3fc1ce498','6e27938d6b65a3b5298c5938e773db3c7e988a53',449]],
   [cyphApiArtifactReadersRef,['84d38a760f6a64a1adf58c73210da2ba9f03a10a','d8635dae244a56cf65d2e87d0b2bbcd9a60b1284',449]],
   [retainedSelectionPackageOutputReadersRef,['f6262858d8569a4ac9f055fb68a8945a78ecd4b1','c1bbe3a7feed9a8182c5621db90558f601e32717',449]],
   [browserOwnerReaderPreflightRef,['e8ccd6e9b2cb79387248c91c9729f5aa96823a30','47ca68411e3e8900d51b1076e83217af22664b38',449]],
   [retainedValidationReadersRef,['bac135e392fecd8c77f116b11319ba845f9a2801','2628d832ada39b93334bfddac9ad0d2d0426950c',450]],
   [retainedSelectionJudgmentReadersRef,['0e82e20b3c10146d71aacfbce56ac80171be97be','4dac5317870c23214d1047d50066540bdd6ff428',450]],
   [windowTableSsrReadersRef,['e4067aa5062bc9a91f374c9c6623580056ea05fb','5818592c9605ab872a39a195a09ab23d9eb3a601',450]],
   [apiTokenIdentityReadersRef,['575fd523a813990a5e8a6185d87c1886e2f2f0bc','136ad352db17808e7e154bdab3b0659eebfadd7a',450]],
   [crossSpawnLockRef,['05aa6c4293474cdf3b85dae774b566d169d78c9f','d780eec7b2fc4933e97d86836408ab65fb09b7c8',450]],
   [crossSpawnRetainedContextRef,['99983e39142ab1846ebcc1a09f89acb351a5ef93','8d9433c667656f734ec77f8a58cb6d8d1bc2e455',451]],
   [upstreamSourceReviewReadersRef,['cc113784417d6042e21b5da408b311713abbbe2b','1de56be6dc5d55661bd7695ef9a4bdaa5a9a5085',451]],
   [canonicalGitRelayReadersRef,['de0f7e104bc44bf54cc06fa9e026cac8ad0fdafc','169c804a000d7a09e64c84c78263462dfc1b85d6',451]],
   [releaseAuditReadersRef,['b3ae1d195e7b6c476acdb27c2b1aec8305f7ffc2','89602a23cc697c1966be6adcc28dafafc3c60b5b',451]],
   [productVerificationStabilityRef,['55c31905d4f3e7880b8b1399305fb90a01754658','aadd8f90b1b87379ca1b263712fa0e2f1f5c320d',451]],
   [browserLauncherReadersRef,['d01dc3dfde69869d74945ce6b2c0bd33601212bb','3a759dc7c0c062d105b674cca0d33a0d2fbfe7f4',451]],
   [browserFaultMemoryReadersRef,['db610f0089bc06094bc594f1e8ead5837e66b525','2552ef0dc1500772b04873af85e05b1c82089655',451]],
   [splitAuditEvidenceReadersRef,['15f50ff1dbf85a2facb64c1357c177adf0ba532e','fc4237c6efb092f05180b8a3e41358278b15a2a0',453]],
   [karmaDependencyReadersRef,['a11316aea9918f7d343299a13147f6d3327b013a','4ae5667a3b9519a96d3e5725241fafd6302acbfd',453]],
   [sourcePreflightReadOrderRef,['beea9bc4b18adc4c23a3b5cb83b51dc32baa0036','280e47a9b864837f1042d920512740354189fc4e',453]],
   [karmaSourceReviewReadersRef,['73b42c8e5bf9f986af3ac2919df0e44078db52fe','45a854e1e1648164ca6a00ce4633e5d21813abf9',453]],
   [npmPackOutputReadersRef,['0d80304d97fbecba04567f54fda9275d8fee7ac9','d083abdf54c724544866b51f38ee4d1f16e9bb77',453]],
   [retainedKarmaPackReadersRef,['8ba82baed963cc7eae6a30ff052d9f80928aba17','544a2d395f5ed882ae1af103a08827e33bf95573',453]],
   [datepickerAuditStartupRef,['4181ee122d5518051a1be9ae055b9f39e13bff46','6560a04a4148d598d9e02ef3d909bef0c6577263',453]],
   [rcEvidenceSeparationRef,['3986617c6d19b4c7ba81b1399019f8fbd8d4787d','9008809970cb40f3a0a2aabed6a7ecb254f3ba34',453]],
   [sassAssertionReadersRef,['2ab7d3ae9478148e8ad44fa8227529328a20b608','7a60a2aa2abd1a119db4206f77b181df778a6f83',453]],
   [auditSourceContractsRef,['13faa6f46fae472c72dd1502cfa78e19cb09197c','d68e2ffe997b7214d9cdd2c5a5a99322e016fa4a',453]],
   [auditCommandDocsRef,['474595dd12c7abcdf90e2b8c57f978180f8a698a','6e256f77eebd522acfcc6f82c5738b37d5ce6fbe',453]],
   [runtimeCoordinatorReviewRef,['aea75a55b27a1c5583a393c2c53bef0571b88069','0f1b7e996a18d74979dee93fc02ddaad496dea60',453]],
   [tableLockReaderRef,['1ed6158c69868b2738f0b228476d98d553df4801','d05a1c07f28fcf574707a859eea87ef12a652ba6',453]],
   [hostedChromiumReaderRef,['7a58d056a0154c6f024cd344d123724f0e815157','1e8b7778288570835698c8060fe366e83d831401',455]],
   [hostedBrowserRuntimeReaderRef,['deab32dd4fd15af8c4dc4cd2a1c974ff02a51940','c806177f4db21014208a652b0dae039e61957bdd',462]],
   [hostedBrowserAuxiliaryReaderRef,['f99b001005035b691eca526a890f00bc839a02cc','612906db29216234daeca0c3efa84fcdd19bcd09',462]],
   [pnpmBootstrapReaderRef,['87ac0205e07bfb55a4faafab1ad198aec3aace52','93c887ba220717e1a2686b4e8b385d9b47f134b2',463]],
   [pnpmBootstrapTableReaderRef,['0bdcb230752d54a9cadd085742855f6d5d6ca84c','0ef90f60b9e133580ffdd0cc9a3b9649fddd5bd0',463]],
   [hostedBrowserUpstreamReviewRef,['bc93d291907fa154b454d39a869c6b3a78e93386','85808912b3a8f817dbebaeb6a7bac2f6d25ab83a',463]],
   [auditReportRetentionRef,['59821247d685af39e3f8633e072aa7e5891d26a9','82f09fa7eac9fbb8daa17e46417be18fa74f68fe',463]],
   [pseudoCheckboxMotionReaderRef,['394f8408f8304751f5f797e7e799550955597c60','426a432f2020e504af4da6d8eaf60119b8ce3ee2',463]],
   [releaseFixtureRef,['f35c17a7922990cd0190a406b620cb61e791e210','4566e96cbc32fb22b56a02a6328663f2341ff79f',463]],
   [releaseCiRef,['2783f849cd3e8666271a554ab5c0200f508a9032','89bd0b841d9b8aaa1d4c3e20d99dd6b0fe4a76da',463]],
   [releaseChecksRef,['83bfed870023eb1e3b6ad3689e0d1a923423c590','b3b5b470dfd2672bde8aaa6250c0ffa42151db1d',463]],
  ]);
  const additions=new Set([

   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v33.json',
   'compatibility/rc/main-browser-ripple-frame-startup-source-v1.json',
   'tests/material16_source_reference.py',
   'tests/retained_source_checkout.py',
   'tests/autocomplete_selection_state_fixture_imports.mjs',
   'compatibility/rc/main-retained-selection-metadata-context-v2.json',
   'compatibility/rc/main-retained-selection-metadata-context-v3.json',
   'compatibility/rc/main-retained-landscape-current-prototype-v2.json.gz',
   'compatibility/rc/main-retained-selection-metadata-context-v4.json',
   'compatibility/rc/main-retained-selection-metadata-context-v5.json',
   'tests/upstream/autocomplete-empty-selection-retained-source.mjs',
   'compatibility/rc/a11y-caller-current-source-continuation-main-v4.json',
   'compatibility/rc/a11y-caller-public-types-current-main-v4.json',
   'compatibility/rc/a11y-caller-current-source-review-main-v4.json',
   'compatibility/rc/a11y-caller-runtime-current-main-v4.json',
   'compatibility/rc/component-config-caller-current-main-v4.json',
   'compatibility/rc/component-config-caller-public-types-main-live-v4.json',
   'compatibility/rc/component-config-caller-public-runtime-main-live-v4.json',
   'compatibility/f10/authored-use-reviews/component-config-callers-current-main-v4.json',
   'compatibility/rc/component-config-caller-owned-main-live-v4.json',
   'compatibility/f10/disposition-ledger/evidence/main-retained-typography-and-test-scope-review-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-retained-radio-table-stepper-review-v1.json',
   'tests/sass_private_card_fixture.py','tests/sass_private_card_original.json',
   'scripts/source-reader-preflight.mjs',
   'compatibility/rc/main-current-live-audit-select-guard-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-cdk-spec-scope-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-bootstrap-current-fixture-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-material-spec-scope-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-cdk-scroll-bidi-and-tooltip-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-owned-form-field-original-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-historical-runtime-roster-v4.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-cdk-viewport-native-boundary-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-sort-focused-disable-rc0-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-tree-and-typeahead-review-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-key-manager-signals-current-v2.json',
   'scripts/input-inherited-native-run.mjs',
   'testing/input-inherited/assertions.mjs',
   'testing/input-inherited/consumer.mjs',
   'compatibility/f10/disposition-ledger/evidence/main-input-inherited-current-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-audit-proof-bindings-v1.json',
   'compatibility/rc/window-table-ssr-inherited-scope-main-v2.json',
   'scripts/upstream-input-inherited-evidence.mjs',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v31.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v32.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v30.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-overlay-initialization-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v7.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v29.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-peer-implementation-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-overlay-configuration-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-datepicker-navigation-and-forms-current-v1.json',
   'compatibility/rc/datepicker-inherited-original-patches/29a8a2fddcc67ac82fbc9c6d744959945f5ae139.diff',
   'compatibility/rc/datepicker-inherited-original-patches/3665b433ea3c30c0ad612ee717cde67d5b73e103.diff',
   'compatibility/rc/datepicker-inherited-original-patches/4cc5880d42eacf4d0793e2f84d925f4b7cabd29e.diff',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v28.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-announcement-and-identity-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-datepicker-header-labels-current-v1.json',
   'compatibility/rc/datepicker-inherited-original-patches/8010c7cde8e05661a978023dfd3c8c01a2861f97.diff',
   'compatibility/rc/datepicker-inherited-original-patches/9c018d16fd0f7cf0c9fe64fc8e398ba38a3d6926.diff',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v27.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-legacy-interaction-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-overlay-lifecycle-current-v2.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v26.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-table-scheduler-and-icon-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-form-initialization-and-focus-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-theme-system-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-overlay-module-and-native-scroll-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v6.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v25.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-native-date-and-document-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-typed-harness-and-tab-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-peer-service-provider-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-datepicker-and-motion-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-table-virtual-assembly-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v5.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v24.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-combobox-modal-and-dialog-focus-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-table-fixed-layout-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-standalone-and-outline-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-peer-factory-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-superseded-overlay-placement-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v5.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v23.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-component-initialization-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v4.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v22.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-companion-widget-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-table-and-sass-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v2.json',
   'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v3.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v21.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v20.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-legacy-module-boundaries-source-v1.json',
   'compatibility/rc/main-current-radio-after-sort-frozen-roster-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-chip-lifecycle-native-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-sass-token-migration-source-v1.json',
   'compatibility/f10/authored-use-reviews/radio-after-sort-readme-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v2.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v18.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-companion-and-owned-theme-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-initialization-and-dialog-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-overlay-motion-and-core-style-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-id-and-constructor-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-m2-system-token-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-style-and-token-boundaries-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-components-and-theme-boundaries-source-v1.json',
   'testing/peer-interactive-styles/input-wheel.mjs',
   'compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v3.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v19.json',
   'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v4.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v17.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-ripple-tabs-and-form-field-geometry-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-tab-and-menu-lifecycle-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-owned-lifecycle-and-attributes-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-table-viewport-opt-out-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-table-virtual-scroll-scope-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-panel-offset-and-input-search-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v3.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v16.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-owned-style-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-build-and-modern-chip-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-form-descriptions-and-modal-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v3.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v15.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-small-typed-and-style-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-retained-aria-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-forms-portal-select-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-window-table-ssr-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-select-packed-modal-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-dialog-select-overlay-source-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-owned-package-boundaries-v2.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-menu-contextual-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-select-dialog-contextual-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-autocomplete-contextual-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-ripple-replay-audit-reader-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-runtime-audit-reader-references-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-content-observer-sort-checker-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-input-chip-tooltip-and-accordion-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-autocomplete-and-select-fixture-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-historical-fixture-decisions-v2.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-retained-mixed-fixture-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-peer-async-and-overlay-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-example-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-retained-navigation-scheduler-boundaries-v1.json',
   'compatibility/rc/sort-focused-disable-main-rc0-exception.json',
   'scripts/sort-focused-disable-release-exception.mjs',
   'tests/sort-focused-disable-release-exception.test.mjs',
   'scripts/sort-focused-disable-native-run.mjs',
   'scripts/upstream-sort-focused-disable-evidence.mjs',
   'testing/sort-focused-disable/consumer.mjs',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v14.json',
   'compatibility/rc/main-bootstrap-current-reviewed-source-bindings-v1.json',
   'tests/bootstrap_current_source_binding_probe.mjs',
   'compatibility/rc/datepicker-inherited-original-patches/b9fedfe9f900111d749262b2e25cc2fff8aac01f.diff',
   'compatibility/rc/datepicker-inherited-original-patches/e8d009fe9a888ec6c1a61cc3dae69b2eaa239cd5.diff',
   'compatibility/rc/datepicker-inherited-original-patches/f15a9395a89b00b74a973f65f3c323d56462879a.diff',
   'compatibility/f10/disposition-ledger/evidence/main-datepicker-accessibility-current-v1.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v13.json',
   'compatibility/f10/disposition-ledger/evidence/main-companion-documentation-and-package-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-retired-platform-portal-and-peer-menu-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-nonretained-companion-spec-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-ordinary-select-package-boundary-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-nonretained-peer-spec-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-obsolete-platform-and-docs-scope-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1-select-current-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2-select-current-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1-collections-checker-v1-select-generated-progress-current-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2-collections-progress-csp-v1-select-generated-progress-current-v1.json',
   ...apiDialogInertAdditions,...selectModalAdditions,selectModalAuthoredReview,selectModalSourceReview,radioReadmeReview,
   selectModalFrozenRoster,
   'compatibility/f10/disposition-ledger/evidence/main-current-owned-input-and-form-field-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-unowned-peer-scheduler-source-v1.json',
   'compatibility/rc/packed-upstream-source-chip-lifecycle-main-current-v4.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-retained-historical-roster-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-core-sass-legacy-boundaries-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-retained-wrapper-source-v1.json',
   'compatibility/rc/main-current-slider-source-continuation-v4.json',
   'compatibility/rc/main-retained-chip-exclusion-reports-v5.json',
   'compatibility/rc/main-retained-modern-chip-source-v5.json',
   trackByReview,trackByReadmeReview,tableDataSourceReview,
   ...currentRuntimeReviews,
   ...peerCollectionsAdditions,peerCollectionsReadersRef.path,
   ...runtimeToolReviews,
   'compatibility/rc/main-retained-chip-exclusion-reports-v4.json','compatibility/rc/main-retained-modern-chip-source-v4.json',
   'compatibility/rc/main-current-slider-source-continuation-v3.json',
   'compatibility/f10/disposition-ledger/evidence/main-overlay-lifecycle-current-v1.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v11.json',
   'scripts/overlay-lifecycle-native-run.mjs','scripts/upstream-overlay-lifecycle-evidence.mjs',
   'testing/overlay-inherited/lifecycle-assertions.mjs','testing/overlay-inherited/lifecycle-consumer.mjs',
   'compatibility/rc/main-current-dialog-inert-sass-source-v1.json',
   'compatibility/rc/main-current-dialog-inert-sass-programs-v1.json',
   'scripts/dialog-focus-finite-source-v7.mjs', 'scripts/dialog_focus_finite_source_successor_v7.py',
   'compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v2.json',
   'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v2.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v10.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v9.json',
   'compatibility/f10/authored-use-reviews/dialog-inert-focus-current-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-peer-interactive-styles-current-v1.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v8.json',
   'scripts/peer-interactive-style-native-run.mjs',
   'scripts/upstream-peer-interactive-style-evidence.mjs', 'testing/peer-interactive-styles/consumer.ts',
   'testing/peer-interactive-styles/contracts.mjs', 'testing/peer-interactive-styles/observe.mjs',
   'testing/peer-interactive-styles/theme.scss',
   'compatibility/f10/disposition-ledger/evidence/main-datepicker-touch-styles-current-v1.json',
   'compatibility/rc/datepicker-inherited-original-patches/9a247a8da23f2c9d5ed03c68d21659f814ae29c6.diff',
   'compatibility/rc/datepicker-inherited-original-patches/bc7b351a4fd9354553411f5ca1f95acb7d93ec0b.diff',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v7.json',
   'compatibility/f10/disposition-ledger/evidence/main-table-sticky-layout-current-v1.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v6.json',
   'scripts/table-sticky-layout-native-run.mjs', 'scripts/upstream-table-sticky-layout-evidence.mjs',
   'testing/table-sticky-layout/assertions.mjs', 'testing/table-sticky-layout/consumer.mjs',
   'compatibility/rc/main-current-datepicker-tree-readers-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-tree-roving-focus-current-v1.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v5.json',
   'scripts/tree-roving-focus-native-run.mjs', 'scripts/upstream-tree-roving-focus-evidence.mjs',
   'testing/tree-roving-focus/assertions.mjs', 'testing/tree-roving-focus/consumer.mjs','compatibility/rc/main-current-dialog-historical-sass-source-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-focus-traps-current-v1.json',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v4.json',
   'scripts/focus-traps-native-run.mjs','scripts/upstream-focus-traps-evidence.mjs',
   'testing/focus-traps/assertions.mjs','testing/focus-traps/consumer.mjs',
   'compatibility/rc/parent-inventory-rc-acceptance-finite-successor-v3.json',
   'compatibility/f10/disposition-ledger/evidence/main-key-manager-signals-current-v1.json',
   'scripts/key-manager-native-run.mjs',
   'scripts/upstream-key-manager-signals-evidence.mjs',
   'testing/key-manager-inherited/assertions.mjs',
   'testing/key-manager-inherited/consumer.mjs',
   'testing/key-manager-inherited/public-types.mts',
   'compatibility/f10/disposition-ledger/evidence/main-table-cell-roles-current-v1.json',
   'scripts/table-cell-roles-native-run.mjs',
   'scripts/upstream-table-cell-roles-evidence.mjs',
   'testing/table-cell-roles/assertions.mjs',
   'testing/table-cell-roles/consumer.mjs',
   'compatibility/f10/disposition-ledger/evidence/main-table-cell-role-v1/1fe1f69303780c11c07ff84313f5fdc10440d55b.json',
   'compatibility/f10/disposition-ledger/evidence/main-portal-lifecycle-current-v1.json',
   'scripts/portal-lifecycle-native-run.mjs',
   'scripts/upstream-portal-lifecycle-evidence.mjs',
   'testing/portal-inherited/lifecycle-assertions.mjs',
   'testing/portal-inherited/lifecycle-consumer.mjs',
   'compatibility/f10/disposition-ledger/evidence/main-overlay-structure-current-v1.json',
   'scripts/overlay-structure-native-run.mjs',
   'scripts/upstream-overlay-structure-evidence.mjs',
   'testing/overlay-inherited/structure-assertions.mjs',
   'testing/overlay-inherited/structure-consumer.mjs',
   'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/20ac2b2bd8bf551c6efccd149c21280df18cc31b.json',
   'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/28f2763f96427239514b03a87ad6543c7bf1ce98.json',
   'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/3f7d2778fb0cae09a49802102ad6c994984ddb93.json',
   'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/7bb0a82a434c40d01a0d1aa35bcddaa3f725eccb.json',
   'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/9a96db32338dc13407b58ebb29de0a67db34cc52.json',
   'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/b77d37aa7034e335bae2a6329c86b07dc2576261.json',
   'compatibility/f10/disposition-ledger/evidence/main-native-theme-scope-v1/f6e85844a0f5c033763b30276bf5525e8330417a.json',
   'compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/4d0719a6a0d0472ee1729750100167d9941b1641.json',
   'compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/99b33120e774768467120b77703ee4fb9d98d411.json',
   'compatibility/f10/disposition-ledger/evidence/main-paginator-public-contracts-v1/f2cf22987220ac087c665524708fd95f5da15119.json',
   'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/4697d8e18046540ed7b632bc8c94c74d980d7e02.json',
   'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/4f518f9fffd1c85cddef9d573ae7bbda4981f7cb.json',
   'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/556bcc3b0ff85bc47fe3727ae90a66b8c6f25348.json',
   'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/8b2b944c88c59e58618c30d4722f154972debac4.json',
   'compatibility/f10/disposition-ledger/evidence/main-tab-list-public-contracts-v1/a028b5d8421f1e0094381f30c37f8ec3c02e2c46.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/203c1737eb6853c2e1b92afc8ed5f2756d5484de.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/2fabce590f1d6ab2e8773207c906e13d8fa806f1.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/3dfe50aefeb3561b1992d186302db9af380aab07.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/458a17ba4680cc4ed90965f2a71f655699f2bc11.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/4d67427cef1442f2c66feb821a2f2cf20a01001b.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/55b7ba0814863765f42e079dd72ba0313087fc3e.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/623030b50df52162e4a5c931b6d12226c44a4897.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/6d27e0405150855dc5027ebccf356951af2f7c6f.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/8b821cbe346885ab128293aa93811e12884e8605.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/918b6254385ef35c6d95621f6c0c04f294974710.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/951f37e6564c5d0701acdad992b0e0ca23b99882.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-sass-token-scope-v1/ea76df6040bf648679d2e2d91608b29ad10deb55.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/0eb901277742e23a0528342252051b8e007a7615.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/4620df14f77d807fe444a11045e61e8de28b4c9b.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/4fa46bccc99e33096d245334b26818edbd6423c3.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/a44b34794b129ba127206f7cf74c7c0a8a54be88.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-motion-scope-v1/eb8e998c6967a29a09531771f908c7fc3fcffaae.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/777d1d295aaa8bc6e47a7c76e8fe9246ed30db2e.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/b9d4048c5ff14bbad260fff5e635785233d9c294.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/c5213fd3ef4202e9a6896be0f9202bbba78bde6b.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/d2836227bac16debda752c60e770478b20741eb0.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-chip-style-scope-v1/d6aed804460d4b75082d7d04e051f2cae9b4f8f6.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/59c8bb9a14c61c3932d6701994366f05ef719a91.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/6b2f03be33ed0b2fc3329a14217f18e7a8590b31.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/8fb5b6b413f7a80d41d3052b7c4703451767d1f1.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/a6582b51082955cec4c61f04d1407ff02c749c88.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/d27f79357786e6d0b67d3895cb6e79135954ac11.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-button-style-scope-v1/f67ffa5c0f3c45ca4ce1661b8be6356dd615feed.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/867cee73273760c10945af16257e457945068668.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/8eae1621b8eb389bac4d702c85a8620d4e3d12ff.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/9d48ab30d8f3a8a39aedce56cac100724258089b.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-widget-scope-v1/a2906ddf36de4897b839df46941e59f3c0e0d727.json',
   'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/29a9ee69fbbaf16bf359b646055cbd60e538d177.json',
   'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/7555b772fe5b954e652c163347a1bdfe9df2ee54.json',
   'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/af065e8fe892e55a9ac0f9f747df003351f7ebf4.json',
   'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/d06d969c8c8abbb23f4dfda77cb329730583686a.json',
   'compatibility/f10/disposition-ledger/evidence/main-build-and-initializer-scope-v1/eb4e07d8a84fd16e26fdb81a63154ae0e29a01ea.json',
   'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/2259c7b4c7810eacbaaeafff116faa6f0fa47ea3.json',
   'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/232b9fc59535c5f04aaf16e07589e593395df4c1.json',
   'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/3d89dfc3e9db1bc3acf168e517611ec2ac4ef121.json',
   'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/65c9b5ec76982cdb16cd92c17a9d7c747549760c.json',
   'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/6bdd8ae09748821e2050daeab1318b08d7f3c92a.json',
   'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/7d25138f580193f3cf0e09ef2d35659466750a75.json',
   'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/814ff1a25a5cb0bfeead32903ea8a23c70bf50da.json',
   'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/a7fce5e2c39110dca64ed5f9d68f145308d4d990.json',
   'compatibility/f10/disposition-ledger/evidence/main-retired-animations-and-overlay-docs-v1/f7da3f2eb42705a3ff4297bea95d0cda3c78e6f8.json',
   'compatibility/f10/disposition-ledger/evidence/main-portal-retired-aliases-v1/03c5d34dbd684a37a608cf9d33e20c293163919c.json',
   'compatibility/f10/disposition-ledger/evidence/main-portal-retired-aliases-v1/11599f808f823b38e7c3eca99fb5bbf1b48ad922.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-tab-completion-behavior-v2.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-historical-runtime-roster-v3.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-owned-style-behavior-v2.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-packed-behavior-source-v2.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v2.json',
   'compatibility/rc/main-retained-chip-exclusion-reports-v3.json',
   'compatibility/rc/main-retained-modern-chip-source-v3.json',
   'compatibility/rc/packed-upstream-source-chip-lifecycle-main-current-v3.json',
   'compatibility/rc/main-current-slider-source-continuation-v2.json',
   'compatibility/rc/packed-upstream-source-slider-destroy-main-current-v3.json',
   'compatibility/rc/packed-upstream-source-slider-input-main-current-v3.json',
   'compatibility/rc/main-current-authored-role-review-source-v1.json',
   'compatibility/rc/current-inventory-historical-repair-source-v9.json',
   'compatibility/rc/historical-repair-a11y-caller-current-source-v3.json',
   'compatibility/rc/main-current-dialog-density-source-v1.json',
   'tests/browser-required-chromium-transport.mjs',
   'compatibility/rc/main-browser-chromium-transport-source-v1.json',
   'compatibility/rc/main-browser-release-session-source-v1.json',
   'compatibility/rc/qualification/api-package-documentation-v1.json','scripts/api-package-documentation-image.mjs',
   'compatibility/rc/current-main-form-field-label-lifetime-source-v1.json',
   'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-1.gz',
   'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-2.gz',
   'compatibility/rc/qualification/api-form-field-label-lifetime-v1/prior-3.gz',
   'compatibility/rc/qualification/api-form-field-label-lifetime-v1/transition.json',
   'scripts/api-form-field-label-lifetime-image.mjs',
   'compatibility/rc/current-main-form-field-label-lifetime-input-spec-v1.json',
   'compatibility/rc/historical-repair-form-field-label-lifetime-retirement-source-v1.json',
   'compatibility/rc/current-inventory-historical-repair-source-v8.json',
   'compatibility/rc/main-sass-form-field-label-current-runtime-source-v1.json',
   'compatibility/rc/main-current-retained-and-sass-programs-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-current-peer-fixture-contexts-v1.json',
   'compatibility/rc/datepicker-range-end-main-rc0-exception.json',
   'scripts/datepicker-range-end-release-exception.mjs',
   'tests/datepicker-range-end-release-exception.test.mjs',
   'compatibility/f10/disposition-ledger/evidence/main-current-registered-runtime-bindings-v1.json',
   'compatibility/f10/disposition-ledger/evidence/main-legacy-dialog-aria-disabled-v1.json',
   'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-1.gz',
   'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-2.gz',
   'compatibility/rc/qualification/api-dialog-close-aria-v1/prior-3.gz',
   'compatibility/rc/qualification/api-dialog-close-aria-v1/transition.json',
   'scripts/api-dialog-close-aria-image.mjs',
   'compatibility/f10/authored-use-reviews/main-current-dialog-form-field-radio-v1.json',
   'compatibility/rc/main-current-authored-use-roster-source-v1.json']);
  const env={PATH:process.env.PATH,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};
  const git=(...args)=>runGit(['--no-replace-objects',...args],{cwd:root,env,encoding:'utf8'}).trim();
  const frames=new Map();
  let previousRef, previousTip;
  for(const [ref,role,paths] of packets){
   const packet=JSON.parse(member(ref));
   assert.equal(packet.schema_version,1);
   assert.equal(packet.role,role);
   if(ref===formOwnerRef){
    assert.match(packet.matrix_js_entrypoint_sha256,/^[0-9a-f]{64}$/);
    formMatrixEntrypointSha=packet.matrix_js_entrypoint_sha256;
   }
   if(ref===formHistoricalRef){
    assert.match(packet.matrix_js_entrypoint_sha256,/^[0-9a-f]{64}$/);
    assert.match(packet.inventory_js_entrypoint_sha256,/^[0-9a-f]{64}$/);
    assert.ok(Number.isSafeInteger(packet.inventory_bound_inputs));
    formMatrixEntrypointSha=packet.matrix_js_entrypoint_sha256;
    formInventoryOwner={sha256:packet.inventory_js_entrypoint_sha256, bound:packet.inventory_bound_inputs};
   }
   if(ref===chipMatrixReadersRef || ref===dialogHistoricalRef || ref===historicalMatrixRef || ref===selectModalSourceRef || ref===retainedAuditOwnersRef){
    assert.match(packet.matrix_js_entrypoint_sha256,/^[0-9a-f]{64}$/);
    formMatrixEntrypointSha=packet.matrix_js_entrypoint_sha256;
   }
   if([retainedCurrentToolsRef,packedSassInventoryRef,rulesInventoryRef,chipMatrixReadersRef,
    dialogBidiInventoryRef,authoredInventoryRef,dialogHistoricalRef,dialogDensityRef,retainedProductRef,
    dialogConsolidationRef,historicalInventoryRef,overlayInventoryOwnerRef,portalInventoryOwnerRef,
    tableCellRoleInventoryOwnerRef,keyManagerSignalsOwnerRef,focusTrapsOwnerRef,datepickerTreeOwnerRef,tableStickyLayoutOwnerRef,datepickerTouchStylesOwnerRef,peerInteractiveStyleOwnerRef,
    dialogInertFocusOwnerRef,inertSassInventoryRef,overlayLifecycleInventoryRef,retainedBuildFrameReadersRef,
    sassDialogAuthoredReadersRef,peerCollectionsInventoryRef,selectModalSourceRef,selectModalRosterOwnerRef,retainedRosterOwnerRef,selectSassGateOwnerRef,datepickerAccessibilityOwnerRef,liveAuditOwnerRef,currentSortInventoryRef,
    currentInheritedFixtureInventoryRef,currentSassCoordinatorFixturesRef,retainedAuditOwnersRef,maintainedInventoryRef,maintainedF9InventoryRef].includes(ref)){
    assert.match(packet.inventory_js_entrypoint_sha256,/^[0-9a-f]{64}$/);
    assert.ok(Number.isSafeInteger(packet.inventory_bound_inputs));
    formInventoryOwner={sha256:packet.inventory_js_entrypoint_sha256,bound:packet.inventory_bound_inputs};
   }
   if(ref===currentRadioSortInventoryOwnerRef){
    formInventoryOwner={sha256:'ebb0aa6055f0e3f4ca505c35ccdb746a9421e7e7ba5d10f6a021dc742bd258cf', bound:405};
   }
   assert.equal(packet.line,'main');
   assert.equal(packet.source_scope_only,true);
   assert.equal(packet.artifact_or_audit_admission_granted,false);
   assert.deepEqual(packet.previous,previousRef);
   const mainSource=mainSourceFrames.get(ref);
   if(mainSource){
    const [base,tip,bound]=mainSource;
    assert.equal(packet.source_base,base);
    assert.equal(packet.source_tip,tip);
    assert.equal(packet.steps[0].parent,packet.source_base);
    assert.deepEqual(packet.steps.map(step=>step.commit),
     git('rev-list','--first-parent','--reverse',packet.source_base+'..'+packet.source_tip).split('\n'));
    assert.match(packet.matrix_js_entrypoint_sha256,/^[0-9a-f]{64}$/);
    assert.match(packet.inventory_js_entrypoint_sha256,/^[0-9a-f]{64}$/);
    assert.equal(packet.inventory_bound_inputs,bound);
    formMatrixEntrypointSha=packet.matrix_js_entrypoint_sha256;
    formInventoryOwner={sha256:packet.inventory_js_entrypoint_sha256,bound:packet.inventory_bound_inputs};
   }else assert.deepEqual(packet.steps.map(step=>step.updates.map(row=>row.path)),paths);
   let preceding=packet.steps[0].parent;
   if(previousTip)git('merge-base','--is-ancestor',previousTip,preceding);
   for(const {parent,commit,updates} of packet.steps){
    assert.equal(parent,preceding);
    assert.equal(git('rev-list','--parents','-n','1',commit),commit+' '+parent);
    git('merge-base','--is-ancestor',commit,'HEAD');
    assert.deepEqual(git('diff','--name-only','--no-renames',parent,commit).split('\n'),updates.map(row=>row.path));
    for(const {path,before,after} of updates){
     assert.equal(after.path,path);
     const source=gitImages(root,[{commit,path},...(before===null?[]:[{commit:parent,path}])]);
     const current=source.get(commit+':'+path);
     matches(current,after);
     const frame=frames.get(path);
     if(before===null){
      assert.ok((mainSource||additions.has(path))&&!frame);
      assert.equal(git('ls-tree','--name-only',parent,'--',path),'');
      frames.set(path,{before,after,current,base:parent,commits:[commit],comparisons:new Map()});
     }else{
      assert.equal(before.path,path);
      assert.ok(!additions.has(path)||frame);
      const old=source.get(parent+':'+path);
      matches(old,before);
      if(frame){
       assert.deepEqual(before,frame.after);
       assert.ok(equalBytes(old,frame.current));
       if(frame.before===null){frame.before=before;frame.old=old;}
       frame.comparisons.set(before.sha256,{ref:before,bytes:old,commit:parent});
       frame.commits.push(commit);
       frame.after=after;
       frame.current=current;
      }else{
       frames.set(path,{before,after,old,current,base:parent,commits:[commit],
        comparisons:new Map([[before.sha256,{ref:before,bytes:old,commit:parent}]])});
      }
     }
    }
    preceding=commit;
   }
   previousTip=preceding;
   previousRef=ref;
  }
  const privateNpmRefreshHelpers=[
   {path:'scripts/eligible-dependency-checker-source.mjs',
    sha256:'bf6d08a2b40f1326e4b112107931b1573c59a37504faf60dfec9feec1ea0cdc2',bytes:13758},
   {path:'scripts/eligible_dependency_checker_source.py',
    sha256:'c2cf855c575f79a548a93a8c98cc03db793a8f9f442e50afa8f96af3b153d1a3',bytes:13442},
  ];
  for(const ref of privateNpmRefreshHelpers) member(ref);
  const refreshHelperPaths=privateNpmRefreshHelpers.map(ref=>ref.path);
  {
   // The replay verifier and its own registry cannot pin their final reader
   // commit in advance. Rebuild the two permitted images from its actual tree.
   const replayBase='4b839bf8e59c334894afb70bfa1b7b2ffa994170';
   const registry='compatibility/rc/historical-source-replay-inputs.json';
   const verifier='scripts/historical-source-replay.mjs';
   const replayPaths=[registry,verifier];
   const readerPaths=['scripts/current-sass-tool-references.mjs','scripts/current_sass_tool_references.py'];
   const replayHistory=git('log','--format=%H','--reverse',replayBase+'..HEAD','--',...replayPaths).split('\n');
   assert.equal(replayHistory.length,5);
   const [seal,nextSeal,latestSeal,controlSeal,roleSeal]=replayHistory;
   assert.equal(controlSeal,'665d4f2b3f907b9a94508c5bdce253afa9a22751');
   assert.equal(latestSeal,'656409dc465f24ab15d09149ddf6480b78b25254');
   assert.equal(nextSeal,'287aa5020412942c526cd8098c924b84caccd3b2');
   assert.equal(seal,'7632899715a8cf2a49b1c7a3c82485961fcd9513');
   assert.match(seal,/^[0-9a-f]{40}$/);
   const reader=git('rev-parse',seal+'^');
   for(const [parent,commit,paths] of [[replayBase,reader,readerPaths],[reader,seal,replayPaths]]){
    assert.equal(git('rev-list','--parents','-n','1',commit),commit+' '+parent);
    assert.deepEqual(git('diff','--name-only','--no-renames',parent,commit).split('\n'),paths);
   }
   const replayBlob=(commit,path)=>gitImages(root,[{commit,path}]).get(commit+':'+path);
   const listing=runGit(['--no-replace-objects','ls-tree','-rz',reader],{cwd:root,env,maxBuffer:16*1024*1024});
   const digest=raw=>createHash('sha256').update(raw).digest('hex');
   const originalRegistry=replayBlob(replayBase,registry);
   const data=JSON.parse(originalRegistry);
   assert.equal(data.current_frame.commit,git('rev-parse',replayBase+'^'));
   data.current_frame={commit:reader,tree:git('rev-parse',reader+'^{tree}'),
    tree_listing_sha256:digest(listing),members:listing.reduce((n,b)=>n+(b===0),0)};
   const updatedRegistry=Buffer.from(JSON.stringify(data,null,2)+'\n');
   const program=replayBlob(replayBase,verifier).toString();
   assert.equal(program.split(digest(originalRegistry)).length,2);
   const updatedProgram=Buffer.from(program.replace(digest(originalRegistry),digest(updatedRegistry)));
   const replayUpdates=new Map([[registry,updatedRegistry],[verifier,updatedProgram]]);
   for(const [path,updated] of replayUpdates){
    const frame=frames.get(path);
    assert.ok(frame);
    assert.ok(equalBytes(frame.current,replayBlob(git('rev-parse',replayBase+'^'),path)));
    assert.ok(equalBytes(updated,replayBlob(seal,path)));
    for(const [commit,parent,current] of [[replayBase,git('rev-parse',replayBase+'^'),replayBlob(replayBase,path)],[seal,reader,updated]]){
     frame.comparisons.set(frame.after.sha256,{ref:frame.after,bytes:frame.current,commit:parent});
     frame.after={path,sha256:digest(current),bytes:current.length};
     frame.current=current;
     frame.commits.push(commit);
    }
   }

   // Preserve the earlier replay. The new reader pair has exactly one
   // intervening commit for the two source owners.
   const owners='82d732f268b9b287f9e7c5246fe0f448b9bf0e6c';
   const ownerPaths=['scripts/current-authored-roster-source.mjs','scripts/tabs-finite-source-successor.mjs'];
   const nextReader=git('rev-parse',nextSeal+'^');
   for(const [parent,commit,paths] of [[seal,owners,ownerPaths],[owners,nextReader,readerPaths],[nextReader,nextSeal,replayPaths]]){
    assert.equal(git('rev-list','--parents','-n','1',commit),commit+' '+parent);
    assert.deepEqual(git('diff','--name-only','--no-renames',parent,commit).split('\n'),paths);
   }
   const nextListing=runGit(['--no-replace-objects','ls-tree','-rz',nextReader],{cwd:root,env,maxBuffer:16*1024*1024});
   data.current_frame={commit:nextReader,tree:git('rev-parse',nextReader+'^{tree}'),
    tree_listing_sha256:digest(nextListing),members:nextListing.reduce((n,b)=>n+(b===0),0)};
   const nextRegistry=Buffer.from(JSON.stringify(data,null,2)+'\n');
   const nextProgram=Buffer.from(updatedProgram.toString().replace(digest(updatedRegistry),digest(nextRegistry)));
   for(const [path,parent,commit,current] of [
    ...ownerPaths.map(path=>[path,seal,owners,replayBlob(owners,path)]),
    [registry,nextReader,nextSeal,nextRegistry],[verifier,nextReader,nextSeal,nextProgram],
   ]){
    const old=replayBlob(parent,path);
    assert.ok(equalBytes(current,replayBlob(commit,path)));
    const before={path,sha256:digest(old),bytes:old.length};
    const frame=frames.get(path)??{before,base:parent,old,current:old,after:before,commits:[],comparisons:new Map()};
    assert.deepEqual(frame.after,before);
    assert.ok(equalBytes(old,frame.current));
    frame.comparisons.set(before.sha256,{ref:before,bytes:old,commit:parent});
    frame.after={path,sha256:digest(current),bytes:current.length};
    frame.current=current;
    frame.commits.push(commit);
    frames.set(path,frame);
   }

   // Bind the complete reviewed series by its terminal commit. Rebuild
   // the two self-referential replay files from the subsequent reader tree.
   const reviewed='7cc9a84219a5b1ace74bba13aa856683c6f34417';
   const latestReader=git('rev-parse',latestSeal+'^');
   git('merge-base','--is-ancestor',nextSeal,reviewed);
   for(const [parent,commit,paths] of [[reviewed,latestReader,readerPaths],[latestReader,latestSeal,replayPaths]]){
    assert.equal(git('rev-list','--parents','-n','1',commit),commit+' '+parent);
    assert.deepEqual(git('diff','--name-only','--no-renames',parent,commit).split('\n'),paths);
   }
   const latestListing=runGit(['--no-replace-objects','ls-tree','-rz',latestReader],{cwd:root,env,maxBuffer:16*1024*1024});
   data.current_frame={commit:latestReader,tree:git('rev-parse',latestReader+'^{tree}'),
    tree_listing_sha256:digest(latestListing),members:latestListing.reduce((n,b)=>n+(b===0),0)};
   const latestRegistry=Buffer.from(JSON.stringify(data,null,2)+'\n');
   const latestProgram=Buffer.from(nextProgram.toString().replace(digest(nextRegistry),digest(latestRegistry)));
   function extend(path,parent,commit,current){
    const old=replayBlob(parent,path);
    const before={path,sha256:digest(old),bytes:old.length};
    const frame=frames.get(path)??{before,base:parent,old,current:old,after:before,commits:[],comparisons:new Map()};
    assert.deepEqual(frame.after,before);
    assert.ok(equalBytes(old,frame.current));
    assert.ok(equalBytes(current,replayBlob(commit,path)));
    frame.comparisons.set(before.sha256,{ref:before,bytes:old,commit:parent});
    frame.after={path,sha256:digest(current),bytes:current.length};
    frame.current=current;
    frame.commits.push(commit);
    frames.set(path,frame);
   }
   for(const path of [
    'scripts/retained-selection-metadata-context.mjs','scripts/retained-landscape-program-source.mjs',
    'scripts/prepare-bidi-physical-epoch.mjs','tests/test_prepare_bidi_physical_epoch.py','scripts/api-pseudo-checkbox-motion-image.mjs',
    'scripts/current-inventory-source-subject.mjs','scripts/authored-use-inventory.mjs',
    'scripts/migrate-cli-bundle/bin-template.js','scripts/migrate-cli-bundle/package-README.md',
    'scripts/migrate-legacy-cli.mjs',
    'compatibility/migrate-legacy-cli-artifact.json',
    'migration/dist/ngx-compat-material-legacy-migrate-cli-22.0.0-rc.0.tgz',
    'migration/dist/package/README.md',
    'migration/dist/package/bin/migrate-legacy.js',
    'migration/dist/package/lib/sass-rewrite.js',
    'migration/dist/package/lib/ts-rewrite.js',
    'projects/ngx-material-legacy/schematics/migrate-legacy/sass-rewrite.js',
    'projects/ngx-material-legacy/schematics/migrate-legacy/ts-rewrite.js',
   ]){
    const revisions=git('log','--format=%H','--reverse',nextSeal+'..'+reviewed,'--',path).split('\n');
    for(const revision of revisions)extend(path,git('rev-parse',revision+'^'),revision,replayBlob(revision,path));
   }
   extend(registry,latestReader,latestSeal,latestRegistry);
   extend(verifier,latestReader,latestSeal,latestProgram);

   // Keep the pointer fixture, spec inventory and replay reader histories distinct.
   const controls='4eace4747dd2edb8b27850b95bbdec6cd905800b';
   const controlReader=git('rev-parse',controlSeal+'^');
   git('merge-base','--is-ancestor',latestSeal,controls);
   for(const [parent,commit,paths] of [[controls,controlReader,readerPaths],[controlReader,controlSeal,replayPaths]]){
    assert.equal(git('rev-list','--parents','-n','1',commit),commit+' '+parent);
    assert.deepEqual(git('diff','--name-only','--no-renames',parent,commit).split('\n'),paths);
   }
   const controlListing=runGit(['--no-replace-objects','ls-tree','-rz',controlReader],{cwd:root,env,maxBuffer:16*1024*1024});
   data.current_frame={commit:controlReader,tree:git('rev-parse',controlReader+'^{tree}'),
    tree_listing_sha256:digest(controlListing),members:controlListing.reduce((n,b)=>n+(b===0),0)};
   const controlRegistry=Buffer.from(JSON.stringify(data,null,2)+'\n');
   const controlProgram=Buffer.from(latestProgram.toString().replace(digest(latestRegistry),digest(controlRegistry)));
   const pointer='152933131bee03f84830a420c47b05bc455378f1';
   const pointerPaths=[
    'scripts/browser-pointer-input.mjs',
    'scripts/browser-required-cells.mjs',
    'scripts/browser-required-probe.js',
    'scripts/browser-webkit-session.py',
    'scripts/ripple-delegation-lifetime-fixture.mjs',
    'tests/browser_pointer_input_probe.mjs',
    'tests/ripple_delegation_fixture_subject.mjs',
   ];
   git('merge-base','--is-ancestor',pointer,controls);
   assert.deepEqual(git('diff','--name-only','--no-renames',pointer+'^',pointer).split('\n'),pointerPaths);
   for(const path of pointerPaths)extend(path,git('rev-parse',pointer+'^'),pointer,replayBlob(pointer,path));
   const inventoryPath='testing/legacy-runner/historical-inventory.json';
   assert.equal(git('diff','--name-only','--no-renames','3b5181d9dfeed26fd6c89494351d33e6d718aaf3'+'^','3b5181d9dfeed26fd6c89494351d33e6d718aaf3'),inventoryPath);
   extend(inventoryPath,git('rev-parse','3b5181d9dfeed26fd6c89494351d33e6d718aaf3'+'^'),'3b5181d9dfeed26fd6c89494351d33e6d718aaf3',replayBlob('3b5181d9dfeed26fd6c89494351d33e6d718aaf3',inventoryPath));
   // Advance the existing source frames through the reviewed component series.
   for(const path of [
    'projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts',
    'projects/ngx-material-legacy/legacy-autocomplete/internal/after-legacy-render.ts',
    'projects/ngx-material-legacy/legacy-form-field/form-field.ts',
    'projects/ngx-material-legacy/legacy-menu/menu.html',
    'projects/ngx-material-legacy/legacy-menu/menu.spec.ts',
    'projects/ngx-material-legacy/legacy-tabs/internal/tab-body-base.ts',
    'projects/ngx-material-legacy/legacy-tabs/tab-group.spec.ts',
    'projects/ngx-material-legacy/styles/button/_fab-theme.scss',
    'projects/ngx-material-legacy/styles/chips/_chips-theme.scss',
    'projects/ngx-material-legacy/styles/dialog/_dialog-theme.scss',
    'projects/ngx-material-legacy/styles/list/_list-theme.scss',
    'projects/ngx-material-legacy/styles/menu/_menu-theme.scss',
    'projects/ngx-material-legacy/styles/slider/_slider-theme.scss',
    'projects/ngx-material-legacy/styles/tabs/_tabs-theme.scss',
    'projects/ngx-material-legacy/styles/tooltip/_tooltip-theme.scss',
    'compatibility/rc/matrices/full-verify.json',
    'scripts/api-form-field-label-lifetime-image.mjs',
    'scripts/autocomplete-current-spec-source-successor.mjs',
    'scripts/browser-reference-source.mjs',
    'scripts/current-historical-spec-inventory.mjs',
    'scripts/current-inventory-source-subject.mjs',
    'scripts/current-main-form-field-peer-state-source.mjs',
    'scripts/current-sass-source.mjs',
    'scripts/current-sass-spinner-snack-contract.mjs',
    'scripts/current-tool-matrix-source.mjs',
    'scripts/current_main_form_field_peer_state_source.py',
    'scripts/current_sass_source.py',
    'scripts/current_sass_spinner_snack_admission.py',
    'scripts/current_tool_matrix_source.py',
    'scripts/form-field-retired-use.mjs',
    'scripts/historical-contract-repair-source.mjs',
    'scripts/historical-repair-live-source-successor.mjs',
    'scripts/hosted-browser-runtime-source.mjs',
    'scripts/inventory-reference-proposal.mjs',
    'scripts/main-density-native-owner-v2.mjs',
    'scripts/main-density-resource-owner-v2.mjs',
    'scripts/prepare-bidi-physical-epoch.mjs',
    'scripts/sass-ordinary-card-gate.mjs',
    'scripts/sass-ordinary-control-gate.mjs',
    'scripts/sass-ordinary-density-gate.mjs',
    'scripts/sass-private-card-gate.mjs',
    'scripts/sass-spinner-snack-gate-integration.mjs',
    'scripts/sass_ordinary_card_gate.py',
    'scripts/sass_ordinary_control_gate.py',
    'scripts/sass_ordinary_density_gate.py',
    'scripts/sass_private_card_gate.py',
    'scripts/sass_spinner_snack_gate_integration.py',
    'scripts/select-dialog-finite-source-v8.mjs',
    'scripts/select-program-transition-source-v2.mjs',
    'scripts/select_dialog_finite_source_successor_v8.py',
    'scripts/select_program_transition_source_v2.py',
    'scripts/tooltip-material16-routing-epoch.mjs',
    'tests/current_sass_focus_source_probe.mjs',
    'tests/select_dialog_source_v8_test.mjs',
    'tests/stepper_form_field_source_probe.mjs',
    'tests/test_current_sass_source.py',
    'tests/test_select_dialog_python_v8.py',
    'tests/test_stepper_form_field_source.py',
   ]){
    if(path.startsWith('projects/')&&!frames.has(path)&&path!=='projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts')continue;
    const revisions=git('log','--format=%H','--reverse',latestSeal+'..'+controls,'--',path).split('\n');
    for(const revision of revisions)extend(path,git('rev-parse',revision+'^'),revision,replayBlob(revision,path));
   }
   extend(registry,controlReader,controlSeal,controlRegistry);
   extend(verifier,controlReader,controlSeal,controlProgram);
   // Reconstruct the next replay frame and each reviewed implementation change.
   const roleBase='99eeef41e91163190e7a8192075e7885224df572';
   const roleReader=git('rev-parse',roleSeal+'^');
   git('merge-base','--is-ancestor',controlSeal,roleBase);
   for(const [parent,commit,paths] of [[roleBase,roleReader,readerPaths],[roleReader,roleSeal,replayPaths]]){
    assert.equal(git('rev-list','--parents','-n','1',commit),commit+' '+parent);
    assert.deepEqual(git('diff','--name-only','--no-renames',parent,commit).split('\n'),paths);
   }
   const roleListing=runGit(['--no-replace-objects','ls-tree','-rz',roleReader],{cwd:root,env,maxBuffer:16*1024*1024});
   data.current_frame={commit:roleReader,tree:git('rev-parse',roleReader+'^{tree}'),
    tree_listing_sha256:digest(roleListing),members:roleListing.reduce((n,b)=>n+(b===0),0)};
   const roleRegistry=Buffer.from(JSON.stringify(data,null,2)+'\n');
   const roleProgram=Buffer.from(controlProgram.toString().replace(digest(controlRegistry),digest(roleRegistry)));
   for (const [path, commit] of [
    ['scripts/api-attribute-mode-partition.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-attribute-owned-mode-successor.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-combined-token-signatures.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-direct-owned-mode-context.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-focus-portal-combined-image.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-form-field-peer-state-image.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-full-combined-viewport-successor.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-menu-artifact.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-paginator-tabbody-combined-successor.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-paginator-tabbody-contract.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-pseudo-checkbox-motion-image.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-tab-header-context.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-tab-portal-context.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/api-tablink-combined-viewport-successor.mjs', 'ed99136ec94f0d33fd5e8be3937caef674f86fba'],
    ['scripts/browser-zone-source-successor.mjs', 'ee1900d6c6bcccb754cb835d60cde37c07687a42'],
    ['scripts/current-inventory-source-subject.mjs', 'a7ff310d7c6693b7af06459caabc5695d9689cd7'],
    ['scripts/current-inventory-source-subject.mjs', 'bb574e79e18b98eff3490f8577e1e2604852a5ca'],
    ['scripts/rc-verify.py', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'],
    ['scripts/retained-current-context-identity.mjs', 'a7ff310d7c6693b7af06459caabc5695d9689cd7'],
    ['scripts/retained-selection-metadata-context.mjs', 'a7ff310d7c6693b7af06459caabc5695d9689cd7'],
    ['scripts/sass-aggregate-source-successor-v2.mjs', '32ffb867e5fe2bbac867d6e97b33e3f132122914'],
    ['scripts/sass-api-inventory.mjs', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'],
    ['scripts/sass-mixin-arguments.mjs', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'],
    ['scripts/sass-ordered-aggregate-contract.mjs', '32ffb867e5fe2bbac867d6e97b33e3f132122914'],
    ['scripts/sass-ordered-button-source-guard.mjs', '32ffb867e5fe2bbac867d6e97b33e3f132122914'],
    ['scripts/sass-ordered-button-source-guard.mjs', 'e452e6385ec16eb81e133dcf7de4f369448dbe6b'],
    ['scripts/sass-ordinary-density-gate.mjs', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'],
    ['scripts/sass-seal.mjs', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'],
    ['scripts/sass-spinner-snack-gate-integration.mjs', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'],
    ['scripts/sass-strong-focus-infrastructure.mjs', '99eeef41e91163190e7a8192075e7885224df572'],
    ['scripts/sass_mixin_argument_admission.py', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'],
    ['scripts/sass_ordered_aggregate_admission.py', '32ffb867e5fe2bbac867d6e97b33e3f132122914'],
    ['scripts/sass_ordered_button_source_guard.py', '32ffb867e5fe2bbac867d6e97b33e3f132122914'],
    ['scripts/sass_ordered_button_source_guard.py', 'e452e6385ec16eb81e133dcf7de4f369448dbe6b'],
    ['scripts/sass_ordinary_density_gate.py', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'],
    ['scripts/sass_spinner_snack_gate_integration.py', '2ad778d0b3f6b5a2330f959f86074e34ce6b2142'],
    ['scripts/sass_strong_focus_infrastructure.py', '99eeef41e91163190e7a8192075e7885224df572'],
    ['tests/browser_reference_independent_support.py', 'ee1900d6c6bcccb754cb835d60cde37c07687a42'],
   ]) {
    extend(path,git('rev-parse',commit+'^'),commit,replayBlob(commit,path));
   }
   extend(registry,roleReader,roleSeal,roleRegistry);
   extend(verifier,roleReader,roleSeal,roleProgram);
  }
  for(const [path,frame] of frames){
   const observed=git('log','--format=%H','--reverse',frame.base+'..HEAD','--',path).split('\n');
   if([checkerPath,'chainman.toml','pnpm-lock.yaml','pnpm-workspace.yaml',...refreshHelperPaths].includes(path) &&
      observed.length>frame.commits.length){
    assert.deepEqual(observed.slice(0,frame.commits.length),frame.commits);
    const commits=observed.slice(frame.commits.length);
    const blob=(commit,path)=>gitImages(root,[{commit,path}]).get(commit+':'+path);
    let images,parents;
    if(path===checkerPath){
     const verified=eligibleDependencyCheckerSource({git,blob,previous:frame.current,commits});
     ({images,parents}=verified);
     if(verified.callerProof)member(verified.callerProof);
     if(verified.pnpmProof)member(verified.pnpmProof);
    }else if(refreshHelperPaths.includes(path)){
     const transitions=[
      ['4836a15e5db7413e8438796e3b51e6579561445b','700abb1c4977452467948e65d36dd1cf18195700',
       ['scripts/current-sass-tool-references.mjs','scripts/current_sass_tool_references.py',
        ...refreshHelperPaths,'scripts/historical-source-replay.mjs']],
      ['5a1129918fec917e9b5a7ad026179c65c23a46d4','a78531d19fd676dfd11adba4d6b7585f36f6d57d',
       [...refreshHelperPaths,'scripts/historical-source-replay.mjs']],
     ];
     assert.deepEqual(commits,transitions.map(([commit])=>commit));
     let previous=frame.current;
     images=[];
     parents=[];
     for(const [commit,parent,paths] of transitions){
      assert.equal(git('rev-list','--parents','-n','1',commit),commit+' '+parent);
      assert.deepEqual(git('diff','--name-only','--no-renames',parent,commit).split('\n'),paths);
      assert.ok(equalBytes(blob(parent,path),previous));
      previous=blob(commit,path);
      images.push(previous);
      parents.push(parent);
     }
     const ref=privateNpmRefreshHelpers.find(ref=>ref.path===path);
     assert.ok(equalBytes(previous,member(ref)));
    }else{
     const bootstrapCommit=path==='pnpm-lock.yaml'?pnpmBootstrap?.commit:undefined;
     assert.equal(commits.length,bootstrapCommit?2:1);
     const [commit]=commits;
     const verified=path==='chainman.toml'?
      karmaPatchBindingSource({git,blob,previous:frame.current,commit}):
      karmaDependencySource({git,blob,path,previous:frame.current,commit});
     member(verified.patch);
     images=[verified.setup??verified.current];
     parents=[git('rev-parse',commit+'^')];
     if(bootstrapCommit){
      assert.equal(commits[1],bootstrapCommit);
      const bootstrapParent=git('rev-parse',bootstrapCommit+'^');
      assert.ok(equalBytes(blob(bootstrapParent,path),images[0]));
      const bootstrapLock=blob(bootstrapCommit,path);
      matches(bootstrapLock,pnpmBootstrap.inputs.get(path));
      images.push(bootstrapLock);
      parents.push(bootstrapParent);
     }
    }
    for(const [i,current] of images.entries()){
     frame.comparisons.set(frame.after.sha256,{ref:frame.after,bytes:frame.current,commit:parents[i]});
     frame.after={path,sha256:createHash('sha256').update(current).digest('hex'),bytes:current.length};
     frame.current=current;
    }
    frame.commits=observed;
   }
   assert.deepEqual(observed,frame.commits,'unregistered verifier source history: '+path);
   assert.ok(equalBytes(read(path),frame.current),'unregistered verifier source bytes: '+path);
   if(frame.before!==null)verifierSassReaders.set(path,frame);
  }
 }
 const loadBrowserReaders=()=>{
  const packet=JSON.parse(member({path:'compatibility/rc/main-browser-fixture-reader-continuation-v1.json',
   sha256:'a293f5539eda3f03c815daf673668d801b0a19351411ba7abab74520ee8a6c92',bytes:2887}));
  assert.equal(packet.role,'main-current-browser-fixture-reader-continuation');
  const {parent,commit,updates}=packet;
  const env={PATH:process.env.PATH,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};
  const git=(...args)=>runGit(['--no-replace-objects',...args],{cwd:root,env,encoding:'utf8'}).trim();
  git('merge-base','--is-ancestor',parent,commit);
  git('merge-base','--is-ancestor',commit,'HEAD');
  const source=gitImages(root,updates.flatMap(({before,after})=>[{commit:parent,path:before.path},{commit,path:after.path}]));
  for(const {before,after,commits} of updates){
   const path=before.path;
   assert.equal(path,after.path);
   assert.deepEqual(git('log','--format=%H','--reverse',parent+'..'+toolHistoryEnd(path),'--',path).split('\n'),commits);
   const old=source.get(parent+':'+path),current=source.get(commit+':'+path);
   matches(old,before);matches(current,after);
   assert.ok(equalBytes(member(after),current));
   browserReaders.set(path,{before,after,old,current});
  }
 };
 const activePlanner=line==='main'?CURRENT_GUARD_PLAN:GUARD_PLAN;
 const assertPlanner=()=>{
  assert.equal(composeCanonicalSourceGuards,loadedComposeCanonicalSourceGuards,'changed current tool guard planner');
  assert.equal(hash(functionToString.call(loadedComposeCanonicalSourceGuards)),GUARD_PLAN_FUNCTION_SHA256,'unauthenticated current tool guard planner');
  const raw=readEvidenceMember(root,activePlanner.path);matches(raw,activePlanner);
  if(line==='main'){assert.ok(Object.isFrozen(planner.canonicalSourceGuardPlanLoadedImage));assert.deepEqual(planner.canonicalSourceGuardPlanLoadedImage,activePlanner);}
 };
 // Authenticate the loaded planner and its physical image before caller reads.
 assertPlanner();
 if(line==='main'){
  assert.ok(equalBytes(read(packagePath),packageImage),'package line changed during planner selection');
  loadBrowserReaders();
  const frame = JSON.parse(member({
   path: 'compatibility/rc/main-retained-build-current-source-frame-v1.json', sha256: '9d256b483695cbaac27f6f9fe4397419b5ebe85d262b087b51060f001d246169', bytes: 9428,
  }));
  assert.equal(frame.schema_version, 1);
  assert.equal(frame.role, 'main-retained-build-current-source-frame');
  assert.equal(frame.line, line);
  assert.equal(frame.source_only, true);
  const {source_parent: parent, source_commit: commit} = frame;
  const env = {PATH: process.env.PATH, GIT_NO_LAZY_FETCH: '1',
   GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0'};
  const git = (...args) => runGit(['--no-replace-objects', ...args],
   {cwd: root, env, encoding: 'utf8'}).trim();
  git('merge-base', '--is-ancestor', parent, commit);
  git('merge-base', '--is-ancestor', commit, 'HEAD');
  assert.equal(git('rev-parse', commit + '^{tree}'), frame.source_tree);
  buildInputPaths.push(...['.node-version', '.npm-version', 'package.json', 'toolchain-lock.json']);
  const images = gitImages(root, buildInputPaths.flatMap(path => [
   {commit: parent, path}, {commit, path},
  ]));
  for (const path of buildInputPaths) {
   const rows = frame.transitions.filter(row => row.path === path);
   assert.equal(rows.length, 1);
   const [row] = rows;
   const before = reference(path, images.get(parent + ':' + path));
   let after = reference(path, images.get(commit + ':' + path));
   assert.deepEqual(before, {path: row.before.path, sha256: row.before.sha256, bytes: row.before.bytes});
   assert.deepEqual(after, {path: row.after.path, sha256: row.after.sha256, bytes: row.after.bytes});
   const old = images.get(parent + ':' + path);
   let current = images.get(commit + ':' + path), commits = row.commits;
   const prospective = pnpmBootstrap?.inputs.get(path);
   if (prospective) {
    const revision = pnpmBootstrap.commit, previous = git('rev-parse',revision+'^');
    const pair = gitImages(root,[{commit:previous,path},{commit:revision,path}]);
    assert.ok(equalBytes(pair.get(previous+':'+path),current));
    bootstrapComparisons.set(path, {ref:after,raw:current});
    current = pair.get(revision+':'+path);
    after = prospective;
    matches(current,after);
    commits = [...commits,revision];
   }
   assert.deepEqual(git('log', '--format=%H', '--reverse', parent + '..HEAD', '--', path).split('\n'), commits);
   assert.ok(equalBytes(read(path), current));
   assert.equal(terminalSassReaders.has(path), false);
   terminalSassReaders.set(path, {before, after, old, current, base: parent, commits});
  }
 }
 let plannerBefore;
 if(line==='main'){
  const plan=JSON.parse(member(PLANNER_PACKET));assert.equal(plan.schema_version,1);assert.equal(plan.role,'current-tool-planner-source-successor');assert.equal(plan.source_parent,PLANNER_PARENT);assert.equal(plan.source_commit,PLANNER_COMMIT);assert.equal(plan.historical_programs_executed,false);assert.deepEqual(plan.before,GUARD_PLAN);assert.deepEqual(plan.after,CURRENT_GUARD_PLAN);
  const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
  assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',PLANNER_COMMIT],{cwd:root,env,encoding:'utf8'}).trim(),PLANNER_COMMIT+' '+PLANNER_PARENT);
  const images=gitImages(root,[{commit:PLANNER_PARENT,path:GUARD_PLAN.path},{commit:PLANNER_COMMIT,path:GUARD_PLAN.path}]);plannerBefore=images.get(PLANNER_PARENT+':'+GUARD_PLAN.path);matches(plannerBefore,GUARD_PLAN);const after=edited(plannerBefore,plan.edits);matches(after,CURRENT_GUARD_PLAN);assert.ok(equalBytes(after,images.get(PLANNER_COMMIT+':'+GUARD_PLAN.path)));assert.ok(equalBytes(member(CURRENT_GUARD_PLAN),after));assertPlanner();
 }
 assert.ok(equalBytes(read(SELF),image));
 const successorRef = {path: INPUTS, sha256: INPUTS_SHA};
 const successorRaw = member(successorRef);
 const successor = JSON.parse(successorRaw);
 const mainV4 = line === 'main' ? JSON.parse(member(V4_INPUTS)) : undefined;
 if (mainV4) assert.deepEqual(mainV4.previous_epoch, {...successorRef, bytes: successorRaw.length});
 assert.equal(successor.schema_version,3);assert.equal(successor.role,'finite-current-sass-tool-reference-successor');
 assert.deepEqual(successor.previous_epoch,V2_INPUTS);assert.deepEqual(successor.product_paths,[]);
 assert.equal(successor.historical_programs_executed,false);assert.equal(successor.historical_reports_rewritten,0);assert.equal(successor.artifact_or_audit_admission_granted,false);
 const raw=member(V2_INPUTS),packet=JSON.parse(raw);
 assert.equal(packet.schema_version,2);assert.equal(packet.role,'finite-current-sass-tool-reference-successor');
 assert.deepEqual(packet.previous_epoch,PREVIOUS_INPUTS);const previousRaw=member(PREVIOUS_INPUTS),previous=JSON.parse(previousRaw);
 assert.equal(previous.schema_version,1);assert.equal(previous.role,packet.role);
 assert.deepEqual(packet.product_paths,[]);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.historical_reports_rewritten,0);assert.equal(packet.artifact_or_audit_admission_granted,false);
 assert.ok(equalBytes(read(packagePath),packageImage),'package line changed');
 let matrixOwner;const domainOverlays=new Map(),tooltipPrograms=new Map(),lateResourcePrograms=new Map(),retainedTestBefore=new Map(),inspectionPrograms=new Map(),stagePrograms=new Map(),retainedStageBefore=new Map(),guardTestPrograms=new Map(),checkerComparisonPrograms=new Map(),checkerOwnerBefore=new Map(),checkerContextPrograms=new Map(),checkerContextBefore=new Map(),browserOwnerPrograms=new Map(),independentPrograms=new Map(),coldPrograms=new Map();
 let bidiOwner,bidiInventory,bidiChecker,bidiHelper,specInventoryMatrix,formFieldPeer;
 const formFieldPrograms=new Map();
 const sassReaderFollowups = new Map();
 const sassToolCurrent = new Map();
  const selectLayoutImages = new Map();
 const inventorySupportCurrent = new Map();
 const routingToolCurrent = new Map();
 if(line==='main'){
  bidiOwner=JSON.parse(member({path:'compatibility/rc/main-bidi-current-inventory-owner-source-v2.json',sha256:'33979b1cbf7f7fcf86004ac808d79960d263b91e16e99df948119d8528642daa',bytes:14334}));assert.equal(bidiOwner.schema_version,1);assert.equal(bidiOwner.role,'main-bidi-current-inventory-owner-source-successor');assert.equal(bidiOwner.source_scope_only,true);assert.equal(bidiOwner.historical_programs_executed,false);assert.equal(bidiOwner.artifact_or_audit_admission_granted,false);assert.equal(bidiOwner.g11_claim,'not-passed');assert.equal(bidiOwner.source_base,'39192f29e224da08cc0f883401208fc8ac88d7c9');assert.equal(bidiOwner.before.path,'scripts/current-inventory-source-subject.mjs');assert.equal(bidiOwner.after.path,bidiOwner.before.path);const ownerEnv={PATH:process.env.PATH,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};runGit(['--no-replace-objects','merge-base','--is-ancestor',bidiOwner.source_base,'HEAD'],{cwd:root,env:ownerEnv});const ownerOld=gitImages(root,[{commit:bidiOwner.source_base,path:bidiOwner.before.path}]).get(bidiOwner.source_base+':'+bidiOwner.before.path);matches(ownerOld,bidiOwner.before);const ownerNew=edited(ownerOld,bidiOwner.edits);matches(ownerNew,bidiOwner.after);const owner38=JSON.parse(member({path:'compatibility/rc/current-inventory-frozen-38-owner-source-v1.json',sha256:'453ba175383681f16a03a568039a298da916c79bd6b20b7a3592e90a68220aad',bytes:7908}));assert.equal(owner38.schema_version,1);assert.equal(owner38.role,'current-inventory-frozen-38-owner-source-successor');assert.equal(owner38.source_base,'5b6aa9a1dba79b52d63c712c261aa5914bba2f2a');assert.equal(owner38.source_only,true);assert.equal(owner38.historical_programs_executed,false);assert.equal(owner38.artifact_or_audit_admission_granted,false);assert.equal(owner38.g11_claim,'not-passed');assert.deepEqual(owner38.before,bidiOwner.after);runGit(['--no-replace-objects','merge-base','--is-ancestor',owner38.source_base,'HEAD'],{cwd:root,env:ownerEnv});assert.ok(equalBytes(gitImages(root,[{commit:owner38.source_base,path:owner38.before.path}]).get(owner38.source_base+':'+owner38.before.path),ownerNew));const owner38Bytes=edited(ownerNew,owner38.edits);matches(owner38Bytes,owner38.after);member(owner38.roster_packet);
  const currentInventory = JSON.parse(member({path: 'compatibility/rc/current-sass-inventory-owner-source-v1.json',
    sha256: '2591f05e899f847148710d7f47b1d15b1a6975aecd8312ae4187bcede5b733af', bytes: 111337}));
  assert.equal(currentInventory.schema_version, 1);
  assert.equal(currentInventory.role, 'current-sass-inventory-owner-source');
  assert.equal(currentInventory.source_only, true);
  assert.equal(currentInventory.artifact_or_audit_admission_granted, false);
  specInventoryMatrix = currentInventory.matrix_spec_inventory_owner;
  const ownerPath = bidiOwner.before.path;
  const inventoryGit = args => runGit(['--no-replace-objects', ...args], {cwd: root, env: ownerEnv});
  const controlTransition=JSON.parse(member({
   path:'compatibility/rc/qualification/api-autocomplete-control-state-v1/transition.json',
   sha256:'73ae712bb60c5e1a16bce099cbf553ab6f32d8ca1a6c7f808fbb7231b83e8d31',bytes:2887}));
  assert.equal(controlTransition.role,'Exact legacy Autocomplete writable control API artifact transition');
  assert.equal(controlTransition.line,'main');
  assert.equal(controlTransition.source_or_artifact_identity_only,true);
  assert.equal(controlTransition.full_release_admission_granted,false);
  const {source_parent:controlParent,source_commit:controlCommit,source:controlSource}=controlTransition;
  const {path:controlPath}=controlSource;
  assert.equal(controlPath,'projects/ngx-material-legacy/legacy-autocomplete/internal/autocomplete-trigger-base.ts');
  assert.equal(inventoryGit(['rev-list','--parents','-n','1',controlCommit]).toString().trim(),controlCommit+' '+controlParent);
  assert.equal(inventoryGit(['log','--format=%H',controlParent+'..HEAD','--',controlPath]).toString().trim(),controlCommit);
  const controlImages=gitImages(root,[{commit:controlParent,path:controlPath},{commit:controlCommit,path:controlPath}]);
  const oldControl=controlImages.get(controlParent+':'+controlPath),currentControl=controlImages.get(controlCommit+':'+controlPath);
  const controlBefore={path:controlPath,...controlSource.before},controlAfter={path:controlPath,...controlSource.after};
  matches(oldControl,controlBefore);matches(currentControl,controlAfter);
  assert.ok(equalBytes(read(controlPath),currentControl));
  terminalSassReaders.set(controlPath,{before:controlBefore,after:controlAfter,old:oldControl,current:currentControl,base:controlParent,commits:[controlCommit]});

  const apiTerminal=JSON.parse(member({path:'compatibility/rc/main-autocomplete-control-api-programs-v1.json',sha256:'63cf31a0c27282e98ff3829ff4ea61180bb14be2601c6c2699b35f09127f0298',bytes:4940}));
  assert.equal(apiTerminal.schema_version,1);
  assert.equal(apiTerminal.role,'main-autocomplete-control-api-verification-programs');
  assert.equal(apiTerminal.line,'main');
  assert.equal(apiTerminal.source_only,true);
  assert.equal(apiTerminal.historical_programs_executed,false);
  assert.equal(apiTerminal.artifact_or_audit_admission_granted,false);
  const {source_parent:apiTerminalParent,source_commit:apiTerminalCommit,programs:apiTerminalPrograms}=apiTerminal;
  assert.equal(inventoryGit(['rev-list','--parents','-n','1',apiTerminalCommit]).toString().trim(),
   apiTerminalCommit+' '+apiTerminalParent);
  inventoryGit(['merge-base','--is-ancestor',apiTerminalCommit,'HEAD']);
  assert.equal(new Set(apiTerminalPrograms.map(row=>row.path)).size,9);
  assert.deepEqual(inventoryGit(['diff','--name-status','--no-renames',apiTerminalParent,apiTerminalCommit,'--','scripts'])
   .toString().trim().split('\n'),apiTerminalPrograms.map(row=>(row.before?'M':'A')+'\t'+row.path));
  const finalApiOwner=apiTerminal.final_constructor_owner;
  const finalApiOwnerPath='scripts/api-full-combined-viewport-successor.mjs';
  assert.equal(finalApiOwner.before.path,finalApiOwnerPath);
  assert.equal(finalApiOwner.after.path,finalApiOwnerPath);
  assert.equal(inventoryGit(['rev-list','--parents','-n','1',finalApiOwner.commit]).toString().trim(),
   finalApiOwner.commit+' '+finalApiOwner.parent);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',finalApiOwner.parent,finalApiOwner.commit])
   .toString().trim().split('\n'),[finalApiOwnerPath]);
  const apiTerminalImages=gitImages(root,apiTerminalPrograms.flatMap(({path,before})=>[
   ...(before?[{commit:apiTerminalParent,path}]:[]),{commit:apiTerminalCommit,path}]));
  for(const {path,before,after} of apiTerminalPrograms){
   assert.equal(after.path,path);
   const correction=path===finalApiOwnerPath;
   const expected=correction?[finalApiOwner.commit,apiTerminalCommit]:[apiTerminalCommit];
   assert.deepEqual(inventoryGit(['log','--format=%H',apiTerminalParent+'..'+toolHistoryEnd(path),'--',path])
    .toString().trim().split('\n'),expected);
   let current=apiTerminalImages.get(apiTerminalCommit+':'+path);
   matches(current,after);
   let currentRef=after;
   if(correction){
    assert.deepEqual(after,finalApiOwner.before);
    const images=gitImages(root,[{commit:finalApiOwner.parent,path},{commit:finalApiOwner.commit,path}]);
    assert.ok(equalBytes(images.get(finalApiOwner.parent+':'+path),current));
    current=images.get(finalApiOwner.commit+':'+path);
    currentRef=finalApiOwner.after;
    matches(current,currentRef);
   }
   assert.ok(equalBytes(member(currentRef),current));
   if(before){
    assert.equal(before.path,path);
    const old=apiTerminalImages.get(apiTerminalParent+':'+path);
    matches(old,before);
    terminalSassReaders.set(path,{before,after:currentRef,old,current,base:apiTerminalParent,commits:[...expected].reverse()});
   }
  }

  const ledgerContinuations = JSON.parse(member({path:'compatibility/rc/main-current-ledger-source-continuations-v1.json',
   sha256:'7483ed854395f0a106916834af079ae768098932cf1c98229f03e6944aceda89',bytes:6958}));
  assert.equal(ledgerContinuations.schema_version,1);
  assert.equal(ledgerContinuations.role,'main-current-ledger-source-continuations');
  assert.equal(ledgerContinuations.line,'main');
  assert.equal(ledgerContinuations.source_scope_only,true);
  assert.equal(ledgerContinuations.historical_programs_executed,false);
  assert.equal(ledgerContinuations.artifact_or_audit_admission_granted,false);
  assert.equal(ledgerContinuations.g11_claim,'not-passed');
  assert.deepEqual(ledgerContinuations.updates.map(({path})=>path),['compatibility/f10/disposition-ledger/ledger.json',
   'compatibility/f10/authored-dependency-current-dispositions.json','scripts/inventory-reference-live-source-epoch.mjs']);
  const currentAuthored=JSON.parse(member({path:'compatibility/rc/main-current-authored-role-review-source-v1.json',
   sha256:'889c06eb4fc50f1add8f59db9e9e4a1de04914ebbde54b984a30e94302a95eb8',bytes:2422}));
  assert.equal(currentAuthored.schema_version,1);
  assert.equal(currentAuthored.line,'main');
  assert.equal(currentAuthored.role,'main current authored role review source continuation');
  assert.equal(currentAuthored.source_only,true);
  assert.equal(currentAuthored.artifact_or_audit_admission_granted,false);
  const currentRoster=ledgerContinuations.updates[1];
  assert.deepEqual(currentRoster.steps.at(-1).after,currentAuthored.before);
  assert.equal(currentAuthored.changed_roles.length,12);
  currentRoster.steps.push(currentAuthored.step);
  const demoLedger=JSON.parse(member({path:'compatibility/rc/main-current-demo-ledger-continuation-v1.json',
   sha256:'f265aad38814327da00bf7672b38ebaa4a814f6d034fccb1039a43856d289399',bytes:1773}));
  assert.equal(demoLedger.schema_version,1);
  assert.equal(demoLedger.role,'main-current-demo-ledger-continuation');
  assert.equal(demoLedger.line,'main');
  assert.equal(demoLedger.source_only,true);
  assert.equal(demoLedger.artifact_or_audit_admission_granted,false);
  const dispositionLedger=ledgerContinuations.updates[0];
  assert.deepEqual(demoLedger.before,dispositionLedger.steps.at(-1).after);
  assert.equal(demoLedger.step.changed_sha_ids.length,16);
  dispositionLedger.steps.push(demoLedger.step);
  const sliderLedger=JSON.parse(member({path:'compatibility/rc/main-current-slider-ledger-continuation-v1.json',
   sha256:'3970968fb1ed82a32e8e25bd6d23bc50dc6358a65f87dd29ea1cda813fe9f10e',bytes:2306}));
  assert.equal(sliderLedger.schema_version,1);
  assert.equal(sliderLedger.role,'main-current-slider-ledger-continuation');
  assert.equal(sliderLedger.line,'main');
  assert.equal(sliderLedger.source_only,true);
  assert.equal(sliderLedger.artifact_or_audit_admission_granted,false);
  assert.deepEqual(sliderLedger.before,demoLedger.step.after);
  assert.equal(sliderLedger.step.changed_sha_ids.length,4);
  assert.equal(sliderLedger.source_owner.path,'scripts/upstream-slider-range-followups.mjs');
  assert.deepEqual(sliderLedger.source_owner.steps.map(({commit})=>commit),[sliderLedger.step.commit]);
  dispositionLedger.steps.push(sliderLedger.step);
  const tooltipLedger=JSON.parse(member({path:'compatibility/rc/main-current-tooltip-ledger-continuation-v1.json',
   sha256:'55d5d97131251163fa3777f28c50216270e1a33e106b3fa609420c4aef5875e8',bytes:1233}));
  assert.equal(tooltipLedger.schema_version,1);
  assert.equal(tooltipLedger.role,'main-current-tooltip-ledger-continuation');
  assert.equal(tooltipLedger.line,'main');
  assert.equal(tooltipLedger.source_only,true);
  assert.equal(tooltipLedger.artifact_or_audit_admission_granted,false);
  assert.deepEqual(tooltipLedger.before,sliderLedger.step.after);
  assert.equal(tooltipLedger.step.changed_sha_ids.length,5);
  dispositionLedger.steps.push(tooltipLedger.step);
  const tooltipCssLedger=JSON.parse(member({path:'compatibility/rc/main-current-tooltip-css-ledger-continuation-v1.json',
   sha256:'1fc2aa8768fcf09af80b63b4a006c75d3a62b033c58e401f66b0ceef2c38b883',bytes:1282}));
  assert.equal(tooltipCssLedger.schema_version,1);
  assert.equal(tooltipCssLedger.role,'main-current-tooltip-css-ledger-continuation');
  assert.equal(tooltipCssLedger.line,'main');
  assert.equal(tooltipCssLedger.source_only,true);
  assert.equal(tooltipCssLedger.artifact_or_audit_admission_granted,false);
  assert.deepEqual(tooltipCssLedger.before,tooltipLedger.step.after);
  assert.equal(tooltipCssLedger.step.changed_sha_ids.length,2);
  dispositionLedger.steps.push(tooltipCssLedger.step);
  const tooltipAria=JSON.parse(member({path:'compatibility/rc/main-current-tooltip-aria-verifier-programs-v1.json',
   sha256:'9724e81988bc488fd18b7a2d4266b1e76a1b1f760021e592dd3ea1eccc1a58e3',bytes:3097}));
  assert.equal(tooltipAria.schema_version,1);
  assert.equal(tooltipAria.role,'main-current-tooltip-aria-verifier-programs');
  assert.equal(tooltipAria.line,'main');
  assert.equal(tooltipAria.source_only,true);
  assert.equal(tooltipAria.artifact_or_audit_admission_granted,false);
  assert.deepEqual(tooltipAria.before,tooltipCssLedger.step.after);
  assert.deepEqual(tooltipAria.step.changed_sha_ids,['fd416a30e8de0e741ac45f3fb45e695abecf5ded']);
  dispositionLedger.steps.push(tooltipAria.step);
  const tooltipOwned=JSON.parse(member({path:'compatibility/rc/main-current-tooltip-owned-verifier-programs-v1.json',
   sha256:'b773e91288c7c57100d91eeb5ab612f84250998e03608677ac69adf84c2dacb3',bytes:4210}));
  assert.equal(tooltipOwned.schema_version,1);
  assert.equal(tooltipOwned.role,'main-current-tooltip-owned-verifier-programs');
  assert.equal(tooltipOwned.line,'main');
  assert.equal(tooltipOwned.source_only,true);
  assert.equal(tooltipOwned.artifact_or_audit_admission_granted,false);
  assert.deepEqual(tooltipOwned.before,tooltipAria.step.after);
  assert.deepEqual(tooltipOwned.steps.map(step=>step.changed_sha_ids.length),[6,2]);
  dispositionLedger.steps.push(...tooltipOwned.steps);
  const packedBehavior=JSON.parse(member({path:'compatibility/rc/main-current-packed-behavior-reader-v1.json',
   sha256:'c0c3533cf7ea0c50fcb53828b06847efa4336e364eaf16d4741dfcd0c77f4f15',bytes:1950}));
  assert.equal(packedBehavior.schema_version,1);
  assert.equal(packedBehavior.role,'main-current-packed-behavior-reader');
  assert.equal(packedBehavior.line,'main');
  assert.equal(packedBehavior.source_only,true);
  assert.equal(packedBehavior.artifact_or_audit_admission_granted,false);
  assert.deepEqual(packedBehavior.before,tooltipOwned.steps.at(-1).after);
  assert.equal(packedBehavior.step.changed_sha_ids.length,8);
  dispositionLedger.steps.push(packedBehavior.step);
  const overlayLifecycle=JSON.parse(member({path:'compatibility/rc/main-current-overlay-lifecycle-review-v1.json',
   sha256:'4caa2165cc3f6486cf75935bf7456896009c09e5c132fbd4c6818fdfecab9bff',bytes:5234}));
  assert.equal(overlayLifecycle.schema_version,1);
  assert.equal(overlayLifecycle.role,'main-current-overlay-lifecycle-qualification-source');
  assert.equal(overlayLifecycle.line,'main');
  assert.equal(overlayLifecycle.source_only,true);
  assert.equal(overlayLifecycle.artifact_or_audit_admission_granted,false);
  assert.deepEqual(overlayLifecycle.before,packedBehavior.step.after);
  const {step:overlayLifecycleStep}=overlayLifecycle;
  assert.deepEqual(overlayLifecycleStep.changed_sha_ids,['b3e4d576b9f0060bb1110766d74c982e4620b2a6',
   '52720a368855b1fd2baaab8263341060a77a7173']);
  const lifecycleProgramPaths=['scripts/rc_acceptance.py','scripts/upstream-overlay-inherited-evidence.mjs'];
  assert.deepEqual(overlayLifecycle.programs.map(row=>row.path),lifecycleProgramPaths);
  assert.equal(overlayLifecycle.support_paths.length,6);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',overlayLifecycleStep.parent,overlayLifecycleStep.commit])
   .toString().trim().split('\n'),[overlayLifecycle.before.path,...lifecycleProgramPaths,
   ...overlayLifecycle.fixtures.map(row=>row.path),...overlayLifecycle.support_paths].sort());
  const datepickerLedger=JSON.parse(member({path:'compatibility/rc/main-current-datepicker-ledger-source-v1.json',
   sha256:'5984affdaa8a0bbed1d9bf89d599ab6a9ae337086b66ba3024249f8280bb07a2',bytes:2163}));
  assert.equal(datepickerLedger.schema_version,1);
  assert.equal(datepickerLedger.role,'main-current-datepicker-native-ledger-source');
  assert.equal(datepickerLedger.line,'main');
  assert.equal(datepickerLedger.source_only,true);
  assert.equal(datepickerLedger.artifact_or_audit_admission_granted,false);
  assert.deepEqual(datepickerLedger.before,overlayLifecycleStep.after);
  const {step:datepickerStep}=datepickerLedger;
  const datepickerShas=['e8b28fa6ba15f536e72d13c0b22765924efaf1f6','2d5942cb0fe86f9c3d26b1925b1d4390cfc6613b',
   '5db8dca18b5967c203a5898dfa713ff03d9e7134','0d36e863ba6752596b6cee5810b5d953d536a9a9'];
  assert.deepEqual(datepickerStep.changed_sha_ids,datepickerShas);
  const datepickerReviewPath='compatibility/f10/disposition-ledger/evidence/main-current-datepicker-four-native-source-v1.json';
  assert.deepEqual(datepickerStep.evidence.map(row=>row.path),[datepickerReviewPath,
   ...datepickerShas.map(sha=>'compatibility/rc/datepicker-inherited-original-patches/'+sha+'.diff')]);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',datepickerStep.parent,datepickerStep.commit])
   .toString().trim().split('\n'),[datepickerReviewPath,datepickerLedger.before.path]);
  const packageLedger=JSON.parse(member({path:'compatibility/rc/main-current-package-audit-ledger-source-v1.json',
   sha256:'3854751b25428a0d1583db11c8cfb806faa5c0d7c9762f578e379a4251595e79',bytes:4122}));
  assert.equal(packageLedger.schema_version,1);
  assert.equal(packageLedger.role,'main-current-package-source-ledger-transition');
  assert.equal(packageLedger.line,'main');
  assert.equal(packageLedger.source_only,true);
  assert.equal(packageLedger.artifact_or_audit_admission_granted,false);
  assert.deepEqual(packageLedger.before,datepickerStep.after);
  const {step:packageStep}=packageLedger;
  const [packageReviewRef]=packageStep.evidence;
  assert.equal(packageReviewRef.path,'compatibility/f10/disposition-ledger/evidence/main-current-package-asset-source-rebind-v1.json');
  const packageReview=JSON.parse(member(packageReviewRef));
  assert.equal(packageReview.role,'main-current-package-source-disposition-review');
  assert.equal(packageReview.current_packaging_source,packageStep.parent);
  assert.equal(packageReview.reviews.length,47);
  assert.deepEqual(packageStep.changed_sha_ids,packageReview.reviews.map(row=>row.sha));
  assert.deepEqual(packageStep.evidence.slice(1),[...packageReview.package_reviews,
   ...Object.values(packageReview.affected_subjects).map(row=>row.after)]);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',packageStep.parent,packageStep.commit])
   .toString().trim().split('\n'),[packageReviewRef.path,packageLedger.before.path]);
  const factoryLedger=JSON.parse(member({path:'compatibility/rc/main-current-legacy-factory-ledger-source-v1.json',
   sha256:'c23e8e7af5cee97f1b22c78050e9e755f291415e2a0d342b219b3b3fa9f1bf83',bytes:1194}));
  assert.equal(factoryLedger.schema_version,1);
  assert.equal(factoryLedger.role,'main-current-legacy-factory-source-ledger-transition');
  assert.equal(factoryLedger.line,'main');
  assert.equal(factoryLedger.source_only,true);
  assert.equal(factoryLedger.artifact_or_audit_admission_granted,false);
  assert.deepEqual(factoryLedger.before,packageStep.after);
  const {step:factoryStep}=factoryLedger;
  assert.equal(factoryStep.evidence.length,1);
  const [factoryReviewRef]=factoryStep.evidence;
  assert.equal(factoryReviewRef.path,'compatibility/f10/disposition-ledger/evidence/main-current-legacy-factories-and-cdk-comment-v1.json');
  const factoryReview=JSON.parse(member(factoryReviewRef));
  assert.equal(factoryReview.role,'current packed legacy factory and CDK comment review');
  assert.equal(factoryReview.source_conclusion_only,true);
  assert.equal(factoryReview.reviews.length,4);
  assert.deepEqual(factoryStep.changed_sha_ids,factoryReview.reviews.map(row=>row.sha));
  assert.equal(inventoryGit(['diff','--name-only','--no-renames',factoryReview.source_commit,factoryStep.parent,'--','projects','migration']).length,0);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',factoryStep.parent,factoryStep.commit])
   .toString().trim().split('\n'),[factoryReviewRef.path,factoryLedger.before.path]);
  const reviewLedger=JSON.parse(member({path:'compatibility/rc/main-current-package-review-ledger-source-v1.json',
   sha256:'63277dad9d294e851f129235d804b1b562f6e310871602824193c311a621b975',bytes:3345}));
  assert.equal(reviewLedger.schema_version,1);
  assert.equal(reviewLedger.role,'main-current-package-review-source-ledger-transition');
  assert.equal(reviewLedger.line,'main');
  assert.equal(reviewLedger.source_only,true);
  assert.equal(reviewLedger.artifact_or_audit_admission_granted,false);
  assert.deepEqual(reviewLedger.before,factoryStep.after);
  const {step:reviewStep}=reviewLedger;
  assert.equal(reviewStep.evidence.length,1);
  const [reviewRef]=reviewStep.evidence;
  assert.equal(reviewRef.path,'compatibility/f10/disposition-ledger/evidence/main-current-package-individual-review-proofs-v1.json');
  const reviewedProofs=JSON.parse(member(reviewRef));
  assert.equal(reviewedProofs.role,'main current individual review records for package assets');
  assert.equal(reviewedProofs.source_only,true);
  assert.equal(reviewedProofs.base,reviewStep.parent);
  assert.deepEqual(reviewedProofs.packaging_source_review,packageReviewRef);
  assert.deepEqual(reviewStep.changed_sha_ids,packageStep.changed_sha_ids);
  assert.deepEqual(reviewStep.changed_sha_ids,reviewedProofs.reviews.map(row=>row.sha));
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',reviewStep.parent,reviewStep.commit])
   .toString().trim().split('\n'),[reviewRef.path,reviewLedger.before.path]);
  dispositionLedger.steps.push(overlayLifecycleStep,datepickerStep,packageStep,factoryStep,reviewStep);
  const componentReviews=[
   ['initialization-and-tab-focus','9e03ae472a19dd79edd559ce9695dc2a7ac98b13d37431c9b596401945b22dee',1204,
    'Current individual initialization and tab navigation source reviews',4],
   ['explicit-change-detection','67a588bc15756911ca930cafe5ec7ffdaaf892ef19b0c789b1fee98867871811',1848,
    'current explicit change detection source reviews',17],
   ['disabled-interaction','359b376f781cffe32ad3cfbd65f387ee795b7b2e33f3748928e8a4f2d6a2ce9f',1088,
    'current disabled interaction source decisions',2],
   ['dialog-naming-and-peer-trusted-types','d92cee355b3af74e9e6f00d5ccb406a904e48bf8aa5c687e18c7edfbef0c43c9',1121,
    'current dialog naming and peer trusted types source reviews',2],
   ['animation-import-dependency','9e5d2c2356bb8091d548b7cb32d80fe9f1b32550c61355ff171c88b9d4333a07',1052,
    'current animation import dependency source decision',1],
   ['form-field-label-lifetime','0fdb68eda87b9f6292c2be903efc2dea07da8e2a5c076ec3b2550c8bb79139ae',1603,
    'current Form Field projected label and linked source decisions',6],
   ['retained-fixture-inventory','e99c7a6a27178e29eb4be1ac72a25881cf6886a4e4fa754887b62dbcab1c93dd',1150,
    'current historical inventory references for unchanged family decisions',3],
  ];
  const appendComponentReview=([subject,sha256,bytes,role,count])=>{
   const name='main-current-'+subject;
   const ledger=JSON.parse(member({path:'compatibility/rc/'+name+'-ledger-source-v1.json',sha256,bytes}));
   assert.equal(ledger.schema_version,1);
   assert.equal(ledger.role,name+'-ledger-transition');
   assert.equal(ledger.line,'main');
   assert.equal(ledger.source_only,true);
   assert.equal(ledger.artifact_or_audit_admission_granted,false);
   assert.deepEqual(ledger.before,dispositionLedger.steps.at(-1).after);
   const {step}=ledger;
   assert.equal(step.evidence.length,1);
   const [ref]=step.evidence;
   assert.equal(ref.path,'compatibility/f10/disposition-ledger/evidence/'+name+'-source-v1.json');
   const review=JSON.parse(member(ref));
   assert.equal(review.role,role);
   assert.equal(review.source_conclusion_only,true);
   if(subject==='form-field-label-lifetime'){
    const {commit,verifier_only_paths}=ledger.review_source;
    assert.equal(review.source_commit,commit);
    assert.equal(inventoryGit(['rev-parse',step.parent+'^']).toString().trim(),commit);
    assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',commit,step.parent])
     .toString().trim().split('\n'),verifier_only_paths);
   }else assert.equal(review.source_commit,step.parent);
   assert.equal(review.reviews.length,count);
   assert.deepEqual(step.changed_sha_ids,review.reviews.map(row=>row.sha));
   assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',step.parent,step.commit])
    .toString().trim().split('\n'),[ref.path,ledger.before.path]);
   dispositionLedger.steps.push(step);
  };
  for(const review of componentReviews)appendComponentReview(review);
  const chipLedgerRef={path:'compatibility/rc/main-current-chip-lifecycle-ledger-source-v1.json',
   sha256:'daa01e5684b7018786b4ddfcbae600e1c42ead7d6dd38ac36421a72e98b7fc68',bytes:1113};
  const chipRuntimeLedgerRef={path:'compatibility/rc/main-current-chip-lifecycle-ledger-source-v2.json',
   sha256:'5986faed9d1648fb1dc83ddce76ee3bda54bde4ce03024e702c82a2a36d9695b',bytes:1326};
  const chipLedger=JSON.parse(member(chipLedgerRef));
  const chipRuntimeLedger=JSON.parse(member(chipRuntimeLedgerRef));
  assert.equal(chipLedger.schema_version,1);
  assert.equal(chipLedger.role,'main-current-chip-lifecycle-ledger-transition');
  assert.equal(chipRuntimeLedger.schema_version,2);
  assert.equal(chipRuntimeLedger.role,'main-current-chip-lifecycle-ledger-execution-transition');
  assert.deepEqual(chipRuntimeLedger.previous,chipLedgerRef);
  assert.deepEqual(chipRuntimeLedger.step.changed_sha_ids,chipLedger.step.changed_sha_ids);
  assert.deepEqual(chipRuntimeLedger.step.evidence,chipLedger.step.evidence);
  const chipReport=chipLedger.step.evidence[0];
  assert.equal(chipReport.path,'compatibility/rc/packed-upstream-source-chip-lifecycle-main-current-v2.json');
  const chipReview=JSON.parse(member(chipReport));
  assert.equal(chipReview.source_scope_only,true);
  assert.equal(chipReview.actual_native_packed_or_floor_qualified,false);
  assert.deepEqual([...chipLedger.step.changed_sha_ids].sort(),
   chipReview.reviews.filter(row=>row.native_admission_required).map(row=>row.sha).sort());
  for(const [ledger,files] of [[chipLedger,[dispositionLedger.path,chipReport.path]],[chipRuntimeLedger,[dispositionLedger.path]]]){
   assert.equal(ledger.line,'main');
   assert.equal(ledger.source_only,true);
   assert.equal(ledger.artifact_or_audit_admission_granted,false);
   assert.deepEqual(ledger.before,dispositionLedger.steps.at(-1).after);
   const {step}=ledger;
   assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',step.parent,step.commit])
    .toString().trim().split('\n'),files);
   dispositionLedger.steps.push(step);
  }
  appendComponentReview(['component-examples-and-stepper',
   'a3a0f28a93f3e743dd9ebcf6969d9fb777cae788c5859a3c30a07e4575789ed7',1308,
   'Current source decisions for companion Stepper and component examples',6]);
  appendComponentReview(['build-and-fixture',
   'c485068d897db64e1ba3780090acfbdf6caba9df64b12946ec6d2b1c70a1296a',1582,
   'Current main build, compiler and historical fixture source reviews',12]);
  appendComponentReview(['scrolling-boundary',
   'f80f9bec926c05537c031c9ac57a8ae69917e0bdeed3629f038b6921fab8b923',1786,
   'Current scrolling peer and owned source boundary reviews',16]);
  appendComponentReview(['historical-fixture-semantics',
   '784ca4985ed5d9f0ae1961449a7e12550d94b4bfbd41d226ee47bf233210ae28',1655,
   'Current historical fixture and private scheduler source reviews',13]);
  appendComponentReview(['factories-and-virtual-table',
   '785eb0d49abb70354dafeac83fe9250249e32b459897470b5f9e3b2ebf84d225',1302,
   'Current source decisions for retained factories and virtual table fixtures',6]);
  appendComponentReview(['services-and-peer-metadata',
   'ddd3840d24820b6ed23e41c98b9d4c4be613de93cfc879fda0ca54f57ca6b276',1350,
   'Current source decisions for owned services and peer metadata',7]);
  appendComponentReview(['modules-and-selectors',
   '6e05332183c8d4e4a53c96755207ec4a10f71b59fbe2e2c2f92767082645b7b5',1541,
   'Current source reviews for legacy modules and peer selectors',11]);
  appendComponentReview(['tooltip-event-routing',
   '5bb8837d03024813dafba4aa03e5068865cfa4ac83d38d1759b364d3ae996bf7',1040,
   'Current source decision for the legacy Tooltip keyboard and pointer boundary',1]);
  const tooltipRuntimeStep=tooltipOwned.steps.at(-1),tooltipFixtureComparisons=new Map();
  const tooltipFixtures=tooltipRuntimeStep.evidence.filter(ref=>ref.path.startsWith('testing/overlay-inherited/'));
  assert.deepEqual(tooltipFixtures.map(ref=>ref.path),['testing/overlay-inherited/consumer.ts',
   'testing/overlay-inherited/contracts-fixture.mjs']);
  assert.deepEqual(overlayLifecycle.fixtures.map(row=>row.path),tooltipFixtures.map(ref=>ref.path));
  for(const after of tooltipFixtures){
   const path=after.path,before=tooltipAria.step.evidence.find(ref=>ref.path===path);
   const lifecycle=overlayLifecycle.fixtures.find(row=>row.path===path);
   assert.deepEqual(lifecycle.before,after);
   assert.deepEqual(inventoryGit(['log','--format=%H','--reverse',tooltipAria.step.commit+'..HEAD','--',path])
    .toString().trim().split('\n'),[tooltipRuntimeStep.commit,overlayLifecycleStep.commit]);
   const images=gitImages(root,[tooltipAria.step.commit,tooltipRuntimeStep.commit,overlayLifecycleStep.parent,
    overlayLifecycleStep.commit].map(commit=>({commit,path})));
   const prior=images.get(tooltipAria.step.commit+':'+path);
   const previous=images.get(tooltipRuntimeStep.commit+':'+path);
   matches(prior,before);
   matches(previous,after);
   assert.ok(equalBytes(previous,images.get(overlayLifecycleStep.parent+':'+path)));
   assert.ok(equalBytes(member(lifecycle.after),images.get(overlayLifecycleStep.commit+':'+path)));
   tooltipFixtureComparisons.set(path,[{ref:before,bytes:prior},{ref:after,bytes:previous}]);
  }
  const currentReviewRef={path:'compatibility/rc/main-current-build-and-test-review-programs-v1.json',
   sha256:'b0fe032e386f8fb3d52070c222d84bc9392c5678f42b6d0a0e7e44a8d6a0ae71',bytes:3455};
  const currentReview=JSON.parse(member(currentReviewRef));
  assert.equal(currentReview.schema_version,1);
  assert.equal(currentReview.role,'main-current-build-and-test-review-program-continuation');
  assert.equal(currentReview.line,'main');
  assert.equal(currentReview.source_only,true);
  assert.equal(currentReview.artifact_or_audit_admission_granted,false);
  assert.deepEqual(currentReview.programs.map(row=>row.path),['scripts/retained-current-build-context.mjs',
   'scripts/retained-current-consolidation-context.mjs','scripts/retained-current-context-identity.mjs',
   'scripts/upstream-test-import-cleanup-evidence.mjs']);
  const reviewValidatorPath='scripts/retained-validator-program-source.mjs';
  const reviewValidator={path:reviewValidatorPath,source_parent:'4610c00f1c7ff71c223dd7fc6d28cec6b939b6c2',
   source_commit:'4d82e9e3d40ff9af2bd796caf38132baf41b7e11',
   before:{path:reviewValidatorPath,sha256:'730d15d2aa759e0873c4b7728aab41b98bf4d56018d6fcb44052087f5779a764',bytes:21248},
   after:{path:reviewValidatorPath,sha256:'e1f6c2f802d6f9ca3dbaf8db2352150a316a20646b41cecf9a230dea11147077',bytes:22890}};
  const cleanReviewRef=({path,sha256,bytes})=>({path,sha256,bytes});
  const reviewUpdates=[...currentReview.programs,reviewValidator].map(({path,source_parent:parent,source_commit:commit,before,after},index)=>
   ({path,base:parent,before:cleanReviewRef(before),steps:[{parent,commit,after:cleanReviewRef(after),
    evidence:index===0 ? currentReview.support : path===reviewValidatorPath ? [currentReviewRef] : []}]}));
  matrixControl=JSON.parse(member({path:'compatibility/rc/main-current-matrix-control-owner-v1.json',
   sha256:'b501681b1916365869022de4a80f1387bfac592c7408617b7c4795767ddaeb26',bytes:1759}));
  assert.equal(matrixControl.schema_version,1);
  assert.equal(matrixControl.role,'main-current-autocomplete-control-matrix-source-owner');
  assert.equal(matrixControl.line,'main');
  assert.equal(matrixControl.source_scope_only,true);
  assert.equal(matrixControl.artifact_or_audit_admission_granted,false);
  assert.deepEqual(matrixControl.updates.map(({path})=>path),['scripts/current-tool-matrix-source.mjs','scripts/current_tool_matrix_source.py']);
  const frozenInventoryOwner=JSON.parse(member({path:'compatibility/rc/main-current-frozen-inventory-programs-v1.json',
   sha256:'b7ea8de9181558302fe7aae674b431bf097dd3a77b691b66d3c35f9054a9abbf',bytes:1195}));
  assert.equal(frozenInventoryOwner.schema_version,1);
  assert.equal(frozenInventoryOwner.role,'main-current-frozen-inventory-programs');
  assert.equal(frozenInventoryOwner.line,'main');
  assert.equal(frozenInventoryOwner.source_only,true);
  assert.equal(frozenInventoryOwner.artifact_or_audit_admission_granted,false);
  const buildInventoryOwner=JSON.parse(member({path:'compatibility/rc/main-current-build-test-inventory-owner-v1.json',
   sha256:'06be72468c07d90a50c1eae87fa47820db3e92386755008626adabd0df68cf51',bytes:1009}));
  assert.equal(buildInventoryOwner.schema_version,1);
  assert.equal(buildInventoryOwner.role,'main-current-build-and-test-inventory-owner-continuation');
  assert.equal(buildInventoryOwner.line,'main');
  assert.equal(buildInventoryOwner.source_only,true);
  assert.equal(buildInventoryOwner.artifact_or_audit_admission_granted,false);
  assert.deepEqual(buildInventoryOwner.previous,{path:'compatibility/rc/main-current-frozen-inventory-programs-v1.json',
   sha256:'b7ea8de9181558302fe7aae674b431bf097dd3a77b691b66d3c35f9054a9abbf',bytes:1195});
  assert.deepEqual(buildInventoryOwner.step.before,frozenInventoryOwner.step.after);
  const historicalReader=JSON.parse(member({path:'compatibility/rc/main-current-historical-sass-reader-and-owner-v1.json',
   sha256:'582668337edfa35c87647892c6504d972e7a5ccec8c0d2cee39abe747aa47193',bytes:2081}));
  assert.equal(historicalReader.schema_version,1);
  assert.equal(historicalReader.role,'main-current-historical-sass-reader-and-owner');
  assert.equal(historicalReader.line,'main');
  assert.equal(historicalReader.source_only,true);
  assert.equal(historicalReader.artifact_or_audit_admission_granted,false);
  assert.deepEqual(historicalReader.previous,{path:'compatibility/rc/main-current-build-test-inventory-owner-v1.json',
   sha256:'06be72468c07d90a50c1eae87fa47820db3e92386755008626adabd0df68cf51',bytes:1009});
  assert.deepEqual(historicalReader.step.before,buildInventoryOwner.step.after);
  assert.equal(historicalReader.reader.path,'scripts/historical-repair-live-source-successor.mjs');
  assert.equal(historicalReader.bound_inputs,buildInventoryOwner.bound_inputs+2);
  const historicalSupport=historicalReader.support;
  assert.deepEqual(historicalSupport.map(ref=>ref.path),['compatibility/rc/current-inventory-historical-repair-source-v7.json',
   'compatibility/rc/historical-repair-current-form-field-retirement-v1.json']);
  const historySupportImages=gitImages(root,historicalSupport.map((ref,index)=>(
   {commit:(index===0?historicalReader.step:historicalReader.reader).commit,path:ref.path})));
  for(const [index,ref] of historicalSupport.entries()){
   const revision=(index===0?historicalReader.step:historicalReader.reader).commit;
   assert.ok(equalBytes(member(ref),historySupportImages.get(revision+':'+ref.path)));
  }
  member(frozenInventoryOwner.previous);
  const frozenCurrentPeer=JSON.parse(member(frozenInventoryOwner.frozen));
  assert.equal(frozenCurrentPeer.role,'main-current-frozen-peer-source-continuation');
  assert.deepEqual(frozenCurrentPeer.programs.map(row=>row.path),['scripts/authored-use-inventory.mjs','scripts/prepare-bidi-physical-epoch.mjs']);
  const frozenProgramUpdates=frozenCurrentPeer.programs.map(({path,source_parent,source_commit,before,after})=>
   ({path,base:source_parent,before,steps:[{parent:source_parent,commit:source_commit,after,evidence:[]}]}));
  const frozenRosterSteps=frozenCurrentPeer.transitions;
  const frozenRosterUpdate={path:'compatibility/f10/authored-dependency-dispositions.json',
   base:frozenRosterSteps[0].source_parent,before:frozenRosterSteps[0].before,
   steps:frozenRosterSteps.map(({source_parent,source_commit,after,evidence,support})=>
    ({parent:source_parent,commit:source_commit,after,evidence:[...evidence,...support]}))};
  for(const {path,base,before,steps} of [...ledgerContinuations.updates,sliderLedger.source_owner,
   ...reviewUpdates,...matrixControl.updates,...frozenProgramUpdates,frozenRosterUpdate]){
   assert.equal(before.path,path);
   assert.ok(steps.length);
   assert.ok(!terminalSassReaders.has(path));
   const commits=steps.map(({commit})=>commit);
   assert.deepEqual(inventoryGit(['log','--format=%H','--reverse',base+'..'+toolHistoryEnd(path),'--',path])
    .toString().trim().split('\n'),commits);
   const old=gitImages(root,[{commit:base,path}]).get(base+':'+path);
   matches(old,before);
   let current=old;
   for(const {commit,parent,after,evidence} of steps){
    assert.equal(after.path,path);
    assert.equal(inventoryGit(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
    const images=gitImages(root,[{commit:parent,path},{commit,path},...evidence.map(ref=>({commit,path:ref.path}))]);
    assert.ok(equalBytes(images.get(parent+':'+path),current));
    current=images.get(commit+':'+path);
    matches(current,after);
    for(const ref of evidence){
     const comparison=tooltipFixtureComparisons.get(ref.path)?.find(image=>isDeepStrictEqual(ref,image.ref));
     const bytes=comparison?.bytes??member(ref);
     assert.ok(equalBytes(bytes,images.get(commit+':'+ref.path)));
    }
   }
   assert.ok(equalBytes(member(steps.at(-1).after),current));
   terminalSassReaders.set(path,{before,after:steps.at(-1).after,old,current,base,commits});
  }

  const apiRuntime = JSON.parse(member({path:'compatibility/rc/main-current-packed-api-node-runtime-followup-v1.json',
   sha256:'591847ffe961b2e0da022e699d18368d028b26791c97d5dc3a9046620be21d58',bytes:6394}));
  assert.equal(apiRuntime.role,'main-current-packed-api-node-runtime-followup');
  assert.equal(apiRuntime.schema_version,1);
  assert.equal(apiRuntime.line,'main');
  assert.equal(apiRuntime.source_only,true);
  assert.equal(apiRuntime.historical_programs_executed,false);
  assert.equal(apiRuntime.artifact_or_audit_admission_granted,false);
  assert.deepEqual([apiRuntime.old_node,apiRuntime.current_node],['24.21.0','24.22.3']);
  const {source_parent:apiParent,source_commit:apiCommit,changes:apiChanges}=apiRuntime;
  assert.equal(inventoryGit(['rev-list','--parents','-n','1',apiCommit]).toString().trim(),apiCommit+' '+apiParent);
  inventoryGit(['merge-base','--is-ancestor',apiCommit,'HEAD']);
  const apiPaths=apiChanges.map(row=>row.path);
  assert.equal(new Set(apiPaths).size,12);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',apiParent,apiCommit]).toString().trim().split('\n'),apiPaths);
  const apiImages=gitImages(root,apiPaths.flatMap(path=>[{commit:apiParent,path},{commit:apiCommit,path}]));
  for(const {path,before,after,runtime_pin_replacements: count} of apiChanges) {
   assert.match(path,/^scripts\/api-[a-z-]+\.mjs$/);
   assert.equal(path,before.path);
   assert.equal(path,after.path);
   assert.equal(inventoryGit(['log','--format=%H',apiParent+'..'+toolHistoryEnd(path),'--',path]).toString().trim(),apiCommit);
   const old=apiImages.get(apiParent+':'+path),current=apiImages.get(apiCommit+':'+path);
   matches(old,before);
   matches(current,after);
   assert.equal(old.toString().split(apiRuntime.old_node).length,count+1);
   assert.ok(equalBytes(Buffer.from(old.toString().replaceAll(apiRuntime.old_node,apiRuntime.current_node)),current));
   assert.ok(equalBytes(member(after),current));
   nodeApiReaders.set(path,{before,after,old,current,commit:apiCommit});
  }
  const verifier=JSON.parse(member({path:'compatibility/rc/main-current-sass-and-overlay-verifier-programs-v1.json',
   sha256:'4650a164eb241c20bf57cc93d61c11802af15f25169c20b9ae740edb4b30083b',bytes:12134}));
  assert.equal(verifier.schema_version,1);
  assert.equal(verifier.role,'Current main Sass and inherited Overlay verification source programs');
  assert.equal(verifier.line,'main');
  assert.equal(verifier.source_only,true);
  assert.equal(verifier.artifact_or_audit_admission_granted,false);
  inventoryGit(['merge-base','--is-ancestor',verifier.base,verifier.tip]);
  inventoryGit(['merge-base','--is-ancestor',verifier.tip,'HEAD']);
  const verifierPaths=[...verifier.programs,...verifier.resources].map(row=>row.path);
  assert.equal(new Set(verifierPaths).size,16);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',verifier.base,verifier.tip]).toString().trim().split('\n'),
   [...verifierPaths].sort());
  for(const ref of verifier.resources){
   const current=gitImages(root,[{commit:verifier.tip,path:ref.path}]).get(verifier.tip+':'+ref.path);
   assert.ok(equalBytes(member(ref),current));
  }
  const ariaPrograms=tooltipAria.programs.map(row=>row.path);
  assert.deepEqual(ariaPrograms,['scripts/overlay-inherited-native-run.mjs',
   'scripts/upstream-artifact-behavior-evidence.mjs','scripts/upstream-overlay-inherited-evidence.mjs']);
  const {commit:ariaCommit,parent:ariaParent,evidence:ariaInputs}=tooltipAria.step;
  const ariaPaths=[tooltipAria.before.path,...ariaPrograms,...ariaInputs.map(ref=>ref.path)].sort();
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',ariaParent,ariaCommit]).toString().trim().split('\n'),ariaPaths);
  const verifierPrograms=new Map(verifier.programs.map(row=>[row.path,row]));
  const aggregateGuardSteps=[
   {path:'compatibility/rc/main-current-ordered-aggregate-source-guard-programs-v1.json',sha256:'7889fae1ca789c3959a4c79e9c742f04f8d75502379ea3aca5d813b40aa2962b',bytes:1479},
   {path:'compatibility/rc/main-current-ordered-aggregate-source-guard-programs-v2.json',sha256:'96983a851314cd05ad6e2dac97164d76ea029be2f62e2b0b0fd4986715c77972',bytes:1479},
   {path:'compatibility/rc/main-current-ordered-aggregate-source-guard-programs-v3.json',sha256:'8334965da37649c34578cb21e5cd8dccbde714af2234eb59169e7ea1655bfc57',bytes:1479},
   {path:'compatibility/rc/main-current-ordered-aggregate-source-guard-programs-v4.json',sha256:'855160e0a45b41bc52ea788f331f1dd9c5115117c7d1b7ffbe403bd1089cc53e',bytes:1479},
  ];
  for(const [index,ref] of aggregateGuardSteps.entries()){
   const aggregateGuard=JSON.parse(member(ref));
   assert.equal(aggregateGuard.schema_version,1);
   assert.equal(aggregateGuard.role,'main-current-ordered-aggregate-source-guard-programs');
   assert.equal(aggregateGuard.line,'main');
   assert.equal(aggregateGuard.source_only,true);
   assert.equal(aggregateGuard.artifact_or_audit_admission_granted,false);
   const {source_parent:parent,source_commit:commit,resource}=aggregateGuard;
   const paths=aggregateGuard.programs.map(row=>row.path);
   assert.deepEqual(paths,['scripts/sass-ordered-button-source-guard.mjs','scripts/sass_ordered_button_source_guard.py']);
   assert.equal(resource.path,'fixtures/sass/main-ordered-aggregate-density-reader-continuation-v'+(index+1)+'.json');
   assert.equal(inventoryGit(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
   assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',parent,commit]).toString().trim().split('\n'),
    [resource.path,...paths]);
   const image=gitImages(root,[{commit,path:resource.path}]);
   assert.ok(equalBytes(member(resource),image.get(commit+':'+resource.path)));
   for(const {path,before,after} of aggregateGuard.programs){
    const program=verifierPrograms.get(path);
    assert.deepEqual(program.steps.at(-1).after,before);
    program.steps.push({commit,parent,before,after});
   }
  }
  assert.deepEqual(tooltipOwned.programs.map(row=>row.path),['scripts/upstream-artifact-behavior-evidence.mjs',
   'scripts/upstream-overlay-inherited-evidence.mjs']);
  const tooltipChangedPaths=[tooltipOwned.before.path,...tooltipOwned.programs.map(row=>row.path),
   ...tooltipRuntimeStep.evidence.map(row=>row.path)].sort();
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',tooltipRuntimeStep.parent,tooltipRuntimeStep.commit])
   .toString().trim().split('\n'),tooltipChangedPaths);
  for(const {programs,step:{commit,parent}} of [tooltipAria,{programs:tooltipOwned.programs,step:tooltipRuntimeStep}]){
   for(const row of programs){
    const previous=verifierPrograms.get(row.path);
    if(previous)assert.deepEqual(previous.steps.at(-1).after,row.before);
    const step={commit,parent,before:row.before,after:row.after};
    verifierPrograms.set(row.path,{path:row.path,before:previous?.before??row.before,steps:[...(previous?.steps??[]),step]});
   }
  }
  const {path:packedBehaviorPath,...packedBehaviorStep}=packedBehavior.program;
  assert.equal(packedBehaviorPath,'scripts/upstream-artifact-behavior-evidence.mjs');
  const packedBehaviorProgram=verifierPrograms.get(packedBehaviorPath);
  assert.deepEqual(packedBehaviorProgram.steps.at(-1).after,packedBehaviorStep.before);
  packedBehaviorProgram.steps.push(packedBehaviorStep);
  const tableVerifier=JSON.parse(member({path:'compatibility/rc/main-current-table-verifier-programs-v1.json',
   sha256:'dd0bca9e56064a1a30b031c005d56a0c42bbf00e2efe1977d314f6de04f9c848',bytes:3403}));
  assert.equal(tableVerifier.schema_version,1);
  assert.equal(tableVerifier.role,'main-current-inherited-table-verifier-programs');
  assert.equal(tableVerifier.line,'main');
  assert.equal(tableVerifier.source_only,true);
  assert.equal(tableVerifier.artifact_or_audit_admission_granted,false);
  const {source_parent:tableParent,source_commit:tableCommit}=tableVerifier;
  const tablePaths=tableVerifier.programs.map(row=>row.path);
  assert.deepEqual(tablePaths,['scripts/table-inherited-native-run.mjs','scripts/upstream-table-inherited-evidence.mjs']);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',tableParent,tableCommit])
   .toString().trim().split('\n'),tablePaths);
  member(tableVerifier.toolchain_record);
  assert.deepEqual(tableVerifier.tool_inputs.map(row=>row.path),['pnpm-lock.yaml','toolchain-lock.json','package.json']);
  for(const input of tableVerifier.tool_inputs){
   const {path,before_commit:previous,before,after,commits,patch_sha256:patch}=input;
   const images=gitImages(root,[{commit:previous,path},{commit:tableParent,path}]);
   matches(images.get(previous+':'+path),before);
   assert.ok(equalBytes(member(after),images.get(tableParent+':'+path)));
   const historyEnd=path==='pnpm-lock.yaml'?tableParent:'HEAD';
   const toolCommits=historyEnd==='HEAD'&&pnpmBootstrap?.inputs.has(path)?[...commits,pnpmBootstrap.commit]:commits;
   assert.deepEqual(inventoryGit(['log','--format=%H','--reverse',previous+'..'+historyEnd,'--',path])
    .toString().trim().split('\n'),toolCommits);
   assert.equal(hash(inventoryGit(['diff','--full-index','--no-ext-diff','--no-textconv',previous,tableParent,'--',path])),patch);
  }
  for(const {path,before,after} of tableVerifier.programs){
   const previous=verifierPrograms.get(path);
   if(previous)assert.deepEqual(previous.steps.at(-1).after,before);
   verifierPrograms.set(path,{path,before:previous?.before??before,
    steps:[...(previous?.steps??[]),{commit:tableCommit,parent:tableParent,before,after}]});
  }
  const nativeSeal=JSON.parse(member({path:'compatibility/rc/main-current-native-seal-historical-reader-v1.json',
   sha256:'07b8139bcc26ee901dbb739e148bd4a980b5d4b57652e15658a283098a1ffdd0',bytes:7599}));
  assert.equal(nativeSeal.schema_version,1);
  assert.equal(nativeSeal.role,'main-current-native-seal-and-historical-input-programs');
  assert.equal(nativeSeal.line,'main');
  assert.equal(nativeSeal.source_only,true);
  assert.equal(nativeSeal.artifact_or_audit_admission_granted,false);
  assert.deepEqual(nativeSeal.previous,{path:'compatibility/rc/main-current-historical-sass-reader-and-owner-v1.json',
   sha256:'582668337edfa35c87647892c6504d972e7a5ccec8c0d2cee39abe747aa47193',bytes:2081});
  assert.deepEqual(nativeSeal.owner.before,historicalReader.step.after);
  assert.equal(nativeSeal.owner_bound_inputs,historicalReader.bound_inputs+1);
  const nativePaths=nativeSeal.programs.map(row=>row.path);
  assert.deepEqual(nativePaths,['scripts/datepicker-inherited-native-run.mjs','scripts/historical-contract-repair-source.mjs',
   'scripts/rc_acceptance.py','scripts/revalidate-datepicker-inherited.mjs','scripts/revalidate-table-inherited.mjs']);
  assert.deepEqual(nativeSeal.support.map(row=>row.path),['compatibility/rc/main-current-historical-toolchain-reader-v1.json',
   'compatibility/rc/datepicker-inherited-sass-toolchain-main-x64.json']);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',nativeSeal.base,nativeSeal.tip])
   .toString().trim().split('\n'),[...nativePaths,nativeSeal.owner.after.path,...nativeSeal.support.map(ref=>ref.path)].sort());
  for(const ref of nativeSeal.support){
   const current=gitImages(root,[{commit:nativeSeal.tip,path:ref.path}]).get(nativeSeal.tip+':'+ref.path);
   assert.ok(equalBytes(member(ref),current));
  }
  for(const row of nativeSeal.programs){
   assert.ok(!verifierPrograms.has(row.path));
   verifierPrograms.set(row.path,row);
  }
  const replaySource=JSON.parse(member({path:'compatibility/rc/main-relocated-native-browser-replay-source-v1.json',
   sha256:'b54a1a41b21ef8533539d203819e00820805e3573c55ce050033bb05b161b2cc',bytes:2834}));
  assert.equal(replaySource.schema_version,1);
  assert.equal(replaySource.role,'main-relocated-native-browser-replay-source');
  assert.equal(replaySource.line,'main');
  assert.equal(replaySource.source_only,true);
  assert.equal(replaySource.artifact_or_audit_admission_granted,false);
  const {source_commit:replayCommit,source_parent:replayParent}=replaySource;
  assert.equal(inventoryGit(['rev-list','--parents','-n','1',replayCommit]).toString().trim(),replayCommit+' '+replayParent);
  inventoryGit(['merge-base','--is-ancestor',replayCommit,'HEAD']);
  const replayPaths=['scripts/browser-evidence-paths.mjs','scripts/rc_acceptance.py',
   'scripts/revalidate-datepicker-inherited.mjs','scripts/revalidate-overlay-inherited.mjs',
   'scripts/revalidate-table-inherited.mjs','tests/overlay-inherited-live-test.mjs'];
  assert.deepEqual(replaySource.programs.map(row=>row.path),replayPaths);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',replayParent,replayCommit])
   .toString().trim().split('\n'),replayPaths);
  const replayPrograms=new Map(replaySource.programs.map(row=>[row.path,row]));
  for(const path of ['scripts/browser-evidence-paths.mjs','tests/overlay-inherited-live-test.mjs']){
   const {before,after}=replayPrograms.get(path);
   if(before===null){
    assert.equal(path,replayPaths[0]);
    assert.equal(inventoryGit(['ls-tree','-z',replayParent,'--',path]).length,0);
   }else{
    assert.equal(before.path,path);
    matches(gitImages(root,[{commit:replayParent,path}]).get(replayParent+':'+path),before);
   }
   assert.equal(after.path,path);
   matches(gitImages(root,[{commit:replayCommit,path}]).get(replayCommit+':'+path),after);
   member(after);
  }
  const overlaySealRef={path:'compatibility/rc/main-current-overlay-seal-source-v1.json',
   sha256:'0e5f86334c80b79f9c6e0a419a0dabc0c7ed0e11d6496325c890cb2fd18bf005',bytes:2330};
  const overlaySeal=JSON.parse(member(overlaySealRef));
  assert.equal(overlaySeal.schema_version,1);
  assert.equal(overlaySeal.role,'main-current-overlay-seal-source-programs');
  assert.equal(overlaySeal.line,'main');
  assert.equal(overlaySeal.source_only,true);
  assert.equal(overlaySeal.artifact_or_audit_admission_granted,false);
  const {source_commit:overlayCommit,source_parent:overlayParent}=overlaySeal;
  assert.equal(inventoryGit(['rev-list','--parents','-n','1',overlayCommit]).toString().trim(),overlayCommit+' '+overlayParent);
  const overlayPaths=['scripts/check-upstream-audit-disposition.mjs','scripts/rc_acceptance.py',
   'scripts/revalidate-overlay-inherited.mjs','scripts/upstream-overlay-inherited-evidence.mjs'];
  assert.deepEqual(overlaySeal.programs.map(row=>row.path),overlayPaths);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',overlayParent,overlayCommit])
   .toString().trim().split('\n'),overlayPaths);
  for(const {path,before,after,patch_sha256:patch} of overlaySeal.programs){
   assert.equal(after.path,path);
   assert.equal(hash(inventoryGit(['diff','--full-index','--no-ext-diff','--no-textconv',overlayParent,overlayCommit,
    '--',path])),patch);
   if(before===null){
    assert.equal(path,'scripts/revalidate-overlay-inherited.mjs');
    assert.equal(inventoryGit(['ls-tree','-z',overlayParent,'--',path]).length,0);
    assert.deepEqual(inventoryGit(['log','--format=%H','--reverse',overlayParent+'..HEAD','--',path])
     .toString().trim().split('\n'),[overlayCommit,replayCommit]);
    const replay=replayPrograms.get(path);
    assert.deepEqual(replay.before,after);
    const history=gitImages(root,[{commit:overlayCommit,path},{commit:replayParent,path},{commit:replayCommit,path}]);
    const old=history.get(overlayCommit+':'+path),current=history.get(replayCommit+':'+path);
    matches(old,after);
    assert.ok(equalBytes(history.get(replayParent+':'+path),old));
    assert.equal(replay.after.path,path);
    matches(current,replay.after);
    assert.ok(equalBytes(member(replay.after),current));
    verifierSassReaders.set(path,{before:after,after:replay.after,old,current,base:overlayCommit,
     commits:[replayCommit],comparisons:new Map([[after.sha256,{ref:after,bytes:old,commit:overlayCommit}]])});
    continue;
   }
   assert.equal(before.path,path);
   const previous=verifierPrograms.get(path);
   if(previous)assert.deepEqual(previous.steps.at(-1).after,before);
   const step={commit:overlayCommit,parent:overlayParent,before,after};
   verifierPrograms.set(path,{path,before:previous?.before??before,steps:[...(previous?.steps??[]),step]});
  }
  for(const {path,before,after} of overlayLifecycle.programs){
   const prior=verifierPrograms.get(path);
   assert.deepEqual(prior.steps.at(-1).after,before);
   prior.steps.push({commit:overlayLifecycleStep.commit,parent:overlayLifecycleStep.parent,before,after});
  }
  for(const path of ['scripts/rc_acceptance.py','scripts/revalidate-datepicker-inherited.mjs',
   'scripts/revalidate-table-inherited.mjs']){
   const {before,after}=replayPrograms.get(path);
   const prior=verifierPrograms.get(path);
   assert.deepEqual(prior.steps.at(-1).after,before);
   prior.steps.push({commit:replayCommit,parent:replayParent,before,after});
  }
  const {path:historicalPath,before:historicalBefore,...historicalStep}=historicalReader.reader;
  assert.ok(!verifierPrograms.has(historicalPath));
  verifierPrograms.set(historicalPath,{path:historicalPath,before:historicalBefore,
   steps:[{before:historicalBefore,...historicalStep}]});
  for(const {path,before,steps} of verifierPrograms.values()){
   assert.equal(before.path,path);
   assert.ok(steps.length);
   const commits=steps.map(step=>step.commit);
   const continuation=verifierSassReaders.get(path);
   assert.deepEqual(inventoryGit(['log','--format=%H','--reverse',
    verifier.base+'..'+(continuation?.base??'HEAD'),'--',path]).toString().trim().split('\n'),commits);
   const images=gitImages(root,[{commit:verifier.base,path},...steps.flatMap(step=>[
    {commit:step.parent,path},{commit:step.commit,path}])]);
   const old=images.get(verifier.base+':'+path),comparisons=new Map();
   matches(old,before);
   let current=old,prior=before;
   for(const step of steps){
    assert.equal(inventoryGit(['rev-list','--parents','-n','1',step.commit]).toString().trim(),step.commit+' '+step.parent);
    assert.deepEqual(step.before,prior);
    assert.ok(equalBytes(current,images.get(step.parent+':'+path)));
    comparisons.set(prior.sha256,{ref:prior,bytes:current,commit:step.parent});
    current=images.get(step.commit+':'+path);
    assert.equal(step.after.path,path);
    matches(current,step.after);
    prior=step.after;
   }
   if(continuation){
    assert.deepEqual(prior,continuation.before);
    assert.ok(equalBytes(current,continuation.old));
    verifierSassReaders.set(path,{before,after:continuation.after,old,current:continuation.current,
     base:verifier.base,commits:[...commits,...continuation.commits],
     comparisons:new Map([...comparisons,...continuation.comparisons])});
   }else{
    assert.ok(equalBytes(read(path),current));
    verifierSassReaders.set(path,{before,after:prior,old,current,base:verifier.base,commits,comparisons});
   }
  }
  const terminal = JSON.parse(member({path:'compatibility/rc/main-current-sass-terminal-verification-programs-v1.json',
   sha256:'487ef5a6d8d2fa71d8523a35e24a0577e055dedaa92c438d23783a42c09aa44f',bytes:10825}));
  assert.equal(terminal.schema_version,1);
  assert.equal(terminal.role,'main-sass-current-toolchain-verification-programs');
  assert.equal(terminal.line,'main');
  assert.equal(terminal.source_only,true);
  assert.equal(terminal.historical_programs_executed,false);
  assert.equal(terminal.artifact_or_audit_admission_granted,false);
  const {source_base:terminalBase,source_tip:terminalTip,programs:terminalPrograms}=terminal;
  inventoryGit(['merge-base','--is-ancestor',terminalBase,terminalTip]);
  inventoryGit(['merge-base','--is-ancestor',terminalTip,'HEAD']);
  const terminalPaths=terminalPrograms.map(row=>row.path);
  assert.equal(new Set(terminalPaths).size,18);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',terminalBase,terminalTip,'--','scripts'])
   .toString().trim().split('\n'),terminalPaths);
  const terminalImages=gitImages(root,terminalPaths.flatMap(path=>[{commit:terminalBase,path},{commit:terminalTip,path}]));
  for (const {path,before,after,commits} of terminalPrograms) {
   assert.equal(before.path,path);
   assert.equal(after.path,path);
   assert.deepEqual(inventoryGit(['log','--format=%H','--reverse',terminalBase+'..'+(verifierSassReaders.get(path)?.base ?? 'HEAD'),'--',path])
    .toString().trim().split('\n'),commits);
   const old=terminalImages.get(terminalBase+':'+path),current=terminalImages.get(terminalTip+':'+path);
   matches(old,before);matches(current,after);
   assert.ok(equalBytes(member(after),current));
   terminalSassReaders.set(path,{before,after,old,current,base:terminalBase,commits});
  }

  const sassRuntime=JSON.parse(member({path:'compatibility/rc/main-current-sass-node-runtime-followup-v1.json',
   sha256:'8904d0bd0494d0690e972a0ce7b4a50e9a98293dbef000d1cdeaefa923a15e0c',bytes:10323}));
  assert.equal(sassRuntime.role,'main-current-sass-node-runtime-followup');
  assert.equal(sassRuntime.schema_version,1);
  assert.equal(sassRuntime.line,'main');
  assert.equal(sassRuntime.source_only,true);
  assert.equal(sassRuntime.historical_programs_executed,false);
  assert.equal(sassRuntime.artifact_or_audit_admission_granted,false);
  assert.deepEqual([sassRuntime.old_node,sassRuntime.current_node],[apiRuntime.old_node,apiRuntime.current_node]);
  const {source_parent:sassParent,source_commit:sassCommit,changes:sassChanges}=sassRuntime;
  assert.equal(inventoryGit(['rev-list','--parents','-n','1',sassCommit]).toString().trim(),sassCommit+' '+sassParent);
  inventoryGit(['merge-base','--is-ancestor',sassCommit,'HEAD']);
  const sassPaths=sassChanges.map(row=>row.path);
  assert.equal(new Set(sassPaths).size,21);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',sassParent,sassCommit]).toString().trim().split('\n'),sassPaths);
  const sassImages=gitImages(root,sassPaths.flatMap(path=>[{commit:sassParent,path},{commit:sassCommit,path}]));
  const enginePath='scripts/sass-expected-snapshot-engine.mjs';
  const oldEngine=sassImages.get(sassParent+':'+enginePath).toString();
  const newEngine=sassImages.get(sassCommit+':'+enginePath).toString();
  assert.equal(hash(Buffer.from(oldEngine)),sassRuntime.old_engine);
  assert.equal(hash(Buffer.from(newEngine)),sassRuntime.current_engine);
  assert.equal(oldEngine.replace(sassRuntime.old_node,sassRuntime.current_node),newEngine);
  for(const {path,before,after} of sassChanges) {
   assert.match(path,/^scripts\/[a-z0-9_-]+\.(mjs|py)$/);
   assert.equal(path,before.path);
   assert.equal(path,after.path);
   assert.equal(inventoryGit(['log','--format=%H',sassParent+'..'+toolHistoryEnd(path),'--',path]).toString().trim(),sassCommit);
   const old=sassImages.get(sassParent+':'+path),current=sassImages.get(sassCommit+':'+path);
   matches(old,before);
   matches(current,after);
   let edited=old.toString().replaceAll(sassRuntime.old_node,sassRuntime.current_node).replaceAll(sassRuntime.old_engine,sassRuntime.current_engine);
   const manifests=/const oldManifest='([a-f0-9]{64})',newManifest='([a-f0-9]{64})';/.exec(edited);
   if(manifests) {
    const [,oldManifest,currentManifest]=manifests;
    const previousProjection=hash(Buffer.from(oldEngine.replace(oldManifest,currentManifest)));
    const currentProjection=hash(Buffer.from(newEngine.replace(oldManifest,currentManifest)));
    edited=edited.replace(previousProjection,currentProjection);
   }
   assert.ok(equalBytes(Buffer.from(edited),current),'unexpected Sass runtime edit '+path);
   assert.ok(equalBytes(member(after),current));
   nodeSassReaders.set(path,{before,after,old,current,commit:sassCommit});
  }
  const followup = JSON.parse(member({path:'compatibility/rc/current-main-sass-source-reader-followups-v1.json',
   sha256:'1389654a1a2732d2450a634fbf49007ac9190e7d6780ef43ff802eb87416a880',bytes:9667}));
  assert.equal(followup.schema_version,1);
  assert.equal(followup.role,'current-main-sass-source-reader-followups');
  assert.equal(followup.line,'main');
  assert.equal(followup.source_only,true);
  assert.equal(followup.historical_programs_executed,false);
  assert.equal(followup.artifact_or_audit_admission_granted,false);
  const {source_base: followupBase,source_tip: followupTip,groups} = followup;
  assert.deepEqual(Object.keys(groups),['select_layout','tool_history','isolated_density']);
  assert.deepEqual(Object.values(groups).map(rows=>rows.length),[2,10,4]);
  inventoryGit(['merge-base','--is-ancestor',followupBase,followupTip]);
  inventoryGit(['merge-base','--is-ancestor',followupTip,'HEAD']);
  const followupRows = Object.values(groups).flat();
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',followupBase,followupTip])
   .toString().trim().split('\n'),followupRows.map(row=>row.path).sort());
  const followupImages = gitImages(root,followupRows.flatMap(({path})=>[
   {commit:followupBase,path},{commit:followupTip,path},
  ]));
  for (const row of followupRows) {
   const {path,before,after,commits} = row;
   assert.equal(path,before.path);
   assert.equal(path,after.path);
   assert.ok(!sassReaderFollowups.has(path));
   const runtime=nodeSassReaders.get(path);
   if(runtime)assert.deepEqual(after,runtime.before);
   const expectedCommits=runtime?[...commits,runtime.commit]:commits;
   assert.deepEqual(inventoryGit(['log','--format=%H','--reverse',followupBase+'..'+toolHistoryEnd(path),'--',path])
    .toString().trim().split('\n'),expectedCommits);
   const previous = followupImages.get(followupBase+':'+path);
   const bytes = followupImages.get(followupTip+':'+path);
   matches(previous,before);
   matches(bytes,after);
   assert.ok(equalBytes(member(after),bytes));
   sassReaderFollowups.set(path,{...row,previous,bytes});
  }
  const admission = JSON.parse(member({
   path: 'compatibility/rc/current-main-form-field-admission-source-v1.json',
   sha256: '0885c9c362be9b0a1a23092ab54ba76748a66a27d6ceebc01c89d31fb3aa91be', bytes: 14135,
  }));
  assert.equal(admission.schema_version, 1);
  assert.equal(admission.role, 'main-current-form-field-admission-source');
  assert.equal(admission.line, 'main');
  assert.equal(admission.source_only, true);
  assert.equal(admission.historical_programs_executed, false);
  assert.equal(admission.artifact_or_audit_admission_granted, false);
  assert.equal(admission.g11_claim, 'not-passed');
  const {source_base: admissionBase, source_tip: admissionTip, changes: admissionChanges} = admission;
  assert.equal(admissionBase, 'e6d95eb58f5e39c73ae5f98ffcc363082fb8c991');
  assert.equal(admissionTip, '9bc03e83b50d598d3acd6256b1092731e656c913');
  inventoryGit(['merge-base', '--is-ancestor', admissionBase, admissionTip]);
  inventoryGit(['merge-base', '--is-ancestor', admissionTip, 'HEAD']);
  const changedPaths = admissionChanges.map(row => row.path);
  assert.equal(new Set(changedPaths).size, 26);
  const changeStatus = admissionChanges.map(({path,before}) => (before ? 'M' : 'A') + '\t' + path);
  assert.deepEqual(inventoryGit(['diff','--name-status','--no-renames',admissionBase+'..'+admissionTip])
   .toString().trim().split('\n'), changeStatus);
  const authoredTests=JSON.parse(member({path:'compatibility/rc/main-current-authored-use-verifier-tests-v1.json',sha256:'069388d35a6aca5d303a5cb40832e4eb324158741661acca1eca46dd04cdc2a4',bytes:1279}));
  assert.equal(authoredTests.schema_version,1);
  assert.equal(authoredTests.line,'main');
  assert.equal(authoredTests.role,'main current authored use verifier test source transitions');
  assert.equal(authoredTests.source_only,true);
  assert.equal(authoredTests.artifact_or_audit_admission_granted,false);
  assert.equal(authoredTests.commit,currentAuthored.step.commit);
  assert.equal(authoredTests.parent,currentAuthored.step.parent);
  const testPaths=authoredTests.programs.map(row=>row.path);
  assert.deepEqual(testPaths,['tests/current_authored_full_admission_probe.mjs','tests/current_authored_physical_frame_probe.mjs']);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',authoredTests.parent,authoredTests.commit,'--','tests/'])
   .toString().trim().split('\n'),testPaths);
  const testImages=gitImages(root,authoredTests.programs.flatMap(({path})=>[
   {commit:authoredTests.parent,path},{commit:authoredTests.commit,path},
  ]));
  for(const {path,before,after} of authoredTests.programs){
   const old=testImages.get(authoredTests.parent+':'+path),current=testImages.get(authoredTests.commit+':'+path);
   assert.deepEqual(admissionChanges.find(row=>row.path===path).after,before);
   matches(old,before);
   matches(current,after);
   assert.ok(equalBytes(member(after),current));
   assert.equal(inventoryGit(['log','--format=%H','--reverse',authoredTests.parent+'..HEAD','--',path]).toString().trim(),authoredTests.commit);
   assert.ok(!verifierSassReaders.has(path));
   verifierSassReaders.set(path,{before,after,old,current,base:authoredTests.parent,commits:[authoredTests.commit],
    comparisons:new Map([[before.sha256,{ref:before,bytes:old,commit:authoredTests.parent}]])});
  }
  const admissionImages = gitImages(root, admissionChanges.flatMap(({path,before}) =>
   [...(before ? [{commit: admissionBase,path}] : []), {commit: admissionTip,path}]));
  for (const {path, commits, before, after} of admissionChanges) {
   assert.equal(path, after.path);
   const nodeApi=nodeApiReaders.get(path);
   if(nodeApi)assert.deepEqual(after,nodeApi.before);
   const expectedCommits=nodeApi?[...commits,nodeApi.commit]:commits;
   assert.deepEqual(inventoryGit(['log','--format=%H','--reverse',admissionBase+'..'+toolHistoryEnd(path),'--',path])
    .toString().trim().split('\n'), expectedCommits);
   const current = admissionImages.get(admissionTip+':'+path);
   matches(current, after);
   assert.ok(equalBytes(member(after), current));
   if (before) {
    assert.equal(path, before.path);
    const old = admissionImages.get(admissionBase+':'+path);
    matches(old, before);
    formFieldAdmission.set(path, {before, after, old, current, commits});
   }
  }
  const history = currentInventory.owner_history;
  assert.equal(history.length, 35);
  assert.deepEqual(history.map(row => row.path), Array(history.length).fill(ownerPath));
  const ownerRuntime=JSON.parse(member({path:'compatibility/rc/main-current-inventory-node-runtime-owner-v1.json',
   sha256:'5bf2fe0abbbf20271d34a54ecec5b09926a8f168fda131f5f02c1deac50a04f1',bytes:772}));
  assert.equal(ownerRuntime.schema_version,1);
  assert.equal(ownerRuntime.role,'main-current-inventory-node-runtime-owner');
  assert.equal(ownerRuntime.line,'main');
  assert.equal(ownerRuntime.source_only,true);
  assert.equal(ownerRuntime.historical_programs_executed,false);
  assert.equal(ownerRuntime.artifact_or_audit_admission_granted,false);
  assert.equal(ownerRuntime.parent,sassCommit);
  assert.equal(ownerRuntime.before.path,ownerPath);
  assert.equal(ownerRuntime.after.path,ownerPath);
  assert.equal(inventoryGit(['rev-list','--parents','-n','1',ownerRuntime.commit]).toString().trim(),ownerRuntime.commit+' '+ownerRuntime.parent);
  const ownerTerminal=JSON.parse(member({path:'compatibility/rc/main-current-inventory-terminal-owner-v1.json',
   sha256:'951ec7d206db6986aaeb55fc297df1364ddfe8efe5c9cf7cac398fd6dc1dbba7',bytes:1610}));
  assert.equal(ownerTerminal.schema_version,1);
  assert.equal(ownerTerminal.role,'main-current-inventory-source-terminal-owner');
  assert.equal(ownerTerminal.line,'main');
  assert.equal(ownerTerminal.source_only,true);
  assert.equal(ownerTerminal.historical_programs_executed,false);
  assert.equal(ownerTerminal.artifact_or_audit_admission_granted,false);
  assert.deepEqual(ownerTerminal.previous,{path:'compatibility/rc/main-current-inventory-node-runtime-owner-v1.json',
   sha256:'5bf2fe0abbbf20271d34a54ecec5b09926a8f168fda131f5f02c1deac50a04f1',bytes:772});
  assert.equal(ownerTerminal.steps.length,2);
  const overlayOwner=JSON.parse(member({path:'compatibility/rc/main-current-overlay-seal-owner-v1.json',
   sha256:'8ad50c00ef97fc18c814cb0576980943d538839adc52091c38d906d39fbf2fb7',bytes:996}));
  assert.equal(overlayOwner.schema_version,1);
  assert.equal(overlayOwner.role,'main-current-overlay-seal-inventory-owner');
  assert.equal(overlayOwner.line,'main');
  assert.equal(overlayOwner.source_only,true);
  assert.equal(overlayOwner.artifact_or_audit_admission_granted,false);
  assert.deepEqual(overlayOwner.source_programs,overlaySealRef);
  assert.deepEqual(overlayOwner.owner.before,nativeSeal.owner.after);
  assert.equal(overlayOwner.bound_inputs,nativeSeal.owner_bound_inputs+1);
  assert.deepEqual(inventoryGit(['diff','--name-only','--no-renames',overlayOwner.owner.parent,overlayOwner.owner.commit])
   .toString().trim().split('\n'),[overlaySealRef.path,ownerPath]);
  const ownerTransitions=[...ownerTerminal.steps,frozenInventoryOwner.step,buildInventoryOwner.step,
   historicalReader.step,nativeSeal.owner,overlayOwner.owner];
  const actualHistory = inventoryGit(['log', '--format=%H', '--reverse', `${owner38.source_base}..${toolHistoryEnd(ownerPath)}`, '--', ownerPath]);
  assert.deepEqual(actualHistory.toString().trim().split('\n'),
   [...history.map(row => row.commit),ownerRuntime.commit,...ownerTransitions.map(row=>row.commit)]);
  const sourceSupport = [...currentInventory.live, ...currentInventory.authored_tool_support,
   currentInventory.ordinary_density_source, ...currentInventory.isolated_density_sources];
  const committed = gitImages(root, [...history, ...sourceSupport]);
  const referenceAt = ({commit, ...ref}) => ref;
  const committedAt = ({commit, path}) => committed.get(`${commit}:${path}`);
  for (const row of [...history, ...currentInventory.live]) matches(committedAt(row), row);
  assert.deepEqual(referenceAt(history[0]), owner38.after);
  assert.ok(equalBytes(committedAt(history[0]), owner38Bytes));
  assert.deepEqual(ownerRuntime.before,referenceAt(history.at(-1)));
  const ownerRuntimeImages=gitImages(root,[{commit:ownerRuntime.parent,path:ownerPath},{commit:ownerRuntime.commit,path:ownerPath}]);
  const priorOwner=ownerRuntimeImages.get(ownerRuntime.parent+':'+ownerPath);
  let currentOwner=ownerRuntimeImages.get(ownerRuntime.commit+':'+ownerPath);
  assert.ok(equalBytes(priorOwner,committedAt(history.at(-1))));
  matches(currentOwner,ownerRuntime.after);
  let ownerCurrent=ownerRuntime.after;
  const ownerSteps=[{ref:ownerCurrent,bytes:currentOwner}];
  for(const {commit,parent,before,after} of ownerTransitions){
   assert.equal(inventoryGit(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
   assert.equal(after.path,ownerPath);
   assert.deepEqual(before,ownerCurrent);
   const images=gitImages(root,[{commit:parent,path:ownerPath},{commit,path:ownerPath}]);
   assert.ok(equalBytes(images.get(parent+':'+ownerPath),currentOwner));
   currentOwner=images.get(commit+':'+ownerPath);
   matches(currentOwner,after);
   ownerCurrent=after;
   ownerSteps.push({ref:ownerCurrent,bytes:currentOwner});
  }
  assert.ok(equalBytes(member(ownerCurrent),currentOwner));
  const ownerLocal = readFileSync(fileURLToPath(new URL('./current-inventory-source-subject.mjs', import.meta.url)));
  const activeOwner = verifierSassReaders.get(ownerPath);
  assert.equal(activeOwner === undefined, formInventoryOwner === undefined);
  assert.ok(equalBytes(ownerLocal,activeOwner?.current ?? currentOwner));
  const ownerModule = requireLocal('./current-inventory-source-subject.mjs');
  assert.equal(hash(functionToString.call(ownerModule.currentInventorySourceSubject)),
   formInventoryOwner?.sha256 ?? overlayOwner.factory_sha256);
  bidiInventory = ownerModule.currentInventorySourceSubject({root});
  const inventoryBound = new Map(bidiInventory.bound.map(ref => [ref.path, ref]));
  assert.equal(inventoryBound.size, bidiInventory.bound.length);
  // The pointer fixture adds five physical inputs. The expanded lifecycle
  // inventory also reads the Tabs group spec, in addition to the original set.
  const lifecycleSupport = [
   {"path": "projects/ngx-material-legacy/legacy-tabs/tab-group.spec.ts", "sha256": "ecad39430a3b09fb4eff16dc708c29dac36368daddc4815c095703d9959eb2bd", "bytes": 52028},
   {"path": "scripts/browser-required-cells.mjs", "sha256": "ebc6979ec17128a48726003e4cffab84593e54c95df70b60f1840d35cb5681b4", "bytes": 69512},
   {"path": "scripts/browser-required-probe.js", "sha256": "b7d529e09c1819656b21e882a380a463eb0a022b96b1797e8854d2e858c89dba", "bytes": 36889},
   {"path": "scripts/browser-webkit-session.py", "sha256": "67ca3aac9905552ee8d90053252a98a74bb7add817d7d42fe223f86bce7e9a93", "bytes": 6798},
   {"path": "scripts/ripple-delegation-lifetime-fixture.mjs", "sha256": "9fbd9bc2587cfee82edbc8007fc1c596f1a08344127b8382809ca92b1604f489", "bytes": 17031},
   {"path": "tests/ripple_delegation_fixture_subject.mjs", "sha256": "d3834169468e7c40ad746fff03303bb8dd237467de98d039101c4b90a89679a8", "bytes": 11371},
  ];
  assert.equal(inventoryBound.size,(formInventoryOwner?.bound ?? overlayOwner.bound_inputs) + lifecycleSupport.length);
  for (const ref of lifecycleSupport) assert.deepEqual(inventoryBound.get(ref.path), ref);
  for(const ref of historicalSupport)assert.deepEqual(inventoryBound.get(ref.path),ref);
  assert.deepEqual(inventoryBound.get(nativeSeal.support[0].path),nativeSeal.support[0]);
  assert.deepEqual(inventoryBound.get(overlaySealRef.path),overlaySealRef);
  assert.equal(new Set(currentInventory.live_owner_support.map(ref => ref.path)).size,
    currentInventory.live_owner_support.length);
  for (const ref of currentInventory.live_owner_support) {
   const runtime=nodeSassReaders.get(ref.path);
   if(runtime)assert.deepEqual(ref,runtime.before);
   assert.deepEqual(inventoryBound.get(ref.path),
    verifierSassReaders.get(ref.path)?.after ?? terminalSassReaders.get(ref.path)?.after ?? runtime?.after ?? ref);
  }
  const retainedBidi = currentInventory.retained_bidi_successor;
  assert.deepEqual(inventoryBound.get(retainedBidi.path), retainedBidi);
  const peerRole = currentInventory.peer_role_successor;
  assert.deepEqual(inventoryBound.get(peerRole.path), peerRole);
  const retainedBuild = currentInventory.retained_build_successor;
  assert.deepEqual(inventoryBound.get(retainedBuild.path), retainedBuild);
  const testLedger = currentInventory.test_ledger_tool_successor;
  assert.deepEqual(inventoryBound.get(testLedger.path), testLedger);
  const peerRef = currentInventory.form_field_peer_programs;
  assert.deepEqual(inventoryBound.get(peerRef.path), peerRef);
  formFieldPeer = JSON.parse(member(peerRef));
  assert.equal(formFieldPeer.schema_version, 1);
  assert.equal(formFieldPeer.role, 'main-current-form-field-peer-state-programs');
  assert.equal(formFieldPeer.line, 'main');
  assert.equal(formFieldPeer.source_only, true);
  assert.equal(formFieldPeer.historical_programs_executed, false);
  assert.equal(formFieldPeer.release_admission_granted, false);
  assert.equal(formFieldPeer.g11_claim, 'not-passed');
  assert.equal(formFieldPeer.parent, 'fb4395c867538ab9bbe01c4b7eaf00b77008d49a');
  assert.equal(formFieldPeer.commit, 'df139355c43977f4676cc5e2cf0c9ea0802a9a2f');
  assert.equal(inventoryGit(['rev-list','--parents','-n','1',formFieldPeer.commit]).toString().trim(),
   formFieldPeer.commit + ' ' + formFieldPeer.parent);
  inventoryGit(['merge-base', '--is-ancestor', formFieldPeer.commit, 'HEAD']);
  const expectedPeerPaths = ['scripts/current-sass-source.mjs', 'scripts/current_sass_source.py',
   'scripts/current-tool-matrix-source.mjs', 'scripts/current_tool_matrix_source.py',
   'scripts/main-sass-graph-successor-v2.mjs', 'scripts/main_sass_graph_successor_v2.py'];
  assert.deepEqual(formFieldPeer.transitions.map(row => row.path), expectedPeerPaths);
  for (const row of formFieldPeer.transitions) {
   assert.equal(row.path, row.before.path);
   assert.equal(row.path, row.after.path);
   const before = inventoryGit(['show', formFieldPeer.parent + ':' + row.path]);
   const bytes = inventoryGit(['show', formFieldPeer.commit + ':' + row.path]);
   matches(before, row.before);
   matches(bytes, row.after);
   assert.ok(equalBytes(member(row.after), bytes));
   formFieldPrograms.set(row.path, {...row, bytes, previous: before});
   formFieldComparisons.set(row.path, {before: row.before, after: row.after, old: before});
  }
  for (const ref of formFieldPeer.support) {
   const bytes = inventoryGit(['show', formFieldPeer.commit + ':' + ref.path]);
   matches(bytes, ref);
   assert.ok(equalBytes(member(ref), bytes));
  }
  const productRef = formFieldPeer.support.find(ref => ref.path ===
   'compatibility/rc/current-main-form-field-peer-state-source-v1.json');
  const product = JSON.parse(member(productRef));
  assert.equal(product.commit, formFieldPeer.parent);
  assert.equal(product.parent, 'adac06a848dae9e39412f6f321b70379b555c7d1');
  assert.equal(inventoryGit(['rev-list','--parents','-n','1',product.commit]).toString().trim(),
   product.commit + ' ' + product.parent);
  assert.deepEqual(product.transitions.map(row => row.path), [
   'projects/ngx-material-legacy/legacy-form-field/form-field.ts',
   'projects/ngx-material-legacy/legacy-form-field/form-field.html']);
  for (const {path, before, after} of product.transitions) {
   const old = inventoryGit(['show', product.parent + ':' + path]);
   matches(old, before);
   const current = inventoryGit(['show', product.commit + ':' + path]);
   matches(current, after);
   assert.ok(equalBytes(member(after), current));
   formFieldComparisons.set(path, {before, after, old});
  }
  const selectLayout = currentInventory.select_layout_program_successor;
  assert.deepEqual(inventoryBound.get(selectLayout.path),selectLayout);
  const selectLayoutProof = JSON.parse(member(selectLayout));
  assert.equal(selectLayoutProof.role,'current-main-select-layout-program-source');
  assert.equal(selectLayoutProof.line,'main');
  for (const step of [...selectLayoutProof.transitions,...currentInventory.select_layout_sass_successor]) {
   const {path,source_parent:parent,source_commit:commit}=step;
   assert.equal(inventoryGit(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
   const peer = formFieldPrograms.get(path) ?? sassReaderFollowups.get(path);
   const history = peer ? [...(peer.commits ?? [formFieldPeer.commit]).toReversed(),commit] : [commit];
   const runtime = nodeSassReaders.get(path);
   if(runtime)history.unshift(runtime.commit);
   assert.deepEqual(inventoryGit(['log','--format=%H',parent+'..'+toolHistoryEnd(path),'--',path])
    .toString().trim().split('\n'), history);
   const clean = ({path,sha256,bytes}) => ({path,sha256,bytes});
   if(runtime)assert.deepEqual(clean(peer?.after ?? step.after),runtime.before);
   const before = clean(step.before), after = clean(step.after);
   matches(inventoryGit(['show',parent+':'+path]),before);
   const image=inventoryGit(['show',commit+':'+path]);
   matches(image, after);
   if (peer) {
    assert.deepEqual(after, peer.before);
    assert.ok(equalBytes(image, peer.previous));
   } else assert.ok(equalBytes(member(after),image));
   assert.ok(!selectLayoutImages.has(path));
   selectLayoutImages.set(path,{before,after,bytes:image});
  }
  assert.equal(selectLayoutImages.size,10);
  const layoutValidator = currentInventory.select_layout_validator_successor;
  assert.deepEqual(inventoryBound.get(layoutValidator.path),
   verifierSassReaders.get(layoutValidator.path)?.after ??
   terminalSassReaders.get(layoutValidator.path)?.after ?? layoutValidator.after);
  const viewportMotion = currentInventory.viewport_motion_successor;
  assert.deepEqual(inventoryBound.get(viewportMotion.path), viewportMotion);
  const tabBase = currentInventory.tab_base_successor;
  assert.deepEqual(inventoryBound.get(tabBase.path), tabBase);
  const autocomplete = currentInventory.autocomplete_successor;
  assert.deepEqual(inventoryBound.get(autocomplete.path), autocomplete);
  const snack = currentInventory.snack_successor;
  assert.deepEqual(inventoryBound.get(snack.path), snack);
  const activeTabs = currentInventory.active_tabs_successor;
  assert.deepEqual(inventoryBound.get(activeTabs.path), activeTabs);
  const tooltipAndSpinner = currentInventory.tooltip_and_spinner_successor;
  assert.deepEqual(inventoryBound.get(tooltipAndSpinner.path), tooltipAndSpinner);
  const lateProgram = currentInventory.late_program_successor;
  assert.deepEqual(inventoryBound.get(lateProgram.path), lateProgram);
  const program = JSON.parse(member(lateProgram));
  assert.equal(program.role, 'current-inventory-late-program-source-successor');
  const autocompleteReadersRef = inventoryBound.get('compatibility/rc/current-inventory-autocomplete-test-readers-v1.json');
  const autocompleteReaders = JSON.parse(member(autocompleteReadersRef));
  assert.equal(autocompleteReaders.role, 'main-current-autocomplete-test-readers');
  assert.deepEqual(autocompleteReaders.prior, lateProgram);
  for (const {source_parent, ...transition} of program.updates) {
   const declared = currentInventory.domain_tool_history.find(row => row.path === transition.path);
   const next = autocompleteReaders.transitions.find(row => row.path === transition.path);
   if (next) {
    assert.deepEqual(next.before, transition.after);
    assert.deepEqual(declared, {...transition, after: next.after, commits: [...transition.commits, autocompleteReaders.commit]});
   } else assert.deepEqual(declared, transition);
  }
  for (const ref of inventoryBound.values()) member(ref);
  assert.deepEqual(currentInventory.live.map(row => row.path), ['scripts/check-upstream-audit-disposition.mjs',
    'scripts/authored-use-inventory.mjs', 'compatibility/f10/authored-dependency-dispositions.json']);
  for (const row of sourceSupport) {
   const current = sassReaderFollowups.get(row.path);
   if (current) {
    assert.deepEqual(referenceAt(row),current.before);
    assert.ok(equalBytes(committedAt(row),current.previous));
   } else assert.ok(equalBytes(member(referenceAt(row)), committedAt(row)));
  }

  const bidi = JSON.parse(member(bidiOwner.bidi_packet));
  assert.equal(bidi.role, 'main-bidi-current-inventory-source-routing');
  assert.equal(bidi.g11_claim, 'not-passed');
  [bidiChecker, bidiHelper] = bidi.updates;
  const [priorChecker, priorHelper] = currentInventory.live.map(referenceAt);
  const checkerContinuation=verifierSassReaders.get(priorChecker.path);
  assert.deepEqual(checkerContinuation.before,priorChecker);
  const currentChecker=checkerContinuation.after;
  const helperContinuation=frozenCurrentPeer.programs.find(row=>row.path===priorHelper.path);
  assert.deepEqual(helperContinuation.before,priorHelper);
  const callerHelper=verifierSassReaders.get(priorHelper.path);
  assert.deepEqual(callerHelper.before,helperContinuation.after);
  assert.deepEqual(callerHelper.commits,[
   'fc2685befdf0d7d4af0027114e596a811eb7b5fd',
   'df184961bb67b1cabdfcca00129ee93ff5944345'
  ]);
  const currentHelper=callerHelper.after;
  const tabsHelper = currentInventory.tabs_review_helper;
  const frozenHelper = currentInventory.frozen_review_helper;
  const tooltipProgram = JSON.parse(member(tooltipAndSpinner)).bidi_programs.find(row => row.path === currentHelper.path);
  assert.deepEqual(tabsHelper.before, tooltipProgram.after);
  assert.deepEqual(tabsHelper.after, frozenHelper.before);
  assert.deepEqual(frozenHelper.after, priorHelper);
  assert.equal(frozenHelper.commit, currentInventory.live[1].commit);
  assert.deepEqual(inventoryBound.get(frozenHelper.evidence.path),frozenHelper.evidence);
  for (const step of [tabsHelper,frozenHelper]) {
   assert.equal(inventoryGit(['rev-list','--parents','-n','1',step.commit]).toString().trim(),
    step.commit+' '+step.parent);
   assert.ok(equalBytes(inventoryGit(['show',step.parent+':'+currentHelper.path]),
    bidiInventory.comparisonBytes(step.before)));
  }
  assert.equal(bidiChecker.path, currentChecker.path);
  assert.equal(bidiHelper.path, currentHelper.path);
  assert.deepEqual(bidiInventory.qualify(bidiChecker.before), currentChecker);
  assert.deepEqual(bidiInventory.qualify(bidiHelper.before), currentHelper);
  const helperIdentities = [bidiHelper.before, bidiHelper.after, tabsHelper.before, frozenHelper.before,priorHelper,helperContinuation.after].map(ref => ({ref,
    bytes: bidiInventory.comparisonBytes(ref)}));
  helperIdentities.push({ref: currentHelper, bytes: member(currentHelper)});
  domainOverlays.set(bidiHelper.path, {update: {...bidiHelper, after: currentHelper}, identities: helperIdentities});
  domainOverlays.set(ownerPath, {update: {path: ownerPath, before: bidiOwner.before, after: ownerCurrent},
    identities: [{ref: bidiOwner.before, bytes: ownerOld}, {ref: bidiOwner.after, bytes: ownerNew},
      ...history.map(row => ({ref: referenceAt(row), bytes: committedAt(row)})),...ownerSteps]});
  bidiOwner = {...bidiOwner, after: ownerCurrent};
  const authenticateHistory = transition => {
    const {path, base, commits, before, after} = transition;
    assert.equal(before.path, path);
    assert.equal(after.path, path);
    assert.ok(commits.length);
    const continued = formFieldAdmission.get(path) ?? sassReaderFollowups.get(path);
    if (continued) assert.deepEqual(after, continued.before);
    let qualifiedHistory = continued ? [...commits, ...continued.commits] : commits;
    let qualifiedAfter = continued?.after ?? after;
    const nodeApi = nodeReader(path);
    const intermediate = [...(transition.intermediate ?? [])];
    if (nodeApi) {
     assert.deepEqual(qualifiedAfter,nodeApi.before);
     intermediate.push({commit:qualifiedHistory.at(-1),ref:qualifiedAfter});
     qualifiedHistory = [...qualifiedHistory,nodeApi.commit];
     qualifiedAfter = nodeApi.after;
    }
    const terminal=terminalSassReaders.get(path);
    if(terminal){
     assert.deepEqual(qualifiedAfter,terminal.before);
     intermediate.push({commit:qualifiedHistory.at(-1),ref:qualifiedAfter});
     qualifiedHistory=[...qualifiedHistory,...terminal.commits];
     qualifiedAfter=terminal.after;
    }
    const verifier=verifierSassReaders.get(path);
    if(verifier){
     assert.deepEqual(qualifiedAfter,verifier.before);
     for(const {ref,commit} of verifier.comparisons.values())intermediate.push({ref,commit});
     qualifiedHistory=[...qualifiedHistory,...verifier.commits];
     qualifiedAfter=verifier.after;
    }
    assert.deepEqual(inventoryGit(['log', '--format=%H', '--reverse', `${base}..HEAD`, '--', path])
      .toString().trim().split('\n'), qualifiedHistory);
    const last = qualifiedHistory.at(-1);
    const latest = gitImages(root, [{commit: last, path}]).get(`${last}:${path}`);
    assert.ok(equalBytes(member(qualifiedAfter), latest));
    return {base, before, after: qualifiedAfter, commits: qualifiedHistory, bytes: latest, intermediate};
  };
  for (const transition of [...currentInventory.c02_tool_history, ...currentInventory.hint_tool_history, ...currentInventory.retained_tool_history, ...currentInventory.domain_tool_history, ...currentInventory.v3_support_history]) {
   assert.ok(!sassToolCurrent.has(transition.path));
   sassToolCurrent.set(transition.path, authenticateHistory(transition));
  }
  const tabMotion = currentInventory.retained_tabs_motion_source;
  assert.equal(tabMotion.path, 'compatibility/rc/main-tabs-finite-motion-source-v1.json');
  const tabMotionTool = currentInventory.v3_support_history.find(row => row.path === 'scripts/tabs-finite-source-successor.mjs');
  assert.equal(tabMotion.commit, tabMotionTool.commits.at(-1));
  const tabMotionBytes = gitImages(root, [tabMotion]).get(tabMotion.commit + ':' + tabMotion.path);
  assert.ok(equalBytes(member(referenceAt(tabMotion)), tabMotionBytes));
  for (const transition of currentInventory.inventory_support_history) {
   const key = transition.base + ':' + transition.path;
   assert.ok(!inventorySupportCurrent.has(key));
   inventorySupportCurrent.set(key, authenticateHistory(transition));
  }
  for (const transition of currentInventory.routing_tool_history) {
   const current = authenticateHistory(transition);
   assert.ok(!routingToolCurrent.has(transition.path));
   assert.deepEqual(transition.intermediate.map(row => row.commit), transition.commits.slice(0, -1));
   const historical = gitImages(root, transition.intermediate.map(({commit}) => ({commit, path: transition.path})));
   current.intermediate = transition.intermediate.map(({commit, ref}) => {
    assert.equal(ref.path, transition.path);
    const bytes = historical.get(commit + ':' + ref.path); matches(bytes, ref);
    return {ref, bytes};
   });
   routingToolCurrent.set(transition.path, current);
  }
 }
 const c02Images=new Map();if(line==='main'){const packet=JSON.parse(member({path:'compatibility/rc/current-sass-c02-source-successor-v1.json',sha256:'c04e7b8045118269356d8459107b48aada152bf466cea85f226ebccb2e2d8319',bytes:86474}));assert.equal(packet.schema_version,1);assert.equal(packet.role,'current-sass-c02-source-successor');assert.equal(packet.source_parent,'b266037512764956bf88ad508756bc90373bd7f2');assert.equal(packet.source_commit,'c8be86cbda8f21c9aa3a73caa4c11e786994d77f');assert.equal(packet.source_only,true);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.artifact_or_audit_admission_granted,false);assert.equal(packet.g11_claim,'not-passed');const env={PATH:process.env.PATH,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',packet.source_commit],{cwd:root,env,encoding:'utf8'}).trim(),packet.source_commit+' '+packet.source_parent);runGit(['--no-replace-objects','merge-base','--is-ancestor',packet.source_commit,'HEAD'],{cwd:root,env});assert.equal(packet.transitions.length,12);const ims=gitImages(root,packet.transitions.flatMap(x=>[{commit:packet.source_parent,path:x.path},{commit:packet.source_commit,path:x.path}]));for(const update of packet.transitions){const before=ims.get(packet.source_parent+':'+update.path),after=edited(before,update.edits);matches(before,update.before);matches(after,update.after);assert.ok(equalBytes(after,ims.get(packet.source_commit+':'+update.path)));const current=sassToolCurrent.get(update.path);
   if(current){assert.equal(current.base,packet.source_commit);assert.deepEqual(current.before,update.after);}
   else assert.ok(equalBytes(member(update.after),after));
   c02Images.set(update.path,{update,before,after});}for(const ref of packet.new_committed_inputs){const committed=gitImages(root,[{commit:packet.source_commit,path:ref.path}]).get(packet.source_commit+':'+ref.path);matches(committed,ref);assert.ok(equalBytes(member(ref),committed));}}
 const hintImages=new Map();if(line==='main'){const packet=JSON.parse(member({path:'compatibility/rc/current-sass-authored-hint-source-v1.json',sha256:'c3b6d4d2a671ce3155995cffbfbca7ae9fea211a4bbd5367fb571559cc06db26',bytes:16631}));assert.equal(packet.schema_version,1);assert.equal(packet.role,'current-sass-authored-hint-source-successor');assert.equal(packet.source_parent,'2f67cf16620b7a91cd25c029f814f9744d187a88');assert.equal(packet.source_commit,'5d366f7a97e96dffa390d3b4da102e7d113066bf');assert.equal(packet.source_only,true);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.artifact_or_audit_admission_granted,false);assert.equal(packet.g11_claim,'not-passed');const env={PATH:process.env.PATH,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',packet.source_commit],{cwd:root,env,encoding:'utf8'}).trim(),packet.source_commit+' '+packet.source_parent);runGit(['--no-replace-objects','merge-base','--is-ancestor',packet.source_commit,'HEAD'],{cwd:root,env});assert.deepEqual(packet.updates.map(x=>x.path),['scripts/authored-additional-use-baseline.mjs','scripts/form-field-retired-use.mjs','compatibility/f10/authored-dependency-current-dispositions.json']);const ims=gitImages(root,packet.updates.flatMap(x=>[{commit:packet.source_parent,path:x.path},{commit:packet.source_commit,path:x.path}]));for(const update of packet.updates){const before=ims.get(packet.source_parent+':'+update.path),after=edited(before,update.edits);matches(before,update.before);matches(after,update.after);assert.ok(equalBytes(after,ims.get(packet.source_commit+':'+update.path)));const current=sassToolCurrent.get(update.path);
   if(current){assert.equal(current.base,packet.source_commit);assert.deepEqual(current.before,update.after);}
   else assert.ok(equalBytes(member(update.after),after));
   hintImages.set(update.path,{update,before,after});}for(const ref of packet.support){const committed=gitImages(root,[{commit:packet.source_commit,path:ref.path}]).get(packet.source_commit+':'+ref.path);matches(committed,ref);assert.ok(equalBytes(member(ref),committed));}const roster=hintImages.get('compatibility/f10/authored-dependency-current-dispositions.json'),a=JSON.parse(roster.before),b=JSON.parse(roster.after);assert.equal(a.symbol_uses.length,336);assert.equal(b.symbol_uses.length,336);assert.equal(a.symbol_uses.filter((row,i)=>JSON.stringify(row)!==JSON.stringify(b.symbol_uses[i])).length,13);assert.deepEqual({...b,symbol_uses:a.symbol_uses,current_source_population_sha256:a.current_source_population_sha256,current_source_files:a.current_source_files,source_snapshot_history:a.source_snapshot_history},a);}
 const faultExecutionPrograms = new Map();
 const faultExecutionData = ref => {
  const continuation = faultExecutionPrograms.get(ref.path);
  if (!continuation) return member(ref);
  const identity = continuation.identities.find(row => isDeepStrictEqual(row.ref, metadata(ref)));
  assert.ok(identity,'unknown current source fault execution program '+ref.path);
  member(continuation.update.after);
  return Buffer.from(identity.bytes);
 };
 if(line==='main'){
  const execution = JSON.parse(member({path:'compatibility/rc/main-current-source-fault-execution-followup-v1.json',
   sha256:'d651a7a21d4a990f470035e2b1cef8a0d86cd53bca7797c17690df4670613598',bytes:1712}));
  assert.equal(execution.schema_version,1);
  assert.equal(execution.role,'main-current-source-fault-execution-followup');
  assert.equal(execution.line,'main');
  assert.equal(execution.source_only,true);
  assert.equal(execution.artifact_or_audit_admission_granted,false);
  const {source_base: base, source_tip: tip, transitions} = execution;
  const env={PATH:process.env.PATH,GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};
  const git = args => runGit(['--no-replace-objects',...args],{cwd:root,env,encoding:'utf8'});
  assert.equal(git(['rev-list','--parents','-n','1',tip]).trim(),tip+' '+base);
  git(['merge-base','--is-ancestor',tip,'HEAD']);
  const executionPaths = ['scripts/check-source-contract-regressions.py','tests/browser_reference_source_probe.mjs','tests/checker_reference_source_probe.mjs'];
  assert.deepEqual(transitions.map(row=>row.path),executionPaths);
  assert.deepEqual(git(['diff','--name-only','--no-renames',base,tip]).trim().split('\n'),executionPaths);
  const images = gitImages(root,executionPaths.flatMap(path=>[{commit:base,path},{commit:tip,path}]));
  for (const update of transitions) {
   const {path,before,after} = update;
   assert.equal(path,before.path);
   assert.equal(path,after.path);
   assert.equal(git(['log','--format=%H',base+'..'+toolHistoryEnd(path),'--',path]).trim(),tip);
   const old = images.get(base+':'+path), live = images.get(tip+':'+path);
   matches(old,before);
   matches(live,after);
   assert.ok(equalBytes(member(after),live));
   faultExecutionPrograms.set(path,{update,identities:[{ref:before,bytes:old},{ref:after,bytes:live}]});
  }
  const p=JSON.parse(member({path:'compatibility/rc/main-browser-cold-fault-source-routing-v15.json',sha256:'18cd12cfc56e47cc5ea4d7d93363a972c1af691423408fb45637619e99b564e6',bytes:12895}));
  assert.equal(p.schema_version,1);assert.equal(p.role,'main-browser-cold-fault-source-routing');assert.equal(p.base_head,'fe7bbe6cdb1fea0f7b574a680726b5d677b2749f');assert.deepEqual(p.previous_packet,{path:'compatibility/rc/main-browser-independent-terminal-source-routing-v14.json',sha256:'5d81b11b54001f750889df5bc4c4d7cdb3723eaf9c483a3c027a9b8969286caf',bytes:15493});assert.deepEqual(p.product_paths,[]);
  const paths=['tests/browser_reference_source_probe.mjs','tests/test_browser_reference_source.py','tests/test_browser_reference_proposal.py','tests/test_retained_landscape_tool_replay.py'];assert.deepEqual(p.updates.map(row=>row.path),paths);
  assert.deepEqual(p.support.map(row=>row.path),['tests/browser_reference_owned_process.py','tests/test_browser_reference_owned_process.py','tests/browser_reference_cold_partition_protocol.mjs','tests/browser_reference_cold_lifecycle.mjs']);for(const support of p.support)member(support);
  for(const[key,value]of Object.entries({source_scope_only:true,cold_worker_count:4,cold_constructions_parallelized:true,ordered_same_subject_late_loop_preserved:true,full_fault_lifetimes_preserved:true,own_process_groups_only:true,original_deadlines_preserved:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(p[key],value);
  git(['merge-base','--is-ancestor',p.base_head,'HEAD']);const originals=gitImages(root,paths.map(path=>({commit:p.base_head,path})));
  for(const update of p.updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=originals.get(p.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(faultExecutionData(update.after),after));coldPrograms.set(update.path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});}
 }
 const inspectionScopePath='scripts/current-sass-inspection-scope.mjs';
 const inspectionScopeContinuation=sassToolCurrent.get(inspectionScopePath);
 const coldData=ref=>{
  if (faultExecutionPrograms.get(ref.path)?.identities.some(row=>isDeepStrictEqual(row.ref,metadata(ref)))) {
   return faultExecutionData(ref);
  }
  const continuation=[inspectionScopePath,'scripts/upstream-chip-lifecycle-admission.mjs','compatibility/rc/fixed-report-catalog.json', 'scripts/rc-verify.py'].includes(ref.path)
   ?sassToolCurrent.get(ref.path):undefined;
  if(continuation){
   const {base,before,after,intermediate}=continuation,live=member(after);
   const selected=metadata(ref);
   if(selected.sha256===after.sha256&&selected.bytes===after.bytes)return live;
   const prior=[{commit:base,ref:before},...intermediate].find(entry=>isDeepStrictEqual(entry.ref,selected));
   assert.ok(prior,'unknown historical cold input');
   const old=gitImages(root,[{commit:prior.commit,path:ref.path}]).get(prior.commit+':'+ref.path);
   matches(old,selected);return Buffer.from(old);
  }
  const c02=c02Images.get(ref.path);if(c02){
  const current = sassToolCurrent.get(ref.path);
  member(current?.after ?? c02.update.after);
  if(JSON.stringify(ref)===JSON.stringify(c02.update.before))return Buffer.from(c02.before);
  if(JSON.stringify(ref)===JSON.stringify(c02.update.after))return Buffer.from(c02.after);
  assert.deepEqual(ref,current?.after);return Buffer.from(current.bytes);
 }if(bidiInventory&&['scripts/upstream-candidate-source-evidence.mjs','scripts/upstream-individual-evidence-scope.mjs'].includes(ref.path)){const current=bidiInventory.qualify(ref);member(current);return bidiInventory.comparisonBytes(ref);}const overlay=coldPrograms.get(ref.path);if(!overlay)return faultExecutionData(ref);const meta=metadata(ref),identity=overlay.identities.find(row=>row.ref.path===meta.path&&row.ref.sha256===meta.sha256&&row.ref.bytes===meta.bytes);assert.ok(identity,'unknown cold fault program');faultExecutionData(overlay.update.after);return Buffer.from(identity.bytes);};
 if(line==='main'){
  const p=JSON.parse(member({path:'compatibility/rc/main-browser-independent-terminal-source-routing-v14.json',sha256:'5d81b11b54001f750889df5bc4c4d7cdb3723eaf9c483a3c027a9b8969286caf',bytes:15493}));
  assert.equal(p.schema_version,1);assert.equal(p.role,'main-browser-independent-terminal-source-routing');assert.equal(p.base_head,'fca2e66cb4fcfdc24c960640e8a7237978f3a0c8');assert.deepEqual(p.previous_packet,{path:'compatibility/rc/main-browser-private-owner-source-routing-v13.json',sha256:'e93f90dbb4bf9c546b9c411398037dd98e381b88069714f047d2cfa9db9bbcda',bytes:45174});assert.deepEqual(p.support,[]);assert.deepEqual(p.product_paths,[]);
  const paths=['tests/browser_reference_independent_support.py','tests/test_browser_reference_independent_metadata.py','tests/test_retained_landscape_tool_replay.py'];assert.deepEqual(p.updates.map(row=>row.path),paths);
  for(const[key,value]of Object.entries({source_scope_only:true,independent_helper_terminal_validation_extended:true,historical_physical_contracts_preserved:true,full_fault_lifetimes_preserved:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(p[key],value);
  const env={PATH:process.env.PATH,GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};runGit(['--no-replace-objects','merge-base','--is-ancestor',p.base_head,'HEAD'],{cwd:root,env});const originals=gitImages(root,paths.map(path=>({commit:p.base_head,path})));
  for(const update of p.updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=originals.get(p.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(coldData(update.after),after));independentPrograms.set(update.path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});}
 }
 const independentData=ref=>{const overlay=independentPrograms.get(ref.path);if(!overlay)return coldData(ref);const meta=metadata(ref),identity=overlay.identities.find(row=>row.ref.path===meta.path&&row.ref.sha256===meta.sha256&&row.ref.bytes===meta.bytes);assert.ok(identity,'unknown independent checker program');coldData(overlay.update.after);return Buffer.from(identity.bytes);};
 if(line==='main'){
  const p=JSON.parse(member({path:'compatibility/rc/main-browser-private-owner-source-routing-v13.json',sha256:'e93f90dbb4bf9c546b9c411398037dd98e381b88069714f047d2cfa9db9bbcda',bytes:45174}));
  assert.equal(p.schema_version,1);assert.equal(p.role,'main-browser-private-owner-source-routing');assert.equal(p.base_head,'0c24cebe1908e645ae83617d6acab678010f5a94');assert.deepEqual(p.previous_packet,{path:'compatibility/rc/main-checker-context-source-routing-v12.json',sha256:'5ef9d0199c90e100468bb3bdc59650e55317506459256b484ceff10e03f0c666',bytes:9894});assert.deepEqual(p.support,[]);assert.deepEqual(p.product_paths,[]);
  const paths=['scripts/browser-reference-owner.mjs','scripts/browser-reference-proposal.mjs','scripts/browser-reference-source.mjs','tests/test_retained_landscape_tool_replay.py'];assert.deepEqual(p.updates.map(row=>row.path),paths);
  for(const[key,value]of Object.entries({source_scope_only:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(p[key],value);
  const env={PATH:process.env.PATH,GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};runGit(['--no-replace-objects','merge-base','--is-ancestor',p.base_head,'HEAD'],{cwd:root,env});const originals=gitImages(root,paths.map(path=>({commit:p.base_head,path})));
  for(const update of p.updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=originals.get(p.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(independentData(update.after),after));browserOwnerPrograms.set(update.path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});}
 }
 const browserOwnerData=ref=>{const overlay=browserOwnerPrograms.get(ref.path);if(!overlay)return independentData(ref);const meta=metadata(ref),identity=overlay.identities.find(row=>row.ref.path===meta.path&&row.ref.sha256===meta.sha256&&row.ref.bytes===meta.bytes);assert.ok(identity,'unknown browser owner program');independentData(overlay.update.after);return Buffer.from(identity.bytes);};
 if(line==='main'){
  const p=JSON.parse(member({path:'compatibility/rc/main-checker-context-source-routing-v12.json',sha256:'5ef9d0199c90e100468bb3bdc59650e55317506459256b484ceff10e03f0c666',bytes:9894}));
  assert.equal(p.schema_version,1);assert.equal(p.role,'main-checker-context-source-routing');assert.equal(p.base_head,'ca20a693b0b3e07cfea1a58c5faad97bbc12c5a4');assert.deepEqual(p.previous_packet,{path:'compatibility/rc/main-checker-owned-comparison-source-routing-v11.json',sha256:'38ccf3df4541a68bf931b3d07be9ebb203d25031436a79ac94488c2e6b02cd30',bytes:8860});assert.deepEqual(p.support,[]);assert.deepEqual(p.product_paths,[]);
  const paths=['scripts/checker-reference-proposal.mjs','tests/test_retained_landscape_tool_replay.py'];assert.deepEqual(p.updates.map(row=>row.path),paths);assert.equal(p.source_owner_update.path,'scripts/checker-reference-owner.mjs');
  for(const[key,value]of Object.entries({source_owner_is_metadata_alias:true,source_scope_only:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(p[key],value);
  const env={PATH:process.env.PATH,GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};runGit(['--no-replace-objects','merge-base','--is-ancestor',p.base_head,'HEAD'],{cwd:root,env});const originals=gitImages(root,[...paths,p.source_owner_update.path].map(path=>({commit:p.base_head,path})));
  const anchor={packet:{path:'compatibility/rc/c04-checker-owner-inputs.json',sha256:'f909f0a47fa49c1c3ba9e84718ad7ba461216cb7da12b61b972be87aa3ba7afc',bytes:12073},source_member_index:0};assert.deepEqual(p.source_owner_anchor,anchor);const anchorRaw=gitImages(root,[{commit:p.base_head,path:anchor.packet.path}]).get(p.base_head+':'+anchor.packet.path);matches(anchorRaw,anchor.packet);assert.deepEqual(JSON.parse(anchorRaw).source_members[anchor.source_member_index],p.source_owner_update.before);checkerContextBefore.set(p.source_owner_update.path,p.source_owner_update.before);
  for(const update of [...p.updates,p.source_owner_update]){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=originals.get(p.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(browserOwnerData(update.after),after));checkerContextPrograms.set(update.path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});}
 }
 const checkerContextData=ref=>{const overlay=checkerContextPrograms.get(ref.path);if(!overlay)return browserOwnerData(ref);const meta=metadata(ref),identity=overlay.identities.find(row=>row.ref.path===meta.path&&row.ref.sha256===meta.sha256&&row.ref.bytes===meta.bytes);assert.ok(identity,'unknown checker comparison program');browserOwnerData(overlay.update.after);return Buffer.from(identity.bytes);};
 if(line==='main'){
  const p=JSON.parse(member({path:'compatibility/rc/main-checker-owned-comparison-source-routing-v11.json',sha256:'38ccf3df4541a68bf931b3d07be9ebb203d25031436a79ac94488c2e6b02cd30',bytes:8860}));
  assert.equal(p.schema_version,1);assert.equal(p.role,'main-checker-owned-comparison-source-routing');assert.equal(p.base_head,'4dd0eb3f25e4b769664e054179c93d3b8bfef67d');assert.deepEqual(p.previous_packet,{path:'compatibility/rc/main-current-tool-guard-test-source-routing-v10.json',sha256:'58d00dcfa4fa2c008534a7b3a4450767633f7f1040a5b4c71f1c29eadbd23bf9',bytes:13938});assert.deepEqual(p.support,[]);assert.deepEqual(p.product_paths,[]);
  const paths=['scripts/checker-reference-proposal.mjs','tests/checker_reference_source_probe.mjs','tests/test_retained_landscape_tool_replay.py'];assert.deepEqual(p.updates.map(row=>row.path),paths);assert.equal(p.source_owner_update.path,'scripts/checker-owner-source.mjs');
  for(const[key,value]of Object.entries({source_owner_is_metadata_alias:true,source_scope_only:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(p[key],value);
  const env={PATH:process.env.PATH,GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};runGit(['--no-replace-objects','merge-base','--is-ancestor',p.base_head,'HEAD'],{cwd:root,env});const originals=gitImages(root,[...paths,p.source_owner_update.path].map(path=>({commit:p.base_head,path})));
  const anchor={packet:{path:'compatibility/rc/c04-browser-owner-inputs.json',sha256:'d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb',bytes:15192},code_transition_index:1};assert.deepEqual(p.source_owner_anchor,anchor);const anchorRaw=gitImages(root,[{commit:p.base_head,path:anchor.packet.path}]).get(p.base_head+':'+anchor.packet.path);matches(anchorRaw,anchor.packet);assert.deepEqual(JSON.parse(anchorRaw).code_transitions[anchor.code_transition_index].after,p.source_owner_update.before);checkerOwnerBefore.set(p.source_owner_update.path,p.source_owner_update.before);
  for(const update of [...p.updates,p.source_owner_update]){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=originals.get(p.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(checkerContextData(update.after),after));checkerComparisonPrograms.set(update.path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});}
 }
 const checkerComparisonData=ref=>{const overlay=checkerComparisonPrograms.get(ref.path);if(!overlay)return checkerContextData(ref);const meta=metadata(ref),identity=overlay.identities.find(row=>row.ref.path===meta.path&&row.ref.sha256===meta.sha256&&row.ref.bytes===meta.bytes);assert.ok(identity,'unknown checker comparison program');checkerContextData(overlay.update.after);return Buffer.from(identity.bytes);};
 if(line==='main'){
  const p=JSON.parse(member({path:'compatibility/rc/main-current-tool-guard-test-source-routing-v10.json',sha256:'58d00dcfa4fa2c008534a7b3a4450767633f7f1040a5b4c71f1c29eadbd23bf9',bytes:13938}));
  assert.equal(p.schema_version,1);assert.equal(p.role,'main-current-tool-guard-test-source-routing');assert.equal(p.base_head,'3dd2288fd9fa8b663921953e2950e423346bccb0');assert.deepEqual(p.previous_packet,{path:'compatibility/rc/main-current-inventory-source-routing-v9.json',sha256:'2573413b3ecc56dd465cf0139fb8e150e206990982246e967aad630a230b85ca',bytes:26489});assert.deepEqual(p.support,[]);assert.deepEqual(p.product_paths,[]);
  const paths=['tests/finite_reference_batch_probe.mjs','tests/test_finite_reference_batch.py','tests/current_tool_guard_graph_probe.mjs','tests/test_current_tool_guard_graph.py','tests/test_retained_landscape_tool_replay.py'];assert.deepEqual(p.updates.map(row=>row.path),paths);
  for(const[key,value]of Object.entries({source_scope_only:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(p[key],value);
  const env={PATH:process.env.PATH,GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};runGit(['--no-replace-objects','merge-base','--is-ancestor',p.base_head,'HEAD'],{cwd:root,env});const originals=gitImages(root,paths.map(path=>({commit:p.base_head,path})));
  for(const update of p.updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=originals.get(p.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(checkerComparisonData(update.after),after));guardTestPrograms.set(update.path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});}
 }
 const guardTestComparison=ref=>{const overlay=guardTestPrograms.get(ref.path);if(!overlay)return checkerComparisonData(ref);const meta=metadata(ref),identity=overlay.identities.find(row=>row.ref.path===meta.path&&row.ref.sha256===meta.sha256&&row.ref.bytes===meta.bytes);assert.ok(identity,'unknown guard test program comparison');checkerComparisonData(overlay.update.after);return Buffer.from(identity.bytes);};
 if(line==='main'){
  const p=JSON.parse(member({path:'compatibility/rc/main-current-inventory-source-routing-v9.json',sha256:'2573413b3ecc56dd465cf0139fb8e150e206990982246e967aad630a230b85ca',bytes:26489}));
  assert.equal(p.schema_version,1);assert.equal(p.role,'main-current-inventory-sass-stage-routing');assert.equal(p.base_head,'3fe0132d7e4e4132de684f780750881040c3d78e');assert.deepEqual(p.previous_packet,{path:'compatibility/rc/main-current-inventory-source-routing-v8.json',sha256:'b45853d028402964a7b08c79b38c80991a65d623e84aae7d1ae0121cc9d8bd9c',bytes:24734});assert.deepEqual(p.support,[]);
  const paths=['scripts/packed-upstream-ledger-epoch.mjs','scripts/sass-wrapper-notice-subject.mjs','scripts/upstream-sass-inspection-admission.mjs','tests/test_retained_landscape_tool_replay.py'];assert.deepEqual(p.updates.map(row=>row.path),paths);
  for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,theme_module_contract_changed:false,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(p[key],value);
  const env={PATH:process.env.PATH,GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};runGit(['--no-replace-objects','merge-base','--is-ancestor',p.base_head,'HEAD'],{cwd:root,env});const originals=gitImages(root,paths.map(path=>({commit:p.base_head,path})));
  for(const update of p.updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=originals.get(p.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(guardTestComparison(update.after),after));stagePrograms.set(update.path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});}
  // The notice owner was previously owned by the title reader, rather than
  // this tool frame. Its exact old identity is immutable recipe DATA only.
  const anchor={path:'compatibility/rc/dialog-title-current-source-reader-successors.json',sha256:'8ec37f431f8da2aee653a62fb4676cd86e67f3fea233b530cf440e15cbf44d71',bytes:36762};
  const raw=gitImages(root,[{commit:p.base_head,path:anchor.path}]).get(p.base_head+':'+anchor.path);matches(raw,anchor);const row=JSON.parse(raw).code_subjects[7];assert.equal(row.path,'scripts/sass-wrapper-notice-subject.mjs');const before={path:row.path,...row.after};assert.deepEqual(stagePrograms.get(row.path).update.before,before);retainedStageBefore.set(row.path,before);
 }
 const stageComparison=ref=>{const overlay=stagePrograms.get(ref.path);if(!overlay)return guardTestComparison(ref);const meta=metadata(ref),identity=overlay.identities.find(row=>row.ref.path===meta.path&&row.ref.sha256===meta.sha256&&row.ref.bytes===meta.bytes);assert.ok(identity,'unknown Sass stage program comparison');guardTestComparison(overlay.update.after);return Buffer.from(identity.bytes);};
 if(line==='main'){
  const p=JSON.parse(member({path:'compatibility/rc/main-current-inventory-source-routing-v8.json',sha256:'b45853d028402964a7b08c79b38c80991a65d623e84aae7d1ae0121cc9d8bd9c',bytes:24734}));
  assert.equal(p.schema_version,1);assert.equal(p.role,'main-current-inventory-sass-source-routing');assert.equal(p.base_head,'94f7fdf857ef3472001091e0e443cd64718f3810');
  assert.deepEqual(p.previous_packet,{path:'compatibility/rc/main-current-inventory-source-routing-v7.json',sha256:'6988117f3e1da0fcd53c5993b2402d997464775155b2310462ecd1dab3148f9a',bytes:2037});assert.deepEqual(p.support,[]);
  const paths=['scripts/current-sass-inspection-scope.mjs','tests/current_sass_c04_scope_probe.mjs','tests/current_sass_c04_fresh_probe.mjs','tests/test_current_sass_c04_scope.py','tests/sass_inspection_scope_probe.mjs','tests/test_sass_inspection_scope.py','tests/test_retained_landscape_tool_replay.py'];assert.deepEqual(p.updates.map(row=>row.path),paths);
  for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,theme_module_contract_changed:false,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(p[key],value);
  const env={PATH:process.env.PATH,GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};runGit(['--no-replace-objects','merge-base','--is-ancestor',p.base_head,'HEAD'],{cwd:root,env});
  const originals=gitImages(root,paths.map(path=>({commit:p.base_head,path})));
  for(const update of p.updates){
   assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);
   const before=originals.get(p.base_head+':'+update.path);matches(before,update.before);
   const after=edited(before,update.edits);matches(after,update.after);
   assert.ok(equalBytes(stageComparison(update.after),after));
   const identities=[{ref:update.before,bytes:before},{ref:update.after,bytes:after}];
   const current=update.path===inspectionScopePath?inspectionScopeContinuation:null;
   if(current){
    assert.deepEqual(current.before,update.after);
    identities.push({ref:current.after,bytes:member(current.after)});
   }
   inspectionPrograms.set(update.path,{update:current?{...update,after:current.after}:update,identities});
  }
 }
 // Private historical program comparison only; every physical member and
 // supplied callback stays bound to the authenticated current afterimage.
 const inspectionComparison=ref=>{const overlay=inspectionPrograms.get(ref.path);if(!overlay)return stageComparison(ref);const meta=metadata(ref),identity=overlay.identities.find(row=>row.ref.path===meta.path&&row.ref.sha256===meta.sha256&&row.ref.bytes===meta.bytes);assert.ok(identity,'unknown inspection program comparison');stageComparison(overlay.update.after);return Buffer.from(identity.bytes);};
 const graphProgramPacket = {path: 'compatibility/rc/main-sass-graph-resource-source-programs-v2.json',
  sha256: 'e5a02ae6f0f4532dbc550e9e8e436fce69b9592dd81eb06a28ed1e8a689f1a98', bytes: 6928};
 if (line === 'main') {
  const definitions = [[graphProgramPacket, 'main-sass-graph-resource-source-program-continuation',
   ['scripts/current-sass-source.mjs', 'scripts/current_sass_source.py']],
   [{path: 'compatibility/rc/main-sass-resource-contract-programs-v1.json',
    sha256: 'e8db18d114f9a32c946caaf72b0f3ea1ed8377c3bba6b518f5162ab947673d2a', bytes: 14946},
    'main-sass-resource-contract-program-continuation',
    ['scripts/current-sass-spinner-snack-contract.mjs', 'scripts/current_sass_spinner_snack_admission.py']],
   [{path: 'compatibility/rc/main-current-inventory-source-routing-v7.json',
    sha256: '6988117f3e1da0fcd53c5993b2402d997464775155b2310462ecd1dab3148f9a', bytes: 2037},
    'main-current-inventory-test-source-routing', ['tests/test_retained_landscape_tool_replay.py']]];
  const env = {PATH: process.env.PATH, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
   GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0'};
  const formRef = {path: 'compatibility/rc/current-main-sass-form-field-executable-source-v1.json',
   sha256: '647204a1fa07e975e4a5548e1fa375f510743665cc6724203bc46d5555ba5604', bytes: 22092};
  const form = JSON.parse(member(formRef));
  const graphPaths = definitions[0][2];
  assert.equal(form.schema_version, 1);
  assert.equal(form.role, 'main-sass-form-field-executable-source-continuation');
  assert.deepEqual(form.previous_packet, graphProgramPacket);
  assert.deepEqual(form.updates.map(row => row.path), graphPaths);
  for (const [key, value] of Object.entries({source_scope_only: true, historical_programs_executed: false,
   historical_packets_rewritten: false, css_or_artifact_admission_granted: false, g11_claim: 'not-passed'})) {
   assert.equal(form[key], value);
  }
  const density = JSON.parse(member({path: 'compatibility/rc/current-main-density-source-ae9-successor-v1.json',
   sha256: '131257b8e6861e23d77aaf9a347bbccb4ad571a00039f98d8b4300fe91d52790', bytes: 35487}));
  assert.equal(density.schema_version, 1);
  assert.equal(density.role, 'main-density-current-source-ae9-successor');
  for (const key of ['source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
   'css_or_artifact_admission_granted', 'g11_claim']) assert.equal(density[key], form[key]);
  assert.equal(density.source_commit, form.commit);
  assert.equal(density.source_parent, form.parent);
  assert.equal(density.spinner_parent, form.commit);
  assert.deepEqual(density.updates.map(row => row.path).sort(), [...graphPaths, ...definitions[1][2]].sort());
  const graphGit = args => runGit(['--no-replace-objects', ...args], {cwd: root, env});
  for (const [commit, parent] of [[form.commit, form.parent], [density.spinner_commit, density.spinner_parent]]) {
   assert.equal(graphGit(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
   graphGit(['merge-base', '--is-ancestor', commit, 'HEAD']);
  }
  const nextPrograms = new Map(density.updates.map(row => [row.path, row]));
  for (const row of form.updates) {
   assert.deepEqual(nextPrograms.get(row.path), {...row, parent: form.parent, commit: form.commit});
  }
  const formImages = gitImages(root, [
   ...density.updates.flatMap(({parent, commit, path}) => [{commit: parent, path}, {commit, path}]),
   ...form.support.map(({path}) => ({commit: form.commit, path})),
   ...density.support.map(({path}) => ({commit: density.spinner_commit, path})),
  ]);
  for (const [commit, support] of [[form.commit, form.support], [density.spinner_commit, density.support]]) {
   for (const ref of support) {
    const archived=formImages.get(commit+':'+ref.path),layout=selectLayoutImages.get(ref.path);
    if(layout){assert.deepEqual(layout.before,ref);matches(archived,ref);}
    else assert.ok(equalBytes(member(ref),archived));
   }
  }
  for (const [packetRef, role, paths] of definitions) {
   const p = JSON.parse(member(packetRef)); assert.equal(p.schema_version, 1); assert.equal(p.role, role);
   assert.equal(p.base_head, role === 'main-current-inventory-test-source-routing' ?
    'c2ae34b7664907b3add5951f357a922b9fed0d8e' : 'ecc1051cfb829f0b67ba9cb50e4b733d6684ebff');
   assert.deepEqual(p.updates.map(row => row.path), paths);
   for (const [key, value] of Object.entries({source_scope_only: true, historical_programs_executed: false,
    historical_packets_rewritten: false, theme_module_contract_changed: false,
    css_or_artifact_admission_granted: false, g11_claim: 'not-passed'})) assert.equal(p[key], value);
   if (packetRef.path === graphProgramPacket.path) {
    assert.deepEqual(p.previous_packet, {path: 'compatibility/rc/main-tooltip-resource-source-programs-v1.json',
     sha256: 'b7c7ef0e2a3a7b0f8d471983751e87155b7880b61a097c5f9254cf17fa0ec211', bytes: 15324});
    assert.deepEqual(p.support.map(row => row.path), ['compatibility/rc/parent-main-sass-domain-source-successor-v1.json']);
    for (const ref of p.support) member(ref);
   } else if (role === 'main-sass-resource-contract-program-continuation') assert.deepEqual(p.source_program_packet, graphProgramPacket);
   else {
    assert.deepEqual(p.previous_packet, {path: 'compatibility/rc/main-current-inventory-source-routing-v6.json',
     sha256: '233fa6a574a7124c0e1cc41bec2b307ae5d7517ae1e6e3f09e1b614e9c05f9a1', bytes: 8161});
    assert.deepEqual(p.source_anchor, {packet: {path: 'compatibility/rc/main-current-inventory-source-routing-v4.json',
     sha256: 'b4d4fc742323ec0bb6858a5b6165dc0c1307d0d0a1d4c3f49b6ef017df97ab1c', bytes: 32578}, support_index: 80});
    assert.deepEqual(p.support, []); assert.equal(p.original_ledger_metadata_recipe_changed, false);
    assert.equal(p.source_judgments_changed, 0); assert.equal(p.artifact_or_audit_admission_granted, false);
    const anchor = JSON.parse(member(p.source_anchor.packet)).support[80];
    assert.deepEqual(p.updates[0].before, anchor); retainedTestBefore.set(paths[0], anchor);
   }
   runGit(['--no-replace-objects', 'merge-base', '--is-ancestor', p.base_head, 'HEAD'], {cwd: root, env});
   const originals = gitImages(root, paths.map(path => ({commit: p.base_head, path})));
   for (const update of p.updates) {
    assert.equal(update.before.path, update.path); assert.equal(update.after.path, update.path);
    const before = originals.get(p.base_head + ':' + update.path); matches(before, update.before);
    const after = edited(before, update.edits); matches(after, update.after);
    const identities = [{ref: update.before, bytes: before}, {ref: update.after, bytes: after}];
    assert.equal(lateResourcePrograms.has(update.path), false);
    let live = update.after;
    const next = nextPrograms.get(update.path);
    if (next) {
     assert.deepEqual(next.before, update.after);
     assert.ok(equalBytes(after, formImages.get(next.parent + ':' + update.path)));
     const current = edited(after, next.edits); matches(current, next.after);
     assert.ok(equalBytes(current, formImages.get(next.commit + ':' + update.path)));
     identities.push({ref: next.after, bytes: current});
     live = next.after;
    }
    const layout = selectLayoutImages.get(update.path);
    if(layout){
     assert.deepEqual(layout.before,live);
     identities.push({ref:layout.after,bytes:layout.bytes});
     live=layout.after;
    }
    const peer = formFieldPrograms.get(update.path) ?? sassReaderFollowups.get(update.path);
    if (peer) {
     assert.deepEqual(live, peer.before);
     assert.ok(equalBytes(identities.at(-1).bytes, peer.previous));
     identities.push({ref: peer.after, bytes: peer.bytes});
     live = peer.after;
    }
    const runtime=nodeSassReaders.get(update.path);
    if(runtime){
     assert.deepEqual(live,runtime.before);
     assert.ok(equalBytes(identities.at(-1).bytes,runtime.old));
     live=runtime.after;
     identities.push({ref:live,bytes:runtime.current});
    }
    assert.ok(equalBytes(layout?member(live):inspectionComparison(live),identities.at(-1).bytes));
    lateResourcePrograms.set(update.path, {update: {...update, after: live}, identities});
   }
  }
 }
 const lateResourceComparison = ref => {
  if(bidiChecker&&ref.path===bidiChecker.path&&[bidiChecker.before.sha256,bidiChecker.after.sha256].includes(ref.sha256)){const qualified=bidiInventory.qualify(ref);assert.deepEqual(qualified,sassToolCurrent.get(ref.path).after);member(qualified);return bidiInventory.comparisonBytes(ref);}
  const overlay = lateResourcePrograms.get(ref.path); if (!overlay) return inspectionComparison(ref);
  const meta = metadata(ref), identity = overlay.identities.find(row => row.ref.path === meta.path &&
   row.ref.sha256 === meta.sha256 && row.ref.bytes === meta.bytes);
  assert.ok(identity, 'unknown late resource program comparison');
  if(selectLayoutImages.has(ref.path))member(overlay.update.after);
  else inspectionComparison(overlay.update.after);
  return Buffer.from(identity.bytes);
 };
 if (line === 'main') {
  const continuation = JSON.parse(member({path: 'compatibility/rc/main-tooltip-resource-source-programs-v1.json',
   sha256: 'b7c7ef0e2a3a7b0f8d471983751e87155b7880b61a097c5f9254cf17fa0ec211', bytes: 15324}));
  assert.equal(continuation.schema_version, 1);
  assert.equal(continuation.role, 'main-tooltip-resource-source-program-continuation');
  assert.equal(continuation.base_head, '8fe95564c981a9dd73605d27beaa0496824e8444');
  for (const [key, value] of Object.entries({source_scope_only: true, historical_programs_executed: false,
   historical_packets_rewritten: false, theme_module_contract_changed: false,
   css_or_artifact_admission_granted: false, g11_claim: 'not-passed'})) assert.equal(continuation[key], value);
  assert.deepEqual(continuation.updates.map(row => row.path), ['scripts/current-sass-source.mjs',
   'scripts/current_sass_source.py', 'scripts/sass-spinner-snack-c04-source.mjs']);
  assert.deepEqual(continuation.support.map(row => row.path), ['compatibility/rc/current-main-tooltip-resource-source-v1.json',
   'compatibility/rc/parent-main-tooltip-original-selector-todo-v1.json',
   'compatibility/rc/parent-main-untouched-tooltip-css-oracle-v1.json']);
  const env = {PATH: process.env.PATH, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
   GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0'};
  runGit(['--no-replace-objects', 'merge-base', '--is-ancestor', continuation.base_head, 'HEAD'], {cwd: root, env});
  const originals = gitImages(root, continuation.updates.map(row => ({commit: continuation.base_head, path: row.path})));
  for (const ref of continuation.support) member(ref);
  for (const update of continuation.updates) {
   assert.equal(update.before.path, update.path); assert.equal(update.after.path, update.path);
   const before = originals.get(continuation.base_head + ':' + update.path); matches(before, update.before);
   const after = edited(before, update.edits); matches(after, update.after);
   assert.ok(equalBytes(lateResourceComparison(update.after), after));
   tooltipPrograms.set(update.path, {update, identities: [{ref: update.before, bytes: before}, {ref: update.after, bytes: after}]});
  }
 }
 // Only immutable program-comparison data is returned here. Physical reads
 // remain bound to the exact current image above and during every later guard.
 const tooltipProgramComparison = ref => {
  const overlay = tooltipPrograms.get(ref.path); if (!overlay) return lateResourceComparison(ref);
  const meta = metadata(ref), identity = overlay.identities.find(row => row.ref.path === meta.path &&
   row.ref.sha256 === meta.sha256 && row.ref.bytes === meta.bytes);
  assert.ok(identity, 'unknown tooltip source program comparison'); lateResourceComparison(overlay.update.after);
  return Buffer.from(identity.bytes);
 };
 const routingImages=new Map(),retainedRulesJsPath='scripts/upstream-rules-js-build-admission.mjs';
 const retainedLandscapePaths=['scripts/autocomplete-landscape-source-judgment.mjs','tests/autocomplete_landscape_probe.mjs'];
 if(line==='main'){
  const program=JSON.parse(member({path:'compatibility/rc/main-retained-rules-js-program-source-v1.json',sha256:'dea173286cd6de2dddb4bc932a83fdb6a26ec788cea9e098ef2e66b76894708d',bytes:4229}));
  assert.equal(program.schema_version,1);assert.equal(program.role,'main-retained-rules-js-program-source');assert.equal(program.base_head,'0f2c3373afd5d6c917b4d47f874da31a26df2551');
  for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_source_judgments_changed:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(program[key],value);
  const update=program.update;assert.equal(update.path,retainedRulesJsPath);assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);assert.equal(program.support.length,9);
  assert.equal(program.usage.path,'compatibility/rc/sass-wrapper-notice-reader-successors.json');const usage=JSON.parse(member(program.usage));assert.equal(usage.line,'main');
  const hook=usage.code_subjects.find(row=>row.path===update.path);assert.deepEqual({path:hook.path,...hook.after},update.before);
  const env={PATH:process.env.PATH,LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'};
  runGit(['--no-replace-objects','merge-base','--is-ancestor',program.base_head,'HEAD'],{cwd:root,env});
  const images=gitImages(root,[{commit:program.base_head,path:update.path},...program.support.map(ref=>({commit:program.base_head,path:ref.path}))]);
  for (const ref of program.support) {
   const committed = images.get(program.base_head + ':' + ref.path); matches(committed, ref);
   const current = sassToolCurrent.get(ref.path);
   if (current) {
    assert.equal(current.base, program.base_head);
    assert.deepEqual(current.before, ref);
    assert.deepEqual(bidiInventory.qualify(ref), current.after);
   } else assert.ok(equalBytes(member(ref), committed));
  }
  const before=images.get(program.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(member(update.after),after));
  domainOverlays.set(update.path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});
 }
 if(line==='main'){
  member({path:'scripts/retained-landscape-program-source.mjs',sha256:'fbe4525cba1f99c772455b92d92662920a2a84da0c524c51c0fe7c2f610af352',bytes:7975});
  const program=JSON.parse(member({path:'compatibility/rc/main-retained-landscape-program-source-v1.json',sha256:'3e0db22fc8764f8b82afeb5f99251cc6f86ebe0f7cf49a4906730041e63a3354',bytes:11763}));
  assert.equal(program.schema_version,1);assert.equal(program.role,'finite-main-retained-landscape-program-source');assert.equal(program.base_head,'62e961dd19e519ad47220a9a36c5d8c9e60fd18c');
  for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_report_bodies_changed:false,source_judgments_changed:0,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(program[key],value);
  assert.equal(program.loaded_function_sha256,'db951752d675bf74361db59fe385cc5a0900b8dc7356a6b6980a16375682e59e');
  assert.deepEqual(program.updates.map(row=>row.path),retainedLandscapePaths);assert.equal(program.support.length,9);
  assert.deepEqual(program.usages.map(ref=>ref.path),['compatibility/rc/autocomplete-selection-source-reader-successors.json','compatibility/rc/autocomplete-landscape-current-source-review.json']);
  const usages=program.usages.map(ref=>JSON.parse(member(ref)));assert.ok(usages.every(row=>row.line==='main'));
  const clean=ref=>({path:ref.path,sha256:ref.sha256,bytes:ref.bytes});
  const hook=usages[0].code_subjects.find(row=>row.path===retainedLandscapePaths[0]);assert.deepEqual({path:hook.path,...hook.after},clean(program.updates[0].before));assert.deepEqual(usages[1].diagnostic_producer,clean(program.updates[1].before));
  const env={PATH:process.env.PATH,LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'};
  for(const commit of new Set([program.base_head,...program.updates.map(row=>row.before_commit)])){assert.match(commit,/^[a-f0-9]{40}$/);runGit(['--no-replace-objects','merge-base','--is-ancestor',commit,program.base_head],{cwd:root,env});}
  runGit(['--no-replace-objects','merge-base','--is-ancestor',program.base_head,'HEAD'],{cwd:root,env});
  const images=gitImages(root,[...program.updates.map(row=>({commit:row.before_commit,path:row.path})),...program.support.map(ref=>({commit:program.base_head,path:ref.path}))]);
  for(const ref of program.support){const raw=images.get(program.base_head+':'+ref.path);matches(raw,ref);assert.ok(equalBytes(member(ref),raw));}
  for(const row of program.updates){const before=images.get(row.before_commit+':'+row.path);assert.equal(row.before.path,row.path);assert.equal(row.after.path,row.path);matches(before,row.before);
    const after=edited(before,row.edits);matches(after,row.after);assert.ok(equalBytes(member(row.after),after));const update={...row,before:clean(row.before),after:clean(row.after)};
    assert.ok(!domainOverlays.has(row.path));domainOverlays.set(row.path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});}
 }
 if(line==='main'){
  const routing=JSON.parse(member({path:'compatibility/rc/main-current-inventory-source-routing-v2.json',sha256:'3815beb1e21779e54deaee5da2bf7bb316732e98a3dc9938ef6d2fdf18707280',bytes:24306}));
  assert.equal(routing.schema_version,1);assert.equal(routing.role,'main-current-inventory-source-routing');assert.equal(routing.base_head,'54aa9b85bdd38c1ebb93ce2eeaeee34f39161cc0');assert.equal(routing.source_scope_only,true);assert.equal(routing.historical_programs_executed,false);assert.equal(routing.historical_packets_rewritten,false);assert.equal(routing.artifact_or_audit_admission_granted,false);assert.equal(routing.g11_claim,'not-passed');
  const paths=['scripts/packed-upstream-ledger-epoch.mjs','scripts/inventory-reference-owner.mjs','scripts/inventory-finite-tool-successor.mjs','scripts/historical-repair-live-source-successor.mjs'];assert.deepEqual(routing.updates.map(row=>row.path),paths);
  member(bidiOwner.after);
  const env={PATH:process.env.PATH,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};runGit(['--no-replace-objects','merge-base','--is-ancestor',routing.base_head,'HEAD'],{cwd:root,env});const originals=gitImages(root,paths.map(path=>({commit:routing.base_head,path})));
  const next=JSON.parse(member({path:'compatibility/rc/main-current-inventory-source-routing-v3.json',sha256:'d533e0e694d406ec9968b4748fb9da4a846a88df413fa800bae384403ea3402b',bytes:13219}));
  assert.equal(next.schema_version,1);assert.equal(next.role,'main-current-inventory-retained-source-routing');assert.equal(next.base_head,'b7ad00c881420e8621f23d77ab2feba7a3475e78');assert.equal(next.support_commit,next.base_head);
  assert.deepEqual(next.previous_packet,{path:'compatibility/rc/main-current-inventory-source-routing-v2.json',sha256:'3815beb1e21779e54deaee5da2bf7bb316732e98a3dc9938ef6d2fdf18707280',bytes:24306});
  for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(next[key],value);
  assert.deepEqual(next.updates.map(row=>row.path),[paths[0]]);assert.equal(next.support.length,23);runGit(['--no-replace-objects','merge-base','--is-ancestor',next.base_head,'HEAD'],{cwd:root,env});
  const continuations=gitImages(root,[...next.updates.map(row=>({commit:next.base_head,path:row.path})),...next.support.map(ref=>({commit:next.support_commit,path:ref.path}))]);
  const checkRetainedSupport = (ref, base, committed, read) => {
   matches(committed, ref);
   const current = inventorySupportCurrent.get(base + ':' + ref.path);
   if (current) {
    assert.deepEqual(current.before, ref);
    member(current.after);
   } else assert.ok(equalBytes(read(ref), committed));
  };
  for (const ref of next.support) checkRetainedSupport(ref, next.support_commit,
   continuations.get(next.support_commit + ':' + ref.path), member);
  const late=JSON.parse(member({path:'compatibility/rc/main-current-inventory-source-routing-v4.json',sha256:'b4d4fc742323ec0bb6858a5b6165dc0c1307d0d0a1d4c3f49b6ef017df97ab1c',bytes:32578}));
  assert.equal(late.schema_version,1);assert.equal(late.role,'main-current-inventory-retained-source-routing');assert.equal(late.base_head,'9f794fdbe4ab6787a632193dec5c4650672bfec1');assert.equal(late.support_commit,late.base_head);
  assert.deepEqual(late.previous_packet,{path:'compatibility/rc/main-current-inventory-source-routing-v3.json',sha256:'d533e0e694d406ec9968b4748fb9da4a846a88df413fa800bae384403ea3402b',bytes:13219});
  for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(late[key],value);
  assert.deepEqual(late.updates.map(row=>row.path),[paths[0]]);assert.equal(late.support.length,84);runGit(['--no-replace-objects','merge-base','--is-ancestor',late.base_head,'HEAD'],{cwd:root,env});
  const lateImages=gitImages(root,[...late.updates.map(row=>({commit:late.base_head,path:row.path})),...late.support.map(ref=>({commit:late.support_commit,path:ref.path}))]);
  for (const ref of late.support) checkRetainedSupport(ref, late.support_commit,
   lateImages.get(late.support_commit + ':' + ref.path), lateResourceComparison);
  const identity=JSON.parse(member({path:'compatibility/rc/main-current-inventory-source-routing-v5.json',sha256:'47061b1a2794efe6c735d5bf7805ae79f00e96eb1454918bbf27555d4202616c',bytes:3548}));
  assert.equal(identity.schema_version,1);assert.equal(identity.role,'main-current-inventory-retained-source-routing');assert.equal(identity.base_head,'97e568a761396b22efb63630b8c50a62fe2be8db');assert.equal(identity.support_commit,identity.base_head);
  assert.deepEqual(identity.previous_packet,{path:'compatibility/rc/main-current-inventory-source-routing-v4.json',sha256:'b4d4fc742323ec0bb6858a5b6165dc0c1307d0d0a1d4c3f49b6ef017df97ab1c',bytes:32578});
  for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(identity[key],value);
  assert.deepEqual(identity.updates.map(row=>row.path),[paths[0]]);assert.equal(identity.support.length,3);runGit(['--no-replace-objects','merge-base','--is-ancestor',identity.base_head,'HEAD'],{cwd:root,env});
  const identityImages=gitImages(root,[...identity.updates.map(row=>({commit:identity.base_head,path:row.path})),...identity.support.map(ref=>({commit:identity.support_commit,path:ref.path}))]);
  for(const ref of identity.support){const committed=identityImages.get(identity.support_commit+':'+ref.path);matches(committed,ref);assert.ok(equalBytes(member(ref),committed));}
  const wrapper=JSON.parse(member({path:'compatibility/rc/main-current-inventory-source-routing-v6.json',sha256:'233fa6a574a7124c0e1cc41bec2b307ae5d7517ae1e6e3f09e1b614e9c05f9a1',bytes:8161}));
  const wrapperBefore=[{path:'scripts/sass-wrapper-notice-metadata.mjs',sha256:'624093a294bbfaf06b66eeb54a81fb10c71140624d80e82620c1210586aa89aa',bytes:8020},{path:'scripts/historical-chip-wrapper-metadata.mjs',sha256:'f9e5fa9808a1553c216a95de42d6a3d251aac01d0066b87c8e630cb2d7d34a0e',bytes:11824}];
  const wrapperAnchors=[{path:wrapperBefore[0].path,packet:{path:'compatibility/rc/sass-wrapper-notice-ledger-successor.json',sha256:'7f5f042a3c45b96c3f128c454d71acc9bc059d96be8d5cc927b99296ed5d565e',bytes:144768}},{path:wrapperBefore[1].path,packet:{path:'compatibility/rc/historical-chip-source-wrapper-ledger-successor.json',sha256:'3e8a3e66ae603768d60d22f646b19ec283e6c599b0df5274363533a7d70efd30',bytes:57256}}];
  assert.equal(wrapper.schema_version,1);assert.equal(wrapper.role,'main-current-inventory-retained-source-routing');assert.equal(wrapper.base_head,'646cc5ff7701db3455929a1af7325c928bd54cad');assert.equal(wrapper.support_commit,wrapper.base_head);
  assert.deepEqual(wrapper.previous_packet,{path:'compatibility/rc/main-current-inventory-source-routing-v5.json',sha256:'47061b1a2794efe6c735d5bf7805ae79f00e96eb1454918bbf27555d4202616c',bytes:3548});
  for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(wrapper[key],value);
  assert.deepEqual(wrapper.updates.map(row=>row.path),[paths[0],...wrapperBefore.map(row=>row.path)]);assert.deepEqual(wrapper.support,[]);assert.deepEqual(wrapper.code_subject_anchors,wrapperAnchors);runGit(['--no-replace-objects','merge-base','--is-ancestor',wrapper.base_head,'HEAD'],{cwd:root,env});
  const wrapperImages=gitImages(root,[...wrapper.updates.map(row=>({commit:wrapper.base_head,path:row.path})),...wrapperAnchors.map(row=>({commit:wrapper.base_head,path:row.packet.path}))]);
  for(const[index,anchor]of wrapperAnchors.entries()){const raw=wrapperImages.get(wrapper.base_head+':'+anchor.packet.path);matches(raw,anchor.packet);assert.deepEqual(JSON.parse(raw).code_subject,wrapperBefore[index]);}
  for(const update of routing.updates){
    assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=originals.get(routing.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);
    const identities=[{ref:update.before,bytes:before},{ref:update.after,bytes:after}],continuation=next.updates.find(row=>row.path===update.path);let current=update,actual=after;
    if(continuation){assert.deepEqual(continuation.before,update.after);assert.equal(continuation.after.path,update.path);assert.ok(equalBytes(continuations.get(next.base_head+':'+update.path),actual));actual=edited(actual,continuation.edits);matches(actual,continuation.after);identities.push({ref:continuation.after,bytes:actual});current={...update,after:continuation.after};}
    const further=late.updates.find(row=>row.path===update.path);
    if(further){assert.deepEqual(further.before,current.after);assert.equal(further.after.path,update.path);assert.ok(equalBytes(lateImages.get(late.base_head+':'+update.path),actual));actual=edited(actual,further.edits);matches(actual,further.after);identities.push({ref:further.after,bytes:actual});current={...update,after:further.after};}
    const normalized=identity.updates.find(row=>row.path===update.path);
    if(normalized){assert.deepEqual(normalized.before,current.after);assert.equal(normalized.after.path,update.path);assert.ok(equalBytes(identityImages.get(identity.base_head+':'+update.path),actual));actual=edited(actual,normalized.edits);matches(actual,normalized.after);identities.push({ref:normalized.after,bytes:actual});current={...update,after:normalized.after};}
    const finalized=wrapper.updates.find(row=>row.path===update.path);
    if(finalized){assert.deepEqual(finalized.before,current.after);assert.equal(finalized.after.path,update.path);assert.ok(equalBytes(wrapperImages.get(wrapper.base_head+':'+update.path),actual));actual=edited(actual,finalized.edits);matches(actual,finalized.after);identities.push({ref:finalized.after,bytes:actual});current={...update,after:finalized.after};}
    const live = routingToolCurrent.get(update.path);
    if (live) {
     assert.deepEqual(current.after, live.before);
     assert.equal(live.base, next.base_head);
     assert.deepEqual(bidiInventory.qualify(current.after), live.after);
     assert.ok(equalBytes(bidiInventory.comparisonBytes(current.after), actual));
     identities.push(...live.intermediate, {ref: live.after, bytes: live.bytes});
     current = {...current, after: live.after};
     actual = live.bytes;
    }
    assert.ok(equalBytes(stageComparison(current.after),actual));
    routingImages.set(update.path,{update:current,identities});
  }
  for(const[index,update]of wrapper.updates.slice(1).entries()){
    assert.deepEqual(update.before,wrapperBefore[index]);assert.equal(update.path,update.before.path);assert.equal(update.after.path,update.path);
    const before=wrapperImages.get(wrapper.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(member(update.after),after));
    assert.ok(!routingImages.has(update.path));routingImages.set(update.path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});
  }
 }
 const routingComparison=ref=>{const overlay=routingImages.get(ref.path);if(!overlay)return stageComparison(ref);const meta=metadata(ref),identity=overlay.identities.find(row=>row.ref.path===meta.path&&row.ref.sha256===meta.sha256&&row.ref.bytes===meta.bytes);assert.ok(identity,'unknown current inventory routing comparison');stageComparison(overlay.update.after);return Buffer.from(identity.bytes);};
 // Authenticate the two maintained reader images before consuming the older
 // support descriptors. Comparison bytes stay private to metadata replay.
 const retainedReaderPaths=new Set(),retainedReaderImages=new Map();
 if(line==='main'){
  const packet=JSON.parse(member({path:'compatibility/rc/main-retained-current-reader-source-successors-v1.json',sha256:'1c0ccfdd33c5f264960cb598c74f4a4f7aea3ffb8779570b47182ea660dd589d',bytes:8704}));
  assert.equal(packet.schema_version,1);assert.equal(packet.role,'main-retained-current-reader-source-successors');assert.equal(packet.base_head,'a796c018da3023e916b37088917f6adca56fbc9d');assert.equal(packet.source_scope_only,true);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.artifact_or_audit_admission_granted,false);assert.equal(packet.g11_claim,'not-passed');
  const paths=['scripts/historical-repair-live-source-successor.mjs','scripts/autocomplete-selection-spec-subject.mjs'];assert.deepEqual(packet.updates.map(row=>row.path),paths);
  assert.deepEqual(packet.new_helpers,[{path:'scripts/current-authored-tab-source-successor.mjs',sha256:'1be9161f5b5b6c5999f951f7c1eacf62d532587b1f6824a417e3b9a741baee93',bytes:6807},{path:'scripts/autocomplete-current-spec-source-successor.mjs',sha256:'1679a61ffc4ec0ce385a689574be5b997037ab87a61d735bf42a0e0304375225',bytes:4028}]);
  assert.deepEqual(packet.support,[{path:'compatibility/rc/main-autocomplete-current-spec-source-successor-v1.json',sha256:'507db85b892cb051ebbaee3214a48b275bae5be1a03234f53692966f47b1607d',bytes:4231}]);
  for (const ref of [...packet.new_helpers, ...packet.support]) {
   const current = sassToolCurrent.get(ref.path);
   if (current) {
    assert.deepEqual(current.before, ref);
    const before = gitImages(root, [{commit: current.base, path: ref.path}]).get(current.base + ':' + ref.path);
    matches(before, ref);
    member(current.after);
   } else member(ref);
  }
  const env={PATH:process.env.PATH,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};runGit(['--no-replace-objects','merge-base','--is-ancestor',packet.base_head,'HEAD'],{cwd:root,env});
  const originals=gitImages(root,paths.map(path=>({commit:packet.base_head,path})));
  for(const update of packet.updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=originals.get(packet.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);
   const current=sassToolCurrent.get(update.path);
   const identities=[{ref:update.before,bytes:before},{ref:update.after,bytes:after}];
   let terminal=update;
   if(current){
    assert.deepEqual(current.before,update.after);
    assert.deepEqual(bidiInventory.qualify(update.after),current.after);
    assert.ok(equalBytes(bidiInventory.comparisonBytes(update.after),after));
    identities.push({ref:current.after,bytes:current.bytes});
    terminal={...update,after:current.after};
   }else assert.ok(equalBytes(routingComparison(update.after),after));
   const overlay={update:terminal,identities};assert.ok(!domainOverlays.has(update.path));domainOverlays.set(update.path,overlay);retainedReaderImages.set(update.path,overlay);retainedReaderPaths.add(update.path);}
 }
 const retainedReaderComparison=ref=>{const hint=hintImages.get(ref.path);if(hint){assert.deepEqual(ref,hint.update.before);member(sassToolCurrent.get(ref.path)?.after??hint.update.after);return Buffer.from(hint.before);}const overlay=retainedReaderImages.get(ref.path);if(!overlay)return member(ref);const meta=metadata(ref),identity=overlay.identities.find(row=>row.ref.path===meta.path&&row.ref.sha256===meta.sha256&&row.ref.bytes===meta.bytes);assert.ok(identity,'unknown retained reader comparison');routingComparison(overlay.update.after);return Buffer.from(identity.bytes);};
 if(line==='main'){
  const matrixNext=JSON.parse(member({path:'compatibility/rc/current-tool-matrix-hint-id-owner-successor-v1.json',sha256:'03cb5530b3dc59ea244f087c6f37bb7e405605e4c5eb9466abf16078d5fd9b17',bytes:10198}));assert.equal(matrixNext.schema_version,1);assert.equal(matrixNext.role,'hint-id-current-matrix-owner-source-successor');assert.equal(matrixNext.source_only,true);assert.equal(matrixNext.historical_programs_executed,false);assert.equal(matrixNext.artifact_or_audit_admission_granted,false);assert.equal(matrixNext.g11_claim,'not-passed');assert.equal(matrixNext.source_base,'7e9ecb0a8fe31d44c1f37b8a509fc58c6ab705ad');assert.equal(matrixNext.factory_sha256,'cf4a5d8f52d76b64dea8e4ac5ffb7a5bbe4b6b4b634561f6b2b828a1a1b8cdc1');assert.deepEqual(matrixNext.transitions.map(x=>x.path),['scripts/current-tool-matrix-source.mjs','scripts/current_tool_matrix_source.py']);member(matrixNext.hint_source_packet);
  const rosterSourceRef = {path: 'compatibility/rc/current-tool-matrix-roster-owner-source-v1.json',
    sha256: '6654987f3361920b91cb8a22f35a613641564e04eadbab9220910d2d82a85740', bytes: 1453};
  const rosterSource = JSON.parse(member(rosterSourceRef));
  assert.equal(rosterSource.schema_version, 1);
  assert.equal(rosterSource.role, 'current-matrix-roster-owner-source');
  assert.equal(rosterSource.historical_programs_executed, false);
  assert.equal(rosterSource.artifact_or_audit_admission_granted, false);
  const matrixPaths = matrixNext.transitions.map(transition => transition.path);
  assert.deepEqual(rosterSource.owners.map(owner => owner.before.path), matrixPaths);
  assert.deepEqual(rosterSource.owners.map(owner => owner.after.path), matrixPaths);
  const matrixEnv = {PATH: process.env.PATH, GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0'};
  const matrixGit = args => runGit(['--no-replace-objects', ...args], {cwd: root, env: matrixEnv});
  const {hint_owner_commit: hintCommit, source_parent: rosterParent, source_commit: rosterCommit} = rosterSource;
  matrixGit(['merge-base', '--is-ancestor', matrixNext.source_base, hintCommit]);
  matrixGit(['merge-base', '--is-ancestor', hintCommit, rosterParent]);
  matrixGit(['merge-base', '--is-ancestor', rosterCommit, 'HEAD']);
  assert.equal(matrixGit(['rev-list', '--parents', '-n', '1', rosterCommit]).toString().trim(),
    `${rosterCommit} ${rosterParent}`);
  const tooltipMatrixRef = {path: 'compatibility/rc/current-tool-matrix-tooltip-owner-source-v1.json',
   sha256: '283625ee2979f2ca70fa3a105bb400ecbc1cc45472c3d3e18e652edfe34392e3', bytes: 2605};
  const tooltipMatrix = JSON.parse(member(tooltipMatrixRef));
  assert.equal(tooltipMatrix.schema_version, 1);
  assert.equal(tooltipMatrix.role, 'current-matrix-tooltip-owner-source-continuation');
  assert.deepEqual(tooltipMatrix.previous, rosterSourceRef);
  for (const [key, value] of Object.entries({source_only:true, historical_cases_changed:false,
   historical_programs_executed:false, artifact_or_audit_admission_granted:false, g11_claim:'not-passed'})) {
   assert.equal(tooltipMatrix[key], value);
  }
  assert.deepEqual(tooltipMatrix.owners.map(row => row.after.path), matrixPaths);
  const {source_parent: tooltipMatrixParent, source_commit: tooltipMatrixCommit} = tooltipMatrix;
  assert.equal(matrixGit(['rev-list', '--parents', '-n', '1', tooltipMatrixCommit]).toString().trim(),
   tooltipMatrixCommit + ' ' + tooltipMatrixParent);
  const {source_parent: reviewParent, source_commit: reviewCommit, owners: reviewOwners} = tooltipMatrix.review_owner;
  assert.equal(matrixGit(['rev-list', '--parents', '-n', '1', reviewCommit]).toString().trim(),
   reviewCommit + ' ' + reviewParent);
  assert.deepEqual(reviewOwners.map(row => row.after.path), matrixPaths);
  const autocompleteMatrixRef = {path: 'compatibility/rc/current-tool-matrix-autocomplete-test-owner-source-v1.json',
   sha256: '7551041cc37362c2a8132e0db649a80cccc51c85e736aefb5b255145558df0df', bytes: 1525};
  const autocompleteMatrix = JSON.parse(member(autocompleteMatrixRef));
  assert.equal(autocompleteMatrix.schema_version, 1);
  assert.equal(autocompleteMatrix.role, 'current-matrix-autocomplete-test-owner-source');
  assert.equal(autocompleteMatrix.g11_claim, 'not-passed');
  assert.deepEqual(autocompleteMatrix.previous, tooltipMatrixRef);
  assert.deepEqual(autocompleteMatrix.owners.map(row => row.after.path), matrixPaths);
  assert.equal(matrixGit(['rev-list', '--parents', '-n', '1', autocompleteMatrix.commit]).toString().trim(),
   autocompleteMatrix.commit + ' ' + autocompleteMatrix.parent);
  member(autocompleteMatrix.support);
  assert.deepEqual(specInventoryMatrix.owners.map(term => term.after.path), matrixPaths);
  assert.equal(matrixGit(['rev-list', '--parents', '-n', '1', specInventoryMatrix.commit]).toString().trim(),
   specInventoryMatrix.commit + ' ' + specInventoryMatrix.commit_parent);
  matrixGit(['merge-base', '--is-ancestor', autocompleteMatrix.commit, specInventoryMatrix.parent]);
  matrixGit(['merge-base', '--is-ancestor', specInventoryMatrix.intermediate_commit, specInventoryMatrix.commit_parent]);
  const matrixImages = gitImages(root, [matrixNext.source_base, hintCommit, rosterParent, rosterCommit,
    tooltipMatrixParent, tooltipMatrixCommit, reviewParent, reviewCommit, autocompleteMatrix.parent, autocompleteMatrix.commit,
    specInventoryMatrix.parent, specInventoryMatrix.commit]
    .flatMap(commit => matrixPaths.map(path => ({commit, path}))).concat({commit: rosterCommit, path: rosterSource.roster.path}));
  for (const [i, transition] of matrixNext.transitions.entries()) {
    const {path} = transition;
    const historical = matrixImages.get(`${matrixNext.source_base}:${path}`);
    matches(historical, transition.before);
    const hintAfter = edited(historical, transition.edits);
    matches(hintAfter, transition.after);
    assert.ok(equalBytes(hintAfter, matrixImages.get(`${hintCommit}:${path}`)));
    const {before, after} = rosterSource.owners[i];
    matches(matrixImages.get(`${rosterParent}:${path}`), before);
    matches(matrixImages.get(`${rosterCommit}:${path}`), after);
    const current = tooltipMatrix.owners[i];
    assert.deepEqual(current.before, after);
    assert.ok(equalBytes(matrixImages.get(`${rosterCommit}:${path}`), matrixImages.get(`${tooltipMatrixParent}:${path}`)));
    const tooltipBody = matrixImages.get(`${tooltipMatrixCommit}:${path}`);
    matches(tooltipBody, current.after);
    const review = reviewOwners[i];
    assert.deepEqual(review.before, current.after);
    assert.ok(equalBytes(tooltipBody, matrixImages.get(`${reviewParent}:${path}`)));
    const autocomplete = autocompleteMatrix.owners[i];
    assert.deepEqual(autocomplete.before, review.after);
    const reviewed = matrixImages.get(`${reviewCommit}:${path}`);
    matches(reviewed, review.after);
    assert.ok(equalBytes(reviewed, matrixImages.get(`${autocompleteMatrix.parent}:${path}`)));
    const live = specInventoryMatrix.owners[i];
    assert.deepEqual(live.before, autocomplete.after);
    const afterAutocomplete = matrixImages.get(`${autocompleteMatrix.commit}:${path}`);
    matches(afterAutocomplete, live.before);
    assert.ok(equalBytes(afterAutocomplete, matrixImages.get(`${specInventoryMatrix.parent}:${path}`)));
    assert.deepEqual(matrixGit(['log', '--format=%H', '--reverse', rosterCommit + '..'+toolHistoryEnd(path), '--', path])
     .toString().trim().split('\n'), [tooltipMatrixCommit, reviewCommit, autocompleteMatrix.commit,
      specInventoryMatrix.intermediate_commit, specInventoryMatrix.commit, formFieldPeer.commit]);
    const peer = formFieldPrograms.get(path);
    assert.deepEqual(peer.before, live.after);
    assert.ok(equalBytes(peer.previous, matrixImages.get(`${specInventoryMatrix.commit}:${path}`)));
    assert.ok(equalBytes(member(peer.after), peer.bytes));
  }
  assert.ok(equalBytes(member(rosterSource.roster), matrixImages.get(`${rosterCommit}:${rosterSource.roster.path}`)));
  assert.deepEqual(matrixNext.transitions[0].before, MATRIX_OWNER);
  const matrixProgram=terminalSassReaders.get(matrixPaths[0]);
  assert.deepEqual(matrixProgram.before,formFieldPrograms.get(matrixPaths[0]).after);
  const matrixCurrent=verifierSassReaders.get(matrixPaths[0])?.after??matrixProgram.after;
  const ownFile = readFileSync(fileURLToPath(new URL('./current-tool-matrix-source.mjs', import.meta.url)));
  matches(ownFile, matrixCurrent);
  const loaded = requireLocal('./current-tool-matrix-source.mjs');
  assert.ok(Object.isFrozen(loaded.currentToolMatrixSourceLoadedImage));
  assert.deepEqual(loaded.currentToolMatrixSourceLoadedImage, matrixCurrent);
  // The lifecycle matrix reader adds the historical inventory successor.
  assert.equal(formMatrixEntrypointSha ?? matrixControl.js_factory_sha256,
   '821396cdbf2c8dc68b1a132a2f74b0d4fcf433f30164fff91d87a9ae0db0f0a0');
  assert.equal(hash(functionToString.call(loaded.currentToolMatrixSource)),
   '4da3ca4fc75c6041a2dcdcf0d99e015b7b1b0bc6af9c249f9ac077daf75f7240');
  matrixOwner = loaded.currentToolMatrixSource({root, read});
  assert.equal(matrixOwner.line, 'main');
  const domain=JSON.parse(member(DOMAIN_PACKET));assert.equal(domain.schema_version,1);assert.equal(domain.role,'current-tool-domain-source-successor');assert.equal(domain.line,'main');assert.equal(domain.source_scope_only,true);assert.equal(domain.historical_programs_executed,false);assert.equal(domain.artifact_or_audit_admission_granted,false);
  assert.deepEqual(domain.domain_counts,{'Sass gate and source-authentication frame':10,'Sass graph, focus infrastructure and seal frame':14,'sandboxed browser launcher cells':1,'stepper peer-output and historical-model source':5});assert.equal(domain.updates.length,30);assert.equal(new Set(domain.updates.map(row=>row.path)).size,30);assert.equal(domain.supports.length,7);
  const supports=domain.supports.map(ref=>JSON.parse(member(ref)));const [sassReview,domainReview,browserReview,densityV1,densityV2,domainExecutable,stepperObservation]=supports;
  assert.equal(sassReview.line,'main');assert.equal(sassReview.source_parent,'2fbecd1b2687e26515c205cbd5c0024e9474b4b8');assert.equal(sassReview.actual_full_sass_pass,false);assert.equal(sassReview.g11_claim,'not-passed');
  assert.equal(domainReview.parent,'5f93a4dd74f3fc58a529ce9999abc3143405c300');assert.equal(browserReview.parent,'fdcdadee28c4552e3500b5099de9f42e456adb5c');
  assert.equal(densityV1.role,'main-ordinary-density-exact-source-successor');assert.equal(densityV2.line,'main');assert.equal(domainExecutable.line,'main');assert.equal(stepperObservation.line,'main');assert.equal(stepperObservation.focused_tests.count,11);assert.equal(stepperObservation.focused_tests.result,'pass');assert.equal(stepperObservation.artifact_or_audit_admission_granted,false);
  const allowedParents=new Map([['33d7d9e31fd96cbfa6c4e1f592c0bade985c0878','dfa4dfe18a17a117aaae3af1a8089f4615840cb0'],['8baa761eca624c9d71293c3d31750a2b3fdeebf0','2fbecd1b2687e26515c205cbd5c0024e9474b4b8'],['19ee6343365c391deb97362caec413b113665e1b','5f93a4dd74f3fc58a529ce9999abc3143405c300'],['8e9e7316806fe9266373865b0784e9917659e5e8','fdcdadee28c4552e3500b5099de9f42e456adb5c']]);
  const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
  for(const [commit,parent] of allowedParents)assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',commit],{cwd:root,env,encoding:'utf8'}).trim(),commit+' '+parent);
  const requests=domain.updates.flatMap(row=>row.steps.flatMap(step=>[{commit:step.parent,path:row.path},{commit:step.commit,path:row.path}])),images=gitImages(root,requests);
  for(const row of domain.updates){
   assert.ok(toolPath(row.path));assert.equal(row.before.path,row.path);assert.equal(row.after.path,row.path);assert.ok(Array.isArray(row.steps)&&row.steps.length>=1&&row.steps.length<=2);
   let expected=row.before,priorBytes;const identities=[];
   for(const step of row.steps){assert.equal(allowedParents.get(step.commit),step.parent);assert.deepEqual(step.before,{sha256:expected.sha256,bytes:expected.bytes});const old=images.get(step.parent+':'+row.path),after=edited(old,step.edits);matches(old,step.before);matches(after,step.after);assert.ok(equalBytes(after,images.get(step.commit+':'+row.path)));if(priorBytes)assert.ok(equalBytes(priorBytes,old));identities.push({ref:{path:row.path,...step.before},bytes:old},{ref:{path:row.path,...step.after},bytes:after});priorBytes=after;expected={path:row.path,...step.after};if(step.commit==='8baa761eca624c9d71293c3d31750a2b3fdeebf0')assert.ok(sassReview.patch.paths.includes(row.path));}
   assert.deepEqual(expected, row.after);
   const current = sassToolCurrent.get(row.path);
   const latest = current?.base === row.steps.at(-1).commit ? current : null;
   if (latest) {
    assert.deepEqual(latest.before, row.after);
    assert.ok(equalBytes(member(latest.after), latest.bytes));
    identities.push({ref: latest.after, bytes: latest.bytes});
   } else assert.ok(equalBytes(tooltipProgramComparison(row.after), priorBytes));
   if(row.domain==='Sass graph, focus infrastructure and seal frame'){const e=domainReview.afterimages_verified.find(x=>x.path===row.path);assert.ok(e);assert.equal(e.sha256,row.after.sha256);assert.equal(e.bytes,row.after.bytes);}
   else if(row.domain==='Sass gate and source-authentication frame')assert.ok(sassReview.patch.paths.includes(row.path));
   else if(row.domain==='sandboxed browser launcher cells'){const e=browserReview.sources.find(x=>x.path===row.path);assert.ok(e);assert.equal(e.before_sha256,row.before.sha256);assert.equal(e.after_sha256,row.after.sha256);}
   else if(row.domain==='stepper peer-output and historical-model source'){const e=stepperObservation.paths.find(x=>x.path===row.path);assert.ok(e);assert.deepEqual(e.before,row.before);assert.deepEqual(e.after,row.after);}
   else assert.fail('unknown current tool domain');
   domainOverlays.set(row.path, {update: latest ? {...row, after: latest.after} : row, identities});
  }
  // Checker dispatch is a separately reviewed source domain, not a Sass batch.
  const checker=JSON.parse(member(CHECKER_PACKET));assert.equal(checker.schema_version,1);assert.equal(checker.role,'current-tool-individual-checker-source-successor');assert.equal(checker.line,'main');assert.equal(checker.source_scope_only,true);assert.equal(checker.historical_programs_executed,false);assert.equal(checker.artifact_or_audit_admission_granted,false);
  const checkerPath='scripts/check-upstream-audit-disposition.mjs',checkerCommits=['8647ee8a69167ae432313bda47e502f2416c450d','6c5d7a2ba37204074d7d212f8e839621d2a4988d','547abe83d86c4682a173a6e01d2c783b6bb1d855'];assert.equal(checker.before.path,checkerPath);assert.equal(checker.after.path,checkerPath);assert.equal(checker.steps.length,3);assert.equal(checker.supports.length,7);
  const reviews=checker.supports.map(ref=>JSON.parse(member(ref))),ids=['1dcc195853a74d1e0b724b742673eb5fd744cb67','1de6a3aa37118e4153fb995a8c8f4daecdf6d0b5','4d0a3eff7c5d5186516fe5c8f1af8c003d02882d','6962c858378b52e0a90f7e2cada0f71c297840ed','ef14c286986f9451addeada26ab7b51402aa143f'];
  for(let i=0;i<5;i++){assert.equal(reviews[i].sha,ids[i]);assert.equal(reviews[i].review_depth,'individual-compatibility');assert.equal(typeof reviews[i].decision,'string');assert.ok(reviews[i].decision.length>0);}assert.equal(reviews[5].parent,'107ccae1864dc4cbc56c4af1b8e70983a1fe947f');assert.equal(reviews[6].parent,'4c29be143432bcb5b2ca99d4f83ca6ff162b4554');
  const checkerImages=gitImages(root,checker.steps.flatMap(step=>[{commit:step.parent,path:checkerPath},{commit:step.commit,path:checkerPath}]));let expected=checker.before,priorBytes;const checkerIdentities=[];
  for(let i=0;i<checker.steps.length;i++){const step=checker.steps[i];assert.equal(step.commit,checkerCommits[i]);assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',step.commit],{cwd:root,env,encoding:'utf8'}).trim(),step.commit+' '+step.parent);assert.deepEqual(step.before,{sha256:expected.sha256,bytes:expected.bytes});const old=checkerImages.get(step.parent+':'+checkerPath),after=edited(old,step.edits);matches(old,step.before);matches(after,step.after);assert.ok(equalBytes(after,checkerImages.get(step.commit+':'+checkerPath)));if(priorBytes)assert.ok(equalBytes(priorBytes,old));checkerIdentities.push({ref:{path:checkerPath,...step.before},bytes:old},{ref:{path:checkerPath,...step.after},bytes:after});expected={path:checkerPath,...step.after};priorBytes=after;}
  // The live coordinator checker extends the reviewed committed checker. Replay its
  // exact source delta and bind the helper physically; this grants no audit result.
  assert.deepEqual(expected,checker.after);
  // Preserve the old checker and guard packets; authenticate their finite live epoch successor.
  const epoch=JSON.parse(member({path:'compatibility/rc/current-tool-ledger-source-epoch-21-successor-v1.json',sha256:'1bc33b626f1cdd75ade57bb4b9c6370df0a775b2a40e39f84d46894653919f31',bytes:10511}));
  assert.equal(epoch.schema_version,1);assert.equal(epoch.role,'current-tool-ledger-source-epoch-21-successor');assert.equal(epoch.source_only,true);assert.equal(epoch.historical_programs_executed,false);assert.equal(epoch.artifact_or_audit_admission_granted,false);assert.equal(epoch.g11_claim,'not-passed');
  assert.deepEqual(epoch.before,{path:'scripts/inventory-reference-live-source-epoch.mjs',sha256:'3836c4358edc6c5a15d0578f5df06b19beed563fbd4b094d694cfa9e5cc1175e',bytes:18156});
  assert.deepEqual(epoch.after,{path:epoch.before.path,sha256:'bbb222bf919e88e294f70d4d1b94caa1934a8a0e36303fd6a42d08e0197bc6bc',bytes:24685});
  const epochOld=member(epoch.archive);matches(epochOld,epoch.before);const epochNew=edited(epochOld,epoch.edits);matches(epochNew,epoch.after);
  const epoch22=JSON.parse(member({path:'compatibility/rc/current-tool-ledger-source-epoch-22-successor-v1.json',sha256:'5ac3931ad65636fc9fdfff84c05172860cd0017d3cb8b0bdca0d44f91a69a071',bytes:5558}));
  assert.equal(epoch22.schema_version,1);assert.equal(epoch22.role,'current-tool-ledger-source-epoch-22-successor');assert.equal(epoch22.source_only,true);assert.equal(epoch22.historical_programs_executed,false);assert.equal(epoch22.artifact_or_audit_admission_granted,false);assert.equal(epoch22.g11_claim,'not-passed');assert.deepEqual(epoch22.before,epoch.after);assert.equal(epoch22.base_head,'a796c018da3023e916b37088917f6adca56fbc9d');assert.equal(epoch22.source_commit,'0feac873886782da408d5894bbf1bb26862ec45c');assert.equal(epoch22.source_parent,'f569667b366b23b36280c5c2a10e9f87351472bd');assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',epoch22.source_commit],{cwd:root,env,encoding:'utf8'}).trim(),epoch22.source_commit+' '+epoch22.source_parent);runGit(['--no-replace-objects','merge-base','--is-ancestor',epoch22.base_head,'HEAD'],{cwd:root,env});const epoch22Bytes=edited(epochNew,epoch22.edits);matches(epoch22Bytes,epoch22.after);assert.deepEqual(epoch22.ledger_before,epoch.ledger_after);const epoch22Images=gitImages(root,[{commit:epoch22.source_parent,path:epoch22.ledger_before.path},{commit:epoch22.source_commit,path:epoch22.ledger_after.path}]);matches(epoch22Images.get(epoch22.source_parent+':'+epoch22.ledger_before.path),epoch22.ledger_before);matches(epoch22Images.get(epoch22.source_commit+':'+epoch22.ledger_after.path),epoch22.ledger_after);member(epoch22.receipt);
  const epoch23=JSON.parse(member({path:'compatibility/rc/current-tool-ledger-source-epoch-23-successor-v1.json',sha256:'58f0762acdd7643a59820a5647598918e3408032859c3cb1f799d9044a591f02',bytes:8116})),epoch24=JSON.parse(member({path:'compatibility/rc/current-tool-ledger-source-epoch-24-successor-v1.json',sha256:'0172350986a5616adf4a3c2dd552c0ca466d3d0228c654cc08be54b1903e6b6a',bytes:5508}));assert.deepEqual(epoch23.before,epoch22.after);assert.deepEqual(epoch23.ledger_before,epoch22.ledger_after);assert.deepEqual(epoch24.before,epoch23.after);assert.deepEqual(epoch24.ledger_before,epoch23.ledger_after);let epochCurrent=epoch22Bytes;for(const [step,parent,commit] of [[epoch23,'39192f29e224da08cc0f883401208fc8ac88d7c9','b266037512764956bf88ad508756bc90373bd7f2'],[epoch24,'16d813c667e6e0a40462a95cf5550feddb9dbc1f','2f67cf16620b7a91cd25c029f814f9744d187a88']]){assert.equal(step.source_parent,parent);assert.equal(step.source_commit,commit);assert.equal(step.source_only,true);assert.equal(step.historical_programs_executed,false);assert.equal(step.artifact_or_audit_admission_granted,false);assert.equal(step.g11_claim,'not-passed');assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',commit],{cwd:root,env,encoding:'utf8'}).trim(),commit+' '+parent);runGit(['--no-replace-objects','merge-base','--is-ancestor',commit,'HEAD'],{cwd:root,env});epochCurrent=edited(epochCurrent,step.edits);matches(epochCurrent,step.after);const imgs=gitImages(root,[{commit:parent,path:step.ledger_before.path},{commit,path:step.ledger_after.path}]);matches(imgs.get(parent+':'+step.ledger_before.path),step.ledger_before);matches(imgs.get(commit+':'+step.ledger_after.path),step.ledger_after);}
  const currentEpoch = sassToolCurrent.get(epoch24.after.path);
  assert.deepEqual(currentEpoch.before, epoch24.after);
  const priorEpoch = gitImages(root, [{commit: currentEpoch.base, path: epoch24.after.path}]);
  assert.ok(equalBytes(priorEpoch.get(currentEpoch.base + ':' + epoch24.after.path), epochCurrent));
  assert.ok(equalBytes(member(currentEpoch.after), currentEpoch.bytes));
  member(epoch23.receipt);
  const currentLedger = sassToolCurrent.get(epoch24.ledger_after.path);
  assert.equal(currentLedger.base, epoch24.source_commit);
  assert.deepEqual(currentLedger.before, epoch24.ledger_after);
  assert.equal(epoch.source_commit,'252689f364aee65c5d755d4b16e91987f6e305a5');assert.equal(epoch.source_parent,'862f511840c7bbeb81236ac6d74ba1a8a2d5f7a7');assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',epoch.source_commit],{cwd:root,env,encoding:'utf8'}).trim(),epoch.source_commit+' '+epoch.source_parent);runGit(['--no-replace-objects','merge-base','--is-ancestor',epoch.source_commit,'HEAD'],{cwd:root,env});
  assert.deepEqual(epoch.ledger_before,{path:'compatibility/f10/disposition-ledger/ledger.json',sha256:'4a59fbfc14cc0f11c1563f5b4de51adc8cd0a58bfca186069ffc25b03635f068',bytes:5068290});
  const ledgerImages=gitImages(root,[{commit:'e28364f10bc9c1f9219c9a18f0dbf9cffb267f57',path:epoch.ledger_before.path},{commit:epoch.source_commit,path:epoch.ledger_before.path}]);matches(ledgerImages.get('e28364f10bc9c1f9219c9a18f0dbf9cffb267f57:'+epoch.ledger_before.path),epoch.ledger_before);const liveLedger=ledgerImages.get(epoch.source_commit+':'+epoch.ledger_after.path);matches(liveLedger,epoch.ledger_after);assert.ok(equalBytes(epoch22Images.get(epoch22.source_parent+':'+epoch22.ledger_before.path),liveLedger));for(const ref of epoch.receipts)member(ref);
  const epochMember=ref=>{if(ref.path===epoch.before.path){assert.deepEqual(ref,epoch.before);return member(currentEpoch.after);}if(ref.path===epoch.ledger_before.path){assert.deepEqual(ref,epoch.ledger_before);return member(currentLedger.after);}return member(ref);};
  const liveChecker=JSON.parse(member({path:'compatibility/rc/current-tool-live-checker-source-successor-v1.json',sha256:'639574a3836d851ba8917db3091cc62e819951f80b1f92190cd6002c39bfc4a1',bytes:2481}));
  assert.equal(liveChecker.schema_version,1);assert.equal(liveChecker.role,'current-tool-live-checker-source-successor');assert.equal(liveChecker.base_head,'a798ff9c58cdd539f115eda00b7cdd898d035353');assert.equal(liveChecker.source_only,true);assert.equal(liveChecker.historical_programs_executed,false);assert.equal(liveChecker.artifact_or_audit_admission_granted,false);assert.equal(liveChecker.g11_claim,'not-passed');assert.deepEqual(liveChecker.before,checker.after);
  assert.equal(runGit(['--no-replace-objects','merge-base','--is-ancestor',liveChecker.base_head,'HEAD'],{cwd:root,env}).length,0);
  assert.ok(equalBytes(gitImages(root,[{commit:liveChecker.base_head,path:checkerPath}]).get(liveChecker.base_head+':'+checkerPath),priorBytes));
  const liveCheckerBytes = edited(priorBytes, liveChecker.edits);
  matches(liveCheckerBytes, liveChecker.after);
  assert.deepEqual(liveChecker.after, bidiChecker.before);
  assert.ok(equalBytes(bidiInventory.comparisonBytes(bidiChecker.before), liveCheckerBytes));
  const bidiCheckerBytes = bidiInventory.comparisonBytes(bidiChecker.after);
  matches(bidiCheckerBytes, bidiChecker.after);
  const checkerCurrent = sassToolCurrent.get(checkerPath);
  assert.deepEqual(checkerCurrent.before, bidiChecker.after);
  assert.deepEqual(bidiInventory.qualify(bidiChecker.after), checkerCurrent.after);
  const sassCallback = JSON.parse(member({path: 'compatibility/rc/main-sass-checker-callback-source-v1.json',
    sha256: '50a8f6933696ace677bc7ee653ea6fa84ceff37e322ec4c876ff2831eb1f47d2', bytes: 2601}));
  const checkerSeal=verifierSassReaders.get(checkerPath);
  assert.deepEqual(sassCallback.after,checkerSeal.before);
  const intermediateChecker = bidiInventory.comparisonBytes(sassCallback.before);
  matches(intermediateChecker, sassCallback.before);
  assert.ok(equalBytes(edited(intermediateChecker,sassCallback.edits),checkerSeal.old));
  epochMember(liveChecker.helper);
  checkerIdentities.push({ref: liveChecker.after, bytes: liveCheckerBytes},
    {ref: bidiChecker.after, bytes: bidiCheckerBytes}, {ref: sassCallback.before, bytes: intermediateChecker},
    {ref:checkerSeal.before,bytes:checkerSeal.old},{ref: checkerCurrent.after, bytes: checkerCurrent.bytes});
  domainOverlays.set(checkerPath, {update: {...checker, after: checkerCurrent.after,
    path: checkerPath, domain: 'reviewed checker dispatch source'}, identities: checkerIdentities});
  // The independently reviewed root propagation changes this one call site.
  const cvaPath='scripts/packed-cva-source-requalification.mjs',cvaBefore={path:cvaPath,sha256:'be8c26049e58848d0b7b0ac1e1dba78151d3d8e867ec49b9dc523f28cb304e33',bytes:27417},cvaAfter={path:cvaPath,sha256:'ac955ef53f1c530572d82d6b58f2e736787b04757a72a498a3a77bbcdcad3ad5',bytes:27422};
  const review=reviews[6].root_forwarding_manifest.callsite_changes.find(x=>x.path===cvaPath);assert.deepEqual(review,{path:cvaPath,calls:1,before_sha256:cvaBefore.sha256,after_sha256:cvaAfter.sha256});
  const cvaImages=gitImages(root,[{commit:'4c29be143432bcb5b2ca99d4f83ca6ff162b4554',path:cvaPath},{commit:'547abe83d86c4682a173a6e01d2c783b6bb1d855',path:cvaPath}]),cvaOld=cvaImages.get('4c29be143432bcb5b2ca99d4f83ca6ff162b4554:'+cvaPath),cvaNew=cvaImages.get('547abe83d86c4682a173a6e01d2c783b6bb1d855:'+cvaPath);matches(cvaOld,cvaBefore);matches(cvaNew,cvaAfter);
  const beforeCall='currentAuthoredUseAdmission({current: live, frozen: frozen.symbol_uses, candidate: added, line, readMember: proposed})',afterCall='currentAuthoredUseAdmission({root,current: live, frozen: frozen.symbol_uses, candidate: added, line, readMember: proposed})';assert.equal(cvaOld.toString().split(beforeCall).length,2);assert.equal(cvaOld.toString().replace(beforeCall,afterCall),cvaNew.toString());const cvaNext=JSON.parse(member({path:'compatibility/rc/current-tool-retired-adapter-checker-source-successor-v1.json',sha256:'c15eb5d8be6bed62d9dfe3476b16fdf2a4eee6e9d4a337cee551848fe7a9c62a',bytes:2094}));
  assert.equal(cvaNext.schema_version,1);assert.equal(cvaNext.role,'current-tool-retired-adapter-checker-source-successor');assert.equal(cvaNext.source_parent,'3be4d6b7aa54e97ee6622bc869d564313f1f7743');assert.equal(cvaNext.source_commit,'df6213c96e19af5c4a0c68f49e010d89e15f0c2c');assert.equal(cvaNext.historical_programs_executed,false);assert.equal(cvaNext.artifact_or_audit_admission_granted,false);assert.deepEqual(cvaNext.before,cvaAfter);
  assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',cvaNext.source_commit],{cwd:root,env,encoding:'utf8'}).trim(),cvaNext.source_commit+' '+cvaNext.source_parent);
  const cvaReview=JSON.parse(member(cvaNext.review));assert.equal(cvaReview.base_head,cvaNext.source_parent);assert.equal(cvaReview.independent_review.sha256,'a015a5f5570d98557454eee86bfbed635edc1f4fc9a586885a3d12085f3c63f2');
  const cvaNextImages=gitImages(root,[{commit:cvaNext.source_parent,path:cvaPath},{commit:cvaNext.source_commit,path:cvaPath}]),cvaBase=cvaNextImages.get(cvaNext.source_parent+':'+cvaPath),cvaFinal=edited(cvaBase,cvaNext.edits);assert.ok(equalBytes(cvaBase,cvaNew));matches(cvaFinal,cvaNext.after);assert.ok(equalBytes(cvaFinal,cvaNextImages.get(cvaNext.source_commit+':'+cvaPath)));assert.ok(equalBytes(member(cvaNext.after),cvaFinal));domainOverlays.set(cvaPath,{update:{path:cvaPath,before:cvaBefore,after:cvaNext.after},identities:[{ref:cvaBefore,bytes:cvaOld},{ref:cvaAfter,bytes:cvaNew},{ref:cvaNext.after,bytes:cvaFinal}]});
  const testPacket=JSON.parse(member({path:'compatibility/rc/current-tool-maintained-test-source-successor-v1.json',sha256:'bc88fc8797fe8f96a8d97077c6f6945c013394087bcec9d2e70cfaae51b14c27',bytes:5156}));
  assert.equal(testPacket.schema_version,1);assert.equal(testPacket.role,'current-tool-maintained-test-source-successor');assert.equal(testPacket.source_parent,'1cb122d2d4ee39949d0be4203aedea0131c20f75');assert.equal(testPacket.historical_programs_executed,false);assert.equal(testPacket.artifact_or_audit_admission_granted,false);
  const testPath='tests/test_current_sass_tool_references.py';assert.equal(testPacket.before.path,testPath);assert.equal(testPacket.after.path,testPath);const testOld=gitImages(root,[{commit:testPacket.source_parent,path:testPath}]).get(testPacket.source_parent+':'+testPath),testNew=edited(testOld,testPacket.edits);matches(testOld,testPacket.before);matches(testNew,testPacket.after);assert.ok(equalBytes(member(testPacket.after),testNew));domainOverlays.set(testPath,{update:{path:testPath,before:testPacket.before,after:testPacket.after},identities:[{ref:testPacket.before,bytes:testOld},{ref:testPacket.after,bytes:testNew}]});
  const mainProbe=JSON.parse(member({path:'compatibility/rc/current-tool-maintained-main-probe-source-successor-v1.json',sha256:'c0c575f6295fa85d0bf4236b8f9a246e917651e64ef38b1afa80bf0b8466ae16',bytes:10547}));assert.equal(mainProbe.schema_version,1);assert.equal(mainProbe.role,'current-tool-maintained-main-probe-source-successor');assert.equal(mainProbe.source_parent,testPacket.source_parent);assert.equal(mainProbe.historical_programs_executed,false);assert.equal(mainProbe.artifact_or_audit_admission_granted,false);
  const mainPath='tests/current_sass_tool_reference_probe.mjs';assert.equal(mainProbe.before.path,mainPath);assert.equal(mainProbe.after.path,mainPath);const mainOld=gitImages(root,[{commit:mainProbe.source_parent,path:mainPath}]).get(mainProbe.source_parent+':'+mainPath),mainNew=edited(mainOld,mainProbe.edits);matches(mainOld,mainProbe.before);matches(mainNew,mainProbe.after);assert.ok(equalBytes(member(mainProbe.after),mainNew));domainOverlays.set(mainPath,{update:{path:mainPath,before:mainProbe.before,after:mainProbe.after},identities:[{ref:mainProbe.before,bytes:mainOld},{ref:mainProbe.after,bytes:mainNew}]});
  const probe=JSON.parse(member({path:'compatibility/rc/current-tool-maintained-probe-source-successor-v1.json',sha256:'b1809b6d89c9cdbd29f9355ed11d82e995d77a8f549be7f69bca0e785b8b428f',bytes:1924}));assert.equal(probe.schema_version,1);assert.equal(probe.role,'current-tool-maintained-probe-source-successor');assert.equal(probe.source_parent,testPacket.source_parent);assert.equal(probe.historical_programs_executed,false);assert.equal(probe.artifact_or_audit_admission_granted,false);
  const probePath='tests/current_sass_tool_reference_v4_probe.mjs';assert.equal(probe.before.path,probePath);assert.equal(probe.after.path,probePath);const probeOld=gitImages(root,[{commit:probe.source_parent,path:probePath}]).get(probe.source_parent+':'+probePath),probeNew=edited(probeOld,probe.edits);matches(probeOld,probe.before);matches(probeNew,probe.after);assert.ok(equalBytes(member(probe.after),probeNew));
  const liveTests=JSON.parse(member({path:'compatibility/rc/current-tool-live-matrix-test-source-successor-v1.json',sha256:'48c790715a8ae0d154bd5db0968675fe4031c84f80a70207de8411861bc8e1e7',bytes:1887}));assert.equal(liveTests.schema_version,1);assert.equal(liveTests.role,'current-tool-live-matrix-test-source-successor');assert.equal(liveTests.source_only,true);assert.equal(liveTests.historical_programs_executed,false);assert.equal(liveTests.artifact_or_audit_admission_granted,false);assert.deepEqual(liveTests.matrix_owner,MATRIX_OWNER);assert.deepEqual(liveTests.updates.map(x=>x.path),['tests/test_current_sass_tool_reference_v5.py','tests/test_current_tool_planner_successor.py']);
  const hintTests=JSON.parse(member({path:'compatibility/rc/current-tool-matrix-hint-id-test-successor-v1.json',sha256:'e9840c20968c9e1a405c228c04ab51371e1a8162907a32e60178b443dd893dfc',bytes:4608}));assert.equal(hintTests.schema_version,1);assert.equal(hintTests.role,'hint-id-current-matrix-test-source-successor');assert.equal(hintTests.source_only,true);assert.equal(hintTests.historical_programs_executed,false);assert.equal(hintTests.artifact_or_audit_admission_granted,false);assert.equal(hintTests.g11_claim,'not-passed');assert.equal(hintTests.source_base,'7e9ecb0a8fe31d44c1f37b8a509fc58c6ab705ad');assert.deepEqual(hintTests.transitions.map(x=>x.path),liveTests.updates.map(x=>x.path));
  const v5Fixtures = JSON.parse(member({path: 'compatibility/rc/current-tool-v5-maintained-fixtures-v1.json',
    sha256: 'e04c8fc713e5d26209eb501bb1b4a90e9f7670a36bf7bae7757e92693c61475a', bytes: 2686}));
  assert.equal(v5Fixtures.schema_version, 1);
  assert.equal(v5Fixtures.role, 'current-tool-v5-maintained-fixture-sources');
  assert.equal(v5Fixtures.source_only, true);
  assert.equal(v5Fixtures.historical_programs_executed, false);
  assert.equal(v5Fixtures.artifact_or_audit_admission_granted, false);
  assert.equal(v5Fixtures.g11_claim, 'not-passed');
  assert.deepEqual(v5Fixtures.previous.map(ref => ref.path), ['compatibility/rc/current-tool-maintained-v5-tests-source-successor-v1.json',
    'compatibility/rc/current-tool-matrix-hint-id-test-successor-v1.json']);
  for (const ref of v5Fixtures.previous) member(ref);
  assert.deepEqual(v5Fixtures.updates.map(row => row.path), ['tests/test_current_sass_tool_reference_v5.py',
    'tests/current_sass_tool_reference_v5_probe.mjs']);
  assert.deepEqual(v5Fixtures.updates.map(row => row.transitions.length), [2, 1]);
  const registerTest = (path, ref, bytes) => {
    const fixture = v5Fixtures.updates.find(row => row.path === path);
    if (fixture) {
      const {transitions} = fixture;
      const options = {cwd: root, env, encoding: 'utf8'};
      const range = transitions[0].source_parent + '..HEAD';
      const commits = transitions.map(step => step.source_commit);
      assert.deepEqual(runGit(['--no-replace-objects', 'log', '--reverse', '--format=%H',
        range, '--', path], options).trim().split('\n'), commits);
      for (const step of transitions) {
        const {source_parent: parent, source_commit: commit, before, after} = step;
        assert.deepEqual(before, ref);
        assert.equal(after.path, path);
        assert.equal(runGit(['--no-replace-objects', 'rev-list', '--parents', '-n', '1',
          commit], options).trim(), commit + ' ' + parent);
        const images = gitImages(root, [parent, commit].map(revision => ({commit: revision, path})));
        assert.ok(equalBytes(images.get(parent + ':' + path), bytes));
        bytes = images.get(commit + ':' + path);
        matches(bytes, after);
        ref = after;
      }
    }
    assert.ok(equalBytes(member(ref), bytes));
  };
  const testMember = (update, next) => {
    const live = liveTests.updates.find(row => row.path === update.path);
    if (!live) {
      registerTest(update.path, update.after, next);
      return;
    }
    assert.deepEqual(live.before, update.after);
    const final = edited(next, live.edits);
    matches(final, live.after);
    const current = hintTests.transitions.find(row => row.path === update.path);
    assert.deepEqual(current.before, live.after);
    const latest = edited(final, current.edits);
    matches(latest, current.after);
    registerTest(update.path, current.after, latest);
  };
  const v5Tests=JSON.parse(member({path:'compatibility/rc/current-tool-maintained-v5-tests-source-successor-v1.json',sha256:'61b144081fd0aa72065962b283110951c4f9af54a359c4887191938b4513d444',bytes:6833}));assert.equal(v5Tests.schema_version,1);assert.equal(v5Tests.role,'current-tool-maintained-v5-tests-source-successor');assert.equal(v5Tests.source_parent,testPacket.source_parent);assert.equal(v5Tests.historical_programs_executed,false);assert.equal(v5Tests.artifact_or_audit_admission_granted,false);assert.deepEqual(v5Tests.updates.map(x=>x.path),['tests/test_current_sass_tool_reference_v5.py','tests/current_sass_tool_reference_v5_probe.mjs']);
  const v5TestImages=gitImages(root,v5Tests.updates.map(x=>({commit:v5Tests.source_parent,path:x.path})));for(const update of v5Tests.updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const old=v5TestImages.get(v5Tests.source_parent+':'+update.path),next=edited(old,update.edits);matches(old,update.before);matches(next,update.after);testMember(update,next);}
  const plannerTests=JSON.parse(member({path:'compatibility/rc/current-tool-maintained-planner-tests-source-successor-v1.json',sha256:'92e8b053bab86a45ccad938be30a81678be921ae5dbfbd48e89059b605cf9379',bytes:15282}));assert.equal(plannerTests.schema_version,1);assert.equal(plannerTests.role,'current-tool-maintained-planner-tests-source-successor');assert.equal(plannerTests.source_parent,testPacket.source_parent);assert.equal(plannerTests.historical_programs_executed,false);assert.equal(plannerTests.artifact_or_audit_admission_granted,false);assert.deepEqual(plannerTests.updates.map(x=>x.path),['tests/test_current_tool_planner_successor.py','tests/current_tool_planner_successor_probe.mjs']);
  const plannerTestImages=gitImages(root,plannerTests.updates.map(x=>({commit:plannerTests.source_parent,path:x.path})));for(const update of plannerTests.updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const old=plannerTestImages.get(plannerTests.source_parent+':'+update.path),next=edited(old,update.edits);matches(old,update.before);matches(next,update.after);testMember(update,next);}
  // Individually reviewed historical-repair helper plus its exact table data.
  const repair=JSON.parse(member({path:'compatibility/rc/current-tool-historical-repair-source-successor-v1.json',sha256:'6b036e7da92ffa3046aaf575ee487253c51508a50c12d3655257b479a3a11473',bytes:15104}));
  assert.equal(repair.schema_version,1);assert.equal(repair.role,'current-tool-historical-repair-source-successor');assert.equal(repair.source_parent,'68606c1ee64a6f529ef71b4576cc13c7863dbc85');assert.equal(repair.historical_programs_executed,false);assert.equal(repair.artifact_or_audit_admission_granted,false);
  const repairPath='scripts/historical-contract-repair-source.mjs';assert.deepEqual(repair.before,{path:repairPath,sha256:'bd7cfbf2235438c604fdc6bc7c4b37e7c365c755d1f8287ce51393389ce6f78d',bytes:22621});assert.deepEqual(repair.after,{path:repairPath,sha256:'00beaadf9fb7dac4ce3981c60d04cadc84b7d23607ffcbc47c4b3d764b9f20cd',bytes:31620});
  assert.deepEqual(repair.supports.map(ref=>ref.path),['compatibility/rc/historical-repair-table-signature-source-successor-v1.json','compatibility/rc/parent-main-table-column-diagnostic-v1.json','compatibility/rc/api/signature-differences.json','tests/historical_repair_table_planner_successor_probe.mjs','compatibility/rc/current-tool-historical-repair-source-review-v1.json']);
  const repairOld=gitImages(root,[{commit:repair.source_parent,path:repairPath}]).get(repair.source_parent+':'+repairPath),repairNew=edited(repairOld,repair.edits);matches(repairOld,repair.before);matches(repairNew,repair.after);
  const repairLive=JSON.parse(member({path:'compatibility/rc/current-tool-historical-repair-live-source-successor-v1.json',sha256:'12a0cadacb08783923c3c40a99cbcd51b1727f6758090d3870f8351b05d0c675',bytes:2605}));
  assert.equal(repairLive.schema_version,1);assert.equal(repairLive.role,'current-tool-historical-repair-live-source-successor');assert.equal(repairLive.source_parent,'1c8111243f93811083c8490d9fdf260a80a29a86');assert.equal(repairLive.source_commit,'a5aa2d7f08ec6e01f3d24fe0a0a23c9187c851d4');assert.equal(repairLive.source_only,true);assert.equal(repairLive.historical_programs_executed,false);assert.equal(repairLive.artifact_or_audit_admission_granted,false);assert.deepEqual(repairLive.before,repair.after);
  assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',repairLive.source_commit],{cwd:root,env,encoding:'utf8'}).trim(),repairLive.source_commit+' '+repairLive.source_parent);runGit(['--no-replace-objects','merge-base','--is-ancestor',repairLive.source_commit,'HEAD'],{cwd:root,env});
  const liveImages=gitImages(root,[{commit:repairLive.source_parent,path:repairPath},{commit:repairLive.source_commit,path:repairPath}]),liveRepair=edited(repairNew,repairLive.edits);assert.ok(equalBytes(repairNew,liveImages.get(repairLive.source_parent+':'+repairPath)));matches(liveRepair,repairLive.after);assert.ok(equalBytes(liveRepair,liveImages.get(repairLive.source_commit+':'+repairPath)));const repairComposition=JSON.parse(member({path:'compatibility/rc/current-tool-historical-repair-composition-successor-v1.json',sha256:'f48bc079216f0e13a342696eadcb9fe2742d922a70e45e363958252245f25480',bytes:15572}));assert.equal(repairComposition.schema_version,1);assert.equal(repairComposition.role,'current-tool-historical-repair-composition-successor');assert.equal(repairComposition.source_only,true);assert.equal(repairComposition.historical_programs_executed,false);assert.equal(repairComposition.artifact_or_audit_admission_granted,false);assert.equal(repairComposition.g11_claim,'not-passed');assert.deepEqual(repairComposition.before,repairLive.after);assert.deepEqual(repairComposition.intermediate,{path:repairPath,sha256:'bc58e869db60240b973094b985f64ee0feda29ff0935b7fab9d5f3ae7134bce7',bytes:36206});assert.deepEqual(repairComposition.after,{path:repairPath,sha256:'b63c419933c0015c8ac7b9fb6238ad3c14a43a384af29a4f346954ac75900855',bytes:37024});assert.equal(repairComposition.focus_patch.sha256,'cb287796debf160898772f625c1d194dd8424511b52b6f425e3c45107bdc613d');assert.ok(equalBytes(member(repairComposition.archive),liveRepair));member(repairComposition.focus_patch);member(repairComposition.independent_review);const focusedRepair=edited(liveRepair,repairComposition.focus_edits);matches(focusedRepair,repairComposition.intermediate);const composedRepair=edited(focusedRepair,repairComposition.composition_edits);matches(composedRepair,repairComposition.after);
  const repairCurrent = sassToolCurrent.get(repairPath);
  assert.deepEqual(repairCurrent.before, repairComposition.after);
  const repairBase = gitImages(root, [{commit: repairCurrent.base, path: repairPath}]);
  assert.ok(equalBytes(repairBase.get(repairCurrent.base + ':' + repairPath), composedRepair));
  for(const ref of repairComposition.supports){
   if(ref.path!=='compatibility/f10/authored-dependency-current-dispositions.json'){retainedReaderComparison(ref);continue;}
   assert.deepEqual(ref,{path:ref.path,sha256:'460262e16c118c495e37b56c5218f0c2eadfd7bad0a71cf62fddccba05b130f4',bytes:718774});
   const parent='0feac873886782da408d5894bbf1bb26862ec45c',commit='a796c018da3023e916b37088917f6adca56fbc9d';assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',commit],{cwd:root,env,encoding:'utf8'}).trim(),commit+' '+parent);
   const images=gitImages(root,[{commit:parent,path:ref.path},{commit,path:ref.path}]),old=images.get(parent+':'+ref.path),next=images.get(commit+':'+ref.path);matches(old,ref);const current={path:ref.path,sha256:'dede4ab944da8fee8881644e27c0b2224c70e4120246c54e99976c48084ab2a5',bytes:720149};matches(next,current);const hintRoster=hintImages.get(ref.path);assert.deepEqual(hintRoster.update.before,current);assert.ok(equalBytes(hintRoster.before,next));member(sassToolCurrent.get(ref.path)?.after??hintRoster.update.after);
   const a=JSON.parse(old),b=JSON.parse(next),changed=[];assert.equal(a.symbol_uses.length,336);assert.equal(b.symbol_uses.length,336);for(let i=0;i<336;i++){const x=a.symbol_uses[i],y=b.symbol_uses[i];assert.deepEqual([x.file,x.module,x.symbol],[y.file,y.module,y.symbol]);if(JSON.stringify(x)!==JSON.stringify(y)){changed.push([x.file,x.module,x.symbol]);const z=structuredClone(y);z.source_review=x.source_review;if(x.file==='legacy-tabs/tab-label.ts')z.candidate_source_sha256=x.candidate_source_sha256;assert.deepEqual(z,x);}}assert.deepEqual(changed,[...['Injector','ProviderToken','runInInjectionContext'].map(x=>['legacy-tabs/internal/public-constructor-context.ts','@angular/core',x]),...['Inject','Optional','TemplateRef','ViewContainerRef'].map(x=>['legacy-tabs/tab-label.ts','@angular/core',x])]);const normalized=structuredClone(b);normalized.symbol_uses=a.symbol_uses;normalized.current_source_population_sha256=a.current_source_population_sha256;normalized.source_snapshot_history=a.source_snapshot_history;assert.deepEqual(normalized,a);
   for(const item of [{path:'compatibility/rc/parent-main-tab-label-source-context-v1.json',sha256:'a2810e63d5761d88639e2cbbd42ad3356a104d18c1a4493bee47cd3ccae72431',bytes:4191},{path:'compatibility/rc/tab-owned-label-field-context-proof-v1.json',sha256:'a22145ce4008bd7efc79e1651e95d547877d16753fe7ecd352ef1595fb8d0de0',bytes:16382},{path:'compatibility/f10/authored-use-reviews/tab-owned-label-field-context-v1.json',sha256:'77f1d0aca087662c5ffc135fb636a15a74cef549e0ba800da507fae511acca52',bytes:117149},{path:'projects/ngx-material-legacy/legacy-tabs/tab-label.ts',sha256:'db06eed7f8ceb42cecfcd9242d44a9cff315a59285c262cbdc2e101a339969ad',bytes:1514},{path:'projects/ngx-material-legacy/legacy-tabs/internal/tab-base.ts',sha256:'880575b7a0c3a6b30bfb363c68e3a574fcb585e11e4b10d362eeea5731785639',bytes:4870}])member(item);
   const typeParent='d809eb8ab440a0fc0a7b8fe65423016255cbed0e',typeCommit='f569667b366b23b36280c5c2a10e9f87351472bd';assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',typeCommit],{cwd:root,env,encoding:'utf8'}).trim(),typeCommit+' '+typeParent);
   const typeChanges=[['projects/ngx-material-legacy/legacy-tabs/tab-label.ts','5ff08854377bb33070d69ee6fb4f7a346d37bebf4aefb6f0fd7a48f6a98621ff','db06eed7f8ceb42cecfcd9242d44a9cff315a59285c262cbdc2e101a339969ad',']);\n    label._closestTab',']) as MatLegacyTabLabel;\n    label._closestTab'],['projects/ngx-material-legacy/legacy-tabs/internal/tab-base.ts','c2c5c4a69762261f8e8241e1325f381d6ad2c431a2734d354c85c84244d3291a','880575b7a0c3a6b30bfb363c68e3a574fcb585e11e4b10d362eeea5731785639','value && value._closestTab === this','value && (value as MatTabLabel & {_closestTab?: unknown})._closestTab === this']];
   const typeImages=gitImages(root,typeChanges.flatMap(([path])=>[{commit:typeParent,path},{commit:typeCommit,path}]));for(const [path,priorSha,currentSha,beforeText,afterText] of typeChanges){const prior=typeImages.get(typeParent+':'+path),current=typeImages.get(typeCommit+':'+path);assert.equal(hash(prior),priorSha);assert.equal(hash(current),currentSha);const text=prior.toString('utf8');assert.equal(text.split(beforeText).length,2);assert.ok(equalBytes(Buffer.from(text.replace(beforeText,afterText)),current));assert.ok(equalBytes(read(path),current));}
  }
  // The table support remains the committed historical identity; authenticate
  // the separate current physical file through each explicit successor.
  const sig=JSON.parse(member({path:'compatibility/rc/current-tool-signature-differences-live-source-successor-v1.json',sha256:'d27970b1fd18bd836dc9dcb0e0382fbc7fde0f568ab3f1738049364925519efa',bytes:8907}));assert.equal(sig.schema_version,1);assert.equal(sig.role,'current-tool-signature-differences-live-source-successor');assert.equal(sig.source_only,true);assert.equal(sig.historical_programs_executed,false);assert.equal(sig.artifact_or_audit_admission_granted,false);assert.equal(sig.steps.length,2);
  const sigCommits=[['356eb587f706c07f213553c8c8edb086b33e1e4e','87ba1a73bfb5fad632b7232a7ed0e98f2ad7ad14'],['a798ff9c58cdd539f115eda00b7cdd898d035353','66875e0e810e0b2b7173c05fe4597a1809e57374']];let sigExpected=repair.supports[2],sigPrior;
  for(let i=0;i<sig.steps.length;i++){const step=sig.steps[i];assert.deepEqual([step.source_parent,step.source_commit],sigCommits[i]);assert.deepEqual(step.before,sigExpected);assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',step.source_commit],{cwd:root,env,encoding:'utf8'}).trim(),step.source_commit+' '+step.source_parent);runGit(['--no-replace-objects','merge-base','--is-ancestor',step.source_commit,'HEAD'],{cwd:root,env});const ims=gitImages(root,[{commit:step.source_parent,path:step.before.path},{commit:step.source_commit,path:step.after.path}]),old=ims.get(step.source_parent+':'+step.before.path),next=edited(old,step.edits);matches(old,step.before);matches(next,step.after);assert.ok(equalBytes(next,ims.get(step.source_commit+':'+step.after.path)));if(sigPrior)assert.ok(equalBytes(old,sigPrior));member(step.receipt);sigExpected=step.after;sigPrior=next;}
  assert.ok(equalBytes(member(sigExpected),sigPrior));
  const support=repair.supports.map((ref,i)=>i===2?null:member(ref)),table=JSON.parse(support[0]),receipt=JSON.parse(support[1]),independent=JSON.parse(support[4]);
  assert.equal(table.schema_version,1);assert.equal(table.role,'historical-repair-table-signature-source-successor');assert.equal(table.source_parent,'c394ef616bfae381e0676c8f84af01e0553cad1d');assert.equal(table.source_commit,'68606c1ee64a6f529ef71b4576cc13c7863dbc85');assert.equal(table.historical_programs_executed,false);assert.equal(table.artifact_or_audit_admission_granted,false);assert.deepEqual(table.review,repair.supports[1]);assert.deepEqual(table.after,repair.supports[2]);
  assert.equal(receipt.base_head,table.source_parent);assert.equal(receipt.independent_review.sha256,'e9bb997595db0a8d165a30fbf38c54ddb4e572402f27d9cb842d4aae8714fe85');assert.equal(receipt.root_preflight.before[table.before.path],table.before.sha256);assert.equal(receipt.root_preflight.after[table.after.path],table.after.sha256);
  assert.equal(independent.schema_version,1);assert.equal(independent.role,'embedded-independent-historical-repair-table-planner-review');assert.equal(independent.historical_programs_executed,false);assert.equal(independent.artifact_or_audit_admission_granted,false);assert.equal(independent.original_sha256,'3f37b9ad190072bebc30e198b06ad7d49fc09f05a9183f22c58ae8240c6617e4');assert.equal(Buffer.byteLength(independent.text),independent.original_bytes);assert.equal(hash(independent.text),independent.original_sha256);
  assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',table.source_commit],{cwd:root,env,encoding:'utf8'}).trim(),table.source_commit+' '+table.source_parent);const tableImages=gitImages(root,[{commit:table.source_parent,path:table.before.path},{commit:table.source_commit,path:table.after.path}]),tableOld=tableImages.get(table.source_parent+':'+table.before.path),tableNew=edited(tableOld,table.edits);matches(tableOld,table.before);matches(tableNew,table.after);assert.ok(equalBytes(tableNew,tableImages.get(table.source_commit+':'+table.after.path)));matches(tableNew,repair.supports[2]);
  const oldTable=JSON.parse(tableOld),newTable=JSON.parse(tableNew);assert.equal(oldTable.differences.length,113);assert.equal(newTable.differences.length,114);assert.equal(newTable.differences[0].symbol_id,'legacy-table/primary/MatLegacyColumnDef');assert.equal(newTable.differences[0].historical_signature,'protected method _updateColumnCssClassName():*');assert.equal(newTable.differences[0].owned_signature,null);assert.deepEqual({...newTable,differences:newTable.differences.slice(1)},oldTable);
  domainOverlays.set(repairPath,{update:{path:repairPath,before:repair.before,after:repairCurrent.after},identities:[{ref:repair.before,bytes:repairOld},{ref:repair.after,bytes:repairNew},{ref:repairLive.after,bytes:liveRepair},{ref:repairComposition.intermediate,bytes:focusedRepair},{ref:repairComposition.after,bytes:composedRepair},{ref:repairCurrent.after,bytes:repairCurrent.bytes}]});
  const guard=JSON.parse(member({path:'compatibility/rc/current-tool-inventory-guard-live-source-successor-v1.json',sha256:'77ff8036af2be230586ea8ef9aead9f5b6d36357d2398b3b5d9befb052816db0',bytes:43066}));assert.equal(guard.schema_version,1);assert.equal(guard.role,'current-tool-inventory-guard-live-source-successor');assert.equal(guard.source_parent,'a798ff9c58cdd539f115eda00b7cdd898d035353');assert.equal(guard.source_only,true);assert.equal(guard.historical_programs_executed,false);assert.equal(guard.artifact_or_audit_admission_granted,false);assert.deepEqual(guard.transitions.map(x=>x.path),['scripts/inventory-reference-proposal.mjs','scripts/inventory-finite-tool-successor.mjs','tests/inventory_finite_source_probe.mjs']);assert.equal(guard.support.length,7);runGit(['--no-replace-objects','merge-base','--is-ancestor',guard.source_parent,'HEAD'],{cwd:root,env});
  for (const ref of guard.support) {
   if (ref.path === 'testing/legacy-runner/historical-inventory.json') {
    const base = '9f794fdbe4ab6787a632193dec5c4650672bfec1';
    const inventory = inventorySupportCurrent.get(base + ':' + ref.path);
    assert.deepEqual(ref, inventory.before);
    assert.deepEqual(inventory.after, matrixOwner.bound.find(row => row.path === ref.path));
    member(inventory.after);
   } else epochMember(ref);
  }
  const guardImages=gitImages(root,guard.transitions.map(x=>({commit:guard.source_parent,path:x.path})));for(const update of guard.transitions){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=guardImages.get(guard.source_parent+':'+update.path),after=edited(before,update.edits);matches(before,update.before);matches(after,update.after);assert.ok(!domainOverlays.has(update.path));if(update.path==='scripts/inventory-finite-tool-successor.mjs'){
   const successor=JSON.parse(member({path:'compatibility/rc/main-retained-ci-tool-source-successor-v1.json',sha256:'04a71083f8185094f496ffe6f110298177a7a1515d6e77c5d922212d96733d49',bytes:3133}));assert.equal(successor.schema_version,1);assert.equal(successor.role,'main-retained-ci-tool-source-successor');assert.equal(successor.source_scope_only,true);assert.equal(successor.historical_programs_executed,false);assert.equal(successor.full_Actions_execution_qualified,false);assert.equal(successor.g11_claim,'not-passed');assert.equal(successor.base_head,'a796c018da3023e916b37088917f6adca56fbc9d');runGit(['--no-replace-objects','merge-base','--is-ancestor',successor.base_head,'HEAD'],{cwd:root,env});assert.deepEqual(successor.before,update.after);const next=edited(after,successor.edits);matches(next,successor.after);assert.ok(equalBytes(routingComparison(successor.after),next));domainOverlays.set(update.path,{update:{...update,after:successor.after},identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after},{ref:successor.after,bytes:next}]});
  } else {
   const identities = [{ref: update.before, bytes: before}, {ref: update.after, bytes: after}];
   const current = sassToolCurrent.get(update.path);
   if (current) {
    assert.deepEqual(current.before, update.after);
    const committed = gitImages(root, [{commit: current.base, path: update.path}]);
    assert.ok(equalBytes(committed.get(current.base + ':' + update.path), after));
    identities.push({ref: current.after, bytes: current.bytes});
   } else assert.ok(equalBytes(member(update.after), after));
   domainOverlays.set(update.path, {update: {...update, after: current?.after ?? update.after}, identities});
  }}
 }
 const sameReference=(a,b)=>Object.keys(a).length===3&&a.path===b.path&&a.sha256===b.sha256&&a.bytes===b.bytes;
 if(line==='main'){
  const ownerEnv={...process.env,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};for(const key of Object.keys(ownerEnv))if(key.startsWith('GIT_')&&!['GIT_NO_LAZY_FETCH','GIT_NO_REPLACE_OBJECTS','GIT_TERMINAL_PROMPT'].includes(key))delete ownerEnv[key];
  const owner=JSON.parse(member({path:'compatibility/rc/main-inventory-owner-verify-lite-source-successor-v1.json',sha256:'b802918f6d264ea0f85e132a36830f2ea706d4e1e6036346e01ab87276baa20c',bytes:3256}));assert.equal(owner.schema_version,1);assert.equal(owner.role,'main-inventory-owner-verify-lite-source-successor');assert.equal(owner.source_scope_only,true);assert.equal(owner.historical_programs_executed,false);assert.equal(owner.full_Actions_execution_qualified,false);assert.equal(owner.g11_claim,'not-passed');assert.equal(owner.base_head,'a796c018da3023e916b37088917f6adca56fbc9d');runGit(['--no-replace-objects','merge-base','--is-ancestor',owner.base_head,'HEAD'],{cwd:root,env:ownerEnv});const before=gitImages(root,[{commit:owner.base_head,path:owner.before.path}]).get(owner.base_head+':'+owner.before.path);matches(before,owner.before);const after=edited(before,owner.edits);matches(after,owner.after);assert.ok(equalBytes(routingComparison(owner.after),after));assert.ok(!domainOverlays.has(owner.before.path));domainOverlays.set(owner.before.path,{update:{path:owner.before.path,before:owner.before,after:owner.after},identities:[{ref:owner.before,bytes:before},{ref:owner.after,bytes:after}]});
 }
 const checkerSourceAnchor=line==='main'?JSON.parse(member({path:'compatibility/rc/c04-checker-reference-proposal.json',sha256:'fe1a877f6d427b0eb598391ee11502b49c65d0242c55956f25bd5284314d71db',bytes:16215})):null;
 if(line==='main'){
  const authored=JSON.parse(member({path:'compatibility/rc/historical-repair-live-authored-v1.json',sha256:'e0b1e0c866e73f4f4c9913a9bfe6c464570fa3e59baa4de64b6bb8d2f0bd6dfe',bytes:1350}));assert.equal(authored.schema_version,1);assert.equal(authored.role,'historical-repair-live-authored-use-source-successor');assert.equal(authored.source_parent,'4c29be143432bcb5b2ca99d4f83ca6ff162b4554');assert.equal(authored.source_commit,'547abe83d86c4682a173a6e01d2c783b6bb1d855');assert.equal(authored.source_only,true);assert.equal(authored.historical_programs_executed,false);assert.equal(authored.artifact_or_audit_admission_granted,false);const ims=gitImages(root,[{commit:authored.source_parent,path:authored.before.path},{commit:authored.source_commit,path:authored.after.path}]),before=ims.get(authored.source_parent+':'+authored.before.path),committed=ims.get(authored.source_commit+':'+authored.after.path);matches(before,authored.before);const after=edited(before,authored.edits);matches(after,authored.after);assert.ok(equalBytes(committed,after));assert.ok(equalBytes(member(authored.after),after));assert.ok(!domainOverlays.has(authored.before.path));domainOverlays.set(authored.before.path,{update:{path:authored.before.path,before:authored.before,after:authored.after},identities:[{ref:authored.before,bytes:before},{ref:authored.after,bytes:after}]});
 }
 if(line==='main'){
  const packet=JSON.parse(member({path:'compatibility/rc/main-retained-browser-source-successors-v2.json',sha256:'b3e41ad092991cd6270e98a0efac58514d5f3cf779081363165eda046ff6f475',bytes:24658}));
  assert.equal(packet.schema_version,1);assert.equal(packet.role,'main-retained-browser-source-successors');assert.equal(packet.base_head,'a796c018da3023e916b37088917f6adca56fbc9d');assert.equal(packet.source_scope_only,true);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.artifact_or_audit_admission_granted,false);assert.equal(packet.g11_claim,'not-passed');
  const paths=['scripts/browser-zone-source-successor.mjs','scripts/browser-form-zone-source-successor.mjs','scripts/browser-peer-zone-source-successor.mjs'];assert.deepEqual(packet.updates.map(u=>u.path),paths);
  assert.deepEqual(packet.new_helper,{path:'scripts/browser-sandbox-source-successor.mjs',sha256:'e24f607fa2f559eee1209d9ec8dcb845feb8c2a8db61b21821c08aeb54179999',bytes:4017});member(packet.new_helper);member(packet.support);
  const lineageEnv={PATH:process.env.PATH,GIT_NO_LAZY_FETCH:'1',GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};runGit(['--no-replace-objects','merge-base','--is-ancestor',packet.base_head,'HEAD'],{cwd:root,env:lineageEnv});
  const originals=gitImages(root,paths.map(path=>({commit:packet.base_head,path})));
  for(const update of packet.updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=originals.get(packet.base_head+':'+update.path);matches(before,update.before);const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(member(update.after),after));assert.ok(!domainOverlays.has(update.path));domainOverlays.set(update.path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});}
 }
 for(const [path,routing]of routingImages){const prior=domainOverlays.get(path);if(prior){assert.deepEqual(prior.update.after,routing.update.before,'routing successor must follow the exact previous source');domainOverlays.set(path,{update:{...prior.update,after:routing.update.after},identities:[...prior.identities,...routing.identities]});}else domainOverlays.set(path,routing);}
 for (const [path, continuation] of tooltipPrograms) {
  const prior = domainOverlays.get(path);
  if (prior) {
   assert.deepEqual(prior.update.after, continuation.update.before, 'tooltip program must follow exact source frame');
   domainOverlays.set(path, {update: {...prior.update, after: continuation.update.after},
    identities: [...prior.identities, ...continuation.identities]});
  } else domainOverlays.set(path, continuation);
 }
 for (const [path, continuation] of lateResourcePrograms) {
  const prior = domainOverlays.get(path);
  if (prior) {
   assert.deepEqual(prior.update.after, continuation.update.before, 'late resource program must follow exact source frame');
   domainOverlays.set(path, {update: {...prior.update, after: continuation.update.after},
    identities: [...prior.identities, ...continuation.identities]});
  } else domainOverlays.set(path, continuation);
 }
 for(const[path,continuation]of inspectionPrograms){const prior=domainOverlays.get(path);if(prior){assert.deepEqual(prior.update.after,continuation.update.before,'inspection program must follow exact source frame');domainOverlays.set(path,{update:{...prior.update,after:continuation.update.after},identities:[...prior.identities,...continuation.identities]});}else domainOverlays.set(path,continuation);}
 for(const[path,continuation]of stagePrograms){const prior=domainOverlays.get(path);if(prior){assert.deepEqual(prior.update.after,continuation.update.before,'Sass stage program must follow exact source frame');domainOverlays.set(path,{update:{...prior.update,after:continuation.update.after},identities:[...prior.identities,...continuation.identities]});}else domainOverlays.set(path,continuation);}
 for(const[path,continuation]of guardTestPrograms){const prior=domainOverlays.get(path);if(prior){assert.deepEqual(prior.update.after,continuation.update.before,'guard test program must follow exact source frame');domainOverlays.set(path,{update:{...prior.update,after:continuation.update.after},identities:[...prior.identities,...continuation.identities]});}else domainOverlays.set(path,continuation);}
 for(const[path,continuation]of checkerComparisonPrograms){const prior=domainOverlays.get(path);if(prior){assert.deepEqual(prior.update.after,continuation.update.before,'checker comparison program must follow exact source frame');domainOverlays.set(path,{update:{...prior.update,after:continuation.update.after},identities:[...prior.identities,...continuation.identities]});}else domainOverlays.set(path,continuation);}
 for(const[path,continuation]of checkerContextPrograms){const prior=domainOverlays.get(path);if(prior){assert.deepEqual(prior.update.after,continuation.update.before,'checker context program must follow exact source frame');domainOverlays.set(path,{update:{...prior.update,after:continuation.update.after},identities:[...prior.identities,...continuation.identities]});}else domainOverlays.set(path,continuation);}
 for(const[path,continuation]of browserOwnerPrograms){const prior=domainOverlays.get(path);if(prior){assert.deepEqual(prior.update.after,continuation.update.before,'browser owner program must follow exact source frame');domainOverlays.set(path,{update:{...prior.update,after:continuation.update.after},identities:[...prior.identities,...continuation.identities]});}else domainOverlays.set(path,continuation);}
 for(const[path,continuation]of independentPrograms){const prior=domainOverlays.get(path);if(prior){assert.deepEqual(prior.update.after,continuation.update.before,'independent checker program must follow exact source frame');domainOverlays.set(path,{update:{...prior.update,after:continuation.update.after},identities:[...prior.identities,...continuation.identities]});}else domainOverlays.set(path,continuation);}
 for(const[path,continuation]of coldPrograms){const prior=domainOverlays.get(path);if(prior){assert.deepEqual(prior.update.after,continuation.update.before,'cold fault program must follow exact source frame');domainOverlays.set(path,{update:{...prior.update,after:continuation.update.after},identities:[...prior.identities,...continuation.identities]});}else domainOverlays.set(path,continuation);}
 for(const [path, continuation] of faultExecutionPrograms) {
  const prior = domainOverlays.get(path);
  if (prior) {
   assert.deepEqual(prior.update.after,continuation.update.before,'source fault execution must follow exact source frame');
   domainOverlays.set(path,{update:{...prior.update,after:continuation.update.after},
    identities:[...prior.identities,continuation.identities.at(-1)]});
  } else domainOverlays.set(path,continuation);
 }
 const inventoryPrior=Object.freeze({path:'testing/legacy-runner/historical-inventory.json',sha256:'a3ebe782d8757db92b392c9c5ced70de7f25cca550a705363ccab825037d6403',bytes:106309});
 const inventoryCurrent = matrixOwner?.bound.find(ref => ref.path === inventoryPrior.path);
 if(line==='main'){
  const frames=[
   {
    ref:{path:'compatibility/rc/main-current-native-downstream-readers-v1.json',
     sha256:'3db147781ef1c7866dae808d7ec7b1ecd2b78140ebd9d70efabe382be18fd7ac',bytes:1370},
    role:'main-current-native-downstream-readers',
    parent:'8bd7ea862a1e54aa13b09b948f250e6a34e7c650',commit:'c40eb94fe5ae0806aa28fce41d29728415a7feea',
    programs:['scripts/current-native-tab-downstream-source.mjs'],
    support:['compatibility/rc/current-native-tab-downstream-source-epochs-v6.json',
     'tests/current_native_tab_source_composition_v5_probe.mjs','tests/test_current_native_tab_source_composition_v5.py'],
   },
   {
    ref:{path:'compatibility/rc/main-current-native-individual-readers-v1.json',
     sha256:'336ba178b572abc01ff90441ddb09c7305a9dd2bf4611c9b0cd06fa4d4927f9e',bytes:2197},
    role:'main-current-native-individual-readers',
    parent:'c40eb94fe5ae0806aa28fce41d29728415a7feea',commit:'3d03c46392a9b3b137a4069a5979ef7d3df6b00c',
    programs:['scripts/native-individual-zone-source-successor.mjs','tests/native_individual_zone_api_probe.mjs',
     'tests/test_native_individual_zone_source_successor.py'],
    support:['compatibility/rc/main-native-individual-zone-source-successors-v2.json'],
   },
   {
    ref:{path:'compatibility/rc/main-current-ripple-replay-report-readers-v1.json',
     sha256:'e18513cb429cd58a085f2bf85bd7ba91607677d62de851a1b4f45e7e830130bf',bytes:1608},
    role:'main-current-ripple-replay-report-readers',
    parent:'d7a419da04ae36ac1eeaf5409d1d58392bf536c9',commit:'aa00e0912cf62fbfea899d1a36e4bc1ac64da760',
    programs:['scripts/current-native-tab-downstream-source.mjs'],
    support:['compatibility/rc/current-native-tab-downstream-source-epochs-v7.json',
     'tests/current_native_tab_source_composition_v5_probe.mjs','tests/test_current_native_tab_source_composition_v5.py'],
   },
   {
    ref:{path:'compatibility/rc/main-current-rc-evidence-downstream-readers-v1.json',
     sha256:'5db8e927d02cfe34fee9697e254431d9e27171a3ba06443ab0f255a396668e0a',bytes:1612},
    role:'main-current-rc-evidence-downstream-readers',
    parent:'9008809970cb40f3a0a2aabed6a7ecb254f3ba34',commit:'e4ff117ccd5006e779eed4d8287eabba7e06abf9',
    programs:['scripts/current-native-tab-downstream-source.mjs'],
    support:['compatibility/rc/current-native-tab-downstream-source-epochs-v8.json',
     'tests/current_native_tab_source_composition_v5_probe.mjs','tests/test_current_native_tab_source_composition_v5.py'],
   },
   {
    ref:{path:'compatibility/rc/main-current-sass-assertion-downstream-readers-v1.json',
     sha256:'220c0631bef9598e9a63b972f2d1a98db7d3f1ee3f6fe0a83e13ad852eac107f',bytes:1618},
    role:'main-current-sass-assertion-downstream-readers',
    parent:'fd0673549793f3f21fc00fff6f15f4cadc0eb422',commit:'45ef9f0143fd226b1a1ecc7b474fcd55e3802336',
    programs:['scripts/current-native-tab-downstream-source.mjs'],
    support:['compatibility/rc/current-native-tab-downstream-source-epochs-v9.json',
     'tests/current_native_tab_source_composition_v5_probe.mjs','tests/test_current_native_tab_source_composition_v5.py'],
   },
  ];
  const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',
   GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
  const git=(...args)=>runGit(['--no-replace-objects',...args],{cwd:root,env,encoding:'utf8'}).trim();
  const nativeMembers=new Map(), nativePrograms=new Set();
  let previous=null;
  for(const frame of frames){
   const {ref,role,parent,commit,programs,support:supportPaths}=frame;
   const packet=JSON.parse(member(ref)),updates=previous?packet.updates:[packet.update];
   assert.equal(packet.schema_version,1);assert.equal(packet.line,line);assert.equal(packet.role,role);
   assert.deepEqual(packet.previous??null,previous);
   assert.equal(packet.source_parent,parent);assert.equal(packet.source_commit,commit);
   assert.equal(packet.source_scope_only,true);assert.equal(packet.artifact_or_audit_admission_granted,false);
   assert.deepEqual(updates.map(update=>update.path),programs);
   assert.deepEqual(packet.support.map(item=>item.path),supportPaths);
   assert.equal(git('rev-list','--parents','-n','1',commit),commit+' '+parent);
   git('merge-base','--is-ancestor',commit,'HEAD');
   assert.deepEqual(git('diff','--name-only','--no-renames',parent,commit).split('\n'),[...programs,...supportPaths].sort());
   const images=gitImages(root,[...programs.flatMap(path=>[{commit:parent,path},{commit,path}]),
    ...supportPaths.flatMap(path=>nativeMembers.has(path)?[{commit:parent,path},{commit,path}]:[{commit,path}])]);
   for(const update of updates){
    const {path}=update;
    assert.equal(update.before.path,path);assert.equal(update.after.path,path);
    const before=images.get(parent+':'+path),after=images.get(commit+':'+path);
    matches(before,update.before);matches(after,update.after);
    if(nativePrograms.has(path)){
     const current=domainOverlays.get(path);
     assert.deepEqual(current.update.after,update.before);
     assert.ok(equalBytes(nativeMembers.get(path).bytes,before));
     current.update={...current.update,after:update.after};
     current.identities.push({ref:update.after,bytes:after});
    }else{
     assert.ok(!domainOverlays.has(path)&&!nativeMembers.has(path));
     domainOverlays.set(path,{update,identities:[{ref:update.before,bytes:before},{ref:update.after,bytes:after}]});
     nativePrograms.add(path);
    }
    nativeMembers.set(path,{ref:update.after,bytes:after});
   }
   for(const item of packet.support){
    assert.ok(!nativePrograms.has(item.path));
    const prior=nativeMembers.get(item.path),bytes=images.get(commit+':'+item.path);
    if(prior)assert.ok(equalBytes(prior.bytes,images.get(parent+':'+item.path)));
    matches(bytes,item);
    nativeMembers.set(item.path,{ref:item,bytes});
   }
   previous=ref;
  }
  for(const {ref,bytes} of nativeMembers.values())assert.ok(equalBytes(member(ref),bytes));
 }
 const currentComparison=ref=>{
  if(matrixOwner&&ref.path===inventoryPrior.path){assert.deepEqual(metadata(ref),inventoryPrior);matrixOwner.assertCurrent();member(inventoryCurrent);const old=gitImages(root,[{commit:'948e8290b74953c83d11268368f38952d0b51fd7',path:inventoryPrior.path}]).get('948e8290b74953c83d11268368f38952d0b51fd7:'+inventoryPrior.path);matches(old,inventoryPrior);return Buffer.from(old);}
  if(matrixOwner&&ref.path===matrixOwner.current.path){const meta=metadata(ref);if(sameReference(meta,matrixOwner.current))return member(matrixOwner.current);return matrixOwner.comparisonBytes(meta);}
  const overlay=domainOverlays.get(ref.path);if(!overlay)return coldData(ref);const meta=metadata(ref),identity=overlay.identities.find(x=>sameReference(x.ref,meta));assert.ok(identity,'unknown current domain comparison '+ref.path);coldData(overlay.update.after);return Buffer.from(identity.bytes);
 };
 const rcSuccessors=new Map();
 if(line==='main'){
  const rcPacket={path:'compatibility/rc/current-tool-rc-verify-source-successor-v1.json',sha256:'35834cc2d98bb4a05e4bae35f3a1f51199ab81e86027858214a0144e911d2826',bytes:6911};
  const parent='dfa4dfe18a17a117aaae3af1a8089f4615840cb0',commit='33d7d9e31fd96cbfa6c4e1f592c0bade985c0878',path='scripts/rc-verify.py',data=JSON.parse(member(rcPacket));
  assert.equal(data.schema_version,1);assert.equal(data.role,'current-tool-rc-verify-source-successor');assert.equal(data.source_parent,parent);assert.equal(data.source_commit,commit);assert.equal(data.historical_programs_executed,false);
  assert.deepEqual(data.before,{path,sha256:'3a3a68dd67abf6b0c535853beea818f003867b5a1a1734e6bea683c82b51521c',bytes:103517});assert.deepEqual(data.after,{path,sha256:'92b12b9f95207d32160a6a8df98e09a1ac9ee5264fdaf6a2f9057ff8bc3deadd',bytes:103230});
  const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
  assert.equal(runGit(['--no-replace-objects','rev-list','--parents','-n','1',commit],{cwd:root,env,encoding:'utf8'}).trim(),commit+' '+parent);
  const images=gitImages(root,[{commit:parent,path},{commit,path}]),before=images.get(parent+':'+path),after=edited(before,data.edits);matches(before,data.before);matches(after,data.after);assert.ok(equalBytes(after,images.get(commit+':'+path)));assert.ok(equalBytes(currentComparison(data.after),after));rcSuccessors.set(path,{update:data,before,after});
  assert.deepEqual(data.authored_updates.map(row=>row.path),['tests/test_current_sass_tool_references.py','tests/current_sass_tool_reference_probe.mjs']);
  const v5=JSON.parse(member(V5_INPUTS));for(const update of data.authored_updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const v5update=v5.authored_updates.find(row=>row.path===update.path);assert.ok(v5update);assert.deepEqual(v5update.after,update.before);
  const base=gitImages(root,[{commit:V5_COMMIT,path:update.path}]).get(V5_COMMIT+':'+update.path),historical=edited(base,v5update.edits);matches(base,v5update.before);matches(historical,update.before);
  const current=edited(historical,update.edits);matches(current,update.after);assert.ok(equalBytes(currentComparison(update.after),current));rcSuccessors.set(update.path,{update,before:historical,after:current});}
 }
 const v5Member=ref=>{const row=rcSuccessors.get(ref.path);if(row){assert.deepEqual(metadata(ref),row.update.before,'unknown source predecessor');assert.ok(equalBytes(currentComparison(row.update.after),row.after));return Buffer.from(row.before);}return currentComparison(ref);};
 const v5Overlays=new Map();
 if(line==='main'){
  const v5=JSON.parse(member(V5_INPUTS));
  assert.equal(v5.schema_version,5);assert.equal(v5.role,successor.role);assert.deepEqual(v5.previous_epoch,V4_INPUTS);
  assert.equal(v5.source_parent,V5_PARENT);assert.equal(v5.source_commit,V5_COMMIT);assert.deepEqual(v5.product_paths,[]);
  assert.equal(v5.historical_programs_executed,false);assert.equal(v5.historical_reports_rewritten,0);assert.equal(v5.artifact_or_audit_admission_granted,false);
  assert.deepEqual(v5.updates.map(u=>u.path),V5_PATHS);assert.equal(v5.additional_inputs.length,1);
  assert.equal(v5.additional_inputs[0].path,'compatibility/rc/fixed-report-catalog.json');
  const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'};
  const ancestry=runGit(['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','rev-list','--parents','-n','1',V5_COMMIT],{cwd:root,env,encoding:'utf8'}).trim();
  assert.equal(ancestry,V5_COMMIT+' '+V5_PARENT,'V5 source commit has unexpected parent');
  const requests=v5.updates.flatMap(u=>[{commit:V5_PARENT,path:u.path},{commit:V5_COMMIT,path:u.path}]);
  assert.deepEqual(v5.authored_updates.map(u=>u.path),['tests/test_current_sass_tool_references.py','tests/current_sass_tool_reference_probe.mjs','scripts/current-native-tab-downstream-source.mjs']);
  requests.push(...v5.authored_updates.map(u=>({commit:V5_COMMIT,path:u.path})),{commit:V5_COMMIT,path:v5.additional_inputs[0].path});const images=gitImages(root,requests);
  for(const u of v5.updates){
   assert.deepEqual(Object.keys(u).sort(),['after','before','edits','path']);assert.equal(u.before.path,u.path);assert.equal(u.after.path,u.path);
   const before=images.get(V5_PARENT+':'+u.path),after=edited(before,u.edits);matches(before,u.before);matches(after,u.after);
   assert.ok(equalBytes(after,images.get(V5_COMMIT+':'+u.path)),'V5 Git postimage mismatch');
   assert.ok(equalBytes(v5Member(u.after),after),'V5 physical postimage mismatch');v5Overlays.set(u.path,{update:u,before,after});
  }
  for(const u of v5.authored_updates){
   assert.deepEqual(Object.keys(u).sort(),['after','before','edits','path']);assert.equal(u.before.path,u.path);assert.equal(u.after.path,u.path);
   const before=images.get(V5_COMMIT+':'+u.path),after=edited(before,u.edits);matches(before,u.before);matches(after,u.after);
   assert.ok(equalBytes(v5Member(u.after),after),'V5 authored test postimage mismatch');v5Overlays.set(u.path,{update:u,before,after});
  }
  assert.equal(v5.authored_support.length,1);assert.equal(v5.authored_support[0].path,'compatibility/rc/current-native-tab-downstream-source-epochs-v5.json');member(v5.authored_support[0]);
  const ref=v5.additional_inputs[0],current=coldData(ref);assert.ok(equalBytes(current,images.get(V5_COMMIT+':'+ref.path)),'V5 catalog Git mismatch');
 }
 // This function is only for verifying a historical identity as comparison data.
 // It always binds and reads the actual current member before returning old bytes.
 const v4Comparison=ref=>{
  if(line==='main'&&ref.path===GUARD_PLAN.path){assert.deepEqual(metadata(ref),GUARD_PLAN,'unknown planner predecessor');member(CURRENT_GUARD_PLAN);assertPlanner();return Buffer.from(plannerBefore);}
  const overlay=v5Overlays.get(ref.path);if(!overlay)return currentComparison(ref);
  assert.deepEqual(metadata(ref),overlay.update.before,'unknown V4 comparison identity '+ref.path);
  assert.ok(equalBytes(v5Member(overlay.update.after),overlay.after));return Buffer.from(overlay.before);
 };
 const v4Overlays=new Map();
 if(line==='main'){
  const v4=mainV4;assert.equal(v4.schema_version,4);assert.equal(v4.role,successor.role);assert.equal(v4.source_parent,V4_PARENT);
assert.deepEqual(v4.product_paths,[]);
  assert.equal(v4.historical_programs_executed,false);assert.equal(v4.historical_reports_rewritten,0);assert.equal(v4.artifact_or_audit_admission_granted,false);
  assert.deepEqual(v4.updates.map(x=>x.path).sort(),Object.keys(V4_COMMITS).sort());
  const requests=v4.updates.flatMap(u=>[{commit:V4_PARENT,path:u.path},...(u.source_commit==='authored'?[]:[{commit:u.source_commit,path:u.path}])]);const images=gitImages(root,requests);
  for(const u of v4.updates){
   assert.deepEqual(Object.keys(u).sort(),['after','before','edits','path','source_commit']);assert.equal(u.source_commit,V4_COMMITS[u.path]);assert.equal(u.before.path,u.path);assert.equal(u.after.path,u.path);
   const before=images.get(V4_PARENT+':'+u.path);matches(before,u.before);const after=edited(before,u.edits);matches(after,u.after);
   if(u.source_commit!=='authored')assert.ok(equalBytes(images.get(u.source_commit+':'+u.path),after));
   if (u.path === 'scripts/rc_acceptance.py') {
    const current = sassToolCurrent.get(u.path);
    assert.equal(current.base, u.source_commit);
    assert.deepEqual(current.before, u.after);
    assert.ok(!domainOverlays.has(u.path));
    domainOverlays.set(u.path, {update: {...u, before: u.after, after: current.after},
     identities: [{ref: u.after, bytes: after}, {ref: current.after, bytes: current.bytes}]});
   }
   assert.ok(equalBytes(v4Comparison(u.after),after));v4Overlays.set(u.path,{update:u,before,after});
  }
  const browser=JSON.parse(member({path:'compatibility/rc/c04-browser-owner-inputs.json',sha256:'d22d4c657197ee2640dd1079861e54fde35e55b9091b7d44f4e024d4b37b46cb',bytes:15192}));
  assert.deepEqual(browser.source_members.find(ref=>ref.path==='scripts/check-upstream-audit-disposition.mjs'),v4.updates.find(u=>u.path==='scripts/check-upstream-audit-disposition.mjs').before);
  for(const receipt of v4.receipts)member(receipt);
  const native=JSON.parse(member(v4.receipts[4]));
  assert.equal(native.role,'main-native-tab-source-composition-qualification');
  assert.equal(native.source_parent,'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde');
  assert.deepEqual(native.sources[0],v4.updates.find(u=>u.path==='scripts/remaining-native-tab-lifecycle-review.mjs').after);
  assert.deepEqual(native.archive,v4.receipts[5]);
  for(const ref of native.sources)v4Comparison(ref);
  const inventory=JSON.parse(member(v4.receipts[6]));
  assert.equal(inventory.role,'main-nine-spec-inventory-source-qualification');
  assert.equal(inventory.source_parent,'70fecd1e31cb0e2a881b3b3e803fae3fcbddefde');
  assert.deepEqual(inventory.archive,v4.receipts[7]);
  for(const ref of inventory.sources){
   const update=v4.updates.find(u=>u.path===ref.path);
   if(update)assert.deepEqual(update.after,ref);
   v4Comparison(ref);
  }
 }
 const v3Member=ref=>{const overlay=v4Overlays.get(ref.path);if(!overlay)return v4Comparison(ref);assert.deepEqual(metadata(ref),overlay.update.before,'unknown V3 predecessor identity '+ref.path);assert.ok(equalBytes(v4Comparison(overlay.update.after),overlay.after));return Buffer.from(overlay.before);};
 const branch=packet.branches[line],priorBranch=previous.branches[line];assert.ok(branch&&priorBranch);const archived=branch.historical_registry;
 const nextBranch=successor.branches[line];assert.ok(nextBranch);assert.equal(nextBranch.source_parent,V3_CHECKPOINTS[line]);
 const previousGitV2=gitImages(root,[{commit:V3_CHECKPOINTS[line],path:V2_INPUTS.path}]).get(V3_CHECKPOINTS[line]+':'+V2_INPUTS.path);
 assert.ok(equalBytes(raw,previousGitV2),'V2 packet differs from committed comparison data');
 assert.equal(new Set(nextBranch.updates.map(r=>r.path)).size,nextBranch.updates.length);
 assert.equal(new Set(nextBranch.additional_inputs.map(r=>r.path)).size,nextBranch.additional_inputs.length);
 const successorImages=gitImages(root,nextBranch.updates.map(r=>({commit:V3_CHECKPOINTS[line],path:r.path}))),overlays=new Map();
 for(const update of nextBranch.updates){
  assert.deepEqual(Object.keys(update).sort(),['after','before','edits','path']);assert.ok((toolPath(update.path)||update.path==='compatibility/rc/consumer-floor-plan.json')&&update.path!==SELF&&update.path!=='scripts/current_sass_tool_references.py');
  assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);assert.ok(Number.isSafeInteger(update.before.bytes));assert.ok(Number.isSafeInteger(update.after.bytes));
  const before=successorImages.get(V3_CHECKPOINTS[line]+':'+update.path);matches(before,update.before);
  const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(v3Member(update.after),after));
  overlays.set(update.path,{update,before,after});
 }
 // Only complete, authenticated predecessor identities select private comparison
 // DATA. Every physical read above/below remains the exact latest source image.
 const v2Member=ref=>{
  const overlay=overlays.get(ref.path);if(!overlay)return v3Member(ref);
  assert.deepEqual(metadata(ref),overlay.update.before,'unknown V2 predecessor identity '+ref.path);
  assert.ok(equalBytes(v3Member(overlay.update.after),overlay.after));return Buffer.from(overlay.before);
 };
 assert.equal(branch.previous_epoch_source_parent,CHECKPOINTS[line]);assert.deepEqual(archived,priorBranch.historical_registry);
 assert.deepEqual(branch.intermediate_inputs,priorBranch.intermediate_inputs);
 const previousGit=gitImages(root,[{commit:CHECKPOINTS[line],path:PREVIOUS_INPUTS.path}]).get(CHECKPOINTS[line]+':'+PREVIOUS_INPUTS.path);
 assert.ok(equalBytes(previousRaw,previousGit),'V1 epoch differs from committed comparison data');
 assert.equal(new Set(branch.updates.map(r=>r.path)).size,branch.updates.length);assert.equal(new Set(branch.additional_inputs.map(r=>r.path)).size,branch.additional_inputs.length);
 const registryBytes=gitImages(root,[{commit:archived.source_parent,path:archived.path}]).get(archived.source_parent+':'+archived.path);matches(registryBytes,archived);
 // The unchanged registry remains physically present. Its source programs are never run.
 assert.ok(equalBytes(v3Member(archived),registryBytes));const historical=JSON.parse(registryBytes);
 assert.equal(historical.line,line);assert.equal(historical.extension_kind,'spinner-snack-c04-source');assert.ok(historical.gate_tool_successor);
 assert.equal(historical.tool_transitions.length,line==='21.x'?45:17);
 assert.equal(historical.canonical_dispositions_changed,0);assert.equal(historical.product_changes,0);assert.equal(historical.old_programs_executed,false);assert.equal(historical.g11_claim,'not-passed');
 const originalRequests=historical.tool_transitions.map(r=>({commit:r.source_parent??historical.source_parent,path:r.path}));
 originalRequests.push(...branch.intermediate_inputs.map(r=>({commit:r.source_parent,path:r.path})),...branch.updates.map(r=>({commit:r.source_parent??archived.source_parent,path:r.path})),...priorBranch.updates.map(r=>({commit:CHECKPOINTS[line],path:r.path})));
 for(const old of priorBranch.updates){const latest=branch.updates.find(r=>r.path===old.path);assert.ok(latest,'missing V1 current tool '+old.path);assert.deepEqual(latest.before,old.before);assert.equal(latest.source_parent??archived.source_parent,archived.source_parent);}
 const originals=gitImages(root,originalRequests),rows=new Map();
 const addIdentity=(row,ref,bytes)=>{matches(bytes,ref);const prior=row.identities.get(ref.sha256);if(prior)assert.ok(equalBytes(prior,bytes));else row.identities.set(ref.sha256,Buffer.from(bytes));};
 for(const input of historical.tool_transitions){
  assert.ok(toolPath(input.path));assert.equal(rows.has(input.path),false);
  const before=originals.get((input.source_parent??historical.source_parent)+':'+input.path);matches(before,input.before);
  let after=before.toString();assert.ok(input.literal_edits.length);
  for(const edit of input.literal_edits){assert.equal(after.split(edit.before).length,2);after=after.replace(edit.before,edit.after);}
  const row={path:input.path,before:{...input.before},after:{...input.after},identities:new Map()};
  addIdentity(row,input.before,before);addIdentity(row,input.after,Buffer.from(after));rows.set(input.path,row);
 }
 const baselineSupport=new Map(historical.support_inputs.map(r=>[r.path,r]));
 for(const update of branch.updates){
  assert.ok(toolPath(update.path));const parent=update.source_parent??archived.source_parent;assert.ok(parent===archived.source_parent||parent===CHECKPOINTS[line]);
  const before=originals.get(parent+':'+update.path);matches(before,update.before);
  const prior=rows.get(update.path);if(prior)assert.deepEqual(update.before,{path:update.path,...prior.after});
  else if(baselineSupport.has(update.path))assert.deepEqual(update.before,baselineSupport.get(update.path));
  const after=edited(before,update.edits);matches(after,update.after);assert.ok(equalBytes(v2Member(update.after),after));
  const row=prior??{path:update.path,before:{sha256:update.before.sha256,bytes:update.before.bytes},identities:new Map()};
  addIdentity(row,update.before,before);addIdentity(row,update.after,after);row.after={sha256:update.after.sha256,bytes:update.after.bytes};rows.set(update.path,row);
 }
 // Register old accepted identities only after cumulative/latest rows exist.
 // Several V1 current tools were not in the original 45/17-row registry.
 for(const input of branch.intermediate_inputs){
  const row=rows.get(input.path);assert.ok(row);addIdentity(row,input,originals.get(input.source_parent+':'+input.path));
 }
 for(const input of priorBranch.updates){
  const row=rows.get(input.path);assert.ok(row);addIdentity(row,input.after,originals.get(CHECKPOINTS[line]+':'+input.path));
 }
 v2Member(historical.unchanged_source_subject);
 for(const input of historical.support_inputs)if(!branch.updates.some(r=>r.path===input.path))v2Member(input);
 for(const input of branch.additional_inputs){assert.ok(toolPath(input.path)||input.path.startsWith('compatibility/rc/'));v2Member(input);}
 for(const {update,before,after} of overlays.values()){
  let row=rows.get(update.path);
  if(row)assert.deepEqual(update.before,{path:row.path,...row.after},'V3 overlay does not follow exact V2 current row');
  else{
   assert.ok(line==='21.x'||update.path==='scripts/historical-contract-repair-source.mjs'||Object.hasOwn(V3_REGRESSION_SOURCE_ANCHORS[line],update.path),'unknown non-21.x V3 new-row path');
   const finiteBefore={
    'scripts/upstream-base-class-removal-admission.cjs':{path:update.path,sha256:'013cbe4ae44ebebcf8331d2aedca972f15c824dd4e61bc795f0efa188d35b69a',bytes:14322},
    'scripts/historical-contract-repair-source.mjs':{path:update.path,sha256:'d4870c2cc12609da71b03c1745996693dd26444b2dfd848260cfda1ac3514da5',bytes:13052},
    'scripts/legacy-removal-canonical-stage.mjs':{path:update.path,sha256:'9b5021340fcab66f2c2b45447b5162f0e25b002b45c7ea7c062c8087dfb80d6c',bytes:8412},
    'tests/test_packed_upstream_ledger_epoch.py':{path:update.path,sha256:'f7b3ae0ede9bd62fb033c49017a84d5b4ca81ce8b7920d72a105b1df1393e6df',bytes:17868},
    'scripts/browser-reference-source.mjs':{path:update.path,sha256:'59f2ac538149e0d9b2176c231a97147862881fb19b46768a5a4e450d66f9fe38',bytes:10443},
    'tests/checker_reference_source_probe.mjs':{path:update.path,sha256:'d15e169d07033f25f089c2f50d78aa77f924879256674431d9c1cfa20660fe47',bytes:17054},
    'scripts/table-local-compilation-canonical-stage.mjs':{path:update.path,sha256:'bdb3137f6db42ed2611ac3a41e400478defed7f0076d203061d1e12d03f63b7c',bytes:8231},
    'scripts/legacy-removal-owner-source.mjs':{path:update.path,sha256:'b88708bb7ed441e24c6ed623371330426d6a947df83452ca343487767d2c9122',bytes:6628},
    'scripts/browser-owner-source.mjs':{path:update.path,sha256:'f3eed08c7bc7d385a53ba2cabfeb35e4656e7f41871fab08b685104b1f0f84ad',bytes:6019},
    'scripts/checker-owner-source.mjs':{path:update.path,sha256:'0788290595d4c776ae958ebf8e0c110b281c3840f349d1be93b7e5b988a3567c',bytes:5220},
    'scripts/checker-reference-proposal.mjs':{path:update.path,sha256:'22c49ba434ee0b1253ad2815b77510adb8259cc3f307005f6b66b73e522502ac',bytes:13095},
    'tests/browser_reference_owner_probe.mjs':{path:update.path,sha256:'4f5d024bfd072129ec819374131795fb3d77e3e6e419d5d1617eade28ff25463',bytes:13406},
    'tests/test_browser_reference_owner.py':{path:update.path,sha256:'ffa0cb70dddc77825e971788b271a6caf6c3ad126f65c41e6b53d321fba50e64',bytes:4074},
   };
   for(const [path,anchor]of Object.entries(V3_REGRESSION_SOURCE_ANCHORS[line]))finiteBefore[path]=anchor.before;
   assert.ok(Object.hasOwn(finiteBefore,update.path),'unknown V3 new-row path');assert.deepEqual(update.before,finiteBefore[update.path]);
   if(update.path==='scripts/historical-contract-repair-source.mjs')assert.deepEqual(update.before,historical.unchanged_source_subject,'historical repair overlay must follow the immutable source identity');
   const anchor=V3_REGRESSION_SOURCE_ANCHORS[line][update.path]??V3_SOURCE_ANCHORS[update.path];
   if(anchor){
    const packet=JSON.parse(v3Member(anchor.packet));
    const expected=Object.hasOwn(anchor,'source_input_index')?packet.source_inputs[anchor.source_input_index]:(Object.hasOwn(anchor,'source_member_index')?packet.source_members[anchor.source_member_index]:(Object.hasOwn(anchor,'member_key')?packet[anchor.member_key]:packet.code_transitions[anchor.transition_index].after));
    assert.deepEqual(expected,update.before,'V3 new source row differs from immutable owner anchor');
   }
   row={path:update.path,before:{sha256:update.before.sha256,bytes:update.before.bytes},identities:new Map()};rows.set(update.path,row);
  }
  addIdentity(row,update.before,before);addIdentity(row,update.after,after);row.after={sha256:update.after.sha256,bytes:update.after.bytes};
 }
 for (const input of nextBranch.additional_inputs) {
  assert.ok(toolPath(input.path) || input.path.startsWith('compatibility/rc/'));
  assert.ok(input.path !== SELF && input.path !== 'scripts/current_sass_tool_references.py');
  const current = ['tests/current_sass_guard_node_probe.mjs', 'tests/current_sass_source_probe.mjs',
   'scripts/tabs-finite-source-successor.mjs'].includes(input.path) ? sassToolCurrent.get(input.path) : undefined;
  if (current) {
   assert.deepEqual(input, current.before);
   const committed = gitImages(root, [{commit: current.base, path: input.path}]);
   matches(committed.get(current.base + ':' + input.path), input);
   member(current.after);
  } else v3Member(input);
 }
 for(const {update,before,after} of v4Overlays.values()){
  let row=rows.get(update.path);
  if(row)assert.deepEqual(update.before,{path:row.path,...row.after},'V4 overlay does not follow exact V3 current row');
  else{assert.ok(nextBranch.additional_inputs.some(ref=>JSON.stringify(ref)===JSON.stringify(update.before)) || update.path==='scripts/check-upstream-audit-disposition.mjs','unknown V4 predecessor');row={path:update.path,before:{sha256:update.before.sha256,bytes:update.before.bytes},identities:new Map()};rows.set(update.path,row);}
  addIdentity(row,update.before,before);addIdentity(row,update.after,after);row.after={sha256:update.after.sha256,bytes:update.after.bytes};
 }
 for(const {update,before,after} of v5Overlays.values()){
  let row=rows.get(update.path);
  if(row)assert.deepEqual(update.before,{path:row.path,...row.after},'V5 overlay does not follow exact V4 current row');
  else {if(update.path==='scripts/current-native-tab-downstream-source.mjs')assert.deepEqual(update.before,{path:update.path,sha256:'86e46cca50f8c3658cfaf12bdd94f0475452ce8e5e1f4da35d953f81e72f21fa',bytes:12850});else assert.equal(update.path,'scripts/packed-consumer-evidence.mjs');row={path:update.path,before:{sha256:update.before.sha256,bytes:update.before.bytes},identities:new Map()};rows.set(update.path,row);}
  addIdentity(row,update.before,before);addIdentity(row,update.after,after);row.after={sha256:update.after.sha256,bytes:update.after.bytes};
 }
 for(const {update,before,after} of rcSuccessors.values()){const row=rows.get(update.before.path);assert.ok(row);assert.deepEqual({path:row.path,...row.after},update.before,'source successor must follow V5');addIdentity(row,update.before,before);addIdentity(row,update.after,after);row.after={sha256:update.after.sha256,bytes:update.after.bytes};}
 if (matrixOwner) {
   const {before, intermediate, after, current} = matrixOwner;
   const row = rows.get(current.path);
   assert.ok(row);
   assert.deepEqual({path: row.path, ...row.after}, before);
   for (const ref of [before, intermediate, after]) addIdentity(row, ref, matrixOwner.comparisonBytes(ref));
   addIdentity(row, current, member(current));
   row.after = {sha256: current.sha256, bytes: current.bytes};
 }
 for (const {update, identities} of domainOverlays.values()) {
  const {path, before, after} = update;
  let row = rows.get(path);
  if (row) {
   assert.deepEqual({path: row.path, ...row.after}, before, 'domain successor must follow previous frame');
  } else {
   if (retainedTestBefore.has(path)) assert.deepEqual(before, retainedTestBefore.get(path));
   if (retainedStageBefore.has(path)) assert.deepEqual(before, retainedStageBefore.get(path));
   if (checkerOwnerBefore.has(path)) assert.deepEqual(before, checkerOwnerBefore.get(path));
   if (checkerContextBefore.has(path)) assert.deepEqual(before, checkerContextBefore.get(path));
   assert.ok(
    (line === 'main' && (path === retainedRulesJsPath || retainedLandscapePaths.includes(path))) ||
    retainedTestBefore.has(path) || retainedStageBefore.has(path) || checkerOwnerBefore.has(path) ||
    checkerContextBefore.has(path) || retainedReaderPaths.has(path) || routingImages.has(path) ||
    nextBranch.additional_inputs.some(ref => isDeepStrictEqual(ref, before)) ||
    (path === 'scripts/authored-current-use-inventory.mjs' &&
     checkerSourceAnchor?.source_members.some(ref => JSON.stringify(ref) === JSON.stringify(before))) ||
    (line === 'main' && ((path === bidiHelper?.path && JSON.stringify(before) === JSON.stringify(bidiHelper.before)) ||
     (path === bidiOwner?.before.path && JSON.stringify(before) === JSON.stringify(bidiOwner.before)))),
    'domain predecessor is not an existing input ' + path);
   row = {path, before: {sha256: before.sha256, bytes: before.bytes}, identities: new Map()};
   rows.set(path, row);
  }
  for (const identity of identities) addIdentity(row, identity.ref, identity.bytes);
  row.after = {sha256: after.sha256, bytes: after.bytes};
 }
 for(const {update,before,after} of c02Images.values()){const row=rows.get(update.path);assert.ok(row,'C02 predecessor missing '+update.path);assert.deepEqual({path:row.path,...row.after},update.before);addIdentity(row,update.before,before);addIdentity(row,update.after,after);
  const current=sassToolCurrent.get(update.path);
  if(current)addIdentity(row,current.after,current.bytes);
  const live=current?.after??update.after;row.after={sha256:live.sha256,bytes:live.bytes};}
 for(const {update,before,after} of hintImages.values()){const row=rows.get(update.path);if(!row)continue;assert.deepEqual({path:row.path,...row.after},update.before);addIdentity(row,update.before,before);addIdentity(row,update.after,after);
  const current=sassToolCurrent.get(update.path);
  if(current)addIdentity(row,current.after,current.bytes);
  const live=current?.after??update.after;row.after={sha256:live.sha256,bytes:live.bytes};}
 if (line === 'main') {
  const path = 'scripts/dialog-title-source-context.mjs';
  const continuation = JSON.parse(member({path: 'compatibility/rc/main-sass-notice-title-reader-source-v1.json',
   sha256: '728065a96b317dbda89a30ae08f023c87929bb1fc6e72a07b6bc39c9624a3954', bytes: 2372}));
  const {before, after, source_parent: parent, source_commit: commit, edits} = continuation;
  assert.equal(continuation.schema_version, 1);
  assert.equal(continuation.role, 'retained-sass-notice-title-reader-source-continuation');
  assert.equal(continuation.source_only, true);
  assert.equal(continuation.historical_programs_executed, false);
  assert.equal(continuation.artifact_or_audit_admission_granted, false);
  assert.equal(before.path, path);
  assert.equal(after.path, path);
  const row = rows.get(path);
  assert.deepEqual(before, {path, ...row.after});
  const env = {PATH: process.env.PATH, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null',
   GIT_NO_LAZY_FETCH: '1', GIT_NO_REPLACE_OBJECTS: '1', GIT_TERMINAL_PROMPT: '0'};
  const git = (...args) => runGit(['--no-replace-objects', '-c', 'gc.auto=0',
   '-c', 'maintenance.auto=0', ...args], {cwd: root, env, encoding: 'utf8'}).trim();
  assert.equal(git('rev-list', '--parents', '-n', '1', commit), commit + ' ' + parent);
  assert.equal(git('log', '--format=%H', parent + '..' + toolHistoryEnd(path), '--', path), commit);
  const history = gitImages(root, [{commit: parent, path}, {commit, path}]);
  const old = history.get(parent + ':' + path);
  const current = history.get(commit + ':' + path);
  assert.equal(edits.length, 1);
  assert.ok(equalBytes(edited(old, edits), current));
  addIdentity(row, before, old);
  addIdentity(row, after, current);
  row.after = {sha256: after.sha256, bytes: after.bytes};
 }
 for (const path of ['scripts/upstream-chip-lifecycle-admission.mjs', 'scripts/rc-verify.py']) {
  const continuation = sassToolCurrent.get(path);
  if (!continuation) continue;
  const row=rows.get(path),{before,after}=continuation;
  assert.deepEqual(before,{path,...row.after});
  addIdentity(row,before,coldData(before));
  const continued = formFieldAdmission.get(path);
  if (continued) addIdentity(row,continued.before,continued.old);
  addIdentity(row,after,member(after));
  row.after={sha256:after.sha256,bytes:after.bytes};
 }
 for(const [path,{before,after,old,current}] of browserReaders){
  const row=rows.get(path);
  if(!row)continue;
  assert.deepEqual(before,{path,...row.after});
  addIdentity(row,before,old);addIdentity(row,after,current);
  row.after={sha256:after.sha256,bytes:after.bytes};
 }
 for(const [path,{before,after,old,current}] of [...nodeApiReaders,...nodeSassReaders]){
  const row=rows.get(path);
  if(!row)continue;
  const prior={path,...row.after};
  const later=terminalSassReaders.get(path);
  if(later)assert.deepEqual(later.before,after,'terminal source must continue the Node runtime input '+path);
  assert.ok([before,after,later?.after,verifierSassReaders.get(path)?.after].some(ref=>isDeepStrictEqual(prior,ref)),
   'Node runtime input continuity '+path);
  addIdentity(row,before,old);addIdentity(row,after,current);
  row.after={sha256:after.sha256,bytes:after.bytes};
 }
 for(const [path,{before,after,old,current}] of terminalSassReaders){
  const row=rows.get(path);
  if(!row)continue;
  const prior={path,...row.after};
  assert.ok([before,after,verifierSassReaders.get(path)?.after].some(ref=>isDeepStrictEqual(prior,ref)),
   'Sass terminal input continuity '+path);
  addIdentity(row,before,old);addIdentity(row,after,current);
  row.after={sha256:after.sha256,bytes:after.bytes};
 }
 // The retained browser owner compares these three programs at its capture
 // point. Their continued code comes from the already verified reader frame.
 const browserOwnerTestPaths=new Set(line==='main'?[
  'tests/browser_reference_owner_probe.mjs',
  'tests/checker_reference_owner_probe.mjs',
  'tests/test_browser_reference_owner.py',
 ]:[]);
 for(const [path,{before,after,current,comparisons}] of verifierSassReaders){
  let row=rows.get(path);
  if(!row&&browserOwnerTestPaths.has(path)){
   const initial={sha256:before.sha256,bytes:before.bytes};
   row={path,before:initial,after:initial,identities:new Map()};
   rows.set(path,row);
  }
  if(!row)continue;
  const prior={path,...row.after};
  assert.ok(isDeepStrictEqual(prior,before)||isDeepStrictEqual(prior,after),'Sass verifier program continuity '+path);
  for(const {ref,bytes} of comparisons.values())addIdentity(row,ref,bytes);
  addIdentity(row,after,current);
  row.after={sha256:after.sha256,bytes:after.bytes};
 }
 for (const path of buildInputPaths) {
  assert.equal(rows.has(path), false);
  const {before, after, old, current} = terminalSassReaders.get(path);
  const row = {path, before, after, identities: new Map()};
  addIdentity(row, before, old);
  const intermediate=bootstrapComparisons.get(path);
  if(intermediate)addIdentity(row,intermediate.ref,intermediate.raw);
  addIdentity(row, after, current);
  rows.set(path, row);
 }
 for(const row of rows.values())member({path:row.path,...row.after});
 assert.deepEqual(bound.get(GUARD_PLAN.path),activePlanner,'current tool guard planner missing from finite bound');
 const assertIdle=()=>{assert.equal(consuming,false,'reentrant current tool guard consumption');assert.equal(batching,false,'reentrant current tool reference batch');};
 const internalNode=Object.freeze({
  dependencies:Object.freeze([]),
  preflight:()=>{assertIdle();assertPlanner();assertPhysical();},
  consume:()=>{assertIdle();assertPhysical();consuming=true;try{if(matrixOwner)matrixOwner.assertCurrent();for(const ref of [...bound.values()])member(ref);if(matrixOwner)matrixOwner.assertCurrent();assertPhysical();}finally{consuming=false;}},
  final:()=>{assertPhysical();assertPlanner();},
 });
 const composedGuard=loadedComposeCanonicalSourceGuards(Object.freeze([internalNode]));
 const transact=fn=>toolTransaction(root,fn);
 const guardNode=Object.freeze({dependencies:Object.freeze([]),
  preflight:()=>transact(internalNode.preflight),consume:()=>transact(internalNode.consume),final:()=>transact(internalNode.final)});
 const assertCurrentCore=()=>{assertIdle();composedGuard();};
 const assertCurrent=()=>transact(assertCurrentCore);
 const guardPlan=Object.freeze({assertCurrent,node:guardNode});
 const ownsReference=incoming=>{try{const ref=metadata(incoming),row=rows.get(ref.path),raw=row?.identities.get(ref.sha256);return Boolean(raw&&(ref.bytes===undefined||ref.bytes===raw.length));}catch{return false;}};
 const sideCore=(incoming,target)=>{
  const snapshot=plain(incoming),ref=metadata(snapshot),row=rows.get(ref.path);if(!row)return null;
  const prior=row.identities.get(ref.sha256);if(!prior)return null;matches(prior,ref);member({path:row.path,...row.after});
  const result={...snapshot,sha256:row[target].sha256,...(ref.bytes===undefined?{}:{bytes:row[target].bytes})};
  assert.deepEqual(plain(incoming),snapshot);return result;
 };
 const side=(incoming,target)=>{assert.equal(batching,false,'reentrant current tool reference batch');const result=sideCore(incoming,target);if(result!==null)assertPhysical();return result;};
 const comparisonCore=incoming=>{
  const snapshot=plain(incoming),ref=metadata(snapshot),row=rows.get(ref.path);assert.ok(row&&row.identities.has(ref.sha256));const result=Buffer.from(row.identities.get(ref.sha256));matches(result,ref);
  member({path:row.path,...row.after});assert.deepEqual(plain(incoming),snapshot);return result;
 };
 const comparisonBytes=incoming=>{assert.equal(batching,false,'reentrant current tool reference batch');const result=comparisonCore(incoming);assertPhysical();return result;};
 // One finite metadata operation on this actual subject. Every request still
 // consumes its own fresh current member; only the enclosing physical scope
 // is shared. Independent public operations retain their original sweeps.
 const referenceBatch=incoming=>{
  assertIdle();const snapshot=plain(incoming);
  assert.ok(Array.isArray(snapshot)&&snapshot.length>0,'reference batch requires nonempty requests');
  for(const request of snapshot){
   assert.ok(request&&typeof request==='object'&&!Array.isArray(request));
   assert.deepEqual(Object.keys(request).sort(),['kind','reference']);
   assert.ok(['qualify','predecessor','comparison'].includes(request.kind),'unknown reference batch operation');
   const ref=metadata(request.reference),row=rows.get(ref.path),prior=row?.identities.get(ref.sha256);
   if(request.kind==='comparison')assert.ok(prior,'unknown reference batch comparison');
   if(prior)matches(prior,ref);
  }
  batching=true;
  try{
   assertPlanner();assertPhysical();const result=[];
   for(let index=0;index<snapshot.length;index++){
    assert.deepEqual(plain(incoming),snapshot,'changed reference batch input');
    const request=incoming[index];
    result.push(request.kind==='comparison'?comparisonCore(request.reference):sideCore(request.reference,request.kind==='qualify'?'after':'before'));
   }
   assert.deepEqual(plain(incoming),snapshot,'changed reference batch input');assertPhysical();assertPlanner();return result;
  }finally{batching=false;}
 };
 const transitions=[...rows.values()].map(r=>({path:r.path,before:{...r.before},after:{...r.after}}));
 const ledger=sassToolCurrent.get('compatibility/f10/disposition-ledger/ledger.json');
 const ledgerHistory=ledger&&{base:ledger.base,before:ledger.before,after:ledger.after,commits:ledger.commits};
 const result=Object.freeze({line,epoch:line==='main'?7:3,get bound(){return transact(()=>structuredClone([...bound.values()]));},get transitions(){return transact(()=>structuredClone(transitions));},get ledgerHistory(){return transact(()=>structuredClone(ledgerHistory));},ownsReference:ref=>transact(()=>ownsReference(ref)),qualify:ref=>transact(()=>side(ref,'after')),predecessorReference:ref=>transact(()=>side(ref,'before')),comparisonBytes:ref=>transact(()=>comparisonBytes(ref)),referenceBatch:refs=>transact(()=>referenceBatch(refs)),assertCurrent,guardNode,guardPlan,
  old_code_executed:false,old_product_bytes_exposed:false,old_tool_bytes_exposed_as_current:false,current_read_route_returned:false,canonical_admission_granted:false,current_native_packed_browser_floor_or_full_audit_qualified:false,g11_claim:'not-passed'});
 assertCurrentCore();if(captureBound)captureBound({bound:[...bound.entries()],images:[...images.entries()]});
 if(captureReader)captureReader(read=>{assert.equal(providedRead,undefined);assert.equal(typeof read,'function');sealed=true;providedRead=read;strictCallbacks=true;try{assertCurrentCore();}finally{strictCallbacks=false;}});
 return result;
}
