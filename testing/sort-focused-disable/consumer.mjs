/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import 'zone.js';
import '@angular/compiler';
import * as sortApi from '@angular/material/sort';
import {Component, ErrorHandler, NgZone, getDebugNode, provideZoneChangeDetection, provideZonelessChangeDetection, signal} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {MatLegacyTableModule} from '@ngx-compat/material-legacy/legacy-table';

const {MatSort, MatSortHeader, MatSortHeaderIntl, MatSortModule} = sortApi;
class ModuleSortRoot {}
Component({selector:'module-sort-root',imports:[MatSortModule],template:`
  <table matSort data-case="module"><tr><th mat-sort-header="independent">Independent sort</th></tr></table>
`})(ModuleSortRoot);

class SortRoot {
  disabled = signal(false);
  columns = ['label'];
  rows = [{label:'First'}];
  events = [];
}
Component({
  selector:'probe-sort-root',
  imports:[MatSort, MatSortHeader, MatLegacyTableModule, ModuleSortRoot],
  template: `
    <section class="legacy-theme strong">
      <table mat-table matSort data-case="legacy" [dataSource]="rows" aria-label="Legacy sort table"
             (matSortChange)="events.push(['legacy', $event.active, $event.direction])">
        <ng-container matColumnDef="label">
          <th mat-header-cell *matHeaderCellDef mat-sort-header [disabled]="disabled()"
              sortActionDescription="Sort legacy rows">Legacy</th>
          <td mat-cell *matCellDef="let row">{{row.label}}</td>
        </ng-container>
        <tr mat-header-row *matHeaderRowDef="columns"></tr>
        <tr mat-row *matRowDef="let row; columns: columns"></tr>
      </table>
    </section>
    <section class="peer-theme strong">
      <table matSort data-case="peer" aria-label="Peer sort table"
             (matSortChange)="events.push(['peer', $event.active, $event.direction])">
        <tr><th mat-sort-header="label" [disabled]="disabled()">Peer</th></tr>
        <tr><td>First</td></tr>
      </table>
    </section>
    <section class="peer-theme">
      <table matSort data-case="plain" aria-label="Default focus table">
        <tr><th mat-sort-header="label">Default focus</th></tr>
      </table>
    </section>
    <module-sort-root></module-sort-root>
    <a href="#done" id="after">After the tables</a>
  `,
})(SortRoot);

async function observeSortCompanion() {
const params = new URL(location.href).searchParams;
const mode = params.get('mode');
window.observation = {id:params.get('id')};
try {
  const errors = [], keys = [];
  let phase='initial';
  document.addEventListener('keydown',event=>keys.push({key:event.key,keyCode:event.keyCode,isTrusted:event.isTrusted,
    target:event.target?.closest('[data-case]')?.dataset.case??null,element:event.target?.className??null}),true);

  const onError = event => {
    const detail=event.error??event.reason??event.message;
    errors.push({phase,stack:String(detail?.stack??detail)});
  };
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onError);
  const app=await bootstrapApplication(SortRoot,{providers:[
    mode==='zoneful'?provideZoneChangeDetection():provideZonelessChangeDetection(),
    {provide:ErrorHandler,useValue:{handleError:error=>onError({error})}},
  ]});
  const [component]=app.components;
  const root=component.location.nativeElement;
  const moduleHeader=root.querySelector('[data-case="module"] th');
  const host=component.instance;
  const ngZone=app.injector.get(NgZone);
  const settle=async()=>{
    await Promise.resolve();
    await app.whenStable();
    for(let frame=0;frame<2;frame++)await new Promise(requestAnimationFrame);
    await app.whenStable();
  };
  const roots=Object.fromEntries(['legacy','peer','plain'].map(key=>[key,root.querySelector('[data-case="'+key+'"]')]));
  const header = key => roots[key].querySelector('th');
  const button = key => roots[key].querySelector('.mat-sort-header-container');
  const rows = key => {
    const el = button(key);
    const arrow = el.querySelector('.mat-sort-header-arrow');
    const style = getComputedStyle(el);
    const pseudo = getComputedStyle(el, '::before');
    return {
      focused: document.activeElement === el,
      focusClasses: [...header(key).classList].filter(name => /^cdk-.*focused$/.test(name)),
      tabindex: el.getAttribute('tabindex'), role: el.getAttribute('role'),
      sort: header(key).getAttribute('aria-sort'), cleared: el.classList.contains('mat-sort-header-recently-cleared-descending'),
      border: [style.borderBottomStyle, style.borderBottomWidth],
      ring: [pseudo.content,pseudo.display,pseudo.borderTopStyle,pseudo.borderTopWidth,pseudo.borderTopColor,pseudo.marginTop],
      focusFallback: style.getPropertyValue('--mat-focus-indicator-fallback-border-style').trim(),
      arrow: arrow ? getComputedStyle(arrow).color : null, arrowToken:style.getPropertyValue('--mat-sort-arrow-color').trim(),
    };
  };
  await settle();
  const accepted = {
    standalone: [MatSort,MatSortHeader].map(type=>type === MatSort ? getDebugNode(roots.legacy).injector.get(type) instanceof type : getDebugNode(header('legacy')).injector.get(type) instanceof type),
    module: getDebugNode(moduleHeader).injector.get(MatSortHeader) instanceof MatSortHeader,
    legacyId:getDebugNode(header('legacy')).injector.get(MatSortHeader).id,
    moduleId:getDebugNode(moduleHeader).injector.get(MatSortHeader).id,
    defaultIntl: getDebugNode(header('legacy')).injector.get(MatSortHeaderIntl) === getDebugNode(moduleHeader).injector.get(MatSortHeaderIntl),
    removedFactoryExports:['MAT_SORT_HEADER_INTL_PROVIDER','MAT_SORT_HEADER_INTL_PROVIDER_FACTORY'].filter(name=>name in sortApi),
    firstBody:roots.legacy.querySelector('tbody td').textContent.trim(),
    description:button('legacy').getAttribute('aria-describedby')?.split(' ').map(id=>document.getElementById(id)?.textContent).join(' '),
  };
  const baseline = Object.fromEntries(Object.keys(roots).map(key=>[key,rows(key)]));
  window.sortWitness = {
    focus: async key => {phase='focus:'+key;button(key).focus(); await settle(); return rows(key);},
    read: async key => {phase='read:'+key;await settle();return rows(key);},
    disable: async (value,key,label=key) => {phase=(value?'disable:':'enable:')+label;ngZone.run(()=>host.disabled.set(value)); await settle();return rows(key);},
    transfer: async key => {
      phase='transfer:'+key;
      const focusedBefore=rows(key).focused;
      document.getElementById('after').focus();
      await settle();
      return {focusedBefore,focused:rows(key).focused,destination:document.activeElement?.id};
    },
    finish: async () => {
      const events = structuredClone(host.events);
      phase='destroy';
      const sort=getDebugNode(roots.legacy).injector.get(MatSort);
      app.destroy();
      await Promise.resolve();
      const destroyed=component.hostView.destroyed;
      const registrationsAfterDestroy=sort.sortables.size;
      return {events,errors,keys,zoneLibraryPresent:typeof window.Zone!=='undefined',destroyed,registrationsAfterDestroy,detached:!roots.legacy.isConnected};
    },
  };
  Object.assign(window.observation,{ready:true,accepted,baseline});
} catch (error) {
  window.observation.error = String(error?.stack ?? error);
}
}
void observeSortCompanion();
