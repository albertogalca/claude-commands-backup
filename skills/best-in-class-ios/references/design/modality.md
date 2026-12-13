# Modality

> Book 2, Design, pp. 492-505. Use when: deciding whether something should be presented modally, choosing sheet vs fullscreen vs popover, or reducing modals on iPad.

## Core idea
A modal means: here is something to act on, and here is the exit. It places content over other content to focus attention, so it must be self-sufficient and it costs context (you cannot see what is underneath). Do not default to modals; use them for focused tasks.

## Guidance
### When modality makes sense
1. Does the user need to accomplish a focused task?
2. Is it different enough from the current context?
3. (Universal apps) Do I lack the screen real estate to inline or flatten it? If there is room, do not use modality.
Apple examples: Reminders' new list and Shortcuts' new shortcut are contained things with a clear start and end, dismissed at the end. Calendar's new event covers the neighboring days that might matter, which is the trade-off.

### Focus versus context
The benefit is focus; the cost is lost context. Weigh them every time.

### System modals
- Alert: user needs to know now and likely act (no connection, critical error, confirmation of high-value action, permissions).
- Share sheet: quick, focused sharing task.
- Action sheet: presents at the bottom and confirms an action tied to a task just started.
- Others: activity views, App Store overlays.

### Presentation styles
- Automatic, page and form sheets: rounded sheet, slide to dismiss, do not cover the whole view.
- Fullscreen: needs an explicit close button.
- Popover: small, tooltip-like, mainly iPadOS.
- Half-height sheets (sheet presentation API; Notes) keep the content visible while giving editing controls; a compromise when inline editing is not viable.

### Tips
- Always include an exit control, especially for fullscreen: otherwise the user is stuck in "modal jail".
- On iPad, rely on modals less. Since iOS 14 sidebars, Apple moved modal and popover content inline (Calendar's calendar list now sits in a sidebar, falling back to modal in compact size).
- Prefer inline editing (e.g. rename in place) over a modal; iPhone-first design brings "modal baggage" to iPad. Applies to iPhone too.

## APIs and code
`modalPresentationStyle` (`.automatic`, `.pageSheet`, `.formSheet`, `.fullScreen`, `.popover`); `UISheetPresentationController` with `detents` (`.medium()`, `.large()`); SwiftUI `.sheet`, `.fullScreenCover`, `.popover`, `.presentationDetents`.

## Pitfalls
- Long-lived modals with many paths.
- Fullscreen modal with no close button.
- Using modals for edit flows that could be inline.
- Carrying iPhone modal patterns to iPad unchanged.

## Checklist
- [ ] Each modal is a focused task with a clear beginning and end.
- [ ] It is self-sufficient and has an obvious exit (Done, Cancel, Close).
- [ ] Inline or half-sheet alternatives were considered.
- [ ] iPad uses inline or sidebar content where space allows.
- [ ] Chevrons are not used on rows that present modals.
