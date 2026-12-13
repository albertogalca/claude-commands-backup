# Convenience Functions

> Book 1, Accessibility, pp. 289-302. Use when: naming a color for VoiceOver, hearing-aid apps (AXMFiHearingDevice), gesture conflicts with Zoom, or steering the Zoom window to important UI.

## Core idea
A grab bag of small, niche accessibility APIs that enhance things you already do (VoiceOver, Zoom, hearing devices). You do not need to memorize them; know they exist so you reach for them when the need appears.

## Guidance
- Use `AXNameFromColor` any time a VoiceOver user needs a color's name, or in drawing, sketching and palette apps to label colors.
- Hearing-device APIs matter only for apps built for hearing aids (battery/health, remote fitting). These all rely on audio streaming, which users can disable, so audit the streaming state and react.
- Zoom: avoid the gesture conflict in the first place. Unless a gesture is deep muscle memory for your users, choose a different gesture rather than rely on registering a conflict.
- Use `zoomFocusChanged` sparingly. You are moving the user's magnified window for them; only do it when the payoff is real (e.g. an error banner outside the zoomed region).
- By default Zoom follows first responder / text focus well. Reach for the API when a custom control should get focus, or a non-input element needs attention.

## APIs and code
```swift
// Color name (works from Color or UIColor via .cgColor)
let name: String = AXNameFromColor(UIColor.blue.cgColor)
```
`cgColor` can be nil for dynamic colors; always provide a fallback.

Hearing devices (needs the `hearing.aid.app` entitlement):
```swift
switch AXMFiHearingDevice.streamingEar() { case .both: ...; case .left: ...; case .right: ...; default: ... }
NotificationCenter.default.publisher(for: AXMFiHearingDevice.streamingEarDidChangeNotification)
NotificationCenter.default.publisher(for: AXMFiHearingDevice.pairedUUIDsDidChangeNotification)
let ids = AXMFiHearingDevice.pairedDeviceIdentifiers()
let connected = CBCentralManager(delegate: nil, queue: .main)
    .retrievePeripherals(withIdentifiers: ids).filter { $0.state == .connected }
AXMFiHearingDevice.supportsBidirectionalStreaming()
```

Zoom (UIKit):
```swift
// Zoom reserves a two-tap, three-finger gesture. If yours conflicts, register it once.
UIAccessibility.registerGestureConflictWithZoom()   // e.g. in viewDidLoad, no unregister needed
// System shows an alert so the user picks Zoom's or your gesture.

// Move the Zoom window to a rect
UIAccessibility.zoomFocusChanged(zoomType: .insertionPoint,
                                 toFrame: errorView.frame, in: view)
```
`ZoomType` has only `.insertionPoint`; it is still used to direct attention to non-text elements.

## Pitfalls
- `AXNameFromColor` input `cgColor` may be nil for dynamic colors.
- `registerGestureConflictWithZoom` has no SwiftUI use: SwiftUI gesture modifiers cannot express that Zoom gesture.
- There is no API to check whether Zoom is active; in SwiftUI fall back to a UIKit representable if you need Zoom affordances.
- Hearing-device functions silently do nothing without the entitlement.

## Checklist
- [ ] Color names read to VoiceOver come from `AXNameFromColor`, with a nil fallback.
- [ ] No custom gesture collides with the 3-finger double-tap Zoom gesture (or the conflict is registered).
- [ ] `zoomFocusChanged` is used only for genuinely important events.
- [ ] Hearing-aid features handle disabled audio streaming.
