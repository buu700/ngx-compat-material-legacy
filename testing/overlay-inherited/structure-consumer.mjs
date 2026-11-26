/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import 'zone.js';
import '@angular/compiler';
import {
  Component, ViewChild, inject, provideZoneChangeDetection, provideZonelessChangeDetection,
} from '@angular/core';
import {getTestBed, TestBed} from '@angular/core/testing';
import {Overlay} from '@angular/cdk/overlay';
import {ComponentPortal} from '@angular/cdk/portal';
import {MATERIAL_ANIMATIONS} from '@angular/material/core';
import {BrowserTestingModule, platformBrowserTesting} from '@angular/platform-browser/testing';
import {MatLegacySelect, MatLegacySelectModule} from '@ngx-compat/material-legacy/legacy-select';

class OverlayContent {}
Component({selector: 'overlay-content', template: 'CDK Overlay'})(OverlayContent);

class Host {
  overlay = inject(Overlay);
}
ViewChild(MatLegacySelect)(Host.prototype, 'select');
Component({
  imports: [MatLegacySelectModule],
  template: '<mat-select aria-label="Legacy select"><mat-option value="one">One</mat-option></mat-select>',
})(Host);

const parameters = new URLSearchParams(location.search);
const mode = parameters.get('mode');
const fault = parameters.get('fault');
const id = parameters.get('id');
const containerSelector = '.cdk-overlay-container';
const backdropProperties = ['touchAction', 'pointerEvents', 'transitionDuration', 'position'];
const popoverProperties = ['whiteSpace', 'lineHeight', 'textDecorationLine', 'color'];
const faultStyles = {
  'backdrop-duration': '.cdk-overlay-backdrop{transition-duration:0.4s!important}',
  'backdrop-touch': '.cdk-overlay-backdrop{touch-action:auto!important}',
  'native-backdrop': '.cdk-overlay-popover::backdrop{display:block!important}',
  'popover-resets': '.cdk-overlay-popover{white-space:nowrap!important;line-height:20px!important;' +
    'text-decoration:underline!important;color:rgb(11,13,17)!important}',
};

function readStyle(element, properties, pseudo = null) {
  const style = getComputedStyle(element, pseudo);
  return Object.fromEntries(properties.map(property => [property, style[property]]));
}

function layerRules() {
  return [...document.styleSheets].flatMap(sheet => [...sheet.cssRules]
    .map((rule, index) => ({sheet, rule, index}))
    .filter(({rule}) => rule.name === 'cdk-overlay'));
}

function flattenLayers(rules) {
  for (const {sheet, rule, index} of [...rules].reverse()) {
    const declarations = Array.from(rule.cssRules, child => child.cssText);
    sheet.deleteRule(index);
    for (const declaration of declarations.reverse()) {
      sheet.insertRule(declaration, index);
    }
  }
}

const paint = () => new Promise(resolve => requestAnimationFrame(resolve));

async function observe() {
  getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting(), {
    teardown: {destroyAfterEach: true},
  });
  TestBed.configureTestingModule({
    providers: [
      {provide: MATERIAL_ANIMATIONS, useValue: {animationsDisabled: true}},
      mode === 'zoneful' ? provideZoneChangeDetection() : provideZonelessChangeDetection(),
    ],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.autoDetectChanges();
  await fixture.whenStable();
  const host = fixture.componentInstance;
  Object.assign(document.body.style, {
    whiteSpace: 'nowrap',
    lineHeight: '64px',
    color: 'rgb(23,45,67)',
    textDecoration: 'underline',
  });
  const override = document.createElement('style');
  override.textContent = [
    containerSelector + '{z-index:73}',
    '.cdk-overlay-pane{z-index:79}',
    '.cdk-overlay-dark-backdrop{background-color:rgb(29,53,71)}',
  ].join('');
  const faultStyle = document.createElement('style');
  faultStyle.textContent = faultStyles[fault] ?? '';
  document.head.append(faultStyle);
  const direct = [];
  try {
    for (const usePopover of [false, true]) {
      const overlay = host.overlay.create({hasBackdrop: true, usePopover, disableAnimations: false});
      try {
        overlay.attach(new ComponentPortal(OverlayContent));
        await paint();
        const {overlayElement: pane, backdropElement: backdrop, hostElement: outer} = overlay;
        const container = document.querySelector(containerSelector);
        const layers = layerRules();
        const selectors = layers.flatMap(({rule}) => [...rule.cssRules].map(child => child.selectorText));
        if (fault === 'flat-layer') {
          flattenLayers(layers);
        }
        const before = {
          container: readStyle(container, ['position', 'pointerEvents', 'zIndex']),
          pane: readStyle(pane, ['pointerEvents', 'zIndex']),
          backdrop: readStyle(backdrop, [...backdropProperties, 'backgroundColor']),
          nativeBackdropDisplay: readStyle(outer, ['display'], '::backdrop').display,
          popoverOpen: outer.matches(':popover-open'),
          popover: readStyle(outer, popoverProperties),
          backdropInHost: outer.contains(backdrop),
        };
        document.head.prepend(override);
        const overridden = {
          container: readStyle(container, ['zIndex']).zIndex,
          pane: readStyle(pane, ['zIndex']).zIndex,
          backdrop: readStyle(backdrop, ['backgroundColor']).backgroundColor,
        };
        direct.push({usePopover, before, overridden, selectors, flattened: fault === 'flat-layer' && layers.length > 0});
      } finally {
        override.remove();
        overlay.dispose();
      }
    }
    host.select.open();
    fixture.detectChanges();
    await fixture.whenStable();
    await paint();
    const panel = document.querySelector('.mat-select-panel');
    const outer = panel?.closest('.cdk-overlay-popover');
    const backdrop = outer?.querySelector('.cdk-overlay-transparent-backdrop');
    return {
      id, mode, fault, direct,
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      legacySelect: {
        panel: Boolean(panel),
        popoverOpen: outer?.matches(':popover-open') ?? false,
        popover: outer ? readStyle(outer, popoverProperties) : null,
        nativeBackdropDisplay: outer ? readStyle(outer, ['display'], '::backdrop').display : null,
        backdrop: backdrop ? readStyle(backdrop, backdropProperties) : null,
      },
    };
  } finally {
    host.select.close();
    fixture.destroy();
    faultStyle.remove();
  }
}

observe().then(result => {
  window.structureObservation = result;
}, error => {
  window.structureObservation = {id, error: String(error.stack ?? error)};
});
