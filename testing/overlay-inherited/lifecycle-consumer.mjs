/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import 'zone.js';
import '@angular/compiler';
import {
  ANIMATION_MODULE_TYPE, Component, DOCUMENT, ElementRef, Injector, NgZone, ViewChild, ViewContainerRef,
  effect, inject, signal, provideZoneChangeDetection, provideZonelessChangeDetection,
} from '@angular/core';
import {getTestBed, TestBed} from '@angular/core/testing';
import {BrowserTestingModule, platformBrowserTesting} from '@angular/platform-browser/testing';
import {CdkConnectedOverlay, Overlay, OverlayModule, createOverlayRef} from '@angular/cdk/overlay';
import {TemplatePortal} from '@angular/cdk/portal';
import {MatLegacySelect, MatLegacySelectModule} from '@ngx-compat/material-legacy/legacy-select';

const {mode,id,observer}=Object.fromEntries(new URL(location.href).searchParams);
class Host {
  overlay=inject(Overlay);
  view=inject(ViewContainerRef);
  injector=inject(Injector);
  connectedOpen=signal(false);
  connectedOrigin=signal(null);
  outsideEvents=[];
  connectedPositions=[];
  positions=[{originX:'start',originY:'bottom',overlayX:'start',overlayY:'top'}];
  observeOutside(event){
    this.outsideEvents.push(event.composedPath()[0].id);
  }
  observePosition(event){
    this.connectedPositions.push({zone:NgZone.isInAngularZone(),originX:event.connectionPair.originX});
  }
}
ViewChild('content',{static:true})(Host.prototype,'content');
ViewChild(MatLegacySelect,{static:true})(Host.prototype,'select');
ViewChild('cdkSource',{static:true})(Host.prototype,'sourceDirective');
ViewChild('source',{read:ElementRef,static:true})(Host.prototype,'sourceElement');
ViewChild(CdkConnectedOverlay,{static:true})(Host.prototype,'connected');
Component({
  imports:[OverlayModule,MatLegacySelectModule],
  template:`<ng-template #content><button class="portal-action">Confirm</button></ng-template>
    <mat-select aria-label="Example choice"><mat-option value="a">One</mat-option>
      <mat-option value="b">Two</mat-option></mat-select>
    <button id="connected-source" #source cdkOverlayOrigin #cdkSource="cdkOverlayOrigin">
      <span id="connected-source-child">Open</span></button>
    <button id="connected-outside">Other</button>
    <ng-template cdkConnectedOverlay [cdkConnectedOverlayOrigin]="connectedOrigin()"
      [cdkConnectedOverlayOpen]="connectedOpen()" [cdkConnectedOverlayUsePopover]="null"
      [cdkConnectedOverlayPositions]="positions" (overlayOutsideClick)="observeOutside($event)"
      (positionChange)="observePosition($event)">
      <button id="connected-inside">Inside</button>
    </ng-template>`,
})(Host);

getTestBed().initTestEnvironment(BrowserTestingModule,platformBrowserTesting());
TestBed.configureTestingModule({
 providers:[mode==='zoneful'?provideZoneChangeDetection():provideZonelessChangeDetection()],
});
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const dispatchClick=element=>element.dispatchEvent(new MouseEvent('click',{bubbles:true}));
const finish=element=>element.dispatchEvent(new Event('transitionend'));
const state=element=>({connected:element.isConnected,pointerEvents:element.style.pointerEvents});

