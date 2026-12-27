import {FocusMonitor, FocusOrigin, FocusTrapFactory, InteractivityChecker} from '@angular/cdk/a11y';
import {Dialog as CdkDialog, DialogRef as CdkDialogRef} from '@angular/cdk/dialog';
import {
  ComponentFixture,
  fakeAsync,
  flushMicrotasks,
  inject,
  TestBed,
  tick,
  flush,
} from '@angular/core/testing';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  Inject,
  Injector,
  TemplateRef,
  ViewChild,
  ViewContainerRef,

  NgZone,
  ViewEncapsulation,
  Injectable,
  NgModule,
  createNgModule,
  inject as injectToken,
} from '@angular/core';
import {By} from '@angular/platform-browser';
import {LEGACY_ENABLED_ANIMATIONS, LEGACY_NOOP_ANIMATIONS} from '../internal/testing/owned-animation-modules';
import {Location} from '@angular/common';
import {SpyLocation} from '@angular/common/testing';
import {Directionality} from '@angular/cdk/bidi';
import {supportsShadowDom} from '../internal/owned-shadow-dom';
import {MatLegacyDialogContainer} from './dialog-container';
import {_MatLegacyDialogContainerBase as _MatDialogContainerBase} from '@ngx-compat/material-legacy/legacy-dialog';
import {MatDialogConfig} from '@angular/material/dialog';
import {MatLegacyDialogConfig} from './dialog-config';
import {ComponentPortal} from '@angular/cdk/portal';
import {LEGACY_ANIMATIONS_TEST_OVERRIDE} from '../legacy-core/internal/legacy-animations';
import {OverlayContainer, ScrollStrategy, Overlay, OverlayRef} from '@angular/cdk/overlay';
import {ScrollDispatcher} from '@angular/cdk/scrolling';
import {A, ESCAPE} from '@angular/cdk/keycodes';
import {
  dispatchKeyboardEvent,
  createKeyboardEvent,
  dispatchEvent,
  patchElementFocus,
  dispatchMouseEvent,
} from '../../cdk/testing/private';
import {
  MAT_LEGACY_DIALOG_DATA,
  MatLegacyDialog,
  MatLegacyDialogModule,
  MAT_LEGACY_DIALOG_DEFAULT_OPTIONS,
} from './index';
import {Subject} from 'rxjs';
import {take} from 'rxjs/operators';
import {MatLegacyDialogRef, MatLegacyDialogState} from '@ngx-compat/material-legacy/legacy-dialog';

/** Read the stream installed by the packed container instead of a workspace-local WeakMap. */
function legacyDialogFocusNotifications(container: object): {subscribe: Subject<void>['subscribe']} {
  const stream = (container as {_focusTrapped?: Subject<void>})._focusTrapped;
  if (!stream || typeof stream.subscribe !== 'function') {
    throw Error('Packed legacy dialog focus stream is unavailable');
  }
  return stream;
}

