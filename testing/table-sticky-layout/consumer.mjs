/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import 'zone.js';
import '@angular/compiler';
import {
  Component, Directive, ElementRef, inject, NgZone, provideZoneChangeDetection,
  provideZonelessChangeDetection, signal,
} from '@angular/core';
import {getTestBed, TestBed} from '@angular/core/testing';
import {BrowserTestingModule, platformBrowserTesting} from '@angular/platform-browser/testing';
import {CdkHeaderRowDef, CdkTable, CdkTableModule, STICKY_POSITIONING_LISTENER} from '@angular/cdk/table';
import {MatLegacyHeaderRowDef, MatLegacyTable, MatLegacyTableModule} from '@ngx-compat/material-legacy/legacy-table';

const {mode, id, observer} = Object.fromEntries(new URL(location.href).searchParams);
const usedObservers = [];
const originalObserver = window.ResizeObserver;
window.ResizeObserver = observer === 'unavailable' ? undefined : class extends originalObserver {
  constructor(callback) {
    const record = {seen: new Set(), disconnects: 0, sizes: 0};
    super((entries, observer) => {
      for (const entry of entries) if (record.seen.has(entry.target)) record.sizes++;
      return callback(entries, observer);
    });
    this.record = record;
    usedObservers.push(record);
  }
  observe(element, options) {
    if (element.closest?.('[data-table-layout]')) this.record.seen.add(element);
    return super.observe(element, options);
  }
  disconnect() {
    this.record.disconnects++;
    return super.disconnect();
  }
};

const table = (name, flex, prefix, attributes = '') => {
  const tag = (nativeTag, flexTag) => flex ? prefix + '-' + flexTag : nativeTag;
  const cells = ['a','b','c','d'].map(key => `
    <ng-container ${prefix}ColumnDef="${key}" [sticky]="sticky() && ('${key}' === 'a' || '${key}' === 'b')"
      [stickyEnd]="sticky() && '${key}' === 'd'">
      <${tag('th','header-cell')} ${prefix}-header-cell *${prefix}HeaderCellDef [attr.data-column]="'${key}'">header ${key}</${tag('th','header-cell')}>
      <${tag('td','cell')} ${prefix}-cell *${prefix}CellDef="let row" [attr.data-column]="'${key}'">{{row}} ${key}</${tag('td','cell')}>
      <${tag('td','footer-cell')} ${prefix}-footer-cell *${prefix}FooterCellDef [attr.data-column]="'${key}'">footer ${key}</${tag('td','footer-cell')}>
    </ng-container>`).join('');
  const row = (kind, classes, binding) => `<${tag('tr',kind)} ${prefix}-${kind} class="${classes}" ${binding}></${tag('tr',kind)}>`;
  return `
    <div class="scroll" id="${name}" [style.--a-width]="aWidth()+'px'" [style.--first-height]="height()+'px'">
      <${tag('table','table')} ${prefix}-table [dataSource]="rows()" data-table-layout="${name}" ${attributes}>
        ${cells}
        ${row('header-row','first',`*${prefix}HeaderRowDef="firstColumns(); sticky: sticky()"`)}
        ${row('header-row','second',`*${prefix}HeaderRowDef="columns(); sticky: sticky()"`)}
        ${row('row','body',`*${prefix}RowDef="let row; columns: columns()"`)}
        ${row('footer-row','last',`*${prefix}FooterRowDef="footColumns(); sticky: sticky()"`)}
      </${tag('table','table')}>
    </div>`;
};

