# Leveraging Hardware Keyboards

> Book 3, User Experience, pp. 877-897. Use when: adding keyboard shortcuts, menu-bar commands, keyboard navigation and focus, `UIKeyCommand`, `.keyboardShortcut`, or debugging focus on iPad.

## Core idea
Keyboard users are often power users who want to move quickly. Great keyboard support has two goals: standout shortcut support (discoverable via the hold-Cmd overlay) and sensible navigation through the focus system. Apple handles much by default; you go beyond it.

## Guidance

### Shortcuts
- UIKit: prefer `UIMenuBuilder`/`buildMenu(with:)` over overriding `keyCommands`. Reasons: shortcuts appear categorized in the discoverability overlay (hold Cmd), and it is the API Apple is pushing. Items inserted into system menus (`.edit`, `.view`, `.file`) are categorized automatically; custom `UIMenu`s create custom categories.
- Since iOS 15, first responder status follows focus, so with the menu builder you often need no first-responder boilerplate.
- SwiftUI: attach `.keyboardShortcut` to something that already performs an action (a `Button`); the button's title appears in the overlay. Default modifier is Cmd, so pass `modifiers: []` for unmodified keys (Cmd+Space is system search).
- Prefer semantic keys such as `.defaultAction` over a fixed key when it fits; the system maps by hardware and locale (return in US).
- Keep shortcuts present but disabled rather than removing them when not applicable, so people learn they exist.

### Navigation conventions
- Tab moves between groups; arrows move within a focused area; Return or Space selects. Sidebars and text controls get these free.
- Use `wantsPriorityOverSystemBehavior` on `UIKeyCommand` only if you must override these (author sees few good reasons).
- Call `super` for unhandled presses so existing behavior stays intact.

### Table/collection selection and focus
- Set `allowsFocus = true` and `selectionFollowsFocus = true` for keyboard navigation in lists. Then put the "open this" logic in `tableView(_:performPrimaryActionForRowAt:)` instead of `didSelectRowAt`, otherwise merely arrowing to a row opens it. Return key then fires the primary action; taps do too.
- Per item: `collectionView(_:selectionFollowsFocusForItemAt:)`.

### Standard edit actions
- `UIResponderStandardEditActions` (on any `UIView`/`UIViewController`) gives shortcuts without `UIKeyCommand`: `cut(_:)` Cmd+X, `copy(_:)` Cmd+C, `paste(_:)` Cmd+V, `selectAll(_:)` Cmd+A, `toggleBoldface(_:)` Cmd+B, `toggleItalics(_:)` Cmd+I, `toggleUnderline(_:)` Cmd+U, `increaseSize(_:)` Cmd++, `decreaseSize(_:)` Cmd+-. They also work for editing gestures. If they don't fire, the responder chain probably has a different first responder.

### Focus appearance and debugging
- Default focus style is `UIFocusHaloEffect` (cells use a highlight). Adjust: `view.focusEffect = UIFocusHaloEffect(roundedRect: bounds, cornerRadius: 20, curve: .continuous)`.
- Full custom: set `focusEffect = nil`, then implement `didUpdateFocus(in:with:)` and check `context.nextFocusedItem == self`.
- Debug in LLDB: `po UIFocusDebugger.checkFocusability(for:)`, `po UIFocusDebugger.checkFocusGroupTree(for:)`. Add launch argument `-UIFocusLookDebuggerEnabled YES`; hold Option for tab-order overlay, Option+Control for focus groups.

## APIs and code

```swift
// UIKit menu builder (AppDelegate)
override func buildMenu(with builder: UIMenuBuilder) {
    super.buildMenu(with: builder)
    guard builder.system == .main else { return }
    let menu = UIMenu(options: .displayInline, children: [
        UIKeyCommand(title: "Change Background",
                     action: #selector(KeyboardVC.changeBackground),
                     input: " ", discoverabilityTitle: "Toggle background")])
    builder.insertChild(menu, atStartOfMenu: .edit)
    // custom category:
    builder.insertSibling(UIMenu(title: "Favorite Samples", children: []), afterMenu: .view)
}
```
- Enable/disable via `canPerformAction(_:withSender:)`; retitle dynamically with `validate(_ command: UICommand)`.
- Raw keys: override `pressesBegan`/`pressesEnded`, read `press.key?.keyCode` (e.g. `.keyboardUpArrow`).

```swift
// SwiftUI
Button("Toggle Background") { toggle() }
    .keyboardShortcut(.space, modifiers: [])   // or .keyboardShortcut(.defaultAction)
```
`KeyEquivalent` statics: upArrow, downArrow, leftArrow, rightArrow, escape, delete, deleteForward, home, end, pageUp, pageDown, clear, tab, space, return.

## Pitfalls
- Old `keyCommands` override shows uncategorized shortcuts and needs first-responder plumbing.
- `didSelectRowAt` with `selectionFollowsFocus` opens rows as you arrow through them.
- SwiftUI shortcut with no `modifiers:` silently becomes Cmd+key (Cmd+Space conflicts with system search).
- Not calling `super` in `presses...` breaks default behavior.
- Removing shortcuts instead of disabling them.

## Checklist
- [ ] Shortcuts are registered through `UIMenuBuilder` (UIKit) or `.keyboardShortcut` on buttons (SwiftUI).
- [ ] Holding Cmd shows categorized, readable shortcuts.
- [ ] Standard edit actions work (cut, copy, paste, select all, bold/italic/underline).
- [ ] Tab/arrows/Return/Space follow platform conventions.
- [ ] Lists use `allowsFocus`, `selectionFollowsFocus`, and `performPrimaryActionForRowAt`.
- [ ] Unavailable commands are disabled, not removed.
- [ ] Custom controls show a focus appearance.
- [ ] Focus order checked with `-UIFocusLookDebuggerEnabled YES`.
