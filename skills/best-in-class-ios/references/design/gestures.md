# Gestures

> Book 2, Design, pp. 563-571. Use when: adding or reviewing gestures, swipe actions, edge gestures or shortcuts; deciding if a gesture is safe to ship.

## Core idea
iOS is gesture driven, and designers frustrate people mainly by using obscure gestures or making them relearn traditional ones. You get gestures right largely by avoiding getting them wrong.

## Guidance
### Rules
- Never make a core interaction available only through a gesture: gesture-only is not discoverable, not traditional, and not accessible. Spend Stack's gesture-only operations were a flop.
- Avoid edge-based gestures (unless you are building a game): they steal Control Center, swipe-up-to-home and similar system gestures, and users do not know apps can "hijack" them.
- If an interaction you dream up does not map to an established gesture, take another route.
- Complementary gestures are good: add a gesture as a faster path next to a visible control. Example: Mail's three-finger swipe to multi-select next to the Edit button. Best of both: speed plus no discoverability problem. Coach with a tooltip if you want.

### Common gestures to design against
- Single or multi-finger swipes (three-finger swipe in Mail selects).
- Pinches in/out (Photos, media).
- Taps with one or more fingers (three-finger double tap for Accessibility Zoom).
- Shake: reserved for Undo and Redo.
- Rotation with two fingers (photo editing).
- Tap and hold (text edit menu).
- Scrolls and flicks (long content).
- Drag (drag and drop since iOS 11).

## APIs and code
`UIGestureRecognizer` subclasses, SwiftUI `.gesture`, `.swipeActions`, `.contextMenu`; none shown.

## Pitfalls
- Gesture-only primary actions.
- Overriding screen-edge gestures.
- Repurposing standard gestures (e.g. shake for non-undo).
- Assuming discoverability.

## Checklist
- [ ] Every gesture action has a visible, accessible alternative.
- [ ] No edge gestures conflict with system ones (unless a game).
- [ ] Gestures used are established iOS ones.
- [ ] Shake is only for undo/redo.
- [ ] Gestures that speed workflow are marked or coached where useful.
