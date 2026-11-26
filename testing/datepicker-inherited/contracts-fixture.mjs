/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
// Experimental independent raw-row checks only. This is NOT admission: a
// coordinator-owned producer must independently authenticate every input,
// actual child status, fixture faults, source graph, AOT and both mode results.
import {isDeepStrictEqual as eq} from 'node:util';
import {
  CALENDAR_CACHED_LABELS_SHA,
  CALENDAR_COMPARISON_LABELS_SHA,
  CALENDAR_FOCUS_STYLE_SHA,
  CALENDAR_HEADER_LIVE_SHA,
  CALENDAR_RANGE_TIMING_SHA,
  CALENDAR_VISIBLE_LABELS_SHA,
  DATEPICKER_INVALID_VALUE_SHA,
  DATEPICKER_SAME_VALUE_SHA,
  DATEPICKER_SHAS,
  DATEPICKER_TOGGLE_EXPANDED_SHA,
  TOUCH_LAYOUT_SHA,
} from '../../scripts/datepicker-inherited-identities.mjs';
const CLASSES='0d36e863ba6752596b6cee5810b5d953d536a9a9';
const FILTERS='2d5942cb0fe86f9c3d26b1925b1d4390cfc6613b';
const EARLY='5db8dca18b5967c203a5898dfa713ff03d9e7134';
const FOCUS='e8b28fa6ba15f536e72d13c0b22765924efaf1f6';
const views=['month','year','multi-year'];
const date=(x,y,m,d)=>x?.year===y&&x.month===m&&x.day===d;
const endpoints={month:[[2024,0,15],[2024,2,15]],year:[[2023,1,15],[2025,1,15]],'multi-year':[[2006,1,15],[2054,1,15]]};
const keys=(obj, expected)=>obj && typeof obj==='object' && !Array.isArray(obj) && eq(Object.keys(obj).sort(),[...expected].sort());
const classInitial=(v,name)=>v?.baseClass===true&&eq(v.initial,name==='object'?[true,false,false]:[true,true,false]);
const classOne=(v,name)=>keys(v,['initial','replacement','baseClass'])&&classInitial(v,name)&&eq(v.replacement,[false,false,true]);
const early=x=>keys(x,['focusCall','todayCall','focused','destroyed'])&&x.focusCall==='ok'&&x.todayCall==='ok'&&x.focused===true&&x.destroyed===true;
const boundary=x=>x&&x.aria==='true'&&x.nativeDisabled===false&&x.focused===true&&Number.isInteger(x.year)&&Number.isInteger(x.month)&&Number.isInteger(x.day);
const compileNegative=(rows,id,code)=>{const t=rows.typeNegatives?.[id];return t?.status===1&&t.signal===null&&typeof t.diagnostic==='string'&&t.diagnostic.includes('error '+code+':')&&t.diagnostic.includes(id==='cell-readonly'?'cssClasses':id==='date-class'?'badClass':'invalidFilter');};
const filterCore=x=>x&&x.single===false&&x.rangeStart===false&&x.rangeEnd===true;
const filterInput=x=>filterCore(x)&&x.day15===true;
function baseline(sha,r){
 if(sha===CLASSES)return compileNegative(r,'date-class','TS2322')&&compileNegative(r,'cell-readonly','TS2540')&&keys(r.classes,views)&&views.every(v=>keys(r.classes[v],['string','array','set','object'])&&['string','array','set','object'].every(n=>classOne(r.classes[v][n],n)));
 if(sha===EARLY)return early(r.early);
 if(sha===FOCUS)return views.every(v=>{
  const n=r.navigation?.[v];return n&&boundary(n.atMin)&&boundary(n.pastMin)&&boundary(n.atMax)&&boundary(n.pastMax)&&eq(n.atMin,n.pastMin)&&eq(n.atMax,n.pastMax)&&date(n.atMin,...endpoints[v][0])&&date(n.atMax,...endpoints[v][1])&&Number.isInteger(n.steps)&&n.steps>0&&n.steps<=10;
 })&&boundary(r.navigation?.keyboardMin)&&boundary(r.navigation?.keyboardPastMin)&&eq(r.navigation.keyboardMin,r.navigation.keyboardPastMin)&&boundary(r.navigation?.keyboardMax)&&boundary(r.navigation?.keyboardPastMax)&&eq(r.navigation.keyboardMax,r.navigation.keyboardPastMax)&&date(r.navigation.keyboardMin,2024,0,15)&&date(r.navigation.keyboardMax,2024,2,15);
 if(sha===FILTERS){
  if(!['calendar-filter','single-filter','range-filter'].every(id=>compileNegative(r,id,'TS2322')))return false;
  if(!views.every(v=>{const a=r.filters?.[v];return Array.isArray(a)&&a.length===4&&a.every(x=>Number.isInteger(x.count)&&x.count>0&&Number.isInteger(x.disabled))&&a[0].disabled===0&&a[1].disabled===0&&a[2].disabled===a[2].count&&a[3].disabled===0}))return false;
  const a=r.filters?.input,project=x=>({single:x?.single,rangeStart:x?.rangeStart,rangeEnd:x?.rangeEnd,day15:x?.day15}),unfiltered={single:true,rangeStart:true,rangeEnd:true,day15:false};return Array.isArray(a)&&a.length===5&&eq(project(a[0]),unfiltered)&&eq(project(a[1]),unfiltered)&&filterInput(a[2])&&eq(project(a[3]),{single:true,rangeStart:true,rangeEnd:false,day15:false})&&eq(project(a[4]),unfiltered)&&r.defaultFilter?.count>0&&r.defaultFilter.disabled===0;
 }
 return false;
}
function controlRejected(sha,f){
 if(sha===CLASSES){const x=f?.classes;return x&&Array.isArray(x.initial)&&x.baseClass===true&&!classInitial(x,'string');}
 if(sha===EARLY){const x=f?.earlyFocus,y=f?.earlyToday;return x&&y&&x.focusCall==='Error: fault:focus'&&y.todayCall==='Error: fault:today'&&!early(x)&&!early(y);}
 if(sha===FOCUS){const x=f?.navigation;return x&&date(x,2024,0,15)&&x.aria==='true'&&x.nativeDisabled===false&&x.focused===false&&!boundary(x);}
 if(sha===FILTERS){const x=f?.filters;return x&&x.single===true&&x.rangeStart===true&&!filterCore(x);}
 return false;
}
function validTouchViewport(row) {
 return eq(row?.viewport, [360, 320]) && Number.isInteger(row.cells) && row.cells >= 28 &&
  Number.isFinite(row.lastCellBottom) && Number.isFinite(row.popupBottom);
}