describe('MatDialog', () => {
  let dialog: MatLegacyDialog;
  let overlayContainerElement: HTMLElement;
  let scrolledSubject = new Subject();
  let focusMonitor: FocusMonitor;

  let testViewContainerRef: ViewContainerRef;
  let viewContainerFixture: ComponentFixture<ComponentWithChildViewContainer>;
  let mockLocation: SpyLocation;

  beforeEach(fakeAsync(() => {
    TestBed.configureTestingModule({
      imports: [MatLegacyDialogModule],
      declarations: [
        ComponentWithChildViewContainer,
        ComponentWithTemplateRef,
        PizzaMsg,
        ContentElementDialog,
        DialogWithInjectedData,
        DialogWithoutFocusableElements,
        DirectiveWithViewContainer,
        ComponentWithContentElementTemplateRef
      ],
      providers: [LEGACY_NOOP_ANIMATIONS,
        {provide: Location, useClass: SpyLocation},
        {
          provide: ScrollDispatcher,
          useFactory: () => ({
            scrolled: () => scrolledSubject,
          }),
        }
      ],
    });

    TestBed.compileComponents();
  }));

  beforeEach(inject(
    [MatLegacyDialog, Location, OverlayContainer, FocusMonitor],
    (d: MatLegacyDialog, l: Location, oc: OverlayContainer, fm: FocusMonitor) => {
      dialog = d;
      mockLocation = l as SpyLocation;
      overlayContainerElement = oc.getContainerElement();
      focusMonitor = fm;
    },
  ));

  beforeEach(() => {
    viewContainerFixture = TestBed.createComponent(ComponentWithChildViewContainer);

    viewContainerFixture.detectChanges();
    testViewContainerRef = viewContainerFixture.componentInstance.childViewContainer;
  });

  it('should open a dialog with a component', () => {
    const dialogRef = dialog.open(PizzaMsg, {
      viewContainerRef: testViewContainerRef,
    });

    viewContainerFixture.detectChanges();

    expect(overlayContainerElement.textContent).toContain('Pizza');
    expect(dialogRef.componentInstance instanceof PizzaMsg).toBe(true);
    expect(dialogRef.componentInstance.dialogRef).toBe(dialogRef);

    viewContainerFixture.detectChanges();
    const dialogContainerElement = overlayContainerElement.querySelector('mat-dialog-container')!;
    expect(dialogContainerElement.getAttribute('role')).toBe('dialog');
    expect(dialogContainerElement.getAttribute('aria-modal')).toBe('true');
  });

  it('should open a dialog with a template', () => {
    const templateRefFixture = TestBed.createComponent(ComponentWithTemplateRef);
    templateRefFixture.componentInstance.localValue = 'Bees';
    templateRefFixture.detectChanges();

    const data = {value: 'Knees'};

    const dialogRef = dialog.open(templateRefFixture.componentInstance.templateRef, {data});

    viewContainerFixture.detectChanges();

    expect(overlayContainerElement.textContent).toContain('Cheese Bees Knees');
    expect(templateRefFixture.componentInstance.dialogRef).toBe(dialogRef);

    viewContainerFixture.detectChanges();

    const dialogContainerElement = overlayContainerElement.querySelector('mat-dialog-container')!;
    expect(dialogContainerElement.getAttribute('role')).toBe('dialog');
    expect(dialogContainerElement.getAttribute('aria-modal')).toBe('true');

    dialogRef.close();
  });

  it('should emit when dialog opening animation is complete', fakeAsync(() => {
    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
    const spy = jasmine.createSpy('afterOpen spy');

    dialogRef.afterOpened().subscribe(spy);

    viewContainerFixture.detectChanges();

    // callback should not be called before animation is complete
    expect(spy).not.toHaveBeenCalled();

    flushMicrotasks();
    viewContainerFixture.detectChanges();
    flushMicrotasks();
    viewContainerFixture.detectChanges();
    flushMicrotasks();
    expect(spy).toHaveBeenCalled();
  }));

  it('should use injector from viewContainerRef for DialogInjector', () => {
    const dialogRef = dialog.open(PizzaMsg, {
      viewContainerRef: testViewContainerRef,
    });

    viewContainerFixture.detectChanges();

    const dialogInjector = dialogRef.componentInstance.dialogInjector;

    expect(dialogRef.componentInstance.dialogRef).toBe(dialogRef);
    expect(dialogInjector.get<DirectiveWithViewContainer>(DirectiveWithViewContainer)).toBeTruthy(
      'Expected the dialog component to be created with the injector from the viewContainerRef.',
    );
  });

  it('should open a dialog with a component and no ViewContainerRef', () => {
    const dialogRef = dialog.open(PizzaMsg);

    viewContainerFixture.detectChanges();

    expect(overlayContainerElement.textContent).toContain('Pizza');
    expect(dialogRef.componentInstance instanceof PizzaMsg).toBe(true);
    expect(dialogRef.componentInstance.dialogRef).toBe(dialogRef);

    viewContainerFixture.detectChanges();
    const dialogContainerElement = overlayContainerElement.querySelector('mat-dialog-container')!;
    expect(dialogContainerElement.getAttribute('role')).toBe('dialog');
  });

  it('should apply the configured role to the dialog element', () => {
    dialog.open(PizzaMsg, {role: 'alertdialog'});

    viewContainerFixture.detectChanges();

    const dialogContainerElement = overlayContainerElement.querySelector('mat-dialog-container')!;
    expect(dialogContainerElement.getAttribute('role')).toBe('alertdialog');
  });

  it('should apply the specified `aria-describedby`', () => {
    dialog.open(PizzaMsg, {ariaDescribedBy: 'description-element'});

    viewContainerFixture.detectChanges();

    const dialogContainerElement = overlayContainerElement.querySelector('mat-dialog-container')!;
    expect(dialogContainerElement.getAttribute('aria-describedby')).toBe('description-element');
  });

  it('should close a dialog and get back a result', fakeAsync(() => {
    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
    const afterCloseCallback = jasmine.createSpy('afterClose callback');

    dialogRef.afterClosed().subscribe(afterCloseCallback);
    dialogRef.close('Charmander');
    viewContainerFixture.detectChanges();
    flush();

    expect(afterCloseCallback).toHaveBeenCalledWith('Charmander');
    expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeNull();
  }));

  it('should invoke the afterClosed callback inside the NgZone', fakeAsync(
    inject([NgZone], (zone: NgZone) => {
      const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
      const afterCloseCallback = jasmine.createSpy('afterClose callback');

      dialogRef.afterClosed().subscribe(() => {
        afterCloseCallback(NgZone.isInAngularZone());
      });
      zone.run(() => {
        dialogRef.close();
        viewContainerFixture.detectChanges();
        flush();
      });

      expect(afterCloseCallback).toHaveBeenCalledWith(true);
    }),
  ));

  it('should dispose of dialog if view container is destroyed while animating', fakeAsync(() => {
    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});

    dialogRef.close();
    viewContainerFixture.detectChanges();
    viewContainerFixture.destroy();
    flush();

    expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeNull();
  }));

  it(
    'should dispatch the beforeClosed and afterClosed events when the ' +
      'overlay is detached externally',
    fakeAsync(
      inject([Overlay], (overlay: Overlay) => {
        const dialogRef = dialog.open(PizzaMsg, {
          viewContainerRef: testViewContainerRef,
          scrollStrategy: overlay.scrollStrategies.close(),
        });
        const beforeClosedCallback = jasmine.createSpy('beforeClosed callback');
        const afterCloseCallback = jasmine.createSpy('afterClosed callback');

        dialogRef.beforeClosed().subscribe(beforeClosedCallback);
        dialogRef.afterClosed().subscribe(afterCloseCallback);

        scrolledSubject.next();
        viewContainerFixture.detectChanges();
        flush();

        expect(beforeClosedCallback).toHaveBeenCalledTimes(1);
        expect(afterCloseCallback).toHaveBeenCalledTimes(1);
      }),
    ),
  );

  it('should close a dialog and get back a result before it is closed', fakeAsync(() => {
    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});

    flush();
    viewContainerFixture.detectChanges();

    // beforeClose should emit before dialog container is destroyed
    const beforeCloseHandler = jasmine.createSpy('beforeClose callback').and.callFake(() => {
      expect(overlayContainerElement.querySelector('mat-dialog-container'))
        .not.withContext('dialog container exists when beforeClose is called')
        .toBeNull();
    });

    dialogRef.beforeClosed().subscribe(beforeCloseHandler);
    dialogRef.close('Bulbasaur');
    viewContainerFixture.detectChanges();
    flush();

    expect(beforeCloseHandler).toHaveBeenCalledWith('Bulbasaur');
    expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeNull();
  }));

  it('should close a dialog via the escape key', fakeAsync(() => {
    dialog.open(PizzaMsg, {
      viewContainerRef: testViewContainerRef,
    });

    const event = dispatchKeyboardEvent(document.body, 'keydown', ESCAPE);
    viewContainerFixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeNull();
    expect(event.defaultPrevented).toBe(true);
  }));

  it('should not close a dialog via the escape key with a modifier', fakeAsync(() => {
    dialog.open(PizzaMsg, {
      viewContainerRef: testViewContainerRef,
    });

    const event = createKeyboardEvent('keydown', ESCAPE, undefined, {alt: true});
    dispatchEvent(document.body, event);
    viewContainerFixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeTruthy();
    expect(event.defaultPrevented).toBe(false);
  }));

  it('should close from a ViewContainerRef with OnPush change detection', fakeAsync(() => {
    const onPushFixture = TestBed.createComponent(ComponentWithOnPushViewContainer);

    onPushFixture.detectChanges();

    const dialogRef = dialog.open(PizzaMsg, {
      viewContainerRef: onPushFixture.componentInstance.viewContainerRef,
    });

    flushMicrotasks();
    onPushFixture.detectChanges();
    flushMicrotasks();

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length)
      .withContext('Expected one open dialog.')
      .toBe(1);

    dialogRef.close();
    flushMicrotasks();
    onPushFixture.detectChanges();
    tick(500);

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length)
      .withContext('Expected no open dialogs.')
      .toBe(0);
  }));

  it('should close when clicking on the overlay backdrop', fakeAsync(() => {
    dialog.open(PizzaMsg, {
      viewContainerRef: testViewContainerRef,
    });

    viewContainerFixture.detectChanges();

    const backdrop = overlayContainerElement.querySelector('.cdk-overlay-backdrop') as HTMLElement;

    backdrop.click();
    viewContainerFixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeFalsy();
  }));

  it('should emit the backdropClick stream when clicking on the overlay backdrop', fakeAsync(() => {
    const dialogRef = dialog.open(PizzaMsg, {
      viewContainerRef: testViewContainerRef,
    });

    const spy = jasmine.createSpy('backdropClick spy');
    dialogRef.backdropClick().subscribe(spy);

    viewContainerFixture.detectChanges();

    const backdrop = overlayContainerElement.querySelector('.cdk-overlay-backdrop') as HTMLElement;

    backdrop.click();
    expect(spy).toHaveBeenCalledTimes(1);

    viewContainerFixture.detectChanges();
    flush();

    // Additional clicks after the dialog has closed should not be emitted
    backdrop.click();
    expect(spy).toHaveBeenCalledTimes(1);
  }));

  it('should emit the keyboardEvent stream when key events target the overlay', fakeAsync(() => {
    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});

    const spy = jasmine.createSpy('keyboardEvent spy');
    dialogRef.keydownEvents().subscribe(spy);

    viewContainerFixture.detectChanges();

    const backdrop = overlayContainerElement.querySelector('.cdk-overlay-backdrop') as HTMLElement;
    const container = overlayContainerElement.querySelector('mat-dialog-container') as HTMLElement;
    dispatchKeyboardEvent(document.body, 'keydown', A);
    dispatchKeyboardEvent(backdrop, 'keydown', A);
    dispatchKeyboardEvent(container, 'keydown', A);

    expect(spy).toHaveBeenCalledTimes(3);
  }));

  it('should notify the observers if a dialog has been opened', () => {
    dialog.afterOpened.subscribe(ref => {
      expect(
        dialog.open(PizzaMsg, {
          viewContainerRef: testViewContainerRef,
        }),
      ).toBe(ref);
    });
  });

  it('should notify the observers if all open dialogs have finished closing', fakeAsync(() => {
    const ref1 = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
    const ref2 = dialog.open(ContentElementDialog, {viewContainerRef: testViewContainerRef});
    const spy = jasmine.createSpy('afterAllClosed spy');

    dialog.afterAllClosed.subscribe(spy);

    ref1.close();
    viewContainerFixture.detectChanges();
    flush();

    expect(spy).not.toHaveBeenCalled();

    ref2.close();
    viewContainerFixture.detectChanges();
    flush();
    expect(spy).toHaveBeenCalled();
  }));

  it('should emit the afterAllClosed stream on subscribe if there are no open dialogs', () => {
    const spy = jasmine.createSpy('afterAllClosed spy');

    dialog.afterAllClosed.subscribe(spy);

    expect(spy).toHaveBeenCalled();
  });

  it('should override the width of the overlay pane', () => {
    dialog.open(PizzaMsg, {
      width: '500px',
    });

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.width).toBe('500px');
  });

  it('should override the height of the overlay pane', () => {
    dialog.open(PizzaMsg, {
      height: '100px',
    });

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.height).toBe('100px');
  });

  it('should override the min-width of the overlay pane', () => {
    dialog.open(PizzaMsg, {
      minWidth: '500px',
    });

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.minWidth).toBe('500px');
  });

  it('should override the max-width of the overlay pane', fakeAsync(() => {
    let dialogRef = dialog.open(PizzaMsg);

    viewContainerFixture.detectChanges();

    let overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.maxWidth)
      .withContext('Expected dialog to set a default max-width on overlay pane')
      .toBe('80vw');

    dialogRef.close();

    tick(500);
    viewContainerFixture.detectChanges();
    flushMicrotasks();

    dialogRef = dialog.open(PizzaMsg, {
      maxWidth: '100px',
    });

    viewContainerFixture.detectChanges();

    overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.maxWidth).toBe('100px');
  }));

  it('should override the min-height of the overlay pane', () => {
    dialog.open(PizzaMsg, {
      minHeight: '300px',
    });

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.minHeight).toBe('300px');
  });

  it('should override the max-height of the overlay pane', () => {
    dialog.open(PizzaMsg, {
      maxHeight: '100px',
    });

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.maxHeight).toBe('100px');
  });

  it('should override the top offset of the overlay pane', () => {
    dialog.open(PizzaMsg, {
      position: {
        top: '100px',
      },
    });

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.marginTop).toBe('100px');
  });

  it('should override the bottom offset of the overlay pane', () => {
    dialog.open(PizzaMsg, {
      position: {
        bottom: '200px',
      },
    });

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.marginBottom).toBe('200px');
  });

  it('should override the left offset of the overlay pane', () => {
    dialog.open(PizzaMsg, {
      position: {
        left: '250px',
      },
    });

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.marginLeft).toBe('250px');
  });

  it('should override the right offset of the overlay pane', () => {
    dialog.open(PizzaMsg, {
      position: {
        right: '125px',
      },
    });

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.marginRight).toBe('125px');
  });

  it('should allow for the position to be updated', () => {
    const dialogRef = dialog.open(PizzaMsg, {
      position: {
        left: '250px',
      },
    });

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.marginLeft).toBe('250px');

    dialogRef.updatePosition({left: '500px'});

    expect(overlayPane.style.marginLeft).toBe('500px');
  });

  it('should allow for the dimensions to be updated', () => {
    const dialogRef = dialog.open(PizzaMsg, {width: '100px'});

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.width).toBe('100px');

    dialogRef.updateSize('200px');

    expect(overlayPane.style.width).toBe('200px');
  });

  it('should reset the overlay dimensions to their initial size', () => {
    const dialogRef = dialog.open(PizzaMsg);

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;

    expect(overlayPane.style.width).toBeFalsy();
    expect(overlayPane.style.height).toBeFalsy();

    dialogRef.updateSize('200px', '200px');

    expect(overlayPane.style.width).toBe('200px');
    expect(overlayPane.style.height).toBe('200px');

    dialogRef.updateSize();

    expect(overlayPane.style.width).toBeFalsy();
    expect(overlayPane.style.height).toBeFalsy();
  });

  it('should allow setting the layout direction', () => {
    dialog.open(PizzaMsg, {direction: 'rtl'});

    viewContainerFixture.detectChanges();

    const overlayPane = overlayContainerElement.querySelector('.cdk-global-overlay-wrapper')!;

    expect(overlayPane.getAttribute('dir')).toBe('rtl');
  });

  it('should inject the correct layout direction in the component instance', () => {
    const dialogRef = dialog.open(PizzaMsg, {direction: 'rtl'});

    viewContainerFixture.detectChanges();

    expect(dialogRef.componentInstance.directionality.value).toBe('rtl');
  });

  it('should fall back to injecting the global direction if none is passed by the config', () => {
    const dialogRef = dialog.open(PizzaMsg, {});

    viewContainerFixture.detectChanges();

    expect(dialogRef.componentInstance.directionality.value).toBe('ltr');
  });

  it('should use the passed in ViewContainerRef from the config', fakeAsync(() => {
    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
    viewContainerFixture.detectChanges();
    flush();

    // One view ref is for the container and one more for the component with the content.
    expect(testViewContainerRef.length).toBe(2);

    dialogRef.close();
    viewContainerFixture.detectChanges();
    flush();

    expect(testViewContainerRef.length).toBe(0);
  }));

  it('should close all of the dialogs', fakeAsync(() => {
    dialog.open(PizzaMsg);
    dialog.open(PizzaMsg);
    dialog.open(PizzaMsg);

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length).toBe(3);

    dialog.closeAll();
    viewContainerFixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length).toBe(0);
  }));

  it('should set the proper animation states', () => {
    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
    const dialogContainer: MatLegacyDialogContainer = viewContainerFixture.debugElement.query(
      By.directive(MatLegacyDialogContainer),
    )!.componentInstance;

    expect(dialogContainer._state).toBe('enter');

    dialogRef.close();

    expect(dialogContainer._state).toBe('exit');
  });

  it('should close all dialogs when the user goes forwards/backwards in history', fakeAsync(() => {
    dialog.open(PizzaMsg);
    dialog.open(PizzaMsg);

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length).toBe(2);

    mockLocation.simulateUrlPop('');
    viewContainerFixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length).toBe(0);
  }));

  it('should close all open dialogs when the location hash changes', fakeAsync(() => {
    dialog.open(PizzaMsg);
    dialog.open(PizzaMsg);

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length).toBe(2);

    mockLocation.simulateHashChange('');
    viewContainerFixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length).toBe(0);
  }));

  it('should close all of the dialogs when the injectable is destroyed', fakeAsync(() => {
    dialog.open(PizzaMsg);
    dialog.open(PizzaMsg);
    dialog.open(PizzaMsg);

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length).toBe(3);

    dialog.ngOnDestroy();
    viewContainerFixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length).toBe(0);
  }));

  it('should complete open and close streams when the injectable is destroyed', fakeAsync(() => {
    const afterOpenedSpy = jasmine.createSpy('after opened spy');
    const afterAllClosedSpy = jasmine.createSpy('after all closed spy');
    const afterOpenedSubscription = dialog.afterOpened.subscribe({complete: afterOpenedSpy});
    const afterAllClosedSubscription = dialog.afterAllClosed.subscribe({
      complete: afterAllClosedSpy,
    });

    dialog.ngOnDestroy();

    expect(afterOpenedSpy).toHaveBeenCalled();
    expect(afterAllClosedSpy).toHaveBeenCalled();

    afterOpenedSubscription.unsubscribe();
    afterAllClosedSubscription.unsubscribe();
  }));

  it('should allow the consumer to disable closing a dialog on navigation', fakeAsync(() => {
    dialog.open(PizzaMsg);
    dialog.open(PizzaMsg, {closeOnNavigation: false});

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length).toBe(2);

    mockLocation.simulateUrlPop('');
    viewContainerFixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelectorAll('mat-dialog-container').length).toBe(1);
  }));

  it('should have the componentInstance available in the afterClosed callback', fakeAsync(() => {
    const dialogRef = dialog.open(PizzaMsg);
    const spy = jasmine.createSpy('afterClosed spy');

    flushMicrotasks();
    viewContainerFixture.detectChanges();
    flushMicrotasks();

    dialogRef.afterClosed().subscribe(() => {
      spy();
      expect(dialogRef.componentInstance)
        .withContext('Expected component instance to be defined.')
        .toBeTruthy();
    });

    dialogRef.close();

    flushMicrotasks();
    viewContainerFixture.detectChanges();
    tick(500);

    // Ensure that the callback actually fires.
    expect(spy).toHaveBeenCalled();
  }));

  it('should be able to attach a custom scroll strategy', fakeAsync(() => {
    const scrollStrategy: ScrollStrategy = {
      attach: () => {},
      enable: jasmine.createSpy('scroll strategy enable spy'),
      disable: () => {},
    };

    dialog.open(PizzaMsg, {scrollStrategy});
    expect(scrollStrategy.enable).toHaveBeenCalled();
  }));

  // ComponentFactoryResolver and DialogConfig.componentFactoryResolver were removed
  // from Angular. Opening through the caller view container is the executed replacement.
  it('should attach dialog content through the view container without a component factory resolver', () => {
    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
    viewContainerFixture.detectChanges();

    expect(dialogRef.componentInstance instanceof PizzaMsg).toBe(true);
  });

  describe('passing in data', () => {
    it('should be able to pass in data', () => {
      const config = {
        data: {
          stringParam: 'hello',
          dateParam: new Date(),
        },
      };

      const instance = dialog.open(DialogWithInjectedData, config).componentInstance;

      expect(instance.data.stringParam).toBe(config.data.stringParam);
      expect(instance.data.dateParam).toBe(config.data.dateParam);
    });

    it('should default to null if no data is passed', () => {
      expect(() => {
        const dialogRef = dialog.open(DialogWithInjectedData);
        expect(dialogRef.componentInstance.data).toBeNull();
      }).not.toThrow();
    });
  });

  it('should not keep a reference to the component after the dialog is closed', fakeAsync(() => {
    const dialogRef = dialog.open(PizzaMsg);

    expect(dialogRef.componentInstance).toBeTruthy();

    dialogRef.close();
    viewContainerFixture.detectChanges();
    flush();

    expect(dialogRef.componentInstance)
      .withContext('Expected reference to have been cleared.')
      .toBeFalsy();
  }));

  it('should assign a unique id to each dialog', () => {
    const one = dialog.open(PizzaMsg);
    const two = dialog.open(PizzaMsg);

    expect(one.id).toBeTruthy();
    expect(two.id).toBeTruthy();
    expect(one.id).not.toBe(two.id);
  });

  it('should allow for the id to be overwritten', () => {
    const dialogRef = dialog.open(PizzaMsg, {id: 'pizza'});
    expect(dialogRef.id).toBe('pizza');
  });

  it('should throw when trying to open a dialog with the same id as another dialog', () => {
    dialog.open(PizzaMsg, {id: 'pizza'});
    expect(() => dialog.open(PizzaMsg, {id: 'pizza'})).toThrowError(/must be unique/g);
  });

  it('should be able to find a dialog by id', () => {
    const dialogRef = dialog.open(PizzaMsg, {id: 'pizza'});
    expect(dialog.getDialogById('pizza')).toBe(dialogRef);
  });

  it('should toggle `aria-hidden` on the overlay container siblings', fakeAsync(() => {
    const sibling = document.createElement('div');
    overlayContainerElement.parentNode!.appendChild(sibling);

    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
    viewContainerFixture.detectChanges();
    flush();
    viewContainerFixture.detectChanges();
    flushMicrotasks();
    viewContainerFixture.detectChanges();
    flushMicrotasks();

    expect(sibling.getAttribute('aria-hidden'))
      .withContext('Expected sibling to be hidden')
      .toBe('true');
    expect(overlayContainerElement.hasAttribute('aria-hidden'))
      .withContext('Expected overlay container not to be hidden.')
      .toBe(false);

    dialogRef.close();
    viewContainerFixture.detectChanges();
    flush();

    expect(sibling.hasAttribute('aria-hidden'))
      .withContext('Expected sibling to no longer be hidden.')
      .toBe(false);
    sibling.remove();
  }));

  it('should restore `aria-hidden` to the overlay container siblings on close', fakeAsync(() => {
    const sibling = document.createElement('div');

    sibling.setAttribute('aria-hidden', 'true');
    overlayContainerElement.parentNode!.appendChild(sibling);

    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
    viewContainerFixture.detectChanges();
    flush();

    expect(sibling.getAttribute('aria-hidden'))
      .withContext('Expected sibling to be hidden.')
      .toBe('true');

    dialogRef.close();
    viewContainerFixture.detectChanges();
    flush();

    expect(sibling.getAttribute('aria-hidden'))
      .withContext('Expected sibling to remain hidden.')
      .toBe('true');
    sibling.remove();
  }));

  it('should not set `aria-hidden` on `aria-live` elements', fakeAsync(() => {
    const sibling = document.createElement('div');

    sibling.setAttribute('aria-live', 'polite');
    overlayContainerElement.parentNode!.appendChild(sibling);

    dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
    viewContainerFixture.detectChanges();
    flush();

    expect(sibling.hasAttribute('aria-hidden'))
      .withContext('Expected live element not to be hidden.')
      .toBe(false);
    sibling.remove();
  }));

  it('should add and remove classes while open', () => {
    const dialogRef = dialog.open(PizzaMsg, {
      disableClose: true,
      viewContainerRef: testViewContainerRef,
    });

    const pane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;
    expect(pane.classList).not.toContain(
      'custom-class-one',
      'Expected class to be initially missing',
    );

    dialogRef.addPanelClass('custom-class-one');
    expect(pane.classList).withContext('Expected class to be added').toContain('custom-class-one');

    dialogRef.removePanelClass('custom-class-one');
    expect(pane.classList).not.toContain('custom-class-one', 'Expected class to be removed');
  });

  describe('disableClose option', () => {
    it('should prevent closing via clicks on the backdrop', fakeAsync(() => {
      dialog.open(PizzaMsg, {
        disableClose: true,
        viewContainerRef: testViewContainerRef,
      });

      viewContainerFixture.detectChanges();

      const backdrop = overlayContainerElement.querySelector(
        '.cdk-overlay-backdrop',
      ) as HTMLElement;
      backdrop.click();
      viewContainerFixture.detectChanges();
      flush();

      expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeTruthy();
    }));

    it('should prevent closing via the escape key', fakeAsync(() => {
      dialog.open(PizzaMsg, {
        disableClose: true,
        viewContainerRef: testViewContainerRef,
      });

      viewContainerFixture.detectChanges();
      dispatchKeyboardEvent(document.body, 'keydown', ESCAPE);
      viewContainerFixture.detectChanges();
      flush();

      expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeTruthy();
    }));

    it('should allow for the disableClose option to be updated while open', fakeAsync(() => {
      const dialogRef = dialog.open(PizzaMsg, {
        disableClose: true,
        viewContainerRef: testViewContainerRef,
      });

      viewContainerFixture.detectChanges();

      const backdrop = overlayContainerElement.querySelector(
        '.cdk-overlay-backdrop',
      ) as HTMLElement;
      backdrop.click();

      expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeTruthy();

      dialogRef.disableClose = false;
      backdrop.click();
      viewContainerFixture.detectChanges();
      flush();

      expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeFalsy();
    }));

    it(
      'should recapture focus to the first tabbable element when clicking on the backdrop with ' +
        'autoFocus set to "first-tabbable" (the default)',
      fakeAsync(() => {
        dialog.open(PizzaMsg, {
          disableClose: true,
          viewContainerRef: testViewContainerRef,
        });

        viewContainerFixture.detectChanges();
        flushMicrotasks();
        viewContainerFixture.detectChanges();
        flushMicrotasks();
        viewContainerFixture.detectChanges();
        flushMicrotasks();

        const backdrop = overlayContainerElement.querySelector(
          '.cdk-overlay-backdrop',
        ) as HTMLElement;
        const input = overlayContainerElement.querySelector('input') as HTMLInputElement;

        expect(document.activeElement)
          .withContext('Expected input to be focused on open')
          .toBe(input);

        input.blur(); // Programmatic clicks might not move focus so we simulate it.
        backdrop.click();
        viewContainerFixture.detectChanges();
        flush();

        expect(document.activeElement)
          .withContext('Expected input to stay focused after click')
          .toBe(input);
      }),
    );

    it(
      'should recapture focus to the container when clicking on the backdrop with ' +
        'autoFocus set to "dialog"',
      fakeAsync(() => {
        dialog.open(PizzaMsg, {
          disableClose: true,
          viewContainerRef: testViewContainerRef,
          autoFocus: 'dialog',
        });

        viewContainerFixture.detectChanges();
        flushMicrotasks();

        const backdrop = overlayContainerElement.querySelector(
          '.cdk-overlay-backdrop',
        ) as HTMLElement;
        const container = overlayContainerElement.querySelector(
          '.mat-dialog-container',
        ) as HTMLInputElement;

        expect(document.activeElement)
          .withContext('Expected container to be focused on open')
          .toBe(container);

        container.blur(); // Programmatic clicks might not move focus so we simulate it.
        backdrop.click();
        viewContainerFixture.detectChanges();
        flush();

        expect(document.activeElement)
          .withContext('Expected container to stay focused after click')
          .toBe(container);
      }),
    );

    it(
      'should recapture focus to the first header when clicking on the backdrop with ' +
        'autoFocus set to "first-heading"',
      fakeAsync(() => {
        dialog.open(ContentElementDialog, {
          disableClose: true,
          viewContainerRef: testViewContainerRef,
          autoFocus: 'first-heading',
        });

        viewContainerFixture.detectChanges();
        flushMicrotasks();

        let backdrop = overlayContainerElement.querySelector(
          '.cdk-overlay-backdrop',
        ) as HTMLElement;
        let firstHeader = overlayContainerElement.querySelector(
          '.mat-dialog-title[tabindex="-1"]',
        ) as HTMLInputElement;

        expect(document.activeElement)
          .withContext('Expected first header to be focused on open')
          .toBe(firstHeader);

        firstHeader.blur(); // Programmatic clicks might not move focus so we simulate it.
        backdrop.click();
        viewContainerFixture.detectChanges();
        flush();

        expect(document.activeElement)
          .withContext('Expected first header to stay focused after click')
          .toBe(firstHeader);
      }),
    );

    it(
      'should recapture focus to the first element that matches the css selector when ' +
        'clicking on the backdrop with autoFocus set to a css selector',
      fakeAsync(() => {
        dialog.open(ContentElementDialog, {
          disableClose: true,
          viewContainerRef: testViewContainerRef,
          autoFocus: 'button',
        });

        viewContainerFixture.detectChanges();
        flushMicrotasks();

        let backdrop = overlayContainerElement.querySelector(
          '.cdk-overlay-backdrop',
        ) as HTMLElement;
        let firstButton = overlayContainerElement.querySelector(
          '[mat-dialog-close]',
        ) as HTMLInputElement;

        expect(document.activeElement)
          .withContext('Expected first button to be focused on open')
          .toBe(firstButton);

        firstButton.blur(); // Programmatic clicks might not move focus so we simulate it.
        backdrop.click();
        viewContainerFixture.detectChanges();
        flush();

        expect(document.activeElement)
          .withContext('Expected first button to stay focused after click')
          .toBe(firstButton);
      }),
    );
  });

  describe('hasBackdrop option', () => {
    it('should have a backdrop', () => {
      dialog.open(PizzaMsg, {
        hasBackdrop: true,
        viewContainerRef: testViewContainerRef,
      });

      viewContainerFixture.detectChanges();

      expect(overlayContainerElement.querySelector('.cdk-overlay-backdrop')).toBeTruthy();
    });

    it('should not have a backdrop', () => {
      dialog.open(PizzaMsg, {
        hasBackdrop: false,
        viewContainerRef: testViewContainerRef,
      });

      viewContainerFixture.detectChanges();

      expect(overlayContainerElement.querySelector('.cdk-overlay-backdrop')).toBeFalsy();
    });
  });

  describe('panelClass option', () => {
    it('should have custom panel class', () => {
      dialog.open(PizzaMsg, {
        panelClass: 'custom-panel-class',
        viewContainerRef: testViewContainerRef,
      });

      viewContainerFixture.detectChanges();

      expect(overlayContainerElement.querySelector('.custom-panel-class')).toBeTruthy();
    });
  });

  describe('backdropClass option', () => {
    it('should have default backdrop class', () => {
      dialog.open(PizzaMsg, {
        backdropClass: '',
        viewContainerRef: testViewContainerRef,
      });

      viewContainerFixture.detectChanges();

      expect(overlayContainerElement.querySelector('.cdk-overlay-dark-backdrop')).toBeTruthy();
    });

    it('should have custom backdrop class', () => {
      dialog.open(PizzaMsg, {
        backdropClass: 'custom-backdrop-class',
        viewContainerRef: testViewContainerRef,
      });

      viewContainerFixture.detectChanges();

      expect(overlayContainerElement.querySelector('.custom-backdrop-class')).toBeTruthy();
    });
  });

  describe('focus management', () => {
    // When testing focus, all of the elements must be in the DOM.
    beforeEach(() => document.body.appendChild(overlayContainerElement));
    afterEach(() => overlayContainerElement.remove());

    it('should focus the first tabbable element of the dialog on open (the default)', fakeAsync(() => {
      dialog.open(PizzaMsg, {
        viewContainerRef: testViewContainerRef,
      });

      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();

      expect(document.activeElement!.tagName)
        .withContext('Expected first tabbable element (input) in the dialog to be focused.')
        .toBe('INPUT');
    }));

    it('should focus the dialog element on open', fakeAsync(() => {
      dialog.open(PizzaMsg, {
        viewContainerRef: testViewContainerRef,
        autoFocus: 'dialog',
      });

      viewContainerFixture.detectChanges();
      flushMicrotasks();

      let container = overlayContainerElement.querySelector(
        '.mat-dialog-container',
      ) as HTMLInputElement;

      expect(document.activeElement)
        .withContext('Expected container to be focused on open')
        .toBe(container);
    }));

    it('should focus the first header element on open', fakeAsync(() => {
      dialog.open(ContentElementDialog, {
        viewContainerRef: testViewContainerRef,
        autoFocus: 'first-heading',
      });

      viewContainerFixture.detectChanges();
      flushMicrotasks();

      let firstHeader = overlayContainerElement.querySelector(
        'h1[tabindex="-1"]',
      ) as HTMLInputElement;

      expect(document.activeElement)
        .withContext('Expected first header to be focused on open')
        .toBe(firstHeader);
    }));

    it('should focus the first element that matches the css selector from autoFocus on open', fakeAsync(() => {
      dialog.open(PizzaMsg, {
        viewContainerRef: testViewContainerRef,
        autoFocus: 'p',
      });

      viewContainerFixture.detectChanges();
      flushMicrotasks();

      let firstParagraph = overlayContainerElement.querySelector(
        'p[tabindex="-1"]',
      ) as HTMLInputElement;

      expect(document.activeElement)
        .withContext('Expected first paragraph to be focused on open')
        .toBe(firstParagraph);
    }));

    it('should attach the focus trap even if automatic focus is disabled', fakeAsync(() => {
      dialog.open(PizzaMsg, {
        viewContainerRef: testViewContainerRef,
        autoFocus: false,
      });

      viewContainerFixture.detectChanges();
      flushMicrotasks();

      expect(
        overlayContainerElement.querySelectorAll('.cdk-focus-trap-anchor').length,
      ).toBeGreaterThan(0);
    }));

    it('should retain exactly the container trap anchors after initial focus selection', fakeAsync(() => {
      let ref: MatLegacyDialogRef<PizzaMsg>;
      let notifications = 0;
      TestBed.inject(NgZone).run(() => {
        Promise.resolve().then(() => {});
        ref = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
        viewContainerFixture.detectChanges();
        legacyDialogFocusNotifications(ref._containerInstance).subscribe(() => notifications++);
      });
      flushMicrotasks();

      const container = overlayContainerElement.querySelector('mat-dialog-container')!;
      expect(container.classList.contains('cdk-dialog-container')).toBe(true);
      expect(container.classList.contains('mat-dialog-container')).toBe(true);
      expect(overlayContainerElement.querySelectorAll('.cdk-focus-trap-anchor').length).toBe(2);
      expect(notifications).toBe(1);
      expect(document.activeElement!.tagName).toBe('INPUT');
    }));

    it('should re-focus trigger element when dialog closes', fakeAsync(() => {
      // Create a element that has focus before the dialog is opened.
      const button = document.createElement('button');
      button.id = 'dialog-trigger';
      document.body.appendChild(button);
      button.focus();

      const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});

      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();

      expect(document.activeElement!.id).not.toBe(
        'dialog-trigger',
        'Expected the focus to change when dialog was opened.',
      );

      dialogRef.close();
      expect(document.activeElement!.id).not.toBe(
        'dialog-trigger',
        'Expcted the focus not to have changed before the animation finishes.',
      );

      flushMicrotasks();
      viewContainerFixture.detectChanges();
      tick(500);

      expect(document.activeElement!.id)
        .withContext('Expected that the trigger was refocused after the dialog is closed.')
        .toBe('dialog-trigger');

      button.remove();
    }));

    it('should re-focus trigger element inside the shadow DOM when dialog closes', fakeAsync(() => {
      if (!supportsShadowDom()) {
        return;
      }

      viewContainerFixture.destroy();
      const fixture = TestBed.createComponent(ShadowDomComponent);
      fixture.detectChanges();
      const button = fixture.debugElement.query(By.css('button'))!.nativeElement;

      button.focus();

      const dialogRef = dialog.open(PizzaMsg);
      flushMicrotasks();
      fixture.detectChanges();
      flushMicrotasks();
      fixture.detectChanges();
      flushMicrotasks();
      fixture.detectChanges();
      flushMicrotasks();

      const spy = spyOn(button, 'focus').and.callThrough();
      dialogRef.close();
      flushMicrotasks();
      fixture.detectChanges();
      tick(500);

      expect(spy).toHaveBeenCalled();
    }));

    it('should re-focus the trigger via keyboard when closed via escape key', fakeAsync(() => {
      const button = document.createElement('button');
      let lastFocusOrigin: FocusOrigin = null;

      focusMonitor.monitor(button, false).subscribe(focusOrigin => (lastFocusOrigin = focusOrigin));

      document.body.appendChild(button);
      button.focus();

      // Patch the element focus after the initial and real focus, because otherwise the
      // `activeElement` won't be set, and the dialog won't be able to restore focus to an element.
      patchElementFocus(button);

      dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});

      tick(500);
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      expect(lastFocusOrigin!)
        .withContext('Expected the trigger button to be blurred')
        .toBeNull();

      dispatchKeyboardEvent(document.body, 'keydown', ESCAPE);

      flushMicrotasks();
      viewContainerFixture.detectChanges();
      tick(500);

      expect(lastFocusOrigin!)
        .withContext('Expected the trigger button to be focused via keyboard')
        .toBe('keyboard');

      focusMonitor.stopMonitoring(button);
      button.remove();
    }));

    it('should re-focus the trigger via mouse when backdrop has been clicked', fakeAsync(() => {
      const button = document.createElement('button');
      let lastFocusOrigin: FocusOrigin = null;

      focusMonitor.monitor(button, false).subscribe(focusOrigin => (lastFocusOrigin = focusOrigin));

      document.body.appendChild(button);
      button.focus();

      // Patch the element focus after the initial and real focus, because otherwise the
      // `activeElement` won't be set, and the dialog won't be able to restore focus to an element.
      patchElementFocus(button);

      dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});

      tick(500);
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      expect(lastFocusOrigin!)
        .withContext('Expected the trigger button to be blurred')
        .toBeNull();

      const backdrop = overlayContainerElement.querySelector(
        '.cdk-overlay-backdrop',
      ) as HTMLElement;

      backdrop.click();
      viewContainerFixture.detectChanges();
      tick(500);

      expect(lastFocusOrigin!)
        .withContext('Expected the trigger button to be focused via mouse')
        .toBe('mouse');

      focusMonitor.stopMonitoring(button);
      button.remove();
    }));

    it('should re-focus via keyboard if the close button has been triggered through keyboard', fakeAsync(() => {
      const button = document.createElement('button');
      let lastFocusOrigin: FocusOrigin = null;

      focusMonitor.monitor(button, false).subscribe(focusOrigin => (lastFocusOrigin = focusOrigin));

      document.body.appendChild(button);
      button.focus();

      // Patch the element focus after the initial and real focus, because otherwise the
      // `activeElement` won't be set, and the dialog won't be able to restore focus to an element.
      patchElementFocus(button);
      expect(lastFocusOrigin!)
        .withContext('Expected the trigger button to be focused via program')
        .toBe('program');

      dialog.open(ContentElementDialog, {viewContainerRef: testViewContainerRef});

      tick(500);
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      tick(500);
      expect(lastFocusOrigin!).withContext('Expected the trigger button to be blurred').toBeNull();

      const closeButton = overlayContainerElement.querySelector(
        'button[mat-dialog-close]',
      ) as HTMLElement;

      // Fake the behavior of pressing the SPACE key on a button element. Browsers fire a `click`
      // event with a MouseEvent, which has coordinates that are out of the element boundaries.
      dispatchMouseEvent(closeButton, 'click', 0, 0);

      viewContainerFixture.detectChanges();
      tick(500);

      expect(lastFocusOrigin!)
        .withContext('Expected the trigger button to be focused via keyboard')
        .toBe('keyboard');

      focusMonitor.stopMonitoring(button);
      button.remove();
    }));

    it('should re-focus via mouse if the close button has been clicked', fakeAsync(() => {
      const button = document.createElement('button');
      let lastFocusOrigin: FocusOrigin = null;

      focusMonitor.monitor(button, false).subscribe(focusOrigin => (lastFocusOrigin = focusOrigin));

      document.body.appendChild(button);
      button.focus();

      // Patch the element focus after the initial and real focus, because otherwise the
      // `activeElement` won't be set, and the dialog won't be able to restore focus to an element.
      patchElementFocus(button);
      expect(lastFocusOrigin!)
        .withContext('Expected the trigger button to be focused via program')
        .toBe('program');

      dialog.open(ContentElementDialog, {viewContainerRef: testViewContainerRef});

      viewContainerFixture.detectChanges();
      tick(500);
      expect(lastFocusOrigin!).withContext('Expected the trigger button to be blurred').toBeNull();

      const closeButton = overlayContainerElement.querySelector(
        'button[mat-dialog-close]',
      ) as HTMLElement;

      // The dialog close button detects the focus origin by inspecting the click event. If
      // coordinates of the click are not present, it assumes that the click has been triggered
      // by keyboard.
      dispatchMouseEvent(closeButton, 'click', 10, 10);

      viewContainerFixture.detectChanges();
      tick(500);

      expect(lastFocusOrigin!)
        .withContext('Expected the trigger button to be focused via mouse')
        .toBe('mouse');

      focusMonitor.stopMonitoring(button);
      button.remove();
    }));

    it('should allow the consumer to shift focus in afterClosed', fakeAsync(() => {
      // Create a element that has focus before the dialog is opened.
      const button = document.createElement('button');
      const input = document.createElement('input');

      button.id = 'dialog-trigger';
      input.id = 'input-to-be-focused';

      document.body.appendChild(button);
      document.body.appendChild(input);
      button.focus();

      const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});

      tick(500);
      viewContainerFixture.detectChanges();

      dialogRef.afterClosed().subscribe(() => input.focus());
      dialogRef.close();

      tick(500);
      viewContainerFixture.detectChanges();
      flush();

      expect(document.activeElement!.id)
        .withContext('Expected that the trigger was refocused after the dialog is closed.')
        .toBe('input-to-be-focused');

      button.remove();
      input.remove();
      flush();
    }));

    it('should move focus to the container if there are no focusable elements in the dialog', fakeAsync(() => {
      dialog.open(DialogWithoutFocusableElements);

      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();

      expect(document.activeElement!.tagName)
        .withContext('Expected dialog container to be focused.')
        .toBe('MAT-DIALOG-CONTAINER');
    }));

    it('should be able to disable focus restoration', fakeAsync(() => {
      // Create a element that has focus before the dialog is opened.
      const button = document.createElement('button');
      button.id = 'dialog-trigger';
      document.body.appendChild(button);
      button.focus();

      const dialogRef = dialog.open(PizzaMsg, {
        viewContainerRef: testViewContainerRef,
        restoreFocus: false,
      });

      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();

      expect(document.activeElement!.id).not.toBe(
        'dialog-trigger',
        'Expected the focus to change when dialog was opened.',
      );

      dialogRef.close();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      tick(500);

      expect(document.activeElement!.id).not.toBe(
        'dialog-trigger',
        'Expected focus not to have been restored.',
      );

      button.remove();
    }));

    it('should not move focus if it was moved outside the dialog while animating', fakeAsync(() => {
      // Create a element that has focus before the dialog is opened.
      const button = document.createElement('button');
      const otherButton = document.createElement('button');
      const body = document.body;
      button.id = 'dialog-trigger';
      otherButton.id = 'other-button';
      body.appendChild(button);
      body.appendChild(otherButton);
      button.focus();

      const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});

      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flushMicrotasks();

      expect(document.activeElement!.id).not.toBe(
        'dialog-trigger',
        'Expected the focus to change when dialog was opened.',
      );

      // Start the closing sequence and move focus out of dialog.
      dialogRef.close();
      otherButton.focus();

      expect(document.activeElement!.id)
        .withContext('Expected focus to be on the alternate button.')
        .toBe('other-button');

      flushMicrotasks();
      viewContainerFixture.detectChanges();
      flush();

      expect(document.activeElement!.id)
        .withContext('Expected focus to stay on the alternate button.')
        .toBe('other-button');

      button.remove();
      otherButton.remove();
    }));
  });

  describe('dialog content elements', () => {
    let dialogRef: MatLegacyDialogRef<any>;

    describe('inside component dialog', () => {
      beforeEach(fakeAsync(() => {
        dialogRef = dialog.open(ContentElementDialog, {viewContainerRef: testViewContainerRef});
        viewContainerFixture.detectChanges();
        flush();
      }));

      runContentElementTests();
    });

    describe('inside template portal', () => {
      beforeEach(fakeAsync(() => {
        const fixture = TestBed.createComponent(ComponentWithContentElementTemplateRef);
        fixture.detectChanges();

        dialogRef = dialog.open(fixture.componentInstance.templateRef, {
          viewContainerRef: testViewContainerRef,
        });

        viewContainerFixture.detectChanges();
        flush();
      }));

      runContentElementTests();
    });

    function runContentElementTests() {
      it('should close the dialog when clicking on the close button', fakeAsync(() => {
        expect(overlayContainerElement.querySelectorAll('.mat-dialog-container').length).toBe(1);

        (overlayContainerElement.querySelector('button[mat-dialog-close]') as HTMLElement).click();
        viewContainerFixture.detectChanges();
        flush();

        expect(overlayContainerElement.querySelectorAll('.mat-dialog-container').length).toBe(0);
      }));

      it('should not close if [mat-dialog-close] is applied on a non-button node', () => {
        expect(overlayContainerElement.querySelectorAll('.mat-dialog-container').length).toBe(1);

        (overlayContainerElement.querySelector('div[mat-dialog-close]') as HTMLElement).click();

        expect(overlayContainerElement.querySelectorAll('.mat-dialog-container').length).toBe(1);
      });

      it('should allow for a user-specified aria-label on the close button', fakeAsync(() => {
        const button = overlayContainerElement.querySelector('.close-with-aria-label')!;

        expect(button.getAttribute('aria-label')).toBe('Best close button ever');
      }));

      it('should set the "type" attribute of the close button if not set manually', () => {
        const button = overlayContainerElement.querySelector('button[mat-dialog-close]')!;

        expect(button.getAttribute('type')).toBe('button');
      });

      it('should not override type attribute of the close button if set manually', () => {
        const button = overlayContainerElement.querySelector('button.with-submit')!;

        expect(button.getAttribute('type')).toBe('submit');
      });

      it('should return the [mat-dialog-close] result when clicking the close button', fakeAsync(() => {
        const afterCloseCallback = jasmine.createSpy('afterClose callback');
        dialogRef.afterClosed().subscribe(afterCloseCallback);

        (overlayContainerElement.querySelector('button.close-with-true') as HTMLElement).click();
        viewContainerFixture.detectChanges();
        flush();

        expect(afterCloseCallback).toHaveBeenCalledWith(true);
      }));

      it('should set the aria-labelledby attribute to the id of the title', fakeAsync(() => {
        const title = overlayContainerElement.querySelector('[mat-dialog-title]')!;
        const container = overlayContainerElement.querySelector('mat-dialog-container')!;

        flush();
        viewContainerFixture.detectChanges();

        expect(title.id).withContext('Expected title element to have an id.').toBeTruthy();
        expect(container.getAttribute('aria-labelledby'))
          .withContext('Expected the aria-labelledby to match the title id.')
          .toBe(title.id);
      }));

      it('should add correct css class according to given [align] input in [mat-dialog-actions]', () => {
        let actions = overlayContainerElement.querySelector('mat-dialog-actions')!;

        expect(actions)
          .withContext('Expected action buttons to not have class mat-dialog-actions-align-center')
          .not.toHaveClass('mat-dialog-actions-align-center');

        expect(actions)
          .withContext('Expected action buttons to have class mat-dialog-actions-align-end')
          .toHaveClass('mat-dialog-actions-align-end');
      });
    }
  });

  describe('aria-labelledby', () => {
    it('should be able to set a custom aria-labelledby', () => {
      dialog.open(PizzaMsg, {
        ariaLabelledBy: 'Labelled By',
        viewContainerRef: testViewContainerRef,
      });
      viewContainerFixture.detectChanges();

      const container = overlayContainerElement.querySelector('mat-dialog-container')!;
      expect(container.getAttribute('aria-labelledby')).toBe('Labelled By');
    });

    it(
      'should not set the aria-labelledby automatically if it has an aria-label ' +
        'and an aria-labelledby',
      fakeAsync(() => {
        dialog.open(ContentElementDialog, {
          ariaLabel: 'Hello there',
          ariaLabelledBy: 'Labelled By',
          viewContainerRef: testViewContainerRef,
        });
        viewContainerFixture.detectChanges();
        tick();
        viewContainerFixture.detectChanges();

        const container = overlayContainerElement.querySelector('mat-dialog-container')!;
        expect(container.hasAttribute('aria-labelledby')).toBe(false);
      }),
    );

    it(
      'should set the aria-labelledby attribute to the config provided aria-labelledby ' +
        'instead of the mat-dialog-title id',
      fakeAsync(() => {
        dialog.open(ContentElementDialog, {
          ariaLabelledBy: 'Labelled By',
          viewContainerRef: testViewContainerRef,
        });
        viewContainerFixture.detectChanges();
        flush();
        const title = overlayContainerElement.querySelector('[mat-dialog-title]')!;
        const container = overlayContainerElement.querySelector('mat-dialog-container')!;
        flush();
        viewContainerFixture.detectChanges();

        expect(title.id).withContext('Expected title element to have an id.').toBeTruthy();
        expect(container.getAttribute('aria-labelledby')).toBe('Labelled By');
      }),
    );
  });

  describe('aria-label', () => {
    it('should be able to set a custom aria-label', () => {
      dialog.open(PizzaMsg, {
        ariaLabel: 'Hello there',
        viewContainerRef: testViewContainerRef,
      });
      viewContainerFixture.detectChanges();

      const container = overlayContainerElement.querySelector('mat-dialog-container')!;
      expect(container.getAttribute('aria-label')).toBe('Hello there');
    });

    it('should not set the aria-labelledby automatically if it has an aria-label', fakeAsync(() => {
      dialog.open(ContentElementDialog, {
        ariaLabel: 'Hello there',
        viewContainerRef: testViewContainerRef,
      });
      viewContainerFixture.detectChanges();
      tick();
      viewContainerFixture.detectChanges();

      const container = overlayContainerElement.querySelector('mat-dialog-container')!;
      expect(container.hasAttribute('aria-labelledby')).toBe(false);
    }));
  });

  it('should dispose backdrop if containing dialog view is destroyed', fakeAsync(() => {
    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
    viewContainerFixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelector('.cdk-overlay-backdrop')).toBeDefined();

    dialogRef.close();
    viewContainerFixture.componentInstance.showChildView = false;
    viewContainerFixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelector('.cdk-overlay-backdrop')).toBe(null);
  }));
});