const discoveredHeaders = [];
class ObserveHeaderDefinition {
  constructor() {
    const own = inject(MatLegacyHeaderRowDef, {self: true, optional: true});
    const definition = own ?? inject(CdkHeaderRowDef, {self: true});
    discoveredHeaders.push({definition, owned: !!own});
  }
}
Directive({selector: '[matHeaderRowDef],[cdkHeaderRowDef]'})(ObserveHeaderDefinition);
const positioningUpdates = new Map();
class ObservePositions {}
Directive({
  selector: '[data-table-layout]',
  providers: [{provide: STICKY_POSITIONING_LISTENER, useFactory: () => {
    const element = inject(ElementRef).nativeElement;
    const updates = {start: [], end: []};
    positioningUpdates.set(element, updates);
    return {
      stickyColumnsUpdated: ({sizes}) => updates.start.push([...sizes]),
      stickyEndColumnsUpdated: ({sizes}) => updates.end.push([...sizes]),
      stickyHeaderRowsUpdated() {},
      stickyFooterRowsUpdated() {},
    };
  }}],
})(ObservePositions);
class TableState {
  live = signal(true);
  sticky = signal(false);
  columns = signal(['a','b','c','d']);
  firstColumns = signal(['a','b','c','d']);
  footColumns = signal(['a','b','c','d']);
  aWidth = signal(95);
  height = signal(30);
  rows = signal(Array.from({length:18},(_,i) => 'row-'+i));
}
class TableHost extends TableState {}
Component({
  imports:[MatLegacyTableModule, CdkTableModule, ObserveHeaderDefinition, ObservePositions],
  template: `@if(live()) { ${table('native',false,'mat')} ${table('flex',true,'mat')} ${table('peer-native',false,'cdk')} ${table('peer-flex',true,'cdk')} }`,
  styles:[`
    .scroll{display:block;width:255px;height:180px;overflow:auto;border:1px solid black}
    [data-table-layout]{width:700px;min-width:700px}
    table{table-layout:fixed;border-spacing:0}
    .mat-header-row,.mat-row,.mat-footer-row,.cdk-header-row,.cdk-row,.cdk-footer-row{height:30px}
    cdk-table,cdk-header-row,cdk-row,cdk-footer-row{display:flex}
    cdk-table{display:block}
    cdk-header-row{min-height:56px}
    [data-table-layout^='peer'] .first{height:var(--first-height)}
    [data-column]{padding:0;white-space:nowrap}
    [data-column='a']{width:var(--a-width);flex:0 0 var(--a-width)}
    [data-column='b'],[data-column='c'],[data-column='d']{width:140px;flex:0 0 140px}
    .mat-header-row.first{height:var(--first-height)}
    .mat-cell,.mat-header-cell,.mat-footer-cell{padding:0;white-space:nowrap}
    .mat-column-a{width:var(--a-width);flex:0 0 var(--a-width)}
    .mat-column-b,.mat-column-c,.mat-column-d{width:140px;flex:0 0 140px}
  `],
})(TableHost);

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
TestBed.configureTestingModule({
  providers:[mode==='zoneful' ? provideZoneChangeDetection() : provideZonelessChangeDetection()],
});
const tick = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
const rect = element => {
  const {x,y,width,height}=element.getBoundingClientRect();
  const {position}=getComputedStyle(element);
  return {x,y,width,height,position,top:element.style.top,bottom:element.style.bottom,
    left:element.style.left,right:element.style.right,sticky:element.classList.contains('mat-table-sticky')||element.classList.contains('cdk-table-sticky')};
};
const find = (parent,selector) => parent.querySelector(selector);
function snapshot(name) {
  const root = document.getElementById(name);
  const row = selector => {
    const r=find(root,selector);
    return {rect:rect(r),cells:[...r.children].map(cell=>({key:cell.dataset.column,...rect(cell)}))};
  };
  return {scroll:[root.scrollLeft,root.scrollTop],wrap:rect(root),
    first:row('.first'),second:row('.second'),body:row('.body'),last:row('.last')};
}
const both = () => Object.fromEntries(['native','flex','peer-native','peer-flex'].map(name=>[name,snapshot(name)]));
const observers=()=>usedObservers.filter(entry=>entry.seen.size).map(record=>({
  targets:record.seen.size,sizes:record.sizes,disconnects:record.disconnects,
}));

const earlyTables = new Map();
class ObserveEarlyTable {
  constructor() {
    const table = inject(CdkTable, {self: true});
    const element = inject(ElementRef).nativeElement;
    const record = {
      legacy: table instanceof MatLegacyTable,
      dataUnassigned: table.dataSource == null,
      initializedBeforeRender: table._hasInitialized,
      initialOutlets: outlets(table),
    };
    earlyTables.set(table, {element, record});
    table.renderRows();
    record.earlyRenderRows = table.renderedRows.length;
  }
}
Directive({selector: '[observeEarlyTable]'})(ObserveEarlyTable);

const outlets = table => [
  table._headerRowOutlet, table._rowOutlet, table._footerRowOutlet, table._noDataRowOutlet,
].filter(Boolean).length;
class EarlyTableHost extends TableState {}
Component({
  imports: [MatLegacyTableModule, CdkTableModule, ObserveEarlyTable],
  template: [
    table('native', false, 'mat', 'observeEarlyTable'),
    table('flex', true, 'mat', 'observeEarlyTable'),
    table('peer-native', false, 'cdk', 'observeEarlyTable'),
    table('peer-flex', true, 'cdk', 'observeEarlyTable'),
  ].join(''),
})(EarlyTableHost);

const firstColumnRows = element => [...element.querySelectorAll('.body [data-column="a"]')]
  .map(cell => cell.textContent.trim());

