# Customized Accessibility Content

> Book 1, Accessibility, pp. 112-123. Use when: an element carries dense metadata (photos, recipes, rows with many fields) and VoiceOver reads too much or too little; implementing the "More Content" rotor.

## Core idea
Accessibility is a balance: enough context to decide, not so much that navigation drags. Customized accessibility content (iOS 14) lets an element vend extra detail only when the user asks, through VoiceOver's "More Content" rotor. Photos is the model: the label stays short, camera, location and weather are available on demand.

## Guidance
- Keep the main `accessibilityLabel` short and sufficient to navigate. Move secondary metadata into custom content as label/value pairs (like "Orientation" = "Landscape").
- Importance: `.high` makes an item spoken along with the label immediately. Use rarely. If the label is already descriptive, mark nothing high. Marking too much recreates the overload you were avoiding. In SwiftUI, either omit the label and rely on a `.high` item, or combine both (watch the length).
- In SwiftUI on a complex view, put the modifiers on the container and hide the child views that repeat the same data (`.accessibilityHidden(true)`), or VoiceOver reads everything up front.
- Audit for dense elements: Is there useful info too big for a label? Is any of it critical enough to always speak? Was there data you previously planned to omit that can now live here? Yes to any means adopt this API.
- Reuse the same key in many views through a typed `AccessibilityCustomContentKey` (D.R.Y.).

## APIs and code

```swift
// UIKit: adopt AXCustomContentProvider (a class instance requirement)
import Accessibility
class PhotoView: UIImageView, AXCustomContentProvider {
  var accessibilityCustomContent: [AXCustomContent]! {
    get {
      metadata.map {
        let c = AXCustomContent(label: $0.key, value: $0.value)
        if $0.key == "Location" { c.importance = .high }
        return c
      }
    }
    set {}
  }
}
```

```swift
// SwiftUI (iOS 15+)
Image("Healthy Food")
  .accessibilityLabel("Healthy Food")
  .accessibilityCustomContent("Created", "July 8th, 2021")
  .accessibilityCustomContent("Location", "Ozark Missouri", importance: .high)

// Container pattern
VStack {
  Text("Pizza Recipe"); Image("Pizza")
  HStack { /* ingredient Texts */ }.accessibilityHidden(true)
}
.accessibilityCustomContent("Sauce", "Marinara")
.accessibilityCustomContent("Crust", "Thin")
```

```swift
// Typed key
extension AccessibilityCustomContentKey {
  static var location: AccessibilityCustomContentKey { .init("Location") }
}
view.accessibilityCustomContent(.location, "Ozark, Missouri")
```

Before iOS 15 in SwiftUI: wrap a UIKit view conforming to `AXCustomContentProvider` in `UIViewRepresentable`, or wrap a SwiftUI view in a containing `UIView` to reach the API.

## Pitfalls
- Setting custom content on a container without hiding the duplicate child views.
- Marking several items `.high`: long announcements.
- Trying to adopt the protocol on a SwiftUI `View` struct (needs a class).
- Hardcoding the same string key in many places.

## Checklist
- [ ] Dense items have a short label and extra detail in custom content.
- [ ] `.high` importance used rarely and only for critical data.
- [ ] Duplicated child views hidden from accessibility.
- [ ] Reused keys defined once as `AccessibilityCustomContentKey` extensions.
- [ ] Verified by opening the "More Content" rotor on a real element.
- [ ] Custom content strings are localized.