describe('MatDialog with a parent MatDialog', () => {
  let parentDialog: MatLegacyDialog;
  let childDialog: MatLegacyDialog;
  let overlayContainerElement: HTMLElement;
  let fixture: ComponentFixture<ComponentThatProvidesMatDialog>;

  beforeEach(fakeAsync(() => {
    TestBed.configureTestingModule({
      imports: [MatLegacyDialogModule],
      declarations: [ComponentThatProvidesMatDialog, DirectiveWithViewContainer],
      providers: [LEGACY_NOOP_ANIMATIONS,
        {
          provide: OverlayContainer,
          useFactory: () => {
            overlayContainerElement = document.createElement('div');
            return {getContainerElement: () => overlayContainerElement};
          },
        },
        {provide: Location, useClass: SpyLocation}
      ],
    });

    TestBed.compileComponents();
  }));

  beforeEach(inject([MatLegacyDialog], (d: MatLegacyDialog) => {
    parentDialog = d;

    fixture = TestBed.createComponent(ComponentThatProvidesMatDialog);
    childDialog = fixture.componentInstance.dialog;
    fixture.detectChanges();
  }));

  afterEach(() => {
    overlayContainerElement.innerHTML = '';
  });

  it('should close dialogs opened by a parent when calling closeAll on a child MatDialog', fakeAsync(() => {
    parentDialog.open(PizzaMsg);
    fixture.detectChanges();
    flush();

    expect(overlayContainerElement.textContent)
      .withContext('Expected a dialog to be opened')
      .toContain('Pizza');

    childDialog.closeAll();
    fixture.detectChanges();
    flush();

    expect(overlayContainerElement.textContent!.trim())
      .withContext('Expected closeAll on child MatDialog to close dialog opened by parent')
      .toBe('');
  }));

  it('should close dialogs opened by a child when calling closeAll on a parent MatDialog', fakeAsync(() => {
    childDialog.open(PizzaMsg);
    fixture.detectChanges();

    expect(overlayContainerElement.textContent)
      .withContext('Expected a dialog to be opened')
      .toContain('Pizza');

    parentDialog.closeAll();
    fixture.detectChanges();
    flush();

    expect(overlayContainerElement.textContent!.trim())
      .withContext('Expected closeAll on parent MatDialog to close dialog opened by child')
      .toBe('');
  }));

  it('should close the top dialog via the escape key', fakeAsync(() => {
    childDialog.open(PizzaMsg);

    dispatchKeyboardEvent(document.body, 'keydown', ESCAPE);
    fixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeNull();
  }));

  it('should not close the parent dialogs when a child is destroyed', fakeAsync(() => {
    parentDialog.open(PizzaMsg);
    fixture.detectChanges();
    flush();

    expect(overlayContainerElement.textContent)
      .withContext('Expected a dialog to be opened')
      .toContain('Pizza');

    childDialog.ngOnDestroy();
    fixture.detectChanges();
    flush();

    expect(overlayContainerElement.textContent)
      .withContext('Expected a dialog to be opened')
      .toContain('Pizza');
  }));
});

