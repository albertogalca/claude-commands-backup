# Frameworks Overview (The Heart of iOS)

> Book 4, iOS Technologies and Frameworks, pp. 1012-1018. Use when: deciding whether a platform framework should be adopted, or orienting yourself in the frameworks references.

## Core idea
iOS frameworks are the platform's "secret sauce": they are why people come and stay. A marquee API (the book's example is WidgetKit, which turned Widgetsmith into a number-one app) can change what a whole class of apps can do, so a premium iOS app watches new frameworks each year. Nobody can know them all; do not agonize over feeling behind.

## Guidance
- Pay attention to what Apple ships each year: what Apple introduces tends to take hold (with exceptions, such as the iMessage Apps framework).
- Prefer system frameworks to rolling your own or adding third-party ones: they ship with the OS, adapt to Dark Mode, accessibility and new devices for free, and cost no binary size (this matters in App Clips).
- Each chapter in this book follows the same shape: why the framework is interesting, how it works at a high level, then in-depth tips. Use that order when evaluating a framework yourself.
- Assumed baseline: you know functions, delegates and view controllers, Auto Layout vs frames, and (if SwiftUI-first) SwiftUI.

## Chapters this book covers (see sibling files)
- `app-clips.md`, `airprint.md`, `airdrop.md`: reaching and sharing with users with little friction.
- `cloudkit.md`, `cksyncengine.md`: sync and sharing (CKSyncEngine is the recommended route on iOS 17+).
- `dark-mode.md`, `drag-and-drop.md`, `reacting-to-low-power-mode.md`: respecting system conventions.
- `live-photos.md`, `machine-learning.md`, `maps.md`: media, ML and location.

## Checklist
- [ ] Before building something custom, check whether a system framework already does it.
- [ ] New framework adoption is judged by the user problem it solves, not novelty.
