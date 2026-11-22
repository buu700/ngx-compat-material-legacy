import {Component, forwardRef, input, computed, signal, provideZonelessChangeDetection} from "@angular/core";
import {bootstrapApplication, type BootstrapContext} from '@angular/platform-browser';
import {provideServerRendering, renderApplication} from '@angular/platform-server';
import {MatLegacyFormFieldControl, MatLegacyFormFieldModule} from
  '@ngx-compat/material-legacy/legacy-form-field';
import {MatLegacyInputModule} from '@ngx-compat/material-legacy/legacy-input';

@Component({
  selector: 'signal-control',
  template: '<input [id]="id" [attr.aria-describedby]="description()">',
  providers: [{provide: MatLegacyFormFieldControl, useExisting: forwardRef(() => SignalControl)}],
})
class SignalControl extends MatLegacyFormFieldControl<string> {
  private static next = 0;
  readonly active = input(false);
  override readonly id = 'control-' + SignalControl.next++;
  override readonly focused = computed(() => this.active());
  override readonly empty = computed(() => !this.active());
  override readonly required = computed(() => this.active());
  override readonly errorState = computed(() => this.active());
  override readonly disabled = signal(false);
  override readonly autofilled = computed(() => this.active());
  override readonly shouldLabelFloat = computed(() => this.active());
  override readonly userAriaDescribedBy = computed(() => this.active() ? 'user-error' : 'user-hint');
  protected readonly description = signal('');
  override setDescribedByIds(ids: string[]): void { this.description.set(ids.join(' ')); }
  override onContainerClick(_event: MouseEvent): void {}
}

const lateState = signal(false);

@Component({
  selector: 'app-root',
  imports: [MatLegacyFormFieldModule, MatLegacyInputModule, SignalControl],
  template: `
    <mat-form-field id="inactive">
      <mat-label>Inactive</mat-label><signal-control />
      <mat-hint id="inactive-hint">Inactive hint</mat-hint>
      <mat-error id="inactive-error">Inactive error</mat-error>
    </mat-form-field>
    <mat-form-field id="active">
      <mat-label>Active</mat-label><signal-control [active]="true" />
      <mat-hint id="active-hint">Active hint</mat-hint>
      <mat-error id="active-error">Active error</mat-error>
    </mat-form-field>
    <mat-form-field id="updated">
      <mat-label>Updated</mat-label><signal-control [active]="lateState()" />
      <mat-hint id="updated-hint">Updated hint</mat-hint>
      <mat-error id="updated-error">Updated error</mat-error>
    </mat-form-field>
    <mat-form-field id="classic" appearance="legacy">
      <mat-label>Classic</mat-label><input matInput required>
      <mat-hint id="classic-hint">Classic hint</mat-hint>
    </mat-form-field>
  `,
})
class Consumer { protected readonly lateState = lateState; }

const result = await renderApplication(
  (context: BootstrapContext) => bootstrapApplication(Consumer, {
    providers: [provideZonelessChangeDetection(), provideServerRendering()],
  }, context).then(app => {
    lateState.set(true);
    return app;
  }),
  {document: '<!doctype html><html><body><app-root></app-root></body></html>'},
);
console.log(result);
