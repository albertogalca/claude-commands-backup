# Dynamic Type

> Book 1, Accessibility, pp. 191-227. Use when: any text or text-adjacent sizing: fonts, custom fonts, scaled metrics, stack axis flipping, size caps, and testing text sizes.

## Core idea
After VoiceOver, no accessibility API has higher impact: users choose their reading size, and ignoring it can mean they cannot read, or delete, your app. Three rules: all text responds to Dynamic Type (accessible), layouts adapt (usable), and text avoids truncation/clipping (readable). It is a design, accessibility and engineering concern at once, so think about it from the start of a feature.

## Guidance
### Rules
- All text responds to Dynamic Type. Use text styles that describe purpose (headline, body), not point sizes.
- Strive not to truncate or clip. Content visible at a small size that vanishes at a large one is a failure. Exceptions exist (News-style headlines), but explanatory text must not clip.
- Layouts flip axis: horizontal at normal sizes, vertical at accessibility sizes (as Apple's apps do).
- Put content that did not need to scroll into a scroll view (`UIScrollView`/`ScrollView`) so growth stays visible. The classic miss is the About screen.
- Prefer the system font: scales well and supports Dynamic Type for free. Custom fonts need `UIFontMetrics` / `.custom(_:size:relativeTo:)`.
- Avoid hard caps. If a design needs a ceiling, give a range ("no bigger than .accessibility1, no smaller than .large") rather than a fixed point value, and always allow the largest size possible.
- Be live: users change size from Settings or Control Center (add Text Size under Settings > Control Center); your UI must update immediately, not on next reload.
- Text styles imply weight (headline is heavier than caption); use custom-weight patterns when you need a different weight.
- If stuck designing, look at how Apple's stock apps handle the same layout at both extremes.

### Testing
- "Lower bound, upper bound": test the smallest and the largest sizes; everything between likely works.
- Methods: Xcode's simulator/environment overrides (iOS 13+), Control Center Text Size, Xcode Previews looping over all `ContentSizeCategory` values.

## APIs and code
### UIKit
Text styles: `.largeTitle, .title1, .title2, .title3, .headline, .subheadline, .body, .callout, .footnote, .caption1, .caption2`.
```swift
label.numberOfLines = 0
label.adjustsFontForContentSizeCategory = true   // BOTH of these needed
label.font = UIFont.preferredFont(forTextStyle: .body)
```
Only setting the font gives the right size at creation but no live updates.
Observe changes:
```swift
registerForTraitChanges([UITraitPreferredContentSizeCategory.self]) { (self: Self, previous) in ... }
NotificationCenter.default.publisher(for: UIContentSizeCategory.didChangeNotification)
    .compactMap { $0.userInfo?[UIContentSizeCategory.newValueUserInfoKey] }.sink { ... }
```
Trait registration gives the previous trait collection; the notification does not. Fonts are immutable: the system assigns a new instance.
Custom fonts and scaled values:
```swift
label.font = UIFontMetrics(forTextStyle: .body).scaledFont(for: customFont) // default metrics = .body
let r = UIFontMetrics.default.scaledValue(for: 8)   // corner radius, border, control width/height
```
Scaled non-font values must also be re-applied on content-size changes (constraint constants, `layer.cornerRadius`), or they only size correctly at load. Handy helper: an extension like `supportingDynamicType(withTextStyle:)` setting `numberOfLines = 0`, `adjustsFontForContentSizeCategory`, `preferredFont`.
Custom weight with dynamic size (subclass listening to size changes):
```swift
let size = UIFont.preferredFont(forTextStyle: textStyle).pointSize
font = UIFont.systemFont(ofSize: size, weight: fontWeight)
```
Flip axis: `UIApplication.shared.preferredContentSizeCategory.isAccessibilityCategory` (or the trait collection's, which can differ because trait collections can be overridden) then `axis = .vertical; alignment = .fill`, else `.horizontal` with `.firstBaseline`.
Max/min size per view (UIView): `minimumContentSizeCategory`, `maximumContentSizeCategory` (child ranges take precedence over parent; debug with `appliedContentSizeCategoryLimitsDescription`):
```swift
label.maximumContentSizeCategory = .large
label.minimumContentSizeCategory = .accessibilityLarge
```
Point-size ceiling helper (UIKit or SwiftUI): take `preferredFont(forTextStyle:).pointSize`, and if above max use `UIFont.systemFont(ofSize: max)`.

### SwiftUI
- `Text` supports Dynamic Type by default. `.font(.system(size: 10))` pins the size and opts out. Use `.font(.headline)`.
- Custom font: `.font(.custom("name", size: base, relativeTo: .body))`.
- Weight: `.font(.body).fontWeight(.thin)` stays dynamic.
- Environment: `@Environment(\.dynamicTypeSize)`, or `@Environment(\.sizeCategory)` with `.isAccessibilityCategory`.
- Axis flip: switch `HStack` / `VStack` on `sizeCategory.isAccessibilityCategory` (wrapper `AdaptableStack`).
- Ranges: `.dynamicTypeSize(.accessibility1...)`, `.dynamicTypeSize(...DynamicTypeSize.large)`, or both chained.
- Previews: `ForEach(ContentSizeCategory.allCases, id: \.self) { .environment(\.sizeCategory, $0) }`.

## Pitfalls
- Setting `preferredFont` without `adjustsFontForContentSizeCategory = true`.
- Hardcoded `UIFont.systemFont(ofSize:)` / `.system(size:)` creeping in via design experiments or merges.
- Fixed constraints and static containers that cannot grow; non-scrolling views at big sizes.
- `registerForTraitChanges` is not helpful for SwiftUI views unless hosted by `UIHostingController`.
- Using accessibility size check from a trait collection that was overridden.
- Maximum-size caps overused: they should be rarer than full support.

## Checklist
- [ ] All labels/text views/fields use text styles, with `adjustsFontForContentSizeCategory = true` (UIKit).
- [ ] No fixed point sizes (`.system(size:)`, `systemFont(ofSize:)`) except deliberate, capped cases.
- [ ] Custom fonts scale via `UIFontMetrics` / `relativeTo:`.
- [ ] Non-font metrics tied to text use `scaledValue(for:)` and update live.
- [ ] Horizontal layouts flip to vertical at accessibility sizes.
- [ ] Screens that may overflow sit in scroll views.
- [ ] No truncation/clipping of explanatory text at the largest size.
- [ ] Changing size from Control Center updates open screens immediately.
- [ ] Tested at smallest and largest size, including previews over all categories.
