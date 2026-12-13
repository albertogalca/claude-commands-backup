# Custom and System Actions

> Book 1, Accessibility, pp. 76-88. Use when: exposing swipe/gesture/tap-only functionality to assistive tech, implementing magic tap, increment/decrement, escape, scroll or activate overrides.

## Core idea
Custom and system actions make common tasks fast for people who cannot perform the gesture. A custom action you register can appear in the Actions rotor, in Voice Control, in VoiceOver announcements and in Switch Control menus, so one piece of code serves many users.

## Guidance

### Two kinds
- Custom actions: things specific to your control or flow (toggle favorite). Created as objects and assigned to the element.
- System actions: standard behaviors exposed as overrides of the `UIAccessibilityAction` informal protocol (six of them, below).
- Often you use both in one interface.

### The six system actions (UIKit overrides)
1. `accessibilityActivate() -> Bool`: double tap on the element.
2. `accessibilityIncrement()`: increase value.
3. `accessibilityDecrement()`: decrease value.
4. `accessibilityScroll(_ direction:) -> Bool`: scroll per direction.
5. `accessibilityPerformEscape() -> Bool`: dismiss the modal (two-finger scrub).
6. `accessibilityPerformMagicTap() -> Bool`: two-finger double tap anywhere. Reserved for the single most critical action of the screen (answer/end call, play/pause, send message). Represents the whole view, not one element.

Guidance on which to use: element-specific gesture replacement then `accessibilityActivate`; a whole-screen core action then magic tap.

### Rules
- Use real swipe actions (`UISwipeActionsConfiguration`, SwiftUI `swipeActions`) where possible: iOS reports them as actions for free ("Actions Available"). Rely on UIKit/SwiftUI as much as you can, custom UI costs extra work.
- When you flatten a hierarchy (hide child buttons from accessibility), re-expose their functions as custom actions.
- Audit every gesture recognizer. If a feature works only by a gesture (pan, long press), it needs a custom or system action.
- Give actions an image where it helps. Switch Control can show it (`UIAccessibilityCustomAction(name:image:handler:)`, SF Symbols fine).
- Keep logic DRY: UIKit action handlers return `Bool`, your existing function may not. Do not copy the logic into the handler. Call the existing function and return `true`.

## APIs and code

```swift
// UIKit custom action
let fav = UIAccessibilityCustomAction(name: "Toggle Favorite") { _ in
  model.toggleFavoriteStatus()
  return true
}
cell.accessibilityCustomActions = [fav]

// With an image
let del = UIAccessibilityCustomAction(name: "Delete", image: UIImage(systemName: "trash")) { _ in true }
```

```swift
// SwiftUI: closure returns nothing
VideoGameCell(game: game)
  .accessibilityLabel("...")
  .accessibilityAction(named: "Toggle Favorite") { model.toggleFavoriteStatus() }

// System actions are the same modifier with a kind
Text("...").accessibilityAction(.magicTap) { bgIsBlue.toggle() }
```

```swift
// UIKit system action overrides
override func accessibilityPerformMagicTap() -> Bool { toggleFavorite(); return true }
override func accessibilityActivate() -> Bool { fullSlidePerformed(); return true }
```

## Pitfalls
- Duplicating logic inside the accessibility override instead of calling the shared function. The copies drift.
- Custom actions created in a cell provider but never re-assigned on reuse. Add them every time a cell is configured.
- Flattening hierarchy without exposing hidden controls.
- Overusing magic tap. It is for the one critical action, not a second activate.
- UIKit handlers must return a Bool for success. SwiftUI closures do not.

## Checklist
- [ ] Every swipe, long press, pan or icon-only action has a custom or system action.
- [ ] Flattened cells expose their inner buttons as custom actions.
- [ ] Action names are short, verb-based and localized.
- [ ] Magic tap does the screen's single most important task (if the screen has one).
- [ ] Sliders/steppers/pickers implement increment/decrement; scrollables implement `accessibilityScroll` where custom.
- [ ] Custom modals implement `accessibilityPerformEscape()`.
- [ ] Accessibility handlers call shared business logic, no copies.
