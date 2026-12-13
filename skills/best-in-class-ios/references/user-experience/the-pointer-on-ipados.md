# The Pointer on iPadOS

> Book 3, User Experience, pp. 897-913. Use when: auditing or adding iPad pointer/trackpad support, hover effects, custom pointer shapes, band selection, or hover-revealed UI.

## Core idea
The iPadOS pointer is not a ported Mac arrow. It is a roughly 19 pt circle (about a fingertip) that morphs into the control under it, with magnetism, because iPadOS is a low-precision, touch-first system. Stock controls mostly do the right thing, so your work is fit and finish: audit with a pointer, fix padding and rough edges, opt in where needed, and add custom shapes for delight.

## Guidance

### The four jobs
1. Make sure the pointer looks right on controls that already support it (bar buttons, segmented controls, menus). Check breathing room around them.
2. Enable effects where they are not automatic (e.g. buttons).
3. Give custom controls proper effects, if any.
4. Go lower level for custom shapes or hover responses.
- Also verify trackpad gestures: scroll views respond to two-finger pinch, table rows to two-finger swipe.

### The effects
- Highlight: pointer morphs into the control's background with parallax; subtle scale on click.
- Lift: for controls that already have a background; scales up slightly and adds a shadow (like Dock icons).
- Hover: for larger elements where morphing would be jarring; like a web hover. Can pair with a custom shape.
- Automatic: system decides.

### Use effects sparingly
- Do not add hover effects to every row or button. List/table/collection cells and big buttons don't show them by default because their large targets already provide enough context.

### Custom shapes and size
- If a text control spans a full container width but looks like a button, tell the system the cursor's shape/width explicitly; the full width looks wrong.
- Shapes drive affordances (the I-beam over text, Keynote/Pages shapes).

### Band selection
- Drag-to-select on iPad (iOS 15, expanded in 16): collection views not using list configuration get it for free if they support bulk selection (`shouldBeginMultipleSelectionInteractionAt` returns true). Custom views use `UIBandSelectionInteraction` (not available in SwiftUI).

### Hover-revealed UI
- Reveal elements on pointer movement (like Safari's address bar). UIKit: add animations in `willEnter`/`willExit` using the provided animator. SwiftUI: `.onHover`.

### Testing
- In the iOS simulator, choose the circle icon at top right to use your Mac trackpad/mouse as the cursor. Press Escape to exit.

## APIs and code

UIKit view:
```swift
let interaction = UIPointerInteraction(delegate: self)
boxView.addInteraction(interaction)

func pointerInteraction(_ i: UIPointerInteraction, styleFor region: UIPointerRegion) -> UIPointerStyle? {
    guard let view = i.view else { return nil }
    return UIPointerStyle(effect: .lift(UITargetedPreview(view: view)), shape: nil)
}
```
UIButton opt-in (no delegate):
```swift
button.isPointerInteractionEnabled = true
button.pointerStyleProvider = { button, proposedEffect, proposedShape in
    UIPointerStyle(effect: .lift(proposedEffect.preview), shape: proposedShape)
}
```
Shapes: `UIPointerShape` cases `.path(UIBezierPath)`, `.roundedRect(CGRect, radius:)`, `.verticalBeam(length:)`, `.horizontalBeam(length:)`. Example: `UIPointerStyle(shape: .verticalBeam(length: 20), constrainedAxes: .vertical)`.

Other: `UIPointerInteractionDelegate`, `UIPointerEffect` (highlight/lift/hover), `UIPointerStyle`, `UIPointerRegion`, `UIPointerInteractionAnimating.addAnimations`.

SwiftUI:
```swift
Button("Lift") { }.buttonStyle(.borderedProminent).hoverEffect(.lift)
Button("Highlight") { }.buttonStyle(.plain).hoverEffect(.highlight)
// SwiftUI has no UIKit-style "hover" effect (per the book); emulate it with onHover
.onHover { hovering in withAnimation { bg = hovering ? .gray : .clear } }
```
Band selection custom: `UIBandSelectionInteraction { interaction in switch interaction.state { case .began, .selecting, .ended: ... } }` then `view.addInteraction(_:)`.

## Pitfalls
- A full-width text "button" produces an oversized pointer shape.
- Hover/lift on every cell or large button is noise.
- Assuming SwiftUI has a direct hover effect equal to UIKit's; build it with `.onHover`.
- Untested pointer behavior; always run the app with a pointer.

## Checklist
- [ ] App tried with a trackpad/mouse (simulator or hardware).
- [ ] Bar buttons, segmented controls and menus have comfortable padding for the pointer.
- [ ] Custom buttons/controls opt into an appropriate effect (highlight, lift, or hover).
- [ ] No hover effects on large rows or buttons that do not need them.
- [ ] Custom controls give the pointer a correct shape and size.
- [ ] Collection views support band selection where bulk selection exists.
- [ ] Hover-revealed UI (if used) animates in `willEnter`/`willExit` or `.onHover`.
- [ ] Scroll pinch and two-finger row swipes behave as expected.
