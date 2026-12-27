/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.io/license
 */
import {afterNextRender, ApplicationRef, type AfterRenderRef, type Injector, NgZone}
  from '@angular/core';
import {Observable} from 'rxjs';
import {take} from 'rxjs/operators';

/** Keep zoneful stability timing and allow a stable zoneless view to finish rendering. */
export function afterLegacyRender(zone: NgZone, injector: Injector): Observable<void> {
  return new Observable<void>(subscriber => {
    const stable = zone.onStable.subscribe(() => subscriber.next());
    // The supplied view injector also preserves the historical manual constructor.
    // A manual injector without an application keeps the original zone-only path.
    let rendered: AfterRenderRef | null = null;
    try {
      const app = injector.get(ApplicationRef, null);
      if (app) {
        // A view injector binds the hook to its view, so it never runs while the view or an
        // ancestor is detached. Zone stability covers that case, but a zoneless application
        // (whose NoopNgZone is not an NgZone) needs the hook bound to the application.
        const renderInjector = zone instanceof NgZone ? injector : app.injector;
        rendered = afterNextRender(() => {
          if (zone.isStable) {
            subscriber.next();
          }
        }, {injector: renderInjector});
      }
    } catch (error) {
      stable.unsubscribe();
      throw error;
    }

    return () => {
      stable.unsubscribe();
      rendered?.destroy();
    };
  }).pipe(take(1));
}
