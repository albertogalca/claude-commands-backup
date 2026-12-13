# Dark Mode

> Book 4, iOS Technologies and Frameworks, pp. 1102-1115. Use when: supporting or reviewing Dark Mode, custom colors/images, materials and vibrancy.

## Core idea
Dark Mode is a user preference for interface brightness (and an accessibility aid for light-sensitive eyes). Use system APIs: with semantic colors and stock components it is the easiest system feature to support; custom colors and images must adapt too.

## Guidance
- Use semantic system colors (`.systemBackground`, `.label`, `.systemRed`, etc.) for anything custom. Think "best color for typography either way", not "black text".
- System controls adapt automatically; your custom controls must use semantic colors for the right purpose.
- Custom colors: asset catalog with separate Light/Dark values (easiest), or `UIColor { traitCollection in ... }` / `UIColor(dynamicProvider:)`.
- Provide dark variants of images in asset catalogs (onboarding and bright branding art especially); iOS swaps them automatically.
- Contrast: at least 4.5:1 minimum; for custom foreground/background aim for 7:1, especially small text (captions, footnotes). In SwiftUI also consider `colorSchemeContrast == .increased`.
- Use system materials (blurred views) for depth; they work in dark mode and match Apple's sheets (Maps). Add vibrancy for legible text over materials.
- Elevation: iOS slightly adjusts colors by modality so background interfaces recede and elevated ones brighten; you cannot set it but can read it from `UITraitCollection`.
- Testing: Xcode preview "Device Settings" (SwiftUI), "Environment Overrides" (UIKit), Control Center or Siri on device.

## APIs and code
UIKit: `traitCollection.userInterfaceStyle` (`UIUserInterfaceStyle`), react in `traitCollectionDidChange(_:)`.
SwiftUI: `@Environment(\.colorScheme) var scheme`; `@Environment(\.colorSchemeContrast)`.
Forcing: use `.preferredColorScheme(_:)` (propagates up the tree). Do not set `.environment(\.colorScheme, ...)` for this: it only affects that view and its children.

```swift
extension UIColor {
    static var adaptiveFill: UIColor {
        UIColor { $0.userInterfaceStyle == .dark ? .white : .black }
    }
}
```
Materials: SwiftUI `.backgroundStyle(.thinMaterial)` (or `.background(.thinMaterial)`); UIKit `UIVisualEffectView(effect: UIBlurEffect(style:))`.
Vibrancy: UIKit `UIVibrancyEffect(blurEffect:style:)` with content in `fxView.contentView`; styles `.label`, `.secondaryLabel`, `.tertiaryLabel`, `.quaternaryLabel`, `.fill`, `.secondaryFill`, `.tertiaryFill`, `.separator`. Only `.label` passes color through. SwiftUI: `.foregroundStyle(.secondary)` adapts vibrancy.

## Pitfalls
- The interface style flips between light and dark when the app backgrounds; this is the system taking snapshots for multitasking. Do not treat those flips as user changes in trait-driven logic.
- Hard-coded black/white or hex colors that look wrong in the other mode.
- Overriding color scheme per view in SwiftUI (partial, surprising results).
- Bright onboarding art blasting in dark mode.

## Checklist
- [ ] All colors are semantic or asset-catalog/dynamic colors.
- [ ] Images with dark variants where brightness matters.
- [ ] Contrast meets 4.5:1 (7:1 for custom/small text) in both modes and with Increase Contrast.
- [ ] Materials/vibrancy used for overlays over content.
- [ ] No forced scheme except through `preferredColorScheme`.
- [ ] Reviewed in both modes and with elevated (modal) surfaces.
