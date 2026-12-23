/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
/** Current complete a11y caller graph;binding discovery is not semantic/API qualification. */
import assert from 'node:assert/strict';
import {readFileSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {gunzipSync} from 'node:zlib';
import {join,posix} from 'node:path';
const ts=createRequire(import.meta.url)('typescript'),hash=b=>createHash('sha256').update(b).digest('hex'),raw=root=>p=>{let cursor=root;for(const segment of p.split('/')){assert.ok(segment&&segment!=='.'&&segment!=='..');cursor=join(cursor,segment);assert.equal(lstatSync(cursor).isSymbolicLink(),false);}assert.ok(lstatSync(cursor).isFile());return readFileSync(cursor);},authenticated=new Set();
const pins={main:'8f526b397123f93800d74ae0dd6a6643afa5759184bd2fc4b084fcb6617cab9f','21.x':'a9b12d24c967ecb4404e95864368b53489519960618b6f8b12031128cda5d29e'};
export const A11Y_CALLER_PRIOR='compatibility/rc/a11y-caller-prior.json.gz';
const A11Y_CURRENT_SOURCE_CONTINUATION='compatibility/rc/a11y-caller-current-source-continuation-main-v1.json';
const A11Y_CURRENT_SOURCE_CONTINUATION_SHA='639bb4b319c4f43e40a1bf8eadf2e6145061ac2058fdc5c8a3dc58d2e374bb86';
export const A11Y_PREVIOUS_SOURCE_SUCCESSOR='compatibility/rc/a11y-caller-current-source-continuation-main-v2.json';
const A11Y_PREVIOUS_SOURCE_SUCCESSOR_SHA='840e478eaf0fc06ed8e3dd9aeedd59fee24054bca21238d7ad2237f6e7e459cd';
export const A11Y_FORM_FIELD_SOURCE_SUCCESSOR='compatibility/rc/a11y-caller-current-source-continuation-main-v3.json';
export const A11Y_CURRENT_SOURCE_SUCCESSOR='compatibility/rc/a11y-caller-current-source-continuation-main-v4.json';
export const A11Y_MOTION_SOURCE_SUCCESSOR='compatibility/rc/a11y-caller-current-source-continuation-main-v5.json';
const A11Y_FORM_FIELD_SOURCE_SUCCESSOR_SHA='c4bd0f07f0b5c2a7bf31a3f2e92f0bd3249d7ea45c33dcee2085f3dfbf6f581b';
const A11Y_CURRENT_SOURCE_SUCCESSOR_SHA='2a06a887131785f08e505eceda5c17a3cc68aa6a36d2aadc296ad12b6b7f83ef';
const A11Y_MOTION_SOURCE_SUCCESSOR_SHA='c638899b112ab4d2da5756ca87f8383671ce00e9377ad41fee3c3fd1131c2beb';
const SHARED_CURRENT_SOURCE_OWNER='compatibility/rc/snack-dom-source-context-inputs.json';
function original(root,parent,member){const key=JSON.stringify([root,parent,member.path,member.sha256]);if(authenticated.has(key))return;const bytes=execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',parent+':'+member.path],{cwd:root,maxBuffer:24*1024*1024,env:{...process.env,GIT_NO_LAZY_FETCH:'1'}});assert.equal(hash(bytes),member.sha256,'unauthenticated a11y capture '+member.path);assert.equal(bytes.length,member.bytes);authenticated.add(key);}

function qualifyCurrentGraph(root, read, continuation, sources, context) {
 const bytes = read(A11Y_PREVIOUS_SOURCE_SUCCESSOR);
 assert.equal(hash(bytes), A11Y_PREVIOUS_SOURCE_SUCCESSOR_SHA, 'changed a11y graph successor');
 assert.ok(bytes.equals(raw(root)(A11Y_PREVIOUS_SOURCE_SUCCESSOR)));
 const successor = JSON.parse(bytes);
 assert.equal(successor.schema_version, 1);
 assert.equal(successor.role, 'a11y-current-source-graph-successor');
 assert.equal(successor.line, 'main');
 assert.deepEqual(successor.predecessor, {
  path: A11Y_CURRENT_SOURCE_CONTINUATION, sha256: A11Y_CURRENT_SOURCE_CONTINUATION_SHA,
 });
 assert.equal(successor.source_files, sources.size);
 assert.equal(successor.context_files, context.size);
 assert.equal(successor.transitions.length, 16);
 assert.equal(new Set(successor.transitions.map(({before}) => before.path)).size, 16);
 const env = {PATH: process.env.PATH, GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1'};
 const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], {cwd: root, env, encoding: 'utf8'}).trim();
 const commit = successor.source_commit;
 git('merge-base', '--is-ancestor', continuation.source_parent, commit);
 git('merge-base', '--is-ancestor', commit, 'HEAD');
 assert.equal(git('rev-parse', commit + '^{tree}'), successor.source_tree);
 for (const {before, after, commits} of successor.transitions) {
  const members = sources.has(before.path) ? sources : context;
  assert.deepEqual(members.get(before.path), before);
  assert.equal(after.path, before.path);
  assert.notEqual(after.sha256, before.sha256);
  assert.deepEqual(git('log', '--format=%H', '--reverse', continuation.source_parent + '..' + commit, '--', before.path).split('\n'), commits);
  original(root, commit, after);
  members.set(after.path, after);
 }
 const currentBytes = read(A11Y_FORM_FIELD_SOURCE_SUCCESSOR);
 assert.equal(hash(currentBytes), A11Y_FORM_FIELD_SOURCE_SUCCESSOR_SHA, 'changed a11y Form Field successor');
 assert.ok(currentBytes.equals(raw(root)(A11Y_FORM_FIELD_SOURCE_SUCCESSOR)));
 const current = JSON.parse(currentBytes);
 assert.equal(current.schema_version, 1);
 assert.equal(current.line, 'main');
 assert.equal(current.role, 'a11y-current-form-field-source-successor');
 assert.deepEqual(current.predecessor, {path: A11Y_PREVIOUS_SOURCE_SUCCESSOR, sha256: A11Y_PREVIOUS_SOURCE_SUCCESSOR_SHA});
 assert.equal(current.source_files, sources.size);
 assert.equal(current.context_files, context.size);
 const path = 'projects/ngx-material-legacy/legacy-form-field/form-field.ts';
 const {before, after, commits} = current.form_field;
 assert.deepEqual(sources.get(path), before);
 assert.equal(after.path, path);
 assert.notEqual(after.sha256, before.sha256);
 git('merge-base', '--is-ancestor', commit, current.source_commit);
 git('merge-base', '--is-ancestor', current.source_commit, 'HEAD');
 assert.equal(git('rev-parse', current.source_commit + '^{tree}'), current.source_tree);
 assert.deepEqual(git('log', '--format=%H', '--reverse', commit + '..' + current.source_commit, '--', path).split('\n'), commits);
 original(root, current.source_commit, after);
 sources.set(path, after);
 const latestBytes = read(A11Y_CURRENT_SOURCE_SUCCESSOR);
 assert.equal(hash(latestBytes), A11Y_CURRENT_SOURCE_SUCCESSOR_SHA, 'changed a11y Dialog/Select successor');
 assert.ok(latestBytes.equals(raw(root)(A11Y_CURRENT_SOURCE_SUCCESSOR)));
 const latest = JSON.parse(latestBytes);
 assert.equal(latest.schema_version, 1);
 assert.equal(latest.line, 'main');
 assert.equal(latest.role, 'a11y-current-dialog-and-select-source-successor');
 assert.deepEqual(latest.predecessor, {path: A11Y_FORM_FIELD_SOURCE_SUCCESSOR, sha256: A11Y_FORM_FIELD_SOURCE_SUCCESSOR_SHA});
 assert.equal(latest.source_files, sources.size);
 assert.equal(latest.context_files, context.size);
 assert.deepEqual(latest.transitions.map(row => row.before.path), ['projects/ngx-material-legacy/legacy-dialog/internal/dialog-container-base.ts',
  'projects/ngx-material-legacy/legacy-dialog/internal/dialog-initial-focus.ts',
  'projects/ngx-material-legacy/legacy-select/internal/select-base.ts']);
 git('merge-base', '--is-ancestor', current.source_commit, latest.source_commit);
 git('merge-base', '--is-ancestor', latest.source_commit, 'HEAD');
 assert.equal(git('rev-parse', latest.source_commit + '^{tree}'), latest.source_tree);
 for (const {before, after, commits} of latest.transitions) {
  assert.deepEqual(sources.get(before.path), before);
  assert.equal(after.path, before.path);
  assert.notEqual(after.sha256, before.sha256);
  assert.deepEqual(git('log', '--format=%H', '--reverse', current.source_commit + '..HEAD', '--', before.path).split('\n'), commits);
  original(root, latest.source_commit, after);
  sources.set(after.path, after);
 }
 const motionBytes = read(A11Y_MOTION_SOURCE_SUCCESSOR);
 assert.equal(hash(motionBytes), A11Y_MOTION_SOURCE_SUCCESSOR_SHA, 'changed a11y pseudo-checkbox motion successor');
 assert.ok(motionBytes.equals(raw(root)(A11Y_MOTION_SOURCE_SUCCESSOR)));
 const motion = JSON.parse(motionBytes);
 assert.equal(motion.schema_version, 1);
 assert.equal(motion.line, 'main');
 assert.equal(motion.role, 'a11y-current-pseudo-checkbox-motion-source-successor');
 assert.deepEqual(motion.predecessor, {path: A11Y_CURRENT_SOURCE_SUCCESSOR, sha256: A11Y_CURRENT_SOURCE_SUCCESSOR_SHA});
 assert.equal(motion.source_files, sources.size);
 assert.equal(motion.context_files, context.size);
 assert.deepEqual(motion.transitions.map(row => row.before.path), [
  'projects/ngx-material-legacy/legacy-core/internal/legacy-animations.ts',
  'projects/ngx-material-legacy/legacy-core/pseudo-checkbox/pseudo-checkbox.ts',
 ]);
 git('merge-base', '--is-ancestor', latest.source_commit, motion.source_commit);
 git('merge-base', '--is-ancestor', motion.source_commit, 'HEAD');
 assert.equal(git('rev-parse', motion.source_commit + '^{tree}'), motion.source_tree);
 for (const {before, after, commits} of motion.transitions) {
  assert.deepEqual(sources.get(before.path), before);
  assert.equal(after.path, before.path);
  assert.notEqual(after.sha256, before.sha256);
  assert.deepEqual(git('log', '--format=%H', '--reverse', latest.source_commit + '..HEAD', '--', before.path).split('\n'), commits);
  original(root, latest.source_commit, before);
  original(root, motion.source_commit, after);
  sources.set(after.path, after);
 }
 return {source_commit: motion.source_commit, path: A11Y_MOTION_SOURCE_SUCCESSOR, sha256: A11Y_MOTION_SOURCE_SUCCESSOR_SHA};
}

export function a11yCallerPrior({root=process.cwd(),read=raw(root)}={}){
 const bytes=read(A11Y_CALLER_PRIOR),line=Object.keys(pins).find(k=>pins[k]===hash(bytes));assert.ok(line,'changed a11y input capture');const prior=JSON.parse(gunzipSync(bytes));assert.equal(prior.line,line);assert.equal(prior.selected.length,16);assert.equal(prior.sources.length,11);assert.equal(prior.ledgers.length,3);assert.equal(prior.selected.filter(s=>s.ledger.endsWith('/authored-dependency-dispositions.json')).length,7);
 for(const m of [...prior.sources,...prior.ledgers,prior.alias_allowlist]){if(m.text!==undefined){assert.equal(hash(m.text),m.sha256);assert.equal(Buffer.byteLength(m.text),m.bytes);}original(root,prior.source_parent,m);}
 assert.equal(new Set(prior.selected.map(s=>JSON.stringify([s.original_row.file,s.original_row.module,s.original_row.symbol]))).size,16);assert.ok(prior.selected.every(s=>s.original_row.module==='@angular/cdk/a11y'&&s.original_row.disposition==='open'));return prior;
}
export function a11yCallerSource({root=process.cwd(),read=raw(root)}={}){
 const prior=a11yCallerPrior({root,read}),line=prior.line;
 // The prior capture authenticates the old source graph at its own Git parent.
 // Main's current graph is a separate exact successor of the already-owned
 // shared source context; never reinterpret old source bytes as current.
 let continuation=null,currentContinuation=null,currentMembers=null,currentContext=new Map(),currentParent=prior.source_parent;
 if(line==='main'){
  const bytes=read(A11Y_CURRENT_SOURCE_CONTINUATION);assert.equal(hash(bytes),A11Y_CURRENT_SOURCE_CONTINUATION_SHA,'changed a11y current-source continuation');continuation=JSON.parse(bytes);
  assert.equal(continuation.role,'a11y-current-source-graph-continuation');assert.equal(continuation.line,'main');assert.equal(continuation.historical.prior.path,A11Y_CALLER_PRIOR);assert.equal(continuation.historical.prior.sha256,hash(read(A11Y_CALLER_PRIOR)));assert.equal(continuation.historical.source_parent,prior.source_parent);assert.equal(continuation.historical.source_files,118);assert.equal(continuation.source_parent,'5d366f7a97e96dffa390d3b4da102e7d113066bf');assert.equal(continuation.source_tree,'71e11e19c411d30fd23885e2cdcd8661cbc70525');assert.equal(execFileSync('git',['rev-parse',continuation.source_parent+'^{tree}'],{cwd:root,encoding:'utf8',env:{...process.env,GIT_NO_LAZY_FETCH:'1'}}).trim(),continuation.source_tree);
  assert.deepEqual(continuation.predecessor_shared_source_owner,{path:SHARED_CURRENT_SOURCE_OWNER,sha256:hash(read(SHARED_CURRENT_SOURCE_OWNER))});
  currentParent=continuation.source_parent;currentMembers=new Map(continuation.current.members.map(m=>[m.path,m]));assert.equal(currentMembers.size,116);assert.equal(continuation.current.source_files,currentMembers.size);
  currentContext=new Map(continuation.current.context_members.map(m=>[m.path,m]));assert.equal(currentContext.size,3);assert.equal(new Set([...currentMembers.keys(),...currentContext.keys()]).size,currentMembers.size+currentContext.size);
  assert.deepEqual(continuation.graph_delta.added.map(m=>m.path),['projects/ngx-material-legacy/legacy-form-field/internal/hint-id.ts']);assert.deepEqual(continuation.graph_delta.removed.map(m=>m.path),['projects/ngx-material-legacy/legacy-form-field/internal/common-module.ts','projects/ngx-material-legacy/legacy-tabs/internal/common-module.ts','projects/ngx-material-legacy/legacy-tooltip/internal/common-module.ts']);assert.equal(continuation.graph_delta.changed.length,23);
  for(const m of [...currentMembers.values(),...currentContext.values()])original(root,currentParent,m);
  for(const m of prior.sources){const old=continuation.historical.members.find(ref=>ref.path===m.path);assert.ok(old);assert.deepEqual(old,{path:m.path,sha256:m.sha256,bytes:m.bytes});}
  currentContinuation=qualifyCurrentGraph(root,read,continuation,currentMembers,currentContext);
  currentParent=currentContinuation.source_commit;
 }else for(const m of [...prior.sources,prior.alias_allowlist])assert.equal(hash(read(m.path)),m.sha256,'changed raw a11y source/alias surface '+m.path);
 const currentMember=(path,bytes)=>{if(!continuation){const ref={path,sha256:hash(bytes),bytes:bytes.length};original(root,currentParent,ref);return ref;}const ref=currentMembers.get(path)??currentContext.get(path);assert.ok(ref,'unknown a11y current source member '+path);assert.equal(hash(bytes),ref.sha256,'changed a11y current source '+path);assert.equal(bytes.length,ref.bytes,'changed a11y current source bytes '+path);assert.ok(bytes.equals(raw(root)(path)),'nonphysical a11y current source '+path);return ref;};
 const sources=new Map(),routes=new Map(),metadata=[],edges=[];
 function visit(path){if(sources.has(path))return;const bytes=read(path),text=bytes.toString();currentMember(path,bytes);sources.set(path,text);const source=ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true);assert.equal(source.parseDiagnostics.length,0);
  function edge(specifier){let target;if(specifier.startsWith('@ngx-compat/material-legacy/')){const suffix=specifier.slice('@ngx-compat/material-legacy/'.length);assert.ok(suffix&&!suffix.split('/').includes('..'));const folder='projects/ngx-material-legacy/'+suffix,path=folder+'/ng-package.json',bytes=read(path),config=JSON.parse(bytes);target=posix.normalize(posix.join(folder,config.lib.entryFile));assert.ok(target.startsWith(folder+'/'));if(!routes.has(specifier)){const member=currentMember(path,bytes);metadata.push({specifier,...member,entry:target});}routes.set(specifier,target);}else if(specifier.startsWith('.')){const base=posix.normalize(posix.join(posix.dirname(path),specifier));assert.ok(base.startsWith('projects/ngx-material-legacy/'));const candidates=[];for(const candidate of [base,base+'.ts',base+'/index.ts']){if(!candidate.endsWith('.ts'))continue;try{read(candidate);candidates.push(candidate);}catch(e){if(e.code!=='ENOENT'&&e.code!=='EISDIR')throw e;}}assert.equal(candidates.length,1,'missing/ambiguous owned a11y dependency '+specifier);target=candidates[0];}else return;edges.push({from:path,specifier,to:target});visit(target);}
  for(const n of source.statements)if((ts.isImportDeclaration(n)||ts.isExportDeclaration(n))&&n.moduleSpecifier)edge(n.moduleSpecifier.text);function nested(n){if(ts.isImportTypeNode(n)&&ts.isLiteralTypeNode(n.argument)&&ts.isStringLiteral(n.argument.literal))edge(n.argument.literal.text);assert.ok(!(ts.isCallExpression(n)&&n.expression.kind===ts.SyntaxKind.ImportKeyword),'unqualified dynamic a11y dependency');ts.forEachChild(n,nested);}nested(source);
 }
 const alias=read(prior.alias_allowlist.path);currentMember(prior.alias_allowlist.path,alias);for(const m of prior.sources)visit(m.path);if(continuation){assert.deepEqual([...sources.keys()].sort(),[...currentMembers.keys()].sort(),'current a11y source graph differs from exact continuation');assert.deepEqual(metadata.map(m=>m.path).sort(),[...currentContext.keys()].filter(p=>p!==prior.alias_allowlist.path).sort(),'current a11y metadata graph differs from exact continuation');}
 const files=new Map([...sources].map(([path,text])=>[path,ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true)])),options={noResolve:true,noLib:true,types:[],target:ts.ScriptTarget.ES2022,experimentalDecorators:true},host=ts.createCompilerHost(options);host.getSourceFile=path=>files.get(path.startsWith(root+'/')?path.slice(root.length+1):path);const checker=ts.createProgram([...files.keys()].map(p=>join(root,p)),options,host).getTypeChecker();
 const facts=prior.selected.map(selected=>{const row=selected.original_row,path='projects/ngx-material-legacy/'+row.file,source=files.get(path),bindings=source.statements.filter(ts.isImportDeclaration).filter(n=>n.moduleSpecifier.text===row.module).flatMap(n=>(n.importClause?.namedBindings?.elements??[]).map(spec=>({declaration:n,spec}))).filter(b=>(b.spec.propertyName??b.spec.name).text===row.symbol);assert.equal(bindings.length,1);const{declaration,spec}=bindings[0],symbol=checker.getSymbolAtLocation(spec.name);assert.ok(symbol);const occurrences=[],receivers=new Set();function visit(n){if(ts.isIdentifier(n)&&n!==spec.name&&n!==spec.propertyName&&checker.getSymbolAtLocation(n)===symbol){occurrences.push({line:source.getLineAndCharacterOfPosition(n.getStart(source)).line+1,parent_kind:ts.SyntaxKind[n.parent.kind],expression:n.parent.getText(source)});let owner=n;while(owner&&!ts.isParameter(owner)&&!ts.isPropertyDeclaration(owner)&&!ts.isVariableDeclaration(owner)&&!ts.isSourceFile(owner))owner=owner.parent;if(owner?.name&&ts.isIdentifier(owner.name))receivers.add(owner.name.text);}ts.forEachChild(n,visit);}visit(source);assert.ok(occurrences.length,'unused selected a11y import');return{file:row.file,module:row.module,symbol:row.symbol,ledger:selected.ledger,candidate_source_sha256:hash(source.text),binding:{local_name:spec.name.text,type_only:!!(spec.isTypeOnly||declaration.importClause.isTypeOnly),line:source.getLineAndCharacterOfPosition(spec.getStart(source)).line+1,text:declaration.getText(source)},occurrences,bound_receivers:[...receivers],unused_import:false,complete_context_members:[{kind:'SourceFile',line:1,sha256:hash(source.text),text:source.text}]};});
 return{prior,continuation,current_continuation:currentContinuation,current_parent:currentParent,sources,routes,metadata,edges,facts,scope:'Raw source graph and checker-bound import identity only;no genuine declaration/member/overload or runtime qualification.'};
}
