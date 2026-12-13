---
name: best-in-class-ios
description: Build, review and polish iOS and iPadOS apps (Swift, SwiftUI, UIKit) the way Jordan Morgan's series "A Best-in-Class iOS App" teaches, distilled into 95 chapter references across Accessibility, Design, User Experience, Frameworks and a dev-tips Journal. Use it whenever an iOS screen or feature is built or reviewed and how it looks, feels or behaves matters. Covers VoiceOver, Dynamic Type, Reduce Motion, navigation, bars, modals, color, copy, gestures, iPad, onboarding, paywalls, launch time, scrolling, search, loading and empty states, haptics, context menus, undo, keyboard and pointer, SF Symbols, widgets, App Intents, Spotlight, notifications, CloudKit and CKSyncEngine, drag and drop, multiple windows, privacy, App Clips, Quick Actions, URL schemes, simctl and Info.plist keys. Also use it when asked if an iOS app feels native, accessible or polished, or for an audit against best practices, even without naming the book.
---

# A Best-in-Class iOS App

This skill holds Jordan Morgan's series *A Best-in-Class iOS App* (2025 edition, about 1,460 pages), distilled
into one reference file per chapter. The book's thesis is that design is the most important thing in an iOS app.
Design here means how the app looks and feels, the emotion it evokes, and how it uses the technology. Knowing an
API is never enough. The care with which you apply it is what makes an app best in class.

## How to use it

1. **Find the chapters the task touches.** Use the index below. Most tasks need one to three files, and a full
   audit needs a pass per book. Topics can live in an unexpected book: Dynamic Type is in Accessibility, and text
   display is in UX (`text-that-works.md`). If the index misses something, search the references:
   `grep -ril "<api or topic>" ~/.claude/skills/best-in-class-ios/references/`.
2. **Read those files before writing code.** Each one has a Core idea, Guidance with the author's numbers and
   opinions, APIs and code (SwiftUI and UIKit), Pitfalls, and a Checklist.
3. **Build with the guidance, then verify against the file's Checklist.** In a review, report each finding with
   the chapter it comes from, so the user can tell the book's advice from your own.
4. **Say so when the book is silent.** `references/about-the-book.md` lists what the series leaves out: games,
   ARKit, Apple Pay, HealthKit, CarPlay, Catalyst, HomeKit, MusicKit, Wallet and others. For those, don't claim
   the book's backing.

### Edition caveats
- The 2025 text targets roughly the iOS 17-18 SDKs. The design chapters date from the iOS 15 era. The book has
  no Liquid Glass or iOS 26 design guidance. For that, pair this skill with `swiftui-expert-skill` or `ios-design`.
- Where a reference carries a `Note:` line, the book's API is deprecated or its sample had a bug. Follow the note.
- Distillers fixed obvious typos in the book's code, and the references flag each fix. Before relying on an exact
  API signature from memory, check it against the current SDK.

## Principles that run through all five books

These come up in chapter after chapter. Apply them by default, even when no single reference is loaded.

**Use the system, then polish it.** Stock controls, semantic colors, text styles, SF Symbols, the share sheet,
`.searchable`, sheets with detents, Quick Look, `SFSafariViewController`, the PencilKit tool picker and
`LocalAuthentication` come with accessibility, localization and platform conventions included. Standard controls
give you about 90% of accessibility for free. Build custom UI only when the stock version truly cannot do the
job, and then do the accessibility work it skipped.

**Feel before looks.** The UX book is about how the app feels. Never block the user. Cold launch to first frame
should stay under about 400 ms, so defer heavy work and load in the background. Micro animations, haptics and
animated reloads confirm an action or show what changed. Keep them short (under about a second), make each one
purposeful, and use them sparingly. Don't animate cached data or wholesale layout swaps.

**Never trap or hide.** No core action is gesture-only. Gestures are shortcuts beside a visible control, and
every one has an accessible equivalent (`accessibilityActivate`, escape, magic tap, custom actions). Every modal
can be dismissed, including with VoiceOver's escape gesture (`accessibilityPerformEscape`). Onboarding can be
skipped and reopened. A paywall has a visible close button and never appears right after launch. Every menu
action can also be reached another way.

**Accessibility is the baseline, never a sprint task.**
- Every piece of text uses a text style with live updates (`adjustsFontForContentSizeCategory`). Text wraps
  instead of clipping, stacks flip to vertical at accessibility sizes, and content that grows sits in a scroll
  view. Test the smallest and the largest size.
