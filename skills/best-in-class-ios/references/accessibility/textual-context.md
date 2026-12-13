# Textual Context

> Book 1, Accessibility, pp. 162-172. Use when: text is source code, file paths, messages, spreadsheets, narrative or documents, and VoiceOver should speak it with the right punctuation/pacing.

## Core idea
Code is not read like a novel. `accessibilityTextualContext` (UIKit) and `.accessibilityTextContentType(_:)` (SwiftUI) tell the accessibility engine what kind of text it is looking at, so VoiceOver can, for example, speak all punctuation for source code. It is an `NSObject` extension in UIKit, so it works on any element, not just text controls.

## Guidance
- Pick the context that matches the content; if nothing fits, set it to `nil` (UIKit, default is nil) or `.plain` (SwiftUI).
- Mix contexts inside one string by marking ranges (e.g. prose plus an inline code sample) instead of using several controls.
- Set it on containers too when a custom control or container holds that kind of text, since navigation and other assistive APIs benefit.
- When text refreshes from a server into the same control, reset the context to a sensible value or nil.

## APIs and code
Contexts (UIKit `UIAccessibilityTextualContext`): `console`, `fileSystem`, `messaging`, `narrative`, `sourceCode`, `spreadsheet`, `wordProcessing`. SwiftUI `AccessibilityTextContentType` has the same seven plus `plain`.
```swift
// UIKit
label.accessibilityTextualContext = .messaging
container.accessibilityTextualContext = .sourceCode
myTextView.accessibilityTextualContext = nil
// SwiftUI
Text("let x = 1").accessibilityTextContentType(.sourceCode)
```
Per-range, attributed text:
```swift
// UIKit
attributed.addAttributes([.UIAccessibilityTextAttributeContext: UIAccessibilityTextualContext.sourceCode], range: r)
// SwiftUI
var s = AttributedString(text)
if let r = s.range(of: code) { s[r].accessibilityTextualContext = .sourceCode }
Text(s)
```
Attribute route only applies to controls with attributed text (`UILabel`, `UITextView`, `UITextField`; `Text` in SwiftUI).

## Pitfalls
- Leaving code, paths or terminal output in the default context makes VoiceOver read them like prose.
- Stale context after content changes in a reused control.
- Forgetting the container-level setting for custom text controls.

## Checklist
- [ ] Source code, file paths, console output, messages have the matching textual context.
- [ ] Mixed text marks only the relevant ranges via the attribute.
- [ ] Context is reset to nil/`.plain` when content stops fitting.
- [ ] Containers/custom controls holding such text set it too.
- [ ] Verified by comparing VoiceOver output with and without the context.