async function observeEarlyTableInitialization() {
  const init = CdkTable.prototype.ngAfterContentInit;
  const assign = CdkTable.prototype._outletAssigned;
  // Defer only the observed fixtures' original hook until all outlets have been assigned.
  const pending = new Set();
  CdkTable.prototype.ngAfterContentInit = function() {
    if (earlyTables.has(this)) pending.add(this);
    else return init.call(this);
  };
  CdkTable.prototype._outletAssigned = function() {
    const result = assign.call(this);
    if (pending.has(this) && outlets(this) === 4) {
      const {record} = earlyTables.get(this);
      record.beforeContentInitialization = {
        rows: this.renderedRows.length, initialized: this._hasInitialized, outlets: outlets(this),
      };
      pending.delete(this);
      init.call(this);
      record.initializedAfterRelease = this._hasInitialized;
    }
    return result;
  };

  let fixture;
  try {
    fixture = TestBed.createComponent(EarlyTableHost);
    const host = fixture.componentInstance;
    host.rows.set(['before']);
    host.sticky.set(true);
    fixture.detectChanges();
    for (const table of earlyTables.keys()) table.ngAfterContentChecked();
    const settle = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      await tick();
    };
    await settle();
    for (const [table, {element, record}] of earlyTables) {
      record.initialRows = firstColumnRows(element);
      const footer = element.querySelector('tfoot');
      record.stickyFooter = footer?.style.bottom ?? null;
      record.missingFooterReads = 0;
      if (footer) {
        const query = element.querySelector;
        footer.remove();
        element.querySelector = function(selector) {
          const result = query.call(this, selector);
          if (selector === 'tfoot' && result === null) record.missingFooterReads++;
          return result;
        };
        try {
          table.updateStickyFooterRowStyles();
          await settle();
        } finally {
          delete element.querySelector;
          element.appendChild(footer);
        }
      }
      record.footerRestored = footer?.isConnected ?? null;
    }
    host.rows.set(['after']);
    await settle();
    return Object.fromEntries([...earlyTables.values()].map(({element, record}) => [
      element.dataset.tableLayout, {...record, updatedRows: firstColumnRows(element)},
    ]));
  } finally {
    CdkTable.prototype.ngAfterContentInit = init;
    CdkTable.prototype._outletAssigned = assign;
    fixture?.destroy();
    earlyTables.clear();
  }
}