describe('MatDialog with default options', () => {
  let dialog: MatLegacyDialog;
  let overlayContainerElement: HTMLElement;

  let testViewContainerRef: ViewContainerRef;
  let viewContainerFixture: ComponentFixture<ComponentWithChildViewContainer>;

  beforeEach(fakeAsync(() => {
    const defaultConfig = {
      hasBackdrop: false,
      disableClose: true,
      width: '100px',
      height: '100px',
      minWidth: '50px',
      minHeight: '50px',
      maxWidth: '150px',
      maxHeight: '150px',
      enterAnimationDuration: '100ms',
      exitAnimationDuration: '50ms',
      autoFocus: false,
    };

    TestBed.configureTestingModule({
      imports: [MatLegacyDialogModule],
      providers: [LEGACY_NOOP_ANIMATIONS, {provide: MAT_LEGACY_DIALOG_DEFAULT_OPTIONS, useValue: defaultConfig}],
      declarations: [ComponentWithChildViewContainer, DirectiveWithViewContainer],
    });

    TestBed.compileComponents();
  }));

  beforeEach(inject(
    [MatLegacyDialog, OverlayContainer],
    (d: MatLegacyDialog, oc: OverlayContainer) => {
      dialog = d;
      overlayContainerElement = oc.getContainerElement();
    },
  ));

  beforeEach(() => {
    viewContainerFixture = TestBed.createComponent(ComponentWithChildViewContainer);

    viewContainerFixture.detectChanges();
    testViewContainerRef = viewContainerFixture.componentInstance.childViewContainer;
  });

  it('should use the provided defaults', () => {
    dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});

    viewContainerFixture.detectChanges();

    expect(overlayContainerElement.querySelector('.cdk-overlay-backdrop')).toBeFalsy();

    dispatchKeyboardEvent(document.body, 'keydown', ESCAPE);
    expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeTruthy();

    expect(document.activeElement!.tagName).not.toBe('INPUT');

    const overlayPane = overlayContainerElement.querySelector('.cdk-overlay-pane') as HTMLElement;
    expect(overlayPane.style.width).toBe('100px');
    expect(overlayPane.style.height).toBe('100px');
    expect(overlayPane.style.minWidth).toBe('50px');
    expect(overlayPane.style.minHeight).toBe('50px');
    expect(overlayPane.style.maxWidth).toBe('150px');
    expect(overlayPane.style.maxHeight).toBe('150px');
  });

  it('should be overridable by open() options', fakeAsync(() => {
    dialog.open(PizzaMsg, {
      hasBackdrop: true,
      disableClose: false,
      viewContainerRef: testViewContainerRef,
    });

    viewContainerFixture.detectChanges();

    expect(overlayContainerElement.querySelector('.cdk-overlay-backdrop')).toBeTruthy();

    dispatchKeyboardEvent(document.body, 'keydown', ESCAPE);
    viewContainerFixture.detectChanges();
    flush();

    expect(overlayContainerElement.querySelector('mat-dialog-container')).toBeFalsy();
  }));
});

