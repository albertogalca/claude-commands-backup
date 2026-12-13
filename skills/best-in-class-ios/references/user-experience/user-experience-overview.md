# User Experience Overview (Easy Flying)

> Book 3, User Experience, pp. 606-611. Use when: framing any UX-polish task, or deciding whether something is a "feel" problem (this book) versus a "look" problem (the design book).

## Core idea
User experience is less how an app looks and more how it feels: is it snappy, does it work without thinking, are people confident it will do what they expect. Design and UX are separate but closely related; the design book covers layout, fonts, colors, while this book covers how a screen stays fast, informative and out of the way (for example, a splash screen that handles its network request without blocking). Good UX is invisible but felt; bad UX sticks out. UX practices are more broadly agreed on than design opinions, so the tips are battle tested.

## Guidance
### How to think about UX work
- Treat UX as design plus technical skill: the right API used in the right way at the right time unlocks the design intent.
- Never block the user: do not stall on a download (video, asset) when a screen opens; defer or fetch in the background (see on-demand-resources, loading-states).
- Avoid errors and interruptions while the user is mid-task; let them resume where they left off (see state-restoration).
- Get people into the app quickly with just enough information to start (see launch-time, onboarding).
- Each chapter follows: scenario and APIs, big picture, nice-to-know tips, three key takeaways.

## Checklist
- [ ] Any "feel" problem (slow, blocking, jarring) is treated as a UX bug, not only a visual one.
- [ ] No screen waits on a network or large asset before becoming usable.
- [ ] Users can resume what they were doing after leaving the app.

## Chapters in this book
Onboarding, Launch Time, On-Demand Resources, Scrolling Performance, Quick Look Preview, In-App Purchases and Subscriptions, Search, Loading States, State Restoration, Custom View Controller Transitions, Localization and Internationalization.