async function run() {
  const fixture=TestBed.createComponent(TableHost);
  const host=fixture.componentInstance;
  const settle=async()=>{
    fixture.detectChanges();
    await fixture.whenStable();
    await tick();
    fixture.detectChanges();
  };
  await settle();
  await tick();
  const plain=both(), plainObservers=observers();
  const tables=fixture.debugElement.queryAll(element=>element.nativeElement?.hasAttribute?.('data-table-layout'));
  const tableInstances=tables.map(table=>table.nativeElement.dataset.tableLayout.startsWith('peer')
    ? table.injector.get(CdkTable) : table.injector.get(MatLegacyTable));
  const ordinaryCells=tables.map(table=>[table.nativeElement.dataset.tableLayout,
    table.nativeElement.querySelector('.second [data-column="c"]')]);
  for (const [, cell] of ordinaryCells) {
    cell.style.left='11px';
    cell.style.right='13px';
  }
  for (const table of tableInstances) table.updateStickyColumnStyles();
  await settle();
  const untouched=Object.fromEntries(ordinaryCells.map(([layout, cell])=>[layout,rect(cell)]));
  for (const [, cell] of ordinaryCells) {
    cell.style.removeProperty('left');
    cell.style.removeProperty('right');
  }
  host.sticky.set(true);
  await settle();
  await tick();
  const initial=both(), initialObservers=observers();
  host.height.set(68);
  host.aWidth.set(160);
  await settle();
  await new Promise(resolve=>setTimeout(resolve,110));
  await settle();
  const resized=both(), resizedObservers=observers();
  for (const table of tableInstances) table.updateStickyColumnStyles();
  await settle();
  const explicitlyResized=both();

  let afterScheduledMeasurement = null;
  if (observer === 'unavailable') {
    // Queue the public sticky update before changing geometry in the same turn.
    // In the no-observer runs, a synchronous measurement would keep the old offsets.
    for (const table of tableInstances) {
      table.updateStickyHeaderRowStyles();
      table.updateStickyColumnStyles();
    }
    const stickyWrappers = [...document.querySelectorAll('.scroll')];
    for (const wrapper of stickyWrappers) {
      wrapper.style.setProperty('--a-width', '202px');
      wrapper.style.setProperty('--first-height', '94px');
    }
    await settle();
    afterScheduledMeasurement = both();
    for (const wrapper of stickyWrappers) {
      wrapper.style.setProperty('--a-width', host.aWidth() + 'px');
      wrapper.style.setProperty('--first-height', host.height() + 'px');
    }
    for (const table of tableInstances) {
      table.updateStickyHeaderRowStyles();
      table.updateStickyColumnStyles();
    }
    await settle();
  }
  const queuedLayout = tables.map((table, index) => {
    const node = table.nativeElement;
    const indexCss = () => node.querySelector('.second [data-column="b"]').style.left;
    return {node, instance:tableInstances[index], indexCss};
  });
  const beforeContent = Object.fromEntries(queuedLayout.map(({node,indexCss}) => [node.dataset.tableLayout,indexCss()]));
  const atContent = {};
  const contentSubscriptions = queuedLayout.map(({node,instance,indexCss}) =>
    instance.contentChanged.subscribe(() => {
      const current = atContent[node.dataset.tableLayout] ??= [];
      current.push(indexCss());
    }));
  host.aWidth.set(180);
  host.rows.set([...host.rows(), 'appended']);
  await settle();
  await tick();
  for (const subscription of contentSubscriptions) subscription.unsubscribe();
  const contentPhase = Object.fromEntries(queuedLayout.map(({node,indexCss}) => [
    node.dataset.tableLayout, {
      before:beforeContent[node.dataset.tableLayout], atContent:atContent[node.dataset.tableLayout],
      after:indexCss(), width:node.querySelector('.second [data-column="a"]').getBoundingClientRect().width,
    },
  ]));
  for (const root of document.querySelectorAll('.scroll')) {
    root.scrollLeft=170;
    root.scrollTop=190;
  }
  await settle();
  const scrolled=both();
  for (const table of tableInstances) table.updateStickyHeaderRowStyles();
  await settle();
  const explicitlyRefreshed=both();
  const differences=discoveredHeaders.map(({definition, owned})=>{
    const original=definition.getColumnsDiff;
    const calls=[];
    definition.getColumnsDiff=function(){
      const result=original.call(this);
      calls.push(Boolean(result));
      return result;
    };
    return {owned:!!owned,calls};
  });
  host.firstColumns.set(['a','d']);
  host.columns.set(['a','c','d']);
  host.footColumns.set(['a','b','d']);
  fixture.detectChanges();
  const firstDifferenceCheck=structuredClone(differences);
  await settle();
  const replaced=both();
  host.sticky.set(false);
  await settle();
  const unstuck=both();
  host.sticky.set(true);
  await settle();
  const detachedCells = queuedLayout.map(({node,instance}) => {
    const cell = node.querySelector('.last [data-column="b"]');
    const before = {left:cell.style.left, sticky:rect(cell).sticky};
    instance.updateStickyColumnStyles();
    cell.style.removeProperty('left');
    cell.classList.remove('mat-table-sticky', 'cdk-table-sticky');
    return {node, cell, before};
  });
  host.live.set(false);
  await settle();
  const destroyed={tableCount:document.querySelectorAll('[data-table-layout]').length,observers:observers()};
  const released = Object.fromEntries(detachedCells.map(({node,cell,before}) =>
    [node.dataset.tableLayout,{before, connected:cell.isConnected, left:cell.style.left, sticky:rect(cell).sticky}]));

  positioningUpdates.clear();
  fixture.nativeElement.style.display = 'none';
  const allColumns = ['a','b','c','d'];
  host.firstColumns.set(allColumns);
  host.columns.set(allColumns);
  host.footColumns.set(allColumns);
  host.sticky.set(true);
  host.live.set(true);
  await settle();
  await tick();
  const positions = () => Object.fromEntries([...positioningUpdates].map(([element, updates]) => {
    const cells = [...element.querySelectorAll('.second [data-column]')];
    return [element.dataset.tableLayout, {
      widths: cells.map(cell => cell.getBoundingClientRect().width), ...structuredClone(updates),
    }];
  }));
  const hidden = positions();
  fixture.nativeElement.style.removeProperty('display');
  await settle();
  const revealed = fixture.debugElement.queryAll(element =>
    element.nativeElement?.hasAttribute?.('data-table-layout'));
  for (const table of revealed) {
    const instance = table.nativeElement.dataset.tableLayout.startsWith('peer')
      ? table.injector.get(CdkTable) : table.injector.get(MatLegacyTable);
    instance.updateStickyColumnStyles();
  }
  await settle();
  await tick();
  const positioning = {hidden, visible: positions()};
  fixture.destroy();
  const initialization = await observeEarlyTableInitialization();
  return {id,mode,observer,activeZone:TestBed.inject(NgZone).run(()=>NgZone.isInAngularZone()),
    plain,plainObservers,untouched,initial,initialObservers,resized,resizedObservers,explicitlyResized,
    scrolled,explicitlyRefreshed,firstDifferenceCheck,replaced,unstuck,destroyed,positioning,
    afterScheduledMeasurement, initialization, contentPhase, released};
}
run().then(value=>window.tableStickyObservation=value,
  error=>window.tableStickyObservation={id,mode,error:String(error.stack||error)});
