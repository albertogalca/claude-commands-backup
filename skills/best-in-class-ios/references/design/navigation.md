# Navigation

> Book 2, Design, pp. 450-468. Use when: choosing an app's navigation structure (stack, tabs, sidebar, split view), adapting it for iPad and size classes, or reviewing push/pop and selection behavior.

## Core idea
Navigation should play a background role: people only talk about it when it is bad. Derive structure from content, use stock controls (UINavigationController, UITabBarController, NavigationStack, TabView), and do not reinvent it. Goals: no guesswork, clarity over everything (useful titles, copy that says where you are), and always an easy way back.

## Guidance
### Types
- Hierarchical: one route per destination, drill down and retrace (Settings, Mail). Best when content is of one central type. Slowest, but each step is purposeful and repeatable, with a clear back button. Think org chart of screens.
- Flat: distinct content categories, usually a tab bar (News: Today, News+, Audio, Following, Search). Use when sections would not make sense bunched together.
- Content or experience driven: the experience dictates navigation (games, immersive magazines, kids' learning apps, IDEs such as Swift Playgrounds). Not for typical apps.
- Combination is common: flat tabs with hierarchical stacks inside (Photos), or a page control for readable content (Books).
- How to choose: how different or unique is each content chunk? Several unique experiences = flat. Centralized, building on each other = hierarchical. Possibly both.

### Stick to the system
- In left-to-right locales content pushes in from the right; in RTL it flips. Stock controls do this for free.
- Free system behavior you get (e.g. long-press the back button to pick a destination) only if you use stock navigation.

### iPadOS
- The iPhone structure may not suit iPad; stretching the phone app is only a baseline.
- Key logic off size classes, not the device idiom: `if UIDevice.current.userInterfaceIdiom == .pad` is almost never right, because iPad multitasking (e.g. Slide Over) can give a compact class.
- Typical pattern: tab bar in compact, sidebar split view in regular.

### Persist selection in hierarchical navigation
- Keep the row highlighted when pushing a detail; deselect only when the user pops back (animated alongside the pop). Removing the highlight on tap erases a breadcrumb. Table/collection view controllers and SwiftUI List do this for you.

### Other rules
- Do not use a right chevron for a modal presentation; the chevron promises a push.
- Segmented controls and toolbars are not navigation. Segments filter or switch data in the current context; toolbars hold actions for the current view.

## APIs and code
UIKit split view with per-column and compact controllers:
```swift
let splitVC = UISplitViewController(style: .tripleColumn)
splitVC.setViewController(masterVC, for: .primary)
splitVC.setViewController(suppVC, for: .supplementary)
splitVC.setViewController(detailVC, for: .secondary)
splitVC.setViewController(UITabBarController(), for: .compact)
```
Size class check in UIKit and SwiftUI:
```swift
if traitCollection.horizontalSizeClass == .regular { /* wide nav */ }

@Environment(\.horizontalSizeClass) var hSizeClass
var body: some View {
    if hSizeClass == .compact { TabView { /* ... */ } } else { NavigationSplitView { /* ... */ } detail: { /* ... */ } }
}
```
Animated deselection tied to the transition (for a manually managed table):
```swift
extension UIViewController {
    func animateDeselectionOfSelectedRow(in tableView: UITableView) {
        guard let indexPath = tableView.indexPathForSelectedRow,
              let coordinator = transitionCoordinator else { return }
        coordinator.animate { _ in
            tableView.deselectRow(at: indexPath, animated: true)
        } completion: { context in
            if context.isCancelled {
                tableView.selectRow(at: indexPath, animated: true, scrollPosition: .none)
            }
        }
    }
}
```
Note: the book's snippet uses `TabView()`/`SplitView()` as placeholders for real views.

## Pitfalls
- Custom navigation that breaks back swipe, long-press back or RTL push direction.
- `userInterfaceIdiom == .pad` checks that misbehave in Slide Over.
- Deselecting the row immediately on push.
- Chevrons on rows that present modals.
- Using a toolbar or segmented control as primary navigation.

## Checklist
- [ ] Structure (hierarchical / flat / combined) follows from the content.
- [ ] Stock navigation controls are used.
- [ ] Every screen has a useful title and a clear way back.
- [ ] Navigation adapts via size classes, not device idiom.
- [ ] Selected rows stay highlighted during a push and deselect on pop.
- [ ] Chevrons only appear where a push happens.
- [ ] Segmented controls and toolbars are used for filtering and actions, not navigation.
