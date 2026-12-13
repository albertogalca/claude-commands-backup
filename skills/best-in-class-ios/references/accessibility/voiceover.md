# VoiceOver

> Book 1, Accessibility, pp. 34-49. Use when: making a screen work with VoiceOver, testing with it, handling dynamic layout changes, modals, custom gestures, table cells with many labels.

## Core idea
VoiceOver is the marquee accessibility technology: a screen reader that lets users drive the device by gestures without the screen. Your job is to vend good information and keep the app navigable. VoiceOver users should never meet surprises: each element they focus should give enough context to decide the next step.

## Guidance

### Test it yourself
- Learn the gestures so you can test. Key ones: one-finger tap selects, double tap activates, swipe right/left next/previous element. Two-finger tap pauses speech, two-finger double tap starts/stops the action, two-finger scrub (Z) goes back/dismisses, two-finger swipe up/down reads the whole screen from top/bottom. Three-finger triple tap toggles Screen Curtain, three-finger swipes scroll by page. Four-finger tap at top/bottom of screen selects first/last element.
- Screen Curtain (three-finger triple tap): turns the screen off so you navigate by VoiceOver only. The "de facto barometer" of how much work remains. Pick a task (add an item to a shopping list, then edit it) and try it blind. Do not get discouraged if you cannot get far; that is what blind users would experience.

### Traits
- Traits answer "what kind of element is this?" The system sets them for standard controls. Set them for custom controls or when meaning changes.
- Traits are a bitmask: combine them (`[.button, .header]`). In SwiftUI, also remove implicit traits that no longer apply (`.isStaticText`).
- Prefer adding to existing traits with `insert` / `formUnion` rather than overwriting.

### Context changes
- When content changes dynamically, tell VoiceOver:
  - Layout changed (a control appears, e.g. a birthday picker after toggling "18+"): `.layoutChanged`.
  - Screen context changed (switching browser tabs, container now means something new): `.screenChanged`.
- Argument can be a String (announced), an element (receives focus), or nil (layoutChanged: no focus move; screenChanged: focuses top-left-most element).
- Move focus sparingly. Choosing for the user is jarring. Only do it when nearly every user would go there.

### Flatten hierarchy
- A table cell with title, platform, rating and favorite star makes VoiceOver users flick several times, and context is lost ("not favorited" with no memory of which game).
- Set the sub-elements to `isAccessibilityElement = false` and give the cell one combined label: "Title, on Platform. Rated X - favorited."
- Audit containers with three or four child elements and consolidate.
- Flattening costs functionality hidden in children. Re-expose it via custom actions (see Custom and System Actions chapter) and, for dense info, Customized Accessibility Content.

### Common pitfalls to fix
- Modality: a modal or bottom sheet that dismisses only by gesture traps VoiceOver users. Provide a visible dismiss button and/or override `accessibilityPerformEscape()` (the two-finger scrub).
- Implied modality: a plain `UIView` that mimics a modal presentation should set `accessibilityViewIsModal = true` so elements behind it are ignored.
- Gesture-only controls (slide to unlock): implement `accessibilityActivate()` (double tap) to perform the same completion logic.
- Information overload: prefer one container element plus optional detail via `AXCustomContentProvider`.

## APIs and code

```swift
// Notifications
UIAccessibility.post(notification: .layoutChanged, argument: nil)
UIAccessibility.post(notification: .layoutChanged, argument: "Select birthday toggle now showing.")
UIAccessibility.post(notification: .layoutChanged, argument: birthdayPicker)
UIAccessibility.post(notification: .screenChanged, argument: "On tab 1 of 2")
UIAccessibility.post(notification: .screenChanged, argument: tab2)
```

```swift
// Traits
label.accessibilityTraits = [.button, .header]
element.accessibilityTraits.insert(.button)
element.accessibilityTraits.formUnion([.button, .adjustable])
// SwiftUI
Text("Change Folder")
  .onTapGesture { /* ... */ }
  .accessibilityRemoveTraits(.isStaticText)
  .accessibilityAddTraits([.isHeader, .isButton])
```

```swift
// Flatten a cell
[titleLbl, ratingLbl, platformLbl, favoriteImgView].forEach { $0.isAccessibilityElement = false }
accessibilityLabel = "\(title), on \(platform). Rated \(rating) - \(isFav ? "favorited." : "Not favorited.")"
// SwiftUI
VideoGameCell(game: game).accessibilityLabel("...")
```

```swift
override func accessibilityPerformEscape() -> Bool { dismiss(animated: true); return true }
override var accessibilityViewIsModal: Bool { get { true } set {} }
override func accessibilityActivate() -> Bool { fullSlidePerformed(); return true }
```

## Pitfalls
- Overwriting traits with `=` when you meant to add, or leaving `.isStaticText` on a tappable SwiftUI view.
- Posting focus-moving notifications for every layout change.
- Gesture-driven dismissal or confirmation with no accessible alternative.
- Flattening a cell and forgetting the star/favorite toggle is now unreachable.

## Checklist
- [ ] Walk the main task with Screen Curtain on and complete it.
- [ ] Every custom control has correct traits; headers carry `.header`.
- [ ] Dynamic UI changes post `.layoutChanged` or `.screenChanged` with a useful argument.
- [ ] Every modal/sheet has a visible close or `accessibilityPerformEscape()`.
- [ ] Hand-rolled modal-like views set `accessibilityViewIsModal`.
- [ ] List cells are flattened to one meaningful label, with hidden functions exposed as actions.
- [ ] Gesture-only interactions implement `accessibilityActivate()` or another system action.