describe('MatDialog with animations enabled', () => {
  let dialog: MatLegacyDialog;

  let testViewContainerRef: ViewContainerRef;
  let viewContainerFixture: ComponentFixture<ComponentWithChildViewContainer>;

  beforeEach(fakeAsync(() => {
    TestBed.configureTestingModule({
      imports: [MatLegacyDialogModule],
      declarations: [ComponentWithChildViewContainer, DirectiveWithViewContainer], providers: [LEGACY_ENABLED_ANIMATIONS]});

    TestBed.compileComponents();
  }));

  beforeEach(inject(
    [MatLegacyDialog, OverlayContainer],
    (d: MatLegacyDialog, oc: OverlayContainer) => {
      dialog = d;
      viewContainerFixture = TestBed.createComponent(ComponentWithChildViewContainer);
      viewContainerFixture.detectChanges();
      testViewContainerRef = viewContainerFixture.componentInstance.childViewContainer;
    },
  ));

  it('should return the current state of the dialog', fakeAsync(() => {
    const dialogRef = dialog.open(PizzaMsg, {viewContainerRef: testViewContainerRef});
    // Duration of the close animation in milliseconds. Extracted from the
    // Angular animations definition of the dialog.
    const dialogCloseDuration = 75;

    expect(dialogRef.getState()).toBe(MatLegacyDialogState.OPEN);
    dialogRef.close();
    viewContainerFixture.detectChanges();

    expect(dialogRef.getState()).toBe(MatLegacyDialogState.CLOSING);

    // Ensure that the closing state is still set if half of the animation has
    // passed by. The dialog state should be only set to `closed` when the dialog
    // finished the close animation.
    tick(dialogCloseDuration / 2);
    expect(dialogRef.getState()).toBe(MatLegacyDialogState.CLOSING);

    // Flush the remaining duration of the closing animation. We flush all other remaining
    // tasks (e.g. the fallback close timeout) to avoid fakeAsync pending timer failures.
    flush();
    expect(dialogRef.getState()).toBe(MatLegacyDialogState.CLOSED);
  }));
});

