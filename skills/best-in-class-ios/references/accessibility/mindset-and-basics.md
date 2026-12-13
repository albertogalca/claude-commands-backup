# Accessibility Mindset and the Basics (UIAccessibility)

> Book 1, Accessibility, pp. 16-33 (merges "Developing an Accessibility Mindset" pp. 16-20 and "The 10,000 Foot View: Basics" pp. 21-33). Use when: starting accessibility on any screen, deciding what to set on a custom view, writing labels/hints/values, grouping elements.

## Core idea
Standard UIKit and SwiftUI controls get you about 90% of the way to accessible, which is exactly why the last 10% gets skipped. Accessibility has to be a baseline mindset ("I'm going to get it done"), not a "nice to do". Learn six UIAccessibility properties, use them on anything custom, and test your own app with the assistive technologies.

## Guidance

### Mindset
- Reasons to do it: it is right, it is a competitive advantage (many popular apps do little), and it reaches more users.
- Start small and add over time. You cannot cover everything at once.
- Use the tools you build for: turn on VoiceOver, Screen Curtain and Voice Control while using your own app. Effective accessibility developers have empathy built that way.
- Ask accessibility questions before diving into design, spec or code, not after. It takes longer up front and yields a better product.
- Four areas: Vision, Hearing, Physical and Motor, Literacy and Learning. Think of which one an element could fail.

### The six core properties (your foundation)
1. `isAccessibilityElement`: whether the element is exposed to assistive tech. Default false for plain images and many custom views, so set true when needed.
2. `accessibilityTraits`: the role (button, header, static text...).
3. `accessibilityFrame`: where it is, in screen coordinates.
4. `accessibilityLabel`: short, to-the-point, localized. What the element IS. Most used. Derived from the title in UIKit controls, usually automatic in SwiftUI.
5. `accessibilityValue`: current value if any (slider position, text field contents). Localized.
6. `accessibilityHint`: what happens if the user interacts. Localized. Use less often.

- Do not merge label, value and hint into one string. iOS has heuristics for when to speak which. Do not fight the framework.
- Hints set expectations. Image-as-button example: label "Start Stream", hint "Start streaming the broadcast", trait button.
- Keep values in sync with state (Combine, closures, delegates) since the value is not live by itself.

### Custom elements
- Use `UIAccessibilityElement` when a view is custom, not backed by a `UIView` (custom-drawn icon), or when you want to merge several views into one spoken element.
- VoiceOver reads in locale direction (top-left, across, down). For a scoreboard where "Score" and "42" sit apart, this scrambles context. Group related labels into one element with a combined label.
- Group elements through the container's `accessibilityElements`.

## APIs and code

```swift
// Make an image view act as a button for assistive tech
imageView.isAccessibilityElement = true
imageView.accessibilityLabel = "Start Stream"
imageView.accessibilityHint = "Start streaming the broadcast"
imageView.accessibilityTraits = .button
imageView.isUserInteractionEnabled = true
```

```swift
// SwiftUI equivalent
Image(systemName: "play.fill")
  .accessibilityHidden(false)
  .accessibilityLabel("Start Stream")
  .accessibilityHint("Start streaming the broadcast")
  .accessibilityAddTraits(.isButton)
```

```swift
// Group two labels into one custom element
let grouped = UIAccessibilityElement(accessibilityContainer: view)
grouped.accessibilityLabel = "\(scoreLbl.text!), \(scoreAmountLbl.text!)"
grouped.accessibilityFrameInContainerSpace = scoreLbl.frame.union(scoreAmountLbl.frame)
view.accessibilityElements = [grouped, /* more, in reading order */]
```

```swift
// Value on a text field
textField.accessibilityValue = textField.text
// SwiftUI
TextField("Tap to enter a message", text: $msg).accessibilityValue(Text(msg))
```

Note: the book uses older `.accessibility(label:)`, `.accessibility(hint:)`, `.accessibility(value:)` and `.accessibility(hidden:)` modifiers, now deprecated in favor of `.accessibilityLabel`, `.accessibilityHint`, `.accessibilityValue`, `.accessibilityHidden`.

## Pitfalls
- A plain `UIImageView` subclass with no setup is silent under VoiceOver: `isAccessibilityElement` is false and no label.
- Default VoiceOver reading order can produce a wrong sentence from split labels. Merge them.
- Assuming "nearly good enough" defaults are enough. Custom UI is where apps fall short.
- Putting hint/value text into the label.

## Checklist
- [ ] Every custom or image-based control has `isAccessibilityElement = true`, a label and the right trait.
- [ ] Labels are short, localized, and say what the element is, not how to use it.
- [ ] Hints only where the outcome is not obvious.
- [ ] Controls with a state or number (sliders, fields, scores) expose `accessibilityValue` kept in sync.
- [ ] Related labels that need context together are grouped into one element.
- [ ] Custom-drawn (non-UIView) elements are exposed through `UIAccessibilityElement`.
- [ ] The team has tried the app with VoiceOver and Voice Control on.