function visibleFocus(row) {
 return row?.active === true && row.content === '""' && row.display === 'block' &&
  eq(row.stroke, ['3px', 'solid', 'rgb(63, 81, 181)']);
}

function touchStyleCase(sha, styles, common) {
 const {baseline, minimumRemoved, radiusReplaced, closed} = styles ?? {};
 if (sha === TOUCH_LAYOUT_SHA) {
  return {
   baseline: Boolean(common && closed && validTouchViewport(baseline) &&
    baseline.minHeight === 'fit-content' && baseline.lastCellBottom <= baseline.popupBottom),
   negative: Boolean(validTouchViewport(minimumRemoved) && minimumRemoved.minHeight === '0px' &&
    minimumRemoved.lastCellBottom > minimumRemoved.popupBottom + 1),
  };
 }
 return {
  baseline: Boolean(common && closed && visibleFocus(baseline?.focus) && baseline.focus.radius === '50%'),
  negative: Boolean(visibleFocus(radiusReplaced?.focus) && radiusReplaced.focus.radius === '4px'),
 };
}

function dateDescription(row, labels) {
  return Array.isArray(row?.ids) && eq(row.labels, labels) && row.ids.length === labels.length &&
    row.ids.every(id => typeof id === 'string' && id.length > 0) &&
    new Set(row.ids).size === row.ids.length;
}

function accessibilityCase(sha, accessibility, common) {
  const {toggle, header, range, controls} = accessibility ?? {};
  if (sha === DATEPICKER_TOGGLE_EXPANDED_SHA) {
    return {
      baseline: Boolean(common && eq(toggle, {initial:'false', open:'true', closed:'false', unbound:null})),
      negative: Boolean(toggle?.open === 'true' && controls?.missingToggleState === null),
    };
  }

  if (sha === CALENDAR_HEADER_LIVE_SHA) {
    const {before, after} = header ?? {};
    const period = row => typeof row?.description === 'string'
      ? row.description.trim().replace(/\s+/g, ' ').toUpperCase()
      : null;
    const liveLabel = row => typeof row?.id === 'string' && row.id.length > 0 &&
      row.live === 'polite' && row.buttonLive === null;
    const old = controls?.oldLivePlacement;
    return {
      baseline: Boolean(common && liveLabel(before) && liveLabel(after) && before.id === after.id &&
        period(before) === 'FEB 2024' && period(after) === 'MAR 2024'),
      negative: Boolean(liveLabel(after) && old?.id === after.id && old.live === null &&
        old.buttonLive === 'polite' && period(old) === period(after)),
    };
  }

  const {start, end, comparisonStart, comparisonEnd, unrelated, combined} = range ?? {};
  const distinctEndpoints = [start, end, comparisonStart, comparisonEnd];
  const comparisonStartLabel = 'Comparison range Start';
  const comparisonEndLabel = 'Comparison range End';
  return {
    baseline: Boolean(common && dateDescription(start, ['Start']) && dateDescription(end, ['End']) &&
      dateDescription(comparisonStart, [comparisonStartLabel]) && dateDescription(comparisonEnd, [comparisonEndLabel]) &&
      new Set(distinctEndpoints.flatMap(row => row.ids)).size === 4 && dateDescription(unrelated, []) &&
      dateDescription(combined, [comparisonStartLabel, comparisonEndLabel])),
    negative: Boolean(dateDescription(comparisonStart, [comparisonStartLabel]) &&
      dateDescription(controls?.missingComparison, [])),
  };
}

