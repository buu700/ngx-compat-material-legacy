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
  Component, ViewChild, inject, provideZoneChangeDetection, provideZonelessChangeDetection, signal,
} from '@angular/core';
import {getTestBed, TestBed} from '@angular/core/testing';
import {CdkConnectedOverlay, CdkOverlayOrigin, Overlay} from '@angular/cdk/overlay';
import {ComponentPortal} from '@angular/cdk/portal';
import {MATERIAL_ANIMATIONS} from '@angular/material/core';
import {BrowserTestingModule, platformBrowserTesting} from '@angular/platform-browser/testing';
import {MatLegacySelect, MatLegacySelectModule} from '@ngx-compat/material-legacy/legacy-select';

class OverlayContent {}
Component({selector: 'overlay-content', template: 'CDK Overlay'})(OverlayContent);

class Host {
  overlay = inject(Overlay);
  showPlacement = signal(false);
  showMargins = signal(false);
  margins = signal({top:15, start:10});
  marginOrigin = {x:-35, y:-25};
  marginPositions = [{originX:'start', originY:'bottom', overlayX:'start', overlayY:'top'}];
  useGlobalPlacement = fault === 'placement-parent';
  disableDeclarativePopover = fault === 'placement-directive-opt-out';
}
ViewChild(MatLegacySelect)(Host.prototype, 'select');
Component({
  imports: [MatLegacySelectModule, CdkConnectedOverlay, CdkOverlayOrigin],
  template: `
    <mat-select aria-label="Legacy select"><mat-option value="one">One</mat-option></mat-select>
    <button type="button" cdkOverlayOrigin #origin="cdkOverlayOrigin" id="placement-anchor"
      style="position:fixed;left:120px;top:140px;width:80px;height:25px">Placement origin</button>
    <section #parent id="placement-parent" style="position:fixed;left:24px;top:28px"></section>
    <ng-template cdkConnectedOverlay [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="showPlacement()"
      [cdkConnectedOverlayUsePopover]="disableDeclarativePopover ? null : useGlobalPlacement ? 'global' : {type:'parent', element:parent}">
      <span id="declarative-placement">Declarative placement</span>
    </ng-template>
    <div id="right-margin-anchor" style="position:fixed;right:20px;top:200px;width:25px;height:25px"></div>
    <ng-template cdkConnectedOverlay [cdkConnectedOverlayOrigin]="marginOrigin"
      [cdkConnectedOverlayPositions]="marginPositions" [cdkConnectedOverlayOpen]="showMargins()"
      [cdkConnectedOverlayWidth]="100" [cdkConnectedOverlayHeight]="80"
      [cdkConnectedOverlayViewportMargin]="margins()" [cdkConnectedOverlayUsePopover]="null"
      [cdkConnectedOverlayFlexibleDimensions]="false" [cdkConnectedOverlayPush]="true">
      <span id="declarative-margin-panel">Viewport margin</span>
    </ng-template>
  `,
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

function measureRect(element) {
  const {x,y,width,height} = element.getBoundingClientRect();
  return {x,y,width,height};
}

async function observeDirectInsertion(fixture, origin) {
  const frame = document.createElement('iframe');
  document.body.append(frame);
  const foreignDocument = frame.contentDocument;
  const foreignOrigin = foreignDocument.createElement('button');
  foreignDocument.body.append(foreignOrigin);
  const siblingStrategy = () => fixture.componentInstance.overlay.position().global()
    .centerHorizontally().centerVertically();
  const local = siblingStrategy();
  local.getPopoverInsertionPoint = () => origin;
  const foreign = siblingStrategy();
  const foreignElement = fault === 'placement-cross-realm-element' && !(foreignOrigin instanceof Element)
    ? null : foreignOrigin;
  foreign.getPopoverInsertionPoint = () => foreignElement;
  const container = document.querySelector(containerSelector);
  const observer = new MutationObserver(() => {});
  const observations = {};
  try {
    for (const [name, strategy, anchor] of [
      ['local', local, origin],
      ['foreign', foreign, foreignOrigin],
    ]) {
      observer.observe(container, {childList:true});
      const overlay = fixture.componentInstance.overlay.create({positionStrategy: strategy, usePopover:true});
      try {
        const {hostElement} = overlay;
        if (name === 'local' && fault === 'placement-transient-container') {
          container.appendChild(hostElement);
          origin.after(hostElement);
        }
        const containerAdditions = observer.takeRecords().flatMap(record => [...record.addedNodes]);
        observer.disconnect();
        const read = () => ({
          afterOrigin: anchor.nextElementSibling === hostElement,
          inOriginDocument: hostElement.ownerDocument === anchor.ownerDocument,
          popoverOpen: hostElement.matches(':popover-open'),
          inContainer: container.contains(hostElement),
        });
        overlay.attach(new ComponentPortal(OverlayContent));
        await paint();
        const before = read();
        overlay.detach();
        fixture.changeDetectorRef.markForCheck();
        fixture.detectChanges();
        await fixture.whenStable();
        await paint();
        const detached = !overlay.hasAttached() && hostElement.parentNode === null;
        overlay.attach(new ComponentPortal(OverlayContent));
        await paint();
        observations[name] = {
          before, detached, reattached:read(), visitedContainer:containerAdditions.includes(hostElement),
        };
      } finally {
        overlay.dispose();
      }
    }
    return {
      distinctRealm: !(foreignOrigin instanceof Element) && foreignOrigin.nodeType === 1,
      ...observations,
    };
  } finally {
    observer.disconnect();
    frame.remove();
  }
}

async function observeViewportMargins(fixture) {
  const host = fixture.componentInstance;
  const rightAnchor = fixture.nativeElement.querySelector('#right-margin-anchor');
  const builder = host.overlay.position();
  const sample = async (positionStrategy, direction, observe) => {
    const overlay = host.overlay.create({
      positionStrategy, direction, usePopover:false, width:100, height:80,
    });
    try {
      overlay.attach(new ComponentPortal(OverlayContent));
      await paint();
      return observe(overlay);
    } finally {
      overlay.dispose();
    }
  };
  const rightEdge = {};
  for (const direction of ['ltr', 'rtl']) {
    const edge = direction === 'ltr' ? 'end' : 'start';
    const strategy = builder.flexibleConnectedTo(rightAnchor).withFlexibleDimensions()
      .withPush(false).withViewportMargin(5)
      .withPositions([{originX:edge, originY:'top', overlayX:edge, overlayY:'bottom'}]);
    rightEdge[direction] = await sample(strategy, direction, ({hostElement,overlayElement}) => {
      if (fault === 'margin-double-counted-right') hostElement.style.right = '15px';
      return {hostRight:hostElement.style.right, rect:measureRect(overlayElement)};
    });
  }
  const rightAnchorRect = measureRect(rightAnchor);
  const marginInput = margin => fault === 'margin-scalar-only' ? 20 : margin;
  const position = (origin, margin, positions) => builder.flexibleConnectedTo(origin)
    .withFlexibleDimensions(false).withPush(true).withViewportMargin(marginInput(margin))
    .withPositions(positions);
  const offsets = {};
  for (const [name, margin] of Object.entries({both:{top:15,start:10}, start:{start:30}, scalar:20})) {
    offsets[name] = await sample(position(host.marginOrigin,margin,host.marginPositions), 'ltr',
      ({overlayElement}) => measureRect(overlayElement));
  }
  const opposite = await sample(position({x:innerWidth+45,y:innerHeight+35}, {bottom:11,end:17},
    [{originX:'end', originY:'top', overlayX:'end', overlayY:'bottom'}]), 'ltr',
    ({overlayElement}) => measureRect(overlayElement));
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    await paint();
  };
  const read = () => measureRect(document.getElementById('declarative-margin-panel').closest('.cdk-overlay-pane'));
  host.margins.set(marginInput({top:15,start:10}));
  host.showMargins.set(true);
  await settle();
  const first = read();
  host.showMargins.set(false);
  await settle();
  host.margins.set(marginInput({start:30}));
  host.showMargins.set(true);
  await settle();
  const reopened = read();
  host.showMargins.set(false);
  await settle();
  return {rightEdge,rightAnchorRect,offsets,opposite,directive:{first,reopened}};
}

async function observePlacement(fixture) {
  const host = fixture.componentInstance;
  const origin = fixture.nativeElement.querySelector('#placement-anchor');
  const parent = fixture.nativeElement.querySelector('#placement-parent');
  const detachedParent = document.createElement('section');
  const position = host.overlay.position();
  const global = () => position.global().centerHorizontally().centerVertically();
  const explicitGlobal = global();
  if (fault === 'placement-global-container') {
    explicitGlobal.getPopoverInsertionPoint = () => ({type:'parent', element:document.body});
  }
  const point = {x:252,y:180};
  const parentPlacement = {type:'parent', element:parent};
  const connected = (anchor, location) => position.flexibleConnectedTo(anchor)
    .withPopoverLocation(location)
    .withFlexibleDimensions(false)
    .withPositions([{originX:'start', originY:'bottom', overlayX:'start', overlayY:'top'}]);
  const cases = [
    ['default', global(), fault === 'placement-default' ? {usePopover:false} : {}],
    ['explicit', explicitGlobal, {usePopover:fault !== 'placement-service-opt-out'}],
    ['disabled', global(), {usePopover:false}],
    ['unpositioned', undefined, {usePopover:fault !== 'placement-structural-opt-out'}],
    ['inline', connected(origin, 'inline'), {}],
    ['point', connected(point, fault === 'placement-point' ? parentPlacement : 'inline'), {}],
    ['parent', connected(origin, host.useGlobalPlacement ? 'global' : parentPlacement), {}],
    ['detached', connected(origin, {type:'parent', element:detachedParent}), {}],
  ];
  const observed = {};
  for (const [name, positionStrategy, config] of cases) {
    const overlay = host.overlay.create({positionStrategy, width:72, height:36, ...config});
    try {
      overlay.attach(new ComponentPortal(OverlayContent));
      await paint();
      const {hostElement, overlayElement} = overlay;
      const readPlacement = () => ({
        configured: overlay.getConfig().usePopover,
        attached: overlay.hasAttached(),
        connected: hostElement.isConnected,
        popoverOpen: hostElement.matches(':popover-open'),
        inContainer: Boolean(hostElement.closest(containerSelector)),
        inBody: hostElement.parentElement === document.body,
        afterOrigin: origin.nextElementSibling === hostElement,
        inParent: hostElement.parentElement === parent,
        inDetachedParent: hostElement.parentElement === detachedParent,
        rect: measureRect(overlayElement),
        top: hostElement.style.top,
        left: hostElement.style.left,
        right: hostElement.style.right,
        bottom: hostElement.style.bottom,
      });
      const before = readPlacement();
      overlay.detach();
      fixture.changeDetectorRef.markForCheck();
      fixture.detectChanges();
      await fixture.whenStable();
      await paint();
      const detached = !overlay.hasAttached() && hostElement.parentElement === null;
      overlay.attach(new ComponentPortal(OverlayContent));
      await paint();
      observed[name] = {...before, detached, reattached:readPlacement()};
    } finally {
      overlay.dispose();
    }
  }

  host.showPlacement.set(true);
  fixture.detectChanges();
  await fixture.whenStable();
  await paint();
  const node = fixture.nativeElement.ownerDocument.getElementById('declarative-placement');
  const pane = node?.closest('.cdk-overlay-pane');
  const declarativeHost = pane?.closest('.cdk-overlay-popover');
  const declarative = {
    attached: Boolean(pane),
    opened: declarativeHost?.matches(':popover-open') ?? false,
    inParent: declarativeHost?.parentElement === parent,
    inContainer: Boolean(pane?.closest(containerSelector)),
  };
  host.showPlacement.set(false);
  fixture.detectChanges();
  await fixture.whenStable();
  return {
    observed, declarative, point, origin: measureRect(origin),
    insertion: await observeDirectInsertion(fixture, origin),
    margins: await observeViewportMargins(fixture),
    viewport:{width:innerWidth,height:innerHeight},
  };
}

async function observeInlineContainer(fixture) {
  const host = fixture.componentInstance;
  const anchor = fixture.nativeElement.querySelector('#placement-anchor');
  const container = document.querySelector(containerSelector);
  const original = container.getBoundingClientRect;
  const readContainer = () => ({
    inlineDisplay:container.style.display, computedDisplay:getComputedStyle(container).display,
    width:original.call(container).width,
  });
  const initial = readContainer();
  const measurements = [];
  container.getBoundingClientRect = function() {
    const inlineDisplay = this.style.display;
    if (fault === 'inline-hidden-measurement') this.style.display = '';
    try {
      const rect = original.call(this);
      measurements.push({
        display:getComputedStyle(this).display, width:rect.width, height:rect.height,
      });
      return rect;
    } finally {
      this.style.display = inlineDisplay;
    }
  };
  const position = host.overlay.position().flexibleConnectedTo(anchor)
    .withPopoverLocation('inline').withFlexibleDimensions(false)
    .withPositions([{originX:'start', originY:'bottom', overlayX:'start', overlayY:'top'}]);
  const overlay = host.overlay.create({positionStrategy:position, width:72, height:36});
  try {
    overlay.attach(new ComponentPortal(OverlayContent));
    await paint();
    const attach = measurements.splice(0);
    position.reapplyLastPosition();
    const reapply = measurements.splice(0);
    return {initial,attach,reapply,restored:readContainer(),
      anchor:measureRect(anchor), pane:measureRect(overlay.overlayElement),
      afterAnchor:anchor.nextElementSibling === overlay.hostElement && overlay.hostElement.matches(':popover-open')};
  } finally {
    overlay.dispose();
    delete container.getBoundingClientRect;
  }
}

async function observeZoomScrollBlock(fixture) {
  const host = fixture.componentInstance;
  const root = document.documentElement;
  const body = document.body;
  const content = document.createElement('div');
  const initialBodyMargin = body.style.margin;
  const previousZoom = [body.style.zoom,root.style.zoom];
  body.style.margin = '0';
  Object.assign(content.style, {width:innerWidth - 20 + 'px', height:'10px'});
  body.appendChild(content);
  const rows = {};
  try {
    for (const [name, element, zoom] of [
      ['normal',body,'100%'], ['bodyOut',body,'75%'], ['rootOut',root,'75%'],
      ['bodyIn',body,'200%'], ['rootIn',root,'200%'],
    ]) {
      element.style.zoom = zoom;
      const before = {
        zoom:getComputedStyle(element).zoom,
        bodyCanScroll:body.scrollWidth > innerWidth || body.scrollHeight > innerHeight,
        rootCanScroll:root.scrollWidth > innerWidth || root.scrollHeight > innerHeight,
      };
      const substitute = fault === 'scroll-block-body-measurement' && zoom === '75%';
      if (substitute) {
        Object.defineProperties(root, {
          scrollWidth:{configurable:true,get:() => body.scrollWidth},
          scrollHeight:{configurable:true,get:() => body.scrollHeight},
        });
      }
      const overlay = host.overlay.create({scrollStrategy:host.overlay.scrollStrategies.block(), usePopover:false});
      try {
        overlay.attach(new ComponentPortal(OverlayContent));
        const blocked = root.classList.contains('cdk-global-scrollblock');
        overlay.detach();
        await paint();
        rows[name] = {...before,blocked,cleared:!root.classList.contains('cdk-global-scrollblock')};
      } finally {
        overlay.dispose();
        if (substitute) {
          delete root.scrollWidth;
          delete root.scrollHeight;
        }
        element.style.zoom = '100%';
      }
    }
  } finally {
    [body.style.zoom,root.style.zoom] = previousZoom;
    body.style.margin = initialBodyMargin;
    content.remove();
  }
  return rows;
}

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
    const inlineContainer = await observeInlineContainer(fixture);
    const scrollZoom = await observeZoomScrollBlock(fixture);
    host.select.open();
    fixture.detectChanges();
    await fixture.whenStable();
    await paint();
    const panel = document.querySelector('.mat-select-panel');
    const outer = panel?.closest('.cdk-overlay-popover');
    const backdrop = outer?.querySelector('.cdk-overlay-transparent-backdrop');
    return {
      id, mode, fault, direct,
      inlineContainer, scrollZoom,
      placement: await observePlacement(fixture),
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
