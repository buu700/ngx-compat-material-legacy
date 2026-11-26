/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT-style license in LICENSE.
 */
import 'zone.js';
import '@angular/compiler';
import {
  Component, Directive, ErrorHandler, NgZone, forwardRef, getDebugNode,
  provideZoneChangeDetection, provideZonelessChangeDetection, signal,
} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MAT_INPUT_CONFIG, MAT_INPUT_VALUE_ACCESSOR, MatInput} from '@angular/material/input';
import {MatLegacyFormFieldModule} from '@ngx-compat/material-legacy/legacy-form-field';
import {
  MAT_LEGACY_INPUT_VALUE_ACCESSOR, MatLegacyInput, MatLegacyInputModule,
} from '@ngx-compat/material-legacy/legacy-input';

class SignalAccessor {
  value = signal('initial');
}
Directive({
  selector:'[signalAccessor]',
  providers:[{provide:MAT_INPUT_VALUE_ACCESSOR, useExisting:forwardRef(() => SignalAccessor)}],
})(SignalAccessor);

const template = generation => `
  <mat-form-field>
    <mat-label>${generation} signal value</mat-label>
    <input matInput signalAccessor data-kind="signal">
  </mat-form-field>
  <mat-form-field>
    <mat-label>${generation} plain value</mat-label>
    <input matInput value="plain" data-kind="plain">
  </mat-form-field>
  <mat-form-field>
    <mat-label>${generation} explicit ID</mat-label>
    <input matInput id="${generation}-explicit-input" data-kind="explicit">
  </mat-form-field>`;

class LegacyInputs {}
Component({
  selector:'legacy-inputs', imports:[MatLegacyInputModule, MatLegacyFormFieldModule, SignalAccessor],
  template:template('legacy'),
})(LegacyInputs);
class PeerInputs {}
Component({
  selector:'peer-inputs', imports:[MatInput, MatFormFieldModule, SignalAccessor],
  template:template('peer'),
})(PeerInputs);
class InputFixture {}
Component({
  selector:'packed-input-fixture', imports:[LegacyInputs, PeerInputs],
  template:'<legacy-inputs/><peer-inputs/>',
})(InputFixture);

const {id,mode} = Object.fromEntries(new URL(location.href).searchParams);
const errors = [];
const recordError = reason => errors.push(String(reason?.stack ?? reason));
window.addEventListener('error', event => recordError(event.error ?? event.message));
window.addEventListener('unhandledrejection', event => recordError(event.reason));

function identity(element, type) {
  const label = element.closest('mat-form-field').querySelector('label');
  const directive = getDebugNode(element).injector.get(type);
  return {id:element.id, directiveId:directive.id, labelFor:label?.htmlFor ?? null,
    exactLabelTarget:label?.control === element, exactDocumentTarget:document.getElementById(element.id) === element,
    matchingIds:[...document.querySelectorAll('[id]')].filter(candidate=>candidate.id === element.id).length};
}

async function observe() {
  const app = await bootstrapApplication(InputFixture, {providers:[
    mode === 'zoneful' ? provideZoneChangeDetection() : provideZonelessChangeDetection(),
    {provide:MAT_INPUT_CONFIG, useValue:{disabledInteractive:false}},
    {provide:ErrorHandler, useValue:{handleError:recordError}},
  ]});
  try {
    await app.whenStable();
    const zone = app.injector.get(NgZone);
    const scopes = [
      {name:'legacy', type:MatLegacyInput},
      {name:'peer', type:MatInput},
    ];
    const found = scopes.map(scope => {
      const root = document.querySelector(scope.name + '-inputs');
      const byKind = kind => root.querySelector('[data-kind="' + kind + '"]');
      const input = byKind('signal'), plain = byKind('plain'), explicit = byKind('explicit');
      const injector = getDebugNode(input).injector;
      return {...scope,input,plain,explicit,directive:injector.get(scope.type),accessor:injector.get(SignalAccessor)};
    });
    const identities = Object.fromEntries(found.map(({name,type,input,plain,explicit}) => [name,{
      signal:identity(input,type), plain:identity(plain,type), explicit:identity(explicit,type),
    }]));
    const legacy = found[0], peer = found[1];
    const savedId = peer.input.id;
    peer.input.id = legacy.input.id;
    const duplicate = {legacy:identity(legacy.input,legacy.type), peer:identity(peer.input,peer.type)};
    peer.input.id = savedId;

    const signals = [];
    for (const {name,type,input,plain,directive,accessor} of found) {
      const initial = directive.value;
      let externalNotifications = 0;
      const changes = directive.stateChanges.subscribe(() => externalNotifications++);
      zone.run(() => accessor.value.set('external'));
      await app.whenStable();
      const afterExternal = directive.value;
      const externalCount = externalNotifications;
      zone.run(() => directive.value = 'assigned');
      await app.whenStable();
      changes.unsubscribe();
      const assigned = {directive:directive.value, signal:accessor.value()};

      // A native DOM assignment bypasses the writable accessor and is observable as a control.
      input.value = 'dom-only';
      const independent = {native:input.value, directive:directive.value, signal:accessor.value()};
      const plainDirective = getDebugNode(plain).injector.get(type);
      plainDirective.value = 'plain-assigned';
      await app.whenStable();
      signals.push({name,initial,afterExternal,externalCount,assigned,independent,
        plainNative:plain.value, plainDirective:plainDirective.value});
    }
    const result = {id,mode,activeZone:zone.run(() => NgZone.isInAngularZone()),
      tokenShared:MAT_LEGACY_INPUT_VALUE_ACCESSOR === MAT_INPUT_VALUE_ACCESSOR,
      identities,duplicate,signals};
    app.destroy();
    return {...result,errors,cleaned:!document.querySelector('legacy-inputs, peer-inputs')};
  } catch (error) {
    app.destroy();
    throw error;
  }
}
observe().then(
  value => window.inputObservation = value,
  error => window.inputObservation = {id,error:String(error?.stack ?? error)},
);
