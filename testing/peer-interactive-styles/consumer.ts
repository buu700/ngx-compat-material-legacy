/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import 'zone.js';
import {Component, ErrorHandler, provideZoneChangeDetection, provideZonelessChangeDetection, signal} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatListModule} from '@angular/material/list';
import {MatRadioModule} from '@angular/material/radio';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {MatSortModule} from '@angular/material/sort';
import {MatLegacyInputModule} from '@ngx-compat/material-legacy/legacy-input';
import {MatLegacyRadioModule} from '@ngx-compat/material-legacy/legacy-radio';
import {MatLegacySlideToggleModule} from '@ngx-compat/material-legacy/legacy-slide-toggle';

const errors: string[] = [];
const wheelType = signal<'number' | 'text'>('number');
const wheelInputsVisible = signal(true);
class Capture implements ErrorHandler {
  handleError(error: unknown) { errors.push(String(error)); }
}

@Component({
  selector: 'lab-root',
  imports: [MatFormFieldModule, MatInputModule, MatListModule, MatRadioModule, MatSlideToggleModule, MatSortModule],
  template: `
    <section id="current">
      <mat-radio-button id="current-radio">Named radio</mat-radio-button>
      <mat-radio-button id="current-radio-empty" aria-label="Current radio without label text"></mat-radio-button>
      <mat-selection-list [multiple]="false" aria-label="List with decorative radio">
        <mat-list-option id="current-option">Decorative radio</mat-list-option>
      </mat-selection-list>
      <mat-slide-toggle id="current-toggle">Named switch</mat-slide-toggle>
      <mat-slide-toggle id="current-toggle-empty" aria-label="Current switch without label text"></mat-slide-toggle>
      <mat-slide-toggle id="compact-toggle">Compact switch</mat-slide-toggle>
      <mat-form-field appearance="outline" id="current-field">
        <mat-label>Search phrase</mat-label><input matInput type="search" value="filled">
      </mat-form-field>
      @if (wheelInputsVisible()) {
        <input id="wheel-peer" matInput [type]="wheelType()" value="10" aria-label="Peer number">
      }
      @for (group of sortGroups; track group) {
        <section [id]="'sort-' + group" matSort>
          <button type="button">Before sort header</button>
          <table><thead><tr><th mat-sort-header="column">Column</th></tr></thead></table>
        </section>
      }
    </section>
  `,
})
class CurrentProbes {
  readonly wheelInputsVisible = wheelInputsVisible;
  readonly wheelType = wheelType;
  readonly sortGroups = ['plain', 'legacy-strong', 'peer-strong', 'mixed-strong'];
}

@Component({
  selector: 'legacy-probes',
  imports: [MatLegacyInputModule, MatLegacyRadioModule, MatLegacySlideToggleModule],
  template: `
    <section id="legacy">
      <mat-radio-button id="legacy-radio">Named radio</mat-radio-button>
      <mat-radio-button id="legacy-radio-empty" aria-label="Legacy radio without label text"></mat-radio-button>
      <mat-slide-toggle id="legacy-toggle">Named switch</mat-slide-toggle>
      <mat-slide-toggle id="legacy-toggle-empty" aria-label="Legacy switch without label text"></mat-slide-toggle>
      @if (wheelInputsVisible()) {
        <input id="wheel-legacy" matInput [type]="wheelType()" value="10" aria-label="Legacy number">
      }
    </section>
  `,
})
class LegacyProbes {
  readonly wheelInputsVisible = wheelInputsVisible;
  readonly wheelType = wheelType;
}

@Component({
  selector: 'style-probes',
  imports: [CurrentProbes, LegacyProbes],
  template: `
    <label id="outside-label" aria-hidden="true"></label><lab-root></lab-root><legacy-probes></legacy-probes>
    @if (wheelInputsVisible()) {
      <input id="wheel-plain" [type]="wheelType()" value="10" aria-label="Native number">
    }
  `,
})
class ProbeApp {
  readonly wheelInputsVisible = wheelInputsVisible;
  readonly wheelType = wheelType;
}

const mode = new URL(location.href).searchParams.get('mode') ??
  document.documentElement.dataset['mode'];
bootstrapApplication(ProbeApp, {providers: [
  mode === 'zoneful' ? provideZoneChangeDetection() : provideZonelessChangeDetection(),
  {provide: ErrorHandler, useClass: Capture},
]}).then(app => {
  Object.assign(window, {styleFixture: {
    mode, errors,
    wheelType: (type: 'number' | 'text') => wheelType.set(type),
    removeWheelInputs: () => wheelInputsVisible.set(false),
    destroy: () => app.destroy(),
  }});
}).catch(error => Object.assign(window, {styleFixture: {mode, errors:[String(error)]}}));
