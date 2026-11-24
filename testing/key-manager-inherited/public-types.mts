/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file.
 */
import {type Injector, type Signal, signal} from '@angular/core';
import {ListKeyManager, FocusKeyManager, ActiveDescendantKeyManager} from '@angular/cdk/a11y';
type Option = {getLabel():string; focus():void; setActiveStyles():void; setInactiveStyles():void};
declare const injector: Injector;
declare const signalOptions: Signal<readonly Option[]>;
declare const arrayOptions: readonly Option[];
declare const choice: Option | number;
const dynamic = new ListKeyManager<Option>(signalOptions, injector).withTypeAhead();
const mutable = new ListKeyManager<Option>(signal<Option[]>([]), injector);
const array = new ListKeyManager<Option>(arrayOptions);
const focus = new FocusKeyManager<Option>(arrayOptions);
const descendant = new ActiveDescendantKeyManager<Option>(arrayOptions);
for (const current of [dynamic, mutable, array, focus, descendant]) {
  current.setActiveItem(choice);
  const index: number | null = current.activeItemIndex;
  // @ts-expect-error The public getter includes null in its declaration.
  const narrowedIndex: number = current.activeItemIndex;
  const selection: Option | null = current.activeItem;
}
// @ts-expect-error Signal-backed options require an injector.
new ListKeyManager<Option>(signalOptions);
// @ts-expect-error A string is neither an option nor an index.
focus.setActiveItem('Beta');
// @ts-expect-error A Boolean is neither an option nor an index.
descendant.setActiveItem(true);
