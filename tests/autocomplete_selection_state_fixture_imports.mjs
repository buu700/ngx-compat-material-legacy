/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */
// The retained probe emits whole trigger methods into a temporary module.
// Supply the additional public imports used by today's owned methods.
import * as angular from '@angular/core';
import {of,share} from 'rxjs';

Object.defineProperties(globalThis, {
  isWritableSignal: {value: angular.isWritableSignal},
  observableOf: {value: of},
  share: {value: share},
});
