/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
import '@angular/compiler';
import {SelectionModel, UniqueSelectionDispatcher} from '@angular/cdk/collections';
import {
  Component, getDebugNode, provideZoneChangeDetection, provideZonelessChangeDetection,
  type ProviderToken,
} from '@angular/core';
import {getTestBed, TestBed} from '@angular/core/testing';
import {BrowserTestingModule, platformBrowserTesting} from '@angular/platform-browser/testing';
import {MatLegacyChipsModule, MatLegacyChipList} from '@ngx-compat/material-legacy/legacy-chips';
import {MatLegacyFormFieldModule} from '@ngx-compat/material-legacy/legacy-form-field';
import {MatLegacyListModule, MatLegacySelectionList} from '@ngx-compat/material-legacy/legacy-list';
import {MatLegacyRadioModule, MatLegacyRadioButton} from '@ngx-compat/material-legacy/legacy-radio';
import {MatLegacySelectModule, MatLegacySelect} from '@ngx-compat/material-legacy/legacy-select';

@Component({
  imports: [
    MatLegacyRadioModule, MatLegacyListModule, MatLegacyChipsModule,
    MatLegacySelectModule, MatLegacyFormFieldModule,
  ],
  template: `
    <mat-radio-button id="first" data-test="first" name="shared" value="a">A</mat-radio-button>
    <mat-radio-button id="second" data-test="second" name="shared" value="b">B</mat-radio-button>
    <mat-radio-button id="third" data-test="third" name="different" value="c">C</mat-radio-button>

    <mat-selection-list data-test="list">
      <mat-list-option data-test="list-a" value="a">A</mat-list-option>
      <mat-list-option data-test="list-b" value="b">B</mat-list-option>
      <mat-list-option data-test="list-c" value="c" disabled>C</mat-list-option>
    </mat-selection-list>

    <mat-chip-list data-test="chips" [multiple]="true">
      <mat-chip value="a">A</mat-chip><mat-chip value="b">B</mat-chip><mat-chip value="c">C</mat-chip>
    </mat-chip-list>

    <mat-form-field>
      <mat-label>Selections</mat-label>
      <mat-select data-test="select" multiple>
        <mat-option value="a">A</mat-option>
        <mat-option value="b">B</mat-option>
        <mat-option value="c">C</mat-option>
      </mat-select>
    </mat-form-field>
  `,
})
class CollectionsFixture {}

function observeModel() {
  const first = {id: 1};
  const second = {id: 2};
  const models = {
    comparator: new SelectionModel(true, [first, second], true, (a, b) => a.id === b.id),
    identity: new SelectionModel(true, [first, second]),
  };
  const initial = models.comparator.selected.map(item => item.id);
  const events: {added: number[]; removed: number[]}[] = [];
  models.comparator.changed.subscribe(({added, removed}) => {
    events.push({added: added.map(item => item.id), removed: removed.map(item => item.id)});
  });
  const same = models.comparator.setSelection({id: 1}, {id: 2});
  const sameReps = models.comparator.selected[0] === first && models.comparator.selected[1] === second;
  const identityReplacement = models.identity.setSelection({id: 1}, {id: 2});
  const identityReplaced = models.identity.selected.every(item => item !== first && item !== second);
  const replacement = models.comparator.setSelection({id: 2}, {id: 3});
  const beforeBulk = models.comparator.selected.map(item => item.id);
  const bulk = [
    models.comparator.bulk.select([{id: 2}, {id: 4}]),
    models.comparator.bulk.select([{id: 2}, {id: 4}]),
    models.comparator.bulk.setSelection([{id: 4}, {id: 5}]),
    models.comparator.bulk.deselect([{id: 4}, {id: 9}]),
    models.comparator.bulk.deselect([{id: 9}]),
  ] satisfies boolean[];

  const single = new SelectionModel<number>();
  const initiallyEmpty = single.isEmpty() && !single.hasValue();
  const booleanReturns = [
    single.select(1), single.select(1), single.toggle(1), single.clear(),
    single.setSelection(2), single.deselect(2),
  ] satisfies boolean[];
  let invalidSingle = '';
  try {
    single.bulk.select([1, 2]);
  } catch (error) {
    invalidSingle = String(error);
  }
  return {
    initial, initiallyEmpty, same, sameReps, identityReplacement, identityReplaced, replacement,
    beforeBulk, bulk, final: models.comparator.selected.map(item => item.id), events,
    booleanReturns, emptyAfterInvalidSingle: single.isEmpty(), invalidSingle,
  };
}

