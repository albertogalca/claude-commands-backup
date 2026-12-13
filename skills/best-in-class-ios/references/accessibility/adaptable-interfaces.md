# Adaptable Interfaces

> Book 1, Accessibility, pp. 227-246. Use when: auditing a screen for Reduce Transparency, Reduce Motion and Dynamic Type, or building reactive accessibility-settings plumbing.

## Core idea
A functional design is not finished. Walk each screen element by element and ask what accessibility setting affects it: blur (Reduce Transparency), animation (Reduce Motion), text (Dynamic Type). Then make the UI reactive: read the setting for initial state and respond to its change notification so no reload or app restart is needed. Pay the engineering cost once, early, with reusable patterns.

## Guidance
- Audit pattern: blurred background to `isReduceTransparencyEnabled`; animation to `isReduceMotionEnabled`; text to Dynamic Type.
- Two steps every time: (1) query the setting at setup, (2) react to its notification in real time (UIKit) or rely on the environment value (SwiftUI).
- Adjust related things when you remove an effect: with no blur, text contrast drops, so change text color too.
- Animations: when Reduce Motion is on, do not animate AND make sure the UI is already in the final state. Author the interface in the animation's end state, then set the start state only when motion is allowed. Otherwise you ship invisible elements for reduced-motion users.
- Centralize settings in a small object (e.g. `AccessibilitySettings`) vending booleans plus Combine publishers, since the same logic is needed app-wide. Optionally add positive-named properties (`prefersMotion`) if your team prefers.
- Fix hard-coded fonts: replace `systemFont(ofSize: 32, weight: .heavy)` with a text style; keep weight via the custom-weight approach in `dynamic-type.md`. Hardcoded sizes sneak in during quick tests and merges, so re-check.
- Further ideas the author names: scroll view for oversized text, reacting to Low Power Mode. It takes time; empathy guides what to learn.

## APIs and code
```swift
class AccessibilitySettings {
    var prefersReducedTransparency: Bool { UIAccessibility.isReduceTransparencyEnabled }
    var prefersReducedMotion: Bool { UIAccessibility.isReduceMotionEnabled }
    let reduceTransparencyPublisher = NotificationCenter.default.publisher(
        for: UIAccessibility.reduceTransparencyStatusDidChangeNotification)
}
```
UIKit adaptable blur: a `UIView` wrapping a `UIVisualEffectView`; subscribe to the publisher and set `fxView.effect = nil` when reduced, else the real effect (`UIVisualEffectView` does not honor the setting itself).
UIKit animation guard:
```swift
if !axSettings.prefersReducedMotion {
    dimmedViews.forEach { $0.alpha = 0 }
    UIView.animate(withDuration: 1.0, delay: 0.5, options: .curveEaseOut) { ... alpha = 1 }
}
```
SwiftUI environment values (auto-updating):
```swift
@Environment(\.accessibilityReduceTransparency) var prefersReduceTransparency
@Environment(\.accessibilityReduceMotion) var prefersReducedMotion
if !prefersReduceTransparency { VisualEffectView(...) }
WhatsNewView()
    .opacity(isHidden && !prefersReducedMotion ? 0.0 : 1.0)
    .animation(.easeInOut(duration: 1.0))
```
Text: `.font(.title2).fontWeight(.semibold)` instead of `.font(.system(size: 22, weight: .semibold))`.

## Pitfalls
- Checking the setting once at load: the UI will be wrong after the user toggles it.
- SwiftUI: branching `if cond { view } else { view.modifiers }` or a custom `.if(_:)` view extension changes view type/identity, breaks animations (fade instead of interpolating) and causes hard-to-debug bugs. Keep the same modifiers and use inert values: `.foregroundColor(showRed ? .red : .black)`, `.frame(width: wider ? 300 : nil)`.
- Setting up the UI in the animation's start state, leaving invisible elements under Reduce Motion.
- Forgetting to fix contrast after removing blur.

## Checklist
- [ ] Each screen audited element by element for transparency, motion and text.
- [ ] Settings are read at setup and observed live (publisher in UIKit, environment value in SwiftUI).
- [ ] Blur/translucent effects removed or made opaque under Reduce Transparency, with contrast re-checked.
- [ ] Animations skipped under Reduce Motion and UI sits in its end state.
- [ ] No hardcoded font sizes; Dynamic Type works.
- [ ] SwiftUI conditionals keep a single modifier chain (no `.if` extension, no duplicated views).
- [ ] Toggling settings while the screen is open updates it with no reload.
