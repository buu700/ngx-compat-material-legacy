/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Directive,
  ElementRef,
  ErrorHandler,
  inject,
  Input,
  Provider,
  EnvironmentProviders,
} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {MatFormFieldControl} from '@angular/material/form-field';
import {MatLegacyFormFieldModule} from '@ngx-compat/material-legacy/legacy-form-field';
import {MatLegacyInputModule} from '@ngx-compat/material-legacy/legacy-input';
import {MatLegacySelectModule} from '@ngx-compat/material-legacy/legacy-select';
import {Subject} from 'rxjs';

const errors: string[] = [];
/** State emissions seen from each live control, by its ID. */
const emissions = new Map<string, number>();
let silentId = 0;

/** A control which never emits on its own, so only the swap can update the field. */
@Directive({
  selector: '[silent]',
  providers: [{provide: MatFormFieldControl, useExisting: SilentControl}],
  host: {'[id]': 'id'},
})
export class SilentControl implements MatFormFieldControl<string> {
  @Input({alias: 'silent'}) value: string | null = '';
  @Input() placeholder = '';
  @Input() required = false;
  readonly stateChanges = new Subject<void>();
  readonly id = `silent-${silentId++}`;
  readonly ngControl = null;
  readonly focused = false;
  readonly disabled = false;
  readonly errorState = false;
  readonly controlType = 'silent';
  private _element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  get empty() {
    return !this.value;
  }
  get shouldLabelFloat() {
    return !this.empty;
  }
  constructor() {
    emissions.set(this.id, 0);
    this.stateChanges.subscribe(() => emissions.set(this.id, emissions.get(this.id)! + 1));
    live = this;
  }
  setDescribedByIds(ids: string[]) {
    this._element.setAttribute('aria-describedby', ids.join(' '));
  }
  onContainerClick() {}
}
let live: SilentControl;

@Component({
  selector: 'lab-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatLegacyFormFieldModule, MatLegacyInputModule, MatLegacySelectModule, SilentControl],
  template: `
    <mat-form-field id="input-legacy" appearance="legacy">
      <mat-label>Label</mat-label>
      @if (second) {
        <input class="control" matInput value="filled" required>
      } @else {
        <input class="control" matInput>
      }
      <mat-hint>Hint</mat-hint>
    </mat-form-field>
    <mat-form-field id="input-outline" appearance="outline">
      <mat-label>Label</mat-label>
      @if (second) {
        <input class="control" matInput value="filled" required>
      } @else {
        <input class="control" matInput>
      }
      <mat-hint>Hint</mat-hint>
    </mat-form-field>
    <mat-form-field id="input-textarea" appearance="fill">
      <mat-label>Label</mat-label>
      @if (second) {
        <textarea class="control" matInput required value="filled"></textarea>
      } @else {
        <input class="control" matInput>
      }
      <mat-hint>Hint</mat-hint>
    </mat-form-field>
    <mat-form-field id="input-select" appearance="legacy">
      <mat-label>Label</mat-label>
      @if (second) {
        <mat-select class="control" required></mat-select>
      } @else {
        <input class="control" matInput>
      }
      <mat-hint>Hint</mat-hint>
    </mat-form-field>
    <mat-form-field id="input-placeholder" appearance="legacy">
      @if (second) {
        <input class="control" matInput placeholder="Second" value="filled" required>
      } @else {
        <input class="control" matInput placeholder="First">
      }
      <mat-hint>Hint</mat-hint>
    </mat-form-field>
    <mat-form-field id="silent" appearance="standard">
      <mat-label>Label</mat-label>
      @if (second) {
        <div class="control" silent="filled" [required]="true"></div>
      } @else {
        <div class="control" silent=""></div>
      }
      <mat-hint>Hint</mat-hint>
    </mat-form-field>
    <mat-form-field id="silent-no-label" appearance="legacy">
      @if (second) {
        <div class="control" silent="filled"></div>
      } @else {
        <div class="control" silent="" placeholder="First"></div>
      }
      <mat-hint>Hint</mat-hint>
    </mat-form-field>
  `,
})
export class LabRoot {
  second = false;
  checks = 0;
  private _cdr = inject(ChangeDetectorRef);
  private _app = inject(ApplicationRef);

  ngDoCheck() {
    this.checks++;
  }

  constructor() {
    (window as any).lab = {
      errors,
      emissions: () => Object.fromEntries(emissions),
      checks: () => this.checks,
      /**
       * Replaces every control in one synchronous application tick. An explicit tick is needed
       * because a real zone defers its own while a new control has pending microtasks.
       */
      swap: (second: boolean) => {
        this.second = second;
        this._cdr.markForCheck();
        this._app.tick();
      },
      /** Changes the last silent control's value and emits a state change. */
      emit: (value: string) => {
        live.value = value;
        live.stateChanges.next();
        this._app.tick();
        return live.id;
      },
    };
  }
}

export function start(providers: (Provider | EnvironmentProviders)[]) {
  bootstrapApplication(LabRoot, {
    providers: [
      ...providers,
      {
        provide: ErrorHandler,
        useValue: {handleError: (error: unknown) => errors.push(String(error))},
      },
    ],
  }).then(
    () => ((window as any).labReady = true),
    error => ((window as any).labFailed = String(error?.stack || error)),
  );
}
