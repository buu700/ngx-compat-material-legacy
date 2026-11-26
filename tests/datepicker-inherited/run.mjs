/** @license Copyright Google LLC All Rights Reserved. Copyright (c) 2026 Ryan Lester. MIT. */
import assert from 'node:assert/strict';
import {cpSync,existsSync,lstatSync,mkdirSync,readFileSync,readdirSync,realpathSync,rmSync,symlinkSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
import {dirname,join,resolve} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const args=process.argv.slice(2);
if(args[0]!=='--supervised') {
 if(args.length!==4 || !/^[a-f0-9]{64}$/.test(args[3])) throw Error('usage: run PACKAGE_ROOT WORKSPACE NEW_OUT NONCE');
 const [packageRoot,workspace,out]=args.slice(0,3).map(x=>resolve(x)),nonce=args[3];
 if(existsSync(out)) throw Error('output must not exist');
 mkdirSync(out);
 for(const mode of ['zoneless','zoneful']) {
  const modeOutput = join(out, mode);
  let result;
  try {
   result = spawnSync('python3',['-B',join(here,'supervised.py'),workspace,process.execPath,resolve(process.argv[1]),'--supervised',packageRoot,workspace,modeOutput,mode,nonce],{cwd:workspace,stdio:'inherit'});
  } finally {
   // The recorded bundle inputs already point to their physical files.
   // Remove the temporary dependency links from the retained fixture.
   rmSync(join(modeOutput, 'node_modules'), {recursive: true, force: true});
  }
  if(result.error) throw result.error; if(result.signal) throw Error('supervisor terminated: '+result.signal); if(result.status!==0) process.exit(result.status ?? 1);
 }
 const a=JSON.parse(readFileSync(join(out,'zoneless/result.json'))), b=JSON.parse(readFileSync(join(out,'zoneful/result.json')));
 assert.equal(a.package_inventory_sha256,b.package_inventory_sha256,'package changed between modes');
 writeFileSync(join(out,'summary.json'),JSON.stringify({status:'observations-collected',package_root:packageRoot,package_inventory_sha256:a.package_inventory_sha256,module_sha256:a.module_sha256,modes:['zoneless','zoneful']},null,2)+'\n',{flag:'wx'});
 console.log('datepicker observations: both modes collected'); process.exit(0);
}
if(args.length!==6) throw Error('usage: --supervised PACKAGE_ROOT WORKSPACE NEW_OUT MODE');
const [packageRoot,workspace,out]=args.slice(1,4).map(x=>resolve(x)),mode=args[4],nonce=args[5];
if(!/^[a-f0-9]{64}$/.test(nonce)) throw Error('invalid nonce');
if(!['zoneless','zoneful'].includes(mode)||existsSync(out)) throw Error('invalid mode or output already exists');
const nodeModules=join(workspace,'node_modules'),require=createRequire(join(workspace,'package.json'));
const compilerRequire=createRequire(realpathSync(join(nodeModules,'@angular/compiler-cli/package.json'))); const {transformSync}=compilerRequire('@babel/core'),linker=compilerRequire('@angular/compiler-cli/linker/babel').default,{needsLinking}=compilerRequire('@angular/compiler-cli/linker'),esbuild=require('esbuild');
const {withChromium}=await import(pathToFileURL(join(workspace,'scripts/check-companion-computed-styles.mjs')).href);
const sass=require('sass');
const filename='fesm2022/ngx-compat-material-legacy-legacy-core.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
function inventory(root) {const files=[]; function walk(dir,rel='') {for(const name of readdirSync(dir).sort()){if(!rel&&name==='node_modules')continue;const r=rel?rel+'/'+name:name,p=join(dir,name),st=lstatSync(p);if(st.isSymbolicLink())throw Error('unexpected package symlink: '+r);if(st.isDirectory())walk(p,r);else if(st.isFile())files.push([r,hash(readFileSync(p))]);else throw Error('unexpected package entry: '+r);}}walk(root);return files;}
const before=inventory(packageRoot);assert.ok(before.some(([p])=>p===filename));mkdirSync(out);
const root=out,pkg=join(root,'package');cpSync(packageRoot,pkg,{recursive:true,filter:(src)=>src!==join(packageRoot,'node_modules')});assert.deepEqual(inventory(pkg),before,'package copy differs');
 mkdirSync(join(root,'src'));mkdirSync(join(root,'dist'));mkdirSync(join(root,'node_modules'));for(const name of readdirSync(nodeModules))if(name!=='@ngx-compat'&&name!=='.bin')symlinkSync(join(nodeModules,name),join(root,'node_modules',name));mkdirSync(join(root,'node_modules/@ngx-compat'));symlinkSync(pkg,join(root,'node_modules/@ngx-compat/material-legacy'),'dir');
 writeFileSync(join(root,'src/main.ts'),readFileSync(join(here,'main.ts'),'utf8').replace("new URL(location.href).searchParams.has('zoneful')",mode==='zoneful'?'true':'false').replace('__FIXTURE_NONCE__',nonce)); cpSync(join(here,'typecheck.ts'),join(root,'src/typecheck.ts'));cpSync(join(here,'tsconfig.json'),join(root,'tsconfig.json'));cpSync(join(here,'index.html'),join(root,'dist/index.html'));cpSync(join(nodeModules,'@angular/material/prebuilt-themes/indigo-pink.css'),join(root,'dist/peer-theme.css'));const css=sass.compile(join(here,'theme.scss'),{loadPaths:[join(root,'node_modules')],logger:sass.Logger.silent}).css;writeFileSync(join(root,'dist/legacy-theme.css'),css);
 const compile=()=>spawnSync(process.execPath,[join(nodeModules,'@angular/compiler-cli/bundles/src/bin/ngc.js'),'-p','tsconfig.json'],{cwd:root,encoding:'utf8'});let ngc=compile();if(ngc.status!==0)throw Error(ngc.stdout+ngc.stderr);
 const mainPath=join(root,'src/main.ts'),typePath=join(root,'src/typecheck.ts'),mainSource=readFileSync(mainPath,'utf8'),typeSource=readFileSync(typePath,'utf8'),typeNegatives={};
 for(const [name,needle,replacement,where] of [['calendar-filter','[dateFilter]="filter"','[dateFilter]="invalidFilter"',mainPath],['single-filter','[matDatepickerFilter]="inputFilter"','[matDatepickerFilter]="invalidFilter"',mainPath],['range-filter','[dateFilter]="inputFilter"','[dateFilter]="invalidFilter"',mainPath],['date-class','[dateClass]="dateClass"','[dateClass]="badClass"',mainPath],['cell-readonly','// READONLY_NEGATIVE','cell.cssClasses = "wrong";',typePath]]) {const original=where===mainPath?mainSource:typeSource;if(!original.includes(needle))throw Error('negative source marker missing: '+name);writeFileSync(where,original.replace(needle,replacement));const result=compile();typeNegatives[name]={status:result.status,signal:result.signal,diagnostic:(result.stdout+result.stderr).replace(/\x1b\[[0-9;]*m/g,'')};writeFileSync(where,original);if(result.status===0 || result.signal || !typeNegatives[name].diagnostic.includes('error TS'))throw Error('negative compile not rejected: '+name);}
 ngc=compile();if(ngc.status!==0)throw Error(ngc.stdout+ngc.stderr);
 let linked=0;const result=await esbuild.build({absWorkingDir:root,entryPoints:['out/main.js'],bundle:true,format:'iife',outfile:'dist/app.js',platform:'browser',metafile:true,plugins:[{name:'linker',setup(build){build.onLoad({filter:/\.m?js$/},args=>{const source=readFileSync(args.path,'utf8');if(!source.includes('ɵɵngDeclare')||!needsLinking(args.path,source))return null;linked++;return {contents:transformSync(source,{filename:args.path,configFile:false,babelrc:false,plugins:[[linker,{linkerJitMode:false}]]}).code,loader:'js'};});}}]});assert.ok(linked);assert.ok(Object.keys(result.metafile.inputs).some(p=>p.includes('legacy-core.mjs')));
 const bundleInputs=Object.keys(result.metafile.inputs).sort().map(p=>{const absolute=realpathSync(resolve(root,p));return {input:p,realpath:absolute,sha256:hash(readFileSync(absolute))};});
 const tooling={node:{path:realpathSync(process.execPath),sha256:hash(readFileSync(realpathSync(process.execPath)))},ngc:{path:realpathSync(join(nodeModules,'@angular/compiler-cli/bundles/src/bin/ngc.js')),sha256:hash(readFileSync(realpathSync(join(nodeModules,'@angular/compiler-cli/bundles/src/bin/ngc.js'))))},esbuild:{path:realpathSync(require.resolve('esbuild')),sha256:hash(readFileSync(realpathSync(require.resolve('esbuild'))))},sass:{path:realpathSync(require.resolve('sass')),sha256:hash(readFileSync(realpathSync(require.resolve('sass'))))},linked,ngcStatus:ngc.status,ngcSignal:ngc.signal,peerThemeSha256:hash(readFileSync(join(root,'dist/peer-theme.css'))),legacyThemeSha256:hash(readFileSync(join(root,'dist/legacy-theme.css')))};
 const browserFiles = ['index.html','app.js','legacy-theme.css','peer-theme.css'];
 const browserInputs = () => browserFiles.map(file =>
   ({file, sha256:hash(readFileSync(join(root,'dist',file)))}));
 tooling.browserInputs = browserInputs();
 const resultRows=await withChromium(join(root,'dist'),async({evaluate,send,browser})=>{
 const bootstrapDeadline = performance.now() + 30_000;
 let bootstrap;
 do {
  bootstrap = await evaluate(`({
   ready: !!window.lab,
   error: document.getElementById('bootstrap-error')?.textContent,
   documentState: document.readyState,
   pageErrors: window.errors ?? [],
  })`);
  if (bootstrap.error !== undefined) throw Error('Datepicker bootstrap failed: ' + bootstrap.error);
  if (bootstrap.ready) break;
  await delay(100);
 } while (performance.now() < bootstrapDeadline);
 assert.ok(bootstrap.ready, 'Datepicker bootstrap did not finish: ' + JSON.stringify(bootstrap));
 const accessibility = await evaluate(`(${observeDatepickerAccessibility.toString()})()`);
 const headerLabels = await evaluate(`(${observeDatepickerHeaderLabels.toString()})()`);
 const rangeInputPresentation = await evaluate(`(${observeRangeInputPresentation.toString()})()`);
 const rangeTiming = await evaluate(`(${observeDatepickerRangeTiming.toString()})()`);
 const sameValue = await evaluate(`(${observeDatepickerSameValue.toString()})()`);
 const rows=await evaluate(`(async()=>{if(document.getElementById('bootstrap-error'))throw Error(document.getElementById('bootstrap-error').textContent);const x=window.lab, output={nonce:window.fixtureNonce,adapter:window.adapterOwned,classes:{},filters:{},navigation:{},picker:{}};const first=()=>document.querySelector('lab-root > mat-calendar');const cells=()=>Array.from(first().querySelectorAll('.mat-calendar-body-cell'));const firstCell=()=>cells()[0];const marks=()=>['mark-a','mark-b','mark-c'].map(c=>firstCell().classList.contains(c));const buttons=()=>({prev:first().querySelector('.mat-calendar-previous-button'),next:first().querySelector('.mat-calendar-next-button')});const state=(b)=>({year:x.calendar.activeDate.getFullYear(),month:x.calendar.activeDate.getMonth(),day:x.calendar.activeDate.getDate(),aria:b.getAttribute('aria-disabled'),nativeDisabled:b.disabled,focused:document.activeElement===b});
 output.early=await x.early();output.defaultFilter={count:document.querySelectorAll('#default-calendar .mat-calendar-body-cell').length,disabled:document.querySelectorAll('#default-calendar .mat-calendar-body-cell.mat-calendar-body-disabled').length};
 for(const view of ['month','year','multi-year']){x.calendar.currentView=view;x.update();output.classes[view]={};for(const [name,v] of [['string','mark-a mark-b'],['array',['mark-a','mark-b']],['set',new Set(['mark-a','mark-b'])],['object',{'mark-a':true,'mark-b':false}]]){x.setClass(v);const initial=marks();const baseClass=firstCell().classList.contains('mat-calendar-body-cell');x.setClass('mark-c');output.classes[view][name]={initial,replacement:marks(),baseClass};}}
 x.setClass('');x.min=null;x.max=null;x.update();
 for(const view of ['month','year','multi-year']){x.calendar.currentView=view;x.update();output.filters[view]=[];for(const v of [undefined,null,()=>false,undefined]){x.filter=v;x.update();const c=cells();output.filters[view].push({count:c.length,disabled:c.filter(e=>e.classList.contains('mat-calendar-body-disabled')).length});}}
 x.calendar.currentView='month';x.calendar.activeDate=new Date(2024,1,15);x.min=new Date(2024,0,1);x.max=new Date(2024,2,31);x.update();output.filters.input=[];for(const v of ['undefined','null','function','functionEnd','undefined']){x.setFilter(v);const row={single:x.control.valid,rangeStart:x.rangeStart.valid,rangeEnd:x.rangeEnd.valid,startValue:x.rangeStart.value?.toISOString()??null,endValue:x.rangeEnd.value?.toISOString()??null,day15:cells().find(e=>e.textContent.trim()==='15').classList.contains('mat-calendar-body-disabled')};x.rangeEnd.updateValueAndValidity();row.endAfterRevalidate=x.rangeEnd.valid;output.filters.input.push(row);}
 x.picker.open();x.update();await new Promise(r=>setTimeout(r,500));output.picker.open=!!document.querySelector('.cdk-overlay-container mat-calendar');x.picker.close();x.update();await new Promise(r=>setTimeout(r,600));output.picker.closed=!document.querySelector('.cdk-overlay-container mat-calendar');
 for(const [view,min,max,start] of [['month',new Date(2024,0,1),new Date(2024,2,31),new Date(2024,1,15)],['year',new Date(2023,0,1),new Date(2025,11,31),new Date(2024,1,15)],['multi-year',new Date(2000,0,1),new Date(2070,11,31),new Date(2030,1,15)]]){x.min=min;x.max=max;x.update();x.calendar.currentView=view;x.calendar.activeDate=start;x.update();let {prev,next}=buttons();prev.focus();prev.click();x.update();const atMin=state(prev);prev.click();x.update();const pastMin=state(prev);next.focus();let steps=0;while(next.getAttribute('aria-disabled')!=='true'&&steps++<10){next.click();x.update();}const atMax=state(next);next.click();x.update();const pastMax=state(next);output.navigation[view]={atMin,pastMin,atMax,pastMax,steps};}
 x.min=new Date(2024,0,1);x.max=new Date(2024,2,31);x.update();x.calendar.currentView='month';x.calendar.activeDate=new Date(2024,1,15);x.update();buttons().prev.focus();window.nav={state,buttons};output.errors=[...window.errors];return output;})()`);
 await new Promise(r=>setTimeout(r,150));await evaluate(`window.nav.buttons().prev.focus()`);
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});
 rows.navigation.keyboardMin=await evaluate(`(()=>{window.lab.update();return window.nav.state(window.nav.buttons().prev)})()`);
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});
 rows.navigation.keyboardPastMin=await evaluate(`(()=>{window.lab.update();return window.nav.state(window.nav.buttons().prev)})()`);
 await evaluate(`window.nav.buttons().next.focus()`);
 for(let i=0;i<2;i++){await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});await evaluate(`window.lab.update()`);}
 rows.navigation.keyboardMax=await evaluate(`window.nav.state(window.nav.buttons().next)`);
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});
 rows.navigation.keyboardPastMax=await evaluate(`(()=>{window.lab.update();return window.nav.state(window.nav.buttons().next)})()`);
 await new Promise(r=>setTimeout(r,150));
 rows.faults=await evaluate(`(async()=>{const x=window.lab,first=document.querySelector('lab-root > mat-calendar');x.setClass('wrong-class');const cell=first.querySelector('.mat-calendar-body-cell');const classes={initial:['mark-a','mark-b','mark-c'].map(c=>cell.classList.contains(c)),baseClass:cell.classList.contains('mat-calendar-body-cell')};const earlyFocus=await x.early('focus'),earlyToday=await x.early('today');x.calendar.activeDate=new Date(2024,0,15);x.update();const prev=window.nav.buttons().prev;prev.focus();prev.blur();const navigation=window.nav.state(prev);x.setFilter('function');x.inputFilter=()=>true;x.update();const filters={single:x.control.valid,rangeStart:x.rangeStart.valid,rangeEnd:x.rangeEnd.valid};return {classes,earlyFocus,earlyToday,navigation,filters}})()`);
 rows.accessibility = accessibility;
 rows.headerLabels = headerLabels;
 rows.rangeInputPresentation = rangeInputPresentation;
 rows.rangeTiming = rangeTiming;
 rows.sameValue = sameValue;
 rows.touchStyles=await observeTouchStyles({evaluate,send});
 rows.typeNegatives=typeNegatives;rows.cleanup=await evaluate(`(async()=>{window.lab.app.components[0].destroy();await new Promise(r=>setTimeout(r,100));return {rootPresent:!!document.querySelector('lab-root'),overlayCalendars:document.querySelectorAll('.cdk-overlay-container mat-calendar').length,errors:[...window.errors]}})()`);
 return {browser,rows};},{debugPort:0,requireAnnouncedEndpoint:true});
 assert.deepEqual(browserInputs(), tooling.browserInputs, 'browser inputs changed');
 for(const input of bundleInputs)assert.equal(hash(readFileSync(input.realpath)),input.sha256,'bundled input changed: '+input.realpath);
 assert.deepEqual(inventory(packageRoot),before,'source package changed');assert.deepEqual(inventory(pkg),before,'tested package changed');
 const rows=resultRows.rows;writeFileSync(join(out,'result.json'),JSON.stringify({mode,package_root:packageRoot,package_inventory:before,package_inventory_sha256:hash(JSON.stringify(before)),module_sha256:before.find(([p])=>p===filename)[1],bundleInputs,tooling,...resultRows},null,2)+'\n',{flag:'wx'});
 console.log(`datepicker observations: ${mode} collected`);

