/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import 'zone.js';
import '@angular/compiler';
import {
  ApplicationRef, Component, Directive, ElementRef, EnvironmentInjector, InjectionToken,
  Input, NgZone, ViewChild, ViewContainerRef, createComponent, createEnvironmentInjector, inject, inputBinding,
  provideZoneChangeDetection, provideZonelessChangeDetection,
} from '@angular/core';
import {getTestBed, TestBed} from '@angular/core/testing';
import {BrowserTestingModule, platformBrowserTesting} from '@angular/platform-browser/testing';
import {CdkPortal, CdkPortalOutlet, ComponentPortal, DomPortalOutlet} from '@angular/cdk/portal';
import {MatLegacyDialog, MatLegacyDialogModule} from '@ngx-compat/material-legacy/legacy-dialog';
import {MatLegacySnackBarModule} from '@ngx-compat/material-legacy/legacy-snack-bar';
import {MATERIAL_ANIMATIONS} from '@angular/material/core';

const token = new InjectionToken('Portal child environment');
class PortalContent {
  flavor = 'default';
  context = inject(token, {optional: true});
}
Input()(PortalContent.prototype, 'flavor');
Component({selector: 'portal-content', template: '{{context}}:{{flavor}}'})(PortalContent);

class PortalHighlight {
  constructor() {
    inject(ElementRef).nativeElement.setAttribute('data-highlighted', 'true');
  }
}
Directive({selector: 'portal-content'})(PortalHighlight);

class ChildComponent {}
Component({selector: 'child-context', template: ''})(ChildComponent);

class Host {
  dialog = inject(MatLegacyDialog);
}
ViewChild(CdkPortalOutlet)(Host.prototype, 'outlet');
ViewChild(CdkPortal)(Host.prototype, 'templatePortal');
ViewChild('portalAnchor', {read: ViewContainerRef})(Host.prototype, 'portalAnchor');
Component({
  imports: [CdkPortal, CdkPortalOutlet, MatLegacyDialogModule, MatLegacySnackBarModule],
  template: '<ng-template cdkPortal><span id="standalone-content">Standalone template</span></ng-template>'
    + '<section id="template-outlet" cdkPortalOutlet></section>'
    + '<ng-template #portalAnchor></ng-template><section id="dom-outlet"></section>',
})(Host);

const parameters = new URL(location.href).searchParams;
const {mode, fault, id} = Object.fromEntries(parameters);
const zoneless = mode === 'zoneless';
getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting(), {
  teardown: {destroyAfterEach: true},
});
TestBed.configureTestingModule({providers: [
  {provide: token, useValue: 'application'},
  {provide: MATERIAL_ANIMATIONS, useValue: {animationsDisabled: true}},
  zoneless ? provideZonelessChangeDetection() : provideZoneChangeDetection(),
]});

async function run() {
  const host = TestBed.createComponent(Host);
  host.detectChanges();
  const app = TestBed.inject(ApplicationRef);
  const cdkOutlet = host.componentInstance.outlet;
  const domElement = host.nativeElement.querySelector('#dom-outlet');
  const domOutlet = new DomPortalOutlet(domElement, app, app.injector);
  const childEnvironment = createEnvironmentInjector([
    {provide: token, useValue: 'child'},
  ], TestBed.inject(EnvironmentInjector), 'Portal child');
  const child = createComponent(ChildComponent, {environmentInjector: childEnvironment});
  const body = component => component.location.nativeElement.textContent.trim();
  const highlighted = component => component.location.nativeElement.hasAttribute('data-highlighted');
  const observations = {
    id,
    mode,
    fault: fault ?? null,
    activeZone: TestBed.inject(NgZone).run(() => NgZone.isInAngularZone()),
  };
  try {
    const template = host.componentInstance.templatePortal;
    observations.initialRefIsNull = cdkOutlet.attachedRef === null;
    observations.initial = [cdkOutlet.hasAttached(), cdkOutlet.attachedRef, domOutlet.hasAttached(), template.isAttached];
    const templateRef = template.attach(cdkOutlet);
    host.detectChanges();
    observations.template = [template.isAttached, cdkOutlet.hasAttached(),
      host.nativeElement.querySelector('#standalone-content')?.textContent.trim()];
    cdkOutlet.detach();
    observations.templateDetached = [template.isAttached, cdkOutlet.hasAttached(), templateRef.destroyed];

    const outlets = [
      {name: 'declarative', outlet: cdkOutlet, anchor: null},
      {name: 'dom', outlet: domOutlet, anchor: null},
      {name: 'domWithAnchor', outlet: domOutlet, anchor: host.componentInstance.portalAnchor},
    ];
    for (const {name, outlet, anchor} of outlets) {
      let flavor = 'pepperoni';
      const injector = fault === 'no-child-environment' ? null : child.injector;
      const bindings = fault === 'no-binding' ? undefined : [inputBinding('flavor', () => flavor)];
      const directives = fault === 'no-directive' ? undefined : [PortalHighlight];
      const portal = new ComponentPortal(PortalContent, anchor, injector, null, bindings, directives);
      const ref = portal.attach(outlet);
      ref.changeDetectorRef.detectChanges();
      observations[name] = {
        attached: [portal.isAttached, outlet.hasAttached()],
        first: body(ref),
        environment: ref.instance.context,
        highlighted: highlighted(ref),
        mounted: (outlet === domOutlet ? domElement : host.nativeElement).contains(ref.location.nativeElement),
      };
      flavor = 'cheese';
      ref.changeDetectorRef.detectChanges();
      observations[name].second = body(ref);
      portal.detach();
      observations[name].detached = [portal.isAttached, outlet.hasAttached(), ref.hostView.destroyed];
    }

    const appRef = new ComponentPortal(PortalContent).attach(domOutlet);
    appRef.changeDetectorRef.detectChanges();
    observations.applicationFallback = [appRef.instance.context, body(appRef)];
    domOutlet.dispose();
    observations.disposed = [domOutlet.hasAttached(), appRef.hostView.destroyed, domElement.isConnected];

    const dialog = host.componentInstance.dialog.open(PortalContent, {autoFocus: false, restoreFocus: false});
    dialog.componentRef.changeDetectorRef.detectChanges();
    const dialogNode = dialog.componentRef.location.nativeElement;
    observations.ownedDialog = [!!dialogNode.closest('mat-dialog-container'), body(dialog.componentRef)];
    let closed = false;
    dialog.afterClosed().subscribe(() => closed = true);
    dialog.close();
    for(let index=0; index<100 && dialogNode.isConnected; index++) {
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
    observations.ownedDialogDestroyed = !dialogNode.isConnected;
    observations.dialogClosedSignal = closed;
    return observations;
  } finally {
    if (domOutlet.hasAttached()) domOutlet.dispose();
    child.destroy();
    childEnvironment.destroy();
    host.destroy();
  }
}
run().then(
  result => window.portalObservation = result,
  error => window.portalObservation = {id, mode, fault: fault ?? null, error: String(error.stack || error)},
);
