/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as pause} from 'node:timers/promises';

import {withChromium} from './check-companion-computed-styles.mjs';
import {selectInheritedNativeProfile} from './inherited-native-profiles.mjs';
import {extractArchive, verifyArchive} from './overlay-inherited-archive.mjs';

const [archive, expectedArchiveSha, outputDir, nonce] = process.argv.slice(2);
assert.equal(process.argv.length, 6, 'expected archive, digest, output directory, and nonce');
assert.match(nonce, /^[a-f0-9]{32}$/);
const source = fileURLToPath(new URL('..', import.meta.url));
const peer = source;
const version = '22.1.7';
const require = createRequire(import.meta.url);
const profile=selectInheritedNativeProfile(source);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const archiveSha=hash(await readFile(archive));
assert.match(expectedArchiveSha,/^[0-9a-f]{64}$/);
assert.equal(archiveSha,expectedArchiveSha);
const stage = await mkdtemp(join(outputDir, 'sort-focused-disable-'));
const dist = await mkdtemp(join(stage, 'dist-'));
try {
  assert.ok(extractArchive(profile.python, archive, stage).length > 0);
  verifyArchive(profile.python,archive,stage);
  const productRoot=join(stage,'package');
  const manifest=JSON.parse(await readFile(join(productRoot,'package.json')));
  assert.equal(manifest.name,'@ngx-compat/material-legacy');
  assert.equal(manifest.version,'22.0.0-rc.0');
  for (const name of ['core','compiler','cdk','material']) {
   const packagePath=join(peer,'node_modules/@angular',name,'package.json');
   assert.equal(JSON.parse(await readFile(packagePath)).version,version);
  }
  const scss=`
  @use '@angular/material' as peer;
  @use ${JSON.stringify(join(productRoot,'_index.scss'))} as legacy;
  $lp: legacy.define-palette(legacy.$indigo-palette);
  $la: legacy.define-palette(legacy.$pink-palette);
  $lw: legacy.define-palette(legacy.$red-palette);
  $legacy-theme: legacy.define-light-theme((color: (primary: $lp, accent: $la, warn: $lw)));
  $pp: peer.m2-define-palette(peer.$m2-indigo-palette);
  $pa: peer.m2-define-palette(peer.$m2-pink-palette);
  $pw: peer.m2-define-palette(peer.$m2-red-palette);
  $peer-theme: peer.m2-define-light-theme((color: (primary: $pp, accent: $pa, warn: $pw)));
  .legacy-theme { @include legacy.sort-color($legacy-theme); }
  .peer-theme { @include peer.sort-color($peer-theme); }
  .strong { @include legacy.strong-focus-indicators((border-width: 3px, border-color: #123456)); }
  `;
  const sass=require('sass');
  const css=sass.compileString(scss,{loadPaths:[join(peer,'node_modules')],logger:sass.Logger.silent}).css;
  const fixture = await readFile(new URL('../testing/sort-focused-disable/consumer.mjs', import.meta.url), 'utf8');
  assert.equal(fixture.split("import 'zone.js';").length, 2);
  await writeFile(join(dist,'style.css'),css);
  const inputs=[],members={},bundles={};
  for(const mode of ['zoneful','zoneless']){
  const program=mode==='zoneful'?fixture:fixture.replace("import 'zone.js';", '');
  await writeFile(join(dist,'index-'+mode+'.html'),'<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><script>window.startupErrors=[];addEventListener("error",e=>startupErrors.push(String(e.error?.stack??e.message)));addEventListener("unhandledrejection",e=>startupErrors.push(String(e.reason?.stack??e.reason)));</script><probe-sort-root></probe-sort-root><script defer src="/probe-'+mode+'.js"></script>');
  const zone=require.resolve('zone.js');
  const {metafile}=await require('esbuild').build({
   absWorkingDir:peer,stdin:{contents:program,resolveDir:peer},outfile:join(dist,'probe-'+mode+'.js'),
   bundle:true,platform:'browser',format:'iife',metafile:true,nodePaths:[join(peer,'node_modules')],
   plugins:[{name:'packed-exports',setup(plugin){
    plugin.onResolve({filter:/^zone\.js$/},()=>({path:zone}));
    plugin.onResolve({filter:/^@ngx-compat\/material-legacy(?:\/|$)/},({path})=>{
     const member=manifest.exports['.'+path.slice(manifest.name.length)]?.default;
     assert(member,'unregistered export '+path);
     return {path:join(productRoot,member)};
    });
   }}],
  });
  inputs.push(...Object.keys(metafile.inputs));
  bundles[mode]=hash(await readFile(join(dist,'probe-'+mode+'.js')));
  }
  assert.notEqual(bundles.zoneful,bundles.zoneless);
  const table=manifest.exports['./legacy-table'].default;
  assert(inputs.some(input=>input.endsWith(table.slice(1))&&input.includes('sort-focused-disable-')));
  members['legacy-table']=hash(await readFile(join(productRoot,table)));
  for(const path of ['_index.scss','styles/sort/_sort-theme.scss','styles/core/focus-indicators/_focus-indicators.scss','styles/bridges/_companion-overrides.scss']){
   members['legacy/'+path]=hash(await readFile(join(productRoot,path)));
  }
  for(const path of ['fesm2022/sort.mjs','sort/_m2-sort.scss','core/focus-indicators/_private.scss']){
   members['@angular/material/'+path]=hash(await readFile(join(peer,'node_modules/@angular/material',path)));
  }
  const capture=await withChromium(dist,async({browser,port,send,evaluate})=>{
   assert.equal(browser,profile.browser_product);
   const records=[];
   for(const mode of ['zoneful','zoneless']){
    const id=nonce+'-'+mode;
    await send('Page.navigate',{url:'http://127.0.0.1:'+port+'/index-'+mode+'.html?'+new URLSearchParams({id,mode})});
    const deadline=performance.now()+30000;
    let observation;
    do{
     observation=await evaluate('window.observation ?? null');
     if(observation?.id===id && (observation?.ready===true||observation?.error))break;
     await pause(100);
    }while(performance.now()<deadline);
    if(observation?.id!==id)throw new Error(JSON.stringify(await evaluate('({url:location.href,ready:document.readyState,errors:window.startupErrors ?? [],observation:window.observation ?? null})')));
    assert.equal(observation.id,id);
    assert.equal(observation?.error,undefined);
    assert.equal(observation?.ready,true);
    const focus={};
    for(const name of ['legacy','peer','plain']) focus[name]=await evaluate('sortWitness.focus('+JSON.stringify(name)+')');
    await send('Page.bringToFront');
    await evaluate('sortWitness.focus("legacy")');
    for(const type of ['rawKeyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key:'Tab',code:'Tab',windowsVirtualKeyCode:9,nativeVirtualKeyCode:9});
    const trustedTabFocus=await evaluate('sortWitness.read("peer")');
    const keyboardFocus=await evaluate('sortWitness.focus("legacy")');

    const directions=[];
    for(let index=0;index<3;index++){
     for(const type of ['rawKeyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
     directions.push(await evaluate('sortWitness.read("legacy")'));
    }
    const disabled=await evaluate('sortWitness.disable(true,"legacy")');
    const enabled=await evaluate('sortWitness.disable(false,"legacy")');
    const refocused=await evaluate('sortWitness.focus("legacy")');
    const peerFocused=await evaluate('sortWitness.focus("peer")');
    const peerDisabled=await evaluate('sortWitness.disable(true,"peer")');
    const peerEnabled=await evaluate('sortWitness.disable(false,"peer")');
    const workarounds={};
    for(const key of ['legacy','peer']){
     const quoted=JSON.stringify(key),label=JSON.stringify(key+'-control');
     const before=await evaluate(`sortWitness.focus(${quoted})`);
     const transfer=await evaluate(`sortWitness.transfer(${quoted})`);
     const disabled=await evaluate(`sortWitness.disable(true,${quoted},${label})`);
     const enabled=await evaluate(`sortWitness.disable(false,${quoted},${label})`);
     workarounds[key]={before,transfer,disabled,enabled};
    }
    const finish=await evaluate('sortWitness.finish()');
    records.push({mode,accepted:observation.accepted,baseline:observation.baseline,focus,trustedTabFocus,keyboardFocus,directions,disabled,enabled,refocused,peerFocused,peerDisabled,peerEnabled,workarounds,finish});
   }
   return {browser,records};
  },{debugPort:0,requireAnnouncedEndpoint:true});
  for(const row of capture.records){
   assert.deepEqual(row.accepted.standalone,[true,true]);
   assert.equal(row.accepted.module,true);
   assert.equal(row.accepted.legacyId,'label');
   assert.equal(row.accepted.moduleId,'independent');
   assert.deepEqual(row.accepted.removedFactoryExports,[]);
   assert.equal(row.accepted.firstBody,'First');
   assert.equal(row.accepted.description,'Sort legacy rows');
   assert.equal(row.accepted.defaultIntl,true);
   assert.deepEqual(row.directions.map(value=>value.sort),['ascending','descending','none'],JSON.stringify(row));
   assert.deepEqual(row.finish.keys.map(({key,keyCode,isTrusted,target})=>[key,keyCode,isTrusted,target]),
    [['Tab',9,true,'legacy'],...Array.from({length:3},()=>['Enter',13,true,'legacy'])]);
   assert.equal(row.trustedTabFocus.focused,true);
   assert(row.trustedTabFocus.focusClasses.includes('cdk-keyboard-focused'));
   assert.deepEqual(row.trustedTabFocus.border,row.focus.peer.border);
   assert.deepEqual(row.trustedTabFocus.ring,row.focus.peer.ring);
   assert.deepEqual(row.finish.events,[['legacy','label','asc'],['legacy','label','desc'],['legacy','label','']]);
   assert.equal(row.disabled.tabindex,null);
   assert.equal(row.disabled.role,null);
   assert.equal(row.enabled.tabindex,'0');
   assert.equal(row.refocused.focused,true);
   assert.equal(row.peerFocused.focused,true);
   assert.equal(row.peerDisabled.tabindex,null);
   assert.equal(row.peerEnabled.tabindex,'0');
   for(const control of Object.values(row.workarounds)){
    assert.equal(control.before.focused,true);
    assert.deepEqual(control.transfer,{focusedBefore:true,focused:false,destination:'after'});
    assert.equal(control.disabled.tabindex,null);
    assert.equal(control.enabled.tabindex,'0');
   }
   for(const name of ['legacy','peer']){
    assert.equal(row.focus[name].focused,true);
    assert.deepEqual(row.focus[name].border,['none','0px']);
    assert.deepEqual(row.focus[name].ring,['""','block','solid','3px','rgb(18, 52, 86)','-7px']);
    assert.equal(row.focus[name].arrow,'rgba(0, 0, 0, 0.87)');
    assert.equal(row.focus[name].arrowToken,'rgba(0, 0, 0, 0.87)');
   }
   assert.deepEqual(row.focus.plain.border,['solid','1px']);
   assert.equal(row.focus.plain.ring[1],'none');
   assert.equal(row.finish.zoneLibraryPresent,row.mode==='zoneful');
   assert.equal(row.finish.destroyed,true);
   assert.equal(row.finish.registrationsAfterDestroy,0);
  }
  verifyArchive(profile.python, archive, stage);
  profile.check();
  assert.equal(hash(await readFile(archive)), archiveSha);
  const files = ['style.css', 'index-zoneful.html', 'index-zoneless.html', 'probe-zoneful.js', 'probe-zoneless.js'];
  const stagedInputs = await Promise.all(files.map(async name => {
    const path = join(dist, name);
    const bytes = await readFile(path);
    return {path: path.slice(outputDir.length + 1), sha256: hash(bytes), bytes: bytes.length};
  }));
  console.log(JSON.stringify({
    version, nonce, artifactSha: archiveSha, browser: capture.browser, profile: profile.id,
    stage: stage.slice(outputDir.length + 1), stagedInputs, members, cssSha256: hash(css), bundles,
    fixtureSha256: hash(fixture), diagnostic_errors_are_not_passes: true, records: capture.records,
  }));
} catch (error) {
 await rm(stage, {recursive: true, force: true});
 throw error;
}