async function run(){
 const fixture=TestBed.createComponent(Host);
 const host=fixture.componentInstance;
 const zone=TestBed.inject(NgZone);
 const attach=ref=>zone.run(()=>ref.attach(new TemplatePortal(host.content,host.view)));
 const settle=async()=>{fixture.detectChanges();await fixture.whenStable();await nextFrame();};
 await settle();
 let processPositions=0,disposeStrategy=0,firstDestroyed=0,secondDestroyed=0;
 const positionStrategy={
  attach(){},apply(){processPositions++;},detach(){},dispose(){disposeStrategy++;},
 };
 const pending=host.overlay.create({usePopover:false,positionStrategy});
 function trackAfterRender(handle,onDestroy){
  if(typeof handle?.destroy!=='function') throw Error('Overlay did not expose its scheduled render handle');
  const destroy=handle.destroy;
  handle.destroy=function(...args){onDestroy();return Reflect.apply(destroy,this,args);};
 }
 attach(pending);
 const firstHandle=pending._afterNextRenderRef;
 trackAfterRender(firstHandle,()=>firstDestroyed++);
 zone.run(()=>pending.detach());
 attach(pending);
 const secondHandle=pending._afterNextRenderRef;
 trackAfterRender(secondHandle,()=>secondDestroyed++);
 const reattached={changedHandle:firstHandle!==secondHandle,firstDestroyed,secondDestroyed,processPositions};
 zone.run(()=>pending.dispose());
 await settle();
 const disposed={firstDestroyed,secondDestroyed,processPositions,disposeStrategy};

 const ordinary=host.overlay.create({usePopover:false,panelClass:'ordinary-panel'});
 attach(ordinary);
 await settle();
 const ordinaryHost=ordinary.hostElement;
 const ordinaryPane=ordinary.overlayElement;
 zone.run(()=>ordinary.detach());
 await settle();
 const emptyDetaches={hostRemoved:!ordinaryHost.isConnected,classRemoved:!ordinaryPane.classList.contains('ordinary-panel')};
 ordinary.dispose();
 const measuredWidths = [];
 const geometryStrategy = {
   attach(ref) { this.overlay = ref; },
   apply() {
     const button = this.overlay.overlayElement.querySelector('.portal-action');
     measuredWidths.push(button?.getBoundingClientRect().width ?? null);
   },
   detach() {},
   dispose() {},
 };
 const positioned = host.overlay.create({usePopover:false, positionStrategy:geometryStrategy});
 const measuredBeforeRender = zone.run(() => {
   positioned.attach(new TemplatePortal(host.content,host.view));
   positioned.overlayElement.querySelector('.portal-action').style.width = '123px';
   return [...measuredWidths];
 });
 await settle();
 const measuredAfterRender = [...measuredWidths];
 positioned.dispose();

 const effectOpen = signal(false);
 let effectOverlay;
 const renderEffect = TestBed.runInInjectionContext(() => effect(() => {
   if (effectOpen()) {
     effectOverlay = host.overlay.create({usePopover:false, panelClass:'effect-overlay'});
     attach(effectOverlay);
   } else {
     effectOverlay?.detach();
   }
 }));
 let effectLifecycle;
 try {
   effectOpen.set(true);
   await settle();
   const overlayHost = effectOverlay.hostElement;
   const opened = effectOverlay.hasAttached() && overlayHost.isConnected;
   effectOpen.set(false);
   await settle();
   effectLifecycle = {
     opened, detached: !effectOverlay.hasAttached(), hostRemoved: !overlayHost.isConnected,
     classRemoved: !effectOverlay.overlayElement.classList.contains('effect-overlay'),
   };
 } finally {
   renderEffect.destroy();
   effectOverlay?.dispose();
 }
 const renderLifetime = {
   reattached, disposed, emptyDetaches, measuredBeforeRender, measuredAfterRender, effectLifecycle,
 };
 const a=host.overlay.create({hasBackdrop:true,usePopover:false});
 const b=host.overlay.create({hasBackdrop:true,usePopover:false});
 let aClicks=0,bClicks=0;
 a.backdropClick().subscribe(()=>aClicks++);
 b.backdropClick().subscribe(()=>bClicks++);
 attach(a);attach(b);
 await settle();
 const oldA=a.backdropElement,oldB=b.backdropElement;
 dispatchClick(oldA);dispatchClick(oldB);
 const firstClicks=[aClicks,bClicks];
 a.detach();b.detach();
 const leaving=[state(oldA),state(oldB)];
 attach(a);
 const newA=a.backdropElement;
 finish(oldA);
 dispatchClick(oldA);dispatchClick(newA);
 const whileBLeaving={oldA:state(oldA),oldB:state(oldB),newA:state(newA),aClicks,bClicks,sameA:oldA===newA};
 finish(oldB);
 const afterB={oldB:state(oldB),newA:state(newA),aAttached:a.hasAttached(),bAttached:b.hasAttached()};
 a.dispose();b.dispose();
 const afterDispose=[state(oldA),state(oldB),state(newA)];

 const pane=host.overlay.create({usePopover:false,panelClass:'observed-panel'});
 const detachPane=()=>zone.run(()=>{
  const originalObserver=window.MutationObserver;
  if(observer==='unavailable') window.MutationObserver=undefined;
  try {pane.detach();} finally {window.MutationObserver=originalObserver;}
 });
 attach(pane);
 await settle();
 const firstSentinel=document.createElement('span');
 firstSentinel.textContent='Leaving content';
 pane.overlayElement.append(firstSentinel);
 detachPane();
 await settle();
 const paneState=()=>({connected:pane.hostElement.isConnected,marked:pane.overlayElement.classList.contains('observed-panel'),attached:pane.hasAttached()});
 const retainedBeforeObserver=paneState();
 zone.runOutsideAngular(()=>firstSentinel.remove());
 await delay(0);
 const removedByObserver=paneState();

 attach(pane);
 await settle();
 const secondSentinel=document.createElement('span');
 pane.overlayElement.append(secondSentinel);
 detachPane();
 await settle();
 const retainedBeforeReattach=paneState();
 attach(pane);
 zone.runOutsideAngular(()=>secondSentinel.remove());
 await delay(0);
 const retainedNewAttachment={...paneState(),newContent:!!pane.overlayElement.querySelector('.portal-action')};
 pane.dispose();

 zone.run(()=>host.select.open());
 await settle();
 const panelBeforeClose=document.querySelector('[role="listbox"]');
 const selectOpen=host.select.panelOpen;
 zone.run(()=>host.select.close());
 await settle();
 const selectClosed=host.select.panelOpen===false;
 zone.run(()=>host.select.open());
 await settle();
 const panelAfterOpen=document.querySelector('[role="listbox"]');
 const selectReopened=host.select.panelOpen && !!panelAfterOpen && panelAfterOpen.textContent.includes('Two');
 zone.run(()=>host.select.close());
 await settle();
 const origins={
  directive:host.sourceDirective,elementRef:host.sourceElement,element:host.sourceElement.nativeElement,
  point:{x:20,y:20},
 };
 const connectedCases={};
 const clickTarget=id=>{
  const target=document.getElementById(id);
  target.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,composed:true}));
  dispatchClick(target);
 };
 for(const [name,origin] of Object.entries(origins)){
  host.connectedOrigin.set(origin);
  host.connectedOpen.set(true);
  await settle();
  host.outsideEvents.length=0;
  for(const id of ['connected-inside','connected-source','connected-source-child','connected-outside']) clickTarget(id);
  host.connectedPositions.length=0;
  let appliedInsideZone;
  zone.runOutsideAngular(()=>{
    appliedInsideZone=NgZone.isInAngularZone();
    const strategy=host.connected.overlayRef.getConfig().positionStrategy;
    strategy.withPositions([{originX:'end',originY:'bottom',overlayX:'end',overlayY:'top'}]);
    host.connected.overlayRef.updatePosition();
  });
  await settle();
  connectedCases[name]={clicks:[...host.outsideEvents],position:[...host.connectedPositions],appliedInsideZone};
  host.connectedOpen.set(false);
  await settle();
 }
 host.connectedOrigin.set(host.sourceDirective);
 await settle();
 const manualRef=host.connected.overlayRef;
 const manualId=manualRef.overlayElement.id;
 let attachEvents=0,detachEvents=0;
 host.connected.attach.subscribe(()=>attachEvents++);
 host.connected.detach.subscribe(()=>detachEvents++);
 const capture=()=>({open:host.connected.open,attached:manualRef.hasAttached(),
  showing:!!manualRef.overlayElement.querySelector('#connected-inside'),id:manualRef.overlayElement.id,
  attachEvents,detachEvents});
 const initialManual=capture();
 zone.run(()=>host.connected.attachOverlay());
 const firstManual=capture();
 zone.run(()=>host.connected.detachOverlay());
 await settle();
 const secondManual=capture();
 zone.run(()=>host.connected.detachOverlay());
 const repeatedDetach=capture();
 zone.run(()=>host.connected.attachOverlay());
 await settle();
 const reopenedManual=capture();
 const concurrent=[host.overlay.create({usePopover:false}),createOverlayRef(host.injector,{usePopover:false}),
  host.overlay.create({usePopover:false}),createOverlayRef(host.injector,{usePopover:false})];
 for(const ref of concurrent) attach(ref);
 await settle();
 const paneIds=[manualId,...concurrent.map(ref=>ref.overlayElement.id)];
 for(const ref of concurrent) ref.dispose();
 zone.run(()=>host.connected.detachOverlay());
 await settle();
 const resultManual={initialManual,firstManual,secondManual,repeatedDetach,reopenedManual,paneIds};
 const normal= createOverlayRef(host.injector,{usePopover:true});
 const normalPopover={supported:'showPopover' in document.body,configured:normal.getConfig().usePopover,
  manual:normal.hostElement.getAttribute('popover')};
 normal.dispose();
 const detachedDocument=document.implementation.createHTMLDocument('Detached document');
 detachedDocument.body.remove();
 const scopedInjector=Injector.create({parent:host.injector,providers:[{provide:DOCUMENT,useValue:detachedDocument}]});
 const fallback=createOverlayRef(scopedInjector,{usePopover:true});
 const withoutBody={bodyAbsent:detachedDocument.body===null,configured:fallback.getConfig().usePopover,
  manual:fallback.hostElement.getAttribute('popover'),managedContainer:fallback.hostElement.parentElement?.classList.contains('cdk-overlay-container')};
 fallback.dispose();
 scopedInjector.destroy();

 const backdropOptions={hasBackdrop:true,usePopover:false};
 const withMotion=host.overlay.create(backdropOptions),withoutMotion=host.overlay.create({...backdropOptions,disableAnimations:true});
 attach(withMotion);attach(withoutMotion);
 await settle();
 const firstBackdrop=withMotion.backdropElement,secondBackdrop=withoutMotion.backdropElement;
 const motionBefore=[firstBackdrop.classList.contains('cdk-overlay-backdrop-noop-animation'),
  secondBackdrop.classList.contains('cdk-overlay-backdrop-noop-animation')];
 withMotion.detach();withoutMotion.detach();
 const motionAfter=[state(firstBackdrop),state(secondBackdrop)];
 finish(firstBackdrop);
 const motionFinished=[state(firstBackdrop),state(secondBackdrop)];
 withMotion.dispose();withoutMotion.dispose();
 const noopInjector = Injector.create({
   providers:[{provide:ANIMATION_MODULE_TYPE, useValue:'NoopAnimations'}], parent:host.injector,
 });
 const inheritedNoop = createOverlayRef(noopInjector, backdropOptions);
 const explicitMotion = createOverlayRef(noopInjector, {...backdropOptions, disableAnimations:false});
 let scopeMotion;
 try {
   attach(inheritedNoop);
   attach(explicitMotion);
   await settle();
   const inheritedBackdrop = inheritedNoop.backdropElement;
   const explicitBackdrop = explicitMotion.backdropElement;
   inheritedNoop.detach();
   explicitMotion.detach();
   const leaving = [state(inheritedBackdrop), state(explicitBackdrop)];
   finish(explicitBackdrop);
   scopeMotion = {leaving, finished:[state(inheritedBackdrop), state(explicitBackdrop)]};
 } finally {
   inheritedNoop.dispose();
   explicitMotion.dispose();
   noopInjector.destroy();
 }
 const picker={normalPopover,withoutBody,motionBefore,motionAfter,motionFinished,scopeMotion};
 fixture.destroy();
 return {id,mode,observer,activeZone:zone.run(()=>NgZone.isInAngularZone()),
  renderLifetime,firstClicks,leaving,whileBLeaving,afterB,afterDispose,retainedBeforeObserver,removedByObserver,
  retainedBeforeReattach,retainedNewAttachment,connectedCases,resultManual,picker,select:{open:selectOpen,close:selectClosed,reopen:selectReopened,
    originalPanelDetached:!panelBeforeClose?.isConnected,afterDestroy:!panelAfterOpen?.isConnected}};
}
run().then(value=>window.overlayRemovalObservation=value,
 error=>window.overlayRemovalObservation={id,mode,error:String(error.stack||error)});