- React to every preference live (Reduce Motion, Reduce Transparency, Bold Text, Invert Colors, Differentiate
  Without Color, Button Shapes) through `@Environment` or change notifications. Never read a preference once.
- Build animated UI in its end state, and set the start state only when motion is allowed.
- Cut swipes per task. Flatten a cell into one label and restore its functions as custom actions. Put dense
  detail in custom content (`AXCustomContent`) and in rotors.
- Never convey meaning by color alone.
- Test with the real tools: VoiceOver with Screen Curtain, Voice Control overlays, and the Accessibility
  Inspector on a device. Zero audit warnings does not mean the work is done.

**Design on purpose.**
- Write a one-sentence mission (problem, audience, smallest version) and measure every feature against it. Cut
  features before you cut quality.
- Navigation should be invisible. Use stack, tab or sidebar conventions, and break one only when the result
  still feels at home (clarity, then deference, then depth).
- Key layout off size classes, never `userInterfaceIdiom`. Design the iPad on purpose: sidebars, inline editing
  and fewer modals. Assume multiple windows, and keep per-window state out of singletons.
- Color: choose text colors first. Use semantic asset-catalog colors with dark and high-contrast variants, keep
  the palette small, and check contrast.
- Copy is specific and human, including loading text. Playfulness is optional, ignorable and rare.

**Be truthful about time and state.**
- Use determinate progress when a wait can pass 10 seconds, and add a message after about 5 seconds. Never fake
  progress, and match skeleton screens to the real layout.
- React to system state as it changes: Low Power Mode, thermal state, account changes and traits.
- Keep restored and handed-off state small: identifiers and primitives in `NSUserActivity`.

**One model, many surfaces.**
- `Codable` and `Transferable` models make persistence, export, AirDrop, drag and drop and sync cheap.
- One code path should feed many surfaces. App Intents drive Siri, Shortcuts, widgets and the Action button. Core
  Spotlight and `NSUserActivity` share one attribute set. Shared code lives in a package, with App Groups.
- Surfaces that Apple budgets have hard caps: 4 Quick Actions, a daily widget reload budget, 10 App Shortcuts.
  Spend them on the highest-value items.
- Sync: the server is the source of truth. On iOS 17+, use `CKSyncEngine`, persist its state token, create your
  own zone, and make deletes explicit.

**Privacy and trust.**
- Ask for permission in context, after stating the benefit, and re-check authorization on every access.
- Collect the minimum, process on-device, explain any tracking and offer an opt-out, and audit third-party SDKs.
- Blur sensitive UI until Face ID succeeds, and again when the app goes to the background.
- Treat every external entry point (URL schemes, Universal Links, Quick Actions) as untrusted input. Never put a
  destructive action behind a URL.
- Always finish what the system hands you: call `completionHandler()`, `completeRequest` and `cancelRequest`.

**Measure, don't guess.** Profile Release builds with Instruments, MetricKit, Organizer and `vmmap` before and
after a change. To reach a state for testing, use scheme launch arguments, environment variables and `simctl`
instead of editing code.

## Audit workflow (when asked to review an app or screen)

Run one pass per book, in this order. Each pass loads only the files that match what the screen has.
1. **Accessibility**: `mindset-and-basics`, `voiceover`, `dynamic-type`, `adaptable-interfaces`, plus
   `custom-and-system-actions`, `navigation-and-interactions` and `swiftui-techniques` where custom controls,
   modals or gestures exist.
2. **Design**: `navigation`, `bars`, `modality`, `color`, `copy`, `gestures`, `device-considerations`,
   `feeling-at-home`.
3. **User experience**: whichever apply of `launch-time`, `scrolling-performance`, `loading-states`,
   `reloading-data`, `search`, `onboarding`, `in-app-purchases-and-subscriptions`, `text-that-works`,
   `sf-symbols`, `haptics`, `context-menus`, `undo-and-redo`, `leveraging-hardware-keyboards`,
   `the-pointer-on-ipados`.
4. **Frameworks**: only those the app uses or clearly should use, such as `widgetkit`, `siri-shortcuts`,
   `spotlight-search`, `notifications`, `security-and-privacy` and `multiple-windows-and-scenes`.

Report findings ranked by user impact. For each one give the location (file:line), the problem, the book's rule
and its chapter, and the fix. Mark it as a book rule or your own judgment.

## Index

All paths are relative to `references/`.

