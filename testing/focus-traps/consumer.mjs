/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import 'zone.js';
import '@angular/compiler';
import {
  Component, NgZone, inject, signal, provideZoneChangeDetection, provideZonelessChangeDetection,
} from '@angular/core';
import {getTestBed, TestBed} from '@angular/core/testing';
import {BrowserTestingModule, platformBrowserTesting} from '@angular/platform-browser/testing';
import {FormsModule} from '@angular/forms';
import {A11yModule, CdkTrapFocus, ConfigurableFocusTrapFactory, FocusTrapFactory} from '@angular/cdk/a11y';
import {Dialog, DialogModule} from '@angular/cdk/dialog';
import {MATERIAL_ANIMATIONS} from '@angular/material/core';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {MatRadioModule} from '@angular/material/radio';
import {MatLegacyDialog, MatLegacyDialogModule} from '@ngx-compat/material-legacy/legacy-dialog';
import {MatLegacyRadioModule} from '@ngx-compat/material-legacy/legacy-radio';

const {id, mode} = Object.fromEntries(new URL(location.href).searchParams);
class DialogContent {
  choice = 'beta';
}
Component({
  imports: [FormsModule, MatLegacyRadioModule],
  template: `<mat-radio-group [(ngModel)]="choice">
    <mat-radio-button id="radio-alpha" value="alpha">Alpha</mat-radio-button>
    <mat-radio-button id="radio-beta" value="beta">Beta</mat-radio-button>
  </mat-radio-group><button id="dialog-last">Done</button>`,
})(DialogContent);

class NativeDialogContent {
  choice = 'beta';
}
Component({
  imports: [FormsModule, MatRadioModule],
  template: `<mat-radio-group [(ngModel)]="choice">
    <mat-radio-button id="native-alpha" value="alpha">Alpha</mat-radio-button>
    <mat-radio-button id="native-beta" value="beta">Beta</mat-radio-button>
  </mat-radio-group><button id="native-last">Done</button>`,
})(NativeDialogContent);

class CdkDialogContent {}
Component({
  template: `<button id="cdk-first">First</button><button id="cdk-last">Last</button>`,
})(CdkDialogContent);

class EmptyDialogContent {}
Component({template: '<p>Empty focus trap content</p>'})(EmptyDialogContent);

class InertDialogContent {}
Component({
  template: `<section inert><button id="inert-first">Skipped first</button></section>
    <button id="usable-first">First</button><button id="usable-last">Last</button>
    <section inert><button id="inert-last">Skipped last</button></section>`,
})(InertDialogContent);

class Host {
  factory = inject(FocusTrapFactory);
  configurable = inject(ConfigurableFocusTrapFactory);
  dialog = inject(MatLegacyDialog);
  nativeDialog = inject(MatDialog);
  cdkDialog = inject(Dialog);
  capture = signal(false);
  coercionVisible = signal(true);
  enabledValue = signal(false);
  captureValue = signal(false);
}
Component({
  imports: [A11yModule, DialogModule, MatDialogModule, MatLegacyDialogModule],
  template: `<button id="trigger">Open dialog</button>
    @if (coercionVisible()) {
      <div id="coercion-context">
        <section id="coercion-region" [cdkTrapFocus]="enabledValue()" [cdkTrapFocusAutoCapture]="captureValue()">
          <button id="coercion-first">First</button><button id="coercion-last">Last</button>
        </section>
        <section id="coercion-static" cdkTrapFocus cdkTrapFocusAutoCapture="false">
          <button id="static-first">Static input</button>
        </section>
      </div>
    }
    <section id="factory-trap"><button id="factory-first">First</button><button id="factory-last">Last</button></section>
    <section id="configurable-trap"><button id="configurable-first">First</button><button id="configurable-last">Last</button></section>
    <section id="empty-focusable-trap" tabindex="-1"><p>Focusable root</p></section>
    <section id="empty-unfocusable-trap"><p>Unfocusable root</p></section>
    @if (capture()) {
      <section id="directive-trap" cdkTrapFocus [cdkTrapFocusAutoCapture]="true">
        <button id="capture-first">First</button><button id="capture-last">Last</button>
      </section>
    }`,
})(Host);

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());
TestBed.configureTestingModule({
  providers: [
    {provide: MATERIAL_ANIMATIONS, useValue: {animationsDisabled: true}},
    mode === 'zoneful' ? provideZoneChangeDetection() : provideZonelessChangeDetection(),
  ],
});
const find = id => document.getElementById(id);
const active = () => document.activeElement?.closest('mat-radio-button')?.id || document.activeElement?.id || null;
const anchors = area => area.querySelectorAll('.cdk-focus-trap-anchor').length;

