# Context Menus

> Book 3, User Experience, pp. 831-856. Use when: adding long-press context menus or pull-down (ellipsis) menu buttons, previews, dividers, submenus, menu sizes, or replacing a secondary screen with a menu.

## Core idea
After 3D Touch died, "Haptic Touch" (tap and hold) became iOS's way to show "more", and context menus are the vehicle. Context menus extend a related element (the right-click equivalent, optionally previewing a destination). Pull-down buttons use the same API but present actions for the button or screen itself (the "..." in Notes). Menus are where iOS is heading: swipe actions are nearly always duplicated in them, and menus can replace entire screens.

## Guidance

### Content and restraint
- Deliver high-value, mission-critical actions, not a junk drawer. A giant menu (or hamburger menu) signals you ran out of room.
- Not exclusive: every action should also be reachable another way (toolbar, detail screen). Menus are shortcuts.
- At most one level of submenu; deeper means the menu is pulling too much weight.
- At most about three divider-separated sections. Group by pattern (e.g. data-specific: Favorite; editing: Edit, Duplicate; destructive: Delete).
- Don't default to titles. Add one only when multiple items are selected ("3 messages selected") or in a submenu (the tapped button is covered, so a title aids wayfinding).
- Be consistent: if rows in one screen have context menus, equivalent rows elsewhere should too. Data with nothing to act on (a version row) needs none.
- Consider a one-time hint ("Tap and hold on any item to copy and more") for general audiences. Showing it once is enough if you stay consistent.
- Blank-space menus: offer "Add New ..." on long press or right click (Files does this); an iPadOS/macOS convention.
- Keep async content out of menus where possible; they should be quick.
- Prefer a pull-down menu over pushing a view controller when choices are lightweight and relate to the current screen (Notes).

### Navigation previews
- A context menu can preview its destination; tapping the preview navigates there (peek and pop's descendant). Offer previews when items lead to a navigation destination.
- UIKit collection views (iOS 16) can present for multiple selected items at once.

### Delay presentation after a menu action
- The system takes about a third of a second to dismiss a menu. If the action pushes or presents a view and you are not using a preview, delay about 0.33 s so the menu finishes dismissing first; otherwise the two animations overlap awkwardly. The author prefers the delay (his opinion).

## APIs and code

UIKit, from a collection view (table views have equivalents):
```swift
func collectionView(_ cv: UICollectionView,
    contextMenuConfigurationForItemAt indexPath: IndexPath, point: CGPoint) -> UIContextMenuConfiguration? {
    guard let place = datasource.itemIdentifier(for: indexPath) else { return nil }
    return UIContextMenuConfiguration(identifier: nil,
        previewProvider: { PlaceViewController(place) },
        actionProvider: { suggested in
            UIMenu(children: [UIAction(title: "Edit", image: UIImage(systemName: "pencil")) { _ in }])
        })
}
```
- Multi-item variant: `collectionView(_:contextMenuConfigurationForItemsAt:point:)` (iOS 16).
- Custom views: `UIContextMenuInteractionDelegate`.

SwiftUI:
```swift
Text(place.name)
  .contextMenu {
      Button { } label: { Label("Edit", systemImage: "pencil") }
      Divider()
      Button(role: .destructive) { } label: { Text("Delete") }
  } preview: { PlaceView(place: place) }
```

Dividers in UIKit: `UIMenu(title: "", options: .displayInline, children: actions)` nested in the parent menu; destructive items use `attributes: .destructive`.

Preview clipping (rounded cells etc.): return a `UITargetedPreview(view:parameters:)` from the targeted-preview delegate methods, with `UIPreviewParameters.visiblePath = UIBezierPath(roundedRect:cornerRadius:)`.

Menu sizes (iOS 16): `UIMenu(title:"", preferredElementSize: .small | .medium | .large, children:)` via `UIMenu.ElementSize`.
- `.small`: compact side by side, icon only, up to 4 items, so icons must be universally understood.
- `.medium`: icon plus title, up to 3 items.
- `.large`: default list of rows.

Deferred (async) items: `UIDeferredMenuElement { completion in ...; completion([UIMenu...]) }`; shows an activity indicator while loading.

Delayed presentation:
```swift
DispatchQueue.main.asyncAfter(deadline: .now() + 0.33) { self.selectedFood = food }
```

## Pitfalls
- Overlapping menu dismissal and navigation presentation.
- Menus that are the only route to an action.
- Inconsistent availability across screens.
- Icon-only small menus with ambiguous icons.
- Using deferred actions for slow work; menus should be instant.
- Square preview over rounded cells.

## Checklist
- [ ] Menus hold few, high-value actions (3 sections max, 1 submenu level).
- [ ] Destructive actions are separated and marked `.destructive`.
- [ ] Every menu action is also reachable elsewhere in the UI.
- [ ] Context menus are consistent across equivalent lists.
- [ ] Items leading to a destination offer a preview.
- [ ] Previews are clipped to the element's shape.
- [ ] Navigation triggered from a menu action is delayed about 0.33 s (or uses a preview).
- [ ] Titles appear only for multi-selection and submenus.
- [ ] Lightweight secondary screens considered for replacement with pull-down menus.
- [ ] Discoverability hint shown once for general audiences.
