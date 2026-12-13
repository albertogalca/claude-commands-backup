# Feedback and Reinforcement

> Book 2, Design, pp. 505-519. Use when: deciding how to confirm actions, show status, offer undo, or add haptics; auditing for too much or too little feedback.

## Core idea
Feedback and reinforcement give users confidence: that what they expected to happen did happen, that something they started finished, and that a mistake can be undone. Confident users engage more and advocate for the app; the author sees it as a line, not a spectrum (they lean in or leave). Do not overdo it: most things do not need feedback.

## Guidance
Four categories (an item can belong to several):
### Confirmational
- Reinforces that an intended action happened, promoting predictability (tap a button and something must happen).
- Examples: button highlight state on press; the mute-switch banner; a banner after a drag between lists completed (the author's own earlier app).

### Informational
- Context and status, whether or not the user acted. Examples: the AirPods connected banner; Mail's status text in the toolbar (last fetched, new mail, errors). Keep it out of the way, no extra steps, nothing blocked.

### Reversible
- Let users undo critical actions and tell them they can: undo/redo APIs (shake, gestures), Procreate coaching undo/redo gestures, Apple Pencil tool picker's permanent undo/redo buttons, archives of recently deleted items, grace periods before permanent deletion (Photos). The "how" matters less than offering it at all.
- Ask for confirmation before deleting, and offer a way out.

### Tactile
- Haptics and sound: Apple Pay's success ding and haptic; pickers produce haptics on value change. Add a bump, nudge or tap where it makes an interaction livelier or reinforces something.

### Restraint
- A little goes a long way, like animation. No "Name Entered Successfully!" banners, no blocking alerts with no value, no haptics on every control.
- Ask: what would a user want reinforced, which actions would they want to undo, how can I show app state unobtrusively?

## APIs and code
`UIFeedbackGenerator` family (`UIImpactFeedbackGenerator`, `UISelectionFeedbackGenerator`, `UINotificationFeedbackGenerator`), SwiftUI `.sensoryFeedback`, `UndoManager`, `UIKit` shake-to-undo. (The chapter names haptics and undo conceptually; the API names are standard.)

## Pitfalls
- Actions that give no visible response.
- Destructive actions with no confirmation, undo or grace period.
- Spamming banners, alerts or haptics.
- Feedback that blocks interaction.

## Checklist
- [ ] Every tap produces a visible state change or result.
- [ ] High-impact async actions confirm completion.
- [ ] Status information is visible but non-blocking.
- [ ] Destructive or critical actions are undoable or confirmed.
- [ ] Haptics are used selectively, not on every control.
- [ ] Trivial actions (entering a name) get no celebratory feedback.