async function run() {
  const fixture = TestBed.createComponent(Host);
  const host = fixture.componentInstance;
  const zone = TestBed.inject(NgZone);
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await settle();
  const directiveAt = id => fixture.debugElement.query(element => element.nativeElement === find(id))
    .injector.get(CdkTrapFocus);
  const staticTrap = directiveAt('coercion-static');
  const staticInputs = {enabled: staticTrap.enabled, autoCapture: staticTrap.autoCapture};
  const dynamicTrap = directiveAt('coercion-region');
  const inputs = [];
  const sample = [
    ['null', null], ['undefined', undefined], ['false', false], ['string-false', 'false'],
    ['attribute-present', ''], ['true', true], ['string-true', 'true'],
    ['capitalized-false', 'False'], ['string-zero', '0'], ['numeric-zero', 0],
  ];
  for (const [value, input] of sample) {
    host.enabledValue.set(input);
    host.captureValue.set(input);
    await settle();
    inputs.push({value, enabled: dynamicTrap.enabled, autoCapture: dynamicTrap.autoCapture,
      active: active(), anchorTabIndices: [...find('coercion-context').querySelectorAll('.cdk-focus-trap-anchor')]
        .slice(0,2).map(anchor => anchor.tabIndex)});
  }
  host.coercionVisible.set(false);
  await settle();
  async function observeFactory(name, service) {
    find('trigger').focus();
    const section = find(name + '-trap');
    const trap = service.create(section);
    let done = false;
    const ready = trap.focusInitialElementWhenReady().then(value => {
      done = true;
      return value;
    });
    await Promise.resolve();
    const before = {resolved: done, active: active()};
    await settle();
    const resolved = await ready;
    const after = {resolved, active: active(), attached: trap.hasAttached(), anchors: anchors(section.parentElement)};
    let outside;
    if (name === 'configurable') {
      find(name + '-last').focus();
      find('trigger').focus();
      await new Promise(resolve => setTimeout(resolve, 0));
      await settle();
      outside = active();
    }
    trap.destroy();
    const removed = anchors(section.parentElement) === 0;
    return {before, after, outside, removed};
  }
  const factory = await observeFactory('factory', host.factory);
  const configurable = await observeFactory('configurable', host.configurable);

  function focusTrapAnchors(root) {
    const sentinels = [root.previousElementSibling, root.nextElementSibling];
    const focused = sentinels.map(anchor => {
      if (!anchor?.classList.contains('cdk-focus-trap-anchor')) return 'missing';
      anchor.focus();
      if (document.activeElement === root) return 'root';
      return document.activeElement === anchor ? 'anchor' : 'other';
    });
    return {sentinels, focused};
  }

  function observeEmptyTrap(name) {
    find('trigger').focus();
    const root = find(name);
    const trap = host.factory.create(root);
    const {sentinels, focused} = focusTrapAnchors(root);
    trap.destroy();
    return {focused, removed: sentinels.every(anchor => !anchor.isConnected)};
  }

  const emptyFocusable = observeEmptyTrap('empty-focusable-trap');
  const emptyUnfocusable = observeEmptyTrap('empty-unfocusable-trap');

  find('trigger').focus();
  host.capture.set(true);
  await settle();
  const directive = {active: active(), anchors: anchors(fixture.nativeElement)};
  host.capture.set(false);
  await settle();
  const removedDirective = {active: active(), anchors: anchors(fixture.nativeElement)};

  async function bounded(promise, label) {
    let timer;
    try {
      return await Promise.race([
        promise,
        new Promise((_, reject) => timer = setTimeout(() => reject(new Error(label)), 2500)),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }
  find('trigger').focus();
  const empty = zone.run(() => host.dialog.open(EmptyDialogContent,
    {id: 'empty-legacy-dialog', autoFocus: 'first-tabbable', restoreFocus: true}));
  const emptyOpened = new Promise(resolve => empty.afterOpened().subscribe(resolve));
  await settle();
  await bounded(emptyOpened, 'Empty Legacy Dialog did not emit afterOpened');
  const emptyPanel = find('empty-legacy-dialog');
  const {sentinels, focused} = focusTrapAnchors(emptyPanel);
  const emptyClosed = new Promise(resolve => empty.afterClosed().subscribe(resolve));
  zone.run(() => empty.close());
  await settle();
  await bounded(emptyClosed, 'Empty Legacy Dialog did not emit afterClosed');
  const emptyDialog = {
    focused,
    panelRemoved: !emptyPanel.isConnected,
    anchorsRemoved: sentinels.every(anchor => !anchor.isConnected),
    restored: active(),
  };

  const nativeFocus = () => ({
    active: active(),
    checked: ['native-alpha', 'native-beta'].map(id => find(id).querySelector('input').checked),
    tabIndices: ['native-alpha', 'native-beta'].map(id => find(id).querySelector('input').tabIndex),
  });
  find('trigger').focus();
  const native = zone.run(() => host.nativeDialog.open(NativeDialogContent,
    {autoFocus: 'first-tabbable', restoreFocus: true}));
  const nativeOpened = new Promise(resolve => native.afterOpened().subscribe(() => resolve(nativeFocus())));
  await settle();
  const nativeAfterOpened = await bounded(nativeOpened, 'Native Material Dialog did not emit afterOpened');
  const nativeSettled = nativeFocus();
  const nativeClosed = new Promise(resolve => native.afterClosed().subscribe(resolve));
  zone.run(() => native.close());
  await settle();
  await bounded(nativeClosed, 'Native Material Dialog did not emit afterClosed');
  const nativeRestored = {active: active(), anchors: anchors(document)};

  find('trigger').focus();
  const cdk = zone.run(() => host.cdkDialog.open(CdkDialogContent,
    {autoFocus: 'first-tabbable', restoreFocus: true}));
  await settle();
  const cdkOpened = {active: active(), anchors: anchors(find('cdk-first').closest('cdk-dialog-container').parentElement)};
  const cdkClosed = new Promise(resolve => cdk.closed.subscribe(resolve));
  zone.run(() => cdk.close());
  await settle();
  await bounded(cdkClosed, 'CDK Dialog did not emit closed');
  const cdkRestored = {active: active(), anchors: anchors(document)};

  find('trigger').focus();
  const dialog = zone.run(() => host.dialog.open(DialogContent, {autoFocus: 'first-tabbable', restoreFocus: true}));
  const panel = find('dialog-last').closest('mat-dialog-container');
  const dialogFocus = () => ({
    active: active(),
    anchors: anchors(panel.parentElement),
    radio: ['radio-alpha', 'radio-beta'].map(id => {
      const input = find(id).querySelector('input');
      return {checked: input.checked, tabIndex: input.tabIndex};
    }),
  });
  const opened = new Promise(resolve => dialog.afterOpened().subscribe(() => resolve(dialogFocus())));
  await settle();
  const dialogAfterTestBedStable = dialogFocus();
  const dialogAfterOpened = await bounded(opened, 'Legacy Dialog did not emit afterOpened');
  let currentDialog = dialog;
  let currentPanel = panel;
  window.focusTrapFixture = {
    active,
    openInert: async () => {
      find('trigger').focus();
      currentDialog = zone.run(() => host.dialog.open(InertDialogContent,
        {autoFocus: 'first-tabbable', restoreFocus: true}));
      currentPanel = find('usable-first').closest('mat-dialog-container');
      const opened = new Promise(resolve => currentDialog.afterOpened().subscribe(resolve));
      await settle();
      await bounded(opened, 'Inert-content Dialog did not emit afterOpened');
      return {active: active(), anchors: anchors(currentPanel.parentElement)};
    },
    close: async () => {
      const closed = new Promise(resolve => currentDialog.afterClosed().subscribe(() => resolve(true)));
      zone.run(() => currentDialog.close());
      await settle();
      return {closed: await closed, active: active(), panelPresent: currentPanel.isConnected, anchors: anchors(document)};
    },
  };
  return {
    id, mode, activeZone: zone.run(() => NgZone.isInAngularZone()),
    staticInputs, inputs,
    factory, configurable, directive, removedDirective, emptyFocusable, emptyUnfocusable, emptyDialog,
    nativeAfterOpened, nativeSettled, nativeRestored, cdkOpened, cdkRestored,
    dialogAfterTestBedStable, dialogAfterOpened,
  };
}
run().then(result => window.focusTrapObservation = result,
  error => window.focusTrapObservation = {id, mode, error: String(error.stack || error)});
