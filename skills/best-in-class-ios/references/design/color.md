# Color

> Book 2, Design, pp. 520-540. Use when: building a color system, choosing text and background colors, supporting dark mode, tint and accessibility, or coloring SF Symbols.

## Core idea
Three rules cover most of color on iOS: get your typography colors right, create hierarchy with color, and do not overdo it. Color is the shortest route to drastically improving an app's design. iOS usually needs fewer colors than web, macOS or tvOS: "less" is the keyword. Start with text colors; the rest falls into place.

## Guidance
### Start with typography
- Text color sets the visual hierarchy: boldest header in black (primary label), subheader a few shades lighter, body, and description/callout text. Decide these four first: heading, subheading, body, description/callout.
- Tint (brand color) on tappable, actionable rows signals they can be tapped.
- Grouping with backgrounds: a gray primary background lets rows sit on soft white; with a white background, use a soft gray (not the harsh default gray) for selectable rows. GitHub uses grouped background with white rows; Flighty does the opposite. Decide your background color early, because it informs how content chunks look.
- Same layout, only colors changed, can transform how it feels.

### Semantic colors (iOS 13+)
- Name colors by role (`label`, `secondaryLabel`) instead of "red", hex or HSL.
- Prefer the Xcode asset catalog: specify the semantic meaning, light and dark values, and distinct values for accessibility (high contrast), so one named color is four. Avoid `labelLightMode`, `labelDarkMode`, `labelHighContrastLightMode` style names: not scalable.
- Even a favorite gray should be packaged as a semantic color.
- System colors (red, orange, ...) also have adaptive variants (system red has four reds including accessibility versions).

### Dark mode
- Actually do it, from the start, and test on devices. Designers often mock only light mode; do not. People use it for aesthetics or accessibility; it is a toggle in Control Center and part of device setup.
- The easiest mistake is contrast issues.
- Elevation: iOS shifts background colors slightly for elevated surfaces (Mail compose sheet vs behind it) to keep depth. See `UIUserInterfaceLevel`.

### Themes
- App-wide themes are fun for designers but very complex for developers (edge cases); tell developers early. A simple always-light / always-dark / follow-system choice (Fantastical) is trivial, and following the system is advised.

### Tint and accent
- Tint colors apply in the system (navigation bar back button: Shortcuts blue, Fitness green). Use your brand color as tint, and as primary button fill or text color. Provide light and dark versions, but do not let them drift far apart.

### Accessibility and internationalization
1. Contrast: the "gold standard" in the book is 7:1. System semantic colors help; verify custom combos, or use the Accessibility Inspector's contrast calculator.
2. Color blindness (including the Color Filter setting): do not rely on color alone.
3. Localization: color meanings vary by region (red = danger in the West, calming or positive elsewhere). Pair color with iconography (trash icon with deletion).
4. Increase Contrast and Reduce Transparency: check your design and supply alternate colors if needed.

### SF Symbols
- Adapt to light/dark, align with fonts, scale with weight, accept color. Some support multiple colors; several rendering styles exist. Use Apple's free SF Symbols macOS app to prototype.

## APIs and code
`Color("name")` / `UIColor(named:)` with asset catalog entries (Any/Dark appearances, High Contrast), `UIColor.label`, `.secondaryLabel`, `.systemGroupedBackground`, `.tint(...)`, `UIView.tintColor`, `UIUserInterfaceLevel`, `Image(systemName:)` with `.symbolRenderingMode(...)`, `.foregroundStyle`.

## Pitfalls
- Designing for light mode only; contrast failures in dark mode.
- Color as the sole signal of meaning.
- Too many colors; large web-style palettes.
- Non-semantic names tied to a single mode.
- Tint drifting between light and dark.
- Underestimating theming cost.

## Checklist
- [ ] Heading, subheading, body and caption colors are defined and form a clear hierarchy.
- [ ] Background and row colors are chosen deliberately.
- [ ] Colors are semantic, in the asset catalog, with dark and high-contrast variants.
- [ ] Dark mode designed and tested on a device.
- [ ] Contrast meets the target (aim for 7:1) and is checked.
- [ ] Color is paired with icons or text for meaning.
- [ ] Brand color is the tint and primary button color.
- [ ] Palette is small.
