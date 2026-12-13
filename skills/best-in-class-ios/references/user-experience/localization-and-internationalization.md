# Localization and Internationalization

> Book 3, User Experience, pp. 774-790. Use when: preparing an app for other locales: RTL, text growth, units, colors, and testing with scheme options.

## Core idea
iOS devices are global and the App Store spans over 175 countries and 40 languages, so do not design only for your own demographic. Internationalization is thinking about a global audience; localization (translating the UI) is its most common and highest impact part, but not the only part: text alignment and length, color meaning, tone, icons, measurements and speech all matter. Getting small details right earns trust.

## Guidance
### Touchpoints
- Text: alignment (Arabic is right-to-left) and length (English to Russian can differ hugely). Never hardcode `.left`.
- Color: meanings differ (red is luck or joy in China, danger or deletion in the West); research each territory.
- Copy and iconography: avoid regional slang unless localized well; spelling varies (color vs colour). SF Symbols and correct alignment APIs fix most icon direction issues.

### Handling text across locales
- Use correct alignment: SwiftUI handles it; in UIKit use `textAlignment = .natural` (left for LTR, right for RTL).
- Avoid truncation: let text grow (also needed for Dynamic Type, where point size can roughly quadruple at the largest accessibility size). Use scroll views, Auto Layout, trait collection, `ViewThatFits`, or swapping `HStack` for `VStack`.
- Allow ample reading width: UIKit `view.readableContentGuide`; SwiftUI has none, so approximate with about 70 percent of container width.

### Measurements
- Never hand-format units ("\(n) kilometers"). Use `Measurement` plus `MeasurementFormatter`, which follows device locale by default and handles unit names and numerals (French km, Chinese 公里, Arabic digits). Convert with `converted(to:)`. Combine with `NumberFormatter` for digit rules.

### Speech
- For foreign phrases inside text (a French line in an English e-book), tag the attributed string so Siri/VoiceOver reads it in the right language: `.accessibilitySpeechLanguage`.

### Semantic colors per territory
- Define meaning-based colors (like `success`) that return different colors per locale instead of hardcoding red/green.

### Testing
- SwiftUI: inject `.environment(\.layoutDirection, .rightToLeft)` in previews; read `@Environment(\.layoutDirection)` to flip directional symbols.
- Scheme launch arguments: `-AppleLocale (en-AU)` (use the language code, ISO 639), `-AppleLanguages (code)`, `-NSForceRightToLeftWritingDirection`, `-NSShowNonLocalizedStrings` (finds unlocalized strings), `-NSDoubleLocalizedString` (doubles every string to test long text).
- Dedicated scheme per region: duplicate scheme, name it (e.g. My App (German)), set Run, Options, Application Region. Avoids changing simulator Settings and rebooting.
- Localize piecemeal: pick one contained area, establish the pattern, then scale out across a mature project.

## APIs and code
```swift
let miles = Measurement(value: 100, unit: UnitLength.miles)
let f = MeasurementFormatter(); f.unitStyle = .medium   // device locale by default
f.string(from: miles); miles.converted(to: .kilometers)

NSAttributedString(string: "joie de vivre", attributes: [.accessibilitySpeechLanguage: "fr-FR"])

label.textAlignment = .natural
label.widthAnchor.constraint(equalTo: view.readableContentGuide.widthAnchor)

extension UIColor { static var success: UIColor { Locale.current.identifier == "zh_CN" ? .red : .green } }
```
Note: the book compares `Locale.current.identifier == "zh_CN"`; a region/language-code check is more robust in practice.

## Pitfalls
- `textAlignment = .left` (or hardcoded leading assumptions) for RTL.
- Fixed-width labels that truncate in longer languages.
- Hand-built unit strings or assuming miles.
- Treating translation as the whole of internationalization.
- Reusing a clever slogan that does not translate.
- Changing device region in Settings for each test instead of scheme options.

## Checklist
- [ ] No hardcoded left/right; natural alignment; layout mirrors in RTL (previews with `layoutDirection`).
- [ ] Text grows or wraps; tested with `-NSDoubleLocalizedString` and large Dynamic Type.
- [ ] `-NSShowNonLocalizedStrings` shows nothing unlocalized.
- [ ] Units and numbers use `Measurement`/`MeasurementFormatter`/`NumberFormatter`.
- [ ] Reading width constrained (`readableContentGuide` or about 70 percent).
- [ ] Color semantics and copy tone checked per supported territory.
- [ ] Foreign-language phrases tagged with `accessibilitySpeechLanguage`.
- [ ] Per-region schemes set up for frequent test locales.
