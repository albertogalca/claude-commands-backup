# SwiftUI Techniques

> Book 1, Accessibility, pp. 318-344. Use when: grouping or hiding SwiftUI accessibility elements, making custom-drawn controls or charts accessible, fixing VoiceOver order, adding zoom actions, custom tab bars.

## Core idea
SwiftUI now exposes nearly all UIKit accessibility APIs, often in far fewer lines. Its system aims at three things: make UI understandable (labels/values/traits), navigable (order, grouping) and interactable. Much is accessible by default, but custom components need work. Always test on device.

## Guidance

### Accessibility elements: choose a child behavior
`.accessibilityElement(children:)` takes an `AccessibilityChildBehavior`:
- `.combine`: flatten children into one element (text values joined, trait static text). Best for deep trees and navigation speed. Stock controls like `Button` become custom accessibility actions for free; custom interactive controls do not.
- `.contain`: the view becomes an accessibility container; children are navigated in order before moving to the next container, and it feeds the Container rotor. Best for lists and data-dense groups.
- `.ignore`: removes the view and its children from the engine. Creates a new element, so you must add label/value/traits yourself. Use to hide decorative content or simplify verbose views.
- Default: container semantics, each Text its own element.
Pick by data density, complexity and purpose.

### accessibilityRepresentation
- Lets a custom view present an arbitrary stock view to the accessibility engine (e.g. custom ZStack "Add to Order" shows as a `Button`). You inherit Apple's built-in behavior and future improvements.
- The representation is non-interactive and hidden from the UI; keep the real gesture on the visible view.
- Ideal for Canvas-drawn charts: return a `VStack { ForEach(data) { ... } }` from the same data model, each bar with `.accessibilityLabel`/`.accessibilityValue`, wrapped in `.accessibilityElement(children: .contain)`.

### Order, zoom, tab bars, conditional labels
- All elements in a container default to sort priority 0, navigated in insertion order. Higher `accessibilitySortPriority` goes first. Audit container order so the item name is read before the action ("Charcuterie Board" before "Add to Order").
- Provide `accessibilityZoomAction` for zoomable content (pinch is hard for motor-impaired users) and post an announcement of the zoom level.
- Custom tab bars need `.accessibilityAddTraits(.isTabBar)` (or use accessibilityRepresentation).
- `accessibilityLabel(_:isEnabled:)` conditionally applies a label without removing the view.

### Tooling
- Xcode previews have an Accessibility Inspector pane (SwiftUI only): label, value, identifier, traits, child count, sort order, updated live with code edits.

## APIs and code
```swift
VStack { Text("A"); Text("B") }.accessibilityElement(children: .combine)   // or .contain / .ignore

VStack { ... }
  .accessibilityElement(children: .ignore)
  .accessibilityValue("Custom reading")
  .accessibilityAddTraits(.isStaticText)

ZStack { ... }
  .accessibilityRepresentation { Button("Add to Order") { } }
  .onTapGesture { onOrder() }

Text("Charcuterie Board").accessibilitySortPriority(1)

Image("Sky").scaleEffect(zoom).accessibilityZoomAction { action in
    switch action.direction {
    case .zoomIn: zoom += 1
    case .zoomOut: zoom -= 1
    }
    AccessibilityNotification.Announcement("\(Int(zoom))x zoom").post()
}

HStack { ... }.accessibilityAddTraits(.isTabBar)

Button { play() } label: { Image(systemName: "play.fill") }
    .accessibilityLabel(Text("Play demo."), isEnabled: isDemoEnabled)

Image(name).accessibilityCustomContent("Location", "Ozark Missouri", importance: .high)
```

## Pitfalls
- `.combine` cannot represent a view with many distinct interactive controls; the more custom, the more manual work.
- `.ignore` leaves nothing unless you re-add label/value/traits.
- Canvas drawings have no automatic accessibility; the framework cannot know your intent.
- Default element order follows insertion, which may read action before subject.
- Fewer views helps, but the author does not obsess; test on device instead.
- The book misspells the zoom modifier once; the real name is `accessibilityZoomAction`.

## Checklist
- [ ] Each grouped view uses a deliberate `.combine`, `.contain` or `.ignore`.
- [ ] `.ignore` views re-add label, value and traits.
- [ ] Custom button-like views use `accessibilityRepresentation` or proper traits.
- [ ] Canvas charts expose one element per data point via a ForEach representation.
- [ ] Container reading order checked; sort priority fixes subject-before-action.
- [ ] Zoomable content has `accessibilityZoomAction` plus announcement.
- [ ] Custom tab bar carries `.isTabBar`.
- [ ] Verified in the Xcode preview Accessibility Inspector and on device.
