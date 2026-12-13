# Posting and Consuming Accessibility Notifications

> Book 1, Accessibility, pp. 246-269. Use when: posting `UIAccessibility.post(...)` announcements, focus or layout changes, or observing system accessibility preference changes (VoiceOver, Reduce Motion, Bold Text, etc.).

## Core idea
Accessibility notifications let you (a) consume system events and preference changes and (b) post notifications to help assistive tech (focus an element, announce, signal page scroll). Posting uses a dedicated typed API, not `NotificationCenter.post`. You only need passing awareness of the full list; remember that one exists when the need arises. Some of these are exposed to SwiftUI as environment values instead.

## Guidance
- Observing: selector, block, or Combine all work. The author favors Combine (modern, operators, team-friendly) and centralizes publishers in an `AXPublisher` struct. Block observers are prone to retain cycles (use `[weak self]`).
- Always pair a status notification with its `UIAccessibility.is...` boolean to read the current value (query at setup, update on notification).
- Categories: interface changes, VoiceOver, text, colors, assistive technologies, audio and speech, motion.

## APIs and code
Posting (compile-time typed, only via this call):
```swift
UIAccessibility.post(notification: .screenChanged, argument: element)
```
Observing:
```swift
NotificationCenter.default.publisher(for: UIAccessibility.reduceMotionStatusDidChangeNotification)
    .sink { _ in /* read UIAccessibility.isReduceMotionEnabled */ }.store(in: &subs)
```

### Interface changes
- `.screenChanged` (post): major context change (new view takes over, browser tab switch); optional element to focus.
- `.layoutChanged` (post): layout of the current view changed (element hidden/moved, form field revealed); optional element to focus.
- `.pageScrolled` (post): after `accessibilityScroll(_:)` completes; pass a string like "Page 1 of 4". Posting the same string again tells the user the bounds were reached.
- `switchControlStatusDidChangeNotification` + `isSwitchControlRunning`.
- `elementFocusedNotification`: userInfo key `UIAccessibility.focusedElementUserInfoKey` has the focused element.
- `reduceTransparencyStatusDidChangeNotification` + `isReduceTransparencyEnabled`.

### VoiceOver
- `voiceOverStatusDidChangeNotification` + `isVoiceOverRunning` (e.g. swap custom navigation for standard when on).
- `.announcement` (post, string argument): announce changes, e.g. `"Signing up"` during a loading modal.
- `announcementDidFinishNotification`: userInfo `announcementStringValueUserInfoKey` (String) and `announcementWasSuccessfulUserInfoKey` (Bool); fires whether or not it succeeded.

### Text
- `boldTextStatusDidChangeNotification` + `isBoldTextEnabled`.
- `closedCaptioningStatusDidChangeNotification` + `isClosedCaptioningEnabled` (custom captioning on/off).
- `prefersNonBlinkingTextInsertionIndicatorDidChangeNotification` + the non-blinking preference (respect it in custom text entry/rendering).

### Colors
- `darkerSystemColorsStatusDidChangeNotification` + `isDarkerSystemColorsEnabled` (Increase Contrast).
- `grayscaleStatusDidChangeNotification` + `isGrayscaleEnabled`.
- `invertColorsStatusDidChangeNotification` + `isInvertColorsEnabled`. Images should opt out via `accessibilityIgnoresInvertColors`.

### Assistive technologies
- `.pauseAssistiveTechnology` / `.resumeAssistiveTechnology` (post, argument `UIAccessibility.AssistiveTechnologyIdentifier.notificationSwitchControl`): temporarily halt Switch Control scanning, e.g. during an animation. Currently only Switch Control; must be balanced (pause then resume).
- `assistiveTouchStatusDidChangeNotification` + `isAssistiveTouchRunning` (not posted unless Guided Access is enabled).
- `guidedAccessStatusDidChangeNotification` + `isGuidedAccessEnabled`.

### Audio and speech
- `monoAudioStatusDidChangeNotification` + `isMonoAudioEnabled`.
- `speakScreenStatusDidChangeNotification` + `isSpeakScreenEnabled`, `speakSelectionStatusDidChangeNotification` + `isSpeakSelectionEnabled`: low-vision tools distinct from VoiceOver; usually no UI changes needed.
- `hearingDevicePairedEarDidChangeNotification` + `hearingDevicePairedEar` (compare to `UIAccessibility.HearingDeviceEar.both` etc.).

### Motion
- `reduceMotionStatusDidChangeNotification` + `isReduceMotionEnabled`.
- `shakeToUndoDidChangeNotification` + `isShakeToUndoEnabled` (offer other undo/redo means when disabled).

## Pitfalls
- You cannot post these with `NotificationCenter.default.post`; use `UIAccessibility.post`.
- Unbalanced pause/resume leaves Switch Control halted.
- Block-based observers without weak captures leak.
- `.screenChanged` argument must be a UIKit element; SwiftUI values crash.
- Assuming Assistive Touch notifications fire without Guided Access.

## Checklist
- [ ] Preference-dependent UI (motion, transparency, bold, contrast, captions, cursor) reads the boolean at setup and observes the notification.
- [ ] `.screenChanged` for major context shifts, `.layoutChanged` for in-screen shifts, `.announcement` for non-focus updates.
- [ ] Custom scrollers post `.pageScrolled` with a position string.
- [ ] Pause/resume Switch Control calls are always paired.
- [ ] Observers are centralized (e.g. an `AXPublisher`) and cancel-safe (stored/weak).
- [ ] Images ignore invert colors where appropriate.