async function observeDatepickerHeaderLabels() {
  const lab = window.lab;
  const host = document.querySelector('lab-root > mat-calendar');
  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
  const settle = async () => {
    lab.update();
    await lab.app.whenStable();
    await new Promise(resolve => requestAnimationFrame(resolve));
  };
  const button = direction => host.querySelector('.mat-calendar-' + direction + '-button');
  const snapshot = () => ({
    previous:button('previous').getAttribute('aria-label'),
    next:button('next').getAttribute('aria-label'),
    period:host.querySelector('.mat-calendar-period-button').textContent.trim(),
  });
  const surface = text => [...document.querySelectorAll('.mat-mdc-tooltip-surface')].find(node =>
    node.textContent.trim() === text && node.getBoundingClientRect().width > 0 &&
      getComputedStyle(node).visibility === 'visible');
  const waitUntil = async (condition, description) => {
    const end = performance.now() + 3000;
    do {
      const value = condition();
      if (value) return value;
      await pause(30);
    } while (performance.now() < end);
    throw new Error(description);
  };
  const tooltips = {};
  lab.calendar.currentView = 'month';
  await settle();
  for (const direction of ['previous', 'next']) {
    const control = button(direction);
    const tooltip = lab.headerTooltip(control);
    if (!tooltip) throw new Error('Missing Datepicker header Tooltip for ' + direction);
    const label = control.getAttribute('aria-label');
    lab.zone.run(() => tooltip.show(0));
    await settle();
    const visible = await waitUntil(() => surface(label), 'Datepicker Tooltip did not open for ' + direction);
    tooltips[direction] = {text:visible.textContent.trim(), label, message:tooltip.message};
    lab.zone.run(() => tooltip.hide(0));
    await waitUntil(() => !surface(label), 'Datepicker Tooltip did not close for ' + direction);
  }
  const month = snapshot();
  lab.zone.run(() => button('next').click());
  await settle();
  const nextMonth = snapshot();

  const savedNext = lab.datepickerIntl.nextMonthLabel;
  lab.datepickerIntl.nextMonthLabel = 'Updated next month';
  lab.zone.run(() => lab.datepickerIntl.changes.next());
  await settle();
  const changedLocale = snapshot();
  lab.datepickerIntl.nextMonthLabel = savedNext;
  lab.zone.run(() => lab.datepickerIntl.changes.next());

  lab.calendar.currentView = 'year';
  await settle();
  const year = snapshot();
  const previous = button('previous');
  previous.setAttribute('aria-label', month.previous);
  const staleYear = snapshot();
  previous.setAttribute('aria-label', year.previous);
  lab.calendar.currentView = 'multi-year';
  await settle();
  const multipleYears = snapshot();

  lab.calendar.currentView = 'month';
  lab.calendar.activeDate = new Date(2024, 1, 15);
  await settle();
  const control = button('previous');
  const tooltip = lab.headerTooltip(control);
  const previousDisabled = tooltip.disabled;
  tooltip.disabled = true;
  lab.zone.run(() => tooltip.show(0));
  await settle();
  await pause(125);
  const disabledTooltip = {label:control.getAttribute('aria-label'), visible:Boolean(surface(month.previous))};
  tooltip.disabled = previousDisabled;
  return {month,nextMonth,changedLocale,year,multipleYears,tooltips,controls:{staleYear,disabledTooltip}};
}

