# Text that Works

> Book 3, User Experience, pp. 924-945. Use when: building or reviewing any text display or entry: Dynamic Type, wrapping vs clipping, custom fonts, edit menus, text content types, `ViewThatFits`, font widths, safe areas.

## Core idea
Text that works responds to accessibility needs, conveys hierarchy through size, weight and color, and adapts to its space. Four beliefs drive the chapter: (1) accessibility needs beat design preferences, (2) wrap rather than clip, (3) convey hierarchy with size/weight/color, (4) use platform features so people handle text how they want.

## Guidance

### Dynamic Type and text styles
- If you take one thing away: use Dynamic Type. People choose how large, thick or thin their text is.
- Think in roles, not point sizes: Large Title, Title, Title 2, Title 3, Headline, Subheadline, Body, Callout, Footnote, Caption, Caption 2. A `.body` font may be about 14 pt at the smallest setting and up to 53 pt at the largest accessibility size (a 39 pt spread).
- SwiftUI `Text` defaults to `.body`; you almost have to try to avoid Dynamic Type. Use text styles rather than fixed sizes.
- UIKit is opt-in.

### Scroll by default
- At default size text fits, at the smallest phone with the largest accessibility size it won't. Make nearly every view scrollable; the author starts every screen with a scroll view.

### Wrap, don't clip
- Prefer flexible height (and optionally width) over fixed height. Truncated button text ("Sign up with...") frustrates, especially if it confirms an action.
- `minimumScaleFactor` (0 to 1) lets text shrink to fit a fixed-height container; 0.5 on 10 pt allows down to 5 pt, then clips. Use it when height must stay fixed.

### Question custom fonts
- System fonts give hundreds of accessibility sizes, weights, SF Symbols alignment, and support every accessibility feature. If you use a custom font, limit it to headers/titles for personality with minimal risk, and scale it with `UIFontMetrics`.

### Edit menu
- Add custom actions (e.g. "# H1" in a Markdown editor) by returning `UIMenu(children: suggestedActions + custom)` from the text view delegate; show actions conditionally (only when text is selected). Use `.keepsMenuPresented` for actions users repeat (e.g. indent). Custom text controls still get system actions if they override `paste(_:)` etc. and are first responder.

### Text content types
- Assign semantic types so iOS offers autofill (e.g. 2FA codes), suggests completions and picks the right keyboard. Values include: URL, name parts (namePrefix, givenName, middleName, familyName, nameSuffix, nickname), organizationName, jobTitle, location, address parts (fullStreetAddress, streetAddressLine1/2, addressCity, addressCityAndState, addressState, postalCode, sublocality, countryName), username, password, newPassword, oneTimeCode, emailAddress, telephoneNumber, creditCardNumber, dateTime, flightNumber, shipmentTrackingNumber.

### Adaptive and styled text
- `ViewThatFits`: list views largest to smallest; it shows the first that fits the axis (horizontal default). Good for a long string with a short fallback.
- Variable system font widths: compressed, condensed, expanded, standard; animate in SwiftUI; pair with weights.
- Respect safe areas (notch, Dynamic Island, multitasking, external displays). SwiftUI does it by default; in UIKit constrain to `safeAreaLayoutGuide`.
- Test with Xcode Previews across size categories.

## APIs and code

```swift
// SwiftUI: style, not size
Text("Title").font(.system(.title, design: .rounded, weight: .bold))
Text(markdown).minimumScaleFactor(0.4)
ScrollView { Text(markdown).padding() }
Text("x").fontWidth(.expanded)
ViewThatFits { Text("Try it out for free today!"); Text("Try today!") }
TextField("Email", text: $email).textContentType(.emailAddress)
```
```swift
// UIKit
label.numberOfLines = 0
label.adjustsFontForContentSizeCategory = true
label.font = UIFont.preferredFont(forTextStyle: .body)
label.minimumScaleFactor = 0.4
label.font = .systemFont(ofSize: 20, weight: .bold, width: .expanded)
field.textContentType = .oneTimeCode

// custom font that scales
label.font = UIFontMetrics(forTextStyle: .body).scaledFont(for: customFont)

// edit menu (UITextViewDelegate)
func textView(_ tv: UITextView, editMenuForTextIn range: NSRange,
              suggestedActions: [UIMenuElement]) -> UIMenu? {
    let h1 = UIAction(title: "# H1", attributes: .keepsMenuPresented) { _ in /* apply */ }
    return UIMenu(children: suggestedActions + [h1])
}
```
Controls: `UILabel`/`Text` (display), `UITextField`/`TextField` (single line edit), `UITextView`/`TextEditor` (multiline; the book's "TextEntry"), TextKit 2 (low-level; bridge with representables in SwiftUI).

Previews: `.environment(\.sizeCategory, .extraSmall)` and `.accessibilityExtraExtraExtraLarge`. (Note: `sizeCategory` is superseded by `dynamicTypeSize` in newer SwiftUI.)

## Pitfalls
- Fixed point sizes, fixed heights, and clipped copy.
- Header smaller than body text, random colors: no hierarchy.
- Test only at default text size.
- Custom fonts used everywhere without Dynamic Type scaling.
- Forgetting `adjustsFontForContentSizeCategory = true` and `numberOfLines = 0` in UIKit.
- Overwriting system edit menu actions instead of appending.

## Checklist
- [ ] All text uses text styles and scales with Dynamic Type.
- [ ] UIKit labels set `adjustsFontForContentSizeCategory` and `numberOfLines = 0`.
- [ ] Screens that show text scroll.
- [ ] Wrapping is preferred to clipping; `minimumScaleFactor` only where height is fixed.
- [ ] Custom fonts limited to titles and scaled via `UIFontMetrics`.
- [ ] Hierarchy is visible through size, weight and color.
- [ ] Text fields carry correct `textContentType`.
- [ ] Layout respects safe areas.
- [ ] Previews checked at smallest and largest content sizes.
- [ ] Custom edit-menu actions append to `suggestedActions`.
