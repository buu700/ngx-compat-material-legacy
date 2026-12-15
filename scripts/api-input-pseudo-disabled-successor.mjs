/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT; see LICENSE. */
/** Exact pseudo-checkbox core declaration transition for the input consumer closure. */
import assert from 'node:assert/strict';import{createHash}from'node:crypto';import{readFileSync}from'node:fs';import{join,dirname}from'node:path';import{fileURLToPath}from'node:url';import{gunzipSync}from'node:zlib';import{createRequire}from'node:module';import{isDeepStrictEqual}from'node:util';import{verifyInputFirstCheckBytes,qualifyInputFirstCheckClosure,INPUT_FIRSTCHECK_F31_SHA}from'./api-input-firstcheck-f31-successor.mjs';import{inputHarnessClosureFingerprint}from'./api-input-harness-contract.mjs';
import {API_COMBINED_TOOLTIP_ROUTING_SHA} from './api-combined-pseudo-disabled-image.mjs';
import {isFormFieldPeerStateArtifact} from './api-form-field-peer-state-image.mjs';
import {MOTION_API_ARCHIVE_SHA, MOTION_CORE_DECLARATION, pseudoCheckboxMotionDeclaration} from './api-pseudo-checkbox-motion-image.mjs';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),dir=join(root,'compatibility/rc/qualification/api-combined-pseudo-disabled-v1'),ts=createRequire(import.meta.url)('typescript'),sha=b=>createHash('sha256').update(b).digest('hex');
export const INPUT_PSEUDO_SHA='25365d61d3caf5a3adb933e7ee84ea12e5d1facf9e574a1c7607a565680860c5';
export const isInputPseudoDisabledArtifact = sha =>
  [INPUT_PSEUDO_SHA, API_COMBINED_TOOLTIP_ROUTING_SHA].includes(sha) || isFormFieldPeerStateArtifact(sha);