async function observeRangeInputPresentation() {
  const lab = window.lab;
  const host = document.querySelector('lab-root > mat-date-range-input');
  const inputs = [...host.querySelectorAll('input')];
  const mirrors = [...host.querySelectorAll('.mat-date-range-input-mirror')];
  const controls = [lab.rangeStart, lab.rangeEnd];
  const snapshot = () => ({
    empty:lab.rangeInput.empty,
    native:inputs.map(input => input.value),
    mirrors:mirrors.map(mirror => mirror.textContent),
    parsed:controls.map(control => control.value?.getTime() ?? null),
    parseErrors:controls.map(control => control.hasError('matDatepickerParse')),
  });
  const settle = async () => {
    lab.update();
    await lab.app.whenStable();
    lab.app.tick();
  };
  const write = (input, value) => {
    input.value = value;
    input.dispatchEvent(new Event('input', {bubbles:true}));
  };
  const retained = controls.map(control => control.value);
  await settle();
  const initial = snapshot();
  lab.zone.run(() => controls.forEach(control => control.setValue(null)));
  await settle();
  const cleared = snapshot();

  lab.zone.run(() => {
    write(inputs[0], 'invalid start');
    write(inputs[1], 'invalid end');
  });
  await settle();
  const unparsed = snapshot();
  lab.zone.run(() => controls.forEach((control, index) => control.setValue(retained[index])));
  await settle();
  const firstRestored = snapshot();
  await new Promise(resolve => requestAnimationFrame(resolve));
  await settle();
  const restored = snapshot();

  const originalMirror = mirrors[1].textContent;
  mirrors[1].textContent = unparsed.mirrors[1];
  const staleMirror = snapshot();
  mirrors[1].textContent = originalMirror;
  return {initial,cleared,unparsed,firstRestored,restored,staleMirror};
}

