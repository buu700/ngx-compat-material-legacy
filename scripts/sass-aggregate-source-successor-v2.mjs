/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
/** 21.x-only exact Git-anchored successor to the immutable aggregate snapshot. */
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {readFileSync,lstatSync,realpathSync,mkdtempSync,mkdirSync,writeFileSync,rmSync,chmodSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
const sha=b=>createHash('sha256').update(b).digest('hex'),toolPath=process.env.PATH||'';
const oldManifest='740dd34662b39dfbdebdb3ca6ac162cfb92b87f3da4f349d4b75f0ebce84f7fb',newManifest='8951e6f6f0be4320a28cc656c3680891ed1677637bea552f9182cc848be84145';
const oldEngine='356337aa30fed58fcc25afeaabca5ebb3695623c0f17a0aff497a3bd92b4a383',newEngine='6e9b0abfadc242491f47458b48577e8299ee6b027fe1523631db7fecf683cb1f';
const before='de73a75738fcfe2a30bd01a7b19992df9cf005e7',after='cabda397faf446171ce3b754f52650da87a40521';
const transitions=Object.freeze({
 'projects/ngx-material-legacy/styles/button/_fab-theme.scss':["90e592f3533807ea23509a82a4976d9fa15a1a2fb9d855a3e1cb66eabb2737b1", 3606, "6008d2273854fa4417c0e898a716e784e07019b5008e6307e9e3ba8a539ad195", 6891, "de73a75738fcfe2a30bd01a7b19992df9cf005e7", "cabda397faf446171ce3b754f52650da87a40521"],
 'projects/ngx-material-legacy/styles/chips/_chips-theme.scss':["04835046a2991c17be7e81962257dab57bd25882b3804e8e815d427bb583af08", 3212, "675d18f4bdad1297c8cf1f38417f7c0e859547c7d15c95214404e9955d91be02", 6123, "de73a75738fcfe2a30bd01a7b19992df9cf005e7", "cabda397faf446171ce3b754f52650da87a40521"],
 'projects/ngx-material-legacy/styles/dialog/_dialog-theme.scss':["bbd63bc2b103786eb4209e083a01f6fc60120a63e21f6bcf1fb88c6effd34af8", 1327, "875de092198a9b286409337ccd875ac661cb91890a6752e644007343a2325f9b", 2217, "de73a75738fcfe2a30bd01a7b19992df9cf005e7", "cabda397faf446171ce3b754f52650da87a40521"],
 'projects/ngx-material-legacy/styles/list/_list-theme.scss':["d46fdf03a1ad4a374e5b47215dc0dee386078298b198255de4efbea8a627321e", 5085, "9498075d011db75d9453dc796ab4732052efe70c4dab1c854b70165a0603988e", 7409, "de73a75738fcfe2a30bd01a7b19992df9cf005e7", "cabda397faf446171ce3b754f52650da87a40521"],
 'projects/ngx-material-legacy/styles/menu/_menu-theme.scss':["c160628755a4ede3805c7c58d9f4c6d7680bf30890f4ee42df75e6e2e764aaec", 1381, "d9d203a0cd50999b2219c9812dc5d9e6bfce37d39b35560e4c82f15120301240", 1933, "de73a75738fcfe2a30bd01a7b19992df9cf005e7", "cabda397faf446171ce3b754f52650da87a40521"],
 'projects/ngx-material-legacy/styles/slider/_slider-theme.scss':["e3147c5ad0689799c17ed1588c67be87fe4dfaff60dff6c7ab0a10169249f101", 3649, "b170451fa818fdc8d8140507eb79e85ec07e2366526dd2d1fbe323e9f076ae23", 5275, "de73a75738fcfe2a30bd01a7b19992df9cf005e7", "cabda397faf446171ce3b754f52650da87a40521"],
 'projects/ngx-material-legacy/styles/tabs/_tabs-theme.scss':["95129e9ba413439589c4ef341fd81dfafc6e9ad4017ca0260e38f596c885ae70", 3855, "fc834e77b3199b089ce56dc9880d14f454687dcef245ebc4db69890af50f4c5f", 6151, "de73a75738fcfe2a30bd01a7b19992df9cf005e7", "cabda397faf446171ce3b754f52650da87a40521"],
 'projects/ngx-material-legacy/styles/tooltip/_tooltip-theme.scss':["71de982631421fb0f488cee8a04f475f11e2c54fbc1c689af98fad79476a2733", 1788, "59c443572ed77fd5efa7e7a4da88ac59975f512ab20813b88bfc58ec38c9034c", 2202, "de73a75738fcfe2a30bd01a7b19992df9cf005e7", "cabda397faf446171ce3b754f52650da87a40521"],
});
const safe=p=>{if(typeof p!=='string'||!p||p.startsWith('/')||p.includes('\\')||p.split('/').some(x=>!x||x==='.'||x==='..'))throw Error('invalid path');return p;};
function regular(base,path){let p=base;for(const part of safe(path).split('/')){p=join(p,part);if(lstatSync(p).isSymbolicLink())throw Error('linked input');}if(!lstatSync(p).isFile())throw Error('nonregular input');return readFileSync(p);}
function physical(root,path){let base=root,tail=path;if(path.startsWith('node_modules/')){const m=/^node_modules\/(sass|immutable|@angular\/(?:material|cdk))\/(.+)$/.exec(path);if(!m)throw Error('unapproved package');const sass=realpathSync(join(root,'node_modules/sass'));base=m[1]==='immutable'?dirname(createRequire(join(sass,'sass.node.js')).resolve('immutable/package.json')):realpathSync(join(root,'node_modules',m[1]));tail=m[2];}return regular(base,tail);}
function git(root,rev,path){return execFileSync('git',['--no-replace-objects','-c','gc.auto=0','-c','maintenance.auto=0','show',rev+':'+path],{cwd:root,env:{PATH:toolPath,LANG:'C',LC_ALL:'C',GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0',GIT_NO_LAZY_FETCH:'1'}});}
function capture(root){

 const manifest=regular(root,'fixtures/sass/expected-isolation-inputs.json'),engine=regular(root,'scripts/sass-expected-snapshot-engine.mjs');if(sha(manifest)!==oldManifest||sha(engine)!==oldEngine)throw Error('immutable source changed');
 const data=JSON.parse(manifest),projected=structuredClone(data),seen=new Set(),images=[];if(data.schema_version!==1||data.line!=='21.x'||!Array.isArray(data.files)||!data.files.length)throw Error('manifest scope');
 for(const row of data.files){const path=safe(row.path);if(seen.has(path)||Object.keys(row).sort().join('|')!=='bytes|path|sha256')throw Error('manifest row');seen.add(path);let expected=row;
  if(Object.hasOwn(transitions,path)){const [a,al,b,bl,parent=before,commit=after]=transitions[path],pre=git(root,parent,path),post=git(root,commit,path);if(row.sha256!==a||row.bytes!==al||sha(pre)!==a||pre.length!==al||sha(post)!==b||post.length!==bl)throw Error('Git transition');expected={path,sha256:b,bytes:bl};Object.assign(projected.files.find(x=>x.path===path),expected);}
  const bytes=physical(root,path);if(bytes.length!==expected.bytes||sha(bytes)!==expected.sha256)throw Error('closure input changed '+path);images.push([path,bytes]);
 }
 if(Object.keys(transitions).some(x=>!seen.has(x)))throw Error('missing transition');
 const next=Buffer.from(JSON.stringify(projected,null,2)+'\n'),derived=engine.toString().replace(oldManifest,newManifest);if(sha(next)!==newManifest||sha(derived)!==newEngine)throw Error('projected snapshot mismatch');
 return {manifest,engine,next,derived,images};
}
export function aggregateExpectedSuccessor(root,line,peers){
 if(line!=='21.x')throw Error('successor is 21.x only');root=realpathSync(root);const first=capture(root),tmp=mkdtempSync(join(tmpdir(),'ngx-aggregate-successor-'));chmodSync(tmp,0o700);
 try{
  for(const [path,bytes] of first.images){const out=join(tmp,path);mkdirSync(dirname(out),{recursive:true,mode:0o700});writeFileSync(out,bytes,{flag:'wx',mode:0o400});}
  const manifest=join(tmp,'fixtures/sass/expected-isolation-inputs.json');mkdirSync(dirname(manifest),{recursive:true,mode:0o700});writeFileSync(manifest,first.next,{flag:'wx',mode:0o400});
  const input=JSON.stringify({peers}),result=spawnSync(process.execPath,['--input-type=module','--eval',first.derived,tmp,'21.x','ordered-aggregate-06'],{cwd:tmp,env:{LANG:'C.UTF-8',LC_ALL:'C.UTF-8',TZ:'UTC'},input,encoding:'utf8',timeout:150000,maxBuffer:20*1024*1024});
  if(result.error||result.status!==0||result.signal)throw Error('successor expected computation failed: '+String(result.stderr).slice(0,1500));
  const out=JSON.parse(result.stdout);if(out.schema_version!==1||out.line!=='21.x'||out.operation!=='ordered-aggregate-06'||out.request_sha256!==sha(input)||out.closure_sha256!==newManifest||typeof out.css!=='string'||out.css_sha256!==sha(out.css)||out.css_bytes!==Buffer.byteLength(out.css))throw Error('successor output mismatch');
  const second=capture(root);if(!first.manifest.equals(second.manifest)||!first.engine.equals(second.engine)||first.images.length!==second.images.length||first.images.some(([p,b],i)=>p!==second.images[i][0]||!b.equals(second.images[i][1])))throw Error('source changed during computation');
  return out;
 }finally{rmSync(tmp,{recursive:true,force:true});}
}
export function aggregateProjectedSources(root){const c=capture(realpathSync(root));const p=JSON.parse(c.next),prefixes=['projects/ngx-material-legacy/','node_modules/@angular/material/','node_modules/@angular/cdk/'];return p.files.flatMap(row=>prefixes.flatMap((prefix,i)=>row.path.startsWith(prefix)&&row.path.endsWith('.scss')?[{root:i,path:row.path.slice(prefix.length),sha256:row.sha256,bytes:row.bytes}]:[])).sort((a,b)=>a.root-b.root||a.path.localeCompare(b.path));}
