/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** Finite routing paths; before-images are comparison data only. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {lstatSync,readFileSync,realpathSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {types} from 'node:util';
import {readEvidenceMember} from './upstream-packed-run-evidence.mjs';
import {mainTooltipRoutingSource} from './tooltip-material16-routing-epoch.mjs';
import {verifyAutocompleteNoopTestSource} from './autocomplete-current-spec-source-successor.mjs';
import {mainSelectPositioningTestSource} from './select-positioning-test-source-successor.mjs';
import {
 currentLabelInputMatrix, currentLabelInputSource, currentOptionMotionTestSource, dialogCloseInventoryCommit, historicalSpecInventoryCommit, labelInputInventoryCommit, labelInputMatrixCommit,
 lazyMenuTimingCommit, lifecycleSpecInventoryCommit, pseudoCheckboxInventoryCommit, selectModalInventoryCommit,
} from './current-historical-spec-inventory.mjs';
import {lazyMenuSourcePacket, lazyMenuSourceTransition} from './main-lazy-menu-historical-source.mjs';
import {execSourceGit, sourceVerificationGitImage} from './source-verification-git.mjs';
import {hostedBrowserRuntimeSource} from './hosted-browser-runtime-source.mjs';
const SELF='scripts/current-inventory-source-subject.mjs',image=readFileSync(fileURLToPath(import.meta.url));
const PACKET={path:'compatibility/rc/main-current-inventory-source-routing-v2.json',sha256:'3815beb1e21779e54deaee5da2bf7bb316732e98a3dc9938ef6d2fdf18707280',bytes:24306};
const CONTINUATION={path:'compatibility/rc/main-current-inventory-source-routing-v3.json',sha256:'d533e0e694d406ec9968b4748fb9da4a846a88df413fa800bae384403ea3402b',bytes:13219};
const LATE_CONTINUATION={path:'compatibility/rc/main-current-inventory-source-routing-v4.json',sha256:'b4d4fc742323ec0bb6858a5b6165dc0c1307d0d0a1d4c3f49b6ef017df97ab1c',bytes:32578};
const IDENTITY_CONTINUATION={path:'compatibility/rc/main-current-inventory-source-routing-v5.json',sha256:'47061b1a2794efe6c735d5bf7805ae79f00e96eb1454918bbf27555d4202616c',bytes:3548};
const WRAPPER_CONTINUATION={path:'compatibility/rc/main-current-inventory-source-routing-v6.json',sha256:'233fa6a574a7124c0e1cc41bec2b307ae5d7517ae1e6e3f09e1b614e9c05f9a1',bytes:8161};
const TEST_CONTINUATION={path:'compatibility/rc/main-current-inventory-source-routing-v7.json',sha256:'6988117f3e1da0fcd53c5993b2402d997464775155b2310462ecd1dab3148f9a',bytes:2037};
const SASS_CONTINUATION={path:'compatibility/rc/main-current-inventory-source-routing-v8.json',sha256:'b45853d028402964a7b08c79b38c80991a65d623e84aae7d1ae0121cc9d8bd9c',bytes:24734};
const STAGE_CONTINUATION={path:'compatibility/rc/main-current-inventory-source-routing-v9.json',sha256:'2573413b3ecc56dd465cf0139fb8e150e206990982246e967aad630a230b85ca',bytes:26489};
const GUARD_TEST_CONTINUATION={path:'compatibility/rc/main-current-tool-guard-test-source-routing-v10.json',sha256:'58d00dcfa4fa2c008534a7b3a4450767633f7f1040a5b4c71f1c29eadbd23bf9',bytes:13938};
const CHECKER_COMPARISON_CONTINUATION={path:'compatibility/rc/main-checker-owned-comparison-source-routing-v11.json',sha256:'38ccf3df4541a68bf931b3d07be9ebb203d25031436a79ac94488c2e6b02cd30',bytes:8860};
const CHECKER_CONTEXT_CONTINUATION={path:'compatibility/rc/main-checker-context-source-routing-v12.json',sha256:'5ef9d0199c90e100468bb3bdc59650e55317506459256b484ceff10e03f0c666',bytes:9894};
const BROWSER_OWNER_CONTINUATION={path:'compatibility/rc/main-browser-private-owner-source-routing-v13.json',sha256:'e93f90dbb4bf9c546b9c411398037dd98e381b88069714f047d2cfa9db9bbcda',bytes:45174};
const INDEPENDENT_CONTINUATION={path:'compatibility/rc/main-browser-independent-terminal-source-routing-v14.json',sha256:'5d81b11b54001f750889df5bc4c4d7cdb3723eaf9c483a3c027a9b8969286caf',bytes:15493};
const COLD_CONTINUATION={path:'compatibility/rc/main-browser-cold-fault-source-routing-v15.json',sha256:'18cd12cfc56e47cc5ea4d7d93363a972c1af691423408fb45637619e99b564e6',bytes:12895};
const BIDI_CONTINUATION={path:'compatibility/rc/main-bidi-current-inventory-source-routing-v16.json',sha256:'1251f29974a7d5898485a0dff767457278064c774409d28f047b7c433aab06d1',bytes:22703};
const F9_CONTINUATION={path:'compatibility/rc/current-inventory-f9-physical-owner-roster-successor-v1.json',sha256:'0d077d491cc662d7f70d7d23c375eeeca286d1ce6c639c41112fecd1eccbe724',bytes:1242879};
const BIDI_WRAPPER_CONTINUATION = {path: 'compatibility/rc/current-inventory-bidi-wrapper-source-v1.json',
  sha256: '6cc66356e6f2f2a9dc5d7b75f86528bbc10f4d158268e22a335856594bb08cb7', bytes: 3923};
const SELECT_ROSTER_CONTINUATION = {path: 'compatibility/rc/current-inventory-main-select-roster-source-v1.json',
  sha256: '1bfbacf90b80b710492484d0865a1034b7ef9997e79bb9a89256c5924977e5d4', bytes: 22412};
const REVIEWED_ROSTER_CONTINUATION = {path: 'compatibility/rc/current-inventory-main-reviewed-roster-source-v1.json',
  sha256: 'cb50491254e0feb616c8810c5c1768b8cca9b00d1a4726c714032fce6ec2c518', bytes: 89825};
const RETAINED_BIDI_CONTINUATION = {path: 'compatibility/rc/current-inventory-main-retained-bidi-source-v1.json',
  sha256: 'feaa3787aaa48ae38f18390fac2ea1bc0513046c93da3431ad1a7a84ce418178', bytes: 5154};
const PEER_ROLE_CONTINUATION = {path: 'compatibility/rc/current-inventory-main-peer-role-source-v1.json',
  sha256: 'dc9e19924950636b7383f5b917da685b87edcc1b76774ec759e8581e56c1eb23', bytes: 18413};
const VIEWPORT_MOTION_CONTINUATION = {path: 'compatibility/rc/current-inventory-main-owned-viewport-motion-source-v1.json',
  sha256: '7eb88ada8ba76ec32dfd93bfb581a10befb985a17fec7f2b00669b62fa54294a', bytes: 13154};
const TAB_BASE_CONTINUATION = {path: 'compatibility/rc/current-inventory-main-tab-base-source-v1.json',
  sha256: '3488e495e12b1d94efe8990752c31c81bcd391f94e88db0dfbef9b63d3a22d58', bytes: 13527};
const AUTOCOMPLETE_CONTINUATION = {path: 'compatibility/rc/current-inventory-main-autocomplete-source-v1.json',
  sha256: '83f43f17d88b7eee4a7b3efa2cd27bfb8cae2bb3f2104de8d62b903d64866012', bytes: 13616};
const SNACK_CONTINUATION = {path: 'compatibility/rc/current-inventory-main-snack-source-v1.json',
  sha256: '2f8e2c186a81c7fe59c7d4f0cbd08ca3f50cb9ccbe784cf572ee9df5a21dea7a', bytes: 4914};
const ACTIVE_TABS_CONTINUATION = {path: 'compatibility/rc/current-inventory-main-active-tabs-source-v1.json',
  sha256: '8a8e376b5dbccfd940c7d4a9551604af0be65380792a9ded99cc77d59b611009', bytes: 16864};
const TOOLTIP_CONTINUATION = {path: 'compatibility/rc/current-inventory-main-tooltip-and-spinner-source-v1.json',
 sha256: '23523342395193c1c8a60a561eb73256e5a273a9440e91338c24dc6aad448399', bytes: 67713};
const SELECT_LAYOUT_PROGRAMS = {path:'compatibility/rc/current-main-select-layout-program-source-v1.json',
 sha256:'177066a7ef155438b817401983c7793fb3986c79c5e6c1e5a8bdea02230abedb',bytes:6617};
const AUTHORED_REVIEW_HELPER = 'scripts/authored-use-inventory.mjs';
const FROZEN_REVIEW_SUPPORT = {path:'compatibility/rc/main-frozen-form-field-a11y-evidence-v1.json',
 sha256:'9bd3716d355ce22c05e143a0b05e188ed0d008f6b248b96407d8ff6b1eea76b2',bytes:16803};
const CURRENT_FROZEN_PEER = {path:'compatibility/rc/main-frozen-current-peer-source-continuation-v1.json',
 sha256:'e64b5e3f6c242691cb8d6e0de36c53290da31c55ce31db2d6bd87ad2acc06c25',bytes:89556};
const AUTHORED_REVIEW_STEPS = [
 {parent:'af2b219281eb3b4abfce150fc93025ad9bc88b64',commit:'3993d8aa218ac118b8c236ae8e3636c52c6f3ce1',
  ref:{path:AUTHORED_REVIEW_HELPER,sha256:'725e448bc78ef67e09e29fb65dc1bec7a8c37523f9d76241843bf62b7c9b3ce7',bytes:31514},
  paths:[AUTHORED_REVIEW_HELPER]},
 {parent:'7a01af781566f5febcca07a941a382fe8b85b20b',commit:'a757ae5e0f3eae558b0af54335d7e4686190c974',
  ref:{path:AUTHORED_REVIEW_HELPER,sha256:'28b5f9fbb4ad726335d020c0eae3fbff5122217e53abc8cbd2f91b12d79587c3',bytes:36895},
  paths:[FROZEN_REVIEW_SUPPORT.path,AUTHORED_REVIEW_HELPER]},
];
const LATE_PROGRAM_CONTINUATION = {path: 'compatibility/rc/current-inventory-late-program-source-v1.json',
  sha256: 'c06c054ccdd1cdaa2d16e06d7ddadb93ccbb83744fc83b9d772284daa7da8bb9', bytes: 3928};
const RETAINED_BUILD_CONTINUATION = {path: 'compatibility/rc/current-inventory-retained-build-source-continuation-v1.json',
  sha256: '32ec8568a12fe095ab496c7040e60a97dafde7d23114ca912953342cc02fe7ca', bytes: 3505};
const CURRENT_BUILD_REVIEW_PROGRAMS = {path:'compatibility/rc/main-current-build-and-test-review-programs-v1.json',
 sha256:'b0fe032e386f8fb3d52070c222d84bc9392c5678f42b6d0a0e7e44a8d6a0ae71',bytes:3455};
const F9_COMMITS=["8b7b76d2b83141a59f33c568effd023c302d77d7","5628e94b86a477d285bf706fc42c67c059387a48","cdee8672eb721a4e9c9b72caabb3ddcc6b41bab2","3cf626fd4dd66f231fb64e36d6fa63cbcb2ae14e","f9878857fc68cb498ad88982ff0fe38d9bfab206","3dd03808bc6a5162eb7b64fef1e68ba0485f385d","9c19d5cba22d0d135e138b10c766e8eca45b7bb7","d1bbc7469a8eab0a3a0b7ada010ad4d40a705441","bb791717551483e68aa725ae2b86a6b4ba24def7","e953e1db89b12deab37b80727ee6bfa52bcce8c3","38ee8359c688c039c6ae1db858f11282241d53ff","fe8ae6e00456f7405b462b5587b87a0f9ac598c7","42481c5911d6b7b0185993a57219d796834f0abe","673fadc2b9aff4934f6ea595a5cdfb33b5a37352","6382b551837cab945a3785db0c3e8059b3d482a7","2e2701eb75308d7e036c6bbb917037494ded11a0","3e2ccc7b763d14fc56dbfcd3626cb21b31290551","d805d57a4372a77a7f55c074e8e2bd39d4034d1e","ebca583e53c34933f59f55ba83eb8bb608772178","8e2c49b8e1ed39fbac29627aecf845da3ca2a9fd","0092bf6f29531f6b06c464a3f479261f6fd6ea21","0bb3b83cadead8e414ff1ca5538a237e8dce48e6","218f002aed023ae4fa6a6b3fe8b6a2678aeaf014","9a5fac0b285f5663d1b8e00f9df3ef34b7c26a4c"];
const F9_COUNTS=[10,24,17,70,46,29,30,34,1,14,10,6,15,22,58,39,42,19,18,7,56,23,4,10];
const INVALID_BYTES=[{"key":["legacy-radio/internal/radio-base.ts","@angular/material/radio","MAT_RADIO_DEFAULT_OPTIONS"],"recorded":262970,"actual":49476},{"key":["legacy-radio/internal/radio-base.ts","@angular/material/radio","MAT_RADIO_GROUP"],"recorded":262970,"actual":49476},{"key":["legacy-radio/internal/radio-base.ts","@angular/material/radio","MatRadioDefaultOptions"],"recorded":262970,"actual":49476},{"key":["legacy-menu/internal/menu-trigger-base.ts","@angular/material/menu","MAT_MENU_PANEL"],"recorded":1102212,"actual":33159},{"key":["legacy-menu/internal/menu-trigger-base.ts","@angular/material/menu","MAT_MENU_SCROLL_STRATEGY"],"recorded":1102212,"actual":33159},{"key":["legacy-menu/internal/menu-trigger-base.ts","@angular/material/menu","MatMenuItem"],"recorded":1102212,"actual":33159},{"key":["legacy-menu/internal/menu-trigger-base.ts","@angular/material/menu","MatMenuPanel"],"recorded":1102212,"actual":33159},{"key":["legacy-menu/internal/menu-trigger-base.ts","@angular/material/menu","MenuCloseReason"],"recorded":1102212,"actual":25354},{"key":["legacy-menu/internal/menu-trigger-base.ts","@angular/material/menu","MenuPositionX"],"recorded":1102212,"actual":25354},{"key":["legacy-menu/internal/menu-trigger-base.ts","@angular/material/menu","MenuPositionY"],"recorded":1102212,"actual":25354}];
const bufferEquals=Buffer.prototype.equals,bufferIsBuffer=Buffer.isBuffer,apply=Reflect.apply;
const equal=(actual,supplied)=>bufferIsBuffer(supplied)&&apply(bufferEquals,actual,[supplied]);
const wrapperBefore=[{path:'scripts/sass-wrapper-notice-metadata.mjs',sha256:'624093a294bbfaf06b66eeb54a81fb10c71140624d80e82620c1210586aa89aa',bytes:8020},{path:'scripts/historical-chip-wrapper-metadata.mjs',sha256:'f9e5fa9808a1553c216a95de42d6a3d251aac01d0066b87c8e630cb2d7d34a0e',bytes:11824}];
const wrapperAnchors=[{path:wrapperBefore[0].path,packet:{path:'compatibility/rc/sass-wrapper-notice-ledger-successor.json',sha256:'7f5f042a3c45b96c3f128c454d71acc9bc059d96be8d5cc927b99296ed5d565e',bytes:144768}},{path:wrapperBefore[1].path,packet:{path:'compatibility/rc/historical-chip-source-wrapper-ledger-successor.json',sha256:'3e8a3e66ae603768d60d22f646b19ec283e6c599b0df5274363533a7d70efd30',bytes:57256}}];
const paths=['scripts/packed-upstream-ledger-epoch.mjs','scripts/inventory-reference-owner.mjs','scripts/inventory-finite-tool-successor.mjs','scripts/historical-repair-live-source-successor.mjs'];
const hash=raw=>createHash('sha256').update(raw).digest('hex');
const isDeepStrictEqualMetadata=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

function readHistoricalBlobs(git, requests) {
 const keys = new Set();
 for (const {commit, path} of requests) {
  assert.match(commit, /^[0-9a-f]{40}$/);
  assert.ok(path && !path.startsWith('/') && !path.includes('\n') && !path.includes('\0'));
  keys.add(`${commit}:${path}`);
 }
 const blobs = new Map();
 if (!keys.size) return blobs;
 const output = git(['cat-file', '--batch'], [...keys].join('\n') + '\n');
 let offset = 0;
 for (const key of keys) {
  const end = output.indexOf(10, offset);
  assert.ok(end > offset, key);
  const fields = output.subarray(offset, end).toString().split(' ');
  assert.equal(fields.length, 3, key);
  const [oid, kind, sizeText] = fields;
  assert.match(oid, /^[0-9a-f]{40}$/);
  assert.equal(kind, 'blob', key);
  assert.match(sizeText, /^(?:0|[1-9][0-9]*)$/);
  const size = Number(sizeText);
  assert.ok(Number.isSafeInteger(size) && size <= output.length - end - 2, key);
  const bytes = output.subarray(end + 1, end + 1 + size);
  assert.equal(output[end + 1 + size], 10, key);
  assert.equal(createHash('sha1').update(`blob ${size}\0`).update(bytes).digest('hex'), oid, key);
  blobs.set(key, bytes);
  offset = end + size + 2;
 }
 assert.equal(offset, output.length);
 return blobs;
}

const activeRoots=new Map();
export function currentInventorySourceSubject({root,read=p=>readEvidenceMember(root,p)}){
 return prepareInventoryReaders(root)(read);
}

// Replay the fixed Git history once per batch. Each reader gets its own
// state and a full physical comparison, including the construction pass.
export function prepareInventoryReaders(root){

 const rootKey=realpathSync(root),existing=activeRoots.get(rootKey);if(existing){existing.violation=true;throw Error('reentrant current inventory source');}const construction={violation:false};activeRoots.set(rootKey,construction);
 try{
 const physical=p=>readEvidenceMember(root,p),check=(raw,ref)=>{assert.equal(hash(raw),ref.sha256,ref.path);assert.equal(raw.length,ref.bytes,ref.path);};
 assert.ok(physical(SELF).equals(image));assert.ok(JSON.parse(physical('projects/ngx-material-legacy/package.json')).version.startsWith('22.'));
 check(physical(sourceVerificationGitImage.path), sourceVerificationGitImage);
 const raw=physical(PACKET.path);check(raw,PACKET);const packet=JSON.parse(raw);
 assert.equal(packet.schema_version,1);assert.equal(packet.role,'main-current-inventory-source-routing');assert.equal(packet.base_head,'54aa9b85bdd38c1ebb93ce2eeaeee34f39161cc0');assert.equal(packet.source_scope_only,true);assert.equal(packet.historical_programs_executed,false);assert.equal(packet.historical_packets_rewritten,false);assert.equal(packet.artifact_or_audit_admission_granted,false);assert.equal(packet.g11_claim,'not-passed');assert.deepEqual(packet.updates.map(row=>row.path),paths);
 const env={PATH:process.env.PATH,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1',GIT_TERMINAL_PROMPT:'0'};
 const git=(args,input)=>execSourceGit(['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0',...args],{cwd:root,env,input,maxBuffer:(input===undefined?8:32)*1024*1024});git(['merge-base','--is-ancestor',packet.base_head,'HEAD']);
 const historyHead = git(['rev-parse','HEAD']).toString().trim();
 const retainedHelperRef={path:'compatibility/rc/main-current-retained-helper-source-v1.json',
  sha256:'6dd2ab95a5267e08143c3a3cc1564cf46c5abf8275e2236519e89e88145db3f5',bytes:8732};
 const helperCiRef={path:'compatibility/rc/main-current-helper-ci-source-v1.json',
  sha256:'60b477f1c2676f7111824569c20aab3333527ab4c151f06a5e5ec53999eed0e9',bytes:2300};
 const helperCiRaw=physical(helperCiRef.path);
 check(helperCiRaw,helperCiRef);
 const helperCi=JSON.parse(helperCiRaw);
 assert.equal(helperCi.schema_version,1);
 assert.equal(helperCi.line,'main');
 assert.equal(helperCi.role,'main helper CI source transitions');
 assert.equal(helperCi.source_scope_only,true);
 assert.equal(helperCi.historical_programs_executed,false);
 assert.equal(helperCi.artifact_or_audit_admission_granted,false);
 assert.equal(helperCi.previous.path,'compatibility/rc/main-current-retained-helper-readers-v1.json');
 check(physical(helperCi.previous.path),helperCi.previous);
 const helperCiPaths=[['scripts/helper_ci.py','tests/test_helper_ci.py'],[paths[2]]];
 const helperBudgetRef={path:'compatibility/rc/main-current-helper-runtime-budgets-source-v1.json',
  sha256:'af68c5c71e4880348b955ff3f01ddac8c23904940ba3f28e214b377c3197b2b1',bytes:3287};
 const helperBudgetRaw=physical(helperBudgetRef.path);
 check(helperBudgetRaw,helperBudgetRef);
 const helperBudget=JSON.parse(helperBudgetRaw);
 assert.equal(helperBudget.schema_version,1);
 assert.equal(helperBudget.line,'main');
 assert.equal(helperBudget.role,'main helper runtime budget source transitions');
 assert.equal(helperBudget.source_scope_only,true);
 assert.equal(helperBudget.historical_programs_executed,false);
 assert.equal(helperBudget.artifact_or_audit_admission_granted,false);
 assert.equal(helperBudget.previous.path,'compatibility/rc/main-current-historical-caller-readers-v1.json');
 check(physical(helperBudget.previous.path),helperBudget.previous);
 git(['merge-base','--is-ancestor',helperCi.source_tip,helperBudget.source_base]);
 const helperBudgetPaths=[
  ['.github/workflows/ci.yml','scripts/helper_ci.py','tests/test_helper_ci.py','tests/test_inventory_reference_owner.py'],
  [paths[2]],
 ];
 const retainedLocalTimeoutRef={path:'compatibility/rc/main-current-retained-local-timeout-source-v1.json',
  sha256:'2827f49cc8b60142ac71d87255930ca185e6c8766b01e83ca27464b6638a870c',bytes:1923};
 const retainedLocalTimeoutRaw=physical(retainedLocalTimeoutRef.path);
 check(retainedLocalTimeoutRaw,retainedLocalTimeoutRef);
 const retainedLocalTimeout=JSON.parse(retainedLocalTimeoutRaw);
 assert.equal(retainedLocalTimeout.schema_version,1);
 assert.equal(retainedLocalTimeout.line,'main');
 assert.equal(retainedLocalTimeout.role,'main standalone retained phase timeout source');
 assert.equal(retainedLocalTimeout.source_scope_only,true);
 assert.equal(retainedLocalTimeout.historical_programs_executed,false);
 assert.equal(retainedLocalTimeout.artifact_or_audit_admission_granted,false);
 assert.equal(retainedLocalTimeout.previous.path,'compatibility/rc/main-current-inventory-owner-ledger-control-v1.json');
 check(physical(retainedLocalTimeout.previous.path),retainedLocalTimeout.previous);
 git(['merge-base','--is-ancestor',helperBudget.source_tip,retainedLocalTimeout.source_base]);
 const retainedLocalTimeoutPaths=[['tests/test_packed_upstream_ledger_epoch.py'],[paths[2]]];
 const browserCheckerOwnerRef={path:'compatibility/rc/main-current-browser-checker-owner-ci-source-v1.json',
  sha256:'a0dd853cf43be919d2cc00dd904b9b6f4c6443020835f47c159970f8c8802753',bytes:3830};
 const browserCheckerOwnerRaw=physical(browserCheckerOwnerRef.path);
 check(browserCheckerOwnerRaw,browserCheckerOwnerRef);
 const browserCheckerOwner=JSON.parse(browserCheckerOwnerRaw);
 assert.equal(browserCheckerOwner.schema_version,1);
 assert.equal(browserCheckerOwner.line,'main');
 assert.equal(browserCheckerOwner.role,'main browser and checker owner source and CI transitions');
 assert.equal(browserCheckerOwner.source_scope_only,true);
 assert.equal(browserCheckerOwner.historical_programs_executed,false);
 assert.equal(browserCheckerOwner.artifact_or_audit_admission_granted,false);
 assert.equal(browserCheckerOwner.previous.path,'compatibility/rc/main-current-retained-local-timeout-readers-v1.json');
 check(physical(browserCheckerOwner.previous.path),browserCheckerOwner.previous);
 git(['merge-base','--is-ancestor',retainedLocalTimeout.source_tip,browserCheckerOwner.source_base]);
 const browserCheckerOwnerPaths=[
  ['tests/browser_reference_owner_probe.mjs','tests/checker_reference_owner_probe.mjs',
   'tests/test_browser_reference_owner.py','tests/test_checker_reference_owner.py'],
  ['scripts/helper_ci.py','tests/test_helper_ci.py'],
 ];
 const helperCiSources=new Map();
 for(const [frame,knownPaths] of [
  [helperCi,helperCiPaths],
  [helperBudget,helperBudgetPaths],
  [retainedLocalTimeout,retainedLocalTimeoutPaths],
  [browserCheckerOwner,browserCheckerOwnerPaths],
 ]){
  assert.equal(frame.steps.length,knownPaths.length);
  assert.equal(frame.steps.at(-1).commit,frame.source_tip);
  git(['merge-base','--is-ancestor',frame.source_tip,'HEAD']);
  let preceding=frame.source_base;
  for(const [index,{parent,commit,updates}] of frame.steps.entries()){
   assert.equal(parent,preceding);
   assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
   const filenames=knownPaths[index];
   assert.deepEqual(updates.map(update=>update.path),filenames);
   assert.equal(git(['diff','--name-status','--no-renames',parent,commit]).toString(),
    filenames.map(path=>'M\t'+path+'\n').join(''));
   for(const {path,before,after} of updates){
    assert.equal(before.path,path);
    assert.equal(after.path,path);
    const old=git(['show',parent+':'+path]),current=git(['show',commit+':'+path]);
    check(old,before);
    check(current,after);
    const history=helperCiSources.get(path)??[];
    if(history.length){
     assert.deepEqual(history.at(-1).after,before);
     assert.ok(equal(history.at(-1).current,old));
    }
    history.push({before,after,old,current,commit});
    helperCiSources.set(path,history);
   }
   preceding=commit;
  }
 }
 const hostedChromiumRef={path:'compatibility/rc/main-current-hosted-chromium-sandbox-source-v1.json',
  sha256:'6e972f6b4ca5b8e8f424fab74fe3d4e6f1493a534c0a666f07d6b7558a80de78',bytes:1328};
 const hostedChromiumRaw=physical(hostedChromiumRef.path);
 check(hostedChromiumRaw,hostedChromiumRef);
 const hostedChromium=JSON.parse(hostedChromiumRaw);
 assert.equal(hostedChromium.schema_version,1);
 assert.equal(hostedChromium.line,'main');
 assert.equal(hostedChromium.source_scope_only,true);
 assert.equal(hostedChromium.artifact_or_audit_admission_granted,false);
 const sandboxHelper=hostedChromium.workflow.sandbox_helper;
 assert.equal(sandboxHelper.path,'scripts/ci-chromium-apparmor.sh');
 assert.equal(hostedChromium.source_tip,hostedChromium.test.source_commit);
 git(['merge-base','--is-ancestor',hostedChromium.source_tip,'HEAD']);
 for(const [transition,parent,path,extraChanges] of [
  [hostedChromium.workflow,hostedChromium.source_base,'.github/workflows/ci.yml',['A\t'+sandboxHelper.path]],
  [hostedChromium.test,hostedChromium.workflow.source_commit,'tests/test_helper_ci.py',[]],
 ]){
  const {source_commit:commit,before,after}=transition;
  assert.equal(before.path,path);
  assert.equal(after.path,path);
  assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
  assert.deepEqual(git(['diff','--name-status','--no-renames',parent,commit]).toString().trim().split('\n'),
   ['M\t'+path,...extraChanges]);
  const history=helperCiSources.get(path);
  const old=git(['show',parent+':'+path]),current=git(['show',commit+':'+path]);
  assert.deepEqual(history.at(-1).after,before);
  assert.ok(equal(history.at(-1).current,old));
  check(old,before);
  check(current,after);
  history.push({before,after,old,current,commit});
 }
 check(git(['show',hostedChromium.workflow.source_commit+':'+sandboxHelper.path]),sandboxHelper);
 check(physical(sandboxHelper.path),sandboxHelper);
 const projectionPath=paths[1],projectionParent='184451b64af5d12746b8d6d66681b1ba4adb8b68';
 const projectionCommit='598ad3033128247dfc8765e665bc3df64407f88b';
 assert.ok(!helperCiSources.has(projectionPath));
 assert.equal(git(['rev-list','--parents','-n','1',projectionCommit]).toString().trim(),projectionCommit+' '+projectionParent);
 assert.deepEqual(git(['diff','--name-status','--no-renames',projectionParent,projectionCommit]).toString().trim().split('\n'),
  ['M\t'+projectionPath]);
 const projectionBefore={path:projectionPath,sha256:'2113a8e2b6e566e72bdf61d25c589c5a599dbe345006cb7bee9e47d26670e123',bytes:24609};
 const projectionAfter={path:projectionPath,sha256:'870e22202a22fcecee2205b211a3545977512841277de0c4990a74799db3427d',bytes:25535};
 const projectionOld=git(['show',projectionParent+':'+projectionPath]);
 const projectionCurrent=git(['show',projectionCommit+':'+projectionPath]);
 check(projectionOld,projectionBefore);
 check(projectionCurrent,projectionAfter);
 helperCiSources.set(projectionPath,[{before:projectionBefore,after:projectionAfter,old:projectionOld,
  current:projectionCurrent,commit:projectionCommit}]);
 const probeParent='169bdf6a0d87c28e4f3eae98b539f08f697a9d70';
 const probeCommit='52d3f3cb303b0762f2a2c3cbcb2e6ace126db5ac';
 const probeUpdates=[
  ['tests/browser_reference_owner_probe.mjs','53f369d0fef0af99031ecc5cee2dd7b92a42810529bf5219ea93e33988605799',10977],
  ['tests/checker_reference_owner_probe.mjs','8b7554e3b08a4ca7d5159e30c858c7e9583fcf5c4c72f2c9b8674564f3c01855',11256],
 ];
 assert.equal(git(['rev-list','--parents','-n','1',probeCommit]).toString().trim(),probeCommit+' '+probeParent);
 assert.deepEqual(git(['diff','--name-status','--no-renames',probeParent,probeCommit]).toString().trim().split('\n'),
  probeUpdates.map(([path])=>'M\t'+path));
 for(const [path,sha256,bytes] of probeUpdates){
  const history=helperCiSources.get(path),before=history.at(-1).after,after={path,sha256,bytes};
  const old=git(['show',probeParent+':'+path]),current=git(['show',probeCommit+':'+path]);
  assert.ok(equal(old,history.at(-1).current));
  check(old,before);
  check(current,after);
  history.push({before,after,old,current,commit:probeCommit});
 }
 const retainedFrameParent='2882579baebded230daf4311fbce49b3fc1ce498';
 const retainedFrameCommit='9a1053a549e0682eff3c51cd26e386d56a72c5ba';
 const retainedFrameTest='tests/test_packed_upstream_ledger_epoch.py';
 const retainedFramePaths=[paths[0],'tests/packed_upstream_ledger_epoch_probe.mjs',retainedFrameTest];
 assert.equal(git(['rev-list','--parents','-n','1',retainedFrameCommit]).toString().trim(),retainedFrameCommit+' '+retainedFrameParent);
 assert.deepEqual(git(['diff','--name-status','--no-renames',retainedFrameParent,retainedFrameCommit]).toString().trim().split('\n'),
  retainedFramePaths.map(path=>'M\t'+path));
 const retainedTestHistory=helperCiSources.get(retainedFrameTest);
 const retainedTestBefore=retainedTestHistory.at(-1).after;
 const retainedTestAfter={path:retainedFrameTest,sha256:'9a76b54bede22a92509ede2bcf0e1c5de703977170c480b468f2bb623da1a129',bytes:17754};
 const retainedTestOld=git(['show',retainedFrameParent+':'+retainedFrameTest]);
 const retainedTestCurrent=git(['show',retainedFrameCommit+':'+retainedFrameTest]);
 check(retainedTestOld,retainedTestBefore);
 check(retainedTestCurrent,retainedTestAfter);
 assert.ok(equal(retainedTestHistory.at(-1).current,retainedTestOld));
 retainedTestHistory.push({before:retainedTestBefore,after:retainedTestAfter,old:retainedTestOld,current:retainedTestCurrent,commit:retainedFrameCommit});
 const replayCiParent = '05f17a2f4f76317e6e9b588b03dbd608d8e7043e';
 const replayCiCommit = '04def4a24552eacdb824626d5efdedfd493e03a7';
 assert.equal(git(['rev-list','--parents','-n','1',replayCiCommit]).toString().trim(),
  replayCiCommit+' '+replayCiParent);
 for (const [path,sha256,bytes] of [
  ['scripts/helper_ci.py','8e978529e619d97de073fdb5c89b97ec24a211a8d94aa63d716bb274c956e6c5',20752],
  ['tests/test_helper_ci.py','4c73a1961bc20aafe37508d01ee1cd09f259da450998bf5c7e5fd7d907997f11',23747],
 ]) {
  const history = helperCiSources.get(path);
  const before = history.at(-1).after;
  const after = {path,sha256,bytes};
  const old = git(['show',replayCiParent+':'+path]);
  const current = git(['show',replayCiCommit+':'+path]);
  check(old,before);
  check(current,after);
  assert.ok(equal(history.at(-1).current,old));
  history.push({before,after,old,current,commit:replayCiCommit});
 }
 for(const [path,history] of helperCiSources){
  assert.equal(git(['log','--format=%H','--reverse',helperCi.source_base+'..HEAD','--',path]).toString().trim(),
   history.map(step=>step.commit).join('\n'),'unexpected Main helper CI source history '+path);
  assert.ok(equal(physical(path),history.at(-1).current),'different physical helper CI source '+path);
 }
 const retainedHelperRaw=physical(retainedHelperRef.path);
 check(retainedHelperRaw,retainedHelperRef);
 const retainedHelper=JSON.parse(retainedHelperRaw);
 assert.equal(retainedHelper.schema_version,1);
 assert.equal(retainedHelper.line,'main');
 assert.equal(retainedHelper.role,'main retained helper source transitions');
 assert.equal(retainedHelper.source_scope_only,true);
 assert.equal(retainedHelper.historical_programs_executed,false);
 assert.equal(retainedHelper.artifact_or_audit_admission_granted,false);
 assert.equal(retainedHelper.previous.path,'compatibility/rc/main-current-inventory-git-launch-source-v1.json');
 check(physical(retainedHelper.previous.path),retainedHelper.previous);
 assert.equal(retainedHelper.steps.length,9);
 assert.equal(retainedHelper.steps[0].parent,retainedHelper.source_base);
 assert.equal(retainedHelper.steps.at(-1).commit,retainedHelper.source_tip);
 git(['merge-base','--is-ancestor',retainedHelper.source_tip,'HEAD']);
 const retainedHelperSteps=[];
 for(const [index,step] of retainedHelper.steps.entries()){
  const {parent,commit,updates}=step;
  if(index)assert.equal(parent,retainedHelper.steps[index-1].commit);
  assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
  assert.deepEqual(git(['diff','--name-status','--no-renames',parent,commit]).toString().trim().split('\n'),
   updates.map(row=>'M\t'+row.path));
  for(const row of updates){
   assert.equal(row.before.path,row.path);
   assert.equal(row.after.path,row.path);
   retainedHelperSteps.push({...row,source_parent:parent,source_commit:commit});
  }
 }
 const retainedWorkflowPath='scripts/retained-current-context-identity.mjs';
 const retainedWorkflowParent='cad4384d31a8f61938056ca7bf574f3a340d8ab7';
 const retainedWorkflowCommit='4817b00f3b82ac00ea9b38deb9e533d0b7ead1cf';
 const retainedWorkflowAfter={
  path:retainedWorkflowPath,sha256:'9a16a7604d55bd6d5f028847a57e5419612a0c7644ac3426d77bd36cf202841c',bytes:63965,
 };
 assert.equal(git(['rev-list','--parents','-n','1',retainedWorkflowCommit]).toString().trim(),
  retainedWorkflowCommit+' '+retainedWorkflowParent);
 assert.equal(git(['diff','--name-status','--no-renames',retainedWorkflowParent,retainedWorkflowCommit]).toString(),
  'M\t'+retainedWorkflowPath+'\n');
 retainedHelperSteps.push({path:retainedWorkflowPath,after:retainedWorkflowAfter,
  before:retainedHelperSteps.findLast(step=>step.path===retainedWorkflowPath).after,
  source_parent:retainedWorkflowParent,source_commit:retainedWorkflowCommit});

 const migrationContextStep={"path":"scripts/retained-current-context-identity.mjs","source_parent":"f8e71c9fe27ef159240be03b17ed69c714bea642","source_commit":"9ccfe8a22cb29e3ba9e62ffa481fff6c8403fd1e","before":{"path":"scripts/retained-current-context-identity.mjs","sha256":"9a16a7604d55bd6d5f028847a57e5419612a0c7644ac3426d77bd36cf202841c","bytes":63965},"after":{"path":"scripts/retained-current-context-identity.mjs","sha256":"6100e42c993d9081b70d58376ce50472c3e211fe366f2923b5d66776cf79993b","bytes":64866}};
 assert.equal(git(['rev-list','--parents','-n','1',migrationContextStep.source_commit]).toString().trim(),
  migrationContextStep.source_commit+' '+migrationContextStep.source_parent);
 assert.equal(git(['diff','--name-status','--no-renames',migrationContextStep.source_parent,migrationContextStep.source_commit]).toString(),
  'M\t'+migrationContextStep.path+'\n');
 retainedHelperSteps.push(migrationContextStep);

 const confinedOutputContext={
  "path": "scripts/retained-current-context-identity.mjs",
  "source_parent": "3c28cd15a7c7e580cc5d643a45894ccdc43a341a",
  "source_commit": "681c28ad6620f969314a8b8f23770dd63ab43fa2",
  "before": {
   "path": "scripts/retained-current-context-identity.mjs",
   "sha256": "6100e42c993d9081b70d58376ce50472c3e211fe366f2923b5d66776cf79993b",
   "bytes": 64866
  },
  "after": {
   "path": "scripts/retained-current-context-identity.mjs",
   "sha256": "874350a5fe5e3736e7f905c5f78439609563582f10a0d4cdb9373d35d7a8502d",
   "bytes": 66381
  }
 };
 assert.equal(git(['rev-list','--parents','-n','1',confinedOutputContext.source_commit]).toString().trim(),
  confinedOutputContext.source_commit+' '+confinedOutputContext.source_parent);
 assert.equal(git(['diff','--name-status','--no-renames',confinedOutputContext.source_parent,confinedOutputContext.source_commit]).toString(),
  'M\t'+confinedOutputContext.path+'\n');
 retainedHelperSteps.push(confinedOutputContext);

 const crossSpawnRetainedRef={"path":"compatibility/rc/main-current-maintained-evidence-source-v24.json","sha256":"fd3ec688082d6b97133f6caff21032ef3cf4c57de4c412b10fb20a51cf8175d8","bytes":2501};
 check(physical(crossSpawnRetainedRef.path),crossSpawnRetainedRef);
 const crossSpawnContext={"path":"scripts/retained-current-context-identity.mjs","source_parent":"99983e39142ab1846ebcc1a09f89acb351a5ef93","source_commit":"467a524542d45519100b9d0629e0823cb60dbf3c","before":{"path":"scripts/retained-current-context-identity.mjs","sha256":"874350a5fe5e3736e7f905c5f78439609563582f10a0d4cdb9373d35d7a8502d","bytes":66381},"after":{"path":"scripts/retained-current-context-identity.mjs","sha256":"ea42e6dc90709202bb1f4c5521334824369673b74231603ba666dd2106e2b123","bytes":68314}};
 assert.equal(git(['rev-list','--parents','-n','1',crossSpawnContext.source_commit]).toString().trim(),
  crossSpawnContext.source_commit+' '+crossSpawnContext.source_parent);
 git(['merge-base','--is-ancestor',crossSpawnContext.source_commit,'HEAD']);
 assert.equal(git(['diff','--name-status','--no-renames',crossSpawnContext.source_parent,crossSpawnContext.source_commit])
  .toString().trim(),'M\t'+crossSpawnContext.path);
 retainedHelperSteps.push(crossSpawnContext);
 const auditContext={
  path:crossSpawnContext.path,source_parent:'114b1d25dbc974c2bf9fc7798572b350e67d1844',
  source_commit:'fc7b650eeb107f8ea0d1841a4a287f87f7b3d92e',before:crossSpawnContext.after,
  after:{path:crossSpawnContext.path,sha256:'342cd6d9b951b6cb5d88e4a63f5e677cb4c20d01045899a273e916f4a791f52e',bytes:70500},
 };
 assert.equal(git(['rev-list','--parents','-n','1',auditContext.source_commit]).toString().trim(),
  auditContext.source_commit+' '+auditContext.source_parent);
 assert.equal(git(['diff','--name-status','--no-renames',auditContext.source_parent,auditContext.source_commit])
  .toString().trim(),'M\t'+auditContext.path);
 retainedHelperSteps.push(auditContext);
 const packContext={
  path:auditContext.path,source_parent:'8ba82baed963cc7eae6a30ff052d9f80928aba17',
  source_commit:'9e2d154a7b2cee4312fb217d5591fd47464165bc',before:auditContext.after,
  after:{path:auditContext.path,sha256:'cc3a88662ba4a4d28e1dd6e8a0dcebfe6854f8211a1709b120d36ba3f1a7e716',bytes:73402},
 };
 assert.equal(git(['rev-list','--parents','-n','1',packContext.source_commit]).toString().trim(),
  packContext.source_commit+' '+packContext.source_parent);
 assert.equal(git(['diff','--name-status','--no-renames',packContext.source_parent,packContext.source_commit])
  .toString().trim(),'M\t'+packContext.path);
 retainedHelperSteps.push(packContext);
 const sassVerifierContext={
  path:packContext.path,source_parent:'45ef9f0143fd226b1a1ecc7b474fcd55e3802336',
  source_commit:'0a973189c8308b417d8a65b95d4024efc4bd3da3',before:packContext.after,
  after:{path:packContext.path,sha256:'92e0ada26240ab9705cef698f88be9473ab7a13bf258a4d46506ab7a0d81b6de',bytes:73825},
 };
 assert.equal(git(['rev-list','--parents','-n','1',sassVerifierContext.source_commit]).toString().trim(),
  sassVerifierContext.source_commit+' '+sassVerifierContext.source_parent);
 assert.deepEqual(git(['diff','--name-only','--no-renames',sassVerifierContext.source_parent,sassVerifierContext.source_commit])
  .toString().trim().split('\n'),[sassVerifierContext.path,'scripts/retained-selection-metadata-context.mjs']);
 retainedHelperSteps.push(sassVerifierContext);
 const hostedChromiumContext={
  path:sassVerifierContext.path,source_parent:hostedChromium.source_tip,
  source_commit:'a87576566257f18b288facfe9cc92a2479df92df',before:sassVerifierContext.after,
  after:{path:sassVerifierContext.path,sha256:'5c550f46180189fdc194aa33a250a3fbf6d01a099dd764a2fba895830c524a33',bytes:74936},
 };
 assert.equal(git(['rev-list','--parents','-n','1',hostedChromiumContext.source_commit]).toString().trim(),
  hostedChromiumContext.source_commit+' '+hostedChromiumContext.source_parent);
 assert.deepEqual(git(['diff','--name-status','--no-renames',hostedChromiumContext.source_parent,hostedChromiumContext.source_commit])
  .toString().trim().split('\n'),['A\t'+hostedChromiumRef.path,'M\t'+hostedChromiumContext.path]);
 retainedHelperSteps.push(hostedChromiumContext);
 const pnpmBootstrapHelper={path:'scripts/main-pnpm-bootstrap-source.mjs',
  sha256:'a60d9e55b4ebb359fa6dc9f97d5c7de5d024081fa9a989908877f20cbd582258',bytes:3137};
 let bootstrapBefore=hostedChromiumContext.after;
 for(const [parent,commit,helperChange,sha256,bytes] of [
  ['87ac0205e07bfb55a4faafab1ad198aec3aace52','6c43cf266324c7e395a6a8e8ca5b26ad190191b0',
   'A','1a224c4b370923fa03e68ee9b369a59132de2b30cd3473b949151b72874a49bd',75540],
  ['6c43cf266324c7e395a6a8e8ca5b26ad190191b0','c9db77fa11f5f13206d1287d7e3c84a77be70330',
   'M','5991d34d85a88b83ea1516317b05f07ef83c8768de79b80d584c4e9156d10967',75618],
 ]){
  const path=hostedChromiumContext.path;
  assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
  assert.deepEqual(git(['diff','--name-status','--no-renames',parent,commit]).toString().trim().split('\n'),
   [helperChange+'\t'+pnpmBootstrapHelper.path,'M\t'+path]);
  const after={path,sha256,bytes};
  retainedHelperSteps.push({path,source_parent:parent,source_commit:commit,before:bootstrapBefore,after});
  bootstrapBefore=after;
 }
 const releaseIdentityCommit = '1eecd9e28e0c521315aa5146a35f6cb076e006c8';
 const releaseIdentityPath = hostedChromiumContext.path;
 const releaseIdentityParent = 'b9e63606d7e4df87193e4ca71ea108e225413142';
 assert.equal(git(['rev-list','--parents','-n','1',releaseIdentityCommit]).toString().trim(),
  releaseIdentityCommit+' '+releaseIdentityParent);
 assert.equal(git(['diff','--name-status','--no-renames',releaseIdentityParent,releaseIdentityCommit])
  .toString().trim(),'M\t'+releaseIdentityPath);
 retainedHelperSteps.push({path:releaseIdentityPath,source_parent:releaseIdentityParent,
  source_commit:releaseIdentityCommit,before:bootstrapBefore,
  after:{path:releaseIdentityPath,sha256:'69e91a94db1d26791a91f88339292a9208df35a432ed7c6a9ff1809ab25cc39b',bytes:77628}});
 retainedHelperSteps.push({
  'path': 'scripts/retained-current-context-identity.mjs',
  'source_parent': 'e452e6385ec16eb81e133dcf7de4f369448dbe6b',
  'source_commit': 'a7ff310d7c6693b7af06459caabc5695d9689cd7',
  'before': {
    'path': 'scripts/retained-current-context-identity.mjs',
    'sha256': '69e91a94db1d26791a91f88339292a9208df35a432ed7c6a9ff1809ab25cc39b',
    'bytes': 77628
  },
  'after': {
    'path': 'scripts/retained-current-context-identity.mjs',
    'sha256': 'a6ef8354a1f74fc29e6a32eb4aa6c1282b0990cee5572c9abd877e8ff6c3280b',
    'bytes': 78055
  }
});
 const pnpmHelperCommit='c9db77fa11f5f13206d1287d7e3c84a77be70330';
 assert.deepEqual(git(['log','--format=%H','--reverse','87ac0205e07bfb55a4faafab1ad198aec3aace52..HEAD',
  '--',pnpmBootstrapHelper.path]).toString().trim().split('\n'),
  ['6c43cf266324c7e395a6a8e8ca5b26ad190191b0',pnpmHelperCommit]);
 const bootstrapHelperImage=git(['show',pnpmHelperCommit+':'+pnpmBootstrapHelper.path]);
 check(bootstrapHelperImage,pnpmBootstrapHelper);
 assert.ok(equal(physical(pnpmBootstrapHelper.path),bootstrapHelperImage));
 const retainedHelperBlobs=readHistoricalBlobs(git,retainedHelperSteps.flatMap(step=>[
  {commit:step.source_parent,path:step.path},{commit:step.source_commit,path:step.path},
 ]));
 const retainedHelperPrograms=new Map();
 for(const step of retainedHelperSteps){
  const {path,before,after,source_parent:parent,source_commit:commit}=step;
  const old=retainedHelperBlobs.get(parent+':'+path),current=retainedHelperBlobs.get(commit+':'+path);
  check(old,before);
  check(current,after);
  const history=retainedHelperPrograms.get(path)??[];
  if(history.length)assert.deepEqual(history.at(-1).after,before);
  retainedHelperPrograms.set(path,[...history,{...step,old,current}]);
 }
 assert.equal(retainedHelperPrograms.size,7);
 for(const [path,history] of retainedHelperPrograms){
  assert.deepEqual(git(['log','--format=%H','--reverse',retainedHelper.source_base+'..HEAD','--',path])
   .toString().trim().split('\n'),history.map(step=>step.source_commit));
  assert.ok(equal(physical(path),history.at(-1).current),path);
 }
 const currentBatchProgramsRef={path:'compatibility/rc/main-current-retained-and-sass-programs-v1.json',
  sha256:'cee5c8cbb2230aa9a707e575d21ce435585f3110f532103f2b08df0b727a9f0f',bytes:9254};
 const currentBatchRaw=physical(currentBatchProgramsRef.path);
 check(currentBatchRaw,currentBatchProgramsRef);
 const currentBatchPrograms=JSON.parse(currentBatchRaw);
 assert.equal(currentBatchPrograms.schema_version,1);
 assert.equal(currentBatchPrograms.line,'main');
 assert.equal(currentBatchPrograms.role,'current retained review and Sass verifier source continuations');
 assert.equal(currentBatchPrograms.source_only,true);
 assert.equal(currentBatchPrograms.release_admission_granted,false);
 const packedLaunchersRef={path:'compatibility/rc/main-packed-sass-launcher-source-v1.json',
  sha256:'ab7d2b0eef8357c197df42c8b6f8cd515a3d10b57a2bc2d95bbbd253d84ff0b8',bytes:4481};
 const packedLaunchersRaw=physical(packedLaunchersRef.path);
 check(packedLaunchersRaw,packedLaunchersRef);
 const reviewedProgramsRef={path:'compatibility/rc/main-current-rules-js-and-chip-programs-v1.json',
  sha256:'b96025a520f82225eed826b88e33057dd4b71cd47822502f7143c91ff16c83fd',bytes:2829};
 const reviewedProgramsRaw=physical(reviewedProgramsRef.path);
 check(reviewedProgramsRaw,reviewedProgramsRef);
 const chipExecutionRef={path:'compatibility/rc/main-current-chip-lifecycle-execution-source-v1.json',
  sha256:'95d4044075c57dca0809086a48c950c27ae33c29730926f6277a4e60cded522a',bytes:1100};
 const chipExecutionRaw=physical(chipExecutionRef.path);
 check(chipExecutionRaw,chipExecutionRef);
 const [chipStep]=JSON.parse(chipExecutionRaw).steps;
 const [chipUpdate]=chipStep.updates;
 assert.equal(chipUpdate.path,'scripts/upstream-historical-behavior-evidence.mjs');
 const selectPath='scripts/select_program_transition_source_v2.py';
 const selectUpdates=JSON.parse(packedLaunchersRaw).steps.flatMap(({parent,commit,updates})=>
  updates.filter(({path})=>path===selectPath).map(update=>({...update,source_parent:parent,source_commit:commit})));
 assert.equal(selectUpdates.length,1);
 const dialogReaderParent='e7b6696e8dc79df68561699e942cd045ff2d701f';
 const dialogReaderCommit='5da83fb15087bd75d97ce36f8cd79c31b2b89085';
 assert.equal(git(['rev-list','--parents','-n','1',dialogReaderCommit]).toString().trim(),
  dialogReaderCommit+' '+dialogReaderParent);
 const dialogPrograms = [
  ['scripts/retained-current-context-identity.mjs',
   {path:'scripts/retained-current-context-identity.mjs',sha256:'e533105ce25703e575ad6159295b36cb2f303b9a90ea33dac56dacda8cd73d6f',bytes:54439},
   {path:'scripts/retained-current-context-identity.mjs',sha256:'c9ddf22757ec7bd685f86f1ef4891ed05ac8c83852aea296f9fad742e63db18c',bytes:54549}],
  ['scripts/upstream-test-import-cleanup-evidence.mjs',
   {path:'scripts/upstream-test-import-cleanup-evidence.mjs',sha256:'d3fae7499c00e616b4a3724d55a0febc8de452fc25891bf95282ae75a6b41a53',bytes:21813},
   {path:'scripts/upstream-test-import-cleanup-evidence.mjs',sha256:'86f418b0bf1168fbbbbde3413f2a3b8c5635b340b51327f57bbbfd6ff291c4ce',bytes:21875}],
 ].map(([path,before,after]) =>
  ({path,before,after,source_parent:dialogReaderParent,source_commit:dialogReaderCommit}));
 const dialogProductProgram={
  path:'scripts/retained-current-context-identity.mjs',
  before:{path:'scripts/retained-current-context-identity.mjs',sha256:'c9ddf22757ec7bd685f86f1ef4891ed05ac8c83852aea296f9fad742e63db18c',bytes:54549},
  after:{path:'scripts/retained-current-context-identity.mjs',sha256:'cd4a17a7bc62931a5494f1d26fe94973ae953b44a2a7e73e4820466496dde57b',bytes:56180},
  source_parent:'5d65d87382e933b3a89f2e3d6bb7bb619a087d6e',
  source_commit:'83efc1f217a00783d09b5318ecde72184b2db6ee',
 };
 const consolidationPath='scripts/retained-current-consolidation-context.mjs';
 const dialogConsolidationProgram={
  path:consolidationPath,
  before:{path:consolidationPath,sha256:'e4e4afc3d6d46740b87d155d79d7fa35182c3214d691264d0fbb1821eaf99507',bytes:22236},
  after:{path:consolidationPath,sha256:'e201742da7f7b5fae478378a6cf97890261de1a26ff1d581b294fdd721709fd6',bytes:23160},
  source_parent:'5beddf1a0a0dc1a066e2f528972d4d5b023980f3',
  source_commit:'c97b0954ca32b41738835eafb058e888405293df',
 };
 const dialogRetainedValidatorPrograms=[
  ['scripts/retained-validator-program-source.mjs',
   'e1f6c2f802d6f9ca3dbaf8db2352150a316a20646b41cecf9a230dea11147077',22890,
   'd9232e94a602efa4b011b39fa21ebfd3de3dc0d8a5a6297023f8d7391b9c673e',25205],
  ['tests/retained_validator_program_source_probe.mjs',
   'e5e2b9bb37a6e12159ecdcd491890978d6a75099f5e2e7da7f6dfe7e5b0b6772',8951,
   '591ceca2592f9701f17804ad212b94b26b63a787d70b81f346ecd3bc9c8f017e',9354],
  ['tests/test_retained_validator_program_source.py',
   'f21efc59482573b9fb848b36d3e2644860bd4f82399d46cabc14187dda1e7262',1459,
   '47f5a8675a9f7fce6d461be6f4d40b37dcdd6de7174dfe2ea8d55ffacc4fe891',1459],
 ].map(([path,beforeHash,beforeBytes,afterHash,afterBytes])=>({
  path,
  before:{path,sha256:beforeHash,bytes:beforeBytes},
  after:{path,sha256:afterHash,bytes:afterBytes},
  source_parent:'c97b0954ca32b41738835eafb058e888405293df',
  source_commit:'4541b263315c54fc816246d17decc8a8ed567578',
 }));
 const validatorTimeoutPath='tests/test_retained_validator_program_source.py';
 const dialogRetainedValidatorTimeout={
  path:validatorTimeoutPath,
  before:{path:validatorTimeoutPath,sha256:'47f5a8675a9f7fce6d461be6f4d40b37dcdd6de7174dfe2ea8d55ffacc4fe891',bytes:1459},
  after:{path:validatorTimeoutPath,sha256:'657a1a154521eb8acbde885fdb87ca08298d92ca97599c712fac57677b47b4e7',bytes:1459},
  source_parent:'4ffa3db5c086a05fd64dc17c5b6c9e646f305278',
  source_commit:'726c39cbfdb0efa0038e151903cf35b03bf3f845',
 };
 const retainedBuildFramePrograms=[
  {...dialogProductProgram, before:dialogProductProgram.after,
   after:{path:dialogProductProgram.path,sha256:'7656e6642e20561ce8b0f5fe54dcf8deabb0e8ea45821ee49f09b9f80d2e6749',bytes:57745},
   source_parent:'5148dbb65b604581cf80797ed2ae72d7e037de22',
   source_commit:'400fe062af600586b91de8c968abf5fa0c6efe91'},
  {...dialogConsolidationProgram, before:dialogConsolidationProgram.after,
   after:{path:consolidationPath,sha256:'64b01b468ddc13873b8c838da64dab929e3926a2bd33a4b05df8a4afc0bbe8d0',bytes:23356},
   source_parent:'400fe062af600586b91de8c968abf5fa0c6efe91',
   source_commit:'7d3e8cf8e28db15e7f77615996587d1e08be8ef7'},
  {...dialogRetainedValidatorPrograms[0], before:dialogRetainedValidatorPrograms[0].after,
   after:{path:dialogRetainedValidatorPrograms[0].path,sha256:'9fb63c16c192cd8aba867d6ec1901c2e18b5bd5da6f83a9113a4e778a7d2283e',bytes:25631},
   source_parent:'7d3e8cf8e28db15e7f77615996587d1e08be8ef7',
   source_commit:'8aeaf509d61ca6815a8809c4ee1c981e4637d00a'},
 ];
 const dialogSassRef={path:'compatibility/rc/main-current-dialog-historical-sass-readers-v1.json',
  sha256:'eaaf701dd06f1b9c6b3571d3bf03d88248333f945aa90e7845d628349bd82bac',bytes:5790};
 const dialogDensityRef={path:'compatibility/rc/main-current-dialog-density-source-v1.json',
  sha256:'d42010041572081e4ebe0d670f1aad4ff9655ca8f66f8d260e7d871898d77640',bytes:4669};
 const dialogSassRaw=physical(dialogSassRef.path),dialogDensityRaw=physical(dialogDensityRef.path);
 check(dialogSassRaw,dialogSassRef);
 check(dialogDensityRaw,dialogDensityRef);
 const dialogSass=JSON.parse(dialogSassRaw),dialogDensity=JSON.parse(dialogDensityRaw);
 assert.equal(dialogSass.role,'main current Dialog historical Sass tool transitions');
 assert.equal(dialogSass.line,'main');
 assert.equal(dialogSass.source_scope_only,true);
 assert.equal(dialogSass.artifact_or_audit_admission_granted,false);
 assert.equal(dialogDensity.role,'main current Dialog density source histories');
 assert.equal(dialogDensity.line,'main');
 assert.equal(dialogDensity.source_only,true);
 assert.equal(dialogDensity.release_admission_granted,false);
 const dialogSassPaths=new Set(['scripts/current-sass-source.mjs','scripts/current_sass_source.py',
  'scripts/current-sass-spinner-snack-contract.mjs','scripts/current_sass_spinner_snack_admission.py',
  'scripts/historical-contract-repair-source.mjs','scripts/inventory-reference-live-source-epoch.mjs',
  'scripts/inventory-reference-proposal.mjs','scripts/select-dialog-finite-source-v8.mjs',
  'scripts/select_dialog_finite_source_successor_v8.py']);
 const dialogSassPrograms=dialogSass.steps.flatMap(({parent,commit,updates})=>
  updates.filter(row=>dialogSassPaths.has(row.path)).map(row=>({...row,source_parent:parent,source_commit:commit})));
 assert.equal(dialogSassPrograms.length,dialogSassPaths.size);
 const dialogDensityPrograms=dialogDensity.steps.flatMap(({parent,commit,updates})=>
  updates.map(row=>({...row,source_parent:parent,source_commit:commit})));
 const inertSassRef={path:'compatibility/rc/main-current-dialog-inert-sass-programs-v1.json',
  sha256:'5175a7c8b479e4f65eca5e560d4aef81b024658cc75f5aca3678b92e0722b459',bytes:11468};
 const inertSassRaw=physical(inertSassRef.path);
 check(inertSassRaw,inertSassRef);
 const inertSass=JSON.parse(inertSassRaw);
 assert.equal(inertSass.schema_version,1);
 assert.equal(inertSass.role,'main current inert Dialog Sass verifier transitions');
 assert.equal(inertSass.line,'main');
 assert.equal(inertSass.source_scope_only,true);
 assert.equal(inertSass.artifact_or_audit_admission_granted,false);
 const densityPaths=new Set(dialogDensityPrograms.map(row=>row.path));
 const inertSassPrograms=inertSass.steps.flatMap(({parent,commit,updates})=>
  updates.filter(row=>dialogSassPaths.has(row.path)||densityPaths.has(row.path))
   .map(row=>({...row,source_parent:parent,source_commit:commit})));
 assert.equal(inertSassPrograms.length,13);
 const activeProgramSteps=new Map();
 const chipProgram={...chipUpdate,source_parent:chipStep.parent,source_commit:chipStep.commit};
 const namedHistoricalRef={path:'compatibility/rc/main-current-historical-runtime-readers-v1.json',
  sha256:'8973aaf89c46c46f789dd1d90f9cabf89de63a7c2331e7943a95189145eaeae4',bytes:3431};
 const namedHistoricalRaw=physical(namedHistoricalRef.path);
 check(namedHistoricalRaw,namedHistoricalRef);
 const namedHistoricalPacket=JSON.parse(namedHistoricalRaw);
 assert.equal(namedHistoricalPacket.role,'main current named historical review source inventory transition');
 assert.equal(namedHistoricalPacket.line,'main');
 assert.equal(namedHistoricalPacket.source_scope_only,true);
 const [namedHistoricalStep]=namedHistoricalPacket.steps;
 const [namedHistoricalUpdate]=namedHistoricalStep.updates;
 assert.equal(namedHistoricalStep.updates.length,1);
 assert.equal(namedHistoricalUpdate.path,chipProgram.path);
 assert.deepEqual(namedHistoricalUpdate.before,chipProgram.after);
 git(['merge-base','--is-ancestor',chipStep.commit,namedHistoricalStep.parent]);
 const namedHistoricalProgram={...namedHistoricalUpdate,
  source_parent:namedHistoricalStep.parent,source_commit:namedHistoricalStep.commit};
 const retainedAuditRef={path:'compatibility/rc/main-current-retained-audit-proofs-source-v1.json',
  sha256:'e7f25929289aaa73c02e68fe269da891502ab322978ffdc4c2f16d1684492b02',bytes:3915};
 const retainedAuditRaw=physical(retainedAuditRef.path);
 check(retainedAuditRaw,retainedAuditRef);
 const retainedAudit=JSON.parse(retainedAuditRaw);
 assert.equal(retainedAudit.role,'main retained upstream proof source bindings');
 assert.equal(retainedAudit.line,'main');
 const retainedHistoricalStep=retainedAudit.steps[1];
 const retainedHistoricalUpdate=retainedHistoricalStep.updates.find(row=>row.path===chipProgram.path);
 assert.deepEqual(retainedHistoricalUpdate.before,namedHistoricalUpdate.after);
 const retainedHistoricalProgram={...retainedHistoricalUpdate,
  source_parent:retainedHistoricalStep.parent,source_commit:retainedHistoricalStep.commit};
 const lazyMenuHistoricalProgram=lazyMenuSourceTransition({physical,git},chipProgram.path);
 assert.deepEqual(lazyMenuHistoricalProgram.before,retainedHistoricalProgram.after);
 const selectReviewRef={path:'compatibility/rc/main-current-select-retained-source-review-v1.json',
  sha256:'64246d9d51ad46174c68eaae5d5b4d1f789feabb4d963f017dcdf7fc113e718e',bytes:11642};
 const selectSassRef={path:'compatibility/rc/main-current-select-sass-integration-source-v1.json',
  sha256:'16306654e98872895e8ceeb1cf662ef3866daef0b50507c1084588b87dcc7fd1',bytes:5957};
 const selectGateRef={path:'compatibility/rc/main-current-select-sass-gate-readers-v1.json',
  sha256:'3b189de9aa45db91352c4427270f09f518fc728fdcd92e7dfed4ea325d1e8066',bytes:6436};
 const liveAuditGuardRef={path:'compatibility/rc/main-current-live-audit-select-guard-v1.json',
  sha256:'70e9cd9c3faf86865d1835636b88e22e4bdd1c3138861fb73c2c58c33c9abc37',bytes:1114};
 const selectReviewPrograms=[...currentBatchPrograms.updates,...selectUpdates,chipProgram,namedHistoricalProgram,
  retainedHistoricalProgram,lazyMenuHistoricalProgram,...dialogPrograms,dialogProductProgram,
  dialogConsolidationProgram,...dialogRetainedValidatorPrograms,dialogRetainedValidatorTimeout,...retainedBuildFramePrograms,...dialogSassPrograms,
  ...dialogDensityPrograms,...inertSassPrograms];
 const ownedProgramPaths=new Set(selectReviewPrograms.map(row=>row.path));
 for(const [ref,role] of [[selectReviewRef,'main current Select retained source reviews'],
  [selectSassRef,'main current Select Sass integration source'],
  [selectGateRef,'main current Select control and card Sass gate readers'],
  [liveAuditGuardRef,'main live audit Select inventory guard source transition']]){
  const raw=physical(ref.path);
  check(raw,ref);
  const packet=JSON.parse(raw);
  assert.equal(packet.schema_version,1);
  assert.equal(packet.role,role);
  assert.equal(packet.line,'main');
  assert.equal(packet.source_scope_only,true);
  assert.equal(packet.artifact_or_audit_admission_granted,false);
  for(const {parent,commit,updates} of packet.steps){
   for(const row of updates.filter(row=>ownedProgramPaths.has(row.path))){
    selectReviewPrograms.push({...row,source_parent:parent,source_commit:commit});
   }
  }
 }
 const menuContextPath='scripts/retained-current-context-identity.mjs';
 const menuContextBefore=selectReviewPrograms.findLast(row=>row.path===menuContextPath).after;
 selectReviewPrograms.push({
  path:menuContextPath,
  source_parent:'1bd478f0932ab1d458016445f51a8ace08dfb761',
  source_commit:'cebb19883a0ad94bcce088b7c725daebe5c0352b',
  before:menuContextBefore,
  after:{path:menuContextPath,sha256:'297cb3ca6331f49909cc990881824a6e6072b083444be3bc62c7953eedb5af18',bytes:60752},
 });
 const menuCanonicalRef={path:'compatibility/rc/main-lazy-menu-canonical-readers-v1.json',
  sha256:'90df3bf396b0e4e75be4ac3e52d3205be9cc1f6bea80434c70d049f4c91497b6',bytes:4428};
 const menuCanonicalRaw=physical(menuCanonicalRef.path);
 check(menuCanonicalRaw,menuCanonicalRef);
 const menuCanonical=JSON.parse(menuCanonicalRaw);
 assert.equal(menuCanonical.schema_version,1);
 assert.equal(menuCanonical.line,'main');
 assert.equal(menuCanonical.role,'Current inventory readers for the restored lazy Menu case');
 assert.equal(menuCanonical.source_scope_only,true);
 assert.equal(menuCanonical.artifact_or_audit_admission_granted,false);
 const menuBidiPath='scripts/prepare-bidi-physical-epoch.mjs';
 const motionBidiStep={parent:'1d85d401e68fa05fe1882d7167ea7dc08ac306b3',commit:'87b78ea58d469d1b81e7c95f661c53780e444d94',
   before:{path:menuBidiPath,sha256:'772c25e491eb9090984b4fc3170cdc459ec175b91937ae11aa0300aeeaa6d82d',bytes:17034},
   after:{path:menuBidiPath,sha256:'b1f771b96b44e5989cbf0d87601fac48ae04076735c5f70c9700ec0a83df8433',bytes:17969}};
 const [menuBidiProgram]=menuCanonical.programs.filter(step=>step.path===menuBidiPath);
 assert.equal(menuBidiProgram.source_commit,'4074443132c7b6b99f6588719379ac94db1398ba');
 assert.equal(menuCanonical.programs.length,7);
 selectReviewPrograms.push(...menuCanonical.programs.filter(step=>step.path!==menuBidiPath));
 const typedMenuRef={path:'compatibility/rc/main-lazy-menu-typed-audit-readers-v1.json',sha256:'eefd0874f8d1cfcd315b58601e90ecd1db068d33b90de42f99d2a3aae544ebaf',bytes:3251};
 const typedMenuRaw=physical(typedMenuRef.path);
 check(typedMenuRaw,typedMenuRef);
 const typedMenu=JSON.parse(typedMenuRaw);
 assert.equal(typedMenu.schema_version,1);
 assert.equal(typedMenu.line,'main');
 assert.equal(typedMenu.role,'Main retained build and test scope reader updates');
 assert.equal(typedMenu.source_scope_only,true);
 assert.equal(typedMenu.artifact_or_audit_admission_granted,false);
 assert.deepEqual(typedMenu.programs.map(step=>step.path),[
  'scripts/retained-current-build-context.mjs','scripts/upstream-test-import-cleanup-evidence.mjs',
  'scripts/upstream-bazel-build-scope.mjs','scripts/retained-current-consolidation-context.mjs',
  'scripts/retained-validator-program-source.mjs',
 ]);
 selectReviewPrograms.push(...typedMenu.programs);
 for(const [path,parent,commit,sha256,bytes] of [
  ['scripts/retained-current-consolidation-context.mjs',
   '23fe4b4f9bb6d46b3f90a7b76220fe8042b63bcc','9af1fb6474943709f51fda0038d1782f897cd89b',
   '04b8a9c9632b0637b2e013770eb1fbb83da04f01c0a499662f9cdf51fbaa89d1',24813],
  ['scripts/retained-validator-program-source.mjs',
   '9af1fb6474943709f51fda0038d1782f897cd89b','84aa71c2d3c9d45c3756af468c897f5ac01d9482',
   'ed34662cdfe53705358f490f5bbe8d7b47d5f2b5dbcd90afdd3d370a24acead4',28540],
  ['scripts/retained-current-consolidation-context.mjs',
   '9ccfe8a22cb29e3ba9e62ffa481fff6c8403fd1e','3a36c33aaed1f882bf236c163ab1a94d4db665a1',
   '6d8b81502fa99a02e195df3c7fe7b7107eaf715f23b442b843463cf44c58715a',25004],
  ['scripts/retained-validator-program-source.mjs',
   '3a36c33aaed1f882bf236c163ab1a94d4db665a1','e752f834f9ae0c1dd9e56279678c79ed90b4ba47',
   '119e92fa111ca3d896f628469af77b7bf6de58ab96df5b8c604705820c24bf5e',28966],
  ['scripts/retained-current-consolidation-context.mjs',
   '681c28ad6620f969314a8b8f23770dd63ab43fa2','d01f1ab8016844253173bdb2e69d7f5883c250f6',
   '02ba6161118b09d52232cbfbec46f12185e8456ce29cc22cf6caeeaf2194893d',25195],
  ['scripts/retained-validator-program-source.mjs',
   'd01f1ab8016844253173bdb2e69d7f5883c250f6','8a5fd988204ecca5e2fd73fb20f9e68934b19ee8',
   'd8c7039b8bb1c15b3f22b2b043d44928df6486980edaf49244051ef9d7b55101',29392],
  ['scripts/retained-current-consolidation-context.mjs',
   '467a524542d45519100b9d0629e0823cb60dbf3c','d8e63356d7d8ca65d954b2c0bba654ac6eb9b932',
   '10a7b07cff49e035e118eee72297ca58f7e39d9e1d1dddebb2bb7a8cf22d9ff9',25386],
  ['scripts/retained-validator-program-source.mjs',
   'd8e63356d7d8ca65d954b2c0bba654ac6eb9b932','384d4870aa3c5da6d29243889942109c0d819143',
   'f319955aa9d1520d8ec1c1138b38c9966a68f0672873534394c46dafb1211748',29818],
  ['scripts/retained-current-consolidation-context.mjs',
   'fc7b650eeb107f8ea0d1841a4a287f87f7b3d92e','05eaf2674a30071e2a9504c866023ce808d48a09',
   '5b2910c5c0a2b0a98d848baf4959966623ba3ca09deb183b47f4d73330850b75',25577],
  ['scripts/retained-validator-program-source.mjs',
   '05eaf2674a30071e2a9504c866023ce808d48a09','7c92eb017917d8e3989ceb1ab94c94312f1010a2',
   'ab8686d05c8cb630f9f13c6a0d4932d5853e4da398482014b6f10aac8a121e28',30244],
  ['scripts/retained-current-consolidation-context.mjs',
   '9e2d154a7b2cee4312fb217d5591fd47464165bc','9c47acacb9278630a1d622977ac237640c63f655',
   '81a6e756a61b5ce46a76a5836cd3926cd4b1fbf8407b8091c7f55c54eedfb057',25768],
  ['scripts/retained-validator-program-source.mjs',
   '9c47acacb9278630a1d622977ac237640c63f655','b405f741a4db6500429f316dce9a4407cda1f587',
   'a6cbf28e689076c74f8efb4fbda461274c3b98fe4405a431fc3b072ee356f0be',30670],
  ['scripts/retained-current-consolidation-context.mjs',
   '0a973189c8308b417d8a65b95d4024efc4bd3da3','329aef4630019414546a4a3733860691dd9dcdbf',
   'fc19ec28b5e23f5d449a4f58729063c1aa3fde00d9f2ca273b60d9792560123e',25959],
  ['scripts/retained-validator-program-source.mjs',
   '329aef4630019414546a4a3733860691dd9dcdbf','57b8182b8bf7601dfb901ac4904f6fb51448da3f',
   'f56aa587f769077654148e9703d3131fb1e0d683aa54b5360c8b30f9974cc244',31096],
  ['scripts/retained-current-consolidation-context.mjs',
   '95f93924fb2c33c03fdd48a520c1c7693e4c5e15','9e96b417379b8b7e5b661815cf3738c0cbe6e287',
   'fa47c808e2006ad2c86b27b3310a3556b8bd8cf6a5c9a88384d57127e8ca8d6f',26150],
  ['scripts/retained-validator-program-source.mjs',
   '9e96b417379b8b7e5b661815cf3738c0cbe6e287','fc797a9e5f35aa41d2e5b3eafca45ac93f662f38',
   '0d093d176bceeb625c6e649861cf62d0e3c81cc234087a472db7cf6346510d3f',31522],
  ['scripts/retained-current-consolidation-context.mjs',
   'c9db77fa11f5f13206d1287d7e3c84a77be70330','d3e92fc3b9d592432ea7359680b26178bd6a01bd',
   '320dbf64c5b553a473542474c50ab2aee9a36f8b4a3a9b27f938fe8c462f84db',26532],
  ['scripts/retained-validator-program-source.mjs',
   'f0f17c12e3cc887e8f5a8bddc819e77e8eb46622','da0a5b2381c2d8043cc698bba9f93a18afd01699',
   '6f660a7a4a040ffc8dd0b801bd51fb4e20062e5988289c24d51068d3281f1b20',33135],
  ['scripts/retained-validator-program-source.mjs',
   'da0a5b2381c2d8043cc698bba9f93a18afd01699','72f1fc83f1c31f66dba1ed40dd2769fed2c7052e',
   '1c49a817bf83ff7d2ac47ed804e8138f47fea778732d0b4d6bfe9edc24c388ca',33714],
  ['scripts/retained-validator-program-source.mjs',
   '86220b4040a6df1af16dbbea2fe0bcdcb09ca652','767338069ad333274b4337ae88d739febeb45a6c',
   '89d4ce707c093ff25ec068e22d9148dbabdb2071a37fecd4a30d05023697a581',33926],
  ['scripts/retained-validator-program-source.mjs',
   '7320fb0795214c7a4078d0796cdff4b9b278b0e1','f5322c8aff8a21504a250dc6b5ae2851f2d3ef91',
   'ca939937ea8eb00a466ff32e1a4bc6ddf805b7fa6dd8002981261a0b8b5de949',34138],
  ['scripts/retained-current-consolidation-context.mjs',
   '1eecd9e28e0c521315aa5146a35f6cb076e006c8','5bd32448d97e4c33e759e3598440f15dfba9791d',
   'db92f74c958ca252b9196ceee81fa3e40b04e5c15c560413735fe93e5f3f3965',26723],
 ]){
  const changed=git(['diff','--name-status','--no-renames',parent,commit]).toString().trim().split('\n');
  assert.deepEqual(changed,commit==='329aef4630019414546a4a3733860691dd9dcdbf'?
   ['M\t'+path,'M\tscripts/retained-landscape-program-source.mjs']:['M\t'+path]);
  selectReviewPrograms.push({path,source_parent:parent,source_commit:commit,
   before:selectReviewPrograms.findLast(step=>step.path===path).after,after:{path,sha256,bytes}});
 }
 const sassMenuRef={path:'compatibility/rc/main-lazy-menu-sass-verifier-readers-v1.json',
  sha256:'24dfc50fc942f7a2a40e52862a9fd8dd7a47842ca81a01d36e82b99210937d06',bytes:9166};
 const sassMenuRaw=physical(sassMenuRef.path);
 check(sassMenuRaw,sassMenuRef);
 const sassMenu=JSON.parse(sassMenuRaw);
 assert.equal(sassMenu.schema_version,1);
 assert.equal(sassMenu.line,'main');
 assert.equal(sassMenu.role,'Current Sass verifier readers for the restored lazy Menu case');
 assert.equal(sassMenu.source_scope_only,true);
 assert.equal(sassMenu.artifact_or_audit_admission_granted,false);
 assert.equal(sassMenu.programs.length,15);
 const sassGatePaths=new Set(['scripts/sass-ordinary-control-gate.mjs','scripts/sass_ordinary_control_gate.py',
  'scripts/sass-private-card-gate.mjs','scripts/sass_private_card_gate.py']);
 for(const step of sassMenu.programs){
  assert.ok(ownedProgramPaths.has(step.path)||sassGatePaths.has(step.path),step.path);
 }
 selectReviewPrograms.push(...sassMenu.programs);
 selectReviewPrograms.push(...retainedHelperPrograms.get(menuContextPath));
 const lifecycleRef = {"path": "compatibility/rc/main-lifecycle-source-readers-v1.json", "sha256": "58db1b6ed81f4604419b1825952b80d6ff80dcfb81a2c16fc2c22ee7b8184d00", "bytes": 6061};
 const lifecycleRaw = physical(lifecycleRef.path);
 check(lifecycleRaw, lifecycleRef);
 const lifecycle = JSON.parse(lifecycleRaw);
 assert.equal(lifecycle.line, 'main');
 assert.equal(lifecycle.source_scope_only, true);
 assert.equal(lifecycle.artifact_or_audit_admission_granted, false);
 // This reader owns only the histories already present in its review.
 const selectedPrograms = new Set(selectReviewPrograms.map(step => step.path));
 selectReviewPrograms.push(...lifecycle.programs.filter(step => selectedPrograms.has(step.path)));
 const themeReaderRef = {"path": "compatibility/rc/main-lifecycle-theme-readers-v1.json", "sha256": "7d26fafdeeb48ccb16ba818727319407a8f8d5233dbd885db326f84fc364f040", "bytes": 3146};
 const themeReaderRaw = physical(themeReaderRef.path);
 check(themeReaderRaw, themeReaderRef);
 const themeReaders = JSON.parse(themeReaderRaw);
 assert.equal(themeReaders.line, 'main');
 assert.equal(themeReaders.source_scope_only, true);
 assert.equal(themeReaders.artifact_or_audit_admission_granted, false);
 selectReviewPrograms.push(...themeReaders.programs.filter(step => selectedPrograms.has(step.path)));
 const densityReaderRef = {"path": "compatibility/rc/main-lifecycle-density-readers-v1.json", "sha256": "935c92539c530e60245e7cc478546faed04299897dba5ac34e4e64c27f005ba8", "bytes": 7294};
 const densityReaderRaw = physical(densityReaderRef.path);
 check(densityReaderRaw, densityReaderRef);
 const densityReaders = JSON.parse(densityReaderRaw);
 assert.equal(densityReaders.line, 'main');
 assert.equal(densityReaders.source_scope_only, true);
 assert.equal(densityReaders.artifact_or_audit_admission_granted, false);
 selectReviewPrograms.push(...densityReaders.programs.filter(step => selectedPrograms.has(step.path)));
 const roleReadersRef = {
  'path': 'compatibility/rc/main-ordinary-role-readers-v1.json',
  'sha256': 'e6b5fb406693756f823c6e15770f08da90c4004d25a95adc06451d90cb69e430',
  'bytes': 18064
};
 const roleReadersRaw = physical(roleReadersRef.path);
 check(roleReadersRaw,roleReadersRef);
 const roleReaders = JSON.parse(roleReadersRaw);
 assert.equal(roleReaders.line,'main');
 assert.equal(roleReaders.source_scope_only,true);
 assert.equal(roleReaders.artifact_or_audit_admission_granted,false);
 selectReviewPrograms.push(...roleReaders.programs.filter(step => selectedPrograms.has(step.path)));
 const programBlobs = readHistoricalBlobs(git, selectReviewPrograms.flatMap(step => [
  {commit: step.source_parent, path: step.path},
  {commit: step.source_commit, path: step.path},
 ]));
 for(const step of selectReviewPrograms){
  const {path,source_parent:parent,source_commit:commit,before,after}=step;
  assert.equal(before.path,path);
  assert.equal(after.path,path);
  assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
  git(['merge-base','--is-ancestor',commit,'HEAD']);
  const old=programBlobs.get(`${parent}:${path}`),current=programBlobs.get(`${commit}:${path}`);
  check(old,before);
  check(current,after);
  const history=activeProgramSteps.get(path)??[];
  if(history.length)assert.deepEqual(history.at(-1).after,before);
  activeProgramSteps.set(path,[...history,{...step,old,current}]);
 }
 for(const [path,steps] of activeProgramSteps){
  assert.deepEqual(git(['log','--format=%H','--reverse',steps[0].source_parent+'..HEAD','--',path])
   .toString().trim().split('\n'),steps.map(step=>step.source_commit));
  assert.ok(equal(physical(path),steps.at(-1).current));
 }
 const compareProgram=path=>activeProgramSteps.get(path)?.[0].old??physical(path);
 const bidiRaw=physical(BIDI_CONTINUATION.path);check(bidiRaw,BIDI_CONTINUATION);const bidi=JSON.parse(bidiRaw);
 assert.equal(bidi.schema_version,1);assert.equal(bidi.role,'main-bidi-current-inventory-source-routing');assert.deepEqual(bidi.previous_packet,COLD_CONTINUATION);assert.equal(bidi.source_scope_only,true);assert.equal(bidi.historical_programs_executed,false);assert.equal(bidi.historical_packets_rewritten,false);assert.equal(bidi.artifact_or_audit_admission_granted,false);assert.equal(bidi.g11_claim,'not-passed');assert.match(bidi.source_parent,/^[0-9a-f]{40}$/);assert.match(bidi.source_commit,/^[0-9a-f]{40}$/);assert.equal(git(['rev-list','--parents','-n','1',bidi.source_commit]).toString().trim(),bidi.source_commit+' '+bidi.source_parent);git(['merge-base','--is-ancestor',bidi.source_commit,'HEAD']);
 assert.deepEqual(bidi.updates.map(x=>x.path),['scripts/check-upstream-audit-disposition.mjs','scripts/authored-use-inventory.mjs']);assert.deepEqual(bidi.updates.map(x=>x.edits.length),[2,3]);const bidiImages=new Map();
 for(const update of bidi.updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=git(['show',bidi.source_parent+':'+update.path]),committed=git(['show',bidi.source_commit+':'+update.path]);check(before,update.before);check(committed,update.after);let offset=0,parts=[];for(const e of update.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=offset);const old=Buffer.from(e.before);assert.ok(before.subarray(e.offset,e.offset+old.length).equals(old));parts.push(before.subarray(offset,e.offset),Buffer.from(e.after));offset=e.offset+old.length;}parts.push(before.subarray(offset));assert.ok(Buffer.concat(parts).equals(committed));bidiImages.set(update.path,{update,before,after:committed});}
 assert.equal(bidi.roster.before.path,'compatibility/f10/authored-dependency-dispositions.json');assert.equal(bidi.roster.after.path,bidi.roster.before.path);const rosterBefore=git(['show',bidi.source_parent+':'+bidi.roster.before.path]),rosterAfter=git(['show',bidi.source_commit+':'+bidi.roster.after.path]);check(rosterBefore,bidi.roster.before);check(rosterAfter,bidi.roster.after);const a=JSON.parse(rosterBefore),b=JSON.parse(rosterAfter);assert.equal(a.symbol_uses.length,1736);assert.equal(b.symbol_uses.length,1736);const changed=[];for(let n=0;n<a.symbol_uses.length;n++){const old=a.symbol_uses[n],now=b.symbol_uses[n];if(JSON.stringify(old)===JSON.stringify(now))continue;const normalized={...now,source_review:old.source_review};assert.deepEqual(normalized,old);assert.equal(old.module,'@angular/cdk/bidi');assert.equal(old.symbol,'BidiModule');assert.deepEqual(old.source_review,{path:'compatibility/f10/authored-use-reviews/public-bidi-module-boundary.json',sha256:'63b2265f6296d54dec0d8f7d76aedece8821348682a46e86158acdce9fe297fc'});assert.deepEqual(now.source_review,{path:'compatibility/f10/authored-use-reviews/frozen-public-bidi-retired-source-v1.json',sha256:'7a2f68a993197d6df546f1007d81c6fa0baeb65b5d8872a407ae5c6c9ad0be4b'});changed.push([old.file,old.module,old.symbol]);}assert.equal(changed.length,23);assert.deepEqual(changed,bidi.roster.changed_keys);assert.equal(new Set(changed.map(x=>JSON.stringify(x))).size,23);assert.deepEqual({...b,symbol_uses:a.symbol_uses},a);
 // Authenticate the one reviewed radio source-review successor without altering the Bidi frame.
 const radioCommit='69f3b50c4f2352a9cf886023c9d8f9384dac75d7',radioParent='0babfed50b9462daf46eee855082beefc653e37a';assert.equal(git(['rev-list','--parents','-n','1',radioCommit]).toString().trim(),radioCommit+' '+radioParent);git(['merge-base','--is-ancestor',radioCommit,'HEAD']);const radioBefore=git(['show',radioParent+':'+bidi.roster.after.path]),radioAfter=git(['show',radioCommit+':'+bidi.roster.after.path]);assert.ok(radioBefore.equals(rosterAfter));const radioRoster={path:bidi.roster.after.path,sha256:'b68685f4754d323af1b8c9b8c74d29434d195ee3605f16744511069229156f43',bytes:3072157};check(radioAfter,radioRoster);const ra=JSON.parse(radioBefore),rb=JSON.parse(radioAfter),radioChanged=[];assert.equal(ra.symbol_uses.length,1736);assert.equal(rb.symbol_uses.length,1736);for(let n=0;n<ra.symbol_uses.length;n++){const old=ra.symbol_uses[n],now=rb.symbol_uses[n];if(JSON.stringify(old)===JSON.stringify(now))continue;assert.deepEqual([old.file,old.module,old.symbol],['legacy-radio/internal/radio-base.ts','@angular/cdk/a11y','FocusOrigin']);assert.deepEqual({...now,source_review:old.source_review},old);assert.deepEqual(old.source_review,{path:'compatibility/f10/authored-use-reviews/radio-boundary-main-28-v3.json',sha256:'cb471605d8fcd578624cbde36cd308f701c9acb49226b4ea7c7e3fbccb5d3244'});assert.deepEqual(now.source_review,{path:'compatibility/f10/authored-use-reviews/radio-focus-origin-current-source-v1.json',sha256:'fa16cd9637a3e63c0f61631345a61d0343ac22ef5f81e387f9a0689629bd1827',bytes:59645});radioChanged.push(n);}assert.equal(radioChanged.length,1);assert.deepEqual({...rb,symbol_uses:ra.symbol_uses},ra);
 const frozen38Ref={path:'compatibility/rc/current-inventory-frozen-38-roster-source-v1.json',sha256:'1cf2e05a023f7a1cf64197ac0bde843556aae1c5ffd80c48e458b891026f5a66',bytes:5610},frozen38Raw=physical(frozen38Ref.path);check(frozen38Raw,frozen38Ref);const frozen38=JSON.parse(frozen38Raw);assert.equal(frozen38.schema_version,1);assert.equal(frozen38.role,'current-inventory-frozen-38-roster-source-successor');assert.equal(frozen38.source_parent,'5b6aa9a1dba79b52d63c712c261aa5914bba2f2a');assert.equal(frozen38.source_commit,'fdef9be37d516b922efc5301c8f16d0e456f4d48');assert.equal(frozen38.source_only,true);assert.equal(frozen38.historical_programs_executed,false);assert.equal(frozen38.artifact_or_audit_admission_granted,false);assert.equal(frozen38.g11_claim,'not-passed');assert.equal(git(['rev-list','--parents','-n','1',frozen38.source_commit]).toString().trim(),frozen38.source_commit+' '+frozen38.source_parent);git(['merge-base','--is-ancestor',frozen38.source_commit,'HEAD']);assert.deepEqual(frozen38.before,radioRoster);const frozen38Before=git(['show',frozen38.source_parent+':'+frozen38.before.path]),frozen38After=git(['show',frozen38.source_commit+':'+frozen38.after.path]);check(frozen38Before,frozen38.before);check(frozen38After,frozen38.after);assert.ok(frozen38Before.equals(radioAfter));const fa=JSON.parse(frozen38Before),fb=JSON.parse(frozen38After),fkeys=[];assert.equal(fa.symbol_uses.length,1736);assert.equal(fb.symbol_uses.length,1736);for(let i=0;i<1736;i++){const old=fa.symbol_uses[i],now=fb.symbol_uses[i];if(JSON.stringify(old)===JSON.stringify(now))continue;assert.deepEqual({...now,source_review:old.source_review},old);fkeys.push([old.file,old.module,old.symbol]);}assert.equal(fkeys.length,38);assert.deepEqual(fkeys,frozen38.changed_keys);assert.equal(new Set(fkeys.map(x=>JSON.stringify(x))).size,38);assert.deepEqual({...fb,symbol_uses:fa.symbol_uses},fa);assert.equal(frozen38.support.length,4);for(const ref of frozen38.support){const committed=git(['show',frozen38.source_commit+':'+ref.path]);check(committed,ref);assert.ok(physical(ref.path).equals(committed));}
 // Continue the historical roster through each actual, reviewed source change.
 const rosterSuccessorRef={path:'compatibility/rc/current-inventory-frozen-roster-seven-commit-successor-v1.json',sha256:'1955253c2541d4932c82bac9f523edcb5e46f9497ff68e8673b9afa5669dca8a',bytes:207780};
 const rosterSuccessorRaw=physical(rosterSuccessorRef.path);check(rosterSuccessorRaw,rosterSuccessorRef);const rosterSuccessor=JSON.parse(rosterSuccessorRaw);
 assert.equal(rosterSuccessor.schema_version,1);assert.equal(rosterSuccessor.role,'current-inventory-frozen-roster-seven-commit-successor');assert.equal(rosterSuccessor.source_only,true);assert.equal(rosterSuccessor.historical_programs_executed,false);assert.equal(rosterSuccessor.historical_packets_rewritten,false);assert.equal(rosterSuccessor.artifact_or_audit_admission_granted,false);assert.equal(rosterSuccessor.g11_claim,'not-passed');assert.equal(rosterSuccessor.base_commit,frozen38.source_commit);
 const rosterCommits=['f689fec16f012cac75909849d957390c438efc27','5699d6e556b2f248f80eae9460d41fd24d0fc371','146d450a4a5595553e6da482e992672ed195955e','d05eb8aab47bf67a3f8c2e42e81fafa00bd06c22','9a7886cc656664eea4e9e4d611715b42a9bea314','011db05858d10a4f9725b4ad8f9fbe148b90ed52','1be59db586c17b30d1953dbd081f39a0559b7911'];
 assert.deepEqual(rosterSuccessor.transitions.map(x=>x.source_commit),rosterCommits);assert.deepEqual(rosterSuccessor.transitions.map(x=>x.rows.length),[200,5,11,6,8,23,11]);assert.deepEqual(git(['log','--format=%H','--reverse',frozen38.source_commit+'..'+rosterCommits.at(-1),'--',frozen38.after.path]).toString().trim().split('\n'),rosterCommits);
 let latestRoster=frozen38After;const rosterSupport=new Map();
 for(const transition of rosterSuccessor.transitions){
  assert.equal(git(['rev-list','--parents','-n','1',transition.source_commit]).toString().trim(),transition.source_commit+' '+transition.source_parent);git(['merge-base','--is-ancestor',transition.source_commit,'HEAD']);assert.equal(transition.before.path,frozen38.after.path);assert.equal(transition.after.path,frozen38.after.path);
  const before=git(['show',transition.source_parent+':'+transition.before.path]),after=git(['show',transition.source_commit+':'+transition.after.path]);check(before,transition.before);check(after,transition.after);assert.ok(before.equals(latestRoster));const old=JSON.parse(before),now=JSON.parse(after);assert.equal(old.symbol_uses.length,1736);assert.equal(now.symbol_uses.length,1736);assert.deepEqual({...now,symbol_uses:old.symbol_uses},old);
  const supports=new Map();for(const ref of transition.support){assert.equal(supports.has(ref.path),false);const committed=git(['show',transition.source_commit+':'+ref.path]);check(committed,ref);assert.ok(physical(ref.path).equals(committed));const proof=JSON.parse(committed);assert.equal(proof.status,'reviewed');supports.set(ref.path,{ref,proof});const previous=rosterSupport.get(ref.path);if(previous)assert.deepEqual(previous,ref);else rosterSupport.set(ref.path,ref);}
  let cursor=0;const sourceImages=new Map();for(let i=0;i<1736;i++){const a=old.symbol_uses[i],b=now.symbol_uses[i];if(JSON.stringify(a)===JSON.stringify(b))continue;const row=transition.rows[cursor++];assert.equal(row.index,i);assert.deepEqual(row.key,[a.file,a.module,a.symbol]);assert.deepEqual(row.before_review,a.source_review);assert.deepEqual(row.after_review,b.source_review);const normalized={...b,source_review:a.source_review};if(Object.hasOwn(row,'after_history')){assert.deepEqual(row.before_history,a.source_review_history??null);assert.deepEqual(row.after_history,b.source_review_history);if(Object.hasOwn(a,'source_review_history'))normalized.source_review_history=a.source_review_history;else delete normalized.source_review_history;assert.deepEqual(b.source_review_history.at(-1).prior_source_review,a.source_review);assert.deepEqual(b.source_review_history.slice(0,-1),a.source_review_history??[]);}assert.deepEqual(normalized,a);
   const support=supports.get(b.source_review.path);assert.ok(support);assert.equal(b.source_review.sha256,support.ref.sha256);if(Object.hasOwn(b.source_review,'bytes'))assert.equal(b.source_review.bytes,support.ref.bytes);const matches=support.proof.reviews.filter(r=>r.file===a.file&&r.module===a.module&&r.symbol===a.symbol);assert.equal(matches.length,1);assert.ok(typeof matches[0].decision==='string'&&matches[0].decision.length>0);const sourcePath='projects/ngx-material-legacy/'+a.file;if(!sourceImages.has(sourcePath))sourceImages.set(sourcePath,git(['show',transition.source_commit+':'+sourcePath]));assert.equal(hash(sourceImages.get(sourcePath)),matches[0].candidate_source_sha256);
  }assert.equal(cursor,transition.rows.length);latestRoster=after;
 }
 // Additional finite current metadata commits are validated below, preserving
 // the seven historical images and every row's original membership.
 const f9Raw=physical(F9_CONTINUATION.path);check(f9Raw,F9_CONTINUATION);const f9=JSON.parse(f9Raw);
 const bidiWrapperRaw = physical(BIDI_WRAPPER_CONTINUATION.path);
 check(bidiWrapperRaw, BIDI_WRAPPER_CONTINUATION);
 const bidiWrapper = JSON.parse(bidiWrapperRaw);
 assert.equal(bidiWrapper.schema_version, 1);
 assert.equal(bidiWrapper.role, 'current-inventory-physical-bidi-wrapper-source-successor');
 assert.equal(bidiWrapper.historical_programs_executed, false);
 assert.equal(bidiWrapper.artifact_or_audit_admission_granted, false);
 const bidiWrapperPaths = [
   ['tests/bidi_module_public_probe.mjs', 'tests/common-module-evidence/current-bidi-retained-source.mjs',
     'tests/test_bidi_module_public.py'],
   ['scripts/authored-use-inventory.mjs', 'scripts/prepare-bidi-physical-epoch.mjs',
     'tests/test_bidi_physical_retirement.py', 'tests/test_prepare_bidi_physical_epoch.py'],
 ];
 assert.equal(bidiWrapper.transitions.length, bidiWrapperPaths.length);
 assert.equal(bidiWrapper.transitions[1].source_parent, bidiWrapper.transitions[0].source_commit);
 const bidiWrapperMembers = new Map();
 const tooltipRaw = physical(TOOLTIP_CONTINUATION.path);
 check(tooltipRaw, TOOLTIP_CONTINUATION);
 const tooltip = JSON.parse(tooltipRaw);
 assert.equal(tooltip.schema_version, 1);
 assert.equal(tooltip.role, 'current-inventory-main-tooltip-and-spinner-source-successor');
 assert.deepEqual(tooltip.previous, ACTIVE_TABS_CONTINUATION);
 for (const [key, value] of Object.entries({source_scope_only:true, historical_programs_executed:false,
   historical_packets_rewritten:false, artifact_or_audit_admission_granted:false, g11_claim:'not-passed'})) {
  assert.equal(tooltip[key], value);
 }
 check(physical(tooltip.product_packet.path), tooltip.product_packet);
 check(git(['show', '2f24ce4167b5a75f21a5bb881fa85e4a62f9b4a3:' + tooltip.product_helper.path]), tooltip.product_helper);
 const tooltipSource = mainTooltipRoutingSource(root);
 assert.ok(tooltipSource);
 const selectLayoutRaw = physical(SELECT_LAYOUT_PROGRAMS.path);
 check(selectLayoutRaw,SELECT_LAYOUT_PROGRAMS);
 const selectLayout = JSON.parse(selectLayoutRaw);
 assert.equal(selectLayout.role,'current-main-select-layout-program-source');
 assert.equal(selectLayout.line,'main');
 const formFieldPeerRef = {path: 'compatibility/rc/current-main-form-field-peer-state-programs-v1.json',
  sha256: 'a61bbfbbcb93ec2d046bf2e79b44d2d7e32999070cb8d95d9117f10a06bf34c4', bytes: 3748};
 const formFieldPeerRaw = physical(formFieldPeerRef.path);
 check(formFieldPeerRaw, formFieldPeerRef);
 const formFieldPeer = JSON.parse(formFieldPeerRaw);
 assert.equal(formFieldPeer.schema_version, 1);
 assert.equal(formFieldPeer.role, 'main-current-form-field-peer-state-programs');
 assert.equal(formFieldPeer.line, 'main');
 assert.equal(formFieldPeer.source_only, true);
 assert.equal(formFieldPeer.historical_programs_executed, false);
 assert.equal(formFieldPeer.release_admission_granted, false);
 assert.equal(formFieldPeer.g11_claim, 'not-passed');
 assert.equal(formFieldPeer.parent, 'fb4395c867538ab9bbe01c4b7eaf00b77008d49a');
 assert.equal(formFieldPeer.commit, 'df139355c43977f4676cc5e2cf0c9ea0802a9a2f');
 const {parent: peerParent, commit: peerCommit} = formFieldPeer;
 assert.equal(git(['rev-list', '--parents', '-n', '1', peerCommit]).toString().trim(), peerCommit + ' ' + peerParent);
 git(['merge-base', '--is-ancestor', peerCommit, 'HEAD']);
 const formFieldSass = new Map(formFieldPeer.transitions.slice(0, 2).map(row => [row.path, row]));
 assert.deepEqual([...formFieldSass.keys()], ['scripts/current-sass-source.mjs', 'scripts/current_sass_source.py']);
 const nodeRuntimeRef={path:'compatibility/rc/main-current-sass-node-runtime-followup-v1.json',
  sha256:'8904d0bd0494d0690e972a0ce7b4a50e9a98293dbef000d1cdeaefa923a15e0c',bytes:10323};
 const nodeRuntimeRaw=physical(nodeRuntimeRef.path);
 check(nodeRuntimeRaw,nodeRuntimeRef);
 const nodeRuntime=JSON.parse(nodeRuntimeRaw), runtimePath='scripts/current-sass-source.mjs';
 assert.equal(nodeRuntime.role,'main-current-sass-node-runtime-followup');
 assert.equal(nodeRuntime.line,'main');
 assert.equal(nodeRuntime.source_only,true);
 assert.equal(nodeRuntime.historical_programs_executed,false);
 const runtime=nodeRuntime.changes.find(row=>row.path===runtimePath);
 assert.deepEqual(runtime.before,formFieldSass.get(runtimePath).after);
 const {source_parent:runtimeParent,source_commit:runtimeCommit}=nodeRuntime;
 assert.equal(git(['rev-list','--parents','-n','1',runtimeCommit]).toString().trim(),runtimeCommit+' '+runtimeParent);
 git(['merge-base','--is-ancestor',runtimeCommit,'HEAD']);
 const runtimeBefore=git(['show',runtimeParent+':'+runtimePath]),runtimeAfter=git(['show',runtimeCommit+':'+runtimePath]);
 check(runtimeBefore,runtime.before);
 check(runtimeAfter,runtime.after);
 assert.ok(equal(Buffer.from(runtimeBefore.toString().replace('24.21.0','24.22.3')),runtimeAfter));
 const terminalSassRef={path:'compatibility/rc/main-current-sass-terminal-verification-programs-v1.json',
  sha256:'487ef5a6d8d2fa71d8523a35e24a0577e055dedaa92c438d23783a42c09aa44f',bytes:10825};
 const terminalSassRaw=physical(terminalSassRef.path);
 check(terminalSassRaw,terminalSassRef);
 const terminalSass=JSON.parse(terminalSassRaw);
 assert.equal(terminalSass.role,'main-sass-current-toolchain-verification-programs');
 assert.equal(terminalSass.line,'main');
 assert.equal(terminalSass.source_only,true);
 assert.equal(terminalSass.artifact_or_audit_admission_granted,false);
 git(['merge-base','--is-ancestor',terminalSass.source_base,terminalSass.source_tip]);
 git(['merge-base','--is-ancestor',terminalSass.source_tip,'HEAD']);
 const terminalReaders=new Map(terminalSass.programs.filter(row=>formFieldSass.has(row.path)).map(row=>[row.path,row]));
 assert.equal(terminalReaders.size,2);
 for (const [path,row] of terminalReaders) {
  const former=path===runtimePath?runtime.after:formFieldSass.get(path).after;
  assert.deepEqual(row.before,former);
  check(git(['show',terminalSass.source_base+':'+path]),row.before);
  const current=git(['show',terminalSass.source_tip+':'+path]);
  check(current,row.after);
  assert.ok(equal(compareProgram(path),current));
 }
 const selectFixture = mainSelectPositioningTestSource(root);
 assert.ok(selectFixture);
 const currentReviewRaw=physical(CURRENT_BUILD_REVIEW_PROGRAMS.path);
 check(currentReviewRaw,CURRENT_BUILD_REVIEW_PROGRAMS);
 const currentReview=JSON.parse(currentReviewRaw);
 assert.equal(currentReview.schema_version,1);
 assert.equal(currentReview.role,'main-current-build-and-test-review-program-continuation');
 assert.equal(currentReview.line,'main');
 assert.equal(currentReview.source_only,true);
 assert.equal(currentReview.artifact_or_audit_admission_granted,false);
 const currentReviewSteps=new Map(currentReview.programs.map(step=>[step.path,step]));
 assert.equal(currentReviewSteps.size,4);
 const historicalToolchainRef={path:'compatibility/rc/main-current-historical-toolchain-reader-v1.json',
  sha256:'aab4051e9b9672f4f9667f450652912b46a8b99bdfac4fc3180727d6313b2a2f',bytes:932};
 const historicalToolchainBytes=physical(historicalToolchainRef.path);
 check(historicalToolchainBytes,historicalToolchainRef);
 const historicalToolchain=JSON.parse(historicalToolchainBytes);
 assert.equal(historicalToolchain.schema_version,1);
 assert.equal(historicalToolchain.role,'main-current-historical-toolchain-reader');
 assert.equal(historicalToolchain.line,'main');
 assert.equal(historicalToolchain.source_only,true);
 assert.equal(historicalToolchain.artifact_or_audit_admission_granted,false);
 const historyToolStep=historicalToolchain.step;
 assert.equal(historyToolStep.path,'scripts/historical-contract-repair-source.mjs');
 assert.equal(git(['rev-list','--parents','-n','1',historyToolStep.commit]).toString().trim(),
  historyToolStep.commit+' '+historyToolStep.parent);
 check(physical(historicalToolchain.toolchain.path),historicalToolchain.toolchain);
 const selectLayoutPrograms = new Map(selectLayout.transitions.map(step=>{
  const {path,source_parent:parent,source_commit:commit,before,after}=step;
  assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
  const next = formFieldSass.get(path);
  const isRuntimeSource=path===runtimePath;
  const expected = next ? [peerCommit, commit] : [commit];
  if(isRuntimeSource)expected.unshift(runtimeCommit);
  const terminal=terminalReaders.get(path);
  if(terminal)expected.unshift(...[...terminal.commits].reverse());
  const reviewUpdate=currentReviewSteps.get(path);
  if(reviewUpdate) expected.unshift(reviewUpdate.source_commit);
  const toolchainUpdate=path===historyToolStep.path?historyToolStep:null;
  if(toolchainUpdate)expected.unshift(toolchainUpdate.commit);
  const activeProgram=activeProgramSteps.get(path);
  const historyEnd=activeProgram?.[0].source_parent??'HEAD';
  assert.deepEqual(git(['log','--format=%H',parent+'..'+historyEnd,'--',path]).toString().trim().split('\n'), expected);
  check(git(['show',parent+':'+path]),before);
  const bytes=git(['show',commit+':'+path]);
  check(bytes,after);
  if (next) {
   check(bytes, next.before);
   assert.ok(equal(git(['show', peerParent + ':' + path]), bytes));
   const current = git(['show', peerCommit + ':' + path]);
   check(current, next.after);
   if(isRuntimeSource)assert.ok(equal(current,runtimeBefore));
   if (!terminal) assert.ok(equal(compareProgram(path),isRuntimeSource?runtimeAfter:current));
  } else if (reviewUpdate) {
   assert.deepEqual(cleanRetainedRef(after),cleanRetainedRef(reviewUpdate.before));
   const current=git(['show',reviewUpdate.source_commit+':'+path]);
   check(current,reviewUpdate.after);
   assert.ok(equal(compareProgram(path),current));
  } else if(toolchainUpdate){
   assert.deepEqual(cleanRetainedRef(after),toolchainUpdate.before);
   assert.ok(equal(bytes,git(['show',toolchainUpdate.parent+':'+path])));
   const live=git(['show',toolchainUpdate.commit+':'+path]);
   check(live,toolchainUpdate.after);
   assert.ok(equal(compareProgram(path),live));
  } else {
   assert.ok(equal(compareProgram(path), bytes));
  }
  return [path, {...step, bytes, current:activeProgram?.at(-1).after ??
   toolchainUpdate?.after ?? reviewUpdate?.after ?? terminal?.after ??
   (isRuntimeSource?runtime.after:(next?.after ?? after))}];
 }));
 assert.equal(selectLayoutPrograms.size,8);
 for (const ref of selectLayout.support) {
  const selectReader = ref.path === 'scripts/select-positioning-test-source-successor.mjs';
  const raw = selectReader ? git(['show','3baf7a7764a2c4dfb446358d4dc3f0be6ff1d947:'+ref.path]) : physical(ref.path);
  check(raw,ref);
 }
 assert.deepEqual(tooltip.bidi_programs.map(row => row.path),
  ['scripts/authored-use-inventory.mjs', 'scripts/prepare-bidi-physical-epoch.mjs']);
 assert.deepEqual(tooltip.bidi_fixtures.map(row => row.path),
  ['tests/test_authored_f9_physical_successor.py', 'tests/test_prepare_bidi_physical_epoch.py']);
 const maintainedTestsRef={path:'compatibility/rc/main-current-maintained-evidence-source-v5.json',
  sha256:'829ad43b37308f54953e6db8b468880730a029c4d2ba0dbaccafc566a6b38612',bytes:8417};
 const maintainedTestsRaw=physical(maintainedTestsRef.path);
 check(maintainedTestsRaw,maintainedTestsRef);
 const maintainedTests=JSON.parse(maintainedTestsRaw);
 assert.equal(maintainedTests.schema_version,1);
 assert.equal(maintainedTests.line,'main');
 assert.equal(maintainedTests.role,'main maintained native audit, retained source and signature test controls');
 assert.equal(maintainedTests.source_scope_only,true);
 assert.equal(maintainedTests.artifact_or_audit_admission_granted,false);
 const motionFixturePath='tests/test_prepare_bidi_physical_epoch.py';
 const motionFixtureStep={
  parent:motionBidiStep.parent,commit:motionBidiStep.commit,
  before:{path:motionFixturePath,sha256:'85de2cd23a1d9cc806aa782767fb3c0a6914f58b9f3420f41cd645a5adfb473d',bytes:7272},
  after:{path:motionFixturePath,sha256:'ed14087d96bb3e6d13d55b55571452e4695d29e772d1964fc8a4bfc004b64bd0',bytes:9643},
 };
 const maintainedFixturePath='tests/test_authored_f9_physical_successor.py';
 const maintainedFixtureSteps=maintainedTests.steps.filter(step=>step.updates.some(row=>row.path===maintainedFixturePath));
 assert.equal(maintainedFixtureSteps.length,1);
 const [maintainedFixtureStep]=maintainedFixtureSteps;
 const maintainedFixtureUpdate=maintainedFixtureStep.updates.find(row=>row.path===maintainedFixturePath);
 assert.equal(git(['rev-list','--parents','-n','1',maintainedFixtureStep.commit]).toString().trim(),
  maintainedFixtureStep.commit+' '+maintainedFixtureStep.parent);
 git(['merge-base','--is-ancestor',maintainedFixtureStep.commit,'HEAD']);
 const authoredReviewCommits = AUTHORED_REVIEW_STEPS.map(step=>step.commit);
 const currentFrozenPeerRaw=physical(CURRENT_FROZEN_PEER.path);
 check(currentFrozenPeerRaw,CURRENT_FROZEN_PEER);
 const currentFrozenPeer=JSON.parse(currentFrozenPeerRaw);
 assert.equal(currentFrozenPeer.schema_version,1);
 assert.equal(currentFrozenPeer.role,'main-current-frozen-peer-source-continuation');
 assert.equal(currentFrozenPeer.line,'main');
 assert.equal(currentFrozenPeer.source_only,true);
 assert.equal(currentFrozenPeer.historical_programs_executed,false);
 assert.equal(currentFrozenPeer.artifact_or_audit_admission_granted,false);
 assert.equal(currentFrozenPeer.g11_claim,'not-passed');
 assert.deepEqual(currentFrozenPeer.programs.map(row=>row.path),[AUTHORED_REVIEW_HELPER,'scripts/prepare-bidi-physical-epoch.mjs']);
 const frozenPrograms=new Map(currentFrozenPeer.programs.map(row=>[row.path,row]));
 const frozenProgramCommit=frozenPrograms.get(AUTHORED_REVIEW_HELPER).source_commit;
 const dialogCloseRef={path:'compatibility/rc/main-current-dialog-close-aria-source-v1.json',
  sha256:'8244900c6fa6726eddc73f3ad7a8a711387309fcbb26563c4611dc2c1e275b7e',bytes:7727};
 const dialogCloseRaw=physical(dialogCloseRef.path);
 check(dialogCloseRaw,dialogCloseRef);
 const dialogClose=JSON.parse(dialogCloseRaw);
 assert.equal(dialogClose.role,'main current Dialog close accessibility transitions');
 const dialogStep=dialogClose.steps.find(row=>row.commit==='ee672a498ff8052d5ec14c44109965da9fef64be');
 const dialogBidiProgram=dialogStep.updates.find(row=>row.path==='scripts/prepare-bidi-physical-epoch.mjs');
 assert.equal(git(['rev-list','--parents','-n','1',dialogStep.commit]).toString().trim(),
  dialogStep.commit+' '+dialogStep.parent);
 const dialogProgramCommit=path=>path===dialogBidiProgram.path?dialogStep.commit:undefined;
 const dialogInertRef={path:'compatibility/rc/main-current-dialog-inert-focus-readers-v1.json',
  sha256:'c4271f70650447f43c1fc751fff1e9448ee3741bcd274bf8cfa786004f70dfb0',bytes:14438};
 const dialogInertRaw=physical(dialogInertRef.path);
 check(dialogInertRaw,dialogInertRef);
 const dialogInert=JSON.parse(dialogInertRaw);
 assert.equal(dialogInert.role,'main current Dialog inert focus source transition');
 assert.equal(dialogInert.line,'main');
 assert.equal(dialogInert.source_scope_only,true);
 assert.equal(dialogInert.artifact_or_audit_admission_granted,false);
 const inertStep=dialogInert.steps.at(-1);
 const inertBidiProgram=inertStep.updates.find(row=>row.path===dialogBidiProgram.path);
 assert.equal(git(['rev-list','--parents','-n','1',inertStep.commit]).toString().trim(),
  inertStep.commit+' '+inertStep.parent);
 const inertProgramCommit=path=>path===inertBidiProgram.path?inertStep.commit:undefined;
 const modalAuthoredRef={path:'compatibility/rc/main-current-select-modal-authored-source-v1.json',
  sha256:'d4715c708f222828e16a033e0c1d2d80b51a918da0ff7f9a072e2f9549b03ff7',bytes:4139};
 const modalAuthoredRaw=physical(modalAuthoredRef.path);
 check(modalAuthoredRaw,modalAuthoredRef);
 const modalAuthored=JSON.parse(modalAuthoredRaw);
 assert.equal(modalAuthored.role,'main current Select and retained authored review transitions');
 const modalBidiStep=modalAuthored.steps.at(-1);
 assert.equal(modalBidiStep.commit,'c8a1cbbeb5dc22a8778c5ff9a667783c2f8d7d03');
 assert.equal(git(['rev-list','--parents','-n','1',modalBidiStep.commit]).toString().trim(),
  modalBidiStep.commit+' '+modalBidiStep.parent);
 const modalBidiProgram=modalBidiStep.updates.find(row=>row.path===inertBidiProgram.path);
 const modalBidiProgramCommit=path=>path===modalBidiProgram.path?modalBidiStep.commit:undefined;
 assert.deepEqual(currentFrozenPeer.transitions.map(step=>step.rows.length),[62,33,24]);
 const frozenSupport = git(['show',authoredReviewCommits.at(-1)+':'+FROZEN_REVIEW_SUPPORT.path]);
 check(frozenSupport,FROZEN_REVIEW_SUPPORT);
 assert.ok(equal(physical(FROZEN_REVIEW_SUPPORT.path),frozenSupport));
 const currentCallerProgram = {
  parent:'6d8f68716053708ab03d2d7722872f6d6176b4b4',
  commit:'fc2685befdf0d7d4af0027114e596a811eb7b5fd',
  before:{path:AUTHORED_REVIEW_HELPER,sha256:'0129bc335628388cb1ef290e762676c50d3e9ad179586502625962f6e7928a03',bytes:37070},
  after:{path:AUTHORED_REVIEW_HELPER,sha256:'262220aa2b8ee046c4ea7ec65cf8ae00f7ba98c0651dae6046f932d8a9ff39c6',bytes:40834},
 };
 const motionCallerProgram={
  parent:'96e4b0fdf7818d38e67611324ddf38e67c7ef1a5',commit:'df184961bb67b1cabdfcca00129ee93ff5944345',
  before:currentCallerProgram.after,
  after:{path:AUTHORED_REVIEW_HELPER,sha256:'5c5ad2a7974f8b53d4b773021443f1b2a160f2ba300fae4f1a0627a202586f9b',bytes:43623},
 };
 const tooltipProgramImages = new Map();
 for (const step of [...tooltip.bidi_programs, ...tooltip.bidi_fixtures]) {
  const {path, source_commit: commit, source_parent: parent, before, after} = step;
  const authoredReview = path === AUTHORED_REVIEW_HELPER;
  if (path.startsWith('scripts/')) {
   assert.equal(commit, '2f24ce4167b5a75f21a5bb881fa85e4a62f9b4a3');
   assert.equal(parent, tooltipSource.transitions.at(-1).source_commit);
  } else {
   assert.equal(commit, 'febb9651012e2abe2d97005587e375e59569a935');
  }
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  const liveProgram=frozenPrograms.get(path);
  const maintainedFixtureCommit=path===maintainedFixturePath?maintainedFixtureStep.commit:undefined;
  const menuProgram=path===menuBidiPath?menuBidiProgram:undefined;
  const history = [commit,...(authoredReview?authoredReviewCommits:[]),liveProgram?.source_commit,
   dialogProgramCommit(path),inertProgramCommit(path),modalBidiProgramCommit(path),maintainedFixtureCommit,
   menuProgram?.source_commit,menuProgram||path===motionFixturePath?motionBidiStep.commit:undefined,...(authoredReview?[currentCallerProgram.commit,motionCallerProgram.commit]:[])].filter(Boolean);
  const controlUpdate = path === 'scripts/prepare-bidi-physical-epoch.mjs' ?
    lifecycle.programs.find(row => row.path === path) : undefined;
  if (controlUpdate) history.push(controlUpdate.source_commit);
  assert.equal(git(['log', '--format=%H', '--reverse', parent + '..HEAD', '--', path]).toString().trim(),
   history.join('\n'));
  assert.equal(before.path, path);
  assert.equal(after.path, path);
  const oldBytes = git(['show', parent + ':' + path]), bytes = git(['show', commit + ':' + path]);
  check(oldBytes, before);
  check(bytes, after);
  let current = {ref: after, bytes};
  const archived = [];
  if (authoredReview) for (const update of AUTHORED_REVIEW_STEPS) {
   assert.equal(git(['rev-list','--parents','-n','1',update.commit]).toString().trim(),update.commit+' '+update.parent);
   assert.deepEqual(git(['diff','--name-only','--no-renames',update.parent,update.commit]).toString().trim().split('\n'),
    update.paths);
   assert.ok(equal(git(['show',update.parent+':'+path]),current.bytes));
   const next = git(['show',update.commit+':'+path]);
   check(next,update.ref);
   archived.push(current);
   current = {ref:update.ref,bytes:next};
  }
  if(liveProgram){
   assert.equal(liveProgram.source_commit,frozenProgramCommit);
   assert.deepEqual(liveProgram.before,current.ref);
   assert.equal(git(['rev-list','--parents','-n','1',liveProgram.source_commit]).toString().trim(),
    liveProgram.source_commit+' '+liveProgram.source_parent);
   assert.ok(equal(git(['show',liveProgram.source_parent+':'+path]),current.bytes));
   const next=git(['show',liveProgram.source_commit+':'+path]);
   check(next,liveProgram.after);
   archived.push(current);
   current={ref:liveProgram.after,bytes:next};
  }
  if(dialogProgramCommit(path)){
   assert.deepEqual(dialogBidiProgram.before,current.ref);
   assert.ok(equal(git(['show',dialogStep.parent+':'+path]),current.bytes));
   const next=git(['show',dialogStep.commit+':'+path]);
   check(next,dialogBidiProgram.after);
   archived.push(current);
   current={ref:dialogBidiProgram.after,bytes:next};
  }
  if(inertProgramCommit(path)){
   assert.deepEqual(inertBidiProgram.before,current.ref);
   assert.ok(equal(git(['show',inertStep.parent+':'+path]),current.bytes));
   const next=git(['show',inertStep.commit+':'+path]);
   check(next,inertBidiProgram.after);
   archived.push(current);
   current={ref:inertBidiProgram.after,bytes:next};
  }
  if(modalBidiProgramCommit(path)){
   assert.deepEqual(modalBidiProgram.before,current.ref);
   assert.ok(equal(git(['show',modalBidiStep.parent+':'+path]),current.bytes));
   const next=git(['show',modalBidiStep.commit+':'+path]);
   check(next,modalBidiProgram.after);
   archived.push(current);
   current={ref:modalBidiProgram.after,bytes:next};
  }
  if(maintainedFixtureCommit){
   assert.deepEqual(maintainedFixtureUpdate.before,current.ref);
   assert.equal(maintainedFixtureUpdate.after.path,path);
   assert.ok(equal(git(['show',maintainedFixtureStep.parent+':'+path]),current.bytes));
   const next=git(['show',maintainedFixtureCommit+':'+path]);
   check(next,maintainedFixtureUpdate.after);
   archived.push(current);
   current={ref:maintainedFixtureUpdate.after,bytes:next};
  }
  if(menuProgram){
   const {source_commit,source_parent,before,after}=menuProgram;
   assert.equal(git(['rev-list','--parents','-n','1',source_commit]).toString().trim(),
    source_commit+' '+source_parent);
   assert.deepEqual(before,current.ref);
   assert.ok(equal(git(['show',source_parent+':'+path]),current.bytes));
   const next=git(['show',source_commit+':'+path]);
   check(next,after);
   archived.push(current);
   current={ref:after,bytes:next};
  }
  if(menuProgram||path===motionFixturePath){
   const step=menuProgram?motionBidiStep:motionFixtureStep;
   assert.deepEqual(step.before,current.ref);
   assert.equal(git(['rev-list','--parents','-n','1',step.commit]).toString().trim(),step.commit+' '+step.parent);
   assert.ok(equal(git(['show',step.parent+':'+path]),current.bytes));
   const next=git(['show',step.commit+':'+path]);
   check(next,step.after);
   archived.push(current);
   current={ref:step.after,bytes:next};
  }
  if(authoredReview)for(const step of [currentCallerProgram,motionCallerProgram]){
   assert.deepEqual(step.before,current.ref);
   assert.equal(git(['rev-list','--parents','-n','1',step.commit]).toString().trim(),
    step.commit+' '+step.parent);
   assert.ok(equal(git(['show',step.parent+':'+path]),current.bytes));
   const next=git(['show',step.commit+':'+path]);
   check(next,step.after);
   archived.push(current);
   current={ref:step.after,bytes:next};
  }
  if (controlUpdate) {
   const {source_parent:parent, source_commit:commit, before, after} = controlUpdate;
   assert.deepEqual(before, current.ref);
   assert.equal(git(['rev-parse', commit + '^']).toString().trim(), parent);
   assert.ok(equal(git(['show', parent + ':' + path]), current.bytes));
   const next = git(['show', commit + ':' + path]);
   check(next, after);
   archived.push(current);
   current = {ref:after, bytes:next};
  }
  assert.ok(equal(physical(path), current.bytes));
  tooltipProgramImages.set(path, {...step, oldBytes, bytes, current, archived});
 }
 const retainedBidiRaw = physical(RETAINED_BIDI_CONTINUATION.path);
 check(retainedBidiRaw, RETAINED_BIDI_CONTINUATION);
 const retainedBidi = JSON.parse(retainedBidiRaw);
 assert.equal(retainedBidi.schema_version, 1);
 assert.equal(retainedBidi.role, 'current-inventory-main-retained-bidi-source-successor');
 assert.deepEqual(retainedBidi.previous_wrapper, BIDI_WRAPPER_CONTINUATION);
 assert.deepEqual(retainedBidi.previous_roster, REVIEWED_ROSTER_CONTINUATION);
 assert.deepEqual(retainedBidi.programs.map(row => row.path),
   ['tests/test_bidi_module_public.py', 'scripts/prepare-bidi-physical-epoch.mjs']);
 assert.equal(retainedBidi.programs[0].source_commit, retainedBidi.roster.source_commit);
 assert.equal(retainedBidi.programs[1].source_parent, retainedBidi.programs[0].source_commit);
 for (const [i, transition] of bidiWrapper.transitions.entries()) {
   const {source_parent: parent, source_commit: commit, members} = transition;
   assert.deepEqual(members.map(member => member.path), bidiWrapperPaths[i]);
   assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), `${commit} ${parent}`);
   git(['merge-base', '--is-ancestor', commit, 'HEAD']);
   assert.deepEqual(git(['diff', '--name-only', '--no-renames', parent, commit]).toString().trim().split('\n'),
     bidiWrapperPaths[i]);
   for (const member of members) {
     const {path, before, after} = member;
     assert.equal(after.path, path);
     assert.ok(!bidiWrapperMembers.has(path));
     if (before === null) {
       assert.equal(path, 'tests/common-module-evidence/current-bidi-retained-source.mjs');
       assert.equal(git(['ls-tree', '-z', parent, '--', path]).length, 0);
     } else {
       assert.equal(before.path, path);
       check(git(['show', `${parent}:${path}`]), before);
     }
     const bytes = git(['show', `${commit}:${path}`]);
     check(bytes, after);
     const successor = retainedBidi.programs.find(row => row.path === path);
     const continued = tooltipProgramImages.get(path);
     let previousCommit = commit;
     let previousRef = after, previousBytes = bytes;
     if (successor) {
       const {source_parent: parent, source_commit: revision} = successor;
       assert.deepEqual(successor.before, after);
       assert.equal(successor.after.path, path);
       assert.equal(git(['rev-list', '--parents', '-n', '1', revision]).toString().trim(), `${revision} ${parent}`);
       assert.ok(equal(git(['show', `${parent}:${path}`]), bytes));
       previousBytes = git(['show', `${revision}:${path}`]);
       check(previousBytes, successor.after);
       previousRef = successor.after;
       previousCommit = revision;
     }
     assert.equal(git(['log', '--format=%H', '--reverse', commit + '..HEAD', '--', path]).toString().trim(),
      [successor && previousCommit, continued?.source_commit,
       ...(path === AUTHORED_REVIEW_HELPER ? authoredReviewCommits : []),
       frozenPrograms.get(path)?.source_commit,dialogProgramCommit(path),inertProgramCommit(path),
       modalBidiProgramCommit(path),path===menuBidiPath?menuBidiProgram.source_commit:undefined,
       path===menuBidiPath||path===motionFixturePath?motionBidiStep.commit:undefined,
       path===menuBidiPath?lifecycle.programs.find(step=>step.path===path)?.source_commit:undefined,
       ...(path===AUTHORED_REVIEW_HELPER?[currentCallerProgram.commit,motionCallerProgram.commit]:[])].filter(Boolean).join('\n'));
     if (continued) {
      assert.deepEqual(continued.before, previousRef);
      assert.ok(equal(continued.oldBytes, previousBytes));
     }
     const current = continued?.current.bytes ?? previousBytes;
     assert.ok(equal(physical(path), current));
     bidiWrapperMembers.set(path, {...member, after: continued?.current.ref ?? previousRef, bytes: current,
      archived: [...(successor || continued ? [{ref: after, bytes}] : []),
       ...(successor && continued ? [{ref: previousRef, bytes: previousBytes}] : []),
       ...(continued?.archived ?? [])]});
   }
 }
 assert.equal(f9.schema_version,1);assert.equal(f9.role,'current-inventory-f9-physical-owner-roster-successor');for(const [k,v] of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(f9[k],v);
 assert.equal(f9.base_commit,rosterCommits.at(-1));assert.equal(f9.end_commit,'9a5fac0b285f5663d1b8e00f9df3ef34b7c26a4c');
 assert.deepEqual(f9.roster_transitions.map(t => t.source_commit), F9_COMMITS);
 assert.deepEqual(f9.roster_transitions.map(t => t.rows.length), F9_COUNTS);
 const selectRaw = physical(SELECT_ROSTER_CONTINUATION.path);
 check(selectRaw, SELECT_ROSTER_CONTINUATION);
 const selectRoster = JSON.parse(selectRaw);
 assert.equal(selectRoster.schema_version, 1);
 assert.equal(selectRoster.role, 'current-inventory-main-select-roster-source-successor');
 for (const [key, value] of Object.entries({source_scope_only: true, historical_programs_executed: false,
   historical_packets_rewritten: false, artifact_or_audit_admission_granted: false, g11_claim: 'not-passed'})) {
  assert.equal(selectRoster[key], value);
 }
 assert.deepEqual(selectRoster.previous, F9_CONTINUATION);
 const selectTransition = selectRoster.transition;
 assert.equal(selectTransition.source_parent, '3e072739281f5f8a43bbf3c772c5fe8646a9e736');
 assert.equal(selectTransition.source_commit, 'b52438edb7ecd21de9b52f0e62f70f905dec1551');
 assert.deepEqual(selectTransition.before, f9.roster_transitions.at(-1).after);
 assert.equal(selectTransition.rows.length, 20);
 const reviewedRaw = physical(REVIEWED_ROSTER_CONTINUATION.path);
 check(reviewedRaw, REVIEWED_ROSTER_CONTINUATION);
 const reviewed = JSON.parse(reviewedRaw);
 assert.equal(reviewed.schema_version, 1);
 assert.equal(reviewed.role, 'current-inventory-main-reviewed-roster-source-successor');
 for (const key of ['source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
   'artifact_or_audit_admission_granted', 'g11_claim']) assert.equal(reviewed[key], selectRoster[key]);
 assert.deepEqual(reviewed.previous, SELECT_ROSTER_CONTINUATION);
 assert.equal(reviewed.base, 'e78aadbaded5f4763f482c1584b60a885ef64112');
 const reviewedCommits = [
  '1353f9eba76514f49d0bcb9548e8deced509dbcc', '1ece48e63e4409174f40ae25fc7ae555c76cd428',
  'a78f3800155a7967d7dfc5f43891f3651c50adc8', 'b252612ad39f055bc0d601783f37b8c77e070ffa',
  'b59dba40296a5e83c9e4a5394ad554e269c3404a', '6a931d7c2651e25cd4f23a5d63192241c811a860',
  'be0af4d82be57a605ef55b550e2f12fe72f5310b', '95dcbb63c5e6c7a8de4cc88aca490f4aca4618eb',
  'e556edd8e027677333ca06ddd8759d51df36a102', 'ee2abd0c178b31960e46a710e4383e22f7192af5',
 ];
 assert.deepEqual(reviewed.transitions.map(step => step.source_commit), reviewedCommits);
 assert.deepEqual(reviewed.transitions.map(step => step.rows.length), [1, 2, 2, 21, 10, 6, 9, 16, 8, 7]);
 assert.deepEqual(reviewed.transitions[0].before, selectTransition.after);
 assert.equal(reviewed.transitions[0].source_parent, reviewed.base);
 for (const key of ['source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
   'artifact_or_audit_admission_granted', 'g11_claim']) assert.equal(retainedBidi[key], reviewed[key]);
 assert.deepEqual(retainedBidi.roster.before, reviewed.transitions.at(-1).after);
 assert.deepEqual(retainedBidi.roster.rows.map(row => row.key), [
  ['legacy-core/internal/common-module.ts', '@angular/cdk/bidi', 'BidiModule'],
  ['legacy-core/pseudo-checkbox/pseudo-checkbox-module.ts', '@angular/cdk/bidi', 'BidiModule'],
 ]);
 const retainedProofRaw = git(['show', retainedBidi.roster.source_commit + ':' + retainedBidi.evidence.path]);
 check(retainedProofRaw, retainedBidi.evidence);
 assert.ok(equal(physical(retainedBidi.evidence.path), retainedProofRaw));
 const retainedProof = JSON.parse(retainedProofRaw);
 assert.equal(retainedProof.role, 'retained-bidi-main-source-proof');
 assert.equal(retainedProof.protocol.native_or_packed_qualified, false);
 assert.equal(retainedProof.g11_claim, 'not-passed');
 for (const ref of retainedProof.evidence) {
  const committed = git(['show', retainedBidi.roster.source_commit + ':' + ref.path]);
  check(committed, ref);
  assert.ok(equal(physical(ref.path), committed));
 }
 const peerRoleRaw = physical(PEER_ROLE_CONTINUATION.path);
 check(peerRoleRaw, PEER_ROLE_CONTINUATION);
 const peerRole = JSON.parse(peerRoleRaw);
 assert.equal(peerRole.schema_version, 1);
 assert.equal(peerRole.role, 'current-inventory-main-peer-role-source-successor');
 assert.deepEqual(peerRole.previous, RETAINED_BIDI_CONTINUATION);
 for (const key of ['source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
   'artifact_or_audit_admission_granted', 'g11_claim']) assert.equal(peerRole[key], retainedBidi[key]);
 assert.deepEqual(peerRole.transitions.map(step => step.rows.length), [12, 1]);
 assert.deepEqual(peerRole.transitions[0].before, retainedBidi.roster.after);
 const ownedRolesRaw = physical(VIEWPORT_MOTION_CONTINUATION.path);
 check(ownedRolesRaw, VIEWPORT_MOTION_CONTINUATION);
 const ownedRoles = JSON.parse(ownedRolesRaw);
 assert.equal(ownedRoles.schema_version, 1);
 assert.equal(ownedRoles.role, 'current-inventory-main-owned-viewport-motion-source-successor');
 assert.deepEqual(ownedRoles.previous, PEER_ROLE_CONTINUATION);
 for (const key of ['source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
   'artifact_or_audit_admission_granted', 'g11_claim']) assert.equal(ownedRoles[key], peerRole[key]);
 assert.deepEqual(ownedRoles.transitions.map(step => step.rows.length), [6, 3]);
 assert.deepEqual(ownedRoles.transitions[0].before, peerRole.transitions.at(-1).after);
 const tabBaseRaw = physical(TAB_BASE_CONTINUATION.path);
 check(tabBaseRaw, TAB_BASE_CONTINUATION);
 const tabBase = JSON.parse(tabBaseRaw);
 assert.equal(tabBase.schema_version, 1);
 assert.equal(tabBase.role, 'current-inventory-main-tab-base-source-successor');
 assert.deepEqual(tabBase.previous, VIEWPORT_MOTION_CONTINUATION);
 for (const key of ['source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
   'artifact_or_audit_admission_granted', 'g11_claim']) assert.equal(tabBase[key], ownedRoles[key]);
 assert.equal(tabBase.transition.rows.length, 10);
 assert.deepEqual(tabBase.transition.before, ownedRoles.transitions.at(-1).after);
 const autocompleteRaw = physical(AUTOCOMPLETE_CONTINUATION.path);
 check(autocompleteRaw, AUTOCOMPLETE_CONTINUATION);
 const autocomplete = JSON.parse(autocompleteRaw);
 assert.equal(autocomplete.schema_version, 1);
 assert.equal(autocomplete.role, 'current-inventory-main-autocomplete-source-successor');
 assert.deepEqual(autocomplete.previous, TAB_BASE_CONTINUATION);
 for (const key of ['source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
   'artifact_or_audit_admission_granted', 'g11_claim']) assert.equal(autocomplete[key], tabBase[key]);
 assert.equal(autocomplete.transition.rows.length, 10);
 assert.deepEqual(autocomplete.transition.before, tabBase.transition.after);
 const autocompleteInput = git(['show', autocomplete.transition.source_commit + ':' + autocomplete.reviewed_input.path]);
 check(autocompleteInput, autocomplete.reviewed_input);
 assert.ok(equal(physical(autocomplete.reviewed_input.path), autocompleteInput));
 const rosterSuccessors = [
   {ref: SNACK_CONTINUATION, previous: AUTOCOMPLETE_CONTINUATION, roles: 3, role: 'snack'},
   {ref: ACTIVE_TABS_CONTINUATION, previous: SNACK_CONTINUATION, roles: 13, role: 'active-tabs'}];
 const peerRoleTransitions = [...peerRole.transitions, ...ownedRoles.transitions, tabBase.transition, autocomplete.transition];
 const peerEvidence = [PEER_ROLE_CONTINUATION, VIEWPORT_MOTION_CONTINUATION, TAB_BASE_CONTINUATION,
   AUTOCOMPLETE_CONTINUATION, autocomplete.reviewed_input];
 for (const {ref, previous, roles, role} of rosterSuccessors) {
  const raw = physical(ref.path);
  check(raw, ref);
  const next = JSON.parse(raw);
  assert.equal(next.schema_version, 1);
  assert.equal(next.role, 'current-inventory-main-' + role + '-source-successor');
  assert.deepEqual(next.previous, previous);
  for (const key of ['source_scope_only', 'historical_programs_executed', 'historical_packets_rewritten',
    'artifact_or_audit_admission_granted', 'g11_claim']) assert.equal(next[key], autocomplete[key]);
  assert.equal(next.transition.rows.length, roles);
  assert.deepEqual(next.transition.before, peerRoleTransitions.at(-1).after);
  peerRoleTransitions.push(next.transition);
  peerEvidence.push(ref);
 }
 assert.deepEqual(tooltip.transitions.map(step => step.rows.length), [49, 1, 1]);
 assert.deepEqual(tooltip.transitions.map(step => step.source_commit), [
  '31ce2973f765738748f26876aaa8c161f0ca1f11', 'f56b16de424f30010dd6d64a8793f8ebcdd5fe1f',
  'e5b123e81872c2cfe882c7a9d16c79b26ddea080']);
 for (const step of tooltip.transitions) {
  assert.deepEqual(step.before, peerRoleTransitions.at(-1).after);
  peerRoleTransitions.push(step);
 }
 peerEvidence.push(TOOLTIP_CONTINUATION, ...tooltipSource.refs);
 for (const step of peerRoleTransitions) {
  const ref = step.evidence;
  const committed = git(['show', step.source_commit + ':' + ref.path]);
  check(committed, ref);
  assert.ok(equal(physical(ref.path), committed));
  peerEvidence.push(ref);
 }
 for(const step of currentFrozenPeer.transitions){
  assert.deepEqual(step.before,peerRoleTransitions.at(-1).after);
  for(const ref of step.evidence){
   const committed=git(['show',step.source_commit+':'+ref.path]);
   check(committed,ref);
   assert.ok(equal(physical(ref.path),committed));
   peerEvidence.push(ref);
  }
  peerRoleTransitions.push(step);
 }
 peerEvidence.push(CURRENT_FROZEN_PEER);
 peerEvidence.push(dialogCloseRef);
 const authoredRosterRef={path:'compatibility/rc/main-current-authored-use-roster-source-v1.json',
  sha256:'282d1a9764bde112d1b8121b2dd9e1d678c2baf4e5bca778d530b541b9fc7685',bytes:76531};
 const authoredRosterRaw=physical(authoredRosterRef.path);
 check(authoredRosterRaw,authoredRosterRef);
 const authoredRoster=JSON.parse(authoredRosterRaw);
 assert.equal(authoredRoster.schema_version,1);
 assert.equal(authoredRoster.line,'main');
 assert.equal(authoredRoster.role,'main current authored-use roster source transition');
 assert.equal(authoredRoster.source_scope_only,true);
 assert.equal(authoredRoster.artifact_or_audit_admission_granted,false);
 assert.deepEqual(authoredRoster.previous,CURRENT_FROZEN_PEER);
 const authoredTransition=authoredRoster.transition;
 assert.deepEqual(authoredTransition.before,peerRoleTransitions.at(-1).after);
 assert.equal(authoredTransition.rows.length,60);
 assert.deepEqual(authoredTransition.evidence,authoredTransition.support);
 assert.equal(authoredTransition.support.length,1);
 const authoredReview=authoredTransition.support[0];
 assert.equal(authoredReview.path,'compatibility/f10/authored-use-reviews/main-current-dialog-form-field-radio-v1.json');
 assert.deepEqual(git(['diff','--name-only','--no-renames',authoredTransition.source_parent,
  authoredTransition.source_commit]).toString().trim().split('\n'),[authoredTransition.before.path,authoredReview.path]);
 peerEvidence.push(authoredRosterRef,authoredReview);
 peerRoleTransitions.push(authoredTransition);
 const inertRoster=dialogInert.frozen_roster_transition;
 assert.equal(inertRoster.source_commit,inertStep.commit);
 assert.equal(inertRoster.source_parent,inertStep.parent);
 assert.deepEqual(inertRoster.before,authoredTransition.after);
 assert.equal(inertRoster.rows.length,4);
 assert.deepEqual(inertRoster.evidence,inertRoster.support);
 assert.deepEqual(inertRoster.support,[inertStep.updates.find(row=>
  row.path==='compatibility/f10/authored-use-reviews/dialog-inert-focus-current-v1.json').after]);
 peerEvidence.push(dialogInertRef,...inertRoster.support);
 peerRoleTransitions.push(inertRoster);
 const selectModalRosterRef={path:'compatibility/rc/main-current-select-modal-frozen-roster-v1.json',
  sha256:'4d0c616e755d8e730d65efd692391f2a670c8dae0a543c8f6bf31867e4425a3c',bytes:94662};
 const selectModalRosterRaw=physical(selectModalRosterRef.path);
 check(selectModalRosterRaw,selectModalRosterRef);
 const selectModalRoster=JSON.parse(selectModalRosterRaw);
 assert.equal(selectModalRoster.schema_version,1);
 assert.equal(selectModalRoster.line,'main');
 assert.equal(selectModalRoster.role,'main current Select and Radio frozen roster transitions');
 assert.equal(selectModalRoster.source_scope_only,true);
 assert.equal(selectModalRoster.artifact_or_audit_admission_granted,false);
 const selectModalTransitions=selectModalRoster.transitions;
 assert.deepEqual(selectModalTransitions.map(step=>step.source_commit),
  ['3f7e450d956d0f20e8e37cd53e8f3acef217d308','c8a1cbbeb5dc22a8778c5ff9a667783c2f8d7d03']);
 assert.deepEqual(selectModalTransitions.map(step=>step.rows.length),[59,19]);
 assert.deepEqual(selectModalTransitions[0].before,inertRoster.after);
 assert.deepEqual(selectModalTransitions[1].before,selectModalTransitions[0].after);
 peerEvidence.push(selectModalRosterRef,modalAuthoredRef);
 for(const step of selectModalTransitions) {
  assert.deepEqual(step.support,step.evidence);
  assert.equal(step.support.length,1);
  peerEvidence.push(...step.support);
  peerRoleTransitions.push(step);
 }
 const radioSortRosterRef={path:'compatibility/rc/main-current-radio-after-sort-frozen-roster-v1.json',sha256:'a35463f3d785ba5ea143f4d8fdd9ab3018102d1aba2cf98979323e5ae91533fb',bytes:23151};
 const radioSortRosterRaw=physical(radioSortRosterRef.path);
 check(radioSortRosterRaw,radioSortRosterRef);
 const radioSortRoster=JSON.parse(radioSortRosterRaw);
 assert.equal(radioSortRoster.schema_version,1);
 assert.equal(radioSortRoster.line,'main');
 assert.equal(radioSortRoster.role,'main current Radio frozen roster after Sort guidance');
 assert.equal(radioSortRoster.source_scope_only,true);
 assert.equal(radioSortRoster.artifact_or_audit_admission_granted,false);
 assert.deepEqual(radioSortRoster.previous,selectModalRosterRef);
 const radioSortStep=radioSortRoster.transition;
 assert.equal(radioSortStep.source_commit,'a82711ad7dd878345c005d35f59bb4a5a2250502');
 assert.deepEqual(radioSortStep.before,selectModalTransitions.at(-1).after);
 assert.equal(radioSortStep.rows.length,19);
 assert.ok(radioSortStep.rows.every(row=>row.key[0]==='legacy-radio/internal/radio-base.ts'));
 assert.deepEqual(radioSortStep.support,radioSortStep.evidence);
 assert.deepEqual(radioSortStep.support.map(ref=>ref.path),['compatibility/f10/authored-use-reviews/radio-after-sort-readme-source-v1.json']);
 peerEvidence.push(radioSortRosterRef,...radioSortStep.support);
 peerRoleTransitions.push(radioSortStep);
 const menuRosterRef={path:'compatibility/rc/main-current-lazy-menu-authored-source-v1.json',
  sha256:'80426a9b82522c415eebe6068244a7ef02aca4987c615254af1d9a05768b9d33',bytes:53826};
 const menuRosterRaw=physical(menuRosterRef.path);
 check(menuRosterRaw,menuRosterRef);
 const menuRoster=JSON.parse(menuRosterRaw);
 assert.equal(menuRoster.schema_version,1);
 assert.equal(menuRoster.line,'main');
 assert.equal(menuRoster.role,'main current lazy Menu frozen authored roster');
 assert.equal(menuRoster.source_scope_only,true);
 assert.equal(menuRoster.artifact_or_audit_admission_granted,false);
 assert.deepEqual(menuRoster.previous,radioSortRosterRef);
 const menuRosterStep=menuRoster.transition;
 assert.equal(menuRosterStep.source_commit,'bea41081a17bee8d2b6145200f6aa6a1c32385d4');
 assert.deepEqual(menuRosterStep.before,radioSortStep.after);
 assert.equal(menuRosterStep.rows.length,41);
 assert.ok(menuRosterStep.rows.every(row=>row.key[0]==='legacy-menu/internal/menu-trigger-base.ts'));
 assert.deepEqual(menuRosterStep.support,menuRosterStep.evidence);
 assert.deepEqual(menuRosterStep.support.map(ref=>ref.path),[
  'compatibility/f10/authored-use-reviews/main-current-lazy-menu-timing-v1.json',
 ]);
 peerEvidence.push(menuRosterRef,...menuRosterStep.support);
 peerRoleTransitions.push(menuRosterStep);
 const docsRosterRef={path:'compatibility/rc/main-current-release-documentation-roster-v1.json',
  sha256:'b192656ce286c5a4d40c52c1367b8fe4f5dee75ff54f5e554da821c50d517cae',bytes:37582};
 const docsRosterRaw=physical(docsRosterRef.path);
 check(docsRosterRaw,docsRosterRef);
 const docsRoster=JSON.parse(docsRosterRaw);
 assert.equal(docsRoster.schema_version,1);
 assert.equal(docsRoster.line,'main');
 assert.equal(docsRoster.role,'Current authored-use roster for the reviewed release documentation');
 assert.equal(docsRoster.source_scope_only,true);
 assert.equal(docsRoster.artifact_or_audit_admission_granted,false);
 assert.deepEqual(docsRoster.previous,menuRosterRef);
 const docsRosterStep=docsRoster.transition;
 assert.equal(docsRosterStep.source_commit,'86b7965136749842080dbbbcb74b40594e9f2716');
 assert.deepEqual(docsRosterStep.before,menuRosterStep.after);
 assert.equal(docsRosterStep.rows.length,30);
 assert.deepEqual(docsRosterStep.support,docsRosterStep.evidence);
 assert.deepEqual(docsRosterStep.support.map(ref=>ref.path),[
  'compatibility/f10/authored-use-reviews/main-current-release-documentation-source-v1.json',
 ]);
 peerEvidence.push(docsRosterRef,...docsRosterStep.support);
 peerRoleTransitions.push(docsRosterStep);
 const auditRosterRef={path:'compatibility/rc/main-current-split-audit-guidance-roster-v1.json',
  sha256:'92f525c4a86a313a2aa077be148a9c26983e470ff2c855f265c3632a2516c84b',bytes:14253};
 const auditRosterRaw=physical(auditRosterRef.path);
 check(auditRosterRaw,auditRosterRef);
 const auditRoster=JSON.parse(auditRosterRaw);
 assert.equal(auditRoster.schema_version,1);
 assert.equal(auditRoster.line,'main');
 assert.equal(auditRoster.role,'Current authored-use roster for the split audit documentation');
 assert.equal(auditRoster.source_scope_only,true);
 assert.equal(auditRoster.artifact_or_audit_admission_granted,false);
 assert.deepEqual(auditRoster.previous,docsRosterRef);
 const auditRosterStep=auditRoster.transition;
 assert.equal(auditRosterStep.source_commit,'dd23b802471e0f5338104c9966949d5083d389d6');
 assert.deepEqual(auditRosterStep.before,docsRosterStep.after);
 assert.equal(auditRosterStep.rows.length,11);
 assert.ok(auditRosterStep.rows.every(row=>['legacy-table/row.ts','legacy-table/cell.ts'].includes(row.key[0])));
 assert.deepEqual(auditRosterStep.support,auditRosterStep.evidence);
 assert.deepEqual(auditRosterStep.support.map(ref=>ref.path),[
  'compatibility/f10/authored-use-reviews/main-split-audit-guidance-source-v1.json',
 ]);
 peerEvidence.push(auditRosterRef,...auditRosterStep.support);
 peerRoleTransitions.push(auditRosterStep);
 assert.deepEqual(git(['log', '--format=%H', '--reverse', f9.base_commit + '..HEAD', '--',
   frozen38.after.path]).toString().trim().split('\n'),
   [...F9_COMMITS, selectTransition.source_commit, ...reviewedCommits, retainedBidi.roster.source_commit,
    ...peerRoleTransitions.map(step => step.source_commit)]);
 const selectEvidence = git(['show', selectTransition.source_commit + ':' + selectRoster.evidence.path]);
 check(selectEvidence, selectRoster.evidence);
 assert.ok(equal(physical(selectRoster.evidence.path), selectEvidence));
 const rosterTransitions = [...f9.roster_transitions, selectTransition, ...reviewed.transitions, retainedBidi.roster,
   ...peerRoleTransitions];
 const invalidKeys=new Map(INVALID_BYTES.map(row=>[JSON.stringify(row.key),row])),invalidSeen=new Set(),fixedSeen=new Set(),retiredPaths=new Set();
 const absent=path=>{let cursor=root;for(const part of path.split('/')){assert.ok(part&&part!=='.'&&part!=='..'&&part!=='.git');cursor=join(cursor,part);let st;try{st=lstatSync(cursor);}catch(error){if(error.code==='ENOENT')return;throw error;}assert.ok(!st.isSymbolicLink(),'linked retired inventory path');}assert.fail('retired inventory source returned '+path);};
 for (const transition of rosterTransitions) {
  assert.equal(git(['rev-list','--parents','-n','1',transition.source_commit]).toString().trim(),transition.source_commit+' '+transition.source_parent);git(['merge-base','--is-ancestor',transition.source_commit,'HEAD']);assert.equal(transition.before.path,frozen38.after.path);assert.equal(transition.after.path,frozen38.after.path);
  const before=git(['show',transition.source_parent+':'+transition.before.path]),after=git(['show',transition.source_commit+':'+transition.after.path]);check(before,transition.before);check(after,transition.after);assert.ok(equal(before,latestRoster));const old=JSON.parse(before),now=JSON.parse(after);assert.equal(old.symbol_uses.length,1736);assert.equal(now.symbol_uses.length,1736);assert.deepEqual({...now,symbol_uses:old.symbol_uses},old);
  const supports=new Map();for(const ref of transition.support){assert.equal(supports.has(ref.path),false);const committed=git(['show',transition.source_commit+':'+ref.path]);check(committed,ref);assert.ok(equal(physical(ref.path),committed));const proof=JSON.parse(committed);assert.equal(proof.status,'reviewed');supports.set(ref.path,{ref,proof});const previous=rosterSupport.get(ref.path);if(previous)assert.deepEqual(previous,ref);else rosterSupport.set(ref.path,ref);}
  const sourceBlobs = readHistoricalBlobs(git, transition.rows.map(row => ({
   commit: row.retired_source?.commit ?? transition.source_commit,
   path: `projects/ngx-material-legacy/${row.key[0]}`,
  })));
  let cursor=0;for(let i=0;i<1736;i++){const a=old.symbol_uses[i],b=now.symbol_uses[i];if(JSON.stringify(a)===JSON.stringify(b))continue;const row=transition.rows[cursor++],id=JSON.stringify(row.key);assert.equal(row.index,i);assert.deepEqual(row.key,[a.file,a.module,a.symbol]);assert.deepEqual(row.before_review,a.source_review);assert.deepEqual(row.after_review,b.source_review);const normalized={...b,source_review:a.source_review};if(Object.hasOwn(row,'after_history')){assert.deepEqual(row.before_history,a.source_review_history??null);assert.deepEqual(row.after_history,b.source_review_history);if(Object.hasOwn(a,'source_review_history'))normalized.source_review_history=a.source_review_history;else delete normalized.source_review_history;assert.deepEqual(b.source_review_history.at(-1).prior_source_review,a.source_review);assert.deepEqual(b.source_review_history.slice(0,-1),a.source_review_history??[]);}
   if (Object.hasOwn(row, 'appended_history')) {
    assert.deepEqual(b.source_review_history, [...(a.source_review_history ?? []), row.appended_history]);
    assert.deepEqual(row.appended_history.prior_source_review, a.source_review);
    if (Object.hasOwn(a, 'source_review_history')) normalized.source_review_history = a.source_review_history;
    else delete normalized.source_review_history;
   }
   assert.deepEqual(normalized,a);
   const support=supports.get(b.source_review.path);assert.ok(support);assert.equal(b.source_review.sha256,support.ref.sha256);const bad=invalidKeys.get(id);if(Object.hasOwn(row,'historical_invalid_bytes')){assert.equal(transition.source_commit,'0092bf6f29531f6b06c464a3f479261f6fd6ea21');assert.ok(bad&&!invalidSeen.has(id));assert.deepEqual(row.historical_invalid_bytes,{recorded:bad.recorded,actual:bad.actual});assert.equal(b.source_review.bytes,bad.recorded);assert.equal(support.ref.bytes,bad.actual);invalidSeen.add(id);}else if(Object.hasOwn(b.source_review,'bytes'))assert.equal(b.source_review.bytes,support.ref.bytes);
   if(transition.source_commit==='9a5fac0b285f5663d1b8e00f9df3ef34b7c26a4c'){assert.ok(bad&&invalidSeen.has(id)&&!fixedSeen.has(id));assert.equal(a.source_review.bytes,bad.recorded);assert.equal(b.source_review.bytes,bad.actual);assert.deepEqual({...b.source_review,bytes:a.source_review.bytes},a.source_review);fixedSeen.add(id);}
   const matches=support.proof.reviews.filter(r=>r.file===a.file&&r.module===a.module&&r.symbol===a.symbol);assert.equal(matches.length,1);assert.ok(typeof matches[0].decision==='string'&&matches[0].decision.length>0);const sourcePath='projects/ngx-material-legacy/'+a.file;
   const source = sourceBlobs.get(`${row.retired_source?.commit ?? transition.source_commit}:${sourcePath}`);
   if(Object.hasOwn(row,'retired_source')){assert.equal(transition.source_commit,'0bb3b83cadead8e414ff1ca5538a237e8dce48e6');assert.deepEqual([a.module,a.symbol],['@angular/core','NgModule']);assert.equal(matches[0].conclusion,'removed-use');assert.equal(row.retired_source.commit,'0c25c56282d805aaed351b94a9729303462bfb2a');assert.equal(row.retired_source.deletion_commit,'cd716775d7a61d434413b4b7671b27237ceff38c');assert.equal(hash(source),row.retired_source.sha256);assert.equal(source.length,row.retired_source.bytes);assert.equal(git(['ls-tree','-z',transition.source_commit,'--',sourcePath]).length,0);absent(sourcePath);retiredPaths.add(sourcePath);
   }
   assert.equal(hash(source),matches[0].candidate_source_sha256);
  }assert.equal(cursor,transition.rows.length);latestRoster=after;
 }
 assert.equal(invalidSeen.size,10);assert.deepEqual([...fixedSeen].sort(),[...invalidSeen].sort());assert.equal(retiredPaths.size,23);assert.ok(equal(physical(frozen38.after.path),latestRoster));const currentRosterRef = peerRoleTransitions.at(-1).after;

 const radioSupport=[{path:'compatibility/f10/authored-use-reviews/radio-focus-origin-current-source-v1.json',sha256:'fa16cd9637a3e63c0f61631345a61d0343ac22ef5f81e387f9a0689629bd1827',bytes:59645},{path:'compatibility/rc/radio-focus-origin-current-source-proof-v1.json',sha256:'75b847678b793231aadae8aefd08e0d5b0caacc75b6da624aabc48e7a7880525',bytes:4043}];for(const ref of radioSupport){const committed=git(['show',radioCommit+':'+ref.path]);check(committed,ref);assert.ok(physical(ref.path).equals(committed));}
 assert.deepEqual(bidi.support.map(x=>x.path),['scripts/bidi-physical-pins.json','compatibility/f10/authored-dependency-inventory-seed.json','compatibility/f10/authored-use-reviews/public-bidi-module-boundary.json','compatibility/f10/authored-use-reviews/frozen-public-bidi-retired-source-v1.json','compatibility/rc/qualification/frozen-public-bidi-source-v2/reviewed-per-use.json']);for(const ref of bidi.support){const committed=git(['show',bidi.source_commit+':'+ref.path]);check(committed,ref);assert.ok(physical(ref.path).equals(committed));}
 const nextReview=JSON.parse(physical(bidi.support[3].path)),independent=JSON.parse(physical(bidi.support[4].path));assert.equal(nextReview.schema_version,1);assert.equal(nextReview.line,'main');assert.equal(nextReview.status,'reviewed');assert.equal(nextReview.reviews.length,23);assert.equal(independent.line,'main');assert.equal(independent.status,'reviewed-finite-source-dispositions');assert.equal(independent.reviews.length,25);const rowKey=r=>JSON.stringify([r.file,r.module,r.symbol]);for(const key of changed){const id=JSON.stringify(key),old=a.symbol_uses.find(r=>rowKey(r)===id),review=nextReview.reviews.filter(r=>rowKey(r)===id),proof=independent.reviews.filter(r=>rowKey(r)===id);assert.equal(review.length,1);assert.equal(proof.length,1);assert.equal(review[0].conclusion,'removed-use');assert.equal(proof[0].conclusion,'removed-use');assert.deepEqual(proof[0].prior_row,old);assert.equal(review[0].candidate_source_sha256,proof[0].historical_source.sha256);for(const field of ['file','module','symbol','conclusion','reviewer','decision'])assert.equal(review[0][field],proof[0][field]);}
 const coldRaw=physical(COLD_CONTINUATION.path);check(coldRaw,COLD_CONTINUATION);const coldPacket=JSON.parse(coldRaw);
 assert.equal(coldPacket.schema_version,1);assert.equal(coldPacket.role,'main-browser-cold-fault-source-routing');assert.equal(coldPacket.base_head,'fe7bbe6cdb1fea0f7b574a680726b5d677b2749f');assert.deepEqual(coldPacket.previous_packet,INDEPENDENT_CONTINUATION);assert.deepEqual(coldPacket.product_paths,[]);
 assert.deepEqual(coldPacket.updates.map(row=>row.path),['tests/browser_reference_source_probe.mjs','tests/test_browser_reference_source.py','tests/test_browser_reference_proposal.py','tests/test_retained_landscape_tool_replay.py']);
 assert.deepEqual(coldPacket.support.map(row=>row.path),['tests/browser_reference_owned_process.py','tests/test_browser_reference_owned_process.py','tests/browser_reference_cold_partition_protocol.mjs','tests/browser_reference_cold_lifecycle.mjs']);
 for(const[key,value]of Object.entries({source_scope_only:true,cold_worker_count:4,cold_constructions_parallelized:true,ordered_same_subject_late_loop_preserved:true,full_fault_lifetimes_preserved:true,own_process_groups_only:true,original_deadlines_preserved:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(coldPacket[key],value);
 git(['merge-base','--is-ancestor',coldPacket.base_head,'HEAD']);const coldTest=coldPacket.updates.at(-1),coldBefore=git(['show',coldPacket.base_head+':'+coldTest.path]);check(coldBefore,coldTest.before);assert.equal(coldTest.before.path,coldTest.path);assert.equal(coldTest.after.path,coldTest.path);let coldCursor=0;const coldParts=[];
 for(const edit of coldTest.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=coldCursor&&edit.offset<=coldBefore.length);const old=Buffer.from(edit.before);assert.ok(coldBefore.subarray(edit.offset,edit.offset+old.length).equals(old));coldParts.push(coldBefore.subarray(coldCursor,edit.offset),Buffer.from(edit.after));coldCursor=edit.offset+old.length;}
 const coldAfter=Buffer.concat([...coldParts,coldBefore.subarray(coldCursor)]);check(coldAfter,coldTest.after);assert.ok(coldAfter.equals(physical(coldTest.path)));
 const independentRaw=physical(INDEPENDENT_CONTINUATION.path);check(independentRaw,INDEPENDENT_CONTINUATION);const independentPacket=JSON.parse(independentRaw);
 assert.equal(independentPacket.schema_version,1);assert.equal(independentPacket.role,'main-browser-independent-terminal-source-routing');assert.equal(independentPacket.base_head,'fca2e66cb4fcfdc24c960640e8a7237978f3a0c8');assert.deepEqual(independentPacket.previous_packet,BROWSER_OWNER_CONTINUATION);assert.deepEqual(independentPacket.support,[]);assert.deepEqual(independentPacket.product_paths,[]);
 assert.deepEqual(independentPacket.updates.map(row=>row.path),['tests/browser_reference_independent_support.py','tests/test_browser_reference_independent_metadata.py','tests/test_retained_landscape_tool_replay.py']);
 for(const[key,value]of Object.entries({source_scope_only:true,independent_helper_terminal_validation_extended:true,historical_physical_contracts_preserved:true,full_fault_lifetimes_preserved:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(independentPacket[key],value);
 git(['merge-base','--is-ancestor',independentPacket.base_head,'HEAD']);const independentTest=independentPacket.updates.at(-1),independentBefore=git(['show',independentPacket.base_head+':'+independentTest.path]);check(independentBefore,independentTest.before);assert.equal(independentTest.before.path,independentTest.path);assert.equal(independentTest.after.path,independentTest.path);let independentCursor=0;const independentParts=[];
 for(const edit of independentTest.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=independentCursor&&edit.offset<=independentBefore.length);const old=Buffer.from(edit.before);assert.ok(independentBefore.subarray(edit.offset,edit.offset+old.length).equals(old));independentParts.push(independentBefore.subarray(independentCursor,edit.offset),Buffer.from(edit.after));independentCursor=edit.offset+old.length;}
 const independentAfter=Buffer.concat([...independentParts,independentBefore.subarray(independentCursor)]);check(independentAfter,independentTest.after);assert.deepEqual(coldTest.before,independentTest.after);assert.ok(independentAfter.equals(coldBefore));
 const browserRaw=physical(BROWSER_OWNER_CONTINUATION.path);check(browserRaw,BROWSER_OWNER_CONTINUATION);const browserPacket=JSON.parse(browserRaw);
 assert.equal(browserPacket.schema_version,1);assert.equal(browserPacket.role,'main-browser-private-owner-source-routing');assert.equal(browserPacket.base_head,'0c24cebe1908e645ae83617d6acab678010f5a94');assert.deepEqual(browserPacket.previous_packet,CHECKER_CONTEXT_CONTINUATION);assert.deepEqual(browserPacket.support,[]);assert.deepEqual(browserPacket.product_paths,[]);
 assert.deepEqual(browserPacket.updates.map(row=>row.path),['scripts/browser-reference-owner.mjs','scripts/browser-reference-proposal.mjs','scripts/browser-reference-source.mjs','tests/test_retained_landscape_tool_replay.py']);
 for(const[key,value]of Object.entries({source_scope_only:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(browserPacket[key],value);
 git(['merge-base','--is-ancestor',browserPacket.base_head,'HEAD']);const browserTest=browserPacket.updates.at(-1),browserBefore=git(['show',browserPacket.base_head+':'+browserTest.path]);check(browserBefore,browserTest.before);assert.equal(browserTest.before.path,browserTest.path);assert.equal(browserTest.after.path,browserTest.path);let browserCursor=0;const browserParts=[];
 for(const edit of browserTest.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=browserCursor&&edit.offset<=browserBefore.length);const old=Buffer.from(edit.before);assert.ok(browserBefore.subarray(edit.offset,edit.offset+old.length).equals(old));browserParts.push(browserBefore.subarray(browserCursor,edit.offset),Buffer.from(edit.after));browserCursor=edit.offset+old.length;}
 const browserAfter=Buffer.concat([...browserParts,browserBefore.subarray(browserCursor)]);check(browserAfter,browserTest.after);assert.deepEqual(independentTest.before,browserTest.after);assert.ok(browserAfter.equals(independentBefore));
 const contextRaw=physical(CHECKER_CONTEXT_CONTINUATION.path);check(contextRaw,CHECKER_CONTEXT_CONTINUATION);const contextPacket=JSON.parse(contextRaw);
 assert.equal(contextPacket.schema_version,1);assert.equal(contextPacket.role,'main-checker-context-source-routing');assert.equal(contextPacket.base_head,'ca20a693b0b3e07cfea1a58c5faad97bbc12c5a4');assert.deepEqual(contextPacket.previous_packet,CHECKER_COMPARISON_CONTINUATION);assert.deepEqual(contextPacket.support,[]);assert.deepEqual(contextPacket.product_paths,[]);assert.equal(contextPacket.source_owner_update.path,'scripts/checker-reference-owner.mjs');
 assert.deepEqual(contextPacket.updates.map(row=>row.path),['scripts/checker-reference-proposal.mjs','tests/test_retained_landscape_tool_replay.py']);
 for(const[key,value]of Object.entries({source_owner_is_metadata_alias:true,source_scope_only:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(contextPacket[key],value);
 git(['merge-base','--is-ancestor',contextPacket.base_head,'HEAD']);const contextTest=contextPacket.updates.at(-1),contextBefore=git(['show',contextPacket.base_head+':'+contextTest.path]);check(contextBefore,contextTest.before);assert.equal(contextTest.before.path,contextTest.path);assert.equal(contextTest.after.path,contextTest.path);let contextCursor=0;const contextParts=[];
 for(const edit of contextTest.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=contextCursor&&edit.offset<=contextBefore.length);const old=Buffer.from(edit.before);assert.ok(contextBefore.subarray(edit.offset,edit.offset+old.length).equals(old));contextParts.push(contextBefore.subarray(contextCursor,edit.offset),Buffer.from(edit.after));contextCursor=edit.offset+old.length;}
 const contextAfter=Buffer.concat([...contextParts,contextBefore.subarray(contextCursor)]);check(contextAfter,contextTest.after);assert.deepEqual(browserTest.before,contextTest.after);assert.ok(contextAfter.equals(browserBefore));
 const compareRaw=physical(CHECKER_COMPARISON_CONTINUATION.path);check(compareRaw,CHECKER_COMPARISON_CONTINUATION);const comparePacket=JSON.parse(compareRaw);
 assert.equal(comparePacket.schema_version,1);assert.equal(comparePacket.role,'main-checker-owned-comparison-source-routing');assert.equal(comparePacket.base_head,'4dd0eb3f25e4b769664e054179c93d3b8bfef67d');assert.deepEqual(comparePacket.previous_packet,GUARD_TEST_CONTINUATION);assert.deepEqual(comparePacket.support,[]);assert.deepEqual(comparePacket.product_paths,[]);assert.equal(comparePacket.source_owner_update.path,'scripts/checker-owner-source.mjs');
 assert.deepEqual(comparePacket.updates.map(row=>row.path),['scripts/checker-reference-proposal.mjs','tests/checker_reference_source_probe.mjs','tests/test_retained_landscape_tool_replay.py']);
 for(const[key,value]of Object.entries({source_owner_is_metadata_alias:true,source_scope_only:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(comparePacket[key],value);
 git(['merge-base','--is-ancestor',comparePacket.base_head,'HEAD']);const compareTest=comparePacket.updates.at(-1),compareBefore=git(['show',comparePacket.base_head+':'+compareTest.path]);check(compareBefore,compareTest.before);assert.equal(compareTest.before.path,compareTest.path);assert.equal(compareTest.after.path,compareTest.path);let compareCursor=0;const compareParts=[];
 for(const edit of compareTest.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=compareCursor&&edit.offset<=compareBefore.length);const old=Buffer.from(edit.before);assert.ok(compareBefore.subarray(edit.offset,edit.offset+old.length).equals(old));compareParts.push(compareBefore.subarray(compareCursor,edit.offset),Buffer.from(edit.after));compareCursor=edit.offset+old.length;}
 const compareAfter=Buffer.concat([...compareParts,compareBefore.subarray(compareCursor)]);check(compareAfter,compareTest.after);assert.deepEqual(contextTest.before,compareTest.after);assert.ok(compareAfter.equals(contextBefore));
 const guardRaw=physical(GUARD_TEST_CONTINUATION.path);check(guardRaw,GUARD_TEST_CONTINUATION);const guardTests=JSON.parse(guardRaw);
 assert.equal(guardTests.schema_version,1);assert.equal(guardTests.role,'main-current-tool-guard-test-source-routing');assert.equal(guardTests.base_head,'3dd2288fd9fa8b663921953e2950e423346bccb0');assert.deepEqual(guardTests.previous_packet,STAGE_CONTINUATION);assert.deepEqual(guardTests.support,[]);assert.deepEqual(guardTests.product_paths,[]);
 assert.deepEqual(guardTests.updates.map(row=>row.path),['tests/finite_reference_batch_probe.mjs','tests/test_finite_reference_batch.py','tests/current_tool_guard_graph_probe.mjs','tests/test_current_tool_guard_graph.py','tests/test_retained_landscape_tool_replay.py']);
 for(const[key,value]of Object.entries({source_scope_only:true,root_transaction_policy_changed:false,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(guardTests[key],value);
 git(['merge-base','--is-ancestor',guardTests.base_head,'HEAD']);const guardTest=guardTests.updates.at(-1),guardBefore=git(['show',guardTests.base_head+':'+guardTest.path]);check(guardBefore,guardTest.before);assert.equal(guardTest.before.path,guardTest.path);assert.equal(guardTest.after.path,guardTest.path);let guardCursor=0;const guardParts=[];
 for(const edit of guardTest.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=guardCursor&&edit.offset<=guardBefore.length);const old=Buffer.from(edit.before);assert.ok(guardBefore.subarray(edit.offset,edit.offset+old.length).equals(old));guardParts.push(guardBefore.subarray(guardCursor,edit.offset),Buffer.from(edit.after));guardCursor=edit.offset+old.length;}
 const guardAfter=Buffer.concat([...guardParts,guardBefore.subarray(guardCursor)]);check(guardAfter,guardTest.after);assert.deepEqual(compareTest.before,guardTest.after);assert.ok(guardAfter.equals(compareBefore));
 const stageRaw=physical(STAGE_CONTINUATION.path);check(stageRaw,STAGE_CONTINUATION);const stage=JSON.parse(stageRaw);
 assert.equal(stage.schema_version,1);assert.equal(stage.role,'main-current-inventory-sass-stage-routing');assert.equal(stage.base_head,'3fe0132d7e4e4132de684f780750881040c3d78e');assert.deepEqual(stage.previous_packet,SASS_CONTINUATION);assert.deepEqual(stage.support,[]);
 assert.deepEqual(stage.updates.map(row=>row.path),[paths[0],'scripts/sass-wrapper-notice-subject.mjs','scripts/upstream-sass-inspection-admission.mjs','tests/test_retained_landscape_tool_replay.py']);
 for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,theme_module_contract_changed:false,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(stage[key],value);
 git(['merge-base','--is-ancestor',stage.base_head,'HEAD']);const stageImages=new Map();
 const packedRosterPath=paths[0],packedRosterParent='07dbfec67774179b6724d1390673b5a40ae208c4';
 const packedRosterCommit='369958bfc7165d7b7a51425895467545a1e36043';
 const packedRosterRef={path:packedRosterPath,sha256:'307669389a2c5be57fc85aed10c067db35dd3099104192f58dbd49009f602144',bytes:93263};
 assert.equal(git(['rev-list','--parents','-n','1',packedRosterCommit]).toString().trim(),packedRosterCommit+' '+packedRosterParent);
 assert.deepEqual(git(['diff','--name-status','--no-renames',packedRosterParent,packedRosterCommit]).toString().trim().split('\n'),
  ['M\t'+packedRosterPath]);
 const retainedValidationParent='bac135e392fecd8c77f116b11319ba845f9a2801';
 const retainedValidationCommit='3e5a1aceedb0a008a97d8e284c6a297da1321ff4';
 const validationSourceRef={path:'scripts/retained-upstream-validation-source.mjs',
  sha256:'fe9e3c0c065dc8e4b37bf62fb6f363ec2e8627ec911d99efcc3fb9df54c70f0a',bytes:6529};
 assert.equal(git(['rev-list','--parents','-n','1',retainedValidationCommit]).toString().trim(),
  retainedValidationCommit+' '+retainedValidationParent);
 assert.deepEqual(git(['diff','--name-status','--no-renames',retainedValidationParent,retainedValidationCommit])
  .toString().trim().split('\n'),['M\t'+packedRosterPath,'A\t'+validationSourceRef.path]);
 git(['merge-base','--is-ancestor',retainedValidationCommit,'HEAD']);
 const selectionJudgmentParent='0e82e20b3c10146d71aacfbce56ac80171be97be';
 const selectionJudgmentCommit='cf2be86fd31cecafb1d9485247e9197082f6432b';
 const selectionJudgmentProbe='tests/retained_selection_metadata_context_probe.mjs';
 assert.equal(git(['rev-list','--parents','-n','1',selectionJudgmentCommit]).toString().trim(),
  selectionJudgmentCommit+' '+selectionJudgmentParent);
 assert.deepEqual(git(['diff','--name-status','--no-renames',selectionJudgmentParent,selectionJudgmentCommit])
  .toString().trim().split('\n'),['M\t'+packedRosterPath,'M\t'+selectionJudgmentProbe]);
 git(['merge-base','--is-ancestor',selectionJudgmentCommit,'HEAD']);
 assert.equal(git(['log','--format=%H','--reverse',packedRosterParent+'..HEAD','--',packedRosterPath]).toString().trim(),
  [packedRosterCommit,retainedFrameCommit,retainedValidationCommit,selectionJudgmentCommit].join('\n'));
 const packedRosterBefore=git(['show',packedRosterParent+':'+packedRosterPath]);
 const packedRosterAfter=git(['show',packedRosterCommit+':'+packedRosterPath]);
 check(packedRosterAfter,packedRosterRef);
 const retainedFrameBefore=git(['show',retainedFrameParent+':'+packedRosterPath]);
 const retainedFrameAfter=git(['show',retainedFrameCommit+':'+packedRosterPath]);
 const retainedFrameRef={path:packedRosterPath,sha256:'a36dba1355243996beba47510a6f9027969ff3e8ffe6f070d40a8a043c2ad052',bytes:94136};
 assert.ok(equal(packedRosterAfter,retainedFrameBefore));
 check(retainedFrameAfter,retainedFrameRef);
 const validationOwnerRef={path:packedRosterPath,
  sha256:'5c29783bbb881cf29c1bb29cbcb1651d527db345ca73f0c83810835fe8d225eb',bytes:94545};
 const validationOwnerImage=git(['show',retainedValidationCommit+':'+packedRosterPath]);
 assert.ok(equal(git(['show',retainedValidationParent+':'+packedRosterPath]),retainedFrameAfter));
 check(validationOwnerImage,validationOwnerRef);
 check(git(['show',retainedValidationCommit+':'+validationSourceRef.path]),validationSourceRef);
 const selectionJudgmentRef={path:packedRosterPath,
  sha256:'afc7b53cd636d79f47ecce313f04ef446a169ee0a51fd4b5b111625256300d35',bytes:95707};
 const selectionJudgmentImage=git(['show',selectionJudgmentCommit+':'+packedRosterPath]);
 assert.ok(equal(git(['show',selectionJudgmentParent+':'+packedRosterPath]),validationOwnerImage));
 check(selectionJudgmentImage,selectionJudgmentRef);
 assert.ok(equal(physical(packedRosterPath),selectionJudgmentImage));
 for(const update of stage.updates.filter(row=>[paths[0],'tests/test_retained_landscape_tool_replay.py'].includes(row.path))){
  assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const before=git(['show',stage.base_head+':'+update.path]);check(before,update.before);let cursor=0;const parts=[];
  for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}
  const after=Buffer.concat([...parts,before.subarray(cursor)]);check(after,update.after);
  const expected=update.path===packedRosterPath?packedRosterBefore:guardBefore;
  assert.ok(after.equals(expected));stageImages.set(update.path,{update,before,after});
 }
 const testRaw=physical(TEST_CONTINUATION.path);check(testRaw,TEST_CONTINUATION);const test=JSON.parse(testRaw);
 assert.equal(test.schema_version,1);assert.equal(test.role,'main-current-inventory-test-source-routing');assert.equal(test.base_head,'c2ae34b7664907b3add5951f357a922b9fed0d8e');assert.deepEqual(test.previous_packet,WRAPPER_CONTINUATION);
 assert.deepEqual(test.source_anchor,{packet:LATE_CONTINUATION,support_index:80});assert.deepEqual(test.support,[]);
 for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,theme_module_contract_changed:false,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(test[key],value);
 assert.deepEqual(test.updates.map(row=>row.path),['tests/test_retained_landscape_tool_replay.py']);git(['merge-base','--is-ancestor',test.base_head,'HEAD']);
 const testUpdate=test.updates[0];assert.equal(testUpdate.before.path,testUpdate.path);assert.equal(testUpdate.after.path,testUpdate.path);
 const anchorRaw=physical(LATE_CONTINUATION.path);check(anchorRaw,LATE_CONTINUATION);assert.deepEqual(JSON.parse(anchorRaw).support[80],testUpdate.before);
 const testBefore=git(['show',test.base_head+':'+testUpdate.path]);check(testBefore,testUpdate.before);
 let testCursor=0;const testParts=[];assert.equal(testUpdate.edits.length,2);
 for(const edit of testUpdate.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=testCursor&&edit.offset<=testBefore.length);const old=Buffer.from(edit.before);assert.ok(testBefore.subarray(edit.offset,edit.offset+old.length).equals(old));testParts.push(testBefore.subarray(testCursor,edit.offset),Buffer.from(edit.after));testCursor=edit.offset+old.length;}
 const testAfter=Buffer.concat([...testParts,testBefore.subarray(testCursor)]);check(testAfter,testUpdate.after);
 const sassRaw=physical(SASS_CONTINUATION.path);check(sassRaw,SASS_CONTINUATION);const sass=JSON.parse(sassRaw);
 assert.equal(sass.schema_version,1);assert.equal(sass.role,'main-current-inventory-sass-source-routing');assert.equal(sass.base_head,'94f7fdf857ef3472001091e0e443cd64718f3810');assert.deepEqual(sass.previous_packet,TEST_CONTINUATION);assert.deepEqual(sass.support,[]);
 assert.deepEqual(sass.updates.map(row=>row.path),['scripts/current-sass-inspection-scope.mjs','tests/current_sass_c04_scope_probe.mjs','tests/current_sass_c04_fresh_probe.mjs','tests/test_current_sass_c04_scope.py','tests/sass_inspection_scope_probe.mjs','tests/test_sass_inspection_scope.py',testUpdate.path]);
 for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,theme_module_contract_changed:false,css_or_artifact_admission_granted:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(sass[key],value);
 git(['merge-base','--is-ancestor',sass.base_head,'HEAD']);const latestTest=sass.updates.at(-1);assert.deepEqual(latestTest.before,testUpdate.after);assert.equal(latestTest.path,testUpdate.path);assert.equal(latestTest.after.path,testUpdate.path);
 assert.ok(git(['show',sass.base_head+':'+testUpdate.path]).equals(testAfter));let latestCursor=0;const latestParts=[];assert.equal(latestTest.edits.length,2);
 for(const edit of latestTest.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=latestCursor&&edit.offset<=testAfter.length);const old=Buffer.from(edit.before);assert.ok(testAfter.subarray(edit.offset,edit.offset+old.length).equals(old));latestParts.push(testAfter.subarray(latestCursor,edit.offset),Buffer.from(edit.after));latestCursor=edit.offset+old.length;}
 const testLatest=Buffer.concat([...latestParts,testAfter.subarray(latestCursor)]);check(testLatest,latestTest.after);const stageTest=stageImages.get(testUpdate.path);assert.deepEqual(stageTest.update.before,latestTest.after);assert.ok(testLatest.equals(stageTest.before));
 assert.deepEqual(guardTest.before,stageTest.update.after);assert.ok(guardBefore.equals(stageTest.after));
 // The old support remains Git comparison DATA. Current guards below bind the
 // actual afterimage, and no old wrapper bytes are supplied as current source.
 const de40Ref={path:'compatibility/rc/main-current-inventory-de40-helper-source-v1.json',sha256:'2137114a9bb60a19e3c1537f5709180349bde7a635fff1408d0ff2cb06da427e',bytes:3254};const de40Raw=physical(de40Ref.path);check(de40Raw,de40Ref);const de40=JSON.parse(de40Raw);assert.equal(de40.schema_version,1);assert.equal(de40.role,'main-current-inventory-de40-helper-source-successor');assert.equal(de40.source_parent,'69f3b50c4f2352a9cf886023c9d8f9384dac75d7');assert.equal(de40.source_commit,'16d813c667e6e0a40462a95cf5550feddb9dbc1f');assert.equal(git(['rev-list','--parents','-n','1',de40.source_commit]).toString().trim(),de40.source_commit+' '+de40.source_parent);git(['merge-base','--is-ancestor',de40.source_commit,'HEAD']);assert.equal(de40.source_scope_only,true);assert.equal(de40.historical_programs_executed,false);assert.equal(de40.artifact_or_audit_admission_granted,false);assert.equal(de40.g11_claim,'not-passed');assert.deepEqual(de40.updates.map(x=>x.path),['scripts/upstream-candidate-source-evidence.mjs','scripts/upstream-individual-evidence-scope.mjs']);const de40Images=new Map();for(const update of de40.updates){const old=git(['show',de40.source_parent+':'+update.path]),committed=git(['show',de40.source_commit+':'+update.path]);check(old,update.before);check(committed,update.after);let cursor=0;const parts=[];for(const e of update.edits){assert.deepEqual(Object.keys(e).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(e.offset)&&e.offset>=cursor);const bytes=Buffer.from(e.before);assert.ok(old.subarray(e.offset,e.offset+bytes.length).equals(bytes));parts.push(old.subarray(cursor,e.offset),Buffer.from(e.after));cursor=e.offset+bytes.length;}parts.push(old.subarray(cursor));assert.ok(Buffer.concat(parts).equals(committed));de40Images.set(update.path,{update,before:old,after:committed});}
 // Exact later source changes for the window-table inherited evidence route.
 const windowRef={path:'compatibility/rc/current-inventory-window-table-source-routing-v1.json',sha256:'abc81a71f5f0cb569b0fda08bc555a4bfdcabe0025763d89ae17cf16acae42a8',bytes:1746},windowRaw=physical(windowRef.path);check(windowRaw,windowRef);const windowPacket=JSON.parse(windowRaw);
 assert.equal(windowPacket.schema_version,1);assert.equal(windowPacket.role,'current-inventory-window-table-source-routing-successor');assert.equal(windowPacket.source_parent,'5699d6e556b2f248f80eae9460d41fd24d0fc371');assert.equal(windowPacket.source_commit,'4b2dde5cdbfc4e79e97d661d0eddfffbfde4ab26');for(const [key,value] of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(windowPacket[key],value);assert.equal(git(['rev-list','--parents','-n','1',windowPacket.source_commit]).toString().trim(),windowPacket.source_commit+' '+windowPacket.source_parent);git(['merge-base','--is-ancestor',windowPacket.source_commit,'HEAD']);
 assert.deepEqual(windowPacket.updates.map(x=>x.path),['scripts/check-upstream-audit-disposition.mjs','scripts/upstream-individual-evidence-scope.mjs']);const windowImages=new Map();for(const update of windowPacket.updates){assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);assert.deepEqual(git(['log','--format=%H','--reverse',windowPacket.source_parent+'..4efde3a09297b36e126e547417a945bfd5709149','--',update.path]).toString().trim().split('\n'),[windowPacket.source_commit,'4efde3a09297b36e126e547417a945bfd5709149']);const previous=bidiImages.get(update.path)??de40Images.get(update.path);assert.ok(previous);assert.deepEqual(previous.update.after,update.before);const before=git(['show',windowPacket.source_parent+':'+update.path]),after=git(['show',windowPacket.source_commit+':'+update.path]);check(before,update.before);check(after,update.after);assert.ok(previous.after.equals(before));assert.equal(update.edits.length,1);const edit=update.edits[0];assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=0&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));assert.ok(Buffer.concat([before.subarray(0,edit.offset),Buffer.from(edit.after),before.subarray(edit.offset+old.length)]).equals(after));windowImages.set(update.path,{update,before,after});}
 for(const [path,row] of [...bidiImages,...de40Images])if(!windowImages.has(path)&&path!=='scripts/authored-use-inventory.mjs')assert.ok(physical(path).equals(row.after));
 const supportComparison=ref=>{const de40Row=de40Images.get(ref.path);if(de40Row){assert.deepEqual(ref,de40Row.update.before);return Buffer.from(de40Row.before);}const bidiRow=bidiImages.get(ref.path);if(bidiRow){assert.deepEqual(ref,bidiRow.update.before);check(physical(ref.path),(callerImages.get(ref.path)?.update??windowImages.get(ref.path)?.update??bidiRow.update).after);return Buffer.from(bidiRow.before);}const metadataRow=metadataImages.get(ref.path);if(metadataRow&&!retainedImages.has(ref.path)){assert.deepEqual(ref,metadataRow.update.before);check(physical(ref.path),metadataRow.update.after);return Buffer.from(metadataRow.before);}const lateRow=lateImages.get(ref.path);if(lateRow){assert.deepEqual(ref,lateRow.update.before);check(physical(ref.path),lateRow.update.after);return Buffer.from(lateRow.before);}if(ref.path!==testUpdate.path)return physical(ref.path);assert.deepEqual(ref,testUpdate.before);assert.ok(physical(ref.path).equals(coldAfter));return Buffer.from(testBefore);};
 const currentSupport=ref=>{const de40Row=de40Images.get(ref.path);if(de40Row){assert.deepEqual(ref,de40Row.update.before);return (callerImages.get(ref.path)?.update??windowImages.get(ref.path)?.update??de40Row.update).after;}const bidiRow=bidiImages.get(ref.path);if(bidiRow){assert.deepEqual(ref,bidiRow.update.before);return (callerImages.get(ref.path)?.update??windowImages.get(ref.path)?.update??bidiRow.update).after;}const metadataRow=metadataImages.get(ref.path);if(metadataRow&&!retainedImages.has(ref.path)){assert.deepEqual(ref,metadataRow.update.before);return metadataRow.update.after;}const lateRow=lateImages.get(ref.path);if(lateRow){assert.deepEqual(ref,lateRow.update.before);return lateRow.update.after;}if(ref.path!==testUpdate.path)return ref;assert.deepEqual(ref,testUpdate.before);return coldTest.after;};
 const rows=new Map();
 for(const row of packet.updates){
  assert.equal(row.before.path,row.path);assert.equal(row.after.path,row.path);const before=git(['show',packet.base_head+':'+row.path]);check(before,row.before);
  let cursor=0;const parts=[];assert.ok(Array.isArray(row.edits)&&row.edits.length>0);
  for(const edit of row.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);assert.equal(typeof edit.before,'string');assert.equal(typeof edit.after,'string');assert.notEqual(edit.before,edit.after);const prior=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+prior.length).equals(prior));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+prior.length;}
  parts.push(before.subarray(cursor));const current=Buffer.concat(parts);check(current,row.after);
  // Each initial image has a finite continuation checked below.
  rows.set(row.path,{before:{...row.before},after:{...row.after},images:new Map([[row.before.sha256,{ref:{...row.before},bytes:Buffer.from(before)}],[row.after.sha256,{ref:{...row.after},bytes:Buffer.from(current)}]])});
 }
 const overlayCiRef={path:'compatibility/rc/main-overlay-ci-inventory-program-continuation-v1.json',
  sha256:'d41b1bccff4749476c203fec2570238989d51bb212ed9fa381d6645b015c6d74',bytes:15686};
 const overlayCiRaw=physical(overlayCiRef.path);
 check(overlayCiRaw,overlayCiRef);
 const overlayCi=JSON.parse(overlayCiRaw);
 assert.equal(overlayCi.schema_version,1);
 assert.equal(overlayCi.line,'main');
 assert.equal(overlayCi.role,'main Overlay CI inventory guard continuation');
 assert.equal(overlayCi.source_scope_only,true);
 assert.equal(overlayCi.historical_programs_executed,false);
 assert.equal(overlayCi.artifact_or_audit_admission_granted,false);
 assert.deepEqual(overlayCi.updates.map(update=>update.path),[paths[2],paths[1]]);
 assert.equal(git(['rev-list','--parents','-n','1',overlayCi.commit]).toString().trim(),
  overlayCi.commit+' '+overlayCi.parent);
 git(['merge-base','--is-ancestor',overlayCi.commit,'HEAD']);
 assert.deepEqual(git(['diff','--name-only','--no-renames',overlayCi.parent,overlayCi.commit])
  .toString().trim().split('\n'),[paths[2],paths[1]]);
 const ownerRoutingRef = {path:'compatibility/rc/main-current-inventory-owner-routing-reuse-v1.json',
  sha256:'83d43feb4fe73498ea4d91e36adddc8848963412346900b403262272b7ff1a66',bytes:2871};
 const ownerRoutingRaw = physical(ownerRoutingRef.path);
 check(ownerRoutingRaw, ownerRoutingRef);
 const ownerRouting = JSON.parse(ownerRoutingRaw);
 assert.equal(ownerRouting.schema_version, 1);
 assert.equal(ownerRouting.line, 'main');
 assert.equal(ownerRouting.role, 'main inventory owner shared source routing');
 assert.deepEqual(ownerRouting.previous_packet, overlayCiRef);
 assert.equal(ownerRouting.source_scope_only, true);
 assert.equal(ownerRouting.historical_programs_executed, false);
 assert.equal(ownerRouting.artifact_or_audit_admission_granted, false);
 const ownerPaths = [paths[2], paths[1]];
 assert.deepEqual(ownerRouting.updates.map(update => update.path), ownerPaths);
 assert.equal(git(['rev-list', '--parents', '-n', '1', ownerRouting.commit]).toString().trim(),
  ownerRouting.commit + ' ' + ownerRouting.parent);
 git(['merge-base', '--is-ancestor', ownerRouting.commit, 'HEAD']);
 assert.deepEqual(git(['diff', '--name-only', '--no-renames', ownerRouting.parent, ownerRouting.commit])
  .toString().trim().split('\n'), ownerPaths);
 for (const path of ownerPaths) {
  const successors=helperCiSources.get(path)??[];
  const history=[ownerRouting.commit,...successors.map(step=>step.commit)];
  assert.equal(git(['log', '--format=%H', '--reverse', overlayCi.commit + '..HEAD', '--', path])
   .toString().trim(), history.join('\n'));
 }
 const callerRef={path:'compatibility/rc/current-inventory-caller-source-595-v1.json',sha256:'e4434a04abdf1ec385a919967d8302729b708c037aae33081a397106a4ad34cc',bytes:31361},callerRaw=physical(callerRef.path);check(callerRaw,callerRef);const caller=JSON.parse(callerRaw);
 assert.equal(caller.schema_version,1);assert.equal(caller.role,'current-inventory-caller-source-successor');for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(caller[key],value);assert.deepEqual(caller.transitions.map(row=>row.path),['scripts/historical-repair-live-source-successor.mjs','scripts/inventory-reference-proposal.mjs','scripts/check-upstream-audit-disposition.mjs','scripts/upstream-individual-evidence-scope.mjs','scripts/inventory-finite-tool-successor.mjs']);assert.deepEqual(caller.transitions.map(row=>row.source_commit),['5959376779dd1fcce209c6077c0afb3b7e466865','5959376779dd1fcce209c6077c0afb3b7e466865','4efde3a09297b36e126e547417a945bfd5709149','4efde3a09297b36e126e547417a945bfd5709149','13801025c266396ff0129fe90a751bea7848ab98']);assert.deepEqual(caller.transitions.map(row=>row.source_parent),['ba462bb008c86f5ceea217b99dd683dd17e065d4','ba462bb008c86f5ceea217b99dd683dd17e065d4','5959376779dd1fcce209c6077c0afb3b7e466865','5959376779dd1fcce209c6077c0afb3b7e466865','4efde3a09297b36e126e547417a945bfd5709149']);assert.deepEqual(caller.transitions.map(row=>row.edits.length),[5,1,3,1,3]);const callerImages=new Map();
 const repairPath = 'scripts/historical-repair-live-source-successor.mjs';
 const repairRef = {path: 'compatibility/rc/current-inventory-historical-repair-source-v1.json',
  sha256: 'a19d222c927076b54d49c90ff002744154d3645b043fdf8ffbdf81be6cba4dea', bytes: 1180};
 const repairRaw = physical(repairRef.path);
 check(repairRaw, repairRef);
 const repair = JSON.parse(repairRaw);
 assert.equal(repair.schema_version, 1);
 assert.equal(repair.role, 'current-inventory-historical-repair-source-successor');
 for (const [key, value] of Object.entries({source_only: true, historical_programs_executed: false,
  historical_packets_rewritten: false, artifact_or_audit_admission_granted: false, g11_claim: 'not-passed'})) {
  assert.equal(repair[key], value);
 }
 assert.deepEqual(repair.prior, callerRef);
 assert.equal(repair.parent, 'b0d514f23004d05185cba180c5526c123d06db27');
 assert.equal(repair.commit, '39cac1775900f116e6416bc8fe19330606c1f77a');
 assert.equal(repair.before.path, repairPath);
 assert.equal(repair.after.path, repairPath);
 assert.deepEqual(repair.support.map(ref => ref.path),
  ['compatibility/rc/historical-repair-live-form-field-checks-source-v1.json']);
 const latestRepairRef = {path: 'compatibility/rc/current-inventory-historical-repair-source-v2.json',
  sha256: '053738e1ad0c0953510931f28ac156c904b10beac9057c9254e88e19d586b665', bytes: 1186};
 const latestRepairRaw = physical(latestRepairRef.path);
 check(latestRepairRaw, latestRepairRef);
 const latestRepair = JSON.parse(latestRepairRaw);
 for (const key of ['schema_version', 'role', 'source_only', 'historical_programs_executed',
  'historical_packets_rewritten', 'artifact_or_audit_admission_granted', 'g11_claim']) {
  assert.equal(latestRepair[key], repair[key]);
 }
 assert.deepEqual(latestRepair.prior, repairRef);
 assert.deepEqual(latestRepair.before, repair.after);
 assert.equal(latestRepair.after.path, repairPath);
 assert.equal(latestRepair.parent, '986934bb60b334b0575eadbbf8de7cf5f9c7b1f3');
 assert.equal(latestRepair.commit, '70d2ca92d3c568659898a9455f06d73ffe1b57e0');
 assert.deepEqual(latestRepair.support.map(ref => ref.path),
  ['compatibility/rc/current-additional-animation-retirements-source-v1.json']);
 const retainedRepairRef = {path: 'compatibility/rc/current-inventory-historical-repair-source-v3.json',
  sha256: '28bfecc9b6cbc483cd57de539a887c0b3ed6803a25ed22c407e36b04561b877b', bytes: 1190};
 const retainedRepairRaw = physical(retainedRepairRef.path);
 check(retainedRepairRaw, retainedRepairRef);
 const retainedRepair = JSON.parse(retainedRepairRaw);
 for (const key of ['schema_version', 'role', 'source_only', 'historical_programs_executed',
  'historical_packets_rewritten', 'artifact_or_audit_admission_granted', 'g11_claim']) {
  assert.equal(retainedRepair[key], repair[key]);
 }
 assert.deepEqual(retainedRepair.prior, latestRepairRef);
 assert.deepEqual(retainedRepair.before, latestRepair.after);
 assert.equal(retainedRepair.after.path, repairPath);
 assert.equal(retainedRepair.commit, '6e5160e0dd4d868740b8da0b10a95ccbbd31c042');
 assert.deepEqual(retainedRepair.support.map(ref => ref.path),
  ['compatibility/rc/historical-repair-retained-product-signature-source-v1.json']);
 const callerRepairRef = {path: 'compatibility/rc/current-inventory-historical-repair-source-v4.json',
  sha256: '4e07e1dc226a402553ce75beb3d60b4c0d69ee7951265e0372daa2ba572c6fa4', bytes: 1181};
 const callerRepairRaw = physical(callerRepairRef.path);
 check(callerRepairRaw, callerRepairRef);
 const callerRepair = JSON.parse(callerRepairRaw);
 for (const key of ['schema_version', 'role', 'source_only', 'historical_programs_executed',
  'historical_packets_rewritten', 'artifact_or_audit_admission_granted', 'g11_claim']) {
  assert.equal(callerRepair[key], repair[key]);
 }
 assert.deepEqual(callerRepair.prior, retainedRepairRef);
 assert.deepEqual(callerRepair.before, retainedRepair.after);
 assert.equal(callerRepair.after.path, repairPath);
 assert.equal(callerRepair.parent, retainedRepair.commit);
 assert.equal(callerRepair.commit, '866b4955ac8a18246d6ccccba23e8f3020c1b415');
 assert.deepEqual(callerRepair.support.map(ref => ref.path),
  ['compatibility/rc/historical-repair-retained-caller-sources-v1.json']);
 const binaryRepairRef = {path: 'compatibility/rc/current-inventory-historical-repair-source-v5.json',
  sha256: '3879d8d0796fdc569a97f522c563fa5c002cb554b54dc604efa7056b3f741fae', bytes: 977};
 const binaryRepairRaw = physical(binaryRepairRef.path);
 check(binaryRepairRaw, binaryRepairRef);
 const binaryRepair = JSON.parse(binaryRepairRaw);
 for (const key of ['schema_version', 'role', 'source_only', 'historical_programs_executed',
  'historical_packets_rewritten', 'artifact_or_audit_admission_granted', 'g11_claim']) {
  assert.equal(binaryRepair[key], repair[key]);
 }
 assert.deepEqual(binaryRepair.prior, callerRepairRef);
 assert.deepEqual(binaryRepair.before, callerRepair.after);
 assert.equal(binaryRepair.after.path, repairPath);
 assert.equal(binaryRepair.commit, 'c3c1bd8ec0790c221d96859e81b788e951fda8a1');
 assert.deepEqual(binaryRepair.support, []);
 const a11yRepairRef = {path: 'compatibility/rc/current-inventory-historical-repair-source-v6.json',
  sha256: '785858947a254c6f1f73a2d076e709780554269e6236d07836e15e0f92772532', bytes: 1182};
 const a11yRepairRaw = physical(a11yRepairRef.path);
 check(a11yRepairRaw, a11yRepairRef);
 const a11yRepair = JSON.parse(a11yRepairRaw);
 for (const key of ['schema_version', 'role', 'source_only', 'historical_programs_executed',
  'historical_packets_rewritten', 'artifact_or_audit_admission_granted', 'g11_claim']) {
  assert.equal(a11yRepair[key], repair[key]);
 }
 assert.deepEqual(a11yRepair.prior, binaryRepairRef);
 assert.deepEqual(a11yRepair.before, binaryRepair.after);
 assert.equal(a11yRepair.after.path, repairPath);
 assert.equal(a11yRepair.commit, '6626da7c310e83ebf0e424d61443f109b4246e4f');
 assert.deepEqual(a11yRepair.support.map(ref => ref.path),
  ['compatibility/rc/historical-repair-a11y-caller-current-source-v2.json']);
 const formFieldRepairRef = {path:'compatibility/rc/current-inventory-historical-repair-source-v7.json',
  sha256:'c7b6fe0db754e136c564d0fbcfc9780fe5ff63c3aa7e6da738846009b91d9c0d',bytes:1186};
 const formFieldRepairRaw = physical(formFieldRepairRef.path);
 check(formFieldRepairRaw,formFieldRepairRef);
 const formFieldRepair = JSON.parse(formFieldRepairRaw);
 for (const key of ['schema_version','role','source_only','historical_programs_executed',
  'historical_packets_rewritten','artifact_or_audit_admission_granted','g11_claim']) {
  assert.equal(formFieldRepair[key],repair[key]);
 }
 assert.deepEqual(formFieldRepair.prior,a11yRepairRef);
 assert.deepEqual(formFieldRepair.before,a11yRepair.after);
 assert.equal(formFieldRepair.after.path,repairPath);
 assert.equal(formFieldRepair.commit,'ec91c6e8db94e22f606331c7197cc378473c9c20');
 assert.deepEqual(formFieldRepair.support.map(ref=>ref.path),
  ['compatibility/rc/historical-repair-current-form-field-retirement-v1.json']);
 const labelRepairRef = {path: 'compatibility/rc/current-inventory-historical-repair-source-v8.json',
  sha256: 'd829d90815f2e918f4926d883d1c4df35b7232db070e7d5d373af9edbb02233e', bytes: 1200};
 const labelRepairRaw = physical(labelRepairRef.path);
 check(labelRepairRaw, labelRepairRef);
 const labelRepair = JSON.parse(labelRepairRaw);
 for (const key of ['schema_version','role','source_only','historical_programs_executed',
  'historical_packets_rewritten','artifact_or_audit_admission_granted','g11_claim']) {
  assert.equal(labelRepair[key],repair[key]);
 }
 assert.deepEqual(labelRepair.prior,formFieldRepairRef);
 assert.deepEqual(labelRepair.before,formFieldRepair.after);
 assert.equal(labelRepair.after.path,repairPath);
 assert.equal(labelRepair.commit,'b59ce9e06e01801df238ff60d16eca86c8df7352');
 assert.deepEqual(labelRepair.support.map(ref=>ref.path),
  ['compatibility/rc/historical-repair-form-field-label-lifetime-retirement-source-v1.json']);
 const a11yFormFieldRepairRef = {path: 'compatibility/rc/current-inventory-historical-repair-source-v9.json',
  sha256: 'a237b162355959a705bed41a978a79443d7c5daae01df23d07400bb6fa942f79', bytes: 1183};
 const a11yFormFieldRepairRaw = physical(a11yFormFieldRepairRef.path);
 check(a11yFormFieldRepairRaw, a11yFormFieldRepairRef);
 const a11yFormFieldRepair = JSON.parse(a11yFormFieldRepairRaw);
 for (const key of ['schema_version','role','source_only','historical_programs_executed',
  'historical_packets_rewritten','artifact_or_audit_admission_granted','g11_claim']) {
  assert.equal(a11yFormFieldRepair[key],repair[key]);
 }
 assert.deepEqual(a11yFormFieldRepair.prior,labelRepairRef);
 assert.deepEqual(a11yFormFieldRepair.before,labelRepair.after);
 assert.equal(a11yFormFieldRepair.after.path,repairPath);
 assert.equal(a11yFormFieldRepair.commit,'2abe015890544b36b622764bb2d05c423e85209b');
 assert.deepEqual(a11yFormFieldRepair.support.map(ref=>ref.path),
  ['compatibility/rc/historical-repair-a11y-caller-current-source-v3.json']);
 const inertDialogRepair = {
  parent:'7b1fd2a37f92e42695c4200f7c6893e0305fe677',
  commit:'cf81fb8aca6aee689d90e8532fd2d2765c1db0a8',
  before:a11yFormFieldRepair.after,
  after:{path:repairPath,sha256:'dbcb042c85dae89c5d788ba26e2adeb23a2f190aafc91fd523194cdaaaceedb8',bytes:37150},
  support:[],
 };
 const dialogPortalRepair = {
  parent:inertDialogRepair.commit,
  commit:'d9c8ee7da6313d058772a2837e634b4f15a16f4d',
  before:inertDialogRepair.after,
  after:{path:repairPath,sha256:'9911863b471793c0bcdf5236bf904bf3a0cbab0fbdc7548b35b5a210120ea154',bytes:38562},
  support:[],
 };
 const dialogSelectCallerRepair = {
  parent:'5d53a885936b5840582891b9f13ed961ef390f1f',
  commit:'27650c709fe0667ee27008da004acba1348fc8b9',
  before:dialogPortalRepair.after,
  after:{path:repairPath,sha256:'747a1dcd2d478b50a7fac7006fee94db5e3b0562a0f4044788fe997edbf89ad5',bytes:40606},
  support:[],
 };
 const dialogSelectEvidenceRepair = {
  parent:'6aa658dcbb054d0611831bdd5509181de927781e',
  commit:'0f1f439138f4c48513cbd8f8ac33db8c89d321c9',
  before:dialogSelectCallerRepair.after,
  after:{path:repairPath,sha256:'9e4d66002fa2288ca383b17b48bc87f7facb5390c985f67ae401ce81c7ed4228',bytes:42209},
  support:[],
 };
 const lazyMenuCallerRepair = {
  parent:'cd7d448bc865ce5c158dedd022326bf4ef1a2e93',
  commit:'f9bbcd0a8f3e93ab6c448f2c130c5fdada1b5d18',
  before:dialogSelectEvidenceRepair.after,
  after:{path:repairPath,sha256:'78a669adcfe1aca6e09b844abe952582b364d892b3ae18394b72afdf5ab5f3ed',bytes:44150},
  support:[],
 };
 const lazyMenuTransitionReader = {
  parent:'887ac23d371b3b72c2376bb436a16d275ed6bd18',
  commit:'799961be0480aef9cba08e2aa831798dda67adf5',
  before:lazyMenuCallerRepair.after,
  after:{path:repairPath,sha256:'fd034171125e19ca7f6ec6595ad1e2540bf8030c63a076d813bf4d83f3ba8e3a',bytes:43990},
  support:[],
 };
 const autocompleteLandscapeReader = {
  parent:'31417b228009ae6f7eaa4275624355489fb8f0db',
  commit:'f741b0aa658dd78545c905c6c330f6b06d1d90b2',
  before:lazyMenuTransitionReader.after,
  after:{path:repairPath,sha256:'83a2c46f3e32d78a3fd1cf204744da1086f3ab349ab7a499bb61f62f2fb6722a',bytes:44678},
  support:[],
 };
 const callerEvidenceReader = {
  parent:'fc2685befdf0d7d4af0027114e596a811eb7b5fd',
  commit:'bcac9b43420225db2281fbe4e9ab1a5326fd14f2',
  before:autocompleteLandscapeReader.after,
  after:{path:repairPath,sha256:'1e49c2848b4077b63fb4c7113c049d6a648394e5b9dddaf5de061a9d6573624a',bytes:47947},
  support:[],
 };
 const motionProviderReader = {
  parent:'fe9aa369d70b4f087cff7e03f1e45fa655688514',
  commit:'0d831a5cfcb1e444400edb5a619c1154f3c275f3',
  before:callerEvidenceReader.after,
  after:{path:repairPath,sha256:'0a5a4598e6458e2d0e1dfe04d7dd6e725fcc8121711bababc1e606338b9ab709',bytes:48634},
  support:[],
 };
 const mediaMatcherReader = {
  parent:'f62f3749e67d94fe26c73bb500df2d5dafc4d03e',
  commit:'4be720bc59fdc650d789c983f4aec627aba56958',
  before:motionProviderReader.after,
  after:{path:repairPath,sha256:'2fba877e4a6b6dd6a7a43c7f54b397e4d3e731f3e8c6c67649cf0288ed0af7a3',bytes:50381},
  support:[],
 };
 const controlContinuityReader = {parent:'4c2b2e4c554e889115aa0b1decf7e1607f6c7218',commit:'01ec0012169832fb8e56afea370db7557c0565a7',
   before:{path:repairPath,sha256:'2fba877e4a6b6dd6a7a43c7f54b397e4d3e731f3e8c6c67649cf0288ed0af7a3',bytes:50381},
   after:{path:repairPath,sha256:'793b1660d509851c0b0a87d12a70da913ae192a69c58f6eba73016587812cd63',bytes:50927},support:[]};
 const repairEpochs = [repair, latestRepair, retainedRepair, callerRepair, binaryRepair, a11yRepair,
  formFieldRepair,labelRepair,a11yFormFieldRepair,inertDialogRepair,dialogPortalRepair,dialogSelectCallerRepair,
  dialogSelectEvidenceRepair,lazyMenuCallerRepair,lazyMenuTransitionReader,autocompleteLandscapeReader,callerEvidenceReader,motionProviderReader,mediaMatcherReader,controlContinuityReader];
 const sassCheckerRef = {path: 'compatibility/rc/main-sass-checker-callback-source-v1.json',
  sha256: '50a8f6933696ace677bc7ee653ea6fa84ceff37e322ec4c876ff2831eb1f47d2', bytes: 2601};
 const sassCheckerRaw = physical(sassCheckerRef.path);
 check(sassCheckerRaw, sassCheckerRef);
 const sassChecker = JSON.parse(sassCheckerRaw);
 const checkerPath = 'scripts/check-upstream-audit-disposition.mjs';
 assert.equal(sassChecker.schema_version, 1);
 assert.equal(sassChecker.role, 'main-sass-inspection-checker-callback-source');
 assert.equal(sassChecker.before.path, checkerPath);
 assert.equal(sassChecker.after.path, checkerPath);
 assert.equal(sassChecker.source_only, true);
 assert.equal(sassChecker.historical_programs_executed, false);
 assert.equal(sassChecker.artifact_or_audit_admission_granted, false);
 assert.equal(sassChecker.g11_claim, 'not-passed');
 assert.equal(git(['rev-list', '--parents', '-n', '1', sassChecker.source_commit]).toString().trim(),
  sassChecker.source_commit + ' ' + sassChecker.source_parent);
 const sassCheckerBefore = git(['show', sassChecker.source_parent + ':' + checkerPath]);
 const sassCheckerAfter = git(['show', sassChecker.source_commit + ':' + checkerPath]);
 check(sassCheckerBefore, sassChecker.before);
 check(sassCheckerAfter, sassChecker.after);
 let sassOffset = 0;
 const sassEdits = [];
 assert.equal(sassChecker.edits.length, 3);
 for (const edit of sassChecker.edits) {
  assert.deepEqual(Object.keys(edit).sort(), ['after', 'before', 'offset']);
  assert.ok(Number.isSafeInteger(edit.offset) && edit.offset >= sassOffset);
  const old = Buffer.from(edit.before);
  assert.ok(equal(sassCheckerBefore.subarray(edit.offset, edit.offset + old.length), old));
  sassEdits.push(sassCheckerBefore.subarray(sassOffset, edit.offset), Buffer.from(edit.after));
  sassOffset = edit.offset + old.length;
 }
 assert.ok(equal(Buffer.concat([...sassEdits, sassCheckerBefore.subarray(sassOffset)]), sassCheckerAfter));
 const overlaySealRef = {path:'compatibility/rc/main-current-overlay-seal-source-v1.json',
  sha256:'0e5f86334c80b79f9c6e0a419a0dabc0c7ed0e11d6496325c890cb2fd18bf005',bytes:2330};
 const overlaySealRaw=physical(overlaySealRef.path);
 check(overlaySealRaw,overlaySealRef);
 const overlaySeal=JSON.parse(overlaySealRaw);
 assert.equal(overlaySeal.schema_version,1);
 assert.equal(overlaySeal.role,'main-current-overlay-seal-source-programs');
 assert.equal(overlaySeal.line,'main');
 assert.equal(overlaySeal.source_only,true);
 assert.equal(overlaySeal.artifact_or_audit_admission_granted,false);
 const {source_parent:overlaySealParent,source_commit:overlaySealCommit}=overlaySeal;
 assert.equal(git(['rev-list','--parents','-n','1',overlaySealCommit]).toString().trim(),
  overlaySealCommit+' '+overlaySealParent);
 git(['merge-base','--is-ancestor',overlaySealCommit,'HEAD']);
 const overlayChecker=overlaySeal.programs[0];
 assert.equal(overlayChecker.path,checkerPath);
 assert.deepEqual(overlayChecker.before,sassChecker.after);
 assert.equal(overlayChecker.after.path,checkerPath);
 assert.ok(equal(git(['show',overlaySealParent+':'+checkerPath]),sassCheckerAfter));
 const overlayCheckerBytes=git(['show',overlaySealCommit+':'+checkerPath]);
 check(overlayCheckerBytes,overlayChecker.after);
 assert.equal(hash(git(['diff','--full-index','--no-ext-diff','--no-textconv',overlaySealParent,overlaySealCommit,
  '--',checkerPath])),overlayChecker.patch_sha256);
 const individualScopePath = 'scripts/upstream-individual-evidence-scope.mjs';
 const verifierRoutingRefs = [
  {path: 'compatibility/rc/main-current-overlay-structure-readers-v1.json',
   sha256: '3dc108585ba4654b57295945fdeb27c73bd04a328736dffa79c5451580e9597c', bytes: 6373},
  {path: 'compatibility/rc/main-current-verifier-scope-readers-v1.json',
   sha256: '268628f4b008ebdabd0bcbaa4421c0d4ae15d2ec2a9834abc2237941eda1e0cc', bytes: 2336},
  {path: 'compatibility/rc/main-current-portal-lifecycle-readers-v1.json',
   sha256: '1efbb54d450b259ed9f7ead26232a51c112b77309c2288fe771299c561810c6d', bytes: 7499},
  {path: 'compatibility/rc/main-current-table-cell-roles-native-readers-v1.json',
   sha256: 'db53ae94fe7e03e2102f46420ffcb5463f8666f72441127bb45bab72a9d8b20b', bytes: 5197},
  {path: 'compatibility/rc/main-current-key-manager-signals-readers-v1.json',
   sha256: 'f3623fbda75250e9650375dd15295d79b4a48fbf8ce94f4daded8733f27e2b45', bytes: 6205},
  {path: 'compatibility/rc/main-current-focus-traps-readers-v1.json',
   sha256: '6625460a20c4b68d09b66ae305bec8bf205ba8f7d4e71b980c56c74b8a5d522d', bytes: 5126},
  {path: 'compatibility/rc/main-current-datepicker-tree-readers-v1.json',
   sha256: '4be3cd5b1360f68efb06b6fce812ba609dd58915beee149c85653f0c97a92e14', bytes: 8509},
  {path: 'compatibility/rc/main-current-table-sticky-layout-readers-v1.json',
   sha256: '674c21963fba539323b6e884c95d2a13fcc0765357fffcd16cb08164cb860a59', bytes: 6670},
  {path: 'compatibility/rc/main-current-datepicker-touch-style-readers-v1.json',
   sha256: 'f339069c208083b60183b0a36b61536cf3f65be5bce07e6778dd0b54c8a6489d', bytes: 10543},
  {path: 'compatibility/rc/main-current-peer-interactive-style-readers-v1.json',
   sha256: '0bcd2833ed86bef96e6050c93b63cb2b6a30713e9cef132bdd24efa27c537a3f', bytes: 8581},
  {path: 'compatibility/rc/main-current-overlay-lifecycle-readers-v1.json',
   sha256: 'ee71e6ed139af17a75f54bb875c3a3330c453b6b5fc6efd9c2ae67d5b90214dc', bytes: 6174},
  {path: 'compatibility/rc/main-current-peer-collections-readers-v1.json',
   sha256: 'ee699421940cd6f19040bb99807465b2d5eca190c296ec2c46d397adc6910b6a', bytes: 6668},
  {path: 'compatibility/rc/main-datepicker-accessibility-source-v1.json',
   sha256: '9346f140a23a824f2c76130ce34904b768a495ea0e6995cc185c396f58a71a85', bytes: 8926},
  {path: 'compatibility/rc/main-sort-focused-disable-coordinator-source-v1.json',
   sha256: 'ffafd2f8abfc3bbcf666dbdc2fe6a2d6419f4e16177a92e5b7617c437985cd41', bytes: 6439},
  {path: 'compatibility/rc/main-current-input-inherited-source-v1.json',
   sha256: '0931c393718d2dcc1f5685cf0f550420a266186e674fe3feac2718e116e68069', bytes: 6627},
  {path: 'compatibility/rc/main-current-audit-proof-bindings-source-v1.json',
   sha256: '5ad492c4ee66638898cc7abc6fe74824e008b016a521d253e39dd6783a06f3dc', bytes: 2928},
  {path: 'compatibility/rc/main-current-datepicker-header-labels-source-v1.json',
   sha256: 'e268b3d87506080f2679e1aac992513e5910550a13d9ed7ffae7e88fd13411cd', bytes: 10668},
  {path: 'compatibility/rc/main-current-datepicker-navigation-and-forms-source-v1.json',
   sha256: 'de8e321268ae32b7e8cff0d00cbaa348c001f49d440b5923a2eac6c1bc0a4110', bytes: 12298},
 ];
 const verifierRouting = verifierRoutingRefs.map(ref => {
  const raw = physical(ref.path);
  check(raw, ref);
  const packet = JSON.parse(raw);
  assert.equal(packet.line, 'main');
  assert.equal(packet.source_scope_only, true);
  assert.equal(packet.artifact_or_audit_admission_granted, false);
  return packet;
 });
 assert.deepEqual(verifierRouting[1].previous, verifierRoutingRefs[0]);
 const overlayStep = verifierRouting[0].steps[1];
 const sassBatchStep = verifierRouting[1].steps[1];
 assert.deepEqual(verifierRouting[2].previous, {
  path: 'compatibility/rc/main-current-overlay-inventory-owner-v1.json',
  sha256: '025fe57e4222ac9a1247b06b902144ef1096ea9f1508e5a347bb0c0086e6ec61', bytes: 1228,
 });
 const portalStep = verifierRouting[2].steps[3];
 assert.deepEqual(verifierRouting[3].previous, {
  path: 'compatibility/rc/main-current-table-cell-role-supersession-readers-v1.json',
  sha256: 'd255804c50e1dd108a6e3ed587bc77c93280d75e041247b556541da965db3194', bytes: 1585,
 });
 const tableRolesStep = verifierRouting[3].steps[2];
 assert.deepEqual(verifierRouting[4].previous, {
  path: 'compatibility/rc/main-current-table-cell-role-inventory-owner-v1.json',
  sha256: '62cca7754ef19f1af355fda92006c8c17391d6bb439593f3386d033c6b8c1072', bytes: 1236,
 });
 const keyManagerStep = verifierRouting[4].steps[3];
 assert.deepEqual(verifierRouting[5].previous, {
  path: 'compatibility/rc/main-current-archive-reader-source-v1.json',
  sha256: '0f30151deb9394ca24fb1873b02c59d6323bf2161c0f9f4e406d709b1aef99b7', bytes: 2195,
 });
 const focusTrapsStep = verifierRouting[5].steps[2];
 assert.deepEqual(verifierRouting[6].previous, {
  path: 'compatibility/rc/main-current-source-metadata-budget-readers-v1.json',
  sha256: 'e59f5ea6b4066afdc541f456547a244987a00ee654bd5bdca9c8c163944f96f6', bytes: 1582,
 });
 const treeFocusStep = verifierRouting[6].steps[3];
 assert.equal(treeFocusStep.commit, '4254f2689cf77d156e392823e28d8162073eaa1c');
 assert.deepEqual(verifierRouting[7].previous, {
  path: 'compatibility/rc/main-current-datepicker-tree-owner-v1.json',
  sha256: 'bcbd9d483f22075b9e9cd1265620992b0b6437eede57144145c57d4653efaca3', bytes: 1596,
 });
 const tableStickyStep = verifierRouting[7].steps[1];
 assert.equal(tableStickyStep.commit, '0f1b1746c7bff04994606fbe0a0055b015a3c5cb');
 assert.deepEqual(verifierRouting[8].previous, {
  path: 'compatibility/rc/main-current-table-sticky-layout-owner-v1.json',
  sha256: '812998cd0f56636fa957e6f1ccd83d81478e994a7c0bd9e0832d4bb0a54b51a8', bytes: 1229,
 });
 const datepickerStyleStep = verifierRouting[8].steps[2];
 assert.equal(datepickerStyleStep.commit, 'aa81ca85aa8d9a7f1579f4e62fed235bbe6f1540');
 assert.deepEqual(verifierRouting[9].previous, {
  path: 'compatibility/rc/main-current-datepicker-touch-style-owner-v1.json',
  sha256: 'f8ca6398c66977eb6de86a95d7fb9a9521a4a9a4333ab121b3af6bf7d62c6263', bytes: 1243,
 });
 const interactiveStyleStep = verifierRouting[9].steps[2];
 assert.equal(interactiveStyleStep.commit, '092dcd1005f9cc51925b90abd6ab4d16d03932c0');
 assert.deepEqual(verifierRouting[10].previous, {
  path: 'compatibility/rc/main-current-dialog-inert-sass-inventory-v1.json',
  sha256: 'ab3da04ade666a5f6972fee81cbcdec4c8c672ced8e6c1faf2de030304898af1', bytes: 1606,
 });
 const overlayLifecycleStep = verifierRouting[10].steps[1];
 assert.equal(overlayLifecycleStep.commit, '36de70f373f858614f7edadead9bfd3daa24fdf8');
 assert.deepEqual(verifierRouting[11].previous, {
  path: 'compatibility/rc/main-current-sass-inspection-dialog-authored-readers-v1.json',
  sha256: '7cba2e270b7c3e01d2854ada9aaec329eef8da0ba25826b697071b7da90b6f76', bytes: 3744,
 });
 const peerCollectionsStep = verifierRouting[11].steps[1];
 assert.equal(peerCollectionsStep.commit, '9cff980a6ebf7bdb4cd2c31e0531442c54c09a6a');
 const accessibilityRouting = verifierRouting[12];
 assert.equal(accessibilityRouting.role, 'main Datepicker accessibility fixture and inventory source transitions');
 const datepickerAccessibilityStep = accessibilityRouting.steps[0];
 assert.equal(datepickerAccessibilityStep.commit, '2c5c452245b4590a35df4ef58d06eec4f826b94f');
 const sortRouting = verifierRouting[13];
 assert.equal(sortRouting.role, 'main Sort focused-disable coordinated browser source review');
 assert.deepEqual(sortRouting.previous, {
  path: 'compatibility/rc/main-sort-focused-disable-ledger-source-v1.json',
  sha256: '14e8456f53035da6dbcfa15aef9d37feb5abb3e05f09d0404982e87d30cb0efa', bytes: 2990,
 });
 const sortStep = sortRouting.steps[0];
 assert.equal(sortStep.commit, '5799b6516a1702942534f7cdeabe809ca7ffe851');
 const inputRouting = verifierRouting[14];
 assert.equal(inputRouting.role, 'main inherited Input native evidence');
 const inputStep = inputRouting.steps[1];
 assert.equal(inputStep.commit, '73da51787ee589d0987555d085cbb6c89e78b5c9');
 const auditBindingRouting = verifierRouting[15];
 assert.equal(auditBindingRouting.role, 'main exact audit proof registry and source bindings');
 assert.deepEqual(auditBindingRouting.previous, verifierRoutingRefs[14]);
 const auditBindingStep = auditBindingRouting.steps[0];
 assert.equal(auditBindingStep.commit, '492861f486e2965775e4ac55b32ca677bd10141f');
 const headerLabelsRouting = verifierRouting[16];
 assert.equal(headerLabelsRouting.role, 'main Datepicker navigation labels and range input presentation evidence');
 const headerLabelsStep = headerLabelsRouting.steps[3];
 assert.equal(headerLabelsStep.commit, 'b5ca2e38450f4e6f25535f30867f801bcf69ffe3');
 const datepickerFormsRouting = verifierRouting[17];
 assert.equal(datepickerFormsRouting.role, 'main Datepicker navigation timing and forms update evidence');
 const datepickerFormsStep = datepickerFormsRouting.steps[4];
 assert.equal(datepickerFormsStep.commit, '4ba38a38868196de7480a48e1ac6a8002e964c3c');
 assert.equal(overlayStep.commit, '62e23abfb582f4327694c2e5b19340fbeab5e353');
 assert.equal(sassBatchStep.commit, '26998b4420951e56065a6d9e16f3705a45c6d89b');
 assert.equal(portalStep.commit, '2f098d408ebda06808c0006629d74d54f4df7a1d');
 assert.equal(tableRolesStep.commit, 'c5737f5b72b3a72550db906e98159eda07c57e02');
 assert.equal(keyManagerStep.commit, 'd6ce5d95c975ad4fc1e5c102b666c93457e88cd9');
 assert.equal(focusTrapsStep.commit, 'cdba086129c656734043536b51ceb0a458fb1d0e');
 for (const {commit, parent} of [overlayStep, sassBatchStep, portalStep, tableRolesStep, keyManagerStep,
  focusTrapsStep, treeFocusStep, tableStickyStep, datepickerStyleStep, interactiveStyleStep,
  overlayLifecycleStep, peerCollectionsStep, datepickerAccessibilityStep, sortStep, inputStep,
  auditBindingStep, headerLabelsStep, datepickerFormsStep]) {
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(),
   commit + ' ' + parent);
  git(['merge-base', '--is-ancestor', commit, 'HEAD']);
 }
 const verifiedCurrent = (path, initialRef, initialBytes, steps) => {
  let ref = initialRef;
  let bytes = initialBytes;
  const archived = [];
  for (const {parent, commit, updates} of steps) {
   const update = updates.find(candidate => candidate.path === path);
   assert.deepEqual(update.before, ref);
   assert.equal(update.after.path, path);
   assert.ok(equal(git(['show', parent + ':' + path]), bytes));
   archived.push({ref, bytes});
   ref = update.after;
   bytes = git(['show', commit + ':' + path]);
   check(bytes, ref);
  }
  assert.ok(equal(physical(path), bytes), 'current source transition does not match ' + path);
  return {ref, bytes, archived};
 };
 const checkerSteps = [overlayStep, sassBatchStep, portalStep, tableRolesStep, keyManagerStep,
  focusTrapsStep, treeFocusStep, tableStickyStep, interactiveStyleStep, overlayLifecycleStep,
  peerCollectionsStep, sortStep, inputStep];
 const individualScopeSteps = [overlayStep, portalStep, tableRolesStep, keyManagerStep, focusTrapsStep,
  treeFocusStep, tableStickyStep, interactiveStyleStep, peerCollectionsStep, sortStep, inputStep,
  auditBindingStep];
 const individualScopeCommits = individualScopeSteps.map(({commit}) => commit);
 const currentChecker = verifiedCurrent(checkerPath, overlayChecker.after, overlayCheckerBytes,
  checkerSteps);
 const checkerCommits = [sassChecker.source_commit, overlaySealCommit,
  ...checkerSteps.map(({commit}) => commit)];

 for(const update of caller.transitions){assert.equal(git(['rev-list','--parents','-n','1',update.source_commit]).toString().trim(),update.source_commit+' '+update.source_parent);git(['merge-base','--is-ancestor',update.source_commit,'HEAD']);assert.deepEqual(git(['log','--format=%H','--reverse',update.source_parent+'..HEAD','--',update.path]).toString().trim().split('\n'),update.path==='scripts/inventory-reference-proposal.mjs'?[update.source_commit,'ecbb2126f24aab9eed97ba9082085c9c494787e9',selectLayoutPrograms.get(update.path).source_commit,...activeProgramSteps.get(update.path).map(row=>row.source_commit)]:update.path==='scripts/inventory-finite-tool-successor.mjs'?[update.source_commit,'6f134e962163d84257468e6539f1f2e4c9f539e2',overlayCi.commit,ownerRouting.commit,...helperCiSources.get(paths[2]).map(step=>step.commit)]:update.path==='scripts/check-upstream-audit-disposition.mjs'?[update.source_commit,'d482c58c3fc2e342d736dfeaf091bbac844ec252',...checkerCommits]:update.path===individualScopePath?[update.source_commit,...individualScopeCommits]:update.path===repairPath?[update.source_commit,...repairEpochs.map(epoch=>epoch.commit)]:[update.source_commit]);assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const oldRow=rows.get(update.path),windowRow=windowImages.get(update.path);if(oldRow)assert.deepEqual(oldRow.after,update.before);else if(windowRow)assert.deepEqual(windowRow.update.after,update.before);else assert.deepEqual(update.before,{path:'scripts/inventory-reference-proposal.mjs',sha256:'9d460ad966ad9d9aa46ee8057c2ca85ab14d9ecdef6b2437b0f38a924a3876d6',bytes:23989});const before=git(['show',update.source_parent+':'+update.path]),after=git(['show',update.source_commit+':'+update.path]);check(before,update.before);check(after,update.after);if(oldRow)assert.ok(before.equals(oldRow.images.get(update.before.sha256).bytes));if(windowRow)assert.ok(before.equals(windowRow.after));let cursor=0;const parts=[];for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}parts.push(before.subarray(cursor));assert.ok(Buffer.concat(parts).equals(after));if(!['scripts/inventory-reference-proposal.mjs','scripts/inventory-finite-tool-successor.mjs',checkerPath,individualScopePath,repairPath].includes(update.path))assert.ok(physical(update.path).equals(after));callerImages.set(update.path,{update,before,after});if(oldRow){oldRow.after={...update.after};oldRow.images.set(update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)});}}
 const previousScope = callerImages.get(individualScopePath);
 const currentScope = verifiedCurrent(individualScopePath, previousScope.update.after,
  previousScope.after, individualScopeSteps);
 previousScope.update = {...previousScope.update, after: currentScope.ref};
 previousScope.after = currentScope.bytes;
 previousScope.intermediates = currentScope.archived;
 const previousRepair = callerImages.get(repairPath);
 assert.deepEqual(previousRepair.update.after, repair.before);
 const repairRow = rows.get(repairPath);
 let currentRepair = previousRepair.after;
 for (const step of repairEpochs) {
  assert.deepEqual(repairRow.after, step.before);
  assert.equal(git(['rev-list', '--parents', '-n', '1', step.commit]).toString().trim(),
   step.commit + ' ' + step.parent);
  git(['merge-base', '--is-ancestor', step.commit, 'HEAD']);
  const before = git(['show', step.parent + ':' + repairPath]);
  const after = git(['show', step.commit + ':' + repairPath]);
  check(before, step.before);
  check(after, step.after);
  assert.ok(equal(currentRepair, before));
  for (const ref of step.support) {
   const committed = git(['show', step.commit + ':' + ref.path]);
   check(committed, ref);
   assert.ok(equal(physical(ref.path), committed));
  }
  repairRow.after = {...step.after};
  repairRow.images.set(step.after.sha256, {ref: {...step.after}, bytes: Buffer.from(after)});
  currentRepair = after;
 }
 assert.ok(equal(physical(repairPath), currentRepair));
 previousRepair.update = {...previousRepair.update, after: controlContinuityReader.after};
 previousRepair.after = currentRepair;
 // Reconstruct the actual d482 checker and 0bb physical-owner afterimages.
 assert.deepEqual(f9.source_updates.map(u=>u.path),['scripts/check-upstream-audit-disposition.mjs','scripts/check-upstream-audit-disposition.mjs','scripts/authored-use-inventory.mjs']);assert.deepEqual(f9.source_updates.map(u=>u.source_commit),['4efde3a09297b36e126e547417a945bfd5709149','d482c58c3fc2e342d736dfeaf091bbac844ec252','0bb3b83cadead8e414ff1ca5538a237e8dce48e6']);assert.deepEqual(f9.source_updates.map(u=>u.edits.length),[3,5,98]);
 assert.deepEqual(git(['log','--format=%H','--reverse',windowPacket.source_parent+'..HEAD','--',checkerPath]).toString().trim().split('\n'),
  [windowPacket.source_commit,'4efde3a09297b36e126e547417a945bfd5709149','d482c58c3fc2e342d736dfeaf091bbac844ec252',
   ...checkerCommits]);
 assert.deepEqual(git(['log','--format=%H','--reverse',bidi.source_commit+'..HEAD','--',AUTHORED_REVIEW_HELPER]).toString().trim().split('\n'),
  ['0bb3b83cadead8e414ff1ca5538a237e8dce48e6', bidiWrapper.transitions[1].source_commit,
   tooltip.bidi_programs[0].source_commit, ...authoredReviewCommits, frozenProgramCommit, currentCallerProgram.commit, motionCallerProgram.commit]);
 assert.deepEqual(f9.source_updates[0],caller.transitions.find(u=>u.path==='scripts/check-upstream-audit-disposition.mjs'));
 for(const update of f9.source_updates.slice(1)){const prior=callerImages.get(update.path)??bidiImages.get(update.path);assert.ok(prior);assert.deepEqual(prior.update.after,update.before);assert.equal(update.after.path,update.path);assert.equal(git(['rev-list','--parents','-n','1',update.source_commit]).toString().trim(),update.source_commit+' '+update.source_parent);git(['merge-base','--is-ancestor',update.source_commit,'HEAD']);const before=git(['show',update.source_parent+':'+update.path]),after=git(['show',update.source_commit+':'+update.path]);check(before,update.before);check(after,update.after);assert.ok(equal(before,prior.after));let cursor=0;const parts=[];for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(equal(before.subarray(edit.offset,edit.offset+old.length),old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}parts.push(before.subarray(cursor));assert.ok(equal(Buffer.concat(parts),after));
  const successor = bidiWrapperMembers.get(update.path);
  (prior.intermediates??=[]).push({ref:{...update.before},bytes:Buffer.from(before)});
  if (update.path === checkerPath) {
   assert.deepEqual(update.after, sassChecker.before);
   assert.ok(equal(after, sassCheckerBefore));
   prior.intermediates.push({ref: {...update.after}, bytes: Buffer.from(after)});
   prior.intermediates.push({ref:{...sassChecker.after},bytes:Buffer.from(sassCheckerAfter)});
   prior.intermediates.push(...currentChecker.archived);
   prior.update = {...prior.update, after: currentChecker.ref};
   prior.after = currentChecker.bytes;
  } else if (successor) {
   assert.deepEqual(successor.before, update.after);
   prior.intermediates.push({ref: {...update.after}, bytes: Buffer.from(after)});
   prior.intermediates.push(...successor.archived);
   prior.update = {...prior.update, after: {...successor.after}};
   prior.after = successor.bytes;
  } else {
   assert.ok(equal(physical(update.path),after));
   prior.update = {...prior.update, after: {...update.after}};
   prior.after = after;
  }
 }

 const f9Fixture = tabBase.f9_fixture;
 assert.equal(f9Fixture.path, 'tests/test_authored_f9_physical_successor.py');
 assert.equal(f9Fixture.after.path, f9Fixture.path);
 assert.equal(f9Fixture.source_parent, tabBase.transition.source_commit);
 const continuedF9Fixture = tooltipProgramImages.get(f9Fixture.path);
 assert.equal(git(['rev-list', '--parents', '-n', '1', f9Fixture.source_commit]).toString().trim(),
   f9Fixture.source_commit + ' ' + f9Fixture.source_parent);
 assert.equal(git(['log', '--format=%H', '--reverse', f9Fixture.source_parent + '..HEAD', '--', f9Fixture.path])
   .toString().trim(), [f9Fixture.source_commit, continuedF9Fixture.source_commit, maintainedFixtureStep.commit].join('\n'));
 const f9FixtureBefore = git(['show', f9Fixture.source_parent + ':' + f9Fixture.path]);
 const f9FixtureAfter = git(['show', f9Fixture.source_commit + ':' + f9Fixture.path]);
 check(f9FixtureBefore, f9Fixture.before);
 check(f9FixtureAfter, f9Fixture.after);
 assert.deepEqual(continuedF9Fixture.before, f9Fixture.after);
 assert.ok(equal(continuedF9Fixture.oldBytes, f9FixtureAfter));
 assert.ok(equal(physical(f9Fixture.path), continuedF9Fixture.current.bytes));
 const datepickerStylesSupport = new Map();
 const f9SupportPaths=['scripts/datepicker-inherited-live-evidence.mjs','testing/datepicker-inherited/contracts-fixture.mjs','scripts/table-inherited-live-evidence.mjs','testing/table-inherited/contracts.mjs','scripts/prepare-bidi-physical-epoch.mjs','compatibility/rc/bidi-product-epoch-f9-v1.json','compatibility/rc/bidi-product-epoch-f9-source-review-v1.json','compatibility/f10/authored-use-reviews/frozen-ngmodule-retired-source-f9-v1.json','tests/authored_f9_physical_successor_probe.mjs','tests/test_authored_f9_physical_successor.py','tests/test_bidi_physical_retirement.py','tests/test_prepare_bidi_physical_epoch.py'];assert.deepEqual(f9.support.map(r=>r.path),f9SupportPaths);for(let i=0;i<f9.support.length;i++){const ref=f9.support[i],cut=i<2?'4efde3a09297b36e126e547417a945bfd5709149':i<4?'d482c58c3fc2e342d736dfeaf091bbac844ec252':'0bb3b83cadead8e414ff1ca5538a237e8dce48e6',committed=git(['show',cut+':'+ref.path]);check(committed,ref);
  const successor = bidiWrapperMembers.get(ref.path);
  if (i < 2) {
   assert.equal(successor, undefined);
   const datepickerSteps = [datepickerStyleStep];
   if (ref.path === 'testing/datepicker-inherited/contracts-fixture.mjs') {
    datepickerSteps.push(datepickerAccessibilityStep, headerLabelsStep, datepickerFormsStep);
   }
   datepickerStylesSupport.set(ref.path, verifiedCurrent(ref.path, ref, committed, datepickerSteps).ref);
  } else if (successor) assert.deepEqual(successor.before, ref);
  else if (ref.path === f9Fixture.path) {
   assert.deepEqual(f9Fixture.before, ref);
   assert.ok(equal(committed, f9FixtureBefore));
  }
  else assert.ok(equal(physical(ref.path),committed));
 }
 const currentF9Support = f9.support.map(ref => ref.path === f9Fixture.path
   ? continuedF9Fixture.current.ref : datepickerStylesSupport.get(ref.path) ?? bidiWrapperMembers.get(ref.path)?.after ?? ref);
 const finiteRef={path:'compatibility/rc/current-inventory-finite-reentry-source-v1.json',sha256:'def556dfe739de3bba316fc6c4c16478a7ff9b324546644fd35d171e52c7ba4c',bytes:11356},finiteRaw=physical(finiteRef.path);check(finiteRaw,finiteRef);const finite=JSON.parse(finiteRaw);
 assert.equal(finite.schema_version,1);assert.equal(finite.role,'current-inventory-finite-reentry-source-successor');assert.equal(finite.source_parent,'ecbb2126f24aab9eed97ba9082085c9c494787e9');assert.equal(finite.source_commit,'6f134e962163d84257468e6539f1f2e4c9f539e2');for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(finite[key],value);assert.equal(finite.path,'scripts/inventory-finite-tool-successor.mjs');assert.equal(git(['rev-list','--parents','-n','1',finite.source_commit]).toString().trim(),finite.source_commit+' '+finite.source_parent);git(['merge-base','--is-ancestor',finite.source_commit,'HEAD']);const finiteRow=rows.get(finite.path);assert.deepEqual(finite.before,finiteRow.after);assert.equal(finite.after.path,finite.path);const finiteBefore=git(['show',finite.source_parent+':'+finite.path]),finiteAfter=git(['show',finite.source_commit+':'+finite.path]);check(finiteBefore,finite.before);check(finiteAfter,finite.after);assert.ok(finiteBefore.equals(finiteRow.images.get(finite.before.sha256).bytes));assert.equal(finite.edits.length,2);let finiteCursor=0;const finiteParts=[];for(const edit of finite.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=finiteCursor&&edit.offset<=finiteBefore.length);const old=Buffer.from(edit.before);assert.ok(finiteBefore.subarray(edit.offset,edit.offset+old.length).equals(old));finiteParts.push(finiteBefore.subarray(finiteCursor,edit.offset),Buffer.from(edit.after));finiteCursor=edit.offset+old.length;}finiteParts.push(finiteBefore.subarray(finiteCursor));assert.ok(Buffer.concat(finiteParts).equals(finiteAfter));finiteRow.after={...finite.after};finiteRow.images.set(finite.after.sha256,{ref:{...finite.after},bytes:Buffer.from(finiteAfter)});
 for (const step of [overlayCi, ownerRouting]) for (const update of step.updates) {
  const row=rows.get(update.path);
  assert.deepEqual(row.after,update.before);
  assert.equal(update.after.path,update.path);
  const before=git(['show',step.parent+':'+update.path]);
  check(before,update.before);
  assert.ok(equal(before,row.images.get(update.before.sha256).bytes));
  const current=git(['show',step.commit+':'+update.path]);
  check(current,update.after);
  let cursor=0;
  const parts=[];
  assert.ok(update.edits.length>0);
  for(const edit of update.edits){
   assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);
   assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);
   const prior=Buffer.from(edit.before);
   assert.ok(equal(before.subarray(edit.offset,edit.offset+prior.length),prior));
   parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));
   cursor=edit.offset+prior.length;
  }
  parts.push(before.subarray(cursor));
  assert.ok(equal(Buffer.concat(parts),current));
  if (step === ownerRouting && !helperCiSources.has(update.path)) assert.ok(equal(physical(update.path), current));
  row.after={...update.after};
  row.images.set(update.after.sha256,{ref:{...update.after},bytes:current});
 }
 for(const [path,history] of helperCiSources){
  for(const {before,after,old,current} of history){
   const row=rows.get(path);
   if(row){
    assert.deepEqual(row.after,before);
    assert.ok(equal(row.images.get(before.sha256).bytes,old));
    row.after=after;
    row.images.set(after.sha256,{ref:after,bytes:current});
   }else{
    rows.set(path,{before,after,images:new Map([
     [before.sha256,{ref:before,bytes:old}],
     [after.sha256,{ref:after,bytes:current}],
    ])});
   }
  }
 }
 const proposalRef={path:'compatibility/rc/current-inventory-proposal-source-ecbb-v1.json',sha256:'2eac47c7f9c05d586ab4c9c7c015bd7b3bfe917d54052ce2f35df2a2ae8871ab',bytes:2635},proposalRaw=physical(proposalRef.path);check(proposalRaw,proposalRef);const proposal=JSON.parse(proposalRaw);
 assert.equal(proposal.schema_version,1);assert.equal(proposal.role,'current-inventory-proposal-metadata-source-successor');assert.equal(proposal.source_parent,'13801025c266396ff0129fe90a751bea7848ab98');assert.equal(proposal.source_commit,'ecbb2126f24aab9eed97ba9082085c9c494787e9');for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(proposal[key],value);assert.equal(proposal.path,'scripts/inventory-reference-proposal.mjs');assert.equal(git(['rev-list','--parents','-n','1',proposal.source_commit]).toString().trim(),proposal.source_commit+' '+proposal.source_parent);git(['merge-base','--is-ancestor',proposal.source_commit,'HEAD']);const proposalPrevious=callerImages.get(proposal.path);assert.deepEqual(proposal.before,proposalPrevious.update.after);assert.equal(proposal.after.path,proposal.path);const proposalBefore=git(['show',proposal.source_parent+':'+proposal.path]),proposalAfter=git(['show',proposal.source_commit+':'+proposal.path]);check(proposalBefore,proposal.before);check(proposalAfter,proposal.after);assert.ok(proposalBefore.equals(proposalPrevious.after));assert.equal(proposal.edits.length,3);let proposalCursor=0;const proposalParts=[];for(const edit of proposal.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=proposalCursor&&edit.offset<=proposalBefore.length);const old=Buffer.from(edit.before);assert.ok(proposalBefore.subarray(edit.offset,edit.offset+old.length).equals(old));proposalParts.push(proposalBefore.subarray(proposalCursor,edit.offset),Buffer.from(edit.after));proposalCursor=edit.offset+old.length;}proposalParts.push(proposalBefore.subarray(proposalCursor));assert.ok(Buffer.concat(proposalParts).equals(proposalAfter));
  const layoutProposal=selectLayoutPrograms.get(proposal.path);
 assert.deepEqual(cleanRetainedRef(layoutProposal.before),proposal.after);
 proposalPrevious.intermediate={ref:{...proposal.before},bytes:Buffer.from(proposalPrevious.after)};
 const proposalHistory=activeProgramSteps.get(proposal.path);
 assert.deepEqual(proposalHistory[0].before,cleanRetainedRef(layoutProposal.after));
 assert.ok(equal(proposalHistory[0].old,layoutProposal.bytes));
 (proposalPrevious.intermediates??=[]).push({ref:proposal.after,bytes:proposalAfter},
  ...proposalHistory.map(step=>({ref:step.before,bytes:step.old})));
 proposalPrevious.update={...proposalPrevious.update,after:proposalHistory.at(-1).after};
 proposalPrevious.after=proposalHistory.at(-1).current;
 const nextRaw=physical(CONTINUATION.path);check(nextRaw,CONTINUATION);const next=JSON.parse(nextRaw);
 assert.equal(next.schema_version,1);assert.equal(next.role,'main-current-inventory-retained-source-routing');assert.equal(next.base_head,'b7ad00c881420e8621f23d77ab2feba7a3475e78');assert.equal(next.support_commit,next.base_head);assert.deepEqual(next.previous_packet,PACKET);
 for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(next[key],value);
 assert.deepEqual(next.updates.map(row=>row.path),[paths[0]]);assert.equal(next.support.length,23);git(['merge-base','--is-ancestor',next.base_head,'HEAD']);
 for(const update of next.updates){
  const row=rows.get(update.path);assert.deepEqual(update.before,row.after);assert.equal(update.after.path,update.path);
  const before=git(['show',next.base_head+':'+update.path]);check(before,update.before);assert.ok(before.equals(row.images.get(update.before.sha256).bytes));
  let cursor=0;const parts=[];for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}
  parts.push(before.subarray(cursor));const after=Buffer.concat(parts);check(after,update.after);row.after={...update.after};row.images.set(update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)});
 }
 const retainedBuildRaw=physical(RETAINED_BUILD_CONTINUATION.path);
 check(retainedBuildRaw,RETAINED_BUILD_CONTINUATION);
 const retainedBuild=JSON.parse(retainedBuildRaw);
 assert.equal(retainedBuild.schema_version,1);
 assert.equal(retainedBuild.role,'current-inventory-retained-build-source-continuation');
 for(const [key,value] of Object.entries({source_only:true,historical_programs_executed:false,
  historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'})) assert.equal(retainedBuild[key],value);
 const {commit: retainedContextCommit,...retainedContextRef}=retainedBuild.context;
 const retainedContextRaw=git(['show',retainedContextCommit+':'+retainedContextRef.path]);
 check(retainedContextRaw,retainedContextRef);
 assert.ok(equal(physical(retainedContextRef.path),retainedContextRaw));
 const retainedContextUpdates=JSON.parse(retainedContextRaw);
 assert.equal(retainedContextUpdates.role,'retained-validator-current-input-option-sources');
 const retainedBuildSteps=new Map([
  ...retainedContextUpdates.programs.map(row=>[row.path,row.steps]),
  ...retainedBuild.updates.map(row=>[row.path,row.steps]),
 ]);
 assert.equal(retainedBuildSteps.size,8);
 const retainedTooltip = tooltip.retained_context;
 assert.equal(retainedTooltip.path, 'scripts/retained-current-context-identity.mjs');
 assert.equal(retainedTooltip.source_commit, '59d51bc9e708abeb4441a62d1929a768ca46c863');
 const retainedContextSteps = retainedBuildSteps.get(retainedTooltip.path);
 assert.deepEqual(cleanRetainedRef(retainedContextSteps.at(-1).after), retainedTooltip.before);
 retainedContextSteps.push(retainedTooltip);
 const testLedgerRef = {path:'compatibility/rc/current-inventory-test-ledger-tool-source-v1.json',
  sha256:'01483b8eff49030acf51e70b961fe3a8f73d3641824a63d7e23f8427dec5a39e',bytes:922};
 const testLedgerRaw = physical(testLedgerRef.path);
 check(testLedgerRaw,testLedgerRef);
 const testLedger = JSON.parse(testLedgerRaw);
 assert.equal(testLedger.role,'main-current-inventory-test-ledger-tool-source');
 assert.equal(testLedger.line,'main');
 assert.equal(testLedger.validator.path,'scripts/retained-validator-program-source.mjs');
 const proofRaw = physical(testLedger.proof.path);
 check(proofRaw,testLedger.proof);
 assert.ok(equal(proofRaw,git(['show',testLedger.validator.source_commit+':'+testLedger.proof.path])));
 const proof = JSON.parse(proofRaw);
 assert.equal(proof.role,'main-current-test-ledger-program-continuation');
 assert.equal(proof.tooltip_identity.source_commit,retainedTooltip.source_commit);
 assert.deepEqual(cleanRetainedRef(proof.tooltip_identity.after),retainedTooltip.after);
 assert.deepEqual(proof.programs.map(row=>row.path),[retainedTooltip.path,
  'scripts/retained-current-consolidation-context.mjs','scripts/upstream-test-import-cleanup-evidence.mjs']);
 const validatorContinuation = {
  path:testLedger.validator.path,
  source_parent:'a511da12f224f3b8ffd09f47f4bd558417c098f0',
  source_commit:'af3855061017330fc767c5f2ebb0b75acbadd921',
  before:testLedger.validator.after,
  after:{path:testLedger.validator.path,sha256:'730d15d2aa759e0873c4b7728aab41b98bf4d56018d6fcb44052087f5779a764',bytes:21248},
 };
 const layoutRetainedPaths=['scripts/retained-current-context-identity.mjs','scripts/retained-current-consolidation-context.mjs'];
 const layoutRetainedSteps=layoutRetainedPaths.map(path=>selectLayoutPrograms.get(path));
 for (const step of [...proof.programs,testLedger.validator,...layoutRetainedSteps,validatorContinuation]) {
  const earlier = retainedBuildSteps.get(step.path);
  assert.deepEqual(cleanRetainedRef(earlier.at(-1).after),cleanRetainedRef(step.before));
  earlier.push(step);
 }
 const reviewValidator = {
  path:testLedger.validator.path,
  source_parent:'4610c00f1c7ff71c223dd7fc6d28cec6b939b6c2',
  source_commit:'4d82e9e3d40ff9af2bd796caf38132baf41b7e11',
  before:validatorContinuation.after,
  after:{path:testLedger.validator.path,sha256:'e1f6c2f802d6f9ca3dbaf8db2352150a316a20646b41cecf9a230dea11147077',bytes:22890},
 };
 const reviewBuildPath='scripts/retained-current-build-context.mjs';
 assert.deepEqual([...currentReviewSteps.keys()],[reviewBuildPath,layoutRetainedPaths[1],layoutRetainedPaths[0],proof.programs[2].path]);
 for(const step of [...currentReviewSteps.values(),reviewValidator]){
  const earlier=retainedBuildSteps.get(step.path);
  if(earlier){
   assert.deepEqual(cleanRetainedRef(earlier.at(-1).after),cleanRetainedRef(step.before));
   earlier.push(step);
  } else {
   assert.equal(step.path,reviewBuildPath);
   retainedBuildSteps.set(step.path,[step]);
  }
 }
 assert.ok(equal(currentReviewRaw,git(['show',reviewValidator.source_commit+':'+CURRENT_BUILD_REVIEW_PROGRAMS.path])));
 function cleanRetainedRef({path, sha256, bytes}) { return {path, sha256, bytes}; }
 for(const [path,steps] of activeProgramSteps){
  const retainedSteps=retainedBuildSteps.get(path);
  if(!retainedSteps)continue;
  assert.deepEqual(cleanRetainedRef(retainedSteps.at(-1).after),steps[0].before);
  retainedSteps.push(...steps);
 }
 const productTestParent = '132867b5b1330cfbc77bc5f24685aee2826311cb';
 const productTestCommit = 'f0f17c12e3cc887e8f5a8bddc819e77e8eb46622';
 for (const [path,sha256,bytes] of [
  ['tests/retained_current_context_identity_probe.mjs','6e665a9ca2eb95822c0de108529462b9a1254fe4afb88db5fef273a39fd04af9',14224],
  ['tests/test_current_reader_source_successors.py','05fcf19ad50d328abb70e3f448bd5cde83d39ec7df5c1fce94d977de9c92dfb8',4526],
 ]) {
  const steps = retainedBuildSteps.get(path);
  steps.push({path,source_parent:productTestParent,source_commit:productTestCommit,
   before:cleanRetainedRef(steps.at(-1).after),after:{path,sha256,bytes}});
 }
 const replayPath = 'tests/test_current_reader_source_successors.py';
 const replaySteps = retainedBuildSteps.get(replayPath);
 replaySteps.push({path:replayPath,source_parent:'dc6d502a430388db4a300f0a11d5dc94c1885549',
  source_commit:'86220b4040a6df1af16dbbea2fe0bcdcb09ca652',before:cleanRetainedRef(replaySteps.at(-1).after),
  after:{path:replayPath,sha256:'dbddd96e48cf29781c725b2edfb94a2737e3f159acbb1267718115425c8514ef',bytes:4648}});
 replaySteps.push({path:replayPath,source_parent:'f193dd2f9adb020689015799b6d053c3b48d6a5c',
  source_commit:'7320fb0795214c7a4078d0796cdff4b9b278b0e1',before:cleanRetainedRef(replaySteps.at(-1).after),
  after:{path:replayPath,sha256:'ff08ce17d70ec49e0a42d99151229e0972f5737a256d0fdae946ffa32e645f43',bytes:4755}});
 const moreRetainedCommits=path=>(retainedBuildSteps.get(path)??[]).map(step=>step.source_commit);
 const retainedBuildSupport=[RETAINED_BUILD_CONTINUATION,retainedContextRef,retainedContextUpdates.product_context,
  testLedgerRef,testLedger.proof,CURRENT_BUILD_REVIEW_PROGRAMS,currentBatchProgramsRef,packedLaunchersRef,
  reviewedProgramsRef,chipExecutionRef,namedHistoricalRef,dialogSassRef,dialogDensityRef,inertSassRef,
  selectReviewRef,selectSassRef,selectGateRef,liveAuditGuardRef,lazyMenuSourcePacket,menuCanonicalRef,typedMenuRef,sassMenuRef];
 for(const ref of currentReview.support){
  const raw=git(['show',currentReviewSteps.get(reviewBuildPath).source_commit+':'+ref.path]);
  check(raw,ref);
  assert.ok(equal(physical(ref.path),raw));
  retainedBuildSupport.push(cleanRetainedRef(ref));
 }
 for(const ref of retainedBuildSupport) check(physical(ref.path),ref);
 const retainedRef={path:'compatibility/rc/current-inventory-retained-support-source-v1.json',sha256:'12a8b77ae28675e76be47e4406a38b8b7b8de1a4801c98730a1e876bfa4173f5',bytes:20750},retainedRaw=physical(retainedRef.path);check(retainedRaw,retainedRef);const retained=JSON.parse(retainedRaw);
 assert.equal(retained.schema_version,1);assert.equal(retained.role,'current-inventory-retained-support-source-successor');assert.equal(retained.support_commit,next.support_commit);for(const [key,value] of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(retained[key],value);
 const retainedPaths=['scripts/retained-current-context-identity.mjs','scripts/retained-validator-program-source.mjs','tests/retained_validator_program_source_probe.mjs','tests/test_retained_validator_program_source.py'];assert.deepEqual(retained.transitions.map(row=>row.path),retainedPaths);assert.deepEqual(retained.transitions.map(row=>row.source_commit),['4015b7002997bb18d20d0b2fb2d6a99c223dab3c',...Array(3).fill('92c2af0c41c4c89408f807a5c1d697dda5b48f09')]);assert.deepEqual(retained.transitions.map(row=>row.source_parent),['011db05858d10a4f9725b4ad8f9fbe148b90ed52',...Array(3).fill('4015b7002997bb18d20d0b2fb2d6a99c223dab3c')]);assert.deepEqual(retained.transitions.map(row=>row.edits.length),[12,5,3,2]);const retainedImages=new Map();
 for(const update of retained.transitions){assert.equal(git(['rev-list','--parents','-n','1',update.source_commit]).toString().trim(),update.source_commit+' '+update.source_parent);git(['merge-base','--is-ancestor',update.source_commit,'HEAD']);assert.deepEqual(git(['log','--format=%H','--reverse',next.support_commit+'..HEAD','--',update.path]).toString().trim().split('\n'),update.path==='scripts/retained-current-context-identity.mjs'?[update.source_commit,'149de9c37bdf99050e4b5e8b9096ce7892c22ef1','a0b778d5b3268bb6cb218f0487b7ce5e28d6ac1f',...moreRetainedCommits(update.path)]:[update.source_commit,'2c51dc4e31c4dd08d2ec15af0c360bfdddd676ce','266129da55a620f1df8525654b4ce5827e0062ca','79284e48afe4b75b8d51487071c75dbc11c3a4a4',...moreRetainedCommits(update.path)]);assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);assert.deepEqual(next.support.find(ref=>ref.path===update.path),update.before);const base=git(['show',next.support_commit+':'+update.path]),before=git(['show',update.source_parent+':'+update.path]),after=git(['show',update.source_commit+':'+update.path]);check(base,update.before);check(before,update.before);check(after,update.after);assert.ok(base.equals(before));let cursor=0;const parts=[];for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}parts.push(before.subarray(cursor));assert.ok(Buffer.concat(parts).equals(after));retainedImages.set(update.path,{update,before,after});}
 const retainedCurrentRef={path:'compatibility/rc/current-inventory-retained-context-current-source-v1.json',sha256:'e5b3f71f6186b07fddfc22d276ca639e492c133449d304f60df2aa634540ec16',bytes:28386},retainedCurrentRaw=physical(retainedCurrentRef.path);check(retainedCurrentRaw,retainedCurrentRef);const retainedCurrent=JSON.parse(retainedCurrentRaw);
 assert.equal(retainedCurrent.schema_version,1);assert.equal(retainedCurrent.role,'current-inventory-retained-context-current-source-successor');assert.equal(retainedCurrent.source_parent,'d443a7671cb7c5bbbd20211e5806a5de61b4af9e');assert.equal(retainedCurrent.source_commit,'149de9c37bdf99050e4b5e8b9096ce7892c22ef1');for(const [key,value] of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(retainedCurrent[key],value);assert.equal(retainedCurrent.path,'scripts/retained-current-context-identity.mjs');assert.equal(git(['rev-list','--parents','-n','1',retainedCurrent.source_commit]).toString().trim(),retainedCurrent.source_commit+' '+retainedCurrent.source_parent);git(['merge-base','--is-ancestor',retainedCurrent.source_commit,'HEAD']);const retainedContext=retainedImages.get(retainedCurrent.path);assert.deepEqual(retainedCurrent.before,retainedContext.update.after);assert.equal(retainedCurrent.after.path,retainedCurrent.path);const retainedCurrentBefore=git(['show',retainedCurrent.source_parent+':'+retainedCurrent.path]),retainedCurrentAfter=git(['show',retainedCurrent.source_commit+':'+retainedCurrent.path]);check(retainedCurrentBefore,retainedCurrent.before);check(retainedCurrentAfter,retainedCurrent.after);assert.ok(retainedCurrentBefore.equals(retainedContext.after));assert.equal(retainedCurrent.edits.length,4);let retainedCurrentCursor=0;const retainedCurrentParts=[];for(const edit of retainedCurrent.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=retainedCurrentCursor&&edit.offset<=retainedCurrentBefore.length);const old=Buffer.from(edit.before);assert.ok(retainedCurrentBefore.subarray(edit.offset,edit.offset+old.length).equals(old));retainedCurrentParts.push(retainedCurrentBefore.subarray(retainedCurrentCursor,edit.offset),Buffer.from(edit.after));retainedCurrentCursor=edit.offset+old.length;}retainedCurrentParts.push(retainedCurrentBefore.subarray(retainedCurrentCursor));assert.ok(Buffer.concat(retainedCurrentParts).equals(retainedCurrentAfter));retainedContext.intermediate={ref:{...retainedCurrent.before},bytes:Buffer.from(retainedContext.after)};retainedContext.update={...retainedContext.update,after:{...retainedCurrent.after}};retainedContext.after=retainedCurrentAfter;
 const validatorCurrentRef={path:'compatibility/rc/current-inventory-retained-validator-current-source-v1.json',sha256:'18a83a6230d61925551cf35b8e67269e19ce2e5d5781e43bb9f9f9a4475d4e6a',bytes:8978},validatorCurrentRaw=physical(validatorCurrentRef.path);check(validatorCurrentRaw,validatorCurrentRef);const validatorCurrent=JSON.parse(validatorCurrentRaw);
 assert.equal(validatorCurrent.schema_version,1);assert.equal(validatorCurrent.role,'current-inventory-retained-validator-current-source-successor');assert.equal(validatorCurrent.source_parent,'149de9c37bdf99050e4b5e8b9096ce7892c22ef1');assert.equal(validatorCurrent.source_commit,'2c51dc4e31c4dd08d2ec15af0c360bfdddd676ce');for(const [key,value] of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(validatorCurrent[key],value);assert.equal(git(['rev-list','--parents','-n','1',validatorCurrent.source_commit]).toString().trim(),validatorCurrent.source_commit+' '+validatorCurrent.source_parent);git(['merge-base','--is-ancestor',validatorCurrent.source_commit,'HEAD']);assert.deepEqual(validatorCurrent.transitions.map(row=>row.path),retainedPaths.slice(1));assert.deepEqual(validatorCurrent.transitions.map(row=>row.edits.length),[3,4,2]);assert.deepEqual(validatorCurrent.support.map(row=>row.path),['compatibility/rc/retained-validator-context-successor-149de.json']);
 for(const update of validatorCurrent.transitions){const previous=retainedImages.get(update.path);assert.deepEqual(update.before,previous.update.after);assert.equal(update.after.path,update.path);const before=git(['show',validatorCurrent.source_parent+':'+update.path]),after=git(['show',validatorCurrent.source_commit+':'+update.path]);check(before,update.before);check(after,update.after);assert.ok(before.equals(previous.after));let cursor=0;const parts=[];for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}parts.push(before.subarray(cursor));assert.ok(Buffer.concat(parts).equals(after));previous.intermediate={ref:{...update.before},bytes:Buffer.from(previous.after)};previous.update={...previous.update,after:{...update.after}};previous.after=after;}
 for(const ref of validatorCurrent.support){const committed=git(['show',validatorCurrent.source_commit+':'+ref.path]);check(committed,ref);assert.ok(physical(ref.path).equals(committed));}
 const metadataRef={path:'compatibility/rc/current-inventory-metadata-context-source-v1.json',sha256:'c19fe588e75301e4286b1a45d8454c98dffd666dfdad9f1fffd48cc7ecbca544',bytes:20031},metadataRaw=physical(metadataRef.path);check(metadataRaw,metadataRef);const metadata=JSON.parse(metadataRaw);
 assert.equal(metadata.schema_version,1);assert.equal(metadata.role,'current-inventory-metadata-context-source-successor');for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(metadata[key],value);assert.deepEqual(metadata.transitions.map(row=>row.path),[...retainedPaths,'testing/legacy-runner/historical-inventory.json']);assert.deepEqual(metadata.transitions.map(row=>row.source_commit),['a0b778d5b3268bb6cb218f0487b7ce5e28d6ac1f',...Array(3).fill('266129da55a620f1df8525654b4ce5827e0062ca'),'ce9cd3d0b76e240ad0ffc03e2a05ff41f8f363ab']);assert.deepEqual(metadata.transitions.map(row=>row.source_parent),['42d16b15d9e852a9c959506f67046cf531faa6f4',...Array(3).fill('a0b778d5b3268bb6cb218f0487b7ce5e28d6ac1f'),'cd7830f9f2feeeb639ac0dd99efcd3dc610a22c2']);assert.deepEqual(metadata.transitions.map(row=>row.edits.length),[2,3,7,1,14]);assert.deepEqual(metadata.support.map(row=>row.path),['compatibility/rc/retained-validator-context-successor-a0b77.json']);const metadataImages=new Map();
 for(const update of metadata.transitions){assert.equal(git(['rev-list','--parents','-n','1',update.source_commit]).toString().trim(),update.source_commit+' '+update.source_parent);git(['merge-base','--is-ancestor',update.source_commit,'HEAD']);assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);const previous=retainedImages.get(update.path);if(previous)assert.deepEqual(previous.update.after,update.before);else{assert.equal(update.path,'testing/legacy-runner/historical-inventory.json');assert.deepEqual(JSON.parse(anchorRaw).support.find(x=>x.path===update.path),update.before);assert.deepEqual(git(['log','--format=%H','--reverse',JSON.parse(anchorRaw).support_commit+'..HEAD','--',update.path]).toString().trim().split('\n'),[update.source_commit,'2e85a9c7c74102b7307cfcc5dfaec5d6d5c1331c','105e605b5af64f1226202b6e0c9c08d3757cfe5b',tooltipSource.transitions.at(-1).source_commit,historicalSpecInventoryCommit,labelInputInventoryCommit,dialogCloseInventoryCommit,selectModalInventoryCommit,lazyMenuTimingCommit,pseudoCheckboxInventoryCommit,lifecycleSpecInventoryCommit]);}const before=git(['show',update.source_parent+':'+update.path]),after=git(['show',update.source_commit+':'+update.path]);check(before,update.before);check(after,update.after);if(previous)assert.ok(before.equals(previous.after));let cursor=0;const parts=[];for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}parts.push(before.subarray(cursor));assert.ok(Buffer.concat(parts).equals(after));if(!retainedPaths.slice(1).includes(update.path)&&update.path!=='testing/legacy-runner/historical-inventory.json'&&!retainedBuildSteps.has(update.path))assert.ok(physical(update.path).equals(after));metadataImages.set(update.path,{update,before,after});if(previous){previous.additional={ref:{...update.before},bytes:Buffer.from(previous.after)};previous.update={...previous.update,after:{...update.after}};previous.after=after;}}
 for(const ref of metadata.support){const committed=git(['show','266129da55a620f1df8525654b4ce5827e0062ca:'+ref.path]);check(committed,ref);assert.ok(physical(ref.path).equals(committed));}
 // Bind input and option metadata to their real committed regression-source
 // transitions while preserving all previous row histories and execution state.
 const labelInput = currentLabelInputSource({physical, git});
 const optionMotion = currentOptionMotionTestSource({physical, git});
 const labelMatrix = currentLabelInputMatrix({physical, git});

 assert.deepEqual(f9.metadata_updates.map(u=>u.source_commit),['2e85a9c7c74102b7307cfcc5dfaec5d6d5c1331c','105e605b5af64f1226202b6e0c9c08d3757cfe5b']);assert.deepEqual(f9.metadata_updates.map(u=>u.edits.length),[1,1]);const inventoryState=metadataImages.get('testing/legacy-runner/historical-inventory.json');
 for(let i=0;i<f9.metadata_updates.length;i++){const update=f9.metadata_updates[i],sourceCommit=['20130e561440b9f44554035b83e5ea3a757f94f9','f9aac126ea70fd83731b62305c07fdb993aa3334'][i],candidate=['projects/ngx-material-legacy/legacy-input/input.spec.ts','projects/ngx-material-legacy/legacy-core/option/option.spec.ts'][i],rowIndex=[20,13][i];assert.equal(update.path,inventoryState.update.path);assert.deepEqual(update.before,inventoryState.update.after);assert.equal(git(['rev-list','--parents','-n','1',update.source_commit]).toString().trim(),update.source_commit+' '+update.source_parent);git(['merge-base','--is-ancestor',update.source_commit,'HEAD']);const before=git(['show',update.source_parent+':'+update.path]),after=git(['show',update.source_commit+':'+update.path]);check(before,update.before);check(after,update.after);assert.ok(equal(before,inventoryState.after));const edit=update.edits[0];assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=0&&edit.offset<=before.length);const previous=Buffer.from(edit.before);assert.ok(equal(before.subarray(edit.offset,edit.offset+previous.length),previous));assert.ok(equal(Buffer.concat([before.subarray(0,edit.offset),Buffer.from(edit.after),before.subarray(edit.offset+previous.length)]),after));
  const a=JSON.parse(before),b=JSON.parse(after);assert.equal(a.rows.length,57);assert.equal(b.rows.length,57);assert.deepEqual({...b,rows:a.rows},a);let changed=0;for(let n=0;n<57;n++){const old=a.rows[n],now=b.rows[n];if(isDeepStrictEqualMetadata(old,now))continue;assert.equal(n,rowIndex);assert.equal(old.candidate,candidate);assert.equal(now.candidate,candidate);const oldHistory=old.prior_candidate_snapshots??[],newHistory=now.prior_candidate_snapshots;assert.equal(newHistory.length,oldHistory.length+1);assert.deepEqual(newHistory.slice(0,-1),oldHistory);const saved=newHistory.at(-1);assert.equal(saved.candidate_sha256,old.candidate_sha256);assert.equal(saved.adaptation,old.adaptation);assert.deepEqual(saved.execution,old.execution);assert.equal(saved.current_source_binding,false);assert.deepEqual({...now,candidate_sha256:old.candidate_sha256,prior_candidate_snapshots:old.prior_candidate_snapshots},old);assert.equal(hash(git(['show',sourceCommit+'^:'+candidate])),old.candidate_sha256);assert.equal(hash(git(['show',sourceCommit+':'+candidate])),now.candidate_sha256);assert.equal(hash(candidate === labelInput.before.path ? labelInput.previousBytes : optionMotion.beforeSpec),now.candidate_sha256);changed++;}assert.equal(changed,1);(inventoryState.intermediates??=[]).push({ref:{...update.before},bytes:Buffer.from(before)});inventoryState.update={...inventoryState.update,after:{...update.after}};inventoryState.after=after;
 }
 const tooltipInventory = tooltipSource.transitions.at(-1);
 assert.deepEqual(tooltipInventory.before, inventoryState.update.after);
 const tooltipInventoryNow = tooltipSource.currentInventory.previousBytes;
 check(tooltipInventoryNow, tooltipInventory.after);
 const oldTooltipInventory = JSON.parse(inventoryState.after);
 const newTooltipInventory = JSON.parse(tooltipInventoryNow);
 const priorTooltipCase = oldTooltipInventory.rows[56], currentTooltipCase = newTooltipInventory.rows[56];
 assert.deepEqual(newTooltipInventory.rows.filter((_, index) => index !== 56),
  oldTooltipInventory.rows.filter((_, index) => index !== 56));
 assert.deepEqual({...newTooltipInventory, rows: oldTooltipInventory.rows}, oldTooltipInventory);
 const tooltipSpec = tooltipSource.transitions[1];
 assert.equal(priorTooltipCase.candidate, tooltipSpec.path);
 assert.equal(currentTooltipCase.candidate, tooltipSpec.path);
 assert.equal(priorTooltipCase.candidate_sha256, tooltipSpec.before.sha256);
 assert.equal(currentTooltipCase.candidate_sha256, tooltipSpec.after.sha256);
 assert.deepEqual(currentTooltipCase.prior_candidate_snapshots.slice(0, -1),
  priorTooltipCase.prior_candidate_snapshots ?? []);
 const priorTooltipSnapshot = currentTooltipCase.prior_candidate_snapshots.at(-1);
 assert.equal(priorTooltipSnapshot.candidate_sha256, priorTooltipCase.candidate_sha256);
 assert.equal(priorTooltipSnapshot.adaptation, priorTooltipCase.adaptation);
 assert.deepEqual(priorTooltipSnapshot.execution, priorTooltipCase.execution);
 assert.equal(priorTooltipSnapshot.current_source_binding, false);
 assert.equal(currentTooltipCase.execution.bound_to_current_head, false);
 (inventoryState.intermediates ??= []).push({ref: tooltipInventory.before, bytes: inventoryState.after});
 inventoryState.intermediates.push({ref: tooltipInventory.after, bytes: tooltipInventoryNow});
 inventoryState.intermediates.push(tooltipSource.currentInventory.intermediate,
  tooltipSource.currentInventory.inputIntermediate, tooltipSource.currentInventory.selectIntermediate,
  tooltipSource.currentInventory.menuIntermediate, tooltipSource.currentInventory.motionIntermediate);
 inventoryState.update = {...inventoryState.update, after: tooltipSource.currentInventory.after};
 inventoryState.after = tooltipSource.currentInventory.currentBytes;
 const metadataSupportPaths=['projects/ngx-material-legacy/legacy-input/input.spec.ts','projects/ngx-material-legacy/legacy-core/option/option.spec.ts','compatibility/rc/matrices/full-verify.json','tests/input_firstcheck_inventory_matrix_probe.mjs','tests/test_input_firstcheck_inventory_matrix.py','tests/option_plain_input_inventory_matrix_probe.mjs','tests/test_option_plain_input_inventory_matrix.py','tests/historical_eight_matrix_roster_probe.mjs','tests/test_historical_eight_matrix_roster.py'];assert.deepEqual(f9.metadata_support.map(r=>r.path),metadataSupportPaths);
 const currentMetadataSupport = f9.metadata_support.map(ref => {
  const committed = git(['show', f9.end_commit + ':' + ref.path]);
  check(committed, ref);
  if (ref.path === labelInput.before.path || ref.path === labelMatrix.before.path) {
   const continuation = ref.path === labelInput.before.path ? labelInput : labelMatrix;
   assert.deepEqual(ref, continuation.before);
   assert.ok(equal(committed, continuation.previousBytes));
   return continuation.after;
  }
  if (ref.path === optionMotion.ref.path) {
   assert.ok(equal(committed, optionMotion.beforeSpec));
   return optionMotion.ref;
  }
  if (ref.path !== 'tests/historical_eight_matrix_roster_probe.mjs') {
   assert.ok(equal(physical(ref.path), committed));
   return ref;
  }
  const revision = '65bd2d31068c7341461b9d7e3a53f9439b997fd0';
  assert.equal(git(['log', '--format=%H', f9.end_commit + '..HEAD', '--', ref.path]).toString().trim(), revision);
  assert.ok(equal(git(['show', revision + '^:' + ref.path]), committed));
  const current = git(['show', revision + ':' + ref.path]);
  assert.ok(equal(physical(ref.path), current));
  return {path:ref.path, sha256:hash(current), bytes:current.length};
 });

 const buildRef={path:'compatibility/rc/current-inventory-retained-build-source-3ac-v1.json',sha256:'511ae3df5297135b98f5bbd35862ad2bb21d091601e671ce105d4e59c7558cd3',bytes:6274},buildRaw=physical(buildRef.path);check(buildRaw,buildRef);const build=JSON.parse(buildRaw);
 assert.equal(build.schema_version,1);assert.equal(build.role,'current-inventory-retained-build-source-successor');assert.equal(build.source_parent,'6f134e962163d84257468e6539f1f2e4c9f539e2');assert.equal(build.source_commit,'3ac10c5438c5636504f7dd909bf7c50387c649d7');for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(build[key],value);assert.equal(build.path,'scripts/retained-current-build-context.mjs');assert.equal(git(['rev-list','--parents','-n','1',build.source_commit]).toString().trim(),build.source_commit+' '+build.source_parent);git(['merge-base','--is-ancestor',build.source_commit,'HEAD']);assert.deepEqual(git(['log','--format=%H','--reverse',next.support_commit+'..HEAD','--',build.path]).toString().trim().split('\n'),[build.source_commit,...moreRetainedCommits(build.path)]);assert.deepEqual(next.support.find(ref=>ref.path===build.path),build.before);assert.equal(build.after.path,build.path);const buildBase=git(['show',next.support_commit+':'+build.path]),buildBefore=git(['show',build.source_parent+':'+build.path]),buildAfter=git(['show',build.source_commit+':'+build.path]);check(buildBase,build.before);check(buildBefore,build.before);check(buildAfter,build.after);assert.ok(buildBase.equals(buildBefore));assert.equal(build.edits.length,11);let buildCursor=0;const buildParts=[];for(const edit of build.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=buildCursor&&edit.offset<=buildBefore.length);const old=Buffer.from(edit.before);assert.ok(buildBefore.subarray(edit.offset,edit.offset+old.length).equals(old));buildParts.push(buildBefore.subarray(buildCursor,edit.offset),Buffer.from(edit.after));buildCursor=edit.offset+old.length;}buildParts.push(buildBefore.subarray(buildCursor));assert.ok(Buffer.concat(buildParts).equals(buildAfter));retainedImages.set(build.path,{update:build,before:buildBefore,after:buildAfter});
 const buildSupport={path:'compatibility/rc/retained-build-context-input-continuation-2c51.json',sha256:'911b0346c6ae946a18ef1d4733de4fd1d8c92574a392a7c0342202055c2e457b',bytes:3113};const committedBuildSupport=git(['show',build.source_commit+':'+buildSupport.path]);check(committedBuildSupport,buildSupport);assert.ok(physical(buildSupport.path).equals(committedBuildSupport));
 const consolidationRef={path:'compatibility/rc/current-inventory-consolidation-source-fd55-v1.json',sha256:'4a218ad534dab03f4e8242d09f05366f57b2b0eb73c7f3b3eec9d78408e1aac1',bytes:19113},consolidationRaw=physical(consolidationRef.path);check(consolidationRaw,consolidationRef);const consolidation=JSON.parse(consolidationRaw);
 assert.equal(consolidation.schema_version,1);assert.equal(consolidation.role,'current-inventory-consolidation-source-successor');for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(consolidation[key],value);assert.deepEqual(consolidation.transitions.map(row=>row.path),['scripts/upstream-test-consolidation-evidence.mjs','scripts/retained-current-consolidation-context.mjs']);assert.deepEqual(consolidation.transitions.map(row=>row.source_commit),Array(2).fill('fd55b5545d229783e9a95d1a6fbac55510674685'));assert.deepEqual(consolidation.transitions.map(row=>row.source_parent),Array(2).fill('e74f9b96f0ea8b25d3455d7447602d32bdbd838d'));assert.deepEqual(consolidation.transitions.map(row=>row.edits.length),[3,10]);
 for(const update of consolidation.transitions){assert.equal(git(['rev-list','--parents','-n','1',update.source_commit]).toString().trim(),update.source_commit+' '+update.source_parent);git(['merge-base','--is-ancestor',update.source_commit,'HEAD']);assert.deepEqual(git(['log','--format=%H','--reverse',next.support_commit+'..HEAD','--',update.path]).toString().trim().split('\n'),[update.source_commit,...moreRetainedCommits(update.path)]);assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);assert.deepEqual(next.support.find(ref=>ref.path===update.path),update.before);const base=git(['show',next.support_commit+':'+update.path]),before=git(['show',update.source_parent+':'+update.path]),after=git(['show',update.source_commit+':'+update.path]);check(base,update.before);check(before,update.before);check(after,update.after);assert.ok(base.equals(before));let cursor=0;const parts=[];for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}parts.push(before.subarray(cursor));assert.ok(Buffer.concat(parts).equals(after));if(!retainedBuildSteps.has(update.path))assert.ok(physical(update.path).equals(after));retainedImages.set(update.path,{update,before,after});}
 const consolidationSupport={path:'compatibility/rc/retained-main-consolidation-source-continuation-3ac.json',sha256:'f2d830fc2deb31492d9f3756b37478a1c446b4932c4d21465352732b9d26ed1c',bytes:4276},committedConsolidationSupport=git(['show','fd55b5545d229783e9a95d1a6fbac55510674685:'+consolidationSupport.path]);check(committedConsolidationSupport,consolidationSupport);assert.ok(physical(consolidationSupport.path).equals(committedConsolidationSupport));
 const validatorFinalRef={path:'compatibility/rc/current-inventory-retained-validator-consolidation-source-v1.json',sha256:'d055afd80ea36b322732419ddb90572a825207af20d8a1e99ef447d38fc41f12',bytes:13745},validatorFinalRaw=physical(validatorFinalRef.path);check(validatorFinalRaw,validatorFinalRef);const validatorFinal=JSON.parse(validatorFinalRaw);
 assert.equal(validatorFinal.schema_version,1);assert.equal(validatorFinal.role,'current-inventory-retained-validator-consolidation-source-successor');assert.equal(validatorFinal.source_parent,'fd55b5545d229783e9a95d1a6fbac55510674685');assert.equal(validatorFinal.source_commit,'79284e48afe4b75b8d51487071c75dbc11c3a4a4');for(const [key,value]of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(validatorFinal[key],value);assert.equal(git(['rev-list','--parents','-n','1',validatorFinal.source_commit]).toString().trim(),validatorFinal.source_commit+' '+validatorFinal.source_parent);git(['merge-base','--is-ancestor',validatorFinal.source_commit,'HEAD']);assert.deepEqual(validatorFinal.transitions.map(row=>row.path),retainedPaths.slice(1));assert.deepEqual(validatorFinal.transitions.map(row=>row.edits.length),[5,8,1]);assert.deepEqual(validatorFinal.support.map(ref=>ref.path),['compatibility/rc/retained-validator-build-context-successor-3ac.json','compatibility/rc/retained-validator-consolidation-source-fd55-v1.json']);
 for(const update of validatorFinal.transitions){const previous=retainedImages.get(update.path);assert.deepEqual(update.before,previous.update.after);assert.equal(update.after.path,update.path);const before=git(['show',validatorFinal.source_parent+':'+update.path]),after=git(['show',validatorFinal.source_commit+':'+update.path]);check(before,update.before);check(after,update.after);assert.ok(before.equals(previous.after));let cursor=0;const parts=[];for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}parts.push(before.subarray(cursor));assert.ok(Buffer.concat(parts).equals(after));if(!retainedBuildSteps.has(update.path))assert.ok(physical(update.path).equals(after));previous.latest={ref:{...update.before},bytes:Buffer.from(previous.after)};previous.update={...previous.update,after:{...update.after}};previous.after=after;}
 for(const ref of validatorFinal.support){const committed=git(['show',validatorFinal.source_commit+':'+ref.path]);check(committed,ref);assert.ok(physical(ref.path).equals(committed));}
 assert.deepEqual(retainedBuild.previous,validatorFinalRef);
 const retainedBuildHistory=new Map();
 for(const [path,steps] of retainedBuildSteps){
  assert.deepEqual(git(['log','--format=%H','--reverse',steps[0].source_parent+'..HEAD','--',path])
   .toString().trim().split('\n'),steps.map(step=>step.source_commit));
  const prior=retainedImages.get(path);
  const starting=steps[0].before;
  let expected=prior?.update.after??{path:starting.path,sha256:starting.sha256,bytes:starting.bytes};
  let previousBytes=prior?.after;
  const images=[];
  for(const step of steps){
   const {source_parent:parent,source_commit:commit}=step;
   assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
   assert.deepEqual(expected,{path:step.before.path,sha256:step.before.sha256,bytes:step.before.bytes});
   assert.equal(step.after.path,path);
   const before=git(['show',parent+':'+path]),after=git(['show',commit+':'+path]);
   check(before,step.before);
   check(after,step.after);
   if(previousBytes) assert.ok(equal(before,previousBytes));
   images.push({ref:expected,bytes:before});
   expected={path,sha256:step.after.sha256,bytes:step.after.bytes};
   previousBytes=after;
  }
  assert.ok(equal(physical(path),previousBytes),path);
  if(prior){
   retainedBuildHistory.set(path,images);
   prior.update={...prior.update,after:expected};
   prior.after=previousBytes;
  }else retainedBuildSupport.push(expected);
 }
 const nextSupport=next.support.map(ref=>{
  const historical=git(['show',next.support_commit+':'+ref.path]);
  check(historical,ref);
  const row=retainedImages.get(ref.path);
  const steps=activeProgramSteps.get(ref.path);
  const previous=row?.before??steps?.[0].old??historical;
  const current=row?.update.after??steps?.at(-1).after??ref;
  assert.ok(equal(historical,previous),ref.path);
  check(physical(ref.path),current);
  return current;
 });

 const lateRaw=physical(LATE_CONTINUATION.path);check(lateRaw,LATE_CONTINUATION);const late=JSON.parse(lateRaw);
 assert.equal(late.schema_version,1);assert.equal(late.role,'main-current-inventory-retained-source-routing');assert.equal(late.base_head,'9f794fdbe4ab6787a632193dec5c4650672bfec1');assert.equal(late.support_commit,late.base_head);assert.deepEqual(late.previous_packet,CONTINUATION);
 for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(late[key],value);
 assert.deepEqual(late.updates.map(row=>row.path),[paths[0]]);assert.equal(late.support.length,84);git(['merge-base','--is-ancestor',late.base_head,'HEAD']);
 for(const update of late.updates){
  const row=rows.get(update.path);assert.deepEqual(update.before,row.after);assert.equal(update.after.path,update.path);
  const before=git(['show',late.base_head+':'+update.path]);check(before,update.before);assert.ok(before.equals(row.images.get(update.before.sha256).bytes));
  let cursor=0;const parts=[];for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}
  parts.push(before.subarray(cursor));const after=Buffer.concat(parts);check(after,update.after);row.after={...update.after};row.images.set(update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)});
 }
 const lateSupportRef={path:'compatibility/rc/current-inventory-late-support-source-v1.json',sha256:'cf19e719030b095b1c4a932ae6f158f7ff9afdb9f6c1ebb88c88562fff12e296',bytes:4879},lateSupportRaw=physical(lateSupportRef.path);check(lateSupportRaw,lateSupportRef);const lateSupport=JSON.parse(lateSupportRaw);
 assert.equal(lateSupport.schema_version,1);assert.equal(lateSupport.role,'current-inventory-late-support-source-successor');assert.equal(lateSupport.support_commit,late.support_commit);for(const [key,value] of Object.entries({source_only:true,historical_programs_executed:false,historical_packets_rewritten:false,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(lateSupport[key],value);
 const latePaths=['projects/ngx-material-legacy/legacy-autocomplete/autocomplete.spec.ts','projects/ngx-material-legacy/internal/testing/owned-animation-modules.ts','testing/legacy-runner/karma.conf.cjs','compatibility/rc/matrices/full-verify.json'];assert.deepEqual(lateSupport.transitions.map(row=>row.path),latePaths);assert.deepEqual(lateSupport.transitions.map(row=>row.source_commit),['ceb5ab6ff0b910436768384a622299f4b01d2da3','ceb5ab6ff0b910436768384a622299f4b01d2da3','100b0027c504551c8a33f26cf282569d3276caba','4b2dde5cdbfc4e79e97d661d0eddfffbfde4ab26']);assert.deepEqual(lateSupport.transitions.map(row=>row.source_parent),['c72d0ed6b9bbb918eb08b4c4efb37bcf89894707','c72d0ed6b9bbb918eb08b4c4efb37bcf89894707','4894f70d449b48cae4c4faeba484c10c3cb3434e','5699d6e556b2f248f80eae9460d41fd24d0fc371']);assert.deepEqual(lateSupport.transitions.map(row=>row.edits.length),[1,4,3,1]);const lateImages=new Map();
 const autocompleteNoop = verifyAutocompleteNoopTestSource({physical, git, expected: lateSupport.transitions[0].after});
 for(const update of lateSupport.transitions){assert.equal(git(['rev-list','--parents','-n','1',update.source_commit]).toString().trim(),update.source_commit+' '+update.source_parent);git(['merge-base','--is-ancestor',update.source_commit,'HEAD']);assert.deepEqual(git(['log','--format=%H','--reverse',late.support_commit+'..HEAD','--',update.path]).toString().trim().split('\n'),update.path==='compatibility/rc/matrices/full-verify.json'?[update.source_commit,'2e85a9c7c74102b7307cfcc5dfaec5d6d5c1331c','aa34d99a64b6c02f0b267ccbcb9407f4f9139592','105e605b5af64f1226202b6e0c9c08d3757cfe5b',labelInputMatrixCommit,lazyMenuTimingCommit,'4c2b2e4c554e889115aa0b1decf7e1607f6c7218']:update.path===latePaths[0]?[update.source_commit,autocompleteNoop.commit,...autocompleteNoop.laterCommits]:[update.source_commit]);assert.equal(update.before.path,update.path);assert.equal(update.after.path,update.path);assert.deepEqual(late.support.find(ref=>ref.path===update.path),update.before);const base=git(['show',late.support_commit+':'+update.path]),before=git(['show',update.source_parent+':'+update.path]),after=git(['show',update.source_commit+':'+update.path]);check(base,update.before);check(before,update.before);check(after,update.after);assert.ok(base.equals(before));let cursor=0;const parts=[];for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}parts.push(before.subarray(cursor));assert.ok(Buffer.concat(parts).equals(after));if(!['compatibility/rc/matrices/full-verify.json',latePaths[0]].includes(update.path))assert.ok(physical(update.path).equals(after));lateImages.set(update.path,{update,before,after});}
 const autocompleteTest = lateImages.get(latePaths[0]);
 autocompleteTest.intermediates = [{ref: autocompleteTest.update.after, bytes: autocompleteTest.after}];
 autocompleteTest.intermediates.push({ref: autocompleteNoop.after, bytes: autocompleteNoop.bytes});
 for (const commit of autocompleteNoop.laterCommits.slice(0, -1)) {
  const path = autocompleteTest.update.path;
  const bytes = git(['show', commit + ':' + path]);
  autocompleteTest.intermediates.push({ref: {path, sha256: hash(bytes), bytes: bytes.length}, bytes});
 }
 autocompleteTest.update = {...autocompleteTest.update, after: autocompleteNoop.current};
 autocompleteTest.after = autocompleteNoop.currentBytes;
 const matrix=lateImages.get('compatibility/rc/matrices/full-verify.json'),prefix='historical-legacy-artifact/original-and-shared-cases/src/material/';
 const matrixAdded=[['legacy-input/input.spec.ts#117','legacy-input/input.spec.ts#118'],['legacy-select/select.spec.ts#274','legacy-select/select.spec.ts#275','legacy-select/select.spec.ts#276','legacy-select/select.spec.ts#277','legacy-table/table.spec.ts#29','legacy-table/table.spec.ts#30','legacy-tabs/tab-header.spec.ts#40','legacy-tooltip/tooltip.spec.ts#71'],['legacy-core/option/option.spec.ts#15','legacy-core/option/option.spec.ts#16']].map(row=>row.map(x=>prefix+x));
 assert.deepEqual(f9.matrix_updates.map(u=>u.source_commit),['2e85a9c7c74102b7307cfcc5dfaec5d6d5c1331c','aa34d99a64b6c02f0b267ccbcb9407f4f9139592','105e605b5af64f1226202b6e0c9c08d3757cfe5b']);assert.deepEqual(f9.matrix_updates.map(u=>u.edits.length),[1,1,1]);
 for(let i=0;i<f9.matrix_updates.length;i++){const update=f9.matrix_updates[i];assert.equal(update.path,matrix.update.path);assert.deepEqual(update.before,matrix.update.after);assert.equal(git(['rev-list','--parents','-n','1',update.source_commit]).toString().trim(),update.source_commit+' '+update.source_parent);git(['merge-base','--is-ancestor',update.source_commit,'HEAD']);const before=git(['show',update.source_parent+':'+update.path]),after=git(['show',update.source_commit+':'+update.path]);check(before,update.before);check(after,update.after);assert.ok(equal(before,matrix.after));const edit=update.edits[0];assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=0&&edit.offset<=before.length);const previous=Buffer.from(edit.before);assert.ok(equal(before.subarray(edit.offset,edit.offset+previous.length),previous));assert.ok(equal(Buffer.concat([before.subarray(0,edit.offset),Buffer.from(edit.after),before.subarray(edit.offset+previous.length)]),after));
  const a=JSON.parse(before),b=JSON.parse(after),oldCases=a.checks[4].acceptance.cases_by_line.main['original-and-shared-cases'],newCases=b.checks[4].acceptance.cases_by_line.main['original-and-shared-cases'],added=matrixAdded[i];assert.equal(new Set(oldCases).size,oldCases.length);assert.equal(new Set(newCases).size,newCases.length);assert.deepEqual(newCases.filter(x=>!oldCases.includes(x)),added);assert.deepEqual(newCases.filter(x=>!added.includes(x)),oldCases);const normalized=structuredClone(b);normalized.checks[4].acceptance.cases_by_line.main['original-and-shared-cases']=oldCases;assert.deepEqual(normalized,a);(matrix.intermediates??=[]).push({ref:{...update.before},bytes:Buffer.from(before)});matrix.update={...matrix.update,after:{...update.after}};matrix.after=after;
 }
 assert.deepEqual(matrix.update.after, labelMatrix.before);
 assert.ok(equal(matrix.after, labelMatrix.previousBytes));
 matrix.intermediates.push({ref: labelMatrix.before, bytes: labelMatrix.previousBytes}, labelMatrix.labelIntermediate, labelMatrix.menuIntermediate);
 matrix.update={...matrix.update, after:labelMatrix.after};
 matrix.after=labelMatrix.currentBytes;
 const lateProgramRaw = physical(LATE_PROGRAM_CONTINUATION.path);
 check(lateProgramRaw, LATE_PROGRAM_CONTINUATION);
 const lateProgram = JSON.parse(lateProgramRaw);
 assert.equal(lateProgram.schema_version, 1);
 assert.equal(lateProgram.role, 'current-inventory-late-program-source-successor');
 assert.deepEqual(lateProgram.previous, LATE_CONTINUATION);
 for (const [key, value] of Object.entries({source_scope_only:true, historical_programs_executed:false,
   historical_packets_rewritten:false, artifact_or_audit_admission_granted:false, g11_claim:'not-passed'})) {
  assert.equal(lateProgram[key], value);
 }
 assert.deepEqual(lateProgram.updates.map(row => row.path), [
   'scripts/retained-rules-js-current-source.mjs', 'tests/retained_rules_js_current_source_probe.mjs',
   'tests/test_retained_rules_js_current_source.py', 'scripts/autocomplete-current-spec-source-successor.mjs',
   'scripts/autocomplete-selection-spec-subject.mjs']);
 const autocompleteReadersRef = {path: 'compatibility/rc/current-inventory-autocomplete-test-readers-v1.json',
  sha256: 'fbf37e29f8574811bed910827e250600b5269ca08840bedaceedb8109be5e4c6', bytes: 1444};
 const autocompleteReadersRaw = physical(autocompleteReadersRef.path);
 check(autocompleteReadersRaw, autocompleteReadersRef);
 const autocompleteReaders = JSON.parse(autocompleteReadersRaw);
 assert.equal(autocompleteReaders.schema_version, 1);
 assert.equal(autocompleteReaders.role, 'main-current-autocomplete-test-readers');
 assert.equal(autocompleteReaders.source_only, true);
 assert.equal(autocompleteReaders.g11_claim, 'not-passed');
 assert.deepEqual(autocompleteReaders.prior, LATE_PROGRAM_CONTINUATION);
 assert.deepEqual(autocompleteReaders.transitions.map(row => row.path), lateProgram.updates.slice(-2).map(row => row.path));
 assert.equal(git(['rev-list', '--parents', '-n', '1', autocompleteReaders.commit]).toString().trim(),
  autocompleteReaders.commit + ' ' + autocompleteReaders.parent);
 git(['merge-base', '--is-ancestor', autocompleteReaders.commit, 'HEAD']);
 const rulesJsReaders=JSON.parse(reviewedProgramsRaw).steps[0];
 assert.deepEqual(rulesJsReaders.updates.map(row=>row.path),lateProgram.updates.slice(0,3).map(row=>row.path));
 assert.equal(git(['rev-list','--parents','-n','1',rulesJsReaders.commit]).toString().trim(),
  rulesJsReaders.commit+' '+rulesJsReaders.parent);
 git(['merge-base','--is-ancestor',rulesJsReaders.commit,'HEAD']);
 const nextPrograms=new Map([
  ...autocompleteReaders.transitions.map(update=>[update.path,{update,source:autocompleteReaders}]),
  ...rulesJsReaders.updates.map(update=>[update.path,{update,source:rulesJsReaders}]),
 ]);
 for (const update of lateProgram.updates) {
  const {path, base, commits, source_parent: parent} = update;
  assert.equal(commits.length, 1);
  const [commit] = commits;
  assert.equal(update.before.path, path);
  assert.equal(update.after.path, path);
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  const {update:next,source:nextSource}=nextPrograms.get(path)??{};
  const continuation = (next ? [{...next,source_parent:nextSource.parent,source_commit:nextSource.commit}] : [])
   .concat(retainedHelperPrograms.get(path)??[]);
  if (path === 'scripts/autocomplete-current-spec-source-successor.mjs') {
   const fixtureReader = {source_parent:'2d159451826ca4e5f097d09d29f10eb51f413d91',source_commit:'d8f7da07f2f5904ce2e7f17093632e957e48e4d7',
   before:{path,sha256:'dfe8364e9829f926d85cb5f1ed43bd1c12b1a2262d96cd5160a904cde540d4dc',bytes:8211},
   after:{path,sha256:'71995dda53187c8beccd1934f80a44d190f9e64affdd099b9f6341dc446ff433',bytes:9497}};
   assert.equal(git(['rev-list', '--parents', '-n', '1', fixtureReader.source_commit]).toString().trim(),
    fixtureReader.source_commit + ' ' + fixtureReader.source_parent);
   continuation.push(fixtureReader);
  }
  const acceptedHistory = [...commits,...continuation.map(step=>step.source_commit)];
  assert.deepEqual(git(['log', '--format=%H', '--reverse', base + '..HEAD', '--', path]).toString().trim().split('\n'), acceptedHistory);
  const before = git(['show', base + ':' + path]);
  const after = git(['show', commit + ':' + path]);
  check(before, update.before);
  check(after, update.after);
  assert.ok(equal(before, git(['show', parent + ':' + path])));
  assert.ok(!lateImages.has(path));
  let ref=update.after,current=after;
  const intermediates=[];
  for(const step of continuation){
   assert.deepEqual(step.before,ref);
   assert.equal(step.after.path,path);
   const previous=step.old??git(['show',step.source_parent+':'+path]);
   assert.ok(equal(previous,current));
   intermediates.push({ref,bytes:current});
   current=step.current??git(['show',step.source_commit+':'+path]);
   check(current,step.after);
   ref=step.after;
  }
  assert.ok(equal(physical(path),current));
  lateImages.set(path,{update:{...update,after:ref},before,after:current,intermediates});
 }
 const browserCaptureRef = {path: 'compatibility/rc/main-browser-report-capture-source-v1.json',
  sha256: '5ef2d8e3e1d3db4ea52091832193491adf4004a0ccb8d095036762d47f92fa15', bytes: 1559};
 const browserCaptureRaw = physical(browserCaptureRef.path);
 check(browserCaptureRaw, browserCaptureRef);
 const browserCapture = JSON.parse(browserCaptureRaw);
 assert.equal(browserCapture.schema_version, 1);
 assert.equal(browserCapture.role, 'main-current-browser-report-capture-source');
 assert.equal(browserCapture.path, 'scripts/rc-verify.py');
 assert.equal(browserCapture.source_scope_only, true);
 assert.equal(browserCapture.historical_execution_reattributed, false);
 assert.equal(browserCapture.g11_claim, 'not-passed');
 assert.deepEqual(browserCapture.prior, LATE_CONTINUATION);
 assert.equal(browserCapture.base, late.support_commit);
 assert.deepEqual(browserCapture.before, late.support.find(ref => ref.path === browserCapture.path));
 assert.equal(browserCapture.after.path, browserCapture.path);
 const confinedOutput={
  "commit": "3c28cd15a7c7e580cc5d643a45894ccdc43a341a",
  "parent": "12d9883c749e63b450176f214aaa113bdd464bda",
  "verifier": {
   "path": "scripts/rc-verify.py",
   "sha256": "84dcf38ac6fd7b59709f2341077c987e3bd31bca1fc7f0331eb1e002d69568e1",
   "bytes": 103839
  },
  "helper": {
   "path": "scripts/run-output-paths.mjs",
   "sha256": "bc56f433c904c70a5d78732500e3854f2cef72fa6f638dce682b4b8f9a937281",
   "bytes": 2199
  },
  "members": [
   {
    "path": "scripts/pack-draft-run.mjs",
    "before": {
     "path": "scripts/pack-draft-run.mjs",
     "sha256": "e0701341ddb0d703cf17e32919e8251d163dfd303a17eb1cf9b2c31b6c60eab2",
     "bytes": 4910
    },
    "after": {
     "path": "scripts/pack-draft-run.mjs",
     "sha256": "86dff45ba2cf4c6d962bb08efab072be66c0d93c5bd93ab6655e7bd156f7002f",
     "bytes": 4306
    }
   },
   {
    "path": "scripts/write-draft-run.mjs",
    "before": {
     "path": "scripts/write-draft-run.mjs",
     "sha256": "89e7efdd1c55a2d7fa6e403c58e02107bf881ecc512200d811048d516e9f4408",
     "bytes": 8337
    },
    "after": {
     "path": "scripts/write-draft-run.mjs",
     "sha256": "958ad4b26a64e60415fdd1595c7ca60e09dc96fcf4cecdc45afa566388ce5656",
     "bytes": 7917
    }
   },
   {
    "path": "tests/test_fresh_pack_directory.py",
    "before": {
     "path": "tests/test_fresh_pack_directory.py",
     "sha256": "89bf75bc18bb0811aed060e0bbecfa0734df0b519765fbd1208f2825a3fb4975",
     "bytes": 2952
    },
    "after": {
     "path": "tests/test_fresh_pack_directory.py",
     "sha256": "5852900695ba7d9791f45575497b470ff6e47edb180b0ee5d31010613cdade0e",
     "bytes": 4084
    }
   },
   {
    "path": "tests/test_rc_run_writer_and_sealer.py",
    "before": {
     "path": "tests/test_rc_run_writer_and_sealer.py",
     "sha256": "9a66fbb8f6919f0d28fd7ee094513a6257ef00b696a5f9666399a7db4e0643dc",
     "bytes": 32558
    },
    "after": {
     "path": "tests/test_rc_run_writer_and_sealer.py",
     "sha256": "4e32650967558ac44198b956acfe996ed292088e8e5b13deda3223648b184b6b",
     "bytes": 34207
    }
   }
  ]
 };
 assert.equal(git(['rev-list','--parents','-n','1',confinedOutput.commit]).toString().trim(),
  confinedOutput.commit+' '+confinedOutput.parent);
 git(['merge-base','--is-ancestor',confinedOutput.commit,'HEAD']);
 const confinedOutputChanges=[
  ...[confinedOutput.verifier.path,...confinedOutput.members.map(row=>row.path)].map(path=>'M\t'+path),
  'A\t'+confinedOutput.helper.path,
 ];
 assert.deepEqual(git(['diff','--name-status','--no-renames',confinedOutput.parent,confinedOutput.commit])
  .toString().trim().split('\n').sort(),confinedOutputChanges.sort());
 const sassVerifierCommit='50734c3ae64a0a1a5945d7e74bc93fef65ffc0eb';
 const sassVerifierParent='2ab7d3ae9478148e8ad44fa8227529328a20b608';
 const sassFixtureCommit='fd0673549793f3f21fc00fff6f15f4cadc0eb422';
 const sassVerifierRef={path:browserCapture.path,
  sha256:'21f25874dca4642073eb73b951ef56b893e4cb7cf8a62f1275d1399c67857698',bytes:107231};
 const auditReportCommit='e436c7afc61446dd3016818304631a641aeef887';
 const auditReportParent='59821247d685af39e3f8633e072aa7e5891d26a9';
 const auditReportVerifierRef={path:browserCapture.path,
  sha256:'5ccc218e294b61064fda77da28e20d38380e9e523d3bdeb8870ae549d5ed213b',bytes:107983};
 const auditReportFixtureRef={path:'tests/test_rc_verify_evidence_integration.py',
  sha256:'71e8618c8a3e9ada1b74663c34468b506a05d962d3ae807ea1bd5e7233c0f902',bytes:87705};
 assert.equal(git(['rev-list','--parents','-n','1',sassVerifierCommit]).toString().trim(),
  sassVerifierCommit+' '+sassVerifierParent);
 assert.equal(git(['rev-list','--parents','-n','1',sassFixtureCommit]).toString().trim(),
  sassFixtureCommit+' '+sassVerifierCommit);
 assert.equal(git(['diff','--name-only','--no-renames',sassVerifierParent,sassVerifierCommit]).toString().trim(),
  browserCapture.path);
 assert.equal(git(['rev-list','--parents','-n','1',auditReportCommit]).toString().trim(),
  auditReportCommit+' '+auditReportParent);
 assert.deepEqual(git(['diff','--name-only','--no-renames',auditReportParent,auditReportCommit])
  .toString().trim().split('\n'),[auditReportVerifierRef.path,auditReportFixtureRef.path]);
 assert.deepEqual(git(['log', '--format=%H', '--reverse', browserCapture.base + '..HEAD', '--', browserCapture.path])
  .toString().trim().split('\n'), [...browserCapture.commits,confinedOutput.commit,sassVerifierCommit,auditReportCommit,'2ad778d0b3f6b5a2330f959f86074e34ce6b2142']);
 const browserCaptureCommit = browserCapture.commits.at(-1);
 assert.equal(git(['rev-list', '--parents', '-n', '1', browserCaptureCommit]).toString().trim(),
  browserCaptureCommit + ' ' + browserCapture.source_parent);
 const browserCaptureBefore = git(['show', browserCapture.base + ':' + browserCapture.path]);
 const browserCaptureAfter = git(['show', browserCaptureCommit + ':' + browserCapture.path]);
 check(browserCaptureBefore, browserCapture.before);
 check(browserCaptureAfter, browserCapture.after);
 assert.ok(equal(browserCaptureBefore, git(['show', browserCapture.source_parent + ':' + browserCapture.path])));
 assert.ok(equal(browserCaptureAfter,git(['show',confinedOutput.parent+':'+browserCapture.path])));
 const confinedVerifier=git(['show',confinedOutput.commit+':'+browserCapture.path]);
 check(confinedVerifier,confinedOutput.verifier);
 assert.ok(equal(confinedVerifier,git(['show',sassVerifierParent+':'+browserCapture.path])));
 const sassVerifier=git(['show',sassVerifierCommit+':'+browserCapture.path]);
 check(sassVerifier,sassVerifierRef);
 assert.ok(equal(sassVerifier,git(['show',auditReportParent+':'+browserCapture.path])));
 const auditReportVerifier=git(['show',auditReportCommit+':'+browserCapture.path]);
 check(auditReportVerifier,auditReportVerifierRef);
 const roleVerifierRef={'path': 'scripts/rc-verify.py', 'sha256': '1ea81f255cc2571bd403eba57504cc46da631e323cde2df2d7bba854cce4ced6', 'bytes': 108241};
 check(git(['show','2ad778d0b3f6b5a2330f959f86074e34ce6b2142^:'+browserCapture.path]),auditReportVerifierRef);
 const roleVerifier=git(['show','2ad778d0b3f6b5a2330f959f86074e34ce6b2142:'+browserCapture.path]);
 check(roleVerifier,roleVerifierRef);
 assert.ok(equal(roleVerifier,physical(browserCapture.path)));
 assert.deepEqual(browserCapture.support.map(ref => ref.path), [
  'compatibility/rc/fixed-report-catalog.json', 'scripts/browser-matrix-acceptance.mjs',
  'tests/test_rc_verify_evidence_integration.py',
 ]);
 const coordinatorFixture = {
  path: 'tests/test_rc_verify_evidence_integration.py',
  commit: 'a625597107d0adcf8e2adede92b47e783642b5ff',
  parent: 'ef8d33e4a5cf1b6cfcaeabc7867f34b9f97d1a87',
  sha256: 'b3355c8f6da45749a847f5d7ea0cb729907605f50a1c2c322b6f969b35283801',
  bytes: 83329,
 };
 const sassFixtureRef={path:coordinatorFixture.path,
  sha256:'aca2ae33abea51ad60824ddc78cd260741105f3b1e67fc06a6f9e69c0a644bfa',bytes:85835};
 assert.equal(git(['diff','--name-only','--no-renames',sassVerifierCommit,sassFixtureCommit]).toString().trim(),
  sassFixtureRef.path);
 const browserRuntime=hostedBrowserRuntimeSource(physical,git,
  '7d7b130179a4f0fe0b59529284f11697ae7c2664cf6cebef4b46c0ef87b9d0cd');
 const browserSupport = browserCapture.support.map(ref => {
  const committed = git(['show', browserCaptureCommit + ':' + ref.path]);
  check(committed, ref);
  const runtime=browserRuntime.transitions.get(ref.path);
  if(runtime){
   assert.deepEqual(ref,runtime.before);
   return runtime.after;
  }
  if (ref.path !== coordinatorFixture.path) {
   assert.ok(equal(committed, physical(ref.path)));
   return ref;
  }
  const {commit, parent, ...current} = coordinatorFixture;
  assert.equal(git(['rev-list', '--parents', '-n', '1', commit]).toString().trim(), commit + ' ' + parent);
  assert.deepEqual(git(['log', '--format=%H', '--reverse', browserCaptureCommit + '..HEAD', '--', ref.path])
   .toString().trim().split('\n'),[commit,sassFixtureCommit,auditReportCommit]);
  assert.ok(equal(committed, git(['show', parent + ':' + ref.path])));
  const currentBytes = git(['show', commit + ':' + ref.path]);
  check(currentBytes, current);
  assert.ok(equal(currentBytes,git(['show',sassVerifierCommit+':'+ref.path])));
  const sassFixture=git(['show',sassFixtureCommit+':'+ref.path]);
  check(sassFixture,sassFixtureRef);
  assert.ok(equal(sassFixture,git(['show',auditReportParent+':'+ref.path])));
  assert.equal(ref.path,auditReportFixtureRef.path);
  const auditReportFixture=git(['show',auditReportCommit+':'+ref.path]);
  check(auditReportFixture,auditReportFixtureRef);
  assert.ok(equal(auditReportFixture,physical(ref.path)));
  return auditReportFixtureRef;
 });
 assert.ok(!lateImages.has(browserCapture.path));
 lateImages.set(browserCapture.path,{
  update:{...browserCapture,after:roleVerifierRef},before:browserCaptureBefore,after:roleVerifier,
  intermediates:[{ref:browserCapture.after,bytes:browserCaptureAfter},{ref:confinedOutput.verifier,bytes:confinedVerifier},
   {ref:sassVerifierRef,bytes:sassVerifier},{ref:auditReportVerifierRef,bytes:auditReportVerifier}],
 });
 check(git(['show',confinedOutput.commit+':'+confinedOutput.helper.path]),confinedOutput.helper);
 check(physical(confinedOutput.helper.path),confinedOutput.helper);
 for(const member of confinedOutput.members){
  assert.equal(git(['log','--format=%H',confinedOutput.parent+'..HEAD','--',member.path]).toString().trim(),confinedOutput.commit);
  const before=git(['show',confinedOutput.parent+':'+member.path]),after=git(['show',confinedOutput.commit+':'+member.path]);
  check(before,member.before);
  check(after,member.after);
  assert.ok(equal(after,physical(member.path)));
  assert.ok(!lateImages.has(member.path));
  lateImages.set(member.path,{update:member,before,after});
 }
 const autocompleteControlRef={path:'compatibility/rc/qualification/api-autocomplete-control-state-v1/transition.json',
  sha256:'73ae712bb60c5e1a16bce099cbf553ab6f32d8ca1a6c7f808fbb7231b83e8d31',bytes:2887};
 const autocompleteControlRaw=physical(autocompleteControlRef.path);
 check(autocompleteControlRaw,autocompleteControlRef);
 const autocompleteControl=JSON.parse(autocompleteControlRaw);
 assert.equal(autocompleteControl.role,'Exact legacy Autocomplete writable control API artifact transition');
 assert.equal(autocompleteControl.line,'main');
 assert.equal(autocompleteControl.source_or_artifact_identity_only,true);
 assert.equal(autocompleteControl.full_release_admission_granted,false);
 const {source:controlSource,source_parent:controlParent,source_commit:controlCommit}=autocompleteControl;
 const controlPath='projects/ngx-material-legacy/legacy-autocomplete/internal/autocomplete-trigger-base.ts';
 assert.equal(controlSource.path,controlPath);
 assert.equal(git(['rev-list','--parents','-n','1',controlCommit]).toString().trim(),controlCommit+' '+controlParent);
 git(['merge-base','--is-ancestor',controlCommit,'HEAD']);
 assert.deepEqual(git(['diff','--name-only','--no-renames',controlParent,controlCommit]).toString().trim().split('\n'),[controlPath]);
 assert.equal(git(['log','--format=%H',late.support_commit+'..HEAD','--',controlPath]).toString().trim(),controlCommit);
 const controlBefore={path:controlPath,...controlSource.before},controlAfter={path:controlPath,...controlSource.after};
 assert.deepEqual(late.support.find(ref=>ref.path===controlPath),controlBefore);
 const beforeControl=git(['show',controlParent+':'+controlPath]);
 const afterControl=git(['show',controlCommit+':'+controlPath]);
 check(beforeControl,controlBefore);check(afterControl,controlAfter);
 assert.ok(equal(physical(controlPath),afterControl));
 assert.ok(!lateImages.has(controlPath));
 lateImages.set(controlPath,{update:{path:controlPath,before:controlBefore,after:controlAfter},before:beforeControl,after:afterControl});
 const chipHistory=activeProgramSteps.get(chipUpdate.path);
 assert.equal(chipHistory.length,4);
 const [chipImages,namedHistoricalImages,retainedHistoricalImages,lazyMenuHistoricalImages]=chipHistory;
 assert.ok(chipImages.current.equals(namedHistoricalImages.old));
 assert.ok(namedHistoricalImages.current.equals(retainedHistoricalImages.old));
 assert.ok(retainedHistoricalImages.current.equals(lazyMenuHistoricalImages.old));
 assert.deepEqual(late.support.find(ref=>ref.path===chipUpdate.path),chipUpdate.before);
 assert.ok(!lateImages.has(chipUpdate.path));
 lateImages.set(chipUpdate.path,{update:{...chipUpdate,after:lazyMenuHistoricalProgram.after},
  before:chipImages.old,after:lazyMenuHistoricalImages.current,intermediates:[
   {ref:chipUpdate.after,bytes:chipImages.current},
   {ref:namedHistoricalUpdate.after,bytes:namedHistoricalImages.current},
   {ref:retainedHistoricalUpdate.after,bytes:retainedHistoricalImages.current},
  ]});
 const maintainedReadersRef={path:'compatibility/rc/main-current-maintained-evidence-source-v1.json',
  sha256:'e955340321c8172c330f1a3580e86a42fb75af1f4c720255ca47d7731f240b84',bytes:40123};
 const maintainedReadersRaw=physical(maintainedReadersRef.path);
 check(maintainedReadersRaw,maintainedReadersRef);
 const maintainedReaders=JSON.parse(maintainedReadersRaw);
 assert.equal(maintainedReaders.schema_version,1);
 assert.equal(maintainedReaders.line,'main');
 assert.equal(maintainedReaders.role,'main current accessibility and Autocomplete source evidence');
 assert.equal(maintainedReaders.source_scope_only,true);
 assert.equal(maintainedReaders.artifact_or_audit_admission_granted,false);
 const menuRetainedReadersRef={path:'compatibility/rc/main-lazy-menu-retained-readers-v1.json',
  sha256:'144e7e1f922c0337be84b377c5fdc11fafd6d5eba80c4bcc406f565fced38484',bytes:6237};
 const menuRetainedRaw=physical(menuRetainedReadersRef.path);
 check(menuRetainedRaw,menuRetainedReadersRef);
 const menuRetained=JSON.parse(menuRetainedRaw);
 assert.equal(menuRetained.schema_version,1);
 assert.equal(menuRetained.line,'main');
 assert.equal(menuRetained.role,'main lazy Menu retained historical reader source transition');
 assert.equal(menuRetained.source_scope_only,true);
 assert.equal(menuRetained.artifact_or_audit_admission_granted,false);
 assert.deepEqual(menuRetained.previous,maintainedReadersRef);
 const retainedStagePacket={path:'compatibility/rc/main-retained-later-stage-programs-v2.json',
  sha256:'2a650b29be9a5db1409a997a8c82d8d6bb6c69da754dc34555e1cd408503386e',bytes:46765};
 const retainedStageParent='62cc6ff716c2942b0930bd73a848507ce28d2439';
 const retainedStageCommit='35106e7422611096c2cbea4bddd1a45ee76bef61';
 const retainedStagePrograms=[
  {path:'scripts/retained-later-stage-program-source.mjs',
   sha256:'5579358978a9bb8a132161eecbe4a81252470c1d707e465630336e88b192fe57',bytes:11674},
  {path:'tests/retained_later_stage_program_source_probe.mjs',
   sha256:'d34961cc4130a288595e6868c8f000b9d3deb2d64fb35580d64e60eba1b7ac60',bytes:4597},
  {path:'tests/test_retained_later_stage_program_source.py',
   sha256:'5e27ef17abb9cb6edea9a890061544265df8d1149fa52b2b836646bc75a3cb26',bytes:1333},
 ];
 assert.equal(git(['rev-list','--parents','-n','1',retainedStageCommit]).toString().trim(),retainedStageCommit+' '+retainedStageParent);
 assert.deepEqual(git(['diff','--name-status','--no-renames',retainedStageParent,retainedStageCommit]).toString().trim().split('\n'),
  ['A\t'+retainedStagePacket.path,...retainedStagePrograms.map(ref=>'M\t'+ref.path)]);
 const retainedStageRaw=physical(retainedStagePacket.path);
 check(retainedStageRaw,retainedStagePacket);
 assert.ok(equal(retainedStageRaw,git(['show',retainedStageCommit+':'+retainedStagePacket.path])));
 const retainedStageStep={parent:retainedStageParent,commit:retainedStageCommit,
  updates:retainedStagePrograms.map(after=>({path:after.path,before:late.support.find(ref=>ref.path===after.path),after}))};
 const selectionMetadataPath='scripts/retained-selection-metadata-context.mjs';
 const landscapeProgramsPath='scripts/retained-landscape-program-source.mjs';
 const selectionOutputSteps=[{
  parent:'f6262858d8569a4ac9f055fb68a8945a78ecd4b1',commit:'1c065f9bacc8d86530662dd32645b31deb4cc148',
  updates:[{
   path:selectionMetadataPath,
   before:{path:selectionMetadataPath,sha256:'ee6e91625307260b24b0a53ff4cbfedd2da5d2852fef80101ac60f73b52e074f',bytes:17694},
   after:{path:selectionMetadataPath,sha256:'28a98fb5012413a916e63cbd07147d7f3958bbe95d5c8b3e61322ec4a51d131d',bytes:18203},
  }],
 },{
  parent:'1c065f9bacc8d86530662dd32645b31deb4cc148',commit:'8fab2f65c051ce160421495afbbe95ea45a018e7',
  updates:[{
   path:landscapeProgramsPath,
   before:{path:landscapeProgramsPath,sha256:'fcaa116f2865804bb2ef730810ec9b3bd0f1a9fbbf17e3ae36764c39a024641a',bytes:10115},
   after:{path:landscapeProgramsPath,sha256:'2ff17b6b18655f924d91ddb1fe4212c14282fd8d7850ba7db0384ffd8e4d1336',bytes:10161},
  }],
 },{
  parent:sassVerifierContext.source_parent,commit:sassVerifierContext.source_commit,
  updates:[{
   path:selectionMetadataPath,
   before:{path:selectionMetadataPath,sha256:'28a98fb5012413a916e63cbd07147d7f3958bbe95d5c8b3e61322ec4a51d131d',bytes:18203},
   after:{path:selectionMetadataPath,sha256:'fecde87f9e16de304616e3181545af33c2fbea03b4d4d91abfb814677deada51',bytes:18637},
  }],
 },{
  parent:'0a973189c8308b417d8a65b95d4024efc4bd3da3',commit:'329aef4630019414546a4a3733860691dd9dcdbf',
  updates:[{
   path:landscapeProgramsPath,
   before:{path:landscapeProgramsPath,sha256:'2ff17b6b18655f924d91ddb1fe4212c14282fd8d7850ba7db0384ffd8e4d1336',bytes:10161},
   after:{path:landscapeProgramsPath,sha256:'8d8981304cdec2e3a294fbd57b2a338eb981edefae9e40e3342e099161e35ffc',bytes:10207},
  }],
 }];
 for(const [path,change] of [
  [selectionMetadataPath, {parent:'287aa5020412942c526cd8098c924b84caccd3b2',commit:'2062ef31535531f303efac8ccb2ccf555d275523',
   before:{path:selectionMetadataPath,sha256:'fecde87f9e16de304616e3181545af33c2fbea03b4d4d91abfb814677deada51',bytes:18637},
   after:{path:selectionMetadataPath,sha256:'90877dce505d2516a32e907f32598027c6917ede294afcbcab797800e1a6c0ef',bytes:19600}}],
  [landscapeProgramsPath, {parent:'2062ef31535531f303efac8ccb2ccf555d275523',commit:'1d85d401e68fa05fe1882d7167ea7dc08ac306b3',
   before:{path:landscapeProgramsPath,sha256:'8d8981304cdec2e3a294fbd57b2a338eb981edefae9e40e3342e099161e35ffc',bytes:10207},
   after:{path:landscapeProgramsPath,sha256:'c73049827abb938c0fe3ba76e61cc61569949e59a94e0265d63c122fe8fcfc1c',bytes:10253}}],
 ]){
  const {parent,commit,before,after}=change;
  selectionOutputSteps.push({parent,commit,updates:[{path,before,after}]});
 }
 selectionOutputSteps.push({
  'parent': 'e452e6385ec16eb81e133dcf7de4f369448dbe6b',
  'commit': 'a7ff310d7c6693b7af06459caabc5695d9689cd7',
  'updates': [
    {
      'path': 'scripts/retained-selection-metadata-context.mjs',
      'before': {
        'path': 'scripts/retained-selection-metadata-context.mjs',
        'sha256': '90877dce505d2516a32e907f32598027c6917ede294afcbcab797800e1a6c0ef',
        'bytes': 19600
      },
      'after': {
        'path': 'scripts/retained-selection-metadata-context.mjs',
        'sha256': '0265a14166af8b4cbe26af02dba88e99adc80c397412c6acd90e1b653724b310',
        'bytes': 20048
      }
    }
  ]
});
 const selectionJudgmentStep={parent:selectionJudgmentParent,commit:selectionJudgmentCommit,updates:[{
  path:selectionJudgmentProbe,
  before:{path:selectionJudgmentProbe,sha256:'d24348001cd94093aa3e975109a7ff1928cc5ee776ddc4cdb3989464303af952',bytes:5800},
  after:{path:selectionJudgmentProbe,sha256:'79d71a9ae7f928f2640c1fe914a9e640e3d4a0341da16fd87fff765e132b43e6',bytes:6100},
 }]};
 const fixtureSteps = [
  ['tests/selection_native_current_source_probe.mjs','711212f903b2a8ed4b7970c2808f9a6b647988885c607da4e1a27ae304a91dc2',2201],
  ['tests/autocomplete_current_spec_source_successor_probe.mjs','546ea1c1fea9caaea0ab8396adb92f5ea3e451539533b6f50b12a83779272d09',1969],
 ].map(([path,sha256,bytes])=>({
  path,before:late.support.find(ref=>ref.path===path),after:{path,sha256,bytes},
 }));
 const fixtureHistory = [
  {parent:'c76d4cbe236420cad1bd3c7b55213e406d2d7051',commit:'00b58b86126306c2ef0f0c09bb2a5c507b950f03',updates:fixtureSteps},
  {parent:'567024c99a5d0e98818ebff3f73415f01d21556d',commit:'0823c165b6b0e93824ab94c3e05309665b2481b1',updates:[{
   path:retainedStagePrograms[0].path,before:retainedStagePrograms[0],
   after:{path:retainedStagePrograms[0].path,sha256:'4432f74ca172278c3473d572c8b40e15d416f3bbb69270237a891153b39d85da',bytes:12861},
  }]},
 ];
 const readerSteps=[...maintainedReaders.steps,...menuRetained.steps,retainedStageStep,...selectionOutputSteps,selectionJudgmentStep,...fixtureHistory];
 const maintainedReaderPaths=[
  'scripts/autocomplete-selection-native-subject.mjs',
  'scripts/selection-native-registry-source-successor.mjs',
  selectionMetadataPath,
  'tests/autocomplete_selection_native_contract_probe.mjs',
  'scripts/autocomplete-selection-source-judgment.mjs',
  landscapeProgramsPath,
  'scripts/autocomplete-landscape-source-judgment.mjs',
  selectionJudgmentProbe,
  'tests/test_retained_selection_metadata_context.py',
  ...retainedStagePrograms.map(ref=>ref.path),...fixtureSteps.map(ref=>ref.path),
 ];
 for(const path of maintainedReaderPaths){
  const before=late.support.find(ref=>ref.path===path);
  assert.ok(before&&!lateImages.has(path));
  const changes=readerSteps.flatMap(({parent,commit,updates})=>
   updates.filter(update=>update.path===path).map(update=>({parent,commit,...update})));
  assert.ok(changes.length);
  assert.deepEqual(changes[0].before,before);
  assert.deepEqual(git(['log','--format=%H','--reverse',late.support_commit+'..HEAD','--',path]).toString().trim().split('\n'),
   changes.map(change=>change.commit));
  const original=git(['show',late.support_commit+':'+path]);
  check(original,before);
  let previous=before,current=original;
  const images=[];
  for(const {parent,commit,before:prior,after} of changes){
   assert.equal(git(['rev-list','--parents','-n','1',commit]).toString().trim(),commit+' '+parent);
   git(['merge-base','--is-ancestor',commit,'HEAD']);
   assert.deepEqual(prior,previous);
   assert.ok(equal(git(['show',parent+':'+path]),current));
   current=git(['show',commit+':'+path]);
   check(current,after);
   images.push({ref:after,bytes:current});
   previous=after;
  }
  assert.ok(equal(physical(path),current));
  lateImages.set(path,{update:{path,before,after:previous},before:original,after:current,intermediates:images.slice(0,-1)});
 }
 for(const ref of late.support){const comparison=supportComparison(ref);check(comparison,ref);const committed=git(['show',late.support_commit+':'+ref.path]);check(committed,ref);assert.ok(committed.equals(comparison));}

 const identityRaw=physical(IDENTITY_CONTINUATION.path);check(identityRaw,IDENTITY_CONTINUATION);const identity=JSON.parse(identityRaw);
 assert.equal(identity.schema_version,1);assert.equal(identity.role,'main-current-inventory-retained-source-routing');assert.equal(identity.base_head,'97e568a761396b22efb63630b8c50a62fe2be8db');assert.equal(identity.support_commit,identity.base_head);assert.deepEqual(identity.previous_packet,LATE_CONTINUATION);
 for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(identity[key],value);
 assert.deepEqual(identity.updates.map(row=>row.path),[paths[0]]);assert.equal(identity.support.length,3);git(['merge-base','--is-ancestor',identity.base_head,'HEAD']);
 for(const update of identity.updates){
  const row=rows.get(update.path);assert.deepEqual(update.before,row.after);assert.equal(update.after.path,update.path);
  const before=git(['show',identity.base_head+':'+update.path]);check(before,update.before);assert.ok(before.equals(row.images.get(update.before.sha256).bytes));
  let cursor=0;const parts=[];for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}
  parts.push(before.subarray(cursor));const after=Buffer.concat(parts);check(after,update.after);row.after={...update.after};row.images.set(update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)});
 }
 for(const ref of identity.support){check(physical(ref.path),ref);const committed=git(['show',identity.support_commit+':'+ref.path]);check(committed,ref);assert.ok(committed.equals(physical(ref.path)));}
 const wrapperRaw=physical(WRAPPER_CONTINUATION.path);check(wrapperRaw,WRAPPER_CONTINUATION);const wrapper=JSON.parse(wrapperRaw);
 assert.equal(wrapper.schema_version,1);assert.equal(wrapper.role,'main-current-inventory-retained-source-routing');assert.equal(wrapper.base_head,'646cc5ff7701db3455929a1af7325c928bd54cad');assert.equal(wrapper.support_commit,wrapper.base_head);assert.deepEqual(wrapper.previous_packet,IDENTITY_CONTINUATION);
 for(const[key,value]of Object.entries({source_scope_only:true,historical_programs_executed:false,historical_packets_rewritten:false,original_ledger_metadata_recipe_changed:false,source_judgments_changed:0,artifact_or_audit_admission_granted:false,g11_claim:'not-passed'}))assert.equal(wrapper[key],value);
 assert.deepEqual(wrapper.updates.map(row=>row.path),[paths[0],...wrapperBefore.map(row=>row.path)]);assert.deepEqual(wrapper.support,[]);assert.deepEqual(wrapper.code_subject_anchors,wrapperAnchors);git(['merge-base','--is-ancestor',wrapper.base_head,'HEAD']);
 for(const [index,anchor]of wrapperAnchors.entries()){
  // Immutable Git DATA anchors the accepted old code identity. The live
  // reference packets are consumed separately by their owning stages.
  const raw=git(['show',wrapper.base_head+':'+anchor.packet.path]);check(raw,anchor.packet);assert.deepEqual(JSON.parse(raw).code_subject,wrapperBefore[index]);
 }
 for(const update of wrapper.updates){
  let row=rows.get(update.path);
  if(row)assert.deepEqual(update.before,row.after);
  else{assert.deepEqual(update.before,wrapperBefore.find(ref=>ref.path===update.path));row={before:{...update.before},after:{...update.before},images:new Map()};rows.set(update.path,row);}
  assert.equal(update.after.path,update.path);const before=git(['show',wrapper.base_head+':'+update.path]);check(before,update.before);
  if(row.images.has(update.before.sha256))assert.ok(before.equals(row.images.get(update.before.sha256).bytes));
  else row.images.set(update.before.sha256,{ref:{...update.before},bytes:Buffer.from(before)});
  let cursor=0;const parts=[];assert.ok(update.edits.length>0);
  for(const edit of update.edits){assert.deepEqual(Object.keys(edit).sort(),['after','before','offset']);assert.ok(Number.isSafeInteger(edit.offset)&&edit.offset>=cursor&&edit.offset<=before.length);const old=Buffer.from(edit.before);assert.ok(before.subarray(edit.offset,edit.offset+old.length).equals(old));parts.push(before.subarray(cursor,edit.offset),Buffer.from(edit.after));cursor=edit.offset+old.length;}
  parts.push(before.subarray(cursor));const after=Buffer.concat(parts);check(after,update.after);assert.ok(after.equals(update.path===paths[0]?stageImages.get(paths[0]).before:physical(update.path)));row.after={...update.after};row.images.set(update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)});
 }
 const stageOwner=stageImages.get(paths[0]),ownerRow=rows.get(paths[0]);assert.deepEqual(ownerRow.after,stageOwner.update.before);ownerRow.after={...stageOwner.update.after};ownerRow.images.set(stageOwner.update.after.sha256,{ref:{...stageOwner.update.after},bytes:Buffer.from(stageOwner.after)});
 assert.ok(equal(stageOwner.after,packedRosterBefore));
 ownerRow.after={...selectionJudgmentRef};
 ownerRow.images.set(packedRosterRef.sha256,{ref:{...packedRosterRef},bytes:Buffer.from(packedRosterAfter)});
 ownerRow.images.set(retainedFrameRef.sha256,{ref:{...retainedFrameRef},bytes:Buffer.from(retainedFrameAfter)});
 ownerRow.images.set(validationOwnerRef.sha256,{ref:{...validationOwnerRef},bytes:Buffer.from(validationOwnerImage)});
 ownerRow.images.set(selectionJudgmentRef.sha256,{ref:{...selectionJudgmentRef},bytes:Buffer.from(selectionJudgmentImage)});
 assert.equal(rows.has(testUpdate.path),false);rows.set(testUpdate.path,{before:{...testUpdate.before},after:{...coldTest.after},images:new Map([[testUpdate.before.sha256,{ref:{...testUpdate.before},bytes:Buffer.from(testBefore)}],[testUpdate.after.sha256,{ref:{...testUpdate.after},bytes:Buffer.from(testAfter)}],[latestTest.after.sha256,{ref:{...latestTest.after},bytes:Buffer.from(testLatest)}],[stageTest.update.after.sha256,{ref:{...stageTest.update.after},bytes:Buffer.from(stageTest.after)}],[guardTest.after.sha256,{ref:{...guardTest.after},bytes:Buffer.from(guardAfter)}],[compareTest.after.sha256,{ref:{...compareTest.after},bytes:Buffer.from(compareAfter)}],[contextTest.after.sha256,{ref:{...contextTest.after},bytes:Buffer.from(contextAfter)}],[browserTest.after.sha256,{ref:{...browserTest.after},bytes:Buffer.from(browserAfter)}],[independentTest.after.sha256,{ref:{...independentTest.after},bytes:Buffer.from(independentAfter)}],[coldTest.after.sha256,{ref:{...coldTest.after},bytes:Buffer.from(coldAfter)}]])});
 for(const {update,before,after} of de40Images.values()){assert.equal(rows.has(update.path),false);rows.set(update.path,{before:{...update.before},after:{...update.after},images:new Map([[update.before.sha256,{ref:{...update.before},bytes:Buffer.from(before)}],[update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)}]])});}
 for(const {update,before,after,intermediates} of bidiImages.values()){assert.equal(rows.has(update.path),false);const images=new Map([[update.before.sha256,{ref:{...update.before},bytes:Buffer.from(before)}],[update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)}]]);for(const item of intermediates??[])images.set(item.ref.sha256,item);rows.set(update.path,{before:{...update.before},after:{...update.after},images});}
 for(const {update,before,after,intermediates} of windowImages.values()){const row=rows.get(update.path);assert.ok(row);assert.deepEqual(row.after,update.before);assert.ok(equal(row.images.get(update.before.sha256).bytes,before));for(const item of intermediates??[])row.images.set(item.ref.sha256,item);row.after={...update.after};row.images.set(update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)});}
 for(const {update,before,after,intermediate,additional,latest} of retainedImages.values()){assert.equal(rows.has(update.path),false);const images=new Map([[update.before.sha256,{ref:{...update.before},bytes:Buffer.from(before)}],[update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)}]]);if(intermediate)images.set(intermediate.ref.sha256,intermediate);if(additional)images.set(additional.ref.sha256,additional);if(latest)images.set(latest.ref.sha256,latest);for(const item of retainedBuildHistory.get(update.path)??[])images.set(item.ref.sha256,item);rows.set(update.path,{before:{...update.before},after:{...update.after},images});}
 for(const {update,before,after,intermediates} of lateImages.values()){assert.equal(rows.has(update.path),false);const images=new Map([[update.before.sha256,{ref:{...update.before},bytes:Buffer.from(before)}],[update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)}]]);for(const item of intermediates??[])images.set(item.ref.sha256,item);rows.set(update.path,{before:{...update.before},after:{...update.after},images});}
 const metadataInventory=metadataImages.get('testing/legacy-runner/historical-inventory.json');assert.equal(rows.has(metadataInventory.update.path),false);const inventoryImages=new Map([[metadataInventory.update.before.sha256,{ref:{...metadataInventory.update.before},bytes:Buffer.from(metadataInventory.before)}],[metadataInventory.update.after.sha256,{ref:{...metadataInventory.update.after},bytes:Buffer.from(metadataInventory.after)}]]);for(const item of metadataInventory.intermediates??[])inventoryImages.set(item.ref.sha256,item);rows.set(metadataInventory.update.path,{before:{...metadataInventory.update.before},after:{...metadataInventory.update.after},images:inventoryImages});
 for(const {update,before,after,intermediate,intermediates} of callerImages.values()){if(update.path==='scripts/historical-repair-live-source-successor.mjs'||update.path==='scripts/inventory-finite-tool-successor.mjs')continue;const row=rows.get(update.path);if(row){assert.deepEqual(row.after,update.before);assert.ok(equal(row.images.get(update.before.sha256).bytes,before));if(intermediate)row.images.set(intermediate.ref.sha256,intermediate);for(const item of intermediates??[])row.images.set(item.ref.sha256,item);row.after={...update.after};row.images.set(update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)});}else{const images=new Map([[update.before.sha256,{ref:{...update.before},bytes:Buffer.from(before)}],[update.after.sha256,{ref:{...update.after},bytes:Buffer.from(after)}]]);if(intermediate)images.set(intermediate.ref.sha256,intermediate);for(const item of intermediates??[])images.set(item.ref.sha256,item);rows.set(update.path,{before:{...update.before},after:{...update.after},images});}}
 for(const {before,after,commit} of browserRuntime.steps){
  const row=rows.get(before.path);
  const previous=git(['show',commit+'^:'+before.path]);
  const current=git(['show',commit+':'+after.path]);
  if(row){
   assert.deepEqual(row.after,before);
   assert.ok(equal(row.images.get(before.sha256).bytes,previous));
   row.after={...after};
   row.images.set(after.sha256,{ref:{...after},bytes:current});
  }else{
   rows.set(before.path,{before:{...before},after:{...after},images:new Map([
    [before.sha256,{ref:{...before},bytes:previous}],
    [after.sha256,{ref:{...after},bytes:current}],
   ])});
  }
 }
 const unique=new Map(browserRuntime.bound.map(ref=>[ref.path,ref]));
 unique.set(validationSourceRef.path,validationSourceRef);
 unique.set(retainedHelperRef.path,retainedHelperRef);
 unique.set(crossSpawnRetainedRef.path,crossSpawnRetainedRef);
 unique.set(confinedOutput.helper.path,confinedOutput.helper);
 unique.set(helperCiRef.path,helperCiRef);
 unique.set(helperBudgetRef.path,helperBudgetRef);
 unique.set(hostedChromiumRef.path,hostedChromiumRef);
 unique.set(sandboxHelper.path,sandboxHelper);
 unique.set(retainedLocalTimeoutRef.path,retainedLocalTimeoutRef);
 unique.set(browserCheckerOwnerRef.path,browserCheckerOwnerRef);
 unique.set(pnpmBootstrapHelper.path,pnpmBootstrapHelper);
 for(const [path,history] of retainedHelperPrograms)unique.set(path,history.at(-1).after);
 unique.set(sourceVerificationGitImage.path, sourceVerificationGitImage);
 unique.set(overlayCiRef.path,overlayCiRef);
 unique.set(ownerRoutingRef.path,ownerRoutingRef);
 unique.set(FROZEN_REVIEW_SUPPORT.path,FROZEN_REVIEW_SUPPORT);
 unique.set(SELECT_LAYOUT_PROGRAMS.path,SELECT_LAYOUT_PROGRAMS);
 unique.set(historicalToolchainRef.path,historicalToolchainRef);
 unique.set(overlaySealRef.path,overlaySealRef);
 for (const ref of verifierRoutingRefs) unique.set(ref.path, ref);
 for(const ref of selectFixture.refs)unique.set(ref.path,ref);
 for (const {current} of selectLayoutPrograms.values()) unique.set(current.path, cleanRetainedRef(current));
 unique.set(formFieldPeerRef.path, formFieldPeerRef);
 unique.set(nodeRuntimeRef.path,nodeRuntimeRef);
 unique.set(terminalSassRef.path,terminalSassRef);
 unique.set(autocompleteControlRef.path,autocompleteControlRef);
 unique.set(retainedAuditRef.path,retainedAuditRef);
 unique.set(maintainedReadersRef.path,maintainedReadersRef);
 unique.set(menuRetainedReadersRef.path,menuRetainedReadersRef);
 unique.set(retainedStagePacket.path,retainedStagePacket);
 unique.set(maintainedTestsRef.path,maintainedTestsRef);
 for(const ref of [{path:SELF,sha256:hash(image),bytes:image.length},{...PACKET},{...CONTINUATION},{...LATE_CONTINUATION},{...IDENTITY_CONTINUATION},{...WRAPPER_CONTINUATION},{...TEST_CONTINUATION},{...SASS_CONTINUATION},{...STAGE_CONTINUATION},{...GUARD_TEST_CONTINUATION},{...CHECKER_COMPARISON_CONTINUATION},{...CHECKER_CONTEXT_CONTINUATION},{...BROWSER_OWNER_CONTINUATION},{...INDEPENDENT_CONTINUATION},{...COLD_CONTINUATION},{...BIDI_CONTINUATION},{...F9_CONTINUATION},{...BIDI_WRAPPER_CONTINUATION},...currentF9Support,sassCheckerRef,LATE_PROGRAM_CONTINUATION,browserCaptureRef,...browserSupport,autocompleteNoop.receipt,autocompleteReadersRef,repairRef,...repair.support,latestRepairRef,...latestRepair.support,retainedRepairRef,...retainedRepair.support,callerRepairRef,...callerRepair.support,binaryRepairRef,a11yRepairRef,...a11yRepair.support,formFieldRepairRef,...formFieldRepair.support,labelRepairRef,...labelRepair.support,a11yFormFieldRepairRef,...a11yFormFieldRepair.support,...[...bidiWrapperMembers.values()].map(member=>member.after),...currentMetadataSupport,labelInput.receipt,de40Ref,windowRef,callerRef,finiteRef,proposalRef,buildRef,buildSupport,consolidationRef,consolidationSupport,validatorFinalRef,...validatorFinal.support,retainedRef,retainedCurrentRef,validatorCurrentRef,...validatorCurrent.support,metadataRef,...metadata.support,...retainedBuildSupport,lateSupportRef,frozen38Ref,rosterSuccessorRef,currentRosterRef,...rosterSupport.values(),...frozen38.support,...radioSupport,...bidi.support,SELECT_ROSTER_CONTINUATION,selectRoster.evidence,REVIEWED_ROSTER_CONTINUATION,RETAINED_BIDI_CONTINUATION,retainedBidi.evidence,...retainedProof.evidence,...peerEvidence,...[...rows.values()].map(row=>({...row.after})),...nextSupport,...late.support.map(currentSupport),...identity.support]){
  const prior=unique.get(ref.path);if(prior)assert.deepEqual(prior,ref);else unique.set(ref.path,{...ref});
 }
 const bound=[...unique.values()];
 assert.equal(construction.violation,false);
 return function bindReader(read) {
 assert.equal(typeof read,'function');
 assert.equal(realpathSync(root),rootKey);
 assert.equal(git(['rev-parse','HEAD']).toString().trim(),historyHead);
 const perform=state=>{assert.ok(equal(physical(SELF),image));for(const path of retiredPaths)absent(path);for(const ref of bound)check(physical(ref.path),ref);for(const ref of bound){const before=physical(ref.path),provided=read(ref.path);check(before,ref);assert.ok(equal(before,provided),'nonphysical current inventory source '+ref.path);assert.ok(equal(before,physical(ref.path)));}assert.equal(state.violation,false,'caught current inventory source reentry');for(const path of retiredPaths)absent(path);for(const ref of bound)check(physical(ref.path),ref);};
 const assertCurrent=()=>{const existing=activeRoots.get(rootKey);if(existing){existing.violation=true;throw Error('reentrant current inventory source');}const state={violation:false};activeRoots.set(rootKey,state);try{perform(state);}finally{if(activeRoots.get(rootKey)===state)activeRoots.delete(rootKey);}};

 const select=ref=>{
  assert.ok(ref&&typeof ref==='object'&&!types.isProxy(ref)&&Object.getPrototypeOf(ref)===Object.prototype);const fields=Object.getOwnPropertyDescriptors(ref),keys=Reflect.ownKeys(fields);assert.ok(keys.every(key=>typeof key==='string'));assert.deepEqual(keys.sort(),Object.hasOwn(fields,'bytes')?['bytes','path','sha256']:['path','sha256']);for(const field of Object.values(fields))assert.ok(Object.hasOwn(field,'value')&&field.enumerable);
  const row=rows.get(fields.path.value);if(!row)return null;const prior=row.images.get(fields.sha256.value);assert.ok(prior,'unknown inventory routing source identity');if(fields.bytes)assert.equal(fields.bytes.value,prior.ref.bytes);assertCurrent();assert.equal(Object.getPrototypeOf(ref),Object.prototype);assert.deepEqual(Object.getOwnPropertyDescriptors(ref),fields,'inventory source reference changed during callbacks');return {row,prior,hasBytes:Object.hasOwn(fields,'bytes')};
 };
 const qualify=ref=>{const selected=select(ref);if(!selected)return null;return {path:selected.row.after.path,sha256:selected.row.after.sha256,...(selected.hasBytes?{bytes:selected.row.after.bytes}:{})};};
 const comparisonBytes=ref=>{const selected=select(ref);assert.ok(selected,'unknown inventory routing comparison path');return Buffer.from(selected.prior.bytes);};
 assertCurrent();return {bound:structuredClone(bound),transitions:[...rows.values()].map(({before,after})=>({path:before.path,before:{...before},after:{...after}})),qualify,comparisonBytes,assertCurrent,historical_programs_executed:false,current_read_route_returned:false,g11_claim:'not-passed'};
 };
 }finally{if(activeRoots.get(rootKey)===construction)activeRoots.delete(rootKey);}
}