describe('MatDialog with explicit injector provided', () => {
  let overlayContainerElement: HTMLElement;
  let fixture: ComponentFixture<ModuleBoundDialogParentComponent>;

  beforeEach(fakeAsync(() => {
    TestBed.configureTestingModule({
      imports: [MatLegacyDialogModule],
      declarations: [ModuleBoundDialogParentComponent], providers: [LEGACY_ENABLED_ANIMATIONS]});

    TestBed.compileComponents();
  }));

  beforeEach(inject([OverlayContainer], (oc: OverlayContainer) => {
    overlayContainerElement = oc.getContainerElement();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ModuleBoundDialogParentComponent);
  });

  it('should use the standalone injector and render the dialog successfully', fakeAsync(() => {
    fixture.componentInstance.openDialog();
    fixture.detectChanges();

    expect(
      overlayContainerElement.querySelector('module-bound-dialog-child-component')!.innerHTML,
    ).toEqual('<p>Pasta</p>');
  }));
});

@Directive({selector: 'dir-with-view-container'})
class DirectiveWithViewContainer {
  constructor(public viewContainerRef: ViewContainerRef) {}
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: 'hello',
})
class ComponentWithOnPushViewContainer {
  constructor(public viewContainerRef: ViewContainerRef) {}
}

@Component({
  selector: 'arbitrary-component',
  template: `<dir-with-view-container *ngIf="showChildView"></dir-with-view-container>`,
})
class ComponentWithChildViewContainer {
  showChildView = true;

  @ViewChild(DirectiveWithViewContainer) childWithViewContainer: DirectiveWithViewContainer;

  get childViewContainer() {
    return this.childWithViewContainer.viewContainerRef;
  }
}

@Component({
  selector: 'arbitrary-component-with-template-ref',
  template: `<ng-template let-data let-dialogRef="dialogRef">
      Cheese {{localValue}} {{data?.value}}{{setDialogRef(dialogRef)}}</ng-template>`,
})
class ComponentWithTemplateRef {
  localValue: string;
  dialogRef: MatLegacyDialogRef<any>;

  @ViewChild(TemplateRef) templateRef: TemplateRef<any>;

  setDialogRef(dialogRef: MatLegacyDialogRef<any>): string {
    this.dialogRef = dialogRef;
    return '';
  }
}

/** Simple component for testing ComponentPortal. */
@Component({template: '<p>Pizza</p> <input> <button>Close</button>'})
class PizzaMsg {
  constructor(
    public dialogRef: MatLegacyDialogRef<PizzaMsg>,
    public dialogInjector: Injector,
    public directionality: Directionality,
  ) {}
}

@Component({
  template: `
    <h1 mat-dialog-title>This is the title</h1>
    <mat-dialog-content>Lorem ipsum dolor sit amet.</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-dialog-close>Close</button>
      <button class="close-with-true" [mat-dialog-close]="true">Close and return true</button>
      <button
        class="close-with-aria-label"
        aria-label="Best close button ever"
        [mat-dialog-close]="true"></button>
      <div mat-dialog-close>Should not close</div>
      <button class="with-submit" type="submit" mat-dialog-close>Should have submit</button>
    </mat-dialog-actions>
  `,
})
class ContentElementDialog {}

@Component({
  template: `
    <ng-template>
      <h1 mat-dialog-title>This is the title</h1>
      <mat-dialog-content>Lorem ipsum dolor sit amet.</mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-dialog-close>Close</button>
        <button class="close-with-true" [mat-dialog-close]="true">Close and return true</button>
        <button
          class="close-with-aria-label"
          aria-label="Best close button ever"
          [mat-dialog-close]="true"></button>
        <div mat-dialog-close>Should not close</div>
        <button class="with-submit" type="submit" mat-dialog-close>Should have submit</button>
      </mat-dialog-actions>
    </ng-template>
  `,
})
class ComponentWithContentElementTemplateRef {
  @ViewChild(TemplateRef) templateRef: TemplateRef<any>;
}

@Component({
  template: '',
  providers: [MatLegacyDialog],
})
class ComponentThatProvidesMatDialog {
  constructor(public dialog: MatLegacyDialog) {}
}

/** Simple component for testing ComponentPortal. */
@Component({template: ''})
class DialogWithInjectedData {
  constructor(@Inject(MAT_LEGACY_DIALOG_DATA) public data: any) {}
}

@Component({template: '<p>Pasta</p>'})
class DialogWithoutFocusableElements {}

@Component({
  template: `<button>I'm a button</button>`,
  encapsulation: ViewEncapsulation.ShadowDom,
})
class ShadowDomComponent {}

@Component({template: ''})
class ModuleBoundDialogParentComponent {
  constructor(private _injector: Injector, private _dialog: MatLegacyDialog) {}

  openDialog(): void {
    const ngModuleRef = createNgModule(
      ModuleBoundDialogModule,
      /* parentInjector */ this._injector,
    );

    this._dialog.open(ModuleBoundDialogComponent, {injector: ngModuleRef.injector});
  }
}

@Injectable()
class ModuleBoundDialogService {
  name = 'Pasta';
}

@Component({
  template: '<module-bound-dialog-child-component></module-bound-dialog-child-component>',
})
class ModuleBoundDialogComponent {}

@Component({selector: 'module-bound-dialog-child-component', template: '<p>{{service.name}}</p>'})
class ModuleBoundDialogChildComponent {
  constructor(public service: ModuleBoundDialogService) {}
}

@NgModule({
  declarations: [ModuleBoundDialogComponent, ModuleBoundDialogChildComponent],
  providers: [ModuleBoundDialogService],
})
class ModuleBoundDialogModule {}

@Component({
  standalone: false,
  template: '<input><button cdkFocusInitial>Preferred</button><h2>Heading</h2>',
})
class LegacyInitialFocusProbe extends _MatDialogContainerBase {
  requestInitialFocus(): void { this._trapFocus(); }
  initializeContentFocus(): void { this._contentAttached(); }
  _startExitAnimation(): void {}
}