async function observeDatepickerRangeTiming() {
  const lab = window.lab;
  const root = () => document.querySelector('.cdk-overlay-container mat-calendar');
  const settle = async () => {
    lab.update();
    await lab.app.whenStable();
    await new Promise(resolve => requestAnimationFrame(resolve));
  };
  const waitFor = async (predicate, description) => {
    const end = performance.now() + 3000;
    do {
      const result = predicate();
      if (result) return result;
      lab.update();
      await new Promise(resolve => setTimeout(resolve, 25));
    } while (performance.now() < end);
    throw new Error(description);
  };
  const active = () => root().querySelector('.mat-calendar-body-active');
  const day = number => [...root().querySelectorAll('button.mat-calendar-body-cell')].find(
    button => button.textContent.trim() === String(number));
  const month = () => root().querySelector('.mat-calendar-period-button')?.textContent.trim();
  const hover = button => button.dispatchEvent(new MouseEvent('mouseenter'));
  const navigate = (key, keyCode) => active().dispatchEvent(
    new KeyboardEvent('keydown', {key,code:key,keyCode,bubbles:true}));
  const previous = [lab.rangeStart.value, lab.rangeEnd.value];
  lab.zone.run(() => lab.ariaRangePicker.open());
  const popup = await waitFor(() => root()?.querySelector('mat-month-view') && root(),
    'Datepicker range popup did not open');
  const initial = month();
  lab.zone.run(() => day(15).click());
  await settle();
  const selecting = lab.rangeStart.value?.getDate() === 15 && lab.rangeEnd.value === null;

  lab.zone.run(() => navigate('PageUp',33));
  await settle();
  const earlier = month();
  lab.zone.run(() => navigate('PageDown',34));
  await settle();
  const returned = month();

  const target = day(19);
  const body = lab.calendarBody(target.closest('tbody'));
  if (!body) throw new Error('Missing rendered Datepicker calendar body');
  const events = [];
  const sub = body.previewChange.subscribe(({value}) => events.push(value?.rawValue?.getDate() ?? null));
  const beforeHover = events.length;
  lab.zone.run(() => hover(target));
  await settle();
  const preview = [...root().querySelectorAll('.mat-calendar-body-preview-end')]
    .map(node => node.closest('button')?.textContent.trim() ?? node.textContent.trim());
  const validEvents = events.slice(beforeHover);
  const tableCell = target.closest('td');
  const actualRow = tableCell.getAttribute('data-mat-row');
  const column = Number(tableCell.getAttribute('data-mat-col'));
  const staleRow = body.rows.length + 1;
  tableCell.setAttribute('data-mat-row', String(staleRow));
  const count = events.length;
  lab.zone.run(() => hover(target));
  await settle();
  const staleEvents = events.slice(count);
  const previewAfterStale = [...root().querySelectorAll('.mat-calendar-body-preview-end')]
    .map(node => node.closest('button')?.textContent.trim() ?? node.textContent.trim());
  let originalLookupError = null;
  try {
    // Exercise the original row indexing against a delayed, out-of-range row.
    void body.rows[staleRow][column];
  } catch (error) {
    originalLookupError = error.name;
  }
  tableCell.setAttribute('data-mat-row', actualRow);
  sub.unsubscribe();

  await waitFor(() => {
    if (lab.ariaRangePicker.opened) lab.ariaRangePicker.close();
    return !popup.isConnected;
  }, 'Datepicker range popup did not detach');
  lab.zone.run(() => {
    lab.rangeStart.setValue(previous[0]);
    lab.rangeEnd.setValue(previous[1]);
  });
  await settle();
  return {initial,selecting,earlier,returned,validEvents,preview,staleEvents,
    previewAfterStale,originalLookupError};
}

