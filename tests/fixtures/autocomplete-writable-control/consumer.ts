import '@angular/compiler';
import {
  Component,
  Directive,
  forwardRef,
  provideZonelessChangeDetection,
  signal,
  ViewChild,
  type WritableSignal,
} from '@angular/core';
import {bootstrapApplication, type BootstrapContext} from '@angular/platform-browser';
import {provideServerRendering, renderApplication} from '@angular/platform-server';
import {
  MatLegacyAutocompleteModule,
  MatLegacyAutocompleteTrigger,
} from '@ngx-compat/material-legacy/legacy-autocomplete';
import {
  MatLegacyFormFieldControl,
  MatLegacyFormFieldModule,
} from '@ngx-compat/material-legacy/legacy-form-field';
import {MatLegacyInputModule} from '@ngx-compat/material-legacy/legacy-input';
import {Subject} from 'rxjs';

@Directive({
  selector: 'input[signalValue]',
  providers: [{
    provide: MatLegacyFormFieldControl,
    useExisting: forwardRef(() => SignalValue),
  }],
  host: {'[id]': 'id', '[value]': 'value()'},
})
class SignalValue extends MatLegacyFormFieldControl<WritableSignal<string>> {
  override readonly id = 'signal-input';
  readonly placeholder = '';
  override readonly stateChanges = new Subject<void>();
  override readonly value = signal('initial');
  override setDescribedByIds(_ids: string[]): void {}
  override onContainerClick(_event: MouseEvent): void {}
}

@Component({
  selector: 'app-root',
  imports: [
    MatLegacyAutocompleteModule,
    MatLegacyFormFieldModule,
    MatLegacyInputModule,
    SignalValue,
  ],
  template: `
    <mat-form-field>
      <mat-label>Signal value</mat-label>
      <input signalValue [matAutocomplete]="options" #signalTrigger="matAutocompleteTrigger">
    </mat-form-field>
    <mat-form-field>
      <mat-label>Classic value</mat-label>
      <input matInput id="classic-input" [matAutocomplete]="options"
        #classicTrigger="matAutocompleteTrigger">
    </mat-form-field>
    <input id="bare-input" [matAutocomplete]="options" #bareTrigger="matAutocompleteTrigger">
    <mat-autocomplete #options="matAutocomplete"></mat-autocomplete>
  `,
})
class Consumer {
  @ViewChild(SignalValue, {static: true}) private control!: SignalValue;
  @ViewChild('signalTrigger', {static: true}) private signalTrigger!: MatLegacyAutocompleteTrigger;
  @ViewChild('classicTrigger', {static: true}) private classicTrigger!: MatLegacyAutocompleteTrigger;
  @ViewChild('bareTrigger', {static: true}) private bareTrigger!: MatLegacyAutocompleteTrigger;

  async writeValues(): Promise<void> {
    const initialSignal = this.control.value;
    this.signalTrigger.writeValue('signal-updated');
    this.classicTrigger.writeValue('classic-updated');
    this.bareTrigger.writeValue('bare-updated');
    await Promise.resolve();

    if (this.control.value !== initialSignal || initialSignal() !== 'signal-updated') {
      throw new Error('Legacy autocomplete replaced the control signal or missed its value');
    }
  }
}

const html = await renderApplication(
  async (context: BootstrapContext) => {
    const app = await bootstrapApplication(Consumer, {
      providers: [provideZonelessChangeDetection(), provideServerRendering()],
    }, context);
    await (app.components[0].instance as Consumer).writeValues();
    return app;
  },
  {document: '<!doctype html><html><body><app-root></app-root></body></html>'},
);

for (const [id, value] of [
  ['signal-input', 'signal-updated'],
  ['classic-input', 'classic-updated'],
  ['bare-input', 'bare-updated'],
]) {
  const input = html.match(new RegExp('<input[^>]*\\bid="' + id + '"[^>]*>'))?.[0];
  if (!input?.includes('value="' + value + '"')) {
    throw new Error('Wrong rendered autocomplete value for ' + id);
  }
}
console.log('Writable signal, classic input, and bare input passed');
