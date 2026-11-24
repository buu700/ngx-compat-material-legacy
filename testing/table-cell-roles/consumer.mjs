/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import 'zone.js';
import '@angular/compiler';
import {
  Component, NgZone, signal, provideZoneChangeDetection, provideZonelessChangeDetection,
} from '@angular/core';
import {getTestBed, TestBed} from '@angular/core/testing';
import {BrowserTestingModule, platformBrowserTesting} from '@angular/platform-browser/testing';
import {CdkTableModule} from '@angular/cdk/table';
import {MatLegacyTableModule} from '@ngx-compat/material-legacy/legacy-table';

const inputs = new URL(location.href).searchParams;
const {mode, id} = Object.fromEntries(inputs);
const layouts = ['native', 'flex'];
const roles = ['table', 'grid', 'treegrid'];
const specs = ['peer', 'legacy'].flatMap(implementation => layouts.flatMap(layout =>
  roles.map(role => ({implementation, layout, role, name: implementation + '-' + layout + '-' + role}))));

function template({implementation, layout, role, name}) {
  const prefix = implementation === 'peer' ? 'cdk' : 'mat';
  const native = layout === 'native';
  const tag = (html, directive) => native ? html : prefix + '-' + directive;
  const table = tag('table', 'table');
  const headerRow = tag('tr', 'header-row');
  const bodyRow = tag('tr', 'row');
  const footerRow = tag('tr', 'footer-row');
  const headerCell = tag('th', 'header-cell');
  const bodyCell = tag('td', 'cell');
  const footerCell = tag('td', 'footer-cell');
  return `
    <${table} ${prefix}-table id="${name}" role="${role}" [dataSource]="rows()">
      <ng-container ${prefix}ColumnDef="name">
        <${headerCell} ${prefix}-header-cell class="header" *${prefix}HeaderCellDef>Header</${headerCell}>
        <${bodyCell} ${prefix}-cell class="body" *${prefix}CellDef="let row">{{row}}</${bodyCell}>
        <${footerCell} ${prefix}-footer-cell class="footer" *${prefix}FooterCellDef>Footer</${footerCell}>
      </ng-container>
      <${headerRow} ${prefix}-header-row *${prefix}HeaderRowDef="columns"></${headerRow}>
      <${bodyRow} ${prefix}-row *${prefix}RowDef="let row; columns: columns"></${bodyRow}>
      <${footerRow} ${prefix}-footer-row *${prefix}FooterRowDef="columns"></${footerRow}>
    </${table}>
  `;
}

class Host {
  rows = signal(['first']);
  columns = ['name'];
}
Component({
  imports: [CdkTableModule, MatLegacyTableModule],
  template: specs.map(template).join('\n'),
})(Host);
getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
TestBed.configureTestingModule({
  providers: [mode === 'zoneless' ? provideZonelessChangeDetection() : provideZoneChangeDetection()],
});

async function observe() {
  const host = TestBed.createComponent(Host);
  const settle = async () => {
    host.detectChanges();
    await host.whenStable();
    host.detectChanges();
  };
  const snapshot = () => specs.map(spec => {
    const table = host.nativeElement.querySelector('#' + spec.name);
    return {
      ...spec,
      liveTableRole: table?.getAttribute('role') ?? null,
      cellRoles: ['header','body','footer'].map(selector =>
        Array.from(table?.querySelectorAll('.' + selector) ?? [], cell => cell.getAttribute('role'))),
      body: table?.querySelector('.body')?.textContent.trim() ?? null,
    };
  });
  try {
    await settle();
    const initial = snapshot();
    for (const spec of specs.filter(s => s.role === 'table')) {
      host.nativeElement.querySelector('#' + spec.name).setAttribute('role', 'grid');
    }
    host.componentInstance.rows.set(['replacement']);
    await settle();
    return {id, mode, activeZone: TestBed.inject(NgZone).run(() => NgZone.isInAngularZone()),
      initial, changed: snapshot()};
  } finally {
    host.destroy();
  }
}
observe().then(result => window.tableRoleObservation = result,
  error => window.tableRoleObservation = {id, mode, error: String(error.stack || error)});