### About
- `about-the-book.md`: the series, its organization, the author's stance, and the not-covered list.

### Book 1, Accessibility (`accessibility/`)
- `mindset-and-basics.md`: where to start; labels, hints, values, traits; `UIAccessibilityElement`; grouping
- `voiceover.md`: VoiceOver testing, Screen Curtain, layout and screen changes, modal traps, cells with many labels
- `rotor-control.md`: custom rotors (UIKit, SwiftUI), header traits, rotors that don't appear
- `custom-and-system-actions.md`: custom actions, magic tap, activate, escape, increment/decrement, scroll
- `switch-control.md`: scanning order and groups, error tolerance, timing
- `voice-control.md`: `accessibilityUserInputLabels`, short labels, Voice Control as an audit
- `customized-accessibility-content.md`: `AXCustomContent`, the "More Content" rotor for dense metadata
- `focus.md`: `@AccessibilityFocusState`, moving focus, reacting to focus (with the Behaviors overview)
- `reading-content.md`: `UIAccessibilityReadingContent` for long-form readers, speech attributes
- `image-adjustments.md`: scaling glyphs and icons at accessibility sizes
- `textual-context.md`: how VoiceOver reads code, file paths, messages and documents
- `navigation-and-interactions.md`: escape, custom scrolling and paging, element order, `.screenChanged`
- `dynamic-type.md`: text styles, `UIFontMetrics`, custom fonts, axis flipping, size ranges, testing
- `adaptable-interfaces.md`: Reduce Transparency, Reduce Motion and Dynamic Type audits; reactive settings
- `accessibility-notifications.md`: `UIAccessibility.post`, observing preference changes
- `user-preferences-in-swiftui.md`: accessibility `EnvironmentValues`, custom environment keys
- `convenience-functions.md`: `AXNameFromColor`, hearing devices, Zoom conflicts, Zoom focus
- `contextual-scenarios.md`: `accessibilityPath`, VoiceOver-friendly drag and drop
- `swiftui-techniques.md`: `.combine`/`.contain`/`.ignore`, `accessibilityRepresentation`, sort priority, zoom action, custom tab bars
- `accessibility-settings.md`: `AccessibilitySettings`, animated-image preference, Assistive Access
- `accessibility-inspector.md`: inspecting and auditing with the Accessibility Inspector
- `accessibility-shortcuts.md`: triple-click shortcut, Control Center toggles, the epilogue's mindset

### Book 2, Design (`design/`)
- `can-you-learn-design.md`: how to approach design, how much effort an app deserves
- `what-exactly-is-your-app.md`: mission statement, audience, scoping v1
- `embracing-scattering-thoughts.md`: sketching flows and screens before high fidelity
- `the-fidelity-problem.md`: Figma first or design in code; testing mockups against real data
- `finding-your-apps-voice.md`: one consistent tone across copy, color, type and shape
- `navigation.md`: stack, tabs, sidebar, split view; iPad and size classes; selection on push and pop
- `bars.md`: navigation, tab, side and tool bars; search bars; status bar; item counts
- `modality.md`: whether to present modally; sheet vs full screen vs popover
- `feedback-and-reinforcement.md`: confirmation, status, undo, haptics; too much or too little
- `color.md`: color systems, text colors, dark mode, tint, contrast
- `copy.md`: alerts, errors, buttons; formatting dates, money and plurals
- `playfulness.md`: delight and easter eggs without hurting usability
- `gestures.md`: when a gesture is safe to ship; swipe actions; edge gestures
- `device-considerations.md`: safe areas, notch and home indicator, iPhone vs iPad
- `feeling-at-home.md`: native feel; clarity, deference, depth; when to break conventions
- `keep-or-cut.md`: release scope, disagreements, tiny improvements (with the epilogue)

