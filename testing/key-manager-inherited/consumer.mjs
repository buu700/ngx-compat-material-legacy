/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import 'zone.js';
import '@angular/compiler';
import {
  Component, Injector, NgZone, ViewChild, computed, inject, signal,
  provideZoneChangeDetection, provideZonelessChangeDetection,
} from '@angular/core';
import {getTestBed, TestBed} from '@angular/core/testing';
import {BrowserTestingModule, platformBrowserTesting} from '@angular/platform-browser/testing';
import {ActiveDescendantKeyManager, FocusKeyManager, ListKeyManager} from '@angular/cdk/a11y';
import {CdkListboxModule} from '@angular/cdk/listbox';
import {MatLegacyTabGroup, MatLegacyTabsModule} from '@ngx-compat/material-legacy/legacy-tabs';

const {id, mode} = Object.fromEntries(new URL(location.href).searchParams);
class Host {
  injector = inject(Injector);
  listboxIndex = signal(2);
  listboxDisabled = signal(false);
}
ViewChild(MatLegacyTabGroup)(Host.prototype, 'tabs');
Component({
  imports: [MatLegacyTabsModule, CdkListboxModule],
  template: `<mat-tab-group animationDuration="0ms">
    <mat-tab label="Alpha">Alpha pane</mat-tab>
    <mat-tab label="Beta">Beta pane</mat-tab>
    <mat-tab label="Gamma">Gamma pane</mat-tab>
  </mat-tab-group>
  <ul id="roving" cdkListbox [tabindex]="3">
    <li id="roving-first" [cdkOption]="1">First</li>
    <li id="roving-second" [cdkOption]="2" [tabindex]="listboxIndex()"
      [cdkOptionDisabled]="listboxDisabled()">Second</li>
  </ul>
  <ul id="descendant" cdkListbox [cdkListboxUseActiveDescendant]="true" [tabindex]="3">
    <li id="descendant-first" [cdkOption]="1">First</li>
    <li id="descendant-second" [cdkOption]="2" [tabindex]="listboxIndex()"
      [cdkOptionDisabled]="listboxDisabled()">Second</li>
  </ul>`,
})(Host);
getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
TestBed.configureTestingModule({providers: [
  mode === 'zoneless' ? provideZonelessChangeDetection() : provideZoneChangeDetection(),
]});

async function run() {
  const host = TestBed.createComponent(Host);
  const settle = async () => {
    host.detectChanges();
    await host.whenStable();
    host.detectChanges();
  };
  await settle();
  const injector = host.componentInstance.injector;
  window.keyManagerFixture = {
    settle,
    async configureListbox(index, disabled) {
      host.componentInstance.listboxIndex.set(index);
      host.componentInstance.listboxDisabled.set(disabled);
      await settle();
    },
    tabSelection: () => {
      const tabs = host.componentInstance.tabs;
      return tabs.selectedIndex;
    },
  };
  const focusLog = [];
  const styleLog = [];
  const option = label => ({
    getLabel: () => label,
    focus: origin => focusLog.push([label, origin ?? null]),
    setActiveStyles: () => styleLog.push(['active', label]),
    setInactiveStyles: () => styleLog.push(['inactive', label]),
  });
  const first = option('Alpha'), second = option('Beta'), third = option('Gamma');
  const options = signal([first, second, third]);
  const manager = new ListKeyManager(options, injector).withWrap().withTypeAhead();
  const ordinal = computed(() => manager.activeItemIndex);
  const changes = [];
  manager.change.subscribe(index => changes.push(index));
  const snapshot = target => ({index: target.activeItemIndex, label: target.activeItem?.getLabel() ?? null});
  await settle();
  const initial = {computed: ordinal(), ...snapshot(manager)};
  manager.setActiveItem(1);
  const selected = {computed: ordinal(), ...snapshot(manager)};
  options.set([second, first, third]);
  await settle();
  const reordered = {computed: ordinal(), ...snapshot(manager), events: [...changes]};
  manager.setLastItemActive();
  const last = {computed: ordinal(), ...snapshot(manager)};
  manager.setActiveItem(first);
  const byObject = {computed: ordinal(), ...snapshot(manager)};
  const events = [...changes];
  manager.destroy();
  options.set([third, second, first]);
  await settle();
  const afterDestroy = snapshot(manager);
  const typeaheadManager = new ListKeyManager(options, injector).withTypeAhead(0);
  const replacement = option('Delta');
  options.set([third, replacement, second]);
  await settle();
  typeaheadManager.onKeydown(new KeyboardEvent('keydown', {key: 'd', code: 'KeyD'}));
  await new Promise(resolve => setTimeout(resolve, 30));
  const typeahead = snapshot(typeaheadManager);
  typeaheadManager.destroy();
  let missingInjector = null;
  try { new ListKeyManager(options); } catch (reason) { missingInjector = String(reason); }
  const focus = new FocusKeyManager([first, second]).setFocusOrigin('keyboard');
  focus.setActiveItem(second);
  focus.setActiveItem(0);
  const focusResult = snapshot(focus);
  focus.destroy();
  const descendant = new ActiveDescendantKeyManager([first, second]);
  descendant.setActiveItem(second);
  descendant.setActiveItem(0);
  const descendantResult = snapshot(descendant);
  descendant.destroy();
  const a11y = TestBed.inject(NgZone);
  return {
    id, mode, activeZone: a11y.run(() => NgZone.isInAngularZone()),
    initial, selected, reordered, last, byObject, events, missingInjector, afterDestroy, typeahead,
    focusResult, focusLog, descendantResult, styleLog,
    packedTabLabels: Array.from(host.nativeElement.querySelectorAll('[role="tab"]'), tab => tab.textContent.trim()),
  };
}
run().then(result => window.keyManagerObservation = result,
  error => window.keyManagerObservation = {id, mode, error: String(error.stack || error)});
