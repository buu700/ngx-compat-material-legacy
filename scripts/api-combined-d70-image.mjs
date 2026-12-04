/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
/** Finite packed subject transition from 040 to the progress-bar / tooltip fix image. */
import {
  API_COMBINED_PSEUDO_DISABLED_SHA, API_COMBINED_TOOLTIP_ROUTING_SHA,
  qualifyCombinedPseudoDisabledArchive, qualifyCombinedTooltipRoutingArchive,
} from './api-combined-pseudo-disabled-image.mjs';
export {qualifyCombinedPseudoDisabledArchive, API_COMBINED_PSEUDO_DISABLED_SHA,
  API_COMBINED_TOOLTIP_ROUTING_SHA} from './api-combined-pseudo-disabled-image.mjs';
import {qualifyCombinedInputFirstcheckArchive,API_COMBINED_INPUT_FIRSTCHECK_SHA} from './api-combined-input-firstcheck-image.mjs';
export {qualifyCombinedInputFirstcheckArchive,API_COMBINED_INPUT_FIRSTCHECK_SHA} from './api-combined-input-firstcheck-image.mjs';
import {API_COMBINED_FORM_FIELD_PEER_STATE_SHA, qualifyCombinedFormFieldPeerStateArchive} from
  './api-form-field-peer-state-image.mjs';
export {API_COMBINED_FORM_FIELD_PEER_STATE_SHA} from './api-form-field-peer-state-image.mjs';
import {API_COMBINED_AUTOCOMPLETE_CONTROL_SHA, qualifyCombinedAutocompleteControlArchive} from
 './api-autocomplete-control-image.mjs';
import {API_PACKAGE_DOCUMENTATION_SHA, qualifyPackageDocumentationArchive} from
 './api-package-documentation-image.mjs';
import {API_FORM_FIELD_LABEL_LIFETIME_SHA, qualifyFormFieldLabelLifetimeArchive} from
 './api-form-field-label-lifetime-image.mjs';
