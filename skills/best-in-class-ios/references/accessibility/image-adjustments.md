# Image Adjustments

> Book 1, Accessibility, pp. 152-162. Use when: making icons/glyphs in buttons and image views scale with accessibility content sizes.

## Core idea
Dynamic Type scales text; `UIAccessibilityContentSizeCategoryImageAdjusting` does the same for imagery. It has one property, `adjustsImageSizeForAccessibilityContentSizeCategory: Bool`, and the system already adopts it on `UIImageView`, `UIButton` and `NSTextAttachment`. You mostly just turn it on and supply vector art.

## Guidance
- Use it for glyphs and icons that help users navigate or orient (symbols denoting function or direction), not for decorative or photographic images.
- Decide with two questions: does Apple scale similar glyphs in its own apps? Could a user fail to see this icon at default size, and does it signal how something is done or where a tap leads? If yes, adopt it.
- Supply vector assets (e.g. PDF) in the asset catalog with "Preserve vector data" checked and a single size set, so scaling is smooth.
- Constrain with inequalities, not fixed sizes: use `greaterThanOrEqualToConstant` for width/height. Fixed 64x64 constraints keep the image at 64pt regardless of size category.
- Do not adopt the protocol on custom controls or hijack it to scale other things. For scaling arbitrary values use `UIFontMetrics` (see `dynamic-type.md`).

## APIs and code
```swift
imageView.adjustsImageSizeForAccessibilityContentSizeCategory = true
button.adjustsImageSizeForAccessibilityContentSizeCategory = true
button.setImage(UIImage(systemName: "square.and.arrow.up.fill"), for: .normal) // scales
button.setBackgroundImage(img, for: .normal)                                    // does NOT scale
imgView.widthAnchor.constraint(greaterThanOrEqualToConstant: 64).isActive = true
imgView.heightAnchor.constraint(greaterThanOrEqualToConstant: 64).isActive = true
```
- Check the range: `traitCollection.preferredContentSizeCategory.isAccessibilityCategory`.
- Related: `UIBarButtonItem.largeContentSizeImage` shows a large glyph modal when the user press-holds a bar button under large accessibility sizes.
- Image views grow their intrinsic content size; the content mode must allow scaling (default does). Image insets on buttons (`imageEdgeInsets`) are kept.

## Pitfalls
- Name is misleading: images only adjust when the category is within the accessibility size range (or leaving it), not at every step.
- Fixed constraints, bitmap assets, or a non-scaling content mode silently block scaling.
- Background images on buttons are left unchanged.

## Checklist
- [ ] Functional icons/glyphs have `adjustsImageSizeForAccessibilityContentSizeCategory = true`.
- [ ] Assets are vector (PDF or SF Symbols) with "Preserve vector data".
- [ ] Image size constraints use `>=` rather than fixed values.
- [ ] Checked at the largest accessibility size that icons grow and layout still fits.
- [ ] Bar button items set `largeContentSizeImage` where relevant.
