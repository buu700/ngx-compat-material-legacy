/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import 'zone.js';
import '@angular/compiler';
import {Component, NgZone, QueryList, provideZoneChangeDetection, provideZonelessChangeDetection, signal} from '@angular/core';
import {getTestBed, TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {BrowserTestingModule, platformBrowserTesting} from '@angular/platform-browser/testing';
import {CdkTreeModule} from '@angular/cdk/tree';
import {TreeKeyManager} from '@angular/cdk/a11y';
import {MatTreeModule} from '@angular/material/tree';
import {MatLegacyButton, MatLegacyButtonModule} from '@ngx-compat/material-legacy/legacy-button';
import {Subject} from 'rxjs';

const {id, mode} = Object.fromEntries(new URL(location.href).searchParams);
const flat = (key, label, level = 0, expandable = false) => ({key, label, level, expandable});
const nested = (key, label, children = []) => ({key, label, children});
class TreeHost {
  show = signal(true);
  cdk = signal([]);
  material = signal([]);
  activations = [];
  level = node => node.level;
  children = node => node.children;
  key = node => node.key;
  trackBy = (_, node) => node.key;
  activate(family, node) {
    this.activations.push({family, key: node.key});
  }
}
Component({
  imports: [CdkTreeModule, MatTreeModule, MatLegacyButtonModule],
  template: `@if (show()) {
    <button mat-button id="outside">Before CDK Tree</button>
    <cdk-tree id="cdk-tree" [dataSource]="cdk()" [levelAccessor]="level" [expansionKey]="key" [trackBy]="trackBy">
      <cdk-tree-node *cdkTreeNodeDef="let node" [isExpandable]="node.expandable" [attr.data-node]="node.key"
        (activation)="activate('cdk', $event)">{{node.label}}</cdk-tree-node>
    </cdk-tree>
    <button mat-button id="between">Before Material Tree</button>
    <mat-tree id="material-tree" [dataSource]="material()" [childrenAccessor]="children" [expansionKey]="key" [trackBy]="trackBy">
      <mat-tree-node *matTreeNodeDef="let node" [isExpandable]="node.children.length > 0" [attr.data-node]="node.key"
        (activation)="activate('material', $event)">{{node.label}}</mat-tree-node>
    </mat-tree>
    <button id="after">After both trees</button>
  }`,
})(TreeHost);

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
TestBed.configureTestingModule({
  providers: [mode === 'zoneful' ? provideZoneChangeDetection() : provideZonelessChangeDetection()],
});
const find = id => document.getElementById(id);
const snapshot = family => ({
  active: document.activeElement?.getAttribute('data-node') || document.activeElement?.id || null,
  nodes: [...find(family + '-tree').querySelectorAll('[role="treeitem"]')].map(node => ({
    key: node.getAttribute('data-node'),
    tabIndex: node.tabIndex,
    level: node.getAttribute('aria-level'),
    expanded: node.getAttribute('aria-expanded'),
  })),
});

function managerItem(id, {focusable = true, isDisabled = false} = {}) {
  const calls = [];
  const item = {
    id, isDisabled, isExpanded: false, calls,
    activate() {}, expand() {}, collapse() {},
    getParent: () => null,
    getChildren: () => [],
    focus: () => calls.push('focus'),
    unfocus: () => calls.push('unfocus'),
  };
  if (focusable) item.makeFocusable = () => calls.push('makeFocusable');
  return item;
}

function observeKeyManagerInputs() {
  const arrayCases = [true, false].map(focusable => {
    const item = managerItem('array', {focusable});
    const manager = new TreeKeyManager([item], {});
    const output = {id: manager.getActiveItem().id, index: manager.getActiveItemIndex(), calls: item.calls};
    manager.destroy();
    return output;
  });
  const list = new QueryList();
  const subject = new Subject();
  const asyncCases = [
    {type: 'query-list', source: list, update: items => {list.reset(items); list.notifyOnChanges();}},
    {type: 'observable', source: subject, update: items => subject.next(items)},
  ].map(({type, source, update}) => {
    const manager = new TreeKeyManager(source, {});
    const active = () => manager.getActiveItem()?.id ?? null;
    const disabled = managerItem('disabled', {isDisabled: true});
    const first = managerItem('first');
    const replacement = managerItem('replacement');
    update([disabled, first]);
    const initial = {id: active(), index: manager.getActiveItemIndex(), calls: [...first.calls]};
    update([first, disabled]);
    const retained = {id: active(), index: manager.getActiveItemIndex(), calls: [...first.calls]};
    update([]);
    const cleared = active();
    update([replacement]);
    const after = {id: active(), index: manager.getActiveItemIndex(), calls: replacement.calls};
    manager.destroy();
    return {type, initial, retained, cleared, after, disabledCalls: disabled.calls};
  });
  subject.complete();
  list.destroy();
  return {arrayCases, asyncCases};
}

async function run() {
  const fixture = TestBed.createComponent(TreeHost);
  const host = fixture.componentInstance;
  const zone = TestBed.inject(NgZone);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await settle();
  find('outside').focus();
  host.cdk.set([flat('c-alpha','Alpha',0,true),flat('c-child','Child',1),flat('c-beta','Beta')]);
  host.material.set([nested('m-alpha','Alpha',[nested('m-child','Child')]),nested('m-beta','Beta')]);
  await settle();
  const legacyOpeners = fixture.debugElement.queryAll(By.directive(MatLegacyButton)).map(element => ({
    id: element.nativeElement.id,
    component: element.injector.get(MatLegacyButton) instanceof MatLegacyButton,
  }));
  window.treeFocusFixture = {
    snapshot,
    settle,
    activations: () => [...host.activations],
    close: async () => {
      host.show.set(false);
      try {
        await settle();
        return {trees: document.querySelectorAll('[role="tree"]').length, opener: !!find('outside')};
      } finally {
        fixture.destroy();
      }
    },
    replace: async family => {
      if (family === 'cdk') host.cdk.set([flat('c-gamma','Gamma'),flat('c-delta','Delta')]);
      else if (family === 'material') host.material.set([nested('m-gamma','Gamma'),nested('m-delta','Delta')]);
      else throw Error('Unknown tree fixture');
      await settle();
      return snapshot(family);
    },
  };
  return {
    id, mode, activeZone: zone.run(() => NgZone.isInAngularZone()),
    legacyOpeners, cdk: snapshot('cdk'), material: snapshot('material'),
    manager: observeKeyManagerInputs(),
  };
}
run().then(row => window.treeFocusObservation = row,
  error => window.treeFocusObservation = {id, mode, error: String(error.stack || error)});
