# Accessibility Settings (including Assistive Access)

> Book 1, Accessibility, pp. 344-356 (Assistive Access pp. 351-353, merged here; p. 355 is a short duplicate-takeaways page). Use when: honoring animated-image or text-layout preferences, detecting Assistive Access, deep linking to accessibility settings, listening for preference changes.

## Core idea
`AccessibilitySettings` (iOS 18, some values backported from iOS 17) is a nascent, unified, read-only place for system accessibility preferences not covered elsewhere, plus a deep-link entry point. It complements, not replaces, other accessibility APIs, and Apple grows it each release.

## Guidance

### Animated images
- Setting: Settings > Accessibility > Motion > Animated Images. When off, do not auto-play GIFs; show the first frame.

### Text preferences
- `prefersHorizontalTextLayout`: user prefers horizontal text in languages supporting vertical and horizontal.
- `prefersNonBlinkingTextInsertionIndicator`: user wants a non-blinking cursor.
- `prefersHeadAnchorAlternative`: visionOS only.

### Deep linking
- `AccessibilitySettings.openSettings(for:)` jumps straight to a setting. Only two features today: `.personalVoiceAllowAppsToRequestToUse` and `.allowAppsToAddAudioToCalls` (the latter iOS 18.2+). Useful for apps using Personal Voice synthesis or call audio. Signals future expansion; also saves testing time.

### Assistive Access (iOS 17 mode, detectable from iOS 18)
- Reduces cognitive load: bigger text, slower transitions, clear call-to-action buttons, fewer distractions. Not meant for you to reinvent your app, but you can offer a streamlined mode.
- Apps get less screen (persistent nav controls), so test layouts for adaptability. You can opt out of the reduced frame with Info.plist key `UISupportsFullScreenInAssistiveAccess`, but then ensure nothing hides navigation or controls. Apple's apps do this; it is not the default.
- Apple's Messages and Camera simplify drastically in this mode; copy their approach. Try the mode yourself to get a feel.

### Live updates
- Every property has a matching notification. In SwiftUI observe it with `onChange(of:)` on the notification name, in UIKit with `NotificationCenter` publishers.

## APIs and code
```swift
if AccessibilitySettings.animatedImagesEnabled {
    CGAnimateImageAtURLWithBlock(url as CFURL, nil) { _, cgImage, _ in image = UIImage(cgImage: cgImage) }
} else {
    image = firstFrame(from: url)   // CGImageSourceCreateWithURL + CGImageSourceCreateImageAtIndex(source, 0, nil)
}

AccessibilitySettings.prefersHorizontalTextLayout
AccessibilitySettings.prefersNonBlinkingTextInsertionIndicator

try await AccessibilitySettings.openSettings(for: .personalVoiceAllowAppsToRequestToUse)

// Assistive Access
AccessibilitySettings.isAssistiveAccessEnabled           // UIKit
@Environment(\.accessibilityAssistiveAccessEnabled) var assistiveAccessOn   // SwiftUI

// Live: .onChange(of: AccessibilitySettings.animatedImagesEnabledDidChangeNotification) { ... }
```
Extending `AccessibilitySettings.Feature` with CaseIterable needs `@retroactive`, and `.allowAppsToAddAudioToCalls` needs `if #available(iOS 18.2, *)`.

## Pitfalls
- Only two deep-link features exist; `openSettings(for:)` is async and throws, so catch errors.
- Do not assume full-screen in Assistive Access; setting the full-screen key requires making sure navigation is visible.
- Before iOS 18 Assistive Access could not be detected.

## Checklist
- [ ] GIFs/animated images show a static frame when Animated Images is off.
- [ ] Layouts tested inside Assistive Access (reduced frame, large controls).
- [ ] If using `UISupportsFullScreenInAssistiveAccess`, no navigation or control is hidden.
- [ ] Apps with Personal Voice or call audio offer a deep link via `openSettings(for:)`.
- [ ] Setting changes handled live via notifications, not only at launch.
- [ ] Consider a simplified experience when Assistive Access is on.
