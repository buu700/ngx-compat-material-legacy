/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {readFileSync,lstatSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual,types} from 'node:util';
import {spawnSync} from 'node:child_process';
import {createOrdinaryDensityGateContext} from './sass-ordinary-density-gate.mjs';
import {createCurrentSpinnerSnackContract} from './current-sass-spinner-snack-contract.mjs';
const root=dirname(dirname(fileURLToPath(import.meta.url))),self=readFileSync(new URL(import.meta.url)), hashes={'21.x':'2a95566f4495533efe5150bcfb2a371b54e6c9f1b9c95be32e5e63e3eaea0544',main:'f8c847d9b1feb3c01e6cd7e849890cc0828fee606fe979370182594ba32b1f9a'},sha=b=>createHash('sha256').update(b).digest('hex');
function check(line){if(!readFileSync(new URL(import.meta.url)).equals(self))throw Error('guard changed');const raw=readFileSync(join(root,'fixtures/sass/ordered-button-proof-inputs.json'));if(sha(raw)!==hashes[line])throw Error('manifest changed');const m=JSON.parse(raw);if(m.schema_version!==1||!Array.isArray(m.files)||new Set(m.files.map(x=>x.path)).size!==m.files.length)throw Error('manifest invalid');const updates=new Map();

 // Require the exact prior consumers and density readers before applying this transition.
 for (const [before,after] of [
  [
    {
      "path": "scripts/sass-ordered-aggregate-contract.mjs",
      "sha256": "a6dc605d3be4b13afaf9bfc9fb44161d78c8bea220cd13f7b69fdbfa73852f77",
      "bytes": 4810
    },
    {
      "path": "scripts/sass-ordered-aggregate-contract.mjs",
      "sha256": "d9435c0c023c0f80c8723f2ba7fd9f6d242474302fdc980f412f58ce40751fe2",
      "bytes": 5987
    }
  ],
  [
    {
      "path": "scripts/sass_ordered_aggregate_admission.py",
      "sha256": "0654a2fbb7215ef9e5a395b19e463f027d2ec8e73a472868a145041c49c56b77",
      "bytes": 17562
    },
    {
      "path": "scripts/sass_ordered_aggregate_admission.py",
      "sha256": "8571d64c50b7cfcb8ef1f161aefbb5e5e5c87911a3b12559be7662ad4155f7bd",
      "bytes": 18695
    }
  ],
  [
    {
      "path": "scripts/sass-ordinary-density-gate.mjs",
      "sha256": "316b6e5b7d5aede8ed5642c68b0006b099867371b679a93cfa081250eefe47d8",
      "bytes": 7637
    },
    {
      "path": "scripts/sass-ordinary-density-gate.mjs",
      "sha256": "df39aace16f1f9d48d5f433afc8e0ab1c7c1d166b0af17b1958acf2944c66fab",
      "bytes": 8529
    }
  ],
  [
    {
      "path": "scripts/sass_ordinary_density_gate.py",
      "sha256": "b245d4f549ba653f699a50569a1a6303fb4abe512938c811f25ec596ff8a871b",
      "bytes": 6632
    },
    {
      "path": "scripts/sass_ordinary_density_gate.py",
      "sha256": "5e3a2ea6d7fb1fa4cb3d76d5e4fcf164df076d0587f24f4d023fa701c53e2103",
      "bytes": 7618
    }
  ]
]) {
   const prior = updates.get(before.path) || m.files.find(entry => entry.path === before.path);
   if (!isDeepStrictEqual(prior,before) || after.path !== before.path) throw Error('aggregate predecessor');
   updates.set(after.path,after);
 }
 for(const original of m.files){const e=updates.get(original.path)||original;let p=root;for(const part of e.path.split('/')){if(!part||part==='.'||part==='..')throw Error('invalid path');p=join(p,part);if(lstatSync(p).isSymbolicLink())throw Error('linked input')}const b=readFileSync(p);if(b.length!==e.bytes||sha(b)!==e.sha256)throw Error('input changed');}}