export const INPUT_PSEUDO_CLOSURE='7524b637c798da608aff911a9cb8700e3c03d1d772424fcd3a57e65c306ab34a';
const base={package:'@ngx-compat/material-legacy',version:'22.0.0-rc.0',package_sha256:'252144295470393ba5cd56ee0fc3ead5d63e84a49e15139fad7bf4d8fbe8ff93',path:'types/ngx-compat-material-legacy-legacy-core.d.ts'},before={...base,bytes:36758,sha256:'40e2cd4aed9132372fc88482a6fc7eea709c1176e7e7f8527e7548d173f1861c'},after={...base,bytes:36710,sha256:'7ded193983f6cf745c6f7ac44784d23ee80c879a6ba7ff8124819609d608b6a5'};
function oldAsset(name,zHash,rawHash){const z=readFileSync(join(dir,name));assert.equal(sha(z),zHash);const b=gunzipSync(z);assert.equal(sha(b),rawHash);return b.toString()}
function once(text,a,b){assert.equal(text.split(a).length,2);return text.replace(a,b)}
function disabledInput(file,source,className){const ast=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true),classes=ast.statements.filter(n=>ts.isClassDeclaration(n)&&n.name?.text===className);assert.equal(ast.parseDiagnostics.length,0);assert.equal(classes.length,1);const fields=classes[0].members.filter(n=>ts.isPropertyDeclaration(n)&&n.name?.getText(ast)==='disabled');assert.equal(fields.length,1);const field=fields[0],decorators=ts.getDecorators(field)||[];assert.equal(decorators.length,1);const call=decorators[0].expression;assert.ok(ts.isCallExpression(call)&&ts.isIdentifier(call.expression)&&call.expression.text==='Input'&&call.arguments.length===0);assert.equal(field.type?.getText(ast),'boolean');assert.equal(field.initializer?.kind,ts.SyntaxKind.FalseKeyword);}
export function qualifyInputPseudoDisabledTransition(packageRoot,subject,referenceRoot){try{
 assert.equal(subject?.profile,'combined-pseudo-disabled');
 const motion=subject.artifact_sha256===MOTION_API_ARCHIVE_SHA;
 const currentCore=motion?MOTION_CORE_DECLARATION:after;
 assert.ok(isInputPseudoDisabledArtifact(subject.artifact_sha256));
 if (subject.artifact_sha256 !== INPUT_PSEUDO_SHA) {
  assert.equal(subject.tooltip_routing_predecessor_sha256, INPUT_PSEUDO_SHA);
 }
 if (isFormFieldPeerStateArtifact(subject.artifact_sha256)) {
  assert.equal(subject.form_field_peer_state_predecessor_sha256, API_COMBINED_TOOLTIP_ROUTING_SHA);
 }
 assert.equal(subject.predecessor_sha256,INPUT_FIRSTCHECK_F31_SHA);assert.equal(verifyInputFirstCheckBytes(packageRoot),true);
 const oldDts=oldAsset('prior-2.gz','8374f8a8dd5a57a8e88452bff4b10f949030cc899be4b2154420b68a35817a9c',before.sha256),currentDts=readFileSync(join(packageRoot,base.path),'utf8');assert.equal(sha(currentDts),currentCore.sha256);assert.equal(Buffer.byteLength(currentDts),currentCore.bytes);
 const plain=once(oldDts,'    static ngAcceptInputType_disabled: unknown;\n','');
 assert.equal(currentDts,motion?pseudoCheckboxMotionDeclaration(Buffer.from(plain)).toString():plain);
 for(const [text,want]of [[oldDts,true],[currentDts,false]]){const file=ts.createSourceFile('core.d.ts',text,ts.ScriptTarget.Latest,true),cls=file.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='MatLegacyPseudoCheckbox');assert.ok(cls);assert.equal(cls.members.some(m=>m.name?.getText(file)==='ngAcceptInputType_disabled'),want);}
 const oldMap=JSON.parse(oldAsset('prior-1.gz','348bdf194837ecf5bb318041de921a18a4489742396bfd69e08722f7256e1a12','5d352ed62acf656074ae3096f2554ee6475544e7ec2d884679cd6abc7595bb08')),currentMap=JSON.parse(readFileSync(join(packageRoot,'fesm2022/ngx-compat-material-legacy-legacy-core.mjs.map'),'utf8')),target='../../../projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts',idx=oldMap.sources.indexOf(target);assert.ok(idx>=0&&idx===oldMap.sources.lastIndexOf(target));assert.equal(currentMap.sources.indexOf(target),idx);const old=oldMap.sourcesContent[idx],source=currentMap.sourcesContent[idx],expected=once(once(old,'  booleanAttribute,\n',''),"  @Input({transform: booleanAttribute}) disabled: boolean = false;","  @Input() disabled: boolean = false;");assert.equal(sha(old),'a2351dbd7fe4f7dab87f9ff9e7b3726c26784c290f6f8b8c7440f47cfb86e7d5');if(!motion){assert.equal(source,expected);assert.equal(sha(source),'4f6b201964ddbc12dd4f8ac4cf56125884d6711bdb4e6a44831c5c0cb1db16c2');}assert.equal(readFileSync(join(root,'projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts'),'utf8'),source);disabledInput('current.ts',source,'MatLegacyPseudoCheckbox');const tagged=readFileSync(join(referenceRoot,'core/selection/pseudo-checkbox/pseudo-checkbox.ts'),'utf8');assert.equal(sha(tagged),'a9c76e44bd88bf920b5fd77f309e3a841995193c8f2d5fead49b35e33a40ee37');disabledInput('original.ts',tagged,'MatPseudoCheckbox');
 return {kind:'input-pseudo-disabled-25365-v1',artifact_sha256:subject.artifact_sha256,predecessor_sha256:INPUT_FIRSTCHECK_F31_SHA,core_declaration_old:before.sha256,core_declaration_new:currentCore.sha256,original16_disabled_input:true,exact_source_and_declaration_transition:true,firstcheck_input_bytes_unchanged:true,strict_closure_sha256:INPUT_PSEUDO_CLOSURE};
 }catch{return null}}
export function qualifyInputPseudoDisabledClosure(rows,subject){
 try{
  assert.equal(rows.length,312);
  const hits=rows.filter(x=>x.package===base.package&&x.version===base.version&&x.path===base.path);
  assert.equal(hits.length,1);
  const expected=subject?.artifact_sha256===MOTION_API_ARCHIVE_SHA?{...base,...MOTION_CORE_DECLARATION}:after;
  assert.ok(isDeepStrictEqual(hits[0],expected));
  assert.equal(inputHarnessClosureFingerprint(rows.map(x=>x===hits[0]?after:x)),INPUT_PSEUDO_CLOSURE);
  return qualifyInputFirstCheckClosure(rows.map(x=>x===hits[0]?before:x));
 }catch{return false;}
}
