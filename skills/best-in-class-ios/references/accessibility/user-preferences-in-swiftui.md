# User Preferences in SwiftUI

> Book 1, Accessibility, pp. 270-289. Use when: adapting a SwiftUI interface to Reduce Motion, Reduce Transparency, Bold Text, Invert Colors, Differentiate Without Color, Button Shapes, VoiceOver or Switch Control state.

## Core idea
UIKit reacts to accessibility notifications and edits the UI by hand. SwiftUI exposes the same preferences as `EnvironmentValues`, so you declare up front what the UI looks like with the preference on or off and the system does the rest. Nearly all of these values are read-only and mirror `UIAccessibility` (names match UIAccessibility.h). Adapting to them is imperative for users who depend on them.

## Guidance

### What each value is for
- `accessibilityEnabled`: true if any assistive tech is running, but not which one. Rarely useful alone. Pair with `UIAccessibility` checks (e.g. `UIAccessibility.isVoiceOverRunning`) when you need the specific tech.
- `accessibilityVoiceOverEnabled`: remove visual clutter or controls that duplicate things you already expose as custom accessibility actions. Example: hide a per-row "favorite" star under VoiceOver and offer it as an `.accessibilityAction` instead.
- `accessibilitySwitchControlEnabled`: strip animations and flows that slow Switch Control users down before they reach the element they want.
- `accessibilityReduceTransparency`: make blurred or material backgrounds more opaque or solid. Example: swap `.ultraThinMaterial` for `.ultraThickMaterial`, and change `blendMode` (`.overlay` to `.plusDarker`).
- `accessibilityReduceMotion`: dial back animations and micro-animations (the system turns nav push/pop into fades). Skip intro or scale animations.
- `accessibilityDifferentiateWithoutColor`: never rely on color alone for meaning. Add an icon or text affordance (e.g. trash glyph on a red destructive button). Color meaning also differs across cultures (red is positive in China).
- `accessibilityInvertColors`: reflects Smart Invert (media and video are not inverted). Audit custom colors and drawing that look wrong inverted; fall back to dynamic system colors like `.label`.
- `accessibilityShowButtonShapes`: system buttons get borders/underlines. Custom text-based buttons must add their own border or shape when it is on. Also add the proper accessibility traits to such controls.
- `legibilityWeight`: Bold Text. Text Styles already get heavier; also thicken borders and strokes yourself (`.bold` vs `.regular`).

### Combine checks into your own environment key
- If you keep repeating a compound check (reduce motion AND reduce transparency), define a custom `EnvironmentKey` plus an `EnvironmentValues` extension. Read-only getter is fine; add a setter if it should be writable. This keeps accessibility flows reading like the built-in values.

## APIs and code
```swift
@Environment(\.accessibilityReduceMotion) var reduceMotion
@Environment(\.accessibilityReduceTransparency) var reduceTransparency
@Environment(\.accessibilityDifferentiateWithoutColor) var diffWithoutColor
@Environment(\.accessibilityInvertColors) var invertColors
@Environment(\.accessibilityShowButtonShapes) var showButtonShapes
@Environment(\.legibilityWeight) var legibilityWeight   // .bold when Bold Text is on
@Environment(\.accessibilityVoiceOverEnabled) var voiceOverOn
@Environment(\.accessibilitySwitchControlEnabled) var switchControlOn
@Environment(\.accessibilityEnabled) var axEnabled

// Skip an animation when asked to
.scaleEffect(scale)
.animation(reduceMotion ? nil : .easeOut, value: scale)

// Material swap
.background(reduceTransparency ? .ultraThickMaterial : .ultraThinMaterial)

// Extra affordance beyond color
Label("Remove from Order", systemImage: diffWithoutColor ? "trash" : "")

// Thicker border for Bold Text
.border(Color.primary, width: legibilityWeight == .bold ? 8 : 5)

// Custom key
private struct AXBlurredAnimationsEnabled: EnvironmentKey {
    static let defaultValue: Bool = !UIAccessibility.isReduceMotionEnabled
        && !UIAccessibility.isReduceTransparencyEnabled
}
extension EnvironmentValues {
    var axAllowsBlurredAnimations: Bool { self[AXBlurredAnimationsEnabled.self] }
}
```

## Pitfalls
- `accessibilityEnabled` does not say which technology is active.
- A custom key's `defaultValue` computed from `UIAccessibility` is evaluated once and will not track live changes; for live reaction prefer composing the real environment values in the view.
- Hard-coded custom colors break under Invert Colors; use dynamic system colors.
- Do not use color alone to convey destructive or status meaning.
- Custom button-like text without button shapes disappears for users with Show Button Shapes on.

## Checklist
- [ ] Intro/decorative animations are skipped or simplified when Reduce Motion is on.
- [ ] Materials/blurs become solid or thicker when Reduce Transparency is on.
- [ ] No meaning is conveyed by color alone; icons or text back it up.
- [ ] Custom colors/drawing checked under Smart Invert.
- [ ] Custom text-only buttons show a shape when Show Button Shapes is on.
- [ ] Borders/strokes respond to `legibilityWeight`.
- [ ] Switch Control users are not forced through slow animations.
- [ ] Repeated compound checks are wrapped in a custom environment key.