async function observeConsumers(mode: string) {
  const errors: string[] = [];
  const errorListener = (event: ErrorEvent) => errors.push(event.message);
  const rejectionListener = (event: PromiseRejectionEvent) => errors.push(String(event.reason));
  window.addEventListener('error', errorListener);
  window.addEventListener('unhandledrejection', rejectionListener);
  TestBed.configureTestingModule({
    providers: [mode === 'zoneless' ? provideZonelessChangeDetection() : provideZoneChangeDetection()],
  });
  const dispatcher = TestBed.inject(UniqueSelectionDispatcher);
  const deliveries: string[][] = [];
  const unregister = dispatcher.listen((id, name) => deliveries.push([id, name]));
  const fixture = TestBed.createComponent(CollectionsFixture);
  const stabilize = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    fixture.checkNoChanges();
  };
  const host = fixture.nativeElement as HTMLElement;
  const find = (key: string, descendant = '') => {
    const element = host.querySelector<HTMLElement>('[data-test="' + key + '"]' + descendant);
    if (!element) throw new Error('Missing fixture element ' + key + descendant);
    return element;
  };
  const injectFrom = <T>(key: string, token: ProviderToken<T>) =>
    getDebugNode(find(key))!.injector.get(token);
  try {
    await stabilize();
    const radioNames = ['first', 'second', 'third'];
    const radios = radioNames.map(name => injectFrom(name, MatLegacyRadioButton));
    const sameDispatcher = radioNames.every(name => injectFrom(name, UniqueSelectionDispatcher) === dispatcher);
    const radioStates: boolean[][] = [];
    for (const name of ['first', 'third', 'second']) {
      find(name, ' input').click();
      await stabilize();
      radioStates.push(radios.map(radio => radio.checked));
    }
    unregister();
    dispatcher.notify('after-unregister', 'shared');

    const list = injectFrom('list', MatLegacySelectionList);
    const listSelections: unknown[][] = [];
    for (const name of ['a', 'c', 'b', 'a']) {
      find('list-' + name).click();
      await stabilize();
      listSelections.push(list.selectedOptions.selected.map(option => option.value));
    }

    const select = injectFrom('select', MatLegacySelect);
    select.writeValue(['b', 'a']);
    await stabilize();
    const selectValues = (select.selected as {value: unknown}[]).map(option => option.value);
    select.writeValue(['b']);
    await stabilize();
    const selectRetained = (select.selected as {value: unknown}[]).map(option => option.value);

    const chips = injectFrom('chips', MatLegacyChipList);
    chips.writeValue(['b', 'a']);
    await stabilize();
    const chipValues = (chips.selected as {value: unknown}[]).map(chip => chip.value).sort();
    chips.writeValue(['b']);
    await stabilize();
    const chipRetained = (chips.selected as {value: unknown}[]).map(chip => chip.value);

    return {sameDispatcher, radioStates, deliveries, listSelections, selectValues, selectRetained,
      chipValues, chipRetained, errors};
  } finally {
    fixture.destroy();
    unregister();
    window.removeEventListener('error', errorListener);
    window.removeEventListener('unhandledrejection', rejectionListener);
  }
}

getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting(), {
  teardown: {destroyAfterEach: true},
});
const parameters = new URLSearchParams(window.location.search);
const nonce = parameters.get('nonce');
const mode = parameters.get('mode');
if (mode !== 'zoneful' && mode !== 'zoneless') throw new Error('Invalid collections scheduling mode');
const zoneActive = 'Zone' in window;
observeConsumers(mode).then(
  consumers => Object.assign(window, {peerCollectionsObservation: {nonce, mode, zoneActive, consumers, model: observeModel()}}),
  error => Object.assign(window, {peerCollectionsObservation: {nonce, mode, error: String(error?.stack ?? error)}}),
);
