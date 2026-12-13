# Contextual Scenarios

> Book 1, Accessibility, pp. 302-318. Use when: customizing the VoiceOver focus frame (accessibilityPath), or making UIKit drag and drop usable with VoiceOver (UIAccessibilityDragging, UIAccessibilityLocationDescriptor).

## Core idea
Specialized interactions (maps, shapes, drag and drop) need specialized accessibility treatment. Both APIs here are UIKit only (not in SwiftUI as of iOS 15). They are small cost, incremental wins: VoiceOver users are not necessarily blind, so visual polish of the focus frame helps.

## Guidance

### accessibilityPath
- Replace the default rectangular focus frame with the element's real shape (Maps uses a circle). Cheap to do, so do it when geometry is non-rectangular.
- The path must be in screen coordinates: use `convert(_:to: nil)` (nil means screen). For custom shapes, convert each point as you draw.
- Override the property, do not assign it. Position changes constantly (scrolling), so compute on demand with a getter and an empty setter.
- To return to the default frame, set `accessibilityPath = nil`.

### Drag and drop
- VoiceOver exposes drag and drop through the Actions rotor, announcing a name you supply.
- A drag/drop is two things: where a drag can start, and where a drop can land. Hand each to the accessibility engine via `accessibilityDragSourceDescriptors` and `accessibilityDropPointDescriptors` (NSObject extension, iOS 11+), arrays of `UIAccessibilityLocationDescriptor`.
- A descriptor = a name, a point (default: view center) and a view. The view parameter lets you decouple from hierarchy, so declare descriptors wherever is convenient.
- Arrays exist because one view can host several drag points or drop zones; give each its own descriptor with a point.
- Table and collection views with built-in drag/drop APIs get this for free. Supply your own descriptors only when the default names are not descriptive enough.
- You can supply the properties by overriding for on-demand values.

## APIs and code
```swift
// Custom focus shape
open override var accessibilityPath: UIBezierPath? {
    get { UIBezierPath(ovalIn: convert(bounds, to: nil)) }
    set { }
}
myShape.accessibilityPath = nil   // back to default

// Drag source
let drag = UIAccessibilityLocationDescriptor(name: "Drag Number 3", view: self)
accessibilityDragSourceDescriptors = [drag]

// Drop target, several zones
let left = UIAccessibilityLocationDescriptor(name: "Drop Left", point: leftPoint, in: self)
let right = UIAccessibilityLocationDescriptor(name: "Drop Right", point: rightPoint, in: self)
accessibilityDropPointDescriptors = [left, right]
```

## Pitfalls
- Assigning `accessibilityPath` once yields stale frames while scrolling.
- Forgetting screen-coordinate conversion; every point of a hand-drawn path must be converted.
- A child label over a draggable view swallows the descriptor: flatten the hierarchy. Mark the container as the accessibility element, set `numLabel.isAccessibilityElement = false`, `isAccessibilityElement = true`, traits `.button`, or pass the label as the descriptor's view.
- Drag/drop is invisible unless the Actions rotor is selected; test it there.

## Checklist
- [ ] Non-rectangular elements use a screen-coordinate `accessibilityPath` via override.
- [ ] Every drag source and drop target has a named location descriptor.
- [ ] Child views do not hide the draggable accessibility element.
- [ ] Multiple drop zones in one view each have their own descriptor.
- [ ] Drag and drop tested end to end with VoiceOver's Actions rotor.
