/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
/** Finite pseudo-checkbox disabled-input image transition; runtime admission is separate. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {combinedTarMembers,verifyExtractedCombinedMembers} from './api-combined-d70-image.mjs';
import {verifyCombinedInputFirstcheckMembers,API_COMBINED_INPUT_FIRSTCHECK_SHA} from './api-combined-input-firstcheck-image.mjs';
import {mainTooltipRoutingSource} from './tooltip-material16-routing-epoch.mjs';
export const API_COMBINED_PSEUDO_DISABLED_SHA='25365d61d3caf5a3adb933e7ee84ea12e5d1facf9e574a1c7607a565680860c5';
export const API_COMBINED_TOOLTIP_ROUTING_SHA =
  '20284bfd3d033867b78033e0a1c84a615ffffe5e41c98c22abbc894ac9d7a1a4';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),dir=join(root,'compatibility/rc/qualification/api-combined-pseudo-disabled-v1'),sha=x=>createHash('sha256').update(x).digest('hex'),ts=createRequire(import.meta.url)('typescript');
const bundle='fesm2022/ngx-compat-material-legacy-legacy-core.mjs',decl='types/ngx-compat-material-legacy-legacy-core.d.ts',changed=[bundle,bundle+'.map',decl,decl+'.map'].sort();
function once(text,old,next){assert.equal(text.split(old).length,2);return text.replace(old,next);}
function sourceChange(s){s=once(s,'  booleanAttribute,\n','');return once(s,'@Input({transform: booleanAttribute}) disabled: boolean = false;','@Input() disabled: boolean = false;');}
function bundleChange(s){s=once(s,'assertInInjectionContext, booleanAttribute, Input','assertInInjectionContext, Input');s=once(s,'ɵɵngDeclareComponent({ minVersion: "16.1.0", version: "22.1.7", type: MatLegacyPseudoCheckbox','ɵɵngDeclareComponent({ minVersion: "14.0.0", version: "22.1.7", type: MatLegacyPseudoCheckbox');s=once(s,'disabled: ["disabled", "disabled", booleanAttribute]','disabled: "disabled"');return once(s,'type: Input,\n                args: [{ transform: booleanAttribute }]','type: Input');}
function replay(s,edits){let pos=0,out='';assert.ok(Array.isArray(edits)&&edits.length);for(const e of edits){assert.ok(Number.isSafeInteger(e.start)&&Number.isSafeInteger(e.end)&&e.start>=pos&&e.end>=e.start&&e.end<=s.length);assert.equal(s.slice(e.start,e.end),e.old);out+=s.slice(pos,e.start)+e.new;pos=e.end;}return out+s.slice(pos);}
function disabledDeclaration(source,name,className){const sf=ts.createSourceFile(name,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS);assert.equal(sf.parseDiagnostics.length,0);const cls=sf.statements.filter(n=>ts.isClassDeclaration(n)&&n.name?.text===className);assert.equal(cls.length,1);const p=cls[0].members.filter(n=>n.name?.getText(sf)==='disabled');assert.equal(p.length,1);assert.equal(p[0].type.getText(sf),'boolean');assert.equal(p[0].initializer.getText(sf),'false');const ds=ts.getDecorators(p[0]);assert.equal(ds.length,1);assert.equal(ds[0].expression.expression.getText(sf),'Input');assert.equal(ds[0].expression.arguments.length,0);return p[0].getText(sf);}
function mapProof(oldBytes,nextBytes,edits,source){const old=JSON.parse(oldBytes),next=JSON.parse(nextBytes),{mappings:a,...oa}=old,{mappings:b,...ob}=next;assert.equal(replay(a,edits),b);if(!source){assert.deepEqual(oa,ob);return;}const {sourcesContent:x,...ra}=oa,{sourcesContent:y,...rb}=ob;assert.deepEqual(ra,rb);assert.equal(x.length,old.sources.length);assert.equal(y.length,x.length);let count=0;old.sources.forEach((name,i)=>{if(name==='../../../projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts'){count++;assert.equal(sourceChange(x[i]),y[i]);const gz=readFileSync(join(dir,'tagged-pseudo-checkbox.ts.gz'));assert.equal(sha(gz),'6e2b70edb49be1256cb308363e44cac1418f1aba3e8c437c94185bbf826b7330');const tagged=gunzipSync(gz);assert.equal(tagged.length,2567);assert.equal(sha(tagged),'a9c76e44bd88bf920b5fd77f309e3a841995193c8f2d5fead49b35e33a40ee37');assert.equal(disabledDeclaration(y[i],name,'MatLegacyPseudoCheckbox'),disabledDeclaration(tagged.toString(),'tagged.ts','MatPseudoCheckbox'));}else assert.equal(y[i],x[i]);});assert.equal(count,1);}
function verifyPseudoDisabledMembers(files, packageRoot, material16Tooltip = false) {
 const raw=readFileSync(join(dir,'transition.json'));assert.equal(sha(raw),'48a168aaa4a964663cac21be66c649523f3d287817ff26abb67b2aadcbfcff5e');const m=JSON.parse(raw);assert.equal(m.predecessor_sha256,API_COMBINED_INPUT_FIRSTCHECK_SHA);assert.equal(m.artifact_sha256,API_COMBINED_PSEUDO_DISABLED_SHA);assert.equal(m.member_count,512);assert.deepEqual(Object.keys(m.changed).sort(),changed);
 const before=new Map(files),prior=new Map();for(const name of changed){const row=m.changed[name],bytes=files.get(name),gz=readFileSync(join(dir,row.prior_gz));assert.equal(sha(gz),row.prior_gz_sha256);const old=gunzipSync(gz);assert.equal(old.length,row.old_bytes);assert.equal(sha(old),row.old_sha256);assert.equal(bytes.length,row.new_bytes);assert.equal(sha(bytes),row.new_sha256);before.set(name,old);prior.set(name,old);}assert.ok(verifyCombinedInputFirstcheckMembers(before,undefined,{material16Tooltip}));
 assert.equal(bundleChange(prior.get(bundle).toString()),files.get(bundle).toString());assert.equal(once(prior.get(decl).toString(),'    static ngAcceptInputType_disabled: unknown;\n',''),files.get(decl).toString());mapProof(prior.get(bundle+'.map'),files.get(bundle+'.map'),m.mapping_edits[bundle+'.map'],true);mapProof(prior.get(decl+'.map'),files.get(decl+'.map'),m.mapping_edits[decl+'.map'],false);if(packageRoot)verifyExtractedCombinedMembers(files,packageRoot);return true;
}

export function qualifyCombinedPseudoDisabledArchive(archive, packageRoot) {
  try {
    assert.ok(Buffer.isBuffer(archive));
    assert.equal(sha(archive), API_COMBINED_PSEUDO_DISABLED_SHA);
    return verifyPseudoDisabledMembers(combinedTarMembers(archive), packageRoot);
  } catch {
    return false;
  }
}

export function verifyCombinedTooltipRoutingMembers(files, packageRoot) {
  try {
    const workspace = mainTooltipRoutingSource(root);
    assert.ok(workspace);
    const source = workspace.transitions[0].after;
    const map = JSON.parse(files.get('fesm2022/ngx-compat-material-legacy-legacy-tooltip.mjs.map'));
    const index = map.sources.indexOf('../../../' + source.path);
    assert.ok(index >= 0 && index === map.sources.lastIndexOf('../../../' + source.path));
    const mappedSource = Buffer.from(map.sourcesContent[index]);
    assert.equal(sha(mappedSource), source.sha256);
    assert.equal(mappedSource.length, source.bytes);
    assert.ok(verifyPseudoDisabledMembers(files, packageRoot, true));
    workspace.assertCurrent();
    return true;
  } catch {
    return false;
  }
}

export function qualifyCombinedTooltipRoutingArchive(archive, packageRoot) {
  try {
    assert.ok(Buffer.isBuffer(archive));
    assert.equal(sha(archive), API_COMBINED_TOOLTIP_ROUTING_SHA);
    return verifyCombinedTooltipRoutingMembers(combinedTarMembers(archive), packageRoot);
  } catch {
    return false;
  }
}
