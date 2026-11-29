/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {existsSync,readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,symlinkSync,realpathSync,openSync,readSync,closeSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {observeChromium} from './overlay-inherited-browser.mjs';
import {faults,verify} from '../testing/overlay-inherited/contracts-fixture.mjs';
import {captureToolchain} from './overlay-inherited-toolchain.mjs';
import {extractArchive,verifyArchive} from './overlay-inherited-archive.mjs';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {isDeepStrictEqual} from 'node:util';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');const hash=b=>createHash('sha256').update(b).digest('hex');
const hashFile=path=>{const fd=openSync(path,'r'),h=createHash('sha256'),buffer=Buffer.alloc(1024*1024);try{let n;while((n=readSync(fd,buffer,0,buffer.length,null))>0)h.update(buffer.subarray(0,n));return h.digest('hex')}finally{closeSync(fd)}};
const fail=m=>{throw Error(m)};const args=process.argv.slice(2);if(args.length!==4)fail('expected tarball, digest, output root, nonce');const [archive,expected,outParent,nonce]=args;
if(!/^[0-9a-f]{64}$/.test(expected)||!/^[-a-zA-Z0-9_]{16,128}$/.test(nonce))fail('invalid identity');const artifact=readFileSync(archive);if(hash(artifact)!==expected)fail('artifact digest mismatch');
const peer=join(root,'node_modules/@angular/cdk');const peerExpected={'types/_overlay-module-chunk.d.ts':'8f6af024f02ebd819c54fa1e5568d6992f4be9cda2f17b331cd7a765f04568ae','types/_scrolling-module-chunk.d.ts':'4388c498f32f5870a49edfbecd90a1ffe4ad6ad04ec03ef393a161b21518d81a','fesm2022/overlay.mjs':'9e47ccf4b5dee04efcc4acafe4aa287f5a26392ce39b7ccbd29b1ad1054518c0','overlay-prebuilt.css':'7f0031f8fde16ef69aa259d2ec2b1ffbbf032102e8490d59d8fad5dcc8b6fd0e','package.json':'ec60a5803a214c9b9d8bcdc2de0b0c294ecdd420d680d0e95e686f7aa4d46933','fesm2022/_overlay-module-chunk.mjs':'19811e7834a48d0a7358b5489487d8c025e51d0efe2f14c7881a0d91be736c8b','fesm2022/scrolling.mjs':'67ea7cb295583cb5ccf8d0472c6631cb10d7b81092dca8d7c46c46a9272bcfb4'};
for(const [name,digest] of Object.entries(peerExpected))if(hash(readFileSync(join(peer,name)))!==digest)fail('wrong current peer '+name);
const profile=selectInheritedNativeProfile(root);
const currentX64=profile.id==='linux-x64-nix-node24.22.3-chromium151';
const recordPath=currentX64?'compatibility/rc/overlay-inherited-toolchain-main-x64-current.json':
 profile.arch==='arm64'?'compatibility/rc/overlay-inherited-toolchain-main.json':'compatibility/rc/overlay-inherited-toolchain-main-x64-provisional.json';
const recordHash=currentX64?'9bea706e15623e1af2f539a73140618286e5e83ab119ec6543cdf122b26d52ad':
 profile.arch==='arm64'?'ad74c81bd537a16a7324cd440ad3b36e9788030d21a0ad1bc1ab36772f26e503':'2e7c5d5b11cf001f06dcb8db6714d50e0bef440d63580a8ffa090760461f33f0';
const approved=JSON.parse(readFileSync(join(root,recordPath)));const chrome=profile.browser;
function checkToolchain(){for(const [path,digest] of [['scripts/overlay-inherited-archive.mjs','5d88db99d9c6580003d9e3398035a85d4cb333e455203cfee0c2025bfe16c4f4'],['scripts/inherited-native-profiles.mjs','428e745572706118c892b6a298d483943baa112ccb291168105d9eca321110f4'],['compatibility/rc/inherited-native-profiles.json','c7cbff2d8694dcfcf279ed31b72d9e9390b5ed81aedbd2033507224a98ee98a2'],[recordPath,recordHash]])if(hashFile(join(root,path))!==digest)fail('toolchain source identity changed '+path);if(currentX64&&approved.profile!==profile.id)fail('wrong current overlay input profile');if(!isDeepStrictEqual(captureToolchain(root),approved.identity))fail('compiler/linker/bundler dependency closure changed');profile.check()}
checkToolchain();
mkdirSync(outParent, {recursive: true});
const stage = mkdtempSync(join(resolve(outParent), 'overlay-native-'));
const dependencyLinks = join(stage, 'node_modules');
process.once('exit', () => rmSync(dependencyLinks, {recursive: true, force: true}));
mkdirSync(join(dependencyLinks, '@ngx-compat'), {recursive: true});
mkdirSync(join(stage, 'src'));
mkdirSync(join(stage, 'dist'));
const verifyExtract=()=>verifyArchive(profile.python,archive,stage);const names=extractArchive(profile.python,archive,stage);verifyExtract();symlinkSync(join(stage,'package'),join(stage,'node_modules/@ngx-compat/material-legacy'));
for(const dep of ['@angular','rxjs','tslib','zone.js'])symlinkSync(join(root,'node_modules',dep),join(stage,'node_modules',dep));
writeFileSync(join(stage,'src/main.ts'),readFileSync(join(root,'testing/overlay-inherited/consumer.ts')));
const tsconfig={compilerOptions:{target:'ES2022',module:'ES2022',moduleResolution:'bundler',experimentalDecorators:true,strict:true,skipLibCheck:false,lib:['ES2022','DOM'],rootDir:'src',outDir:'out',types:[],ignoreDeprecations:'6.0'},files:['src/main.ts'],angularCompilerOptions:{compilationMode:'full',strictTemplates:true}};writeFileSync(join(stage,'tsconfig.json'),JSON.stringify(tsconfig));
const req=createRequire(join(root,'package.json'));const ngc=join(dirname(req.resolve('@angular/compiler-cli/package.json')),'bundles/src/bin/ngc.js');const child=spawnSync(process.execPath,[ngc,'-p','tsconfig.json'],{cwd:stage,encoding:'utf8',timeout:120000});if(child.status!==0)fail('ngc failed '+(child.stderr||child.stdout).slice(-1500));
const esbuild=req('esbuild'),ngreq=createRequire(req.resolve('@angular/compiler-cli/package.json')),{transformSync}=ngreq('@babel/core'),linker=ngreq('@angular/compiler-cli/linker/babel').default,{needsLinking}=ngreq('@angular/compiler-cli/linker');
const bundle=await esbuild.build({absWorkingDir:stage,entryPoints:['out/main.js'],outfile:'dist/app.js',bundle:true,format:'iife',platform:'browser',metafile:true,logLevel:'silent',plugins:[{name:'link',setup(b){b.onLoad({filter:/\.m?js$/},a=>{const s=readFileSync(a.path,'utf8');if(!s.includes('ɵɵngDeclare')||!needsLinking(a.path,s))return null;return {contents:transformSync(s,{filename:a.path,configFile:false,babelrc:false,plugins:[[linker,{linkerJitMode:false}]]}).code,loader:'js'}})}}]});
const keys=Object.keys(bundle.metafile.inputs);const moduleRoot=realpathSync(join(root,'node_modules'));const graph=keys.map(k=>{const f=realpathSync(resolve(stage,k));if(!(f.startsWith(stage+'/')||f.startsWith(moduleRoot+'/')))fail('unexpected bundle input '+k);return {path:f,sha256:hash(readFileSync(f))}});const depGraph=Object.fromEntries(graph.filter(x=>x.path.startsWith(moduleRoot+'/')).map(x=>[x.path.slice(moduleRoot.length+1),x.sha256]).sort(([a],[b])=>a.localeCompare(b)));const expectedGraph=JSON.parse(readFileSync(join(root,'compatibility/rc/overlay-inherited-deps-main.json'))).files;if(Object.keys(depGraph).length!==Object.keys(expectedGraph).length||Object.entries(depGraph).some(([k,v])=>expectedGraph[k]!==v))fail('unrecognized installed dependency graph');if(!keys.some(k=>k.includes('ngx-compat-material-legacy-legacy-tooltip.mjs'))||!keys.some(k=>k.includes('ngx-compat-material-legacy-legacy-select.mjs'))||!keys.some(k=>k.includes('_overlay-module-chunk.mjs')))fail('missing artifact or peer from bundle');
writeFileSync(join(stage,'dist/index.html'),'<!doctype html><html><head><link rel="stylesheet" href="/overlay.css"></head><body><probe-root></probe-root><script src="/app.js"></script></body></html>');writeFileSync(join(stage,'dist/overlay.css'),readFileSync(join(peer,'overlay-prebuilt.css')));

const server=createServer((req,res)=>{try{const n=(req.url||'/').split('?')[0],f=n==='/'?'index.html':n.slice(1);if(!['index.html','app.js','overlay.css'].includes(f))throw Error('bad path');res.setHeader('content-type',f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'text/html');res.end(readFileSync(join(stage,'dist',f)))}catch{res.writeHead(404);res.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;const results={};
try{for(const f of ['none',...Object.values(faults)])results[f]=await observeChromium(origin,'/?nonce='+nonce+(f==='none'?'':'&fault='+f),tmpdir(),chrome)}finally{await new Promise(r=>server.close(r))}
const raw={results};if(Object.values(results).some(x=>x.browser.product!==profile.browser_product))fail('wrong browser version');if(Object.values(results).some(x=>x.result.nonce!==nonce))fail('browser nonce mismatch');const checked=verify(raw);if(!checked.pass)fail('native contracts rejected '+JSON.stringify(checked));if(hash(readFileSync(archive))!==expected)fail('artifact changed');for(const [n,d] of Object.entries(peerExpected))if(hash(readFileSync(join(peer,n)))!==d)fail('peer changed');verifyExtract();checkToolchain();for(const row of graph)if(hash(readFileSync(row.path))!==row.sha256)fail('bundle input drift');
console.log(JSON.stringify({schema_version:1,kind:'overlay-inherited-live-native',nonce,artifact_sha256:expected,peer:peerExpected,bundle_sha256:hash(readFileSync(join(stage,'dist/app.js'))),bundle_inputs:graph,fixture_sha256:hash(readFileSync(join(root,'testing/overlay-inherited/consumer.ts'))),results:raw.results,contracts:checked.results,extracted_paths:names.length,toolchain_record_sha256:hash(readFileSync(join(root,recordPath))),toolchain_profile:profile.id,toolchain_verified_before_and_after:true,fixture_faults_are_upstream_mutations:false}));