function stableHeaderAndInputCase(labels, range, common) {
  const month = {previous:'Previous month', next:'Next month', period:'FEB 2024'};
  const nextMonth = {...month, period:'MAR 2024'};
  const year = {previous:'Previous year', next:'Next year', period:'2024'};
  const multipleYears = {previous:'Previous 24 years', next:'Next 24 years', period:'2001 – 2024'};
  const cleared = {
    empty:true, native:['',''], mirrors:['Start date','End date'],
    parsed:[null,null], parseErrors:[false,false],
  };
  const invalid = ['invalid start','invalid end'];
  const unparsed = {
    empty:false, native:invalid, mirrors:invalid, parsed:[null,null], parseErrors:[true,true],
  };
  const initial = range?.initial;
  const initialValues = initial?.empty === false && initial.native?.length === 2 &&
    initial.native.every(value => typeof value === 'string' && value.length > 0) &&
    eq(initial.mirrors, initial.native) && initial.parsed?.length === 2 &&
    initial.parsed.every(Number.isFinite) && eq(initial.parseErrors, [false,false]);
  return {
    baseline: Boolean(common && eq(labels?.month, month) && eq(labels?.nextMonth, nextMonth) &&
      eq(labels?.year, year) && eq(labels?.multipleYears, multipleYears) &&
      eq(labels?.changedLocale, {...nextMonth, next:'Updated next month'}) &&
      initialValues && eq(range?.cleared, cleared) && eq(range?.unparsed, unparsed) &&
      eq(range?.restored, initial)),
    negative: Boolean(eq(labels?.controls?.staleYear, {...year, previous:month.previous}) &&
      initialValues && eq(range?.staleMirror, {...initial, mirrors:[initial.native[0], invalid[1]]})),
  };
}

function visibleNavigationLabelCase(labels, common) {
  const tooltip = text => ({text, label:text, message:text});
  return {
    baseline: Boolean(common && eq(labels?.tooltips, {
      previous:tooltip('Previous month'), next:tooltip('Next month'),
    })),
    negative: Boolean(eq(labels?.controls?.disabledTooltip, {label:'Previous month', visible:false})),
  };
}

function rangeNavigationTimingCase(row, common) {
  return {
    baseline: Boolean(common && row?.initial === 'FEB 2024' && row.selecting === true &&
      row.earlier === 'JAN 2024' && row.returned === row.initial &&
      eq(row.validEvents, [19]) && eq(row.preview, ['19']) &&
      eq(row.staleEvents, []) && eq(row.previewAfterStale, row.preview)),
    negative: row?.originalLookupError === 'TypeError',
  };
}

function formsWriteCase(sha, row, common) {
  const shortDate = (text) => ({text, sameObject:true, parseError:false});
  const initial = shortDate('2/7/2024');
  const different = shortDate('3/8/2024');
  if (sha === DATEPICKER_SAME_VALUE_SHA) {
    return {
      baseline: Boolean(common && eq(row?.initial, initial) &&
        eq(row?.same, {...initial, text:'partially typed date'})),
      negative: eq(row?.replaced, different),
    };
  }
  const invalidText = 'unparseable date';
  return {
    baseline: Boolean(common && eq(row?.invalid, {text:invalidText, modelNull:true, parseError:true}) &&
      row.sameNull?.text === invalidText && row.sameNull.sameObject === true &&
      eq(row.recovered, initial)),
    negative: row?.forceFormattedNull === '',
  };
}

export function evaluateDatepickerRows(sha,rows,nonce){
 // These are checks of raw observations, not proof of execution or origin.
 if(!DATEPICKER_SHAS.includes(sha)||!rows||!/^[a-f0-9]{32,64}$/.test(nonce)||rows.nonce!==nonce)return {baseline:false,negative:false};
 const common=rows.adapter===true&&eq(rows.errors,[])&&rows.picker?.open===true&&rows.picker?.closed===true&&rows.cleanup?.rootPresent===false&&rows.cleanup?.overlayCalendars===0&&eq(rows.cleanup?.errors,[]);
 if (sha === TOUCH_LAYOUT_SHA || sha === CALENDAR_FOCUS_STYLE_SHA) return touchStyleCase(sha, rows.touchStyles, common);
 if (sha === CALENDAR_HEADER_LIVE_SHA || sha === CALENDAR_COMPARISON_LABELS_SHA ||
     sha === DATEPICKER_TOGGLE_EXPANDED_SHA) return accessibilityCase(sha, rows.accessibility, common);
 if (sha === CALENDAR_CACHED_LABELS_SHA) return stableHeaderAndInputCase(rows.headerLabels, rows.rangeInputPresentation, common);
 if (sha === CALENDAR_VISIBLE_LABELS_SHA) return visibleNavigationLabelCase(rows.headerLabels, common);
 if (sha === CALENDAR_RANGE_TIMING_SHA) return rangeNavigationTimingCase(rows.rangeTiming, common);
 if (sha === DATEPICKER_SAME_VALUE_SHA || sha === DATEPICKER_INVALID_VALUE_SHA) return formsWriteCase(sha, rows.sameValue, common);
 return {baseline:Boolean(common&&baseline(sha,rows)),negative:Boolean(controlRejected(sha,rows.faults))};
}