const expectedSha=b=>createHash('sha256').update(b).digest('hex'),expectedEngineHash='356337aa30fed58fcc25afeaabca5ebb3695623c0f17a0aff497a3bd92b4a383';
function expectedPlain(v){
 if(v===null||['string','boolean'].includes(typeof v))return v;
 if(typeof v==='number'){if(!Number.isSafeInteger(v))throw Error('number');return v;}
 if(!v||typeof v!=='object'||types.isProxy(v))throw Error('plain expected input');
 const a=Array.isArray(v);if(Object.getPrototypeOf(v)!==(a?Array.prototype:Object.prototype))throw Error('prototype');
 const out=a?[]:{},ds=Object.getOwnPropertyDescriptors(v);
 for(const k of Reflect.ownKeys(ds)){if(typeof k!=='string')throw Error('symbol');if(a&&k==='length')continue;const d=ds[k];if(!Object.hasOwn(d,'value')||!d.enumerable||(a&&!/^(?:0|[1-9][0-9]*)$/.test(k)))throw Error('descriptor');Object.defineProperty(out,k,{value:expectedPlain(d.value),enumerable:true,writable:true,configurable:true});}
 if(a&&out.length!==ds.length.value)throw Error('sparse array');return out;
}
const toolPath=process.env.PATH||'';
function isolatedExpectedComputation(root,line,operation,input){
 if(line==='21.x'&&operation==='ordered-aggregate-06'){const path=join(root,'scripts/sass-aggregate-source-successor-v2.mjs'),raw=readFileSync(path),digest='7a5322ddeff8cd619bdf57f9f076325e639c90bdc085135cde650de72a15cec7';if(expectedSha(raw)!==digest)throw Error('successor helper');const suffix="\nconst __root=process.argv[1],__input=JSON.parse(readFileSync(0,'utf8'));process.stdout.write(JSON.stringify(aggregateExpectedSuccessor(__root,'21.x',__input.peers)));";const result=spawnSync(process.execPath,['--input-type=module','--eval',raw.toString('utf8')+suffix,root],{cwd:root,env:{PATH:toolPath,LANG:'C.UTF-8',LC_ALL:'C.UTF-8',TZ:'UTC'},input:JSON.stringify(expectedPlain(input)),encoding:'utf8',timeout:150000,maxBuffer:20*1024*1024});if(result.error||result.status!==0||result.signal||expectedSha(readFileSync(path))!==digest)throw Error('successor expected failed');return expectedPlain(JSON.parse(result.stdout));}


 const payload=expectedPlain(input),raw=readFileSync(join(root,'scripts/sass-expected-snapshot-engine.mjs'));
 if(expectedSha(raw)!==expectedEngineHash)throw Error('trusted expected bootstrap changed');
 const env={LANG:'C.UTF-8',LC_ALL:'C.UTF-8',TZ:'UTC'};
 const result=spawnSync(process.execPath,['--input-type=module','--eval',raw.toString('utf8'),root,line,operation],{cwd:root,env,input:JSON.stringify(payload),encoding:'utf8',timeout:150000,maxBuffer:20*1024*1024});
 if(result.error||result.status!==0||result.signal)throw Error('expected isolation failed: '+String(result.stderr).slice(0,1000));
 const out=expectedPlain(JSON.parse(result.stdout));
 if(out.line!==line||out.operation!==operation||out.request_sha256!==expectedSha(JSON.stringify(payload))||out.schema_version!==1||typeof out.css!=='string'||out.css_sha256!==expectedSha(out.css)||out.css_bytes!==Buffer.byteLength(out.css)||!isDeepStrictEqual(payload,expectedPlain(input)))throw Error('expected output identity');
 if(expectedSha(readFileSync(join(root,'scripts/sass-expected-snapshot-engine.mjs')))!==expectedEngineHash)throw Error('bootstrap changed during evaluation');
 return out;
}

export function orderedButtonSourceGuard(line,sources,peers,actualCss){try{check(line);const d=createOrdinaryDensityGateContext({root}),s=createCurrentSpinnerSnackContract({root}),sets=Object.values(s.source_sets);if(s.line!==line||sets.length!==1||!isDeepStrictEqual(sources,sets[0]))return false;d.assertCurrent();s.assertCurrent();const input=expectedPlain({peers}),result=isolatedExpectedComputation(root,line,'ordered-aggregate-06',input).css===actualCss;d.assertCurrent();s.assertCurrent();check(line);return result}catch{return false}}
