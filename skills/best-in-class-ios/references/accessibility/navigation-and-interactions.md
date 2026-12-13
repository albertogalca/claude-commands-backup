# Navigation and Interactions

> Book 1, Accessibility, pp. 172-191. Use when: custom modals/alerts/bottom sheets, custom scrolling or paging controls, gesture-only navigation, VoiceOver element ordering, or focus after a screen change.

## Core idea
Good navigation is predictable and invisible; bad navigation traps users. For accessibility users a missing "way out" can mean force-quitting the app. This chapter covers VoiceOver navigation basics, the escape gesture, scrolling custom content, grouping, screen-change notifications and testing with Screen Curtain. Keep every path reachable for VoiceOver; never make a gesture the only way to navigate.

## Guidance
### VoiceOver navigation basics
- Hide purely decorative elements from VoiceOver (they add noise, no navigation value).
- Group elements logically: VoiceOver reads left-to-right (locale dependent), then top-to-bottom; visual grouping and spacing cues are lost on VoiceOver users.
- Use custom rotors and correct traits so users can jump around.
- Do not drop custom UI or gestures, just ensure an equivalent open door exists for VoiceOver.

### Escape gesture (two-finger Z)
- Implement it for custom pop-ups, custom alerts, dimming-view overlays and bottom sheets that dismiss only by a tap. Try it in Settings with VoiceOver to see expected behavior.
- Return `true` when dismissed, `false` if it failed (the engine uses the result). Dismissal rarely fails so it is nearly always `true`.
- SwiftUI has no modifier for this: presentations are driven by `@State`/bindings, so if you need it you are likely fighting the framework.

### Scrolling custom content
- Tables/collections handle three-finger swipe scrolling (and "Row 34 of 122" callouts) for you. Custom controls need three steps: implement `accessibilityScroll(_:)`, add the `.causesPageTurn` trait, post `.pageScrolled` on success.
- Here the return value matters a lot: `false` tells the system you hit the beginning or end of content (and the parent view's implementation is then tried). Contrast with the escape gesture where you almost always return true.
- With `.causesPageTurn`, VoiceOver "read all" (two-finger swipe down) auto-pages to the next item when the current one finishes reading.

### Grouping and order
- To make VoiceOver follow subview order instead of position, put views in a container and set `shouldGroupAccessibilityChildren = true`.
- In SwiftUI a VStack already groups; for the same effect use `.accessibilityElement(children: .contain)`.

### Alerting to significant changes
- When a new view appears VoiceOver focuses the first element in reading order. If a different element is more useful (e.g. the doc view rather than the back button), post `.screenChanged` with that element.
- Ask: is the first focused element the most helpful for orientation? If not, redirect.

### Testing and gesture-based apps
- Use Screen Curtain (triple-tap with three fingers while VoiceOver is on) and run a goal from a cold start (e.g. weather app: hear the forecast, change location, customize notifications). Features you cannot reach are invisible to VoiceOver users.
- For custom gesture navigation: support escape; if a gesture is the only navigation, add a button when VoiceOver is on; use more verbose labels/hints when visual grouping carries meaning (e.g. "swipe left or right to change selection"). Assume a VoiceOver user will use your app.

## APIs and code
```swift
// Hide decoration
myIcon.isAccessibilityElement = false            // UIKit
Image("Arrow").accessibility(hidden: true)       // SwiftUI

// Escape
override func accessibilityPerformEscape() -> Bool { dismiss(); return true }

// Custom scroll
override func accessibilityScroll(_ direction: UIAccessibilityScrollDirection) -> Bool {
    switch direction {
    case .previous, .left: guard idx > 0 else { return false }; show(idx - 1)
    case .next, .right: guard idx < count - 1 else { return false }; show(idx + 1)
    default: return false
    }
    UIAccessibility.post(notification: .pageScrolled, argument: nil)
    return true
}
// init: isAccessibilityElement = true; accessibilityTraits = [.causesPageTurn]

containerView.shouldGroupAccessibilityChildren = true
UIAccessibility.post(notification: .screenChanged, argument: docView) // in viewDidAppear
```

## Pitfalls
- Passing a SwiftUI view/value as the `.screenChanged` argument crashes ("This class 'SwiftValue' is not a known serializable element..."). The argument is for UIKit elements only.
- Custom dimmed pop-ups with only tap-to-dismiss trap VoiceOver users.
- Returning `true` from `accessibilityScroll` at the content end breaks auto-paging.
- Missing `.causesPageTurn` trait loses auto scrolling.

## Checklist
- [ ] Every custom modal/sheet/alert implements `accessibilityPerformEscape()`.
- [ ] Custom scrollers implement `accessibilityScroll(_:)`, `.causesPageTurn`, `.pageScrolled`, and return false at the ends.
- [ ] Decorative elements are hidden from VoiceOver.
- [ ] Related controls are grouped so VoiceOver reads them together.
- [ ] `.screenChanged` is posted with a useful element where default focus is poor (UIKit only).
- [ ] No feature is reachable only by gesture; a VoiceOver alternative exists.
- [ ] Core flows were completed under Screen Curtain from a cold start.