### Book 3, User Experience (`user-experience/`)
- `user-experience-overview.md`: telling a "feel" problem from a "look" problem
- `onboarding.md`: first-run flows, skip and replay, deferred sign-up
- `launch-time.md`: cold-launch phases, the 400 ms goal, measuring
- `on-demand-resources.md`: tagging assets, `NSBundleResourceRequest`, install size
- `scrolling-performance.md`: hitches, prefetching, downsampling, lazy stacks
- `quick-look-preview.md`: `QLPreviewController` for files the app can't open itself
- `in-app-purchases-and-subscriptions.md`: paywall timing, trials, refunds, subscription status
- `search.md`: placement, scopes, suggestions, tokens, empty and feedback states
- `loading-states.md`: spinners vs progress, `Progress`, skeletons, loading copy
- `state-restoration.md`: `NSUserActivity`, `@SceneStorage`, multi-window restore
- `custom-view-controller-transitions.md`: transition objects, interactive dismiss, detents
- `localization-and-internationalization.md`: RTL, text growth, `Measurement`, pseudo-language testing
- `micro-animations.md`: purposeful small animations and restraint
- `haptics.md`: feedback generators, a haptics wrapper, an opt-out toggle
- `undo-and-redo.md`: `UndoManager`, action names, grouping, shake and three-finger undo
- `context-menus.md`: context menus, pull-down buttons, previews, submenus, sizes
- `reloading-data.md`: diffable snapshots, animated reloads, `ContentUnavailableView`, when not to animate
- `leveraging-hardware-keyboards.md`: `UIKeyCommand`, `UIMenuBuilder`, `.keyboardShortcut`, focus
- `the-pointer-on-ipados.md`: pointer effects and shapes, hover UI, band selection
- `handoff.md`: `NSUserActivity` setup, payload limits, versioning
- `text-that-works.md`: wrap vs clip, text content types, `ViewThatFits`, font widths, edit menus
- `sf-symbols.md`: sizing, rendering modes, variants, variable values, `symbolEffect`
- `getting-data-in-and-out.md`: import and export UX, `Codable`, `Transferable`, `ShareLink`
- `controller-considerations.md`: status bar, home indicator, `childFor...` forwarding, system overlays
- `your-apps-website.md`: app site, press kit, AASA file, Open Graph, smart banner (with the epilogue)

### Book 4, iOS Technologies and Frameworks (`frameworks/`)
- `frameworks-overview.md`: whether to adopt a platform framework
- `app-clips.md`: size limits, invocation, testing, promotion
- `airprint.md`: printing text, images, PDFs and web content
- `airdrop.md`: sharing simple types and custom models with a `UTType`
- `cloudkit.md`: vocabulary, databases and zones, subscriptions, sharing, gotchas
- `cksyncengine.md`: iOS 17+ sync, the delegate, state tokens, conflicts
- `dark-mode.md`: dynamic colors and images, materials, vibrancy
- `drag-and-drop.md`: drag sources, drop destinations, reordering, multiple items
- `reacting-to-low-power-mode.md`: Low Power Mode and thermal state
- `live-photos.md`: importing, showing and exporting Live Photos
- `machine-learning.md`: picking among Core ML, Create ML, Vision, Natural Language, Speech and Sound Analysis
- `maps.md`: SwiftUI `Map`, MapKit search, Look Around, the logo rule in App Review
- `multiple-windows-and-scenes.md`: scenes, `WindowGroup`, `openWindow`, multitasking-safe architecture
- `notifications.md`: permission, local notifications, interruption levels, `simctl push`
- `pencilkit.md`: canvas, tool picker, Pencil double tap and hover, strokes
- `security-and-privacy.md`: permissions, Keychain, Face ID, tracking, SDK audits
- `safari-services.md`: `SFSafariViewController` vs `WKWebView`, SwiftUI wrapper
- `siri-shortcuts.md`: App Intents, `AppShortcutsProvider`, the 10-shortcut limit
- `share-and-action-extensions.md`: activation rules, `NSExtensionContext`, memory limits
- `spotlight-search.md`: Core Spotlight, `NSUserActivity`, keeping the index current
- `quick-actions.md`: static and dynamic Home Screen actions, cold-launch handling
- `visionkit.md`: `DataScannerViewController`, Live Text, document scanning
- `widgetkit.md`: timelines, reload budget, interactive widgets, Smart Stack relevance
- `url-schemes.md`: custom schemes, deep links, schemes vs Universal Links (with the epilogue)

### The Journal (`journal/`)
- `environment-variables-and-launch-arguments.md`: debug flags, demo data, long-string and language testing
- `property-list-keys.md`: lesser-known Info.plist keys, per-device keys, encryption exemption
- `simctl.md`: scripting the simulator (video, screenshots, URLs, push, erase)
- `vmmap.md`: dirty and swapped memory, `.memgraph` before and after
- `plutil.md`: linting and converting plists
- `leveraging-schemes.md`: scheme tabs, diagnostics, test plans
- `development-assets.md`: preview-only images and data that don't ship
- `how-to-focus.md`: the author's essay on focus for long side projects (no code)
