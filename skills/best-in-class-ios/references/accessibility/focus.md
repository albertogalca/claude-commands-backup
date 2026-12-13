# Focus (with Behaviors Overview)

> Book 1, Accessibility, pp. 124-136 (Behaviors Overview pp. 124-125, Focus pp. 126-136). Use when: reacting to VoiceOver or Switch Control focus, moving accessibility focus programmatically, or speeding up assistive-tech flows.

## Behaviors overview (intro)
Four "behavior" protocols/structs shape how assistive tech treats elements: `UIAccessibilityFocus` (focus state), `UIAccessibilityReadingContent` (long text), `UIAccessibilityContentSizeCategoryImageAdjusting` (image scaling), `UIAccessibilityTextualContext` (what kind of text). Accessibility is incremental: you will not get it perfect on the first pass, keep improving, keep it in mind.

## Core idea
Focus answers "where am I?" for VoiceOver, Switch Control and similar tech. Focused is not selected or activated: focus lets a user inspect an element without triggering it, which is how they "scan" the interface. iOS focuses elements for free; your job is to react to focus and move it where it helps.

## Guidance
### When to act automatically on focus
- Only do an action on focus if it is low cost. Ask: (1) is it harmless (no delete, no navigation to a new screen)? (2) if it happened every time, would it be helpful or obnoxious? (3) if helpful, do it. Why: assistive users need extra steps to activate things, so shaving steps matters.
- Example from the book: when a parental-gate screen appears, move VoiceOver focus to the text field after ~0.35s.

### Distinguishing technologies
- Code for Switch Control and VoiceOver is usually the same. Only branch when you must, using the assistive-technology identifier.

## APIs and code
### UIKit: `UIAccessibilityFocus` (informal protocol, override on the element)
```swift
override func accessibilityElementDidBecomeFocused() { ... }
override func accessibilityElementDidLoseFocus() { ... }
override func accessibilityElementIsFocused() -> Bool { ...; return true }
```
- Identify the active tech: `accessibilityAssistiveTechnologyFocusedIdentifiers()` (returns nil when no AT active). Identifiers: `.notificationSwitchControl`, `.notificationVoiceOver` (`UIAccessibility.AssistiveTechnologyIdentifier`).
- Current focused element (static): `UIAccessibility.focusedElement(using: .notificationVoiceOver)`. Pass `nil` for the most recently focused element regardless of technology.

### SwiftUI: `@AccessibilityFocusState` + `.accessibilityFocused`
```swift
@AccessibilityFocusState private var isFocused: Bool
...
.accessibilityFocused($isFocused)          // Bool form
.onChange(of: isFocused) { val in ... }

enum AXPurchaseFocusableElement: Hashable { case textfield, button }
@AccessibilityFocusState private var axFocus: AXPurchaseFocusableElement?
TextField(...).accessibilityFocused($axFocus, equals: .textfield)
Button(...).accessibilityFocused($axFocus, equals: .button)
axFocus = .button        // move focus programmatically
```
- Any `Hashable` works for the `equals:` value; make the property optional, SwiftUI sets it to nil (or false for Bool) when focus leaves.
- Restrict to one technology: `@AccessibilityFocusState(for: .voiceOver) private var axFocus: Foo?` (init `init(for technologies: AccessibilityTechnologies)`, Bool value form shown in the book).
- To set focus on appear, the book delays slightly: `DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { axFocus = .textfield }`.
- A combined element (`.accessibilityElement(children: .combine)`) gets one focus state for the group.

## Pitfalls
- Confusing focused with selected/activated: never perform destructive or navigating actions on focus alone.
- Non-optional focus property for the enum form: SwiftUI needs to set nil when focus leaves.

## Checklist
- [ ] Any action triggered on focus is low cost and helpful every time.
- [ ] Programmatic focus moves use `@AccessibilityFocusState` (SwiftUI) or a focus notification (UIKit), not hacks.
- [ ] Focus-state properties for multi-control screens are optional `Hashable` enums.
- [ ] Technology-specific logic uses `AssistiveTechnologyIdentifier` / `AccessibilityTechnologies` only when needed.
- [ ] Focus handlers are tested with VoiceOver and Switch Control on device.
