# Voice Control

> Book 1, Accessibility, pp. 99-112. Use when: making an app usable by voice, writing accessibility input labels, shortening verbose labels on flattened cells, using Voice Control as a quick accessibility test.

## Core idea
Voice Control (iOS 13) lets users drive the whole interface by speaking, which matters most for people who cannot touch the device. It is separate from VoiceOver (VoiceOver: use it without seeing; Voice Control: use it without touching) and they cannot run at once. If The Big Three (label, value, hint) are sound, it mostly just works. `accessibilityUserInputLabels` fills the gaps.

## Guidance
- How users speak: verb-noun commands ("Tap Settings"). Two modes: Dictation (default in text fields) and Command. Switch by saying "Command mode" or "Dictation mode". Overlays: Item names, Numbers, Grid ("Show numbers", "Double tap 25"). Grid is for dense screens such as maps.
- Setup is a one-time file download in Settings, Accessibility, Voice Control. Do it on every test device. Activate via Siri: "Turn on Voice Control".
- Item names overlay shows each element's accessibility label. If it is wrong or too long, supply input labels.
- Input labels solve two things: (1) users can refer to one element by many names (a gear icon: "Settings", "Cog", "Gear"), (2) you can give shorter names than a long flattened label. The first string in the array shows in the item-names overlay.
- Flattening for VoiceOver can create very long spoken labels. Offer a short input label so users are not forced into grid or numbers. Since VoiceOver and Voice Control are mutually exclusive, flattening plus input labels costs neither.
- Localize input labels you write yourself (those derived from user input need not be).
- Offering choice is the heart of accessibility: do not push users down one predefined path.

### Voice Control as a fast accessibility test
- Item names overlay shows instantly which elements lack a label.
- Numbers overlay shows whether elements are grouped and ordered sensibly.
- Anything you can activate by Voice Control you can also activate by Switch Control, and the reverse.
- Not a substitute for walking real flows, but a quick early audit.

## APIs and code

```swift
// UIKit
cogBarButtonItem.accessibilityUserInputLabels = ["Settings", "Cog", "Gear"]

// SwiftUI
Image(systemName: "gear")
  .accessibilityInputLabels([Text("Settings"), Text("Cog"), Text("Gear")])
```

```swift
// Short input label on a flattened cell
cell.accessibilityLabel = "\(amount) spent at \(vendor) for \(name)"
cell.accessibilityUserInputLabels = ["\(name) \(vendor)"]

// SwiftUI
HStack { /* name, vendor, amount */ }
  .accessibilityElement(children: .combine)
  .accessibilityAddTraits(.isButton)
  .accessibilityInputLabels([Text(item.name + " " + item.vendor)])
```

```swift
// Localized
let key = NSLocalizedString("headerInput", comment: "Header input label")
view.accessibilityUserInputLabels = [key]
// SwiftUI
Text("Check out our deals").accessibilityInputLabels([Text(LocalizedStringKey("headerInput"))])
```

## Pitfalls
- In SwiftUI lists, omitting `.accessibilityElement(children: .combine)` can put an input label over every sub-element of a cell. Test SwiftUI views several times with Voice Control.
- Very long labels left as the only name.
- Icon-only buttons with a single technical name no one would say.
- Unlocalized hand-written input labels.

## Checklist
- [ ] Every interactive element shows a sensible name under "Show names".
- [ ] Icon-only controls have two or three natural alternative names via input labels.
- [ ] Long flattened labels have a short input label.
- [ ] Order and grouping look right under "Show numbers".
- [ ] Hand-written input labels are localized.
- [ ] SwiftUI cells are combined correctly (one overlay per cell).
- [ ] Voice Control downloaded and tried on a test device.
