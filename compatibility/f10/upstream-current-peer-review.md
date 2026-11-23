# Main upstream review through Material and CDK 22.3.0

The package declares Material and CDK `^22.1.7`. The [cutoff inventory](../inventories/upstream-delta-inventory-v22.2.0-to-v22.3.0.json) adds the 140 commits reachable from `v22.3.0` outside the frozen `v22.2.0` history. Ten prior-cutoff-only commits retain their frozen disposition obligations. Recomputed ancestry, all 150 direct parent edges, and the 668 raw changed-path records agree with the inventory. Its path-based scope hints identify review candidates.

Material and CDK 22.3.0 publish Git head `d4a76bb052d9054bdd3dd5bad7b7c8d992372a93`. The corresponding release tag resolves to `5c7b286a7684599f275a0f7b4b77752ae751b6bd`. Both have source tree `901e248d44053d1d425108bb646cfc8a60611dd1` and parent `9e5d595548ea65acc9fd000bcf279f66ea5d1a5c`. The inventory pins the frozen source and risk inputs, the published tarball integrities, and each compared diff-tree digest. [Release tag](https://github.com/angular/components/releases/tag/v22.3.0), [published source commit](https://github.com/angular/components/commit/d4a76bb052d9054bdd3dd5bad7b7c8d992372a93).

## Documentation-only changes

Replaying all 150 parent edges confirmed 668 raw path records. Sixteen new commits change Markdown outside the API goldens. Eleven touch only the upstream changelog. The other five address native forms guidance, Datepicker and Timepicker example spelling, installation and Google Maps documentation, a virtual-scroll wording correction, and native Tabs theme tokens. These findings cover each documentation diff. The runtime changes referenced by the documentation retain their own review obligations.

The installation-link change also reached the retained schematics guide. Its old fragment no longer existed in the local getting-started guide. The repaired link resolves to that guide's Install Angular Material heading. [Upstream patch](https://github.com/angular/components/commit/00f35c4eda2732de53db5a6af551656d9b853160), [retained guide](../../guides/schematics.md).

Seventeen cutoff commits change only the Angular Components documentation website. They cover site routing, fixture setup, animations, signals, styles and StackBlitz export templates. The exact replay checked 53 changed path occurrences. The packed legacy library contains zero matching site-source files. [StackBlitz template change](https://github.com/angular/components/commit/6a203b73fa794faae51d56e3eddce6f09796d1f8) · [Documentation routing change](https://github.com/angular/components/commit/38ec2d0c4e30be87156e7457127721585866d68a)

## Generated component tests and Google Maps

The current CDK and Material schematics remove `waitForAsync` from six generated component spec templates. The packed legacy collection exposes only `migrate-legacy`. The library and migration CLI contain zero component-generation templates. [Upstream schematic change](https://github.com/angular/components/commit/8239d0445b5849205f07574c7e46e8b2e28dab37)

Four changed files in the marker-clusterer patch belong to the deprecated and current Google Maps marker clusterers and their tests. The packed library and CLI contain zero `@angular/google-maps` references in their code and manifests. [Upstream Google Maps change](https://github.com/angular/components/commit/52a1ef36c68c763656aeb070bfa9b7fa24905894)

The async setup and fixture reuse refactors touch 54 test-file paths across two patches. Every changed path is a `.spec.ts` file. The retained Material 16 tests use the legacy runner and its own fixture inventory. [Upstream async setup changes](https://github.com/angular/components/commit/ce92a4d3f9032b80bda8c3113a41ab943401bca9) · [Upstream fixture reuse changes](https://github.com/angular/components/commit/278e05d5666d63339fabf0cda475e20ff2cd98bc)

## Upstream workspace build tooling

Seven cutoff commits update the Angular Components Bazel version, module graph or lock. Two pin Node 22.23.3 and then 22.23.4 for the upstream workspace. This release builds through `scripts/pack-library.mjs` in the pinned Chainman environment with Node 24.22.3 and pnpm 12.21.0. The published consumer Node ranges come from the library manifest and the consumer floor tests. [Upstream Bazel update](https://github.com/angular/components/commit/4343b246038282887c0f2325b9c8f87d7b0e3045)

Two further changes remove an obsolete Angular Components caretaker command and set dependency verification to warn when running upstream pnpm commands. The local workspace uses exact tool pins and checks lockfile supply-chain metadata under its own release policy. [Upstream caretaker cleanup](https://github.com/angular/components/commit/46f61fe01efe3d0cf5f85a6d59584ff01e4039f3) · [Upstream pnpm setting](https://github.com/angular/components/commit/270ece87aa66d7a58d51d67042d56aa2c453726e)

## Stepper icon-shape token

**Disposition for `9fb490792ecd2dc528c9c97769f71cbeb9a6b708` on main:** delegate icon shape to the installed Material Stepper. The upstream patch moves the literal border radius into a token slot, with a 50% M2 setting and the M3 full-corner setting. The legacy package ships the M2 Sass bridge and uses the peer component's runtime styles. Its bridge deliberately supplies the shared token set accepted by both peer releases. An unconditional `header-icon-shape` override would cause the 22.1.7 Sass compiler path to fail. The latest peer supports its own `mat.stepper-overrides` mixin for consumers who require 22.3.0. [Upstream patch](https://github.com/angular/components/commit/9fb490792ecd2dc528c9c97769f71cbeb9a6b708).

The packed `22.0.0-rc.0` tarball from main source `30273842a62c6d508c0deba30f664efd064a8a4e` has SHA-256 `20284bfd3d033867b78033e0a1c84a615ffffe5e41c98c22abbc894ac9d7a1a4`. A clean npm consumer installed it with Angular, CDK and Material 22.3.0. Angular AOT compilation with `strictTemplates` and declaration checks compiled a standalone Stepper containing legacy form fields, reactive inputs and Select options, Button, and Tooltip. The emitted consumer JavaScript has SHA-256 `0154865fb4159615bce935fe8b1b722e8f49533534b4796c72ddeeae792cf7c6`.

Dart Sass 1.104.1 compiled the candidate and native M2 Stepper theme mixins from the same Indigo/Pink light theme at density 0 into one scoped stylesheet, SHA-256 `f450b783ed0b6bcb1060e5c695e2933679597a92b4754899dd06ac3fa7e59c2b`. A declaration-order comparison found identical effective values for all 28 shared root tokens and both accent and warn variant maps. Hover and focus use the peer's 4% and 12% color mixes. Only the native theme emitted `header-icon-shape: 50%`. A separate override compiled to `--mat-stepper-header-icon-shape: 9px` on Material 22.3.0 and produced an invalid-token error on the installed 22.1.7 floor.

These are AOT, source, and Sass observations for the current compatible peer. Full browser and source audit acceptance remain separate release checks, and the other added upstream changes still require review.

## Optional form-field notifications and signal-backed state

**Disposition for `423124816faa75f8136b881c29644a9b39bf4f53` on main:** adapt the expanded control contract where it reaches the owned legacy form field. The legacy entry point reexports the installed Material control token. Material 22.3.0 makes its notification stream optional and permits signals for state values used by the legacy host and template. The older candidate accepted a valid control at AOT and then threw in `ngAfterContentChecked` while subscribing to `null`. [Upstream patch](https://github.com/angular/components/commit/423124816faa75f8136b881c29644a9b39bf4f53).

Commit `fb4395c867538ab9bbe01c4b7eaf00b77008d49a` makes the subscription optional, reads signal values in the legacy host and template, and observes the error and described-by signals for ARIA updates. The effect is tied to the active control and is destroyed on replacement or form-field teardown. Existing controls continue to supply plain values and observable notifications. This work covers legacy rendering of projected controls. Native Material implements the broader signal forms API.

The clean tarball from that commit has SHA-256 `2ee8c6cc4c85034def2071a2b345b50dd9dcc594ddc6d6549522142ec01bab7e`. The [consumer fixture](../../tests/fixtures/form-field-current-peer/consumer.ts) compiled with Angular 22.3.0 and strict AOT type checking. Its server-rendered output passed the [fixture assertions](../../tests/fixtures/form-field-current-peer/assert-states.mjs) for initially inactive and active controls, a signal update after application bootstrap, and a classic input. The original tarball failed on the same fixture. With Angular and Material 22.1.7, the classic input's full server-rendered output was byte-for-byte identical before and after the fix.

## Inert descendants and Dialog's default initial focus

**Disposition for `92b97f6fb188fc2b686d027f50ae58dd8ff7812b` on main.** The package delegates the default first-tabbable search and persistent keyboard trap to public CDK focus traps. The owned selection helper calls `FocusTrapFactory.create(element, true).focusInitialElement()`. CDK's first and last tabbable searches use its `InteractivityChecker`. CDK 22.3.0 rejects elements within an inert subtree before its geometry check. The original Material 16.2.14 CDK source and the installed 22.1.7 floor lack that check. [Upstream patch](https://github.com/angular/components/commit/92b97f6fb188fc2b686d027f50ae58dd8ff7812b).

The [packed Dialog fixture](../../tests/fixtures/dialog-current-peer-inert/consumer.ts) renders an inert button before an ordinary button and records focus at `afterOpened`. It compiled with strict AOT and ran in sandboxed Chromium 158 with the same `2ee8c6cc4c85034def2071a2b345b50dd9dcc594ddc6d6549522142ec01bab7e` tarball in both consumers. At 22.3.0 the checker rejected the inert button and Dialog focused the ordinary button. At 22.1.7 the checker accepted both buttons as focusable and the active element had no ID when Dialog opened. The accessibility fix is inherited on CDK 22.3.0 and the floor retains the historical limitation. This fixture covers default initial focus. The owned explicitly selected heading and selector paths and anchor wrapping require their own observations.

## Overlay attachment and navigation

CDK 22.1.7 exports `getAttachedOverlays` from its overlay entry point. CDK 22.3.0 omits that export, and both installed peers expose `Overlay`, `OverlayRef`, `CdkConnectedOverlay` and `FullscreenOverlayContainer`. The packed legacy library and migration CLI contain no reference to `getAttachedOverlays`. [Upstream export change](https://github.com/angular/components/commit/a9cb8a3b0d97eccbde712051465dfb0e1f45d520)

For applications using CDK Drag Drop alongside the legacy library, the installed CDK owns bounded touch dragging. Simulated Chromium touch events with one touched element moved the drag target 100 px on each axis on both tested peers. Adding a stationary touch on a second element left the target at its origin on 22.1.7. On 22.3.0 it reached the same bounded position as the single-touch case. Both Angular modes agreed. [Upstream touch coordinate change](https://github.com/angular/components/commit/84a2366bb1b0912dcdb6f767c9507a5ee1cc916f)

The earlier `b513b50bb44fc17d28e9d022f9eba609d5e4b509` fix runs `CdkConnectedOverlay.positionChange` inside Angular's zone. Packed Legacy Select receives that directive event when settling panel position and scrolling to the active option. Chromium observed the expected zone on both installed peers. Removing the peer wrapper in a control bundle changed the zone used for settling in zoneful apps. Legacy Menu subscribes directly to `FlexibleConnectedPositionStrategy.positionChanges`, where it retains its own zone wrapper for class updates. [Original CDK fix](https://github.com/angular/components/commit/b513b50bb44fc17d28e9d022f9eba609d5e4b509).

**Disposition for `198f43d3b25fbf48c55bac6f5afdc0e6794f2d29` on main.** The attachment bookkeeping lives in the peer's `OverlayRef`. The patch replaces its local Set and function with a readonly signal and uses untracked writes on attach, detach, and dispose. The authored legacy TypeScript has no reference to either attachment roster. The public methods used by the owned components retain their signatures. This is a source-level disposition for the peer-owned attachment bookkeeping. [Upstream patch](https://github.com/angular/components/commit/198f43d3b25fbf48c55bac6f5afdc0e6794f2d29).

**Disposition for `3de1f05411f9e723df57f97f83d2431c58fb1dad` on main.** CDK Overlay owns navigation-driven disposal. Legacy Dialog derives the `closeOnNavigation` type from the installed Material configuration and forwards the supplied value to CDK Dialog. A strict packed declaration probe accepted both booleans at 22.1.7 and 22.3.0 and accepted the two new string settings at 22.3.0. The installed floor rejected `url-change` on both Legacy Dialog and CDK Overlay. The probes rejected a deliberately unknown setting at each peer. [Upstream patch](https://github.com/angular/components/commit/3de1f05411f9e723df57f97f83d2431c58fb1dad).

Chromium 151 ran the packed library with SHA-256 `fe315f02396be246764ff31b6fcb8c15434e89ad52e9818dfd4f63386e3c05ad` in zoneful and zoneless apps. On both peers, `false` kept the dialog and raw overlay open and `true` closed them only when the browser went Back. The explicit `pop-state` setting behaved like `true` on 22.3.0. With `url-change`, a single dialog closed on `Location.go()`. When two overlays used `url-change`, the first closed and the second remained open. The result matched for native Material Dialog and Legacy Dialog.

The observed behavior follows two upstream paths. Angular Location iterates its listener array in place, and CDK removes its listener during disposal. With the dialog registered first, its close path can call disposal again and remove the remaining overlay's listener. In that case the remaining overlay also stayed open on Back. A browser control that iterated a copy of the listener array delivered the navigation to both overlays. The legacy package delegates this opt-in policy and documents the inherited limitation. The diagnostic control changes the browser bundle only. [Angular Location at 22.3.0](https://github.com/angular/angular/blob/53ef99a543e037b64c596e9c3e147cb365062cea/packages/common/src/location/location.ts), [CDK OverlayRef at 22.3.0](https://github.com/angular/components/blob/5c7b286a7684599f275a0f7b4b77752ae751b6bd/src/cdk/overlay/overlay-ref.ts).

## Slider tick rendering on the server

**Disposition for `52264e481bcefa05dd177f7eb06a144eea8f40fb` on main.** The legacy Slider uses a single repeating CSS background for ticks. Its computation sets one background size and one transform regardless of the number of steps. The template contains one static tick track per Slider. The native Material patch guards its distinct tick array until the peer Slider has a measured width. [Upstream patch](https://github.com/angular/components/commit/52264e481bcefa05dd177f7eb06a144eea8f40fb).

The [packed SSR fixture](../../tests/fixtures/slider-current-peer-ssr/consumer.ts) compiled with strict AOT at 22.1.7 and 22.3.0. Each server render produced two tick tracks, one for a ten-step Slider and one for a million-step Slider. The output retained the wider Slider's ARIA maximum and value and had the same 10,435-byte length on both peers. The runtime package digest was `2ee8c6cc4c85034def2071a2b345b50dd9dcc594ddc6d6549522142ec01bab7e`.

## Select panel animation fill

**Disposition for `7fd184a74d07ec6dba0f53fd805c01022893bb67` on main.** The upstream peer sets forward fill on its native Material panel enter and exit keyframes. The legacy selectors add the `.mat-select-panel` class and win over the respective native rules when both stylesheets are present. The owned implementation uses a distinct enter keyframe with width interpolation and an exit keyframe that already uses forward fill and delays the fade. The more specific owned rules continue to control the legacy panel. This is a source disposition for the peer rule. The effect of changing the legacy enter fill mode would require its own comparison against the historical behavior. [Upstream patch](https://github.com/angular/components/commit/7fd184a74d07ec6dba0f53fd805c01022893bb67).

## Resize-observer replay

**Disposition for `2163de0fe01658260e0e40668574abf10181b999` on main.** The patch filters each replayed observation batch to entries for the subscribed element. The owned Tabs header uses direct browser `ResizeObserver` instances. Its viewport measurement observes one element at a time, and the separate content branch intentionally observes a group of tab items in one scope. The shared observer belongs to the peer. Components using it inherit the 22.3.0 fix. [Upstream patch](https://github.com/angular/components/commit/2163de0fe01658260e0e40668574abf10181b999).

## DOM portal insertion

**Disposition for `e59fce84bf72` on main.** The owned Dialog and Snack Bar container methods delegate DOM portal attachment to their public `CdkPortalOutlet` instances. Ordinary element outlets still append the content in both peers. For a comment-backed outlet, CDK 22.3.0 inserts content before the comment instead of appending to its parent. A strict AOT Chromium fixture using the public peer outlet observed the payload after the trailing sibling on 22.1.7 and before it on 22.3.0. Both peers restored the original sibling order on detach and reported that the outlet was empty. The owned container templates place the outlet at the end of its parent, so their standard templates have no following element at that position. This observation covers the peer's DOM-portal order. An application that supplies a custom outlet layout sees its installed CDK behavior. [Upstream patch](https://github.com/angular/components/commit/e59fce84bf72).

## Nested virtual scrolling

**Disposition for `aa1afc744ac9` on main.** The patch changes how `CdkVirtualForOf` obtains a parent scrollable in nested lists. The authored legacy package has zero references to `CdkVirtualForOf`. Applications composing the peer directive with legacy components use their installed CDK's scoping logic. The owned table and its CDK table base leave virtual-loop provision to the application. This is source evidence about peer ownership and leaves consumer-specific nesting tests open. [Upstream patch](https://github.com/angular/components/commit/aa1afc744ac9).

## SVG icon handling

The two fixes are inherited through Material's `MatIcon` and `MatIconRegistry`. One preserves the document origin when resolving an SVG reference. The other omits event attributes when creating an SVG from a symbol. The legacy package supplies M2 Sass for icon styles. Its Chips tests import the peer's `MatIconModule` and `MatIconHarness`. Applications using the peer Icon at 22.1.7 retain that version's SVG behavior. The source review covers ownership of these two paths. [Origin fix](https://github.com/angular/components/commit/f7e3a012f729bc1ef562d0b39e05272614f736c1), [attribute fix](https://github.com/angular/components/commit/cffa9cfea89ec1f1ec32295a5d1670172db4b653).

## Input events in Testbed

CDK 22.3.0 makes simulated input and selection-change events bubble and keeps the fallback focus and blur events non-bubbling. Legacy harnesses take the installed CDK's public testing environment through their test elements. The separate owned historical spec helpers dispatch the same non-bubbling synthetic input events as before, and the maintained historical runner uses those helpers in Angular component specs. Browser-generated events still follow the browser's own propagation. This is a source disposition for the separation between peer harness behavior and the historical fixtures. [Upstream patch](https://github.com/angular/components/commit/315a7757111111c62573b01526d091e39d7bf82d).

The packed `MatLegacyNativeSelectHarness` is the same public class as the installed Material harness. Chromium 151 verified that both peers update the Angular form control for single and multiple selection in both modes. Repeating a selection generated no change events on CDK 22.1.7. CDK 22.3.0 generated one bubbling change per chosen option, including repeated choices. Calling the lower-level `TestElement.selectOptions()` with no arguments on a multiple select cleared it at 22.1.7 and preserved the selection at 22.3.0. The public harness expects a filter that matches an option, so the empty call in this test uses the test element directly. [Native selection dispatch change](https://github.com/angular/components/commit/da32d4f646a18adf1befaf5f0b844951c1694f58).

## Lazy menu reopen context

CDK 22.3.0 refreshes the CDK Menu portal when its trigger data changes. The legacy menu attaches its own lazy content with `this.menuData` on each open. Its content directive passes that context on every portal attachment. In the packed historical run on Chromium 151 at the 22.1.7 floor, the same lazy panel rendered `one` from its first legacy trigger and `two` after close and reopen from its second trigger. The source review also found that a reused trigger reads its current data along the same attachment path. [Upstream patch](https://github.com/angular/components/commit/94fc67886dc073c390a4fe310806771b6eabc73e).

## Required validation for Boolean controls

The native Checkbox and Slide Toggle suppress their component-level required validator when a signal form supplies that validation. The owned legacy components use separate classic Forms directives with selectors for `formControl`, `formControlName`, and `ngModel`. The signal form template uses `formField`, so those classic directives stay outside its validation path. [Checkbox patch](https://github.com/angular/components/commit/79af796a9aa6c9348a045cda76532c13798717db), [Slide Toggle patch](https://github.com/angular/components/commit/19c1610274069dc8d40e7a947995027348acc752).

An AOT consumer with strict templates rendered the unchecked required variants from tarball `2ee8c6cc4c85034def2071a2b345b50dd9dcc594ddc6d6549522142ec01bab7e`. With Angular and Material 22.1.7, each legacy control reported one required error and each native control reported two. With Angular and Material 22.3.0, all four controls reported one required error. The result covers initial signal-form validation and the required state rendered by the legacy input elements.

## Checkbox and Radio harness labels

The native harness fixes follow the peer's moved label content. The legacy Checkbox harness reads `.mat-checkbox-label`. The legacy Radio harness reads `.mat-radio-label-content` and uses `.mat-radio-label` for interaction. Those selectors match the owned templates. [Checkbox harness patch](https://github.com/angular/components/commit/ea588da1ece60b96f3bf2a942d1443d22422fd1a), [Radio harness patch](https://github.com/angular/components/commit/a8808e252a5f737c11b31010d5498daf89332fb0).

In Chromium 151, the packed legacy harnesses read the component labels and checked the controls in both Angular modes at 22.1.7 and 22.3.0, including after the test inserted a competing label before each control's markup. In the same probe, native harness text lookup selected that competing label at 22.1.7 and the component label at 22.3.0. Native Radio interaction worked with ordinary markup on both peers. Its click locator still selected the competing label in the artificial fixture because the upstream Radio patch only specializes the text locator.

## Native Datepicker input validation and period button

Material 22.3.0 revalidates the Datepicker input when the parse state changes and the control value stays the same. The application uses the installed Material Datepicker directives. The legacy form-field harness locates the installed Datepicker and Date Range harnesses, and the legacy Input entry point shares Material’s public input-value accessor token. [Native Datepicker input change](https://github.com/angular/components/commit/3f9f22ba985eb7f85e812aa66a75ec7b143fd756)

With the packed Legacy Form Field and Input, the installed Datepicker produced the same Signal Forms errors as a standalone native Datepicker in both Angular modes. At the 22.1.7 floor, entering invalid text into an empty input left the parse error absent. Erasing invalid text entered after a valid date left the parse error set. At 22.3.0 the two transitions set and cleared the parse error correctly while the model remained `null`. These observations cover parse-state changes for a single input. Range-filter validation has its own compatibility entry.

The period button rule gains an element qualifier so its minimum width and margins win over the native Material Button rules. The legacy Datepicker Sass assigns theme tokens and scopes its fixed-density geometry to the calendar navigation icon buttons. The peer’s calendar component stylesheet owns the period button selector. [Native calendar style change](https://github.com/angular/components/commit/d1a4c23fdd1efb9cf4f7aa79b296a0bda85e5bf3)

With the packed legacy Input and Form Field, Chromium measured a `64px` minimum width on 22.1.7 when the Datepicker rendered before the first native Button. Rendering a Button first yielded `0px`. Material 22.3.0 yielded `0px` in both orders. Adding the compiled legacy Datepicker theme alongside the native Button theme preserved these results, and both peers used `8px` horizontal margins in all cases.

## Angular Tab input changes

The native `MatTab` now uses `Object.hasOwn` to detect label and disabled input changes. Angular 22.1.7 and 22.3.0 both supply ordinary change objects at this hook. A Chromium fixture observed Angular deliver the expected keys for label-only, disabled-only, and combined updates. The packed Legacy Tabs header and native Tabs header displayed the new label and disabled state in both Angular modes. The legacy package retains its existing hook for this framework call path. The same upstream commit changes separate CDK helpers, website code, lint rules, and compiler settings. The released library has its own ES2022 compiler profile. [Upstream patch](https://github.com/angular/components/commit/508b45a09970).

## Angular Aria directives and behaviors

Thirteen upstream changes are confined to Angular Aria implementation, tests, and API goldens. The [per-commit review](upstream-current-peer-aria-v22.3.0.json) records each affected behavior and authenticates the parent-relative changes against the published 22.3.0 source tree.

The legacy package sources and the packed JavaScript and declarations contain no `@angular/aria` references. The published CDK and Material 22.3.0 JavaScript and declarations also contain no references. Their manifests mention Angular Aria solely in `ng-update.packageGroup`, which coordinates framework migration versions. The thirteen changes apply to applications that opt into Angular Aria separately.

## Native Chip touch target and leading icon

The three patches add the 48 px touch target at default M2 density and a separate leading-icon slot to native Chips. The owned legacy Chip keeps its original avatar and trailing-icon directives. The package's unprefixed Chip Sass applies to native Material's selectors, so the current-peer test combined both sets of Chip theme mixins. [Touch target change](https://github.com/angular/components/commit/c0207b5d84a2903ed846b2ef82698f212bdf0b27), [leading icon change](https://github.com/angular/components/commit/c60928437494), [icon shape fix](https://github.com/angular/components/commit/78e0484efd4b2d71a9f78fa4d6077d47486ca97c).

Strict AOT and sandboxed Chromium 158 with Material 22.3.0 and the packed legacy library showed a 32 px native Chip and a 48 px touch target with both the peer theme alone and the combined theme. The leading icon had a 0 px border radius under both. The combined compact theme showed a 28 px Chip and hid the touch target, following the peer's density setting. A legacy Chip rendered its owned avatar under the legacy theme. These observations cover render and density behavior in the tested scopes.

## Nested CDK virtual scrolling

CDK 22.3.0 scopes the injected scrollable to each virtual repeater so a nested viewport can choose its own scroll target. Chromium 151 measured that change in both Angular modes. With an outer viewport bound to the window, scrolling the inner viewport to the same item moved the window by 200 px at 22.1.7 and moved the inner viewport by 200 px at 22.3.0. Removing the new provider from the 22.3.0 test bundle restored the earlier behavior. An ordinary packed Legacy Table rendered a data row in the same app at both peer versions. [Virtual scrolling change](https://github.com/angular/components/commit/aa1afc744ac9e50f331204d43058407b0329624a).

## CDK shared resize delivery

The shared CDK observer now filters each emitted batch before replay. When two elements resized during the same native delivery, Chromium 151 observed both entries in each element's subscription at 22.1.7 and just the subscribed element's entry at 22.3.0. A late subscriber received the same filtering on replay. Restoring the old peer predicate in the 22.3.0 test bundle reproduced the earlier behavior. The packed Legacy Tabs use their own ResizeObserver and switched from the first to the second tab in the same app. These results held in both Angular modes. [Shared observer change](https://github.com/angular/components/commit/2163de0fe01658260e0e40668574abf10181b999).

## CDK portal anchor placement

CDK 22.3.0 inserts a moved DOM node or externally created component at the template outlet's comment anchor. Chromium 151 observed both placements between the surrounding siblings at 22.3.0 and after both siblings at 22.1.7. Restoring append behavior in the 22.3.0 test bundle reproduced the floor placement. Element outlets appended content and detaching the DOM portal restored the original node to its original position on both peers. The packed Legacy Dialog and Snack Bar also opened and dismissed their template content in the same app at both peer versions and in both Angular modes. [Portal outlet change](https://github.com/angular/components/commit/e59fce84bf725602ca237e3c55019c2942227248).

## Reopening menus after data changes

CDK 22.3.0 creates a fresh menu portal when the data object changes. In Chromium 151, both CDK button and context menus reopened with the initial message at 22.1.7 and the updated message at 22.3.0. Restoring the earlier cache condition reproduced the initial message on reopen. The packed Legacy Menu attaches the current data to its own lazy template and displayed the updated message on both peers. These results held in both Angular modes. [CDK menu data change](https://github.com/angular/components/commit/94fc67886dc073c390a4fe310806771b6eabc73e).

## Focus within inert subtrees

CDK 22.3.0 skips inert elements and their descendants during focusability checks. In Chromium 151, a CDK focus trap selected the last usable control, and the packed Legacy Dialog with `autoFocus: 'first-tabbable'` selected the first usable control. With CDK 22.1.7, attempting to focus an inert control left focus on the trigger in both tests. The stock Material 16.2.14 Legacy Dialog showed the same behavior. Removing the new predicate from the 22.3.0 test bundle reproduced the earlier result. Both Angular 22 modes passed the same checks, and dialog dismissal kept or restored focus to the trigger in all tested cases. [CDK inert focus change](https://github.com/angular/components/commit/92b97f6fb188fc2b686d027f50ae58dd8ff7812b).

## Required Checkbox and Slide Toggle fields in Signal Forms

With Signal Forms, native Checkbox and Slide Toggle reported two required errors at Material 22.1.7 and one each at 22.3.0. The packed Legacy Checkbox and Slide Toggle reported one each on both peers. Their validators apply to reactive and template-driven forms, and Signal Forms supplies the required rule in this fixture. Chromium 151 verified the required state on the rendered controls and checked that selecting and clearing each control cleared and restored the error in both Angular modes. Restoring the earlier native validator conditions at 22.3.0 reproduced the duplicate errors. [Checkbox validation change](https://github.com/angular/components/commit/79af796a9aa6c9348a045cda76532c13798717db), [Slide Toggle validation change](https://github.com/angular/components/commit/19c1610274069dc8d40e7a947995027348acc752).

## Fullscreen overlay and drag previews

CDK 22.3.0 removes Gecko and Microsoft fullscreen aliases while retaining the standard and WebKit properties. The authored library has no direct reference to `FullscreenOverlayContainer` or CDK Drag and Drop. An application can still provide the public fullscreen container for Legacy Dialog. On CDK 22.1.7 and 22.3.0, a real click in Chromium 151 moved the same overlay element from the body into the fullscreen region. The packed Legacy Dialog opened and closed inside that region, and the CDK drag preview rendered there during a pointer drag. Leaving fullscreen returned the overlay element to the body. Both Angular modes produced the same results. [CDK overlay change](https://github.com/angular/components/commit/f6c2a193ec4ad454beeafc74469103fecfc96a12), [CDK drag change](https://github.com/angular/components/commit/cc3829f624b523d05397cf2d66c5e3d054070d0c).

## Upstream release metadata

The 12 release commits cover 10 additions and two frozen-cutoff commits. All 22 changed file occurrences are entries in Angular Components' changelog, the root package version, or the upstream Renovate branch list. The JSON comparisons confirm that only the version or branch list changed. The local release independently declares `@ngx-compat/material-legacy@22.0.0-rc.0` with Material and CDK `^22.1.7`. [Upstream next-branch transition](https://github.com/angular/components/commit/a331918683b76b81acf2f48d4f8c46d8553d27a5), [Upstream 22.3.0 release](https://github.com/angular/components/commit/5c7b286a7684599f275a0f7b4b77752ae751b6bd).