async function observeDatepickerSameValue() {
  const lab = window.lab;
  const input = document.querySelector('lab-root > mat-form-field input');
  const old = lab.control.value;
  const chosen = new Date(2024,1,7);
  const distinct = new Date(2024,2,8);
  const set = async value => {
    lab.zone.run(() => lab.control.setValue(value));
    lab.update();
    await lab.app.whenStable();
    return {text:input.value, sameObject:lab.control.value === value, parseError:lab.control.hasError('matDatepickerParse')};
  };
  const initial = await set(chosen);
  input.value = 'partially typed date';
  const same = await set(chosen);
  const replaced = await set(distinct);

  const invalidText = 'unparseable date';
  lab.zone.run(() => {
    input.value = invalidText;
    input.dispatchEvent(new Event('input', {bubbles:true}));
  });
  lab.update();
  await lab.app.whenStable();
  const invalid = {text:input.value, modelNull:lab.control.value === null,
    parseError:lab.control.hasError('matDatepickerParse')};
  const sameNull = await set(null);
  const dateInput = lab.singleDateInput(input);
  if (!dateInput) throw new Error('Missing the native Datepicker input directive');
  lab.zone.run(() => dateInput.value = null);
  lab.update();
  const forceFormattedNull = input.value;
  const recovered = await set(chosen);
  await set(old);
  return {initial,same,replaced,invalid,sameNull,forceFormattedNull,recovered};
}