describe('Owned legacy dialog initial focus', () => {
  beforeEach(() => TestBed.configureTestingModule({
    declarations: [LegacyInitialFocusProbe],
    providers: [MatDialogConfig, {provide: OverlayRef, useValue: {}}],
  }));

  it('should honor eight supplied arguments outside an Angular injection context', fakeAsync(() => {
    const host = document.createElement('div');
    host.innerHTML = '<h2>Manual heading</h2>';
    document.body.appendChild(host);
    const overlay = TestBed.inject(Overlay).create();
    const config = new MatDialogConfig();
    config.autoFocus = 'first-heading';
    config.restoreFocus = false;
    const checker = TestBed.inject(InteractivityChecker);
    const checked = spyOn(checker, 'isFocusable').and.callThrough();
    const container = new LegacyInitialFocusProbe(new ElementRef(host),
      TestBed.inject(FocusTrapFactory), document, config, checker, TestBed.inject(NgZone),
      overlay, TestBed.inject(FocusMonitor));
    try {
      expect(container._config).toBe(config);
      container.requestInitialFocus();
      flushMicrotasks();
      expect(document.activeElement).toBe(host.querySelector('h2'));
      expect(checked).toHaveBeenCalledWith(host.querySelector('h2')!);
      expect(host.querySelector('h2')!.getAttribute('tabindex')).toBe('-1');
    } finally {
      container.ngOnDestroy();
      expect(host.querySelector('h2')!.hasAttribute('tabindex')).toBe(false);
      overlay.dispose();
      host.remove();
    }
  }));

  it('should restore previous focus through the supplied monitor and release its trap', fakeAsync(() => {
    const previous = document.createElement('button');
    const host = document.createElement('div');
    host.tabIndex = -1;
    document.body.append(previous, host);
    previous.focus();
    const overlay = TestBed.inject(Overlay).create();
    const disposed = spyOn(overlay, 'dispose').and.callThrough();
    const config = new MatDialogConfig();
    config.autoFocus = 'dialog';
    config.delayFocusTrap = false;
    config.restoreFocus = true;
    const monitor = TestBed.inject(FocusMonitor);
    const focused = spyOn(monitor, 'focusVia').and.callThrough();
    const container = new LegacyInitialFocusProbe(new ElementRef(host),
      TestBed.inject(FocusTrapFactory), document, config, TestBed.inject(InteractivityChecker),
      TestBed.inject(NgZone), overlay, monitor);
    try {
      container.initializeContentFocus();
      flushMicrotasks();
      expect(document.activeElement).toBe(host);
      expect(document.body.querySelectorAll('.cdk-focus-trap-anchor').length).toBe(2);
      container._closeInteractionType = 'keyboard';
      container.ngOnDestroy();
      expect(focused).toHaveBeenCalledWith(previous, 'keyboard');
      expect(document.activeElement).toBe(previous);
      expect(document.body.querySelectorAll('.cdk-focus-trap-anchor').length).toBe(0);
      expect(disposed).not.toHaveBeenCalled();
    } finally {
      container.ngOnDestroy();
      overlay.dispose();
      previous.remove();
      host.remove();
    }
  }));

  it('should retain the legacy leaf change-detector and monitor argument order outside DI', fakeAsync(() => {
    const view = TestBed.createComponent(LegacyInitialFocusProbe);
    view.detectChanges();
    const marked = spyOn(view.changeDetectorRef, 'markForCheck').and.callThrough();
    const target = document.createElement('button');
    const host = document.createElement('div');
    host.tabIndex = -1;
    document.body.append(target, host);
    const config = new MatLegacyDialogConfig();
    config.restoreFocus = target;
    const overlay = TestBed.inject(Overlay).create();
    const monitor = TestBed.inject(FocusMonitor);
    const focused = spyOn(monitor, 'focusVia').and.callThrough();
    const container = new MatLegacyDialogContainer(new ElementRef(host),
      TestBed.inject(FocusTrapFactory), document, config, TestBed.inject(InteractivityChecker),
      TestBed.inject(NgZone), overlay, view.changeDetectorRef, monitor);
    try {
      expect(container._config).toBe(config);
      expect(container._state).toBe('enter');
      expect(container._animationsEnabled).toBe(true);
      container._startExitAnimation();
      expect(marked).toHaveBeenCalledTimes(1);
      flush();
      host.focus();
      container._closeInteractionType = 'keyboard';
      container.ngOnDestroy();
      expect(focused).toHaveBeenCalledWith(target, 'keyboard');
      expect(document.activeElement).toBe(target);
    } finally {
      container.ngOnDestroy();
      overlay.dispose();
      target.remove();
      host.remove();
      view.destroy();
      view.nativeElement.remove();
    }
  }));

  it('should permit the legacy leaf eighth detector argument without a ninth monitor', fakeAsync(() => {
    const view = TestBed.createComponent(LegacyInitialFocusProbe);
    view.detectChanges();
    const target = document.createElement('button');
    const host = document.createElement('div');
    host.tabIndex = -1;
    document.body.append(target, host);
    const config = new MatLegacyDialogConfig();
    config.restoreFocus = target;
    const overlay = TestBed.inject(Overlay).create();
    const container = new MatLegacyDialogContainer(new ElementRef(host),
      TestBed.inject(FocusTrapFactory), document, config, TestBed.inject(InteractivityChecker),
      TestBed.inject(NgZone), overlay, view.changeDetectorRef);
    const focused = spyOn(target, 'focus').and.callThrough();
    try {
      host.focus();
      container.ngOnDestroy();
      expect(focused).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(target);
    } finally {
      container.ngOnDestroy();
      overlay.dispose();
      target.remove();
      host.remove();
      view.destroy();
      view.nativeElement.remove();
    }
  }));

  it('should use the public initial-focus marker without creating trap anchors', fakeAsync(() => {
    const fixture = TestBed.createComponent(LegacyInitialFocusProbe);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const focus = spyOn(button, 'focus').and.callThrough();
    TestBed.inject(NgZone).run(() => {
      Promise.resolve().then(() => {});
      fixture.componentInstance.requestInitialFocus();
      expect(focus).not.toHaveBeenCalled();
    });
    flushMicrotasks();
    expect(document.activeElement).toBe(button);
    expect(focus).toHaveBeenCalledTimes(1);
    expect(fixture.nativeElement.parentElement.querySelectorAll('.cdk-focus-trap-anchor').length)
      .toBe(0);
    fixture.destroy();
    fixture.nativeElement.remove();
  }));

  it('should cancel queued initial focus when the container is destroyed', fakeAsync(() => {
    const fixture = TestBed.createComponent(LegacyInitialFocusProbe);
    fixture.detectChanges();
    const focus = spyOn(fixture.nativeElement.querySelector('button'), 'focus');
    let completed = 0;
    legacyDialogFocusNotifications(fixture.componentInstance).subscribe({complete: () => completed++});
    TestBed.inject(NgZone).run(() => {
      Promise.resolve().then(() => {});
      fixture.componentInstance.requestInitialFocus();
      fixture.destroy();
      fixture.nativeElement.remove();
    });
    flushMicrotasks();
    expect(focus).not.toHaveBeenCalled();
    expect(completed).toBe(1);
  }));

  it('should focus a selector synchronously while the supplied zone is unstable', fakeAsync(() => {
    const fixture = TestBed.createComponent(LegacyInitialFocusProbe);
    fixture.detectChanges();
    fixture.componentInstance._config.autoFocus = 'first-heading';
    const heading = fixture.nativeElement.querySelector('h2') as HTMLElement;
    const focused = spyOn(heading, 'focus').and.callThrough();
    TestBed.inject(NgZone).run(() => {
      Promise.resolve().then(() => {});
      fixture.componentInstance.requestInitialFocus();
      expect(focused).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(heading);
    });
    fixture.destroy();
    fixture.nativeElement.remove();
    flushMicrotasks();
    expect(heading.hasAttribute('tabindex')).toBe(false);
  }));

  it('should remove a temporary heading tabindex when the container is destroyed', fakeAsync(() => {
    const fixture = TestBed.createComponent(LegacyInitialFocusProbe);
    fixture.detectChanges();
    fixture.componentInstance._config.autoFocus = 'first-heading';
    const heading = fixture.nativeElement.querySelector('h2') as HTMLElement;
    fixture.componentInstance.requestInitialFocus();
    flushMicrotasks();
    expect(document.activeElement).toBe(heading);
    expect(heading.getAttribute('tabindex')).toBe('-1');
    fixture.destroy();
    fixture.nativeElement.remove();
    expect(heading.hasAttribute('tabindex')).toBe(false);
  }));
});


@Component({standalone: false, template: '<button>Motion content</button>'})
class LegacyMotionContent {}

for (const mode of ['enabled', 'di-disabled'] as const) {
  describe(`Owned legacy dialog ref teardown (${mode})`, () => {
    beforeEach(() => TestBed.configureTestingModule({
      imports: [MatLegacyDialogModule],
      declarations: [LegacyMotionContent],
      providers: [{provide: LEGACY_ANIMATIONS_TEST_OVERRIDE, useValue: mode}],
    }));

    it('should complete canceled opening without a stale opened notification', fakeAsync(() => {
      const dialog = TestBed.inject(MatLegacyDialog);
      const ref = dialog.open(LegacyMotionContent);
      const opened = jasmine.createSpy('opened');
      const completed = jasmine.createSpy('opening completed');
      const results: unknown[] = [];
      ref.afterOpened().subscribe({next: opened, complete: completed});
      ref.afterClosed().subscribe(result => results.push(result));
      ref.close('canceled');
      flush();
      expect(opened).not.toHaveBeenCalled();
      expect(completed).toHaveBeenCalledTimes(1);
      expect(results).toEqual(['canceled']);
      expect(ref.getState()).toBe(MatLegacyDialogState.CLOSED);
      expect(TestBed.inject(OverlayContainer).getContainerElement().childElementCount).toBe(0);
    }));

    it('should retain the first result through repeated and reentrant close', fakeAsync(() => {
      const close = spyOn(CdkDialogRef.prototype, 'close').and.callThrough();
      const ref = TestBed.inject(MatLegacyDialog).open(LegacyMotionContent);
      const before: unknown[] = [];
      const after: unknown[] = [];
      let instanceInAfterClosed: unknown;
      ref.beforeClosed().subscribe(result => {
        before.push(result);
        ref.close('reentrant');
      });
      ref.afterClosed().subscribe(result => {
        after.push(result);
        instanceInAfterClosed = ref.componentInstance;
      });
      ref.close('first');
      ref.close('repeat');
      flush();
      expect(before).toEqual(['first']);
      expect(after).toEqual(['first']);
      expect(close).toHaveBeenCalledTimes(1);
      expect(instanceInAfterClosed).toBeTruthy();
      expect(ref.componentInstance).toBeNull();
    }));

    it('should finish once when beforeClosed detaches the actual overlay', fakeAsync(() => {
      const close = spyOn(CdkDialogRef.prototype, 'close').and.callThrough();
      const ref = TestBed.inject(MatLegacyDialog).open(LegacyMotionContent);
      const overlay = TestBed.inject(CdkDialog).getDialogById(ref.id)!.overlayRef;
      const before = jasmine.createSpy('beforeClosed');
      const after = jasmine.createSpy('afterClosed');
      ref.beforeClosed().subscribe(result => {
        before(result);
        overlay.detach();
      });
      ref.afterClosed().subscribe(after);
      ref.close('detached');
      flush();
      expect(before).toHaveBeenCalledOnceWith('detached');
      expect(after).toHaveBeenCalledOnceWith('detached');
      expect(close).toHaveBeenCalledTimes(1);
      expect(ref.getState()).toBe(MatLegacyDialogState.CLOSED);
      expect(TestBed.inject(OverlayContainer).getContainerElement().childElementCount).toBe(0);
    }));

    it('should allow opening completion to detach without scheduling an exit', fakeAsync(() => {
      const ref = TestBed.inject(MatLegacyDialog).open(LegacyMotionContent);
      const overlay = TestBed.inject(CdkDialog).getDialogById(ref.id)!.overlayRef;
      const exit = spyOn(ref._containerInstance, '_startExitAnimation').and.callThrough();
      const after = jasmine.createSpy('afterClosed');
      ref.afterOpened().subscribe({complete: () => overlay.detach()});
      ref.afterClosed().subscribe(after);
      ref.close('completion');
      flush();
      expect(exit).not.toHaveBeenCalled();
      expect(after).toHaveBeenCalledOnceWith('completion');
      expect(ref.componentInstance).toBeNull();
      expect(TestBed.inject(OverlayContainer).getContainerElement().childElementCount).toBe(0);
    }));

    it('should release a ref whose owned container was destroyed before close', fakeAsync(() => {
      const close = spyOn(CdkDialogRef.prototype, 'close').and.callThrough();
      const ref = TestBed.inject(MatLegacyDialog).open(LegacyMotionContent);
      const before = jasmine.createSpy('beforeClosed');
      const after = jasmine.createSpy('afterClosed');
      ref.beforeClosed().subscribe(before);
      ref.afterClosed().subscribe(after);
      ref._containerInstance.ngOnDestroy();
      ref.close('destroyed');
      tick(100);
      flush();
      expect(before).toHaveBeenCalledOnceWith('destroyed');
      expect(after).toHaveBeenCalledOnceWith('destroyed');
      expect(close).toHaveBeenCalledTimes(1);
      expect(ref.componentInstance).toBeNull();
      expect(TestBed.inject(OverlayContainer).getContainerElement().childElementCount).toBe(0);
    }));
  });
}

@Component({
  standalone: false,
  template: '<button id="motion-first">First</button><input id="motion-second">',
})
class LegacyMotionFocusContent {}

