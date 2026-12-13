# The Rotor Control

> Book 1, Accessibility, pp. 50-76. Use when: adding custom VoiceOver rotors (navigate to favorites, rows, phone numbers, images), making headers discoverable, debugging a rotor that does not appear.

## Core idea
The rotor gives VoiceOver users the visual-scanning shortcut sighted users have: jump by category (headings, links, your own custom group) instead of swiping through everything. Two jobs for developers: supply custom rotors where the system ones do not cover your interface, and use correct traits so system rotors (e.g. Headings) work.

## Guidance
- While a rotor is active, swipe up/down moves through that rotor's items. Left/right swipes still traverse the hierarchy. Rotors work alongside normal navigation.
- Design rotors the way a sighted user would scan: by section, by row, by color group, by release version.
- Set header traits on header-like elements so they show up in the "Headings" rotor. A custom header with no `.header` trait removes functionality from VoiceOver users.
- Decide granularity: one rotor "Color Rows" (swipe = next row) or one rotor per row (swipe = next square). Pick the one matching how the UI is scanned.
- Prefer the simple object-based approach over the text-range approach if you can restructure your views. The text-range version needs `UITextPosition` translation.
- Assign rotors on the view that, when focused, should expose them. Aggregate several with `flatMap`.
- Returned items must be accessible (see Pitfalls). Return `nil` at the beginning/end.
- Your responsibilities in the search closure: read the search direction, return the next item.

## APIs and code

### UIKit pieces
`accessibilityCustomRotors: [UIAccessibilityCustomRotor]?`, `UIAccessibilityCustomRotor`, `UIAccessibilityCustomRotorItemResult`, `UIAccessibilityCustomRotorSearchPredicate`, closure type `Search = (UIAccessibilityCustomRotorSearchPredicate) -> UIAccessibilityCustomRotorItemResult?`.

Think of the predicate as "previous rotor item". Use `predicate.currentItem.targetElement` and `predicate.searchDirection` (`.next` / `.previous`).

```swift
private func colorRowRotor(forColor color: String, stack: UIStackView) -> UIAccessibilityCustomRotor {
  UIAccessibilityCustomRotor(name: color) { predicate in
    guard let current = predicate.currentItem.targetElement as? UIView,
          let idx = stack.arrangedSubviews.firstIndex(of: current) else { return nil }
    let next = predicate.searchDirection == .next ? idx + 1 : idx - 1
    guard stack.arrangedSubviews.indices.contains(next) else { return nil } // end/beginning
    return UIAccessibilityCustomRotorItemResult(targetElement: stack.arrangedSubviews[next], targetRange: nil)
  }
}
view.accessibilityCustomRotors = [red, blue, green]
```
Note: the book's sample maps `.next` to `index - 1`, which reads inverted. Use +1 for next unless your ordering is reversed.

Text ranges: pass a `targetElement` text view plus `targetRange: UITextRange?` (a `UITextPosition` pair). Needed for long text such as release notes.

System rotor types: `UIAccessibilityCustomRotor(systemType: .image) { predicate in ... }`. The `SystemRotorType` list: link, visitedLink, heading, headingLevel1-6, boldText, italicText, underlineText, misspelledWord, image, textField, table, list, landmark. Create one for types the system does not vend by default (images).

Custom attributed string key for finding ranges:
```swift
extension NSAttributedString.Key { static let versionHeader = NSAttributedString.Key("versionHeader") }
attributedText.addAttributes([.versionHeader: NSNumber(value: true)], range: r)
textView.attributedText.enumerateAttribute(.versionHeader, in: NSRange(location: 0, length: textView.text.count)) { v, range, stop in
  guard v != nil else { return }
  // convert range to UITextRange
  stop.pointee = true
}
```

### SwiftUI
Three ways, all based on view identity:

1. Identifiable data: `.accessibilityRotor("Favorited Games", entries: games.favorited, entryLabel: \.name)` (entryLabel only matters on macOS).
2. ViewBuilder with explicit entries:
```swift
List(games) { VideoGameCell(game: $0) }
  .accessibilityRotor("Favorited Games") {
    ForEach(games) { game in
      if game.isFavorite { AccessibilityRotorEntry(game.name, id: game.id) }
    }
  }
```
3. No List/ForEach: mark each target with a namespace and match it from the rotor:
```swift
@Namespace private var rotorNS
HStack { ... }.id(red.id).accessibilityRotorEntry(id: red.id, in: rotorNS)
// on the parent
.accessibilityRotor("Color Rows") {
  ForEach(ids, id: \.self) { AccessibilityRotorEntry("Color Rows", $0, in: rotorNS) }
}
```
The entry modifier and the rotor can be in different views.

Text ranges in SwiftUI: `.accessibilityRotor("Employee Phone Numbers", textRanges: ranges)` where `ranges: [Range<String.Index>]` (the book builds them with `NSRegularExpression` and `Range($0.range, in: text)`).

Scrolling to an offscreen target: use the entry's trailing closure with `ScrollViewReader`:
```swift
AccessibilityRotorEntry("Color Rows", id, in: ns) { reader.scrollTo(id) }
```

## Pitfalls
- Rotor does not appear: the returned item is not an accessibility element, or its traits are not navigational (`.staticText` does nothing for a rotor). Set `isAccessibilityItem`/`isAccessibilityElement` true.
- In SwiftUI, rotors look for the container trait. List/LazyVStack have it. Others may need `.accessibilityElement(children: .combine)`.
- `targetRange` in the text initializer is not optional. Pass `nil` only in the non-text initializer.
- Returning a result object when you have no next item. Return `nil` instead.
- Custom headers without `.header` trait hide from the Headings rotor.

## Checklist
- [ ] Headings and section titles carry the header trait.
- [ ] Long, categorized screens have a custom rotor for the common jump targets.
- [ ] Rotor items are real accessibility elements with navigational traits.
- [ ] Search closure honors `.next` / `.previous` and returns `nil` at the ends.
- [ ] Missing system rotors (e.g. images) added via `systemType:`.
- [ ] SwiftUI rotor targets have stable identifiers (and a namespace when outside a List/ForEach).
- [ ] Offscreen targets scroll into view via the entry closure.
