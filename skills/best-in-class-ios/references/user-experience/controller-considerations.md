# Controller Considerations

> Book 3, User Experience, pp. 987-999. Use when: UIKit apps must hide/show or restyle the status bar, hide the home indicator, defer edge gestures, or lock the pointer; debugging why a `prefers...` override is ignored.

## Core idea
View controllers can express preferences about system chrome (status bar, home indicator, edge gestures, pointer lock). The pattern is always the same: override a `prefersX` property, call `setNeedsUpdateOfX()` when your state changes, and, in container hierarchies, make the container hand control to the right child. Only change chrome when context earns it.

## Guidance

### The three-part pattern
1. Override the preference (e.g. `prefersStatusBarHidden`).
2. Call the matching `setNeedsUpdate...()` (e.g. `setNeedsStatusBarAppearanceUpdate()`) after changing your state.
3. Optionally override `childForX` on the container so UIKit asks the right controller.

### Who is in charge
- Root is a navigation or tab controller, and you want children to decide: override `childForStatusBarStyle` and `childForStatusBarHidden` (return `viewControllers.last` for a nav controller) in a custom container subclass; otherwise child preferences are ignored.
- Controller presented modally: also override `modalPresentationCapturesStatusBarAppearance`.
- Controller is the root: setting preferences on it is enough.
- Status bar updates require Info.plist "View controller-based status bar appearance" (`UIViewControllerBasedStatusBarAppearance`) = YES.

### When to change anything
- Immersive, full-screen content (photo viewer, video, game): hide status bar/home indicator, defer edge gestures so swipes aren't mistaken for going home.
- Otherwise leave it. These are system chrome people use and expect.

### Animation
- Wrap `setNeedsStatusBarAppearanceUpdate()` in `UIView.animate` to animate style changes.
- For hide/show, override `preferredStatusBarUpdateAnimation` returning `.fade`, `.slide` or `.none` (call the update in an animation block).

### Preferences, not commands
- UIKit may ignore your preference if the system decides the element must show. Usually it respects them.

## APIs and code

```swift
private var showStatusBar = true
override var prefersStatusBarHidden: Bool { !showStatusBar }
func toggle() { showStatusBar.toggle(); setNeedsStatusBarAppearanceUpdate() }

override var preferredStatusBarUpdateAnimation: UIStatusBarAnimation { .fade }

override var prefersHomeIndicatorAutoHidden: Bool { true }
// call setNeedsUpdateOfHomeIndicatorAutoHidden() when it changes

class CustomNavController: UINavigationController {
    override var childForStatusBarStyle: UIViewController? { viewControllers.last }
    override var childForStatusBarHidden: UIViewController? { viewControllers.last }
}
```
Other properties in the family: `preferredScreenEdgesDeferringSystemGestures` with `setNeedsUpdateOfScreenEdgesDeferringSystemGestures()`; pointer lock via `prefersPointerLocked` with `setNeedsUpdateOfPrefersPointerLocked()` (the book lists these in the overview but does not show code).

SwiftUI equivalent: `.persistentSystemOverlays(.hidden / .visible)` controls non-transient system views: home indicator, SharePlay indicator, iPad multitasking indicator and Picture-in-Picture.

## Pitfalls
- Setting `prefersStatusBarHidden` on a pushed child while the root nav controller doesn't forward (`childFor...`), so nothing happens.
- Missing the Info.plist key.
- Modal presentation without `modalPresentationCapturesStatusBarAppearance`.
- Hiding chrome when no immersive context exists.
- Expecting preferences to be guaranteed.

## Checklist
- [ ] Info.plist view-controller-based status bar appearance is YES where used.
- [ ] Containers forward `childForStatusBarStyle`/`childForStatusBarHidden` to the visible child.
- [ ] Modal controllers set `modalPresentationCapturesStatusBarAppearance` when they own status bar appearance.
- [ ] `setNeedsUpdate...` called after each change, optionally in an animation block.
- [ ] Chrome hidden only for immersive content (media, games).
- [ ] Games defer edge gestures when touch controls sit at screen edges.
- [ ] SwiftUI screens use `.persistentSystemOverlays` where relevant.