describe('Owned legacy dialog disabled-motion focus order', () => {
  let dialog: MatLegacyDialog;
  let ngZone: NgZone;
  let origin: HTMLButtonElement;
  const control = (id: string) => document.getElementById(id) as HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MatLegacyDialogModule],
      declarations: [LegacyMotionFocusContent],
      providers: [LEGACY_NOOP_ANIMATIONS],
    });
    dialog = TestBed.inject(MatLegacyDialog);
    ngZone = TestBed.inject(NgZone);
    origin = document.createElement('button');
    document.body.appendChild(origin);
    origin.focus();
  });

  afterEach(() => origin.remove());

  it('should focus before afterOpened and keep focus moved by its observer', fakeAsync(() => {
    const opened: {active: Element | null; inZone: boolean}[] = [];
    // Like an event handler, this keeps the zone unstable until its microtasks drain.
    ngZone.run(() => {
      dialog.open(LegacyMotionFocusContent, {delayFocusTrap: false}).afterOpened().subscribe(() => {
        opened.push({active: document.activeElement, inZone: NgZone.isInAngularZone()});
        control('motion-second').focus();
      });
    });
    flush();
    expect(opened).toEqual([{active: control('motion-first'), inZone: true}]);
    expect(document.activeElement).toBe(control('motion-second'));
  }));

  it('should preserve afterOpened before delayed initial focus by default', fakeAsync(() => {
    const opened: (Element | null)[] = [];
    ngZone.run(() => {
      dialog.open(LegacyMotionFocusContent).afterOpened().subscribe(() => {
        opened.push(document.activeElement);
        control('motion-second').focus();
      });
    });
    flush();
    expect(opened).toEqual([origin]);
    expect(document.activeElement).toBe(control('motion-first'));
  }));

  it('should not wait for another zone turn when opened by a stability observer', fakeAsync(() => {
    const opened = jasmine.createSpy('opened');
    ngZone.onStable.pipe(take(1)).subscribe(() => {
      dialog.open(LegacyMotionFocusContent, {delayFocusTrap: false}).afterOpened().subscribe(opened);
    });
    ngZone.run(() => {});
    flushMicrotasks();
    expect(opened).toHaveBeenCalledTimes(1);
    flush();
    expect(opened).toHaveBeenCalledTimes(1);
  }));

  // The microtask cases end the dialog after noop motion finishes but before the zone is stable.
  for (const timing of ['synchronously', 'in a microtask'] as const) {
    for (const action of ['close', 'detach'] as const) {
      it(`should drop pending focus and afterOpened on ${action} ${timing}`, fakeAsync(() => {
        const opened = jasmine.createSpy('opened');
        const completed = jasmine.createSpy('completed');
        const closed = jasmine.createSpy('closed');
        let focused!: jasmine.Spy;
        ngZone.run(() => {
          const ref = dialog.open(LegacyMotionFocusContent, {delayFocusTrap: false});
          const overlay = TestBed.inject(CdkDialog).getDialogById(ref.id)!.overlayRef;
          focused = spyOn(control('motion-first'), 'focus').and.callThrough();
          ref.afterOpened().subscribe({next: opened, complete: completed});
          ref.afterClosed().subscribe(closed);
          const end = () => action === 'close' ? ref.close() : overlay.detach();
          if (timing === 'synchronously') {
            end();
          } else {
            Promise.resolve().then(end);
          }
        });
        flush();
        ngZone.run(() => {});
        flush();
        expect(focused).not.toHaveBeenCalled();
        expect(opened).not.toHaveBeenCalled();
        expect(completed).toHaveBeenCalledTimes(1);
        expect(closed).toHaveBeenCalledTimes(1);
        expect(document.activeElement).toBe(origin);
      }));
    }
  }

  it('should not emit afterOpened when initial focus closes the dialog', fakeAsync(() => {
    const opened = jasmine.createSpy('opened');
    const closed = jasmine.createSpy('closed');
    ngZone.run(() => {
      const ref = dialog.open(LegacyMotionFocusContent, {delayFocusTrap: false});
      spyOn(control('motion-first'), 'focus').and.callFake(() => ref.close('focused'));
      ref.afterOpened().subscribe(opened);
      ref.afterClosed().subscribe(closed);
    });
    flush();
    expect(opened).not.toHaveBeenCalled();
    expect(closed).toHaveBeenCalledOnceWith('focused');
  }));
});

for (const mode of ['enabled', 'di-disabled'] as const) {
  describe(`Owned legacy dialog motion (${mode})`, () => {
    beforeEach(() => TestBed.configureTestingModule({
      imports: [MatLegacyDialogModule],
      declarations: [LegacyMotionContent],
      providers: [
        {provide: MatLegacyDialogConfig, useFactory: () => {
          const config = new MatLegacyDialogConfig();
          config.restoreFocus = false;
          return config;
        }},
        {provide: MatDialogConfig, useExisting: MatLegacyDialogConfig},
        {provide: OverlayRef, useValue: {backdropClick: () => new Subject<MouseEvent>()}},
        {provide: LEGACY_ANIMATIONS_TEST_OVERRIDE, useValue: mode},
      ],
    }));

    it('should instantiate the original leaf constructor with the scoped legacy config token', () => {
      const fixture = TestBed.createComponent(MatLegacyDialogContainer);
      fixture.detectChanges();
      expect(fixture.componentInstance._config).toBe(TestBed.inject(MatLegacyDialogConfig));
      expect(fixture.componentInstance._config).toBe(TestBed.inject(MatDialogConfig));
      expect(fixture.componentInstance._config.ariaModal).toBe(true);
      expect(fixture.componentInstance._config.maxWidth).toBe('80vw');
      expect(fixture.componentInstance._state).toBe('enter');
      expect(fixture.componentInstance._animationsEnabled).toBe(mode === 'enabled');
      fixture.destroy();
      fixture.nativeElement.remove();
    });

    it('should cancel queued open work on actual fixture destruction', fakeAsync(() => {
      const fixture = TestBed.createComponent(MatLegacyDialogContainer);
      fixture.detectChanges();
      const states: string[] = [];
      fixture.componentInstance._animationStateChanged.subscribe(event => states.push(event.state));
      fixture.componentInstance.attachComponentPortal(new ComponentPortal(LegacyMotionContent));
      expect(states).toEqual(['opening']);
      fixture.destroy();
      fixture.nativeElement.remove();
      flush();
      expect(states).toEqual(['opening']);
      expect(document.querySelectorAll('.cdk-focus-trap-anchor').length).toBe(0);
    }));

    it('should preserve a close requested synchronously by an opening observer', fakeAsync(() => {
      const fixture = TestBed.createComponent(MatLegacyDialogContainer);
      fixture.detectChanges();
      const states: string[] = [];
      fixture.componentInstance._animationStateChanged.subscribe(event => {
        states.push(event.state);
        if (event.state === 'opening') {
          fixture.componentInstance._startExitAnimation();
        }
      });
      fixture.componentInstance.attachComponentPortal(new ComponentPortal(LegacyMotionContent));
      flush();
      expect(states).toEqual(['opening', 'closing', 'closed']);
      expect(fixture.nativeElement.classList.contains('mat-legacy-dialog-container-open')).toBe(false);
      expect(fixture.nativeElement.classList.contains('mat-legacy-dialog-container-opening')).toBe(false);
      fixture.destroy();
      fixture.nativeElement.remove();
    }));

    if (mode === 'enabled') {
      it('should settle a zero-duration open visibly even before an animation frame', fakeAsync(() => {
        const config = new MatLegacyDialogConfig();
        config.enterAnimationDuration = '0ms';
        config.exitAnimationDuration = '0ms';
        config.restoreFocus = false;
        config.autoFocus = 'dialog';
        TestBed.overrideProvider(MatLegacyDialogConfig, {useValue: config});
        const fixture = TestBed.createComponent(MatLegacyDialogContainer);
        fixture.detectChanges();
        const states: string[] = [];
        fixture.componentInstance._animationStateChanged.subscribe(event => states.push(event.state));
        fixture.componentInstance.attachComponentPortal(new ComponentPortal(LegacyMotionContent));
        tick(0);
        fixture.detectChanges();
        expect(states).toEqual(['opening', 'opened']);
        expect(fixture.nativeElement.classList.contains('mat-legacy-dialog-container-open')).toBe(true);
        expect(fixture.nativeElement.classList.contains('mat-legacy-dialog-container-opening')).toBe(false);
        expect(getComputedStyle(fixture.nativeElement).opacity).toBe('1');
        fixture.destroy();
        fixture.nativeElement.remove();
        flush();
        expect(states).toEqual(['opening', 'opened']);
      }));
    }
  });
}

let captured: Array<{cdk: CdkDialogRef; optional: CdkDialogRef | null; legacy: MatLegacyDialogRef<any>}> = [];

@Directive({standalone: false, selector: '[dialogRefProbe]'})
class DialogRefProbe {
  constructor() {
    captured.push({
      cdk: injectToken(CdkDialogRef),
      optional: injectToken(CdkDialogRef, {optional: true}),
      legacy: injectToken(MatLegacyDialogRef),
    });
  }
}

@Component({standalone: false, template: '<button dialogRefProbe>dialog</button>'})
class DialogRefContent {}

@Component({
  standalone: false,
  template: '<button id="origin">origin</button><ng-template><button dialogRefProbe>template</button></ng-template>',
})
class DialogRefHost {
  @ViewChild(TemplateRef) template!: TemplateRef<any>;
}

describe('legacy dialog content reference injection', () => {
  beforeEach(() => {
    captured = [];
    TestBed.configureTestingModule({
      declarations: [DialogRefProbe, DialogRefContent, DialogRefHost],
      imports: [MatLegacyDialogModule],
      providers: [LEGACY_NOOP_ANIMATIONS],
    });
  });

  for (const kind of ['component', 'template'] as const) {
    for (const method of ['legacy', 'cdk'] as const) {
      it(`retains ${kind} reference identity and ${method} close behavior`, fakeAsync(() => {
        const fixture = TestBed.createComponent(DialogRefHost);
        fixture.detectChanges();
        const origin = fixture.nativeElement.querySelector('#origin') as HTMLElement;
        origin.focus();
        const dialog = TestBed.inject(MatLegacyDialog);
        const ref = kind === 'component' ? dialog.open(DialogRefContent) :
          dialog.open(fixture.componentInstance.template);
        fixture.detectChanges();
        tick(250);
        fixture.detectChanges();

        const pair = captured[0];
        expect(pair.legacy).toBe(ref);
        expect(pair.cdk).toBeTruthy();
        expect(pair.optional).toBe(pair.cdk);
        expect(pair.cdk).not.toBe(pair.legacy as unknown as CdkDialogRef);
        const before: unknown[] = [];
        const after: unknown[] = [];
        ref.beforeClosed().subscribe(value => before.push(value));
        ref.afterClosed().subscribe(value => after.push(value));
        pair[method].close(`${method}-result`);
        fixture.detectChanges();
        tick(500);
        fixture.detectChanges();

        const result = method === 'legacy' ? 'legacy-result' : undefined;
        expect(before).toEqual([result]);
        expect(after).toEqual([result]);
        expect(dialog.openDialogs.length).toBe(0);
        expect(document.activeElement).toBe(origin);
        fixture.destroy();
      }));
    }
  }

  it('cleans up a CDK-closed nested child and a legacy-closed parent', fakeAsync(() => {
    const fixture = TestBed.createComponent(DialogRefHost);
    fixture.detectChanges();
    const origin = fixture.nativeElement.querySelector('#origin') as HTMLElement;
    origin.focus();
    const dialog = TestBed.inject(MatLegacyDialog);
    const outer = dialog.open(DialogRefContent);
    fixture.detectChanges();
    tick(250);
    const inner = dialog.open(DialogRefContent);
    fixture.detectChanges();
    tick(250);
    expect(captured.length).toBe(2);
    let innerAfter = 0;
    let outerAfter = 0;
    inner.afterClosed().subscribe(() => innerAfter++);
    outer.afterClosed().subscribe(() => outerAfter++);
    captured[1].cdk.close('child');
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(dialog.openDialogs.length).toBe(1);
    expect(innerAfter).toBe(1);
    expect(outerAfter).toBe(0);
    outer.close('outer');
    fixture.detectChanges();
    tick(500);
    fixture.detectChanges();
    expect(dialog.openDialogs.length).toBe(0);
    expect(innerAfter).toBe(1);
    expect(outerAfter).toBe(1);
    expect(document.activeElement).toBe(origin);
    fixture.destroy();
  }));
});
