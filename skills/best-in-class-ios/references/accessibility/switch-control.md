# The Switch Control

> Book 1, Accessibility, pp. 88-99. Use when: supporting users with limited mobility, ordering/grouping elements for scanning, making UI error tolerant, auto-revealing details on focus.

## Core idea
Switch Control lets users with limited mobility drive iOS with external switches (tap, sip-and-puff and more) that scan through elements and open an action menu. There is almost no Switch-Control-specific API: a strong VoiceOver implementation (labels, values, hints, traits, custom and system actions) gets you roughly 99% there. The rest is ordering, error tolerance, and pace.

## Guidance
- Scanning modes: auto scanning (focus advances on a timer, top-to-bottom then left-to-right), manual (two or more switches), single-switch step scanning (activate after an interval). All depend on timing, so users make accidental choices.
- Make the UI error tolerant when Switch Control is on: double opt-in for consequential actions (action then confirm). Always confirm destructive actions, doubly so here (Delete next to Save is a real risk).
- Custom actions pay off twice: they appear in Switch Control's menu along with gestures, scroll, etc. Add images to them.
- Auto-perform low-impact actions on focus. Test by three questions: is it low cost (no delete, no navigation)? If it happened every time, helpful or obnoxious? If helpful, do it. Example: reveal an image's details overlay when the image gains focus, hide on lose focus. This can save a scanning user hours.
- Consider the navigation medium: if users respond slower, relax timeouts (two-factor code entry) and offer a hide/show toggle for sensitive data, since switch hardware is often mounted on a wheelchair where bystanders can see the screen.
- Order matters. If subviews sit at random positions, default order (top-to-bottom, left-to-right) may not match the intent. Fix with `accessibilityNavigationStyle` and an explicit `accessibilityElements` order.

## APIs and code

```swift
if UIAccessibility.isSwitchControlRunning {
  // add confirmation steps, relax timeouts
}
NotificationCenter.default
  .publisher(for: UIAccessibility.switchControlStatusDidChangeNotification)
  .sink { _ in /* re-query and adapt */ }
  .store(in: &subs)
```

`accessibilityNavigationStyle` (only read while Switch Control runs):
- `.automatic` (default): normal traversal.
- `.separate`: each contained element navigated on its own.
- `.combined`: container is one entity first, then user goes into it.

```swift
[topContainer, bottomContainer].forEach {
  $0.accessibilityNavigationStyle = .combined
  $0.accessibilityElements = $0.subviews   // explicit order: 1,2,3 then 4,5,6
}
```

`accessibilityRespondsToUserInteraction` (iOS 13): tells the engine an element is interactive (e.g. a label with a tap gesture). Derived automatically (false if traits include `.notEnabled`), override when needed. Alternative: `isAccessibilityElement = true` plus `.button` trait.

```swift
override func accessibilityElementDidBecomeFocused() { revealDetails(forceHidden: false) }
override func accessibilityElementDidLoseFocus()     { revealDetails(forceHidden: true) }
```

## Pitfalls
- Assuming default scan order is sensible for scattered layouts.
- One-tap destructive actions with no confirmation.
- Tight timeouts (2FA, toasts, auto-dismiss).
- Auto-performing actions that navigate, delete or are otherwise costly on focus.
- Gesture recognizers on labels without telling the engine they respond to interaction.

## Checklist
- [ ] Main flows complete using Switch Control (or Voice Control, which exposes the same activation).
- [ ] Reading order is logical, with `accessibilityElements` and `.combined` where layouts are irregular.
- [ ] Destructive actions have confirmation, especially when `isSwitchControlRunning`.
- [ ] Custom actions exist for gestures and have images where useful.
- [ ] Low-cost reveals happen on focus; costly ones never do.
- [ ] Timeouts are relaxed or removable.
- [ ] Sensitive data can be hidden or shown by choice.