import {API_DIALOG_CLOSE_ARIA_SHA, qualifyDialogCloseAriaArchive} from './api-dialog-close-aria-image.mjs';
import {API_DIALOG_INERT_FOCUS_SHA, qualifyDialogInertFocusArchive} from './api-dialog-inert-focus-image.mjs';
import {
  API_RC_METADATA_SHA, API_SELECT_MODAL_OWNERSHIP_SHA,
  hasDialogInertFocusImage, qualifySelectModalOwnershipArchive,
} from './api-select-modal-ownership-image.mjs';
import {hasMenuLazyExitImage} from './api-menu-lazy-exit-image.mjs';
import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFileSync,readdirSync,lstatSync,realpathSync} from 'node:fs';import {join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';import {gunzipSync} from 'node:zlib';import {qualifyApiNodeCombinedArchive,API_NODE_COMBINED_SHA,verifyNodeCombinedSources} from './api-node-combined-artifact-successor.mjs';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),dir=join(root,'compatibility/rc/qualification/api-combined-d70-v1'),sha=x=>createHash('sha256').update(x).digest('hex');
export const API_COMBINED_D70_SHA='d70b977c254d8f06823527def187769dbaf408060b02ec8c0e0bcb68ff01c895';
const PREFIX='fesm2022/ngx-compat-material-legacy-',progress=PREFIX+'legacy-progress-bar.mjs',tooltip=PREFIX+'legacy-tooltip.mjs',declarationMap='types/ngx-compat-material-legacy-legacy-tooltip.d.ts.map';
const changed=[progress,progress+'.map',tooltip,tooltip+'.map',declarationMap].sort();
export function combinedTarMembers(archive, expectedMemberCount = 512){const raw=gunzipSync(archive,{maxOutputLength:100*1024*1024}),files=new Map();let offset=0;const field=(h,a,b)=>h.subarray(a,b).toString('utf8').replace(/\0.*$/s,'');while(offset+512<=raw.length){const h=raw.subarray(offset,offset+512);offset+=512;if(h.every(v=>v===0))break;const name=field(h,0,100),prefix=field(h,345,500),full=prefix?prefix+'/'+name:name,sizeText=field(h,124,136).trim();assert.match(full,/^package\/[a-zA-Z0-9_@.\/-]+$/);assert.ok(full.split('/').every(x=>x&&x!=='.'&&x!=='..'));assert.equal(h[156],48);assert.match(sizeText,/^[0-7]+$/);assert.ok(!files.has(full.slice(8)));const size=parseInt(sizeText,8);assert.ok(Number.isSafeInteger(size)&&size>=0&&offset+size<=raw.length);files.set(full.slice(8),Buffer.from(raw.subarray(offset,offset+size)));offset+=Math.ceil(size/512)*512;}assert.equal(files.size,expectedMemberCount);return files;}
export function verifyExtractedCombinedMembers(files,rootPath){assert.equal(realpathSync(rootPath),rootPath);const found=[];function walk(path,base=''){for(const e of readdirSync(path,{withFileTypes:true})){const rel=base?base+'/'+e.name:e.name,p=join(path,e.name),s=lstatSync(p);assert.ok(!s.isSymbolicLink());if(s.isDirectory())walk(p,rel);else{assert.ok(s.isFile());found.push(rel);assert.ok(files.has(rel));assert.ok(readFileSync(p).equals(files.get(rel)));}}}walk(rootPath);assert.equal(found.length,files.size);}
function replaceOnce(s,a,b){assert.equal(s.split(a).length,2);return s.replace(a,b);}
function sourceChange(family,text){if(family==='progress')return replaceOnce(text,"this._isNoopAnimation = _animationMode === 'NoopAnimations';","this._isNoopAnimation = this._animationMode === 'NoopAnimations';");return replaceOnce(text,"      scrollStrategy: this._scrollStrategy(),\n    });",`      scrollStrategy: this._scrollStrategy(),\n      // Let unrelated keys reach overlays beneath the tooltip. Pointer events must retain\n      // the existing outside-interaction behavior.\n      eventPredicate: event => event.type !== 'keydown' || (\n        this._isTooltipVisible() &&\n        (event as KeyboardEvent).keyCode === ESCAPE &&\n        !hasModifierKey(event as KeyboardEvent)\n      ),\n    });`);}
function bundleChange(family,text){if(family==='progress')return sourceChange(family,text);return replaceOnce(text,"            scrollStrategy: this._scrollStrategy(),\n        });",`            scrollStrategy: this._scrollStrategy(),\n            // Let unrelated keys reach overlays beneath the tooltip. Pointer events must retain\n            // the existing outside-interaction behavior.\n            eventPredicate: event => event.type !== 'keydown' || (this._isTooltipVisible() &&\n                event.keyCode === ESCAPE &&\n                !hasModifierKey(event)),\n        });`);}
function replayMappings(old,edits){let pos=0,out='';assert.ok(Array.isArray(edits)&&edits.length>0);for(const e of edits){assert.ok(Number.isInteger(e.start)&&Number.isInteger(e.end)&&e.start>=pos&&e.end>=e.start&&e.end<=old.length);assert.equal(old.slice(e.start,e.end),e.old);out+=old.slice(pos,e.start)+e.new;pos=e.end;}return out+old.slice(pos);}
function verifyFesmMap(before,after,family,edits){const a=JSON.parse(before),b=JSON.parse(after),{sourcesContent:x,mappings:old,...restA}=a,{sourcesContent:y,mappings:next,...restB}=b;assert.deepEqual(restA,restB);assert.equal(x.length,a.sources.length);assert.equal(y.length,x.length);const target=family==='progress'?'../../../projects/ngx-material-legacy/legacy-progress-bar/progress-bar.ts':'../../../projects/ngx-material-legacy/legacy-tooltip/internal/tooltip-base.ts';let changes=0;a.sources.forEach((name,i)=>{if(name===target){changes++;assert.equal(y[i],sourceChange(family,x[i]));}else assert.equal(y[i],x[i]);});assert.equal(changes,1);assert.equal(replayMappings(old,edits),next);}
function decodeMappings(text){const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/',out=[];let src=0,line=0,col=0,name=0;for(const [gen,segments] of text.split(';').entries()){let gcol=0;for(const segment of segments.split(',').filter(Boolean)){const vals=[];let value=0,shift=0;for(const c of segment){const v=alphabet.indexOf(c);assert.ok(v>=0);value+=(v&31)*2**shift;if(v&32)shift+=5;else{vals.push(value&1?-(value>>1):value>>1);value=0;shift=0;}}assert.equal(shift,0);assert.ok([1,4,5].includes(vals.length));gcol+=vals[0];if(vals.length>1){src+=vals[1];line+=vals[2];col+=vals[3];if(vals.length===5)name+=vals[4];out.push([gen,gcol,src,line,col,vals.length===5?name:null]);}else out.push([gen,gcol,null,null,null,null]);}}return out;}
function verifyDeclarationMap(before,after){const a=JSON.parse(before),b=JSON.parse(after),{mappings:x,...restA}=a,{mappings:y,...restB}=b;assert.deepEqual(restA,restB);assert.equal(a.sources[0],'../../../projects/ngx-material-legacy/legacy-tooltip/internal/tooltip-base.ts');const old=decodeMappings(x),next=decodeMappings(y);assert.equal(old.length,317);assert.equal(next.length,317);let shifted=0;for(let i=0;i<old.length;i++){const x=old[i],y=next[i];assert.deepEqual([x[0],x[1],x[2],x[4],x[5]],[y[0],y[1],y[2],y[4],y[5]]);const delta=x[2]===0&&x[3]>=463?7:0;assert.equal(y[3],x[3]===null?null:x[3]+delta);if(delta)shifted++;}assert.equal(shifted,83);}
function verifyChanges(files, census, manifest, material16Tooltip) {
  const prior = new Map();
  for (const name of changed) {
    const entry = manifest.changed[name];
    const gz = readFileSync(join(dir, entry.prior_gz));
    assert.equal(sha(gz), entry.prior_gz_sha256);
    const old = gunzipSync(gz);
    assert.equal(old.length, entry.old_bytes);
    assert.equal(sha(old), entry.old_sha256);
    assert.equal(census.members[name].bytes, entry.old_bytes);
    assert.equal(census.members[name].sha256, entry.old_sha256);
    prior.set(name, old);
  }
  for (const [name, family] of [[progress, 'progress'], [tooltip, 'tooltip']]) {
    if (family === 'tooltip' && material16Tooltip) {
      for (const member of [tooltip, tooltip + '.map', declarationMap]) {
        assert.ok(files.get(member).equals(prior.get(member)));
      }
      continue;
    }
    assert.equal(bundleChange(family, prior.get(name).toString()), files.get(name).toString());
    verifyFesmMap(prior.get(name + '.map'), files.get(name + '.map'), family,
      manifest.mapping_edits[name + '.map']);
  }
  if (!material16Tooltip) verifyDeclarationMap(prior.get(declarationMap), files.get(declarationMap));
}

export function verifyCombinedD70Members(files, packageRoot, {material16Tooltip = false} = {}) {
  try {
    const raw = readFileSync(join(root, 'compatibility/rc/qualification/api-node-combined-v1/artifact-census.json'));
    assert.equal(sha(raw), '66a56c14aa784dcf05d3db643d30271892cdcf0cd1e5d6a8212c17b2192458fa');
    const census = JSON.parse(raw);
    assert.equal(census.candidate_archive_sha256, API_NODE_COMBINED_SHA);
    assert.equal(census.member_count, 512);
    const delta = readFileSync(join(dir, 'transition.json'));
    assert.equal(sha(delta), '360e55eefe0fc4fba1fca9776593e7bf507ffa5e344e9c92988eefc5478a1c00');
    const manifest = JSON.parse(delta);
    assert.equal(manifest.predecessor_sha256, API_NODE_COMBINED_SHA);
    assert.equal(manifest.artifact_sha256, API_COMBINED_D70_SHA);
    assert.equal(manifest.member_count, 512);
    assert.deepEqual(Object.keys(manifest.changed).sort(), changed);
    assert.deepEqual([...files.keys()].sort(), Object.keys(census.members).sort());
    const restored = material16Tooltip ? new Set([tooltip, tooltip + '.map', declarationMap]) : new Set();
    for (const [name, bytes] of files) {
      const update = manifest.changed[name];
      const expected = update && !restored.has(name)
        ? {bytes: update.new_bytes, sha256: update.new_sha256}
        : census.members[name];
      assert.equal(bytes.length, expected.bytes);
      assert.equal(sha(bytes), expected.sha256);
    }
    verifyNodeCombinedSources(files, census);
    verifyChanges(files, census, manifest, material16Tooltip);
    if (packageRoot) verifyExtractedCombinedMembers(files, packageRoot);
    return true;
  } catch {
    return false;
  }
}
export function qualifyCombinedD70Archive(archive,packageRoot){try{assert.ok(Buffer.isBuffer(archive));assert.equal(sha(archive),API_COMBINED_D70_SHA);return verifyCombinedD70Members(combinedTarMembers(archive),packageRoot);}catch{return false;}}
export function isAutocompleteControlApiArtifact(sha256) {
  return sha256 === API_COMBINED_AUTOCOMPLETE_CONTROL_SHA ||
    sha256 === API_PACKAGE_DOCUMENTATION_SHA || sha256 === API_FORM_FIELD_LABEL_LIFETIME_SHA ||
    sha256 === API_DIALOG_CLOSE_ARIA_SHA || hasDialogInertFocusImage(sha256);
}

export function qualifyCombinedArtifactSubject(archive, packageRoot) {
  if (qualifyApiNodeCombinedArchive(archive, packageRoot)) {
    return {profile: 'combined-040', artifact_sha256: API_NODE_COMBINED_SHA,
      predecessor_sha256: null, member_count: 512};
  }
  if (qualifyCombinedD70Archive(archive, packageRoot)) {
    return {profile: 'combined-d70', artifact_sha256: API_COMBINED_D70_SHA,
      predecessor_sha256: API_NODE_COMBINED_SHA, member_count: 512};
  }
  if (qualifyCombinedInputFirstcheckArchive(archive, packageRoot)) {
    return {profile: 'combined-input-firstcheck', artifact_sha256: API_COMBINED_INPUT_FIRSTCHECK_SHA,
      predecessor_sha256: API_COMBINED_D70_SHA, member_count: 512};
  }
  if (qualifyCombinedPseudoDisabledArchive(archive, packageRoot)) {
    return {profile: 'combined-pseudo-disabled', artifact_sha256: API_COMBINED_PSEUDO_DISABLED_SHA,
      predecessor_sha256: API_COMBINED_INPUT_FIRSTCHECK_SHA, member_count: 512};
  }
  if (qualifyCombinedTooltipRoutingArchive(archive, packageRoot)) {
    // The profile describes the declaration closure. The routing change has
    // a separate archive predecessor and its own current source proof.
    return {profile: 'combined-pseudo-disabled', artifact_sha256: API_COMBINED_TOOLTIP_ROUTING_SHA,
      predecessor_sha256: API_COMBINED_INPUT_FIRSTCHECK_SHA,
      tooltip_routing_predecessor_sha256: API_COMBINED_PSEUDO_DISABLED_SHA, member_count: 512};
  }
  if (qualifyCombinedFormFieldPeerStateArchive(archive, packageRoot)) {
    return {profile: 'combined-pseudo-disabled', artifact_sha256: API_COMBINED_FORM_FIELD_PEER_STATE_SHA,
      predecessor_sha256: API_COMBINED_INPUT_FIRSTCHECK_SHA, member_count: 512,
      tooltip_routing_predecessor_sha256: API_COMBINED_PSEUDO_DISABLED_SHA,
      form_field_peer_state_predecessor_sha256: API_COMBINED_TOOLTIP_ROUTING_SHA};
  }
  if (qualifyCombinedAutocompleteControlArchive(archive, packageRoot) ||
      qualifyPackageDocumentationArchive(archive, packageRoot) ||
      qualifyFormFieldLabelLifetimeArchive(archive, packageRoot) ||
      qualifyDialogCloseAriaArchive(archive, packageRoot) ||
      qualifyDialogInertFocusArchive(archive, packageRoot) ||
      qualifySelectModalOwnershipArchive(archive, packageRoot)) {
    return {profile: 'combined-pseudo-disabled', artifact_sha256: sha(archive),
      predecessor_sha256: API_COMBINED_INPUT_FIRSTCHECK_SHA,
      member_count: hasMenuLazyExitImage(sha(archive)) || [API_PACKAGE_DOCUMENTATION_SHA, API_FORM_FIELD_LABEL_LIFETIME_SHA,
        API_DIALOG_CLOSE_ARIA_SHA, API_DIALOG_INERT_FOCUS_SHA, API_SELECT_MODAL_OWNERSHIP_SHA, API_RC_METADATA_SHA]
        .includes(sha(archive)) ? 550 : 512,
      tooltip_routing_predecessor_sha256: API_COMBINED_PSEUDO_DISABLED_SHA,
      form_field_peer_state_predecessor_sha256: API_COMBINED_TOOLTIP_ROUTING_SHA,
      autocomplete_control_predecessor_sha256: API_COMBINED_FORM_FIELD_PEER_STATE_SHA};
  }
  return null;
}
