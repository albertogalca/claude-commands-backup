# SF Symbols

> Book 3, User Experience, pp. 945-968. Use when: choosing, sizing, coloring or animating icons; picking rendering modes or variants; symbol-based loading indicators.

## Core idea
SF Symbols is a set of 4,000+ vector icons bundled with iOS (no binary size cost). They behave like text: you size them with fonts, not frames, so they align optically with San Francisco, follow Dynamic Type and Bold Text, adjust stroke weight to match adjacent text, and localize (e.g. `chevron.backward` flips for right-to-left). Symbols have up to three layers (primary, secondary, tertiary) that rendering modes color differently.

## Guidance

### Sizing and weight
- Size with fonts: `.font(.headline)`, not `.frame(height: 40)`. This keeps alignment with text and honors accessibility. HIG Typography has a table mapping text styles to point sizes.
- Weight comes from font weight (ultra light to bold/heavy). `imageScale` (small/medium/large) adjusts relative size.

### Variants
- Heart can be slashed, circled, filled etc. Use the variant name (`"heart.circle"`) or in SwiftUI `.symbolVariant(.circle)`.
- Tab bars and swipe actions prefer the filled variant; navigation bars prefer outlined.
- In SwiftUI, `.symbolVariant` applied to a container cascades to children; in UIKit you name each variant.

### Rendering modes (unsupported mode falls back to the default, typically monochrome)
- Monochrome: one color, same opacity for all layers (default for years).
- Hierarchical: one color at varying opacity per layer.
- Palette: up to three colors, one per layer; if two colors, tertiary reuses secondary.
- Multicolor: you suggest, system decides some parts (e.g. red on a delete part).
- Automatic/preferred: system picks from context (often monochrome).

### Variable fill
- Some symbols fill progressively (volume, Wi-Fi, battery). Pass a 0 to 1 `variableValue`. Unsupported symbols ignore it. Great for loading/progress: a progress value drives `variableValue`, then swap to a checkmark on completion. Same idea as Foundation `Progress`.

### Discovery
- Use Apple's SF Symbols app (separate download, not from the App Store): browse, preview rendering modes, check OS availability, select a symbol and press Cmd+Shift+V to copy its name. Xcode: Cmd+Shift+L opens the library.
- `systemName:` initializers don't crash on a wrong name; they return nil (UIKit) and log. Verify names visually.
- Check reserved symbols: some can be used only for the use Apple notes (e.g. certain brand/feature glyphs); misuse can fail App Review. The SF Symbols app marks them.

### Animation (iOS 17+)
- Transition/replacement: `.appear`, `.disappear`, `.replace`, `.replace.magic`, `.automatic`.
- Discrete: `.bounce`, `.pulse`, `.rotate`, `.scale`, `.wiggle`, `.breathe`.
- Appearance: `.variableColor` with `.iterative`, `.cumulative`, `.reversing`, `.dimInactiveLayers`, `.hideInactiveLayers`.
- Magic replace animates only the changed part when symbols share structure (slash, badge); unrelated symbols fall back to the classic up/down replace. Preview with "Prefer Magic Replace" in the SF Symbols app.

## APIs and code

```swift
// SwiftUI
Image(systemName: "firewall.fill").foregroundColor(.purple).symbolRenderingMode(.hierarchical)
Image(systemName: "star.square.on.square.fill").foregroundStyle(Color.black, .tint)   // 2+ styles implies palette
Image(systemName: "folder.fill.badge.minus").symbolRenderingMode(.multicolor)
Image(systemName: "person.circle").imageScale(.large)
Image(systemName: "rays").font(.headline)
Image(systemName: done ? "checkmark.circle.fill" : "timelapse", variableValue: progress)
Label("Label View", systemImage: "rays")
Text("Delete Image \(Image(systemName: "trash"))")
Image(systemName: "badge.plus.radiowaves.forward").foregroundStyle(.thickMaterial)

Image(systemName: "moon.fill").symbolEffect(.disappear, isActive: hidden)
Image(systemName: "lungs.fill").symbolEffect(.breathe, options: .repeat(.continuous), value: tick)
Image(systemName: on ? "pencil.slash" : "pencil").contentTransition(.symbolEffect)
```
```swift
// UIKit
let iv = UIImageView(image: UIImage(systemName: "timelapse"))
iv.tintColor = .purple                                              // monochrome
iv.preferredSymbolConfiguration = .init(hierarchicalColor: .purple)
iv.preferredSymbolConfiguration = .init(paletteColors: [.black, .tintColor])
iv.preferredSymbolConfiguration = .preferringMulticolor()
let cfg = UIImage.SymbolConfiguration(hierarchicalColor: .systemTeal)
    .applying(UIImage.SymbolConfiguration(pointSize: 44, weight: .heavy))   // combine
iv.preferredSymbolConfiguration = UIImage.SymbolConfiguration(textStyle: .body, scale: .small)
UIImage(systemName: "badge.plus.radiowaves.forward", variableValue: 0.1)
```
Share icon: `square.and.arrow.up`.

## Pitfalls
- Sizing with `.frame`, which breaks text alignment and Dynamic Type.
- Assuming a rendering mode applies; unsupported falls back silently.
- Multicolor symbols override your color for some parts.
- Reserved symbols used outside Apple's allowed context.
- Typing symbol names from memory; a bad name gives nothing.

## Checklist
- [ ] Symbols sized by font/text style, not fixed frames.
- [ ] Icons next to text use `Label` or inline `Image` so they align.
- [ ] Variants follow context: filled in tab bars/swipe actions, outlined in nav bars.
- [ ] Rendering mode chosen deliberately and verified in the SF Symbols app.
- [ ] Reserved symbols checked.
- [ ] Right-to-left safe (`.backward`/`.forward` names where direction matters).
- [ ] Progress UIs use `variableValue` where supported.
- [ ] Symbol animation used purposefully, with magic replace for related glyph swaps.
