/**
 * @license
 * Copyright (c) 2026 Ryan Lester.
 * Use of this source code is governed by the MIT license in LICENSE.
 */

import '@angular/compiler';
import {Component} from '@angular/core';
import {bootstrapApplication, type BootstrapContext} from '@angular/platform-browser';
import {provideServerRendering, renderApplication} from '@angular/platform-server';
import {MatLegacySliderModule} from '@ngx-compat/material-legacy/legacy-slider';

@Component({selector:'consumer-root', standalone:true, imports:[MatLegacySliderModule],
  template:`<mat-slider id="small" [min]="0" [max]="10" [step]="1"
    [tickInterval]="1" [value]="5"></mat-slider>
  <mat-slider id="large" [min]="0" [max]="1000000" [step]="1"
    [tickInterval]="1" [value]="500000"></mat-slider>`})
class Consumer {}

const html = await renderApplication((context: BootstrapContext) =>
  bootstrapApplication(Consumer,{providers:[provideServerRendering()]},context),
  {document:'<!doctype html><html><body><consumer-root></consumer-root></body></html>'});
const count = (value: string) => html.split(value).length - 1;
if (count('class="mat-slider-ticks"') !== 2 || count('class="mat-slider-ticks-container"') !== 2 ||
    !html.includes('aria-valuemax="1000000"') || !html.includes('aria-valuenow="500000"')) {
  throw new Error('Legacy Slider SSR tick shape or range differs');
}
console.log(JSON.stringify({sliderCount:2,tickNodes:count('class="mat-slider-ticks"'),htmlBytes:html.length}));
