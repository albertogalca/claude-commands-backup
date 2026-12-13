# Accessibility Inspector

> Book 1, Accessibility, pp. 356-378. Use when: auditing an iOS app (UIKit or SwiftUI) for accessibility issues, checking VoiceOver output, testing Dynamic Type or contrast, or learning from other apps.

## Core idea
Accessibility Inspector is a standalone Xcode developer tool that inspects, audits and toggles settings for a running process (simulator or device). It is a vital, but not complete, safety net: integrate it into your workflow and run critical paths through it.

## Guidance

### Opening it
- Xcode menu > Open Developer Tool > Accessibility Inspector; Finder search; or `open -a 'Accessibility Inspector'`. Its window floats above everything, handy beside the simulator. Choose the target process first. Prefer a real device: the simulator process adds noise.
- Differs from Xcode's SwiftUI-only preview inspector: this works on UIKit too and does more. Use both.

### Three modes
1. Inspection: pick an element with the target icon, or auto-navigate (play) to hear/read what VoiceOver would, in the real order. Shows the "Big Three" (label, value, traits), plus Actions, element class/memory address, and the full hierarchy. You can perform actions from here.
2. Audit: Run Audit scans for issues (missing labels, low contrast, no Dynamic Type). Each issue has an eyeball (locate it) and a question mark (fix hint). Warnings starting "Potentially" may be false positives, but read all. Use the options tab to narrow to one category when noisy. SwiftUI audits can give unexpected results (author filed feedback); cross-check in the Xcode preview inspector and on device.
3. Settings: toggle Reduce Motion, Invert Colors, Dynamic Type slider, etc. Run blurs, animations, custom type and text through these.

### Walkthrough fixes (from the tutorial)
- Auto-navigate found an icon button skipped entirely: add trait button, mark as accessibility element (UIKit), add label ("Add to Cart").
- Repeated "Summary" titles get the `.header` trait (also feeds the header rotor).
- Audit flagged contrast and Dynamic Type: use `.label` text color, `adjustsFontForContentSizeCategory = true` (UIKit) or Text Styles / `.font(.title)` (SwiftUI).
- Large Dynamic Type clipped text in UIKit: widen the container (`readableContentGuide`), `heightAnchor >= 100`, `numberOfLines = 0`. SwiftUI's layout largely avoids this.

### Tips
- Inspect any installed app on-device to see how Apple and others solve a problem (e.g. Mail at min and max Dynamic Type); the author's first stop when stuck.
- Use the Contrast Calculator when custom colors fail; edit colors and see pass/fail live. Stick to system colors where possible.
- Make it routine: the author keeps a Shortcut that launches his accessibility-work setup, creating a ritual.

## APIs and code
```swift
// Fix: icon-as-button
imageView.isAccessibilityElement = true
imageView.accessibilityTraits = .button
imageView.accessibilityLabel = "Add to Cart"
// SwiftUI
Image(systemName: "cart.circle.fill").accessibilityAddTraits(.isButton).accessibilityLabel("Add to Cart")

summaryLabel.accessibilityTraits = .header          // SwiftUI: .accessibilityAddTraits(.isHeader)
label.textColor = .label
label.adjustsFontForContentSizeCategory = true
label.numberOfLines = 0
```

## Pitfalls
- Image views with a tap gesture are invisible to VoiceOver until marked as elements with traits and labels.
- Audit is not proof of accessibility; "done" is never reported by zero errors.
- Auditing in the simulator surfaces unrelated simulator-app elements.
- SwiftUI audit results can be misleading.

## Checklist
- [ ] Ran Inspection auto-navigate and the order and speech are right.
- [ ] Ran Audit with no unresolved real issues; false positives understood.
- [ ] Icon-only buttons have label, button trait and element flag.
- [ ] Repeated section titles have header trait.
- [ ] Text uses Dynamic Type and `.label`-style contrast-safe colors; custom colors pass Contrast Calculator.
- [ ] Settings panel run: max Dynamic Type, Reduce Motion, Invert Colors, no clipping.
- [ ] Critical flows (sign up, purchase) audited on device.