async function observeDatepickerAccessibility() {
  const lab = window.lab;
  const query = selector => document.querySelector(selector);
  const popup = () => query('.cdk-overlay-container mat-calendar');

  async function waitFor(observe, message) {
    const deadline = performance.now() + 4000;
    do {
      lab.update();
      const value = observe();
      if (value) return value;
      await new Promise(resolve => setTimeout(resolve, 25));
    } while (performance.now() < deadline);
    throw new Error(message);
  }

  function describedDay(calendar, day) {
    const buttons = [...calendar.querySelectorAll('button.mat-calendar-body-cell')];
    const button = buttons.find(cell => cell.textContent.trim() === String(day));
    if (!button) throw new Error('Missing datepicker day ' + day);
    const read = () => {
      const ids = (button.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
      const labels = ids.map(id => document.getElementById(id)?.textContent.trim().replace(/\s+/g, ' ') ?? null);
      return {ids, labels};
    };
    return {button, read};
  }

  function withoutAttribute(element, attribute, observe) {
    const initial = element.getAttribute(attribute);
    element.removeAttribute(attribute);
    try {
      return observe();
    } finally {
      if (initial !== null) element.setAttribute(attribute, initial);
    }
  }

  const button = query('#aria-date-toggle button');
  const expanded = () => button.getAttribute('aria-expanded');
  const toggle = {
    initial: expanded(),
    unbound: query('#aria-unbound-toggle button').getAttribute('aria-expanded'),
  };
  button.click();
  const calendar = await waitFor(popup, 'Datepicker did not open for the bound toggle');
  toggle.open = expanded();
  const missingToggleState = withoutAttribute(button, 'aria-expanded', expanded);

  const period = calendar.querySelector('.mat-calendar-period-button');
  const periodLabel = () => document.getElementById(period.getAttribute('aria-describedby'));
  const readPeriod = () => {
    const label = periodLabel();
    return {
      id: label?.id ?? null,
      live: label?.getAttribute('aria-live') ?? null,
      buttonLive: period.getAttribute('aria-live'),
      description: label?.textContent.trim() ?? null,
    };
  };
  const before = readPeriod();
  calendar.querySelector('.mat-calendar-next-button').click();
  const after = await waitFor(() => {
    const state = readPeriod();
    return state.description !== before.description && state;
  }, 'Datepicker month description did not change');
  const oldLivePlacement = withoutAttribute(periodLabel(), 'aria-live', () => {
    period.setAttribute('aria-live', 'polite');
    try {
      return readPeriod();
    } finally {
      period.removeAttribute('aria-live');
    }
  });

  lab.picker.close();
  await waitFor(() => !calendar.isConnected && expanded() === 'false', 'Datepicker did not clear its expanded state');
  toggle.closed = expanded();

  const rangeToggle = query('#aria-range-toggle button');
  rangeToggle.click();
  const comparison = await waitFor(popup, 'Date range picker did not open');
  const start = describedDay(comparison, 15);
  const end = describedDay(comparison, 16);
  const comparisonStart = describedDay(comparison, 9);
  const comparisonEnd = describedDay(comparison, 12);
  const range = {
    start: start.read(),
    end: end.read(),
    comparisonStart: comparisonStart.read(),
    comparisonEnd: comparisonEnd.read(),
    unrelated: describedDay(comparison, 13).read(),
  };
  const missingComparison = withoutAttribute(comparisonStart.button, 'aria-describedby', comparisonStart.read);
  lab.ariaRangePicker.close();
  await waitFor(() => !comparison.isConnected, 'Date comparison popup did not detach');
  const normalComparisonEnd = lab.comparisonEnd;
  lab.comparisonEnd = lab.comparisonStart;
  lab.update();
  rangeToggle.click();
  const oneDay = await waitFor(popup, 'One-day comparison popup did not open');
  range.combined = describedDay(oneDay, 9).read();
  lab.ariaRangePicker.close();
  await waitFor(() => !oneDay.isConnected, 'One-day comparison popup did not detach');
  lab.comparisonEnd = normalComparisonEnd;
  lab.update();

  return {toggle, header: {before, after}, range,
    controls: {missingToggleState, oldLivePlacement, missingComparison}};
}

async function observeTouchStyles({evaluate, send}) {
  const popup = '.cdk-overlay-container .mat-datepicker-content-touch';
  const waitFor = async (expression, failure) => {
    const deadline = performance.now() + 30000;
    do {
      if (await evaluate(expression)) return;
      await delay(100);
    } while (performance.now() < deadline);
    throw Error(failure);
  };
  const capture = () => evaluate(`(() => {
    const overlay = document.querySelector('${popup}');
    const cells = [...overlay.querySelectorAll('.mat-calendar-body-cell')];
    const focus = overlay.querySelector('.mat-calendar-body-active .mat-focus-indicator');
    const style = getComputedStyle(focus, '::before');
    return {
      viewport: [innerWidth, innerHeight],
      cells: cells.length,
      lastCellBottom: cells.at(-1).getBoundingClientRect().bottom,
      popupBottom: overlay.getBoundingClientRect().bottom,
      minHeight: getComputedStyle(overlay).minHeight,
      focus: {
        active: focus.closest('.mat-calendar-body-cell') === document.activeElement,
        content: style.content,
        display: style.display,
        radius: style.borderRadius,
        stroke: [style.borderTopWidth, style.borderTopStyle, style.borderTopColor],
      },
    };
  })()`);
  const mutate = css => evaluate(`window.touchStyleControl.textContent = ${JSON.stringify(css)}; true`);
  await send('Emulation.setDeviceMetricsOverride', {width:360, height:320, deviceScaleFactor:1, mobile:false});
  await evaluate(`const x = window.lab;
    x.picker.touchUi = true;
    x.picker.open();
    x.update();
    window.touchStyleControl = document.head.appendChild(document.createElement('style'));
    true`);
  await waitFor(`document.querySelectorAll('${popup} .mat-calendar-body-cell').length >= 28`,
    'Touch Datepicker did not render its calendar');
  await waitFor(`(() => {
    const overlay = document.querySelector('${popup}');
    return !!overlay && !overlay.classList.contains('mat-datepicker-content-animating') &&
      overlay.getAnimations().every(animation => animation.playState !== 'running');
  })()`, 'Touch Datepicker entry animation did not finish');
  for (const type of ['keyDown','keyUp']) {
    await send('Input.dispatchKeyEvent', {type, key:'ArrowDown', code:'ArrowDown', windowsVirtualKeyCode:40});
  }
  await waitFor(`document.activeElement?.matches('${popup} .mat-calendar-body-active')`,
    'ArrowDown did not focus the active Touch Datepicker cell');
  const baseline = await capture();
  await mutate('.mat-datepicker-content-touch {min-height:0 !important}');
  const minimumRemoved = await capture();
  await mutate('.mat-calendar-body-cell-content::before {border-radius:4px !important}');
  const radiusReplaced = await capture();
  await evaluate('window.touchStyleControl.remove(); window.lab.picker.close(); window.lab.update(); true');
  await waitFor(`!document.querySelector('${popup}') && !window.lab.picker.opened`,
    'Touch Datepicker did not close after its entry animation');
  await send('Emulation.clearDeviceMetricsOverride', {});
  return {baseline, minimumRemoved, radiusReplaced, closed:true};
}
