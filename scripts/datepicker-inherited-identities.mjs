/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
// DATA ONLY. This module is not an execution validator and grants no pass.
// Immutable original first-parent diff hashes independently regenerated with
// git --no-replace-objects diff --no-ext-diff --no-renames --binary.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
export const TOUCH_LAYOUT_SHA='bc7b351a4fd9354553411f5ca1f95acb7d93ec0b';
export const CALENDAR_FOCUS_STYLE_SHA='9a247a8da23f2c9d5ed03c68d21659f814ae29c6';
export const CALENDAR_HEADER_LIVE_SHA='b9fedfe9f900111d749262b2e25cc2fff8aac01f';
export const CALENDAR_COMPARISON_LABELS_SHA='e8d009fe9a888ec6c1a61cc3dae69b2eaa239cd5';
export const DATEPICKER_TOGGLE_EXPANDED_SHA='f15a9395a89b00b74a973f65f3c323d56462879a';
export const DATEPICKER_INVALID_VALUE_SHA='29a8a2fddcc67ac82fbc9c6d744959945f5ae139';
export const DATEPICKER_SAME_VALUE_SHA='4cc5880d42eacf4d0793e2f84d925f4b7cabd29e';
export const CALENDAR_RANGE_TIMING_SHA='3665b433ea3c30c0ad612ee717cde67d5b73e103';
export const CALENDAR_VISIBLE_LABELS_SHA='8010c7cde8e05661a978023dfd3c8c01a2861f97';
export const CALENDAR_CACHED_LABELS_SHA='9c018d16fd0f7cf0c9fe64fc8e398ba38a3d6926';
const originalSubjects=Object.freeze({
 '0d36e863ba6752596b6cee5810b5d953d536a9a9':Object.freeze({parent:'dce147f6cac375983f1379a366dc40c46e8163e6',patch:'e6a3decc41ff05a82756a006dad0898f9668de62e87120099508a98259fee014',bytes:3694,case_id:'calendar-classes'}),
 '2d5942cb0fe86f9c3d26b1925b1d4390cfc6613b':Object.freeze({parent:'c848d24dbb9bc468b47b107ae6a82ce32ded8502',patch:'19592e303e6741c720bcefef6ec12c3e1e989d3624ffb5dee2a213b1eb84b4f4',bytes:9738,case_id:'nullable-filters'}),
 '5db8dca18b5967c203a5898dfa713ff03d9e7134':Object.freeze({parent:'efa0d4f6f18dea25e30c389a7c4cb4140de112ff',patch:'37d1bd8291c130520aef769f8251dc96c11f58f6b079db555a5ed7b31d05c2f4',bytes:2546,case_id:'early-lifecycle'}),
 'e8b28fa6ba15f536e72d13c0b22765924efaf1f6':Object.freeze({parent:'5bd42eaed46444b372f8db2f3a7d2da036cd5abf',patch:'529f210953323050d3cc4858477525b69c528dd25fcf773bfee02321fa59a712',bytes:7149,case_id:'boundary-focus'}),
});
const subjects=Object.freeze({
 ...originalSubjects,
 [DATEPICKER_INVALID_VALUE_SHA]:Object.freeze({parent:'b7b4baab0fd3bf9affb2a424b6622a08bea8d6d0',
  patch:'501bcf2919dfd2151bc5230a3915f7fd21b16c4778b6c52f2ce67239f6b542ff',bytes:4253,case_id:'same-null-form-value-preserves-invalid-text'}),
 [DATEPICKER_SAME_VALUE_SHA]:Object.freeze({parent:'8e8314c6fa2a401c793370a8cc1aac0301b50ccf',
  patch:'3f5073cd0e098dfa4fa60353395a83f1d668567105bcf9cb7cf6f430e4904f96',bytes:2653,case_id:'same-date-form-value-preserves-text'}),
 [CALENDAR_RANGE_TIMING_SHA]:Object.freeze({parent:'3cbe5a0202dba5a6203bb339c05288651bb6472d',
  patch:'3e797cc44642b12dd578e7e23fa59b1092923ba5b82478c68e5e7a84c1a12341',bytes:1504,case_id:'calendar-range-preview-navigation'}),
 [CALENDAR_VISIBLE_LABELS_SHA]:Object.freeze({parent:'46e189569ed30b63ae8817ff4390bb1274a5a8b9',
  patch:'8daee72ffa7518805262d5c41cb87cc421de192b481239e7dbb6db6fa892e64b',bytes:2577,case_id:'calendar-visible-navigation-labels'}),
 [CALENDAR_CACHED_LABELS_SHA]:Object.freeze({parent:'baa519109cf33575540d6136b8517020dda1e81a',
  patch:'bd1311fdb069822b17cfea2c30cd3c7b869db3a19106fd64cf9b727abc9a5f70',bytes:9798,case_id:'calendar-stable-labels-and-range-input-text'}),
 [TOUCH_LAYOUT_SHA]:Object.freeze({parent:'73c191205544bcaa6a809f7b27a95ab30741606b',
  patch:'5cf249b700fd4761aaf17415f7888bbc82cd3089bee543152cd02f4fcf9f154f',bytes:788,case_id:'touch-popup-height'}),
 [CALENDAR_FOCUS_STYLE_SHA]:Object.freeze({parent:'14d896a9366bca6df253af2aade8de4c09f98ba7',
  patch:'fee6e0132af52606e244f780b5674670c9545a5bf6c102857fb90d763239bc38',bytes:491,case_id:'calendar-focus-shape'}),
 [CALENDAR_HEADER_LIVE_SHA]:Object.freeze({parent:'c9e1d4aedd929b611b908633afac28a2bfb474d2',
  patch:'2b86493827e8a3ca9c142153730098b214f81242e5b20b5f3cf66a3dbace577b',bytes:1421,case_id:'calendar-header-live-description'}),
 [CALENDAR_COMPARISON_LABELS_SHA]:Object.freeze({parent:'525e7815c88101fae2dc0a66190aa7b2413db0d2',
  patch:'b52bbd63b5aa8a293fd640b14237318191b70a3cf15a2e5188bac501d1fdc839',bytes:5508,case_id:'calendar-comparison-descriptions'}),
 [DATEPICKER_TOGGLE_EXPANDED_SHA]:Object.freeze({parent:'bf204263c32a306b57bc031356d24e5b91b61ef4',
  patch:'3f60d400079ecb388e96716daedbef03b3de189b3878f146963afc8ec8162efa',bytes:4134,case_id:'datepicker-toggle-expanded'}),
});
export const DATEPICKER_SHAS=Object.freeze(Object.keys(subjects));
// Registry tarball SHA-512 equals the existing pnpm lockfile integrity. These
// are tarball-member SHA-256 values independently compared with installation.
export const material2217=Object.freeze({
 'package.json':'5d33c35b56f9834d36a3be0ce4dc37892e689bceb1727de0cf223f10ab8f28af',
 'fesm2022/datepicker.mjs':'e337ceca524c17e9894912bdea5809f0369d20fe9eb208689b8e326ed5f595d1',
 'fesm2022/core.mjs':'c411f1fcb4b76b838433f9c4d6dd2da1f489609f82e417ab14730c5c68dc6b60',
 'fesm2022/button.mjs':'589e6b07ed1c0a18928e3ddcf151af6275cf0ab91260a9e0598fe5959741d364',
 'fesm2022/_date-formats-chunk.mjs':'972df8ecfd7159f6c070f9cc172dd519ff2a5f90da9917c5391ff7d0eba8b420',
 'fesm2022/_icon-button-chunk.mjs':'01748b045787fe0a3d6870cdc8f403f6faa4613533cbf1ed05efd7fe1590ba9b',
 'types/datepicker.d.ts':'9ec133b9ba989250c79e2074c331a0bcc0306b8b15ff935fefbea40e1aa0bfe4',
});
const hash=b=>createHash('sha256').update(b).digest('hex');
export function datepickerInheritedRequirements(sha,line){
 return line==='main' && Object.hasOwn(subjects,sha) ? {sha,...subjects[sha]} : null;
}
// readMember is injected from upstream-packed-run-evidence.mjs, which rejects
// symlinks and path escapes. It must be the fixed import in actual integration.
export function checkOriginalPatch(root,sha,line,readMember){
 const scope=datepickerInheritedRequirements(sha,line);if(!scope)throw Error('unknown datepicker SHA or line');
 const bytes=readMember(root,`compatibility/rc/datepicker-inherited-original-patches/${sha}.diff`);
 if(bytes.length!==scope.bytes||hash(bytes)!==scope.patch)throw Error('original patch changed');
 return scope;
}
// Peer root is caller-owned, never ledger or proof selected; production producer
// must bind it to actual resolved bundle inputs and check dependency closure.
export function checkMaterial2217(peerRoot){
 for(const [path,digest] of Object.entries(material2217)){
  const bytes=readFileSync(join(peerRoot,path));if(hash(bytes)!==digest)throw Error('wrong Material peer member: '+path);
 }
 const pkg=JSON.parse(readFileSync(join(peerRoot,'package.json')));
 if(pkg.name!=='@angular/material'||pkg.version!=='22.1.7')throw Error('wrong Material peer package');
 return true;
}

// Original source proposal is preserved byte-for-byte as context, not execution.
export function checkSourceProposals(root,readMember){
 const bytes=readMember(root,'compatibility/rc/datepicker-inherited-source-proposals-original.json');
 if(hash(bytes)!=='897b250d9ecd6e3fb4bb4368e61a98ea3a0f35031b01bb31096baa6b993874b0')throw Error('source proposal changed');
 const doc=JSON.parse(bytes);
 for(const sha of Object.keys(originalSubjects)){
  const matches=doc.records.filter(row=>row.sha===sha);
  if(matches.length!==1||matches[0].patch_sha256!==subjects[sha].patch||matches[0].tests_run!==false)throw Error('source proposal subject changed');
 }
 return true;
}
