/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */

import '@angular/compiler';
import {Component} from '@angular/core';
import {InteractivityChecker} from '@angular/cdk/a11y';
import {bootstrapApplication} from '@angular/platform-browser';
import {MatLegacyDialog, MatLegacyDialogModule} from '@ngx-compat/material-legacy/legacy-dialog';

@Component({standalone: true, template: `
  <div inert><button id="inert-dialog-action">Inert</button></div>
  <button id="available-dialog-action">Available</button>`})
class DialogContent {}

@Component({selector: 'consumer-root', standalone: true, imports: [MatLegacyDialogModule],
  template: '<button id="open" (click)="open()">Open</button>'})
class Consumer {
  constructor(private dialog: MatLegacyDialog, private checker: InteractivityChecker) {}
  open() {
    const ref = this.dialog.open(DialogContent, {enterAnimationDuration: '0ms'});
    ref.afterOpened().subscribe(() => {
      const inert = document.getElementById('inert-dialog-action')!;
      const live = document.getElementById('available-dialog-action')!;
      const report = document.getElementById('result')!;
      report.textContent = JSON.stringify({focus: document.activeElement?.id || null,
        inertFocusable: this.checker.isFocusable(inert), availableFocusable: this.checker.isFocusable(live)});
      report.setAttribute('data-status', 'done');
    });
  }
}
bootstrapApplication(Consumer).then(() => document.getElementById('open')!.click()).catch(error => {
  const report = document.getElementById('result')!;
  report.textContent = String(error);
  report.setAttribute('data-status', 'error');
});
