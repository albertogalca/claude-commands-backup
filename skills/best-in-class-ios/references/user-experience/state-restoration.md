# State Restoration

> Book 3, User Experience, pp. 736-752. Use when: letting users resume where they left off, supporting multiple windows on iPad, or migrating off the old view controller restoration API.

## Core idea
Apple gives apps a way to hand the OS a small amount of state so the app relaunches where the user left off (last selected workout, last opened screen). Think at the experience level, not pixel level: you do not need to restore scroll offsets, only let people continue what they were doing. Both UIKit and SwiftUI use `NSUserActivity`. The old view-controller-based approach is deprecated (pre-iOS 12 era); move to this one. Especially important on iPadOS with multiple windows.

## Guidance
### Steps (UIKit)
1. Add an `NSUserActivityTypes` array to Info.plist with a reverse-domain string per activity type (usually one per scene type).
2. Create or update a scene activity as the user navigates (put just enough info, such as an identifier, in `userInfo`).
3. Opt in via the scene delegate: `stateRestorationActivity(for:)` returns `scene.userActivity`; call `userActivity.becomeCurrent()` in `sceneDidBecomeActive`.
4. Restore in `scene(_:willConnectTo:options:)` from `session.stateRestorationActivity`.

### SwiftUI
- Register type in Info.plist, vend with `.userActivity(_:)`, restore with `.onContinueUserActivity(_:perform:)` where you define the `WindowGroup`.
- `@SceneStorage("key")` is simpler: works like `@State` but restores per scene. Keys unique within the app; no bundle ID prefix needed. Keep light: tabs, picker values, similar. Do not store large models or sensitive data (the system manages it).

### Tips
- Activity types: one per scene delegate; extra only for drastically different flows or when `userInfo` becomes unwieldy. One per scene is usually enough.
- Multiple scene types: read `connectionOptions.userActivities.first ?? session.stateRestorationActivity`; a new scene type puts it in `connectionOptions`, otherwise in the session.
- Keep it small: `userInfo` accepts only property-list types (numbers, strings, bool, arrays, data, dictionaries, sets, URL). Putting a custom model object in it crashes. Store an identifier or an enum's `rawValue` and rebuild.
- Typed payload (SwiftUI exception): for `Codable` models use `setTypedPayload(_:)` and `typedPayload(_:)` on the activity; it keys `userInfo` from coding keys. Recommended.
- Testing: force quitting deletes preserved state (also on device if the app crashes at launch, which prevents crash loops). Instead, ensure your activity code fired, go Home, then stop debugging and rerun in the simulator.
- Long restore: `scene.extendStateRestoration()` then `scene.completeStateRestoration()` in `scene(_:restoreInteractionStateWith:)`; the launch image stays and the run loop keeps going. Always call complete.

## APIs and code
```swift
// Update when the user navigates
var activity = view.window?.windowScene?.userActivity
    ?? NSUserActivity(activityType: "com.you.app.openSampleActivity")
activity.addUserInfoEntries(from: ["SelectedChapter": chapter.rawValue])
view.window?.windowScene?.userActivity = activity

// SceneDelegate
func stateRestorationActivity(for scene: UIScene) -> NSUserActivity? { scene.userActivity }
func sceneDidBecomeActive(_ scene: UIScene) { window?.windowScene?.userActivity?.becomeCurrent() }

// willConnectTo
if let a = session.stateRestorationActivity, a.activityType == type,
   let raw = a.userInfo?["SelectedChapter"] as? String, let chapter = Chapter(rawValue: raw) { /* navigate */ }
```
SwiftUI:
```swift
Text(...).userActivity("com.you.app.openSampleActivity") { $0.addUserInfoEntries(from: ["SelectedChapter": book.rawValue]) }
WindowGroup { Root().onContinueUserActivity("com.you.app.openSampleActivity") { activity in /* read userInfo */ } }
@SceneStorage("GameView.difficulty") private var difficulty: Difficulty = .Easy   // RawRepresentable String/Int enums work
```

## Pitfalls
- Storing model objects in `userInfo` (crash).
- Testing by force quitting (state is wiped).
- Forgetting the Info.plist `NSUserActivityTypes` entry, or `becomeCurrent()`.
- Overloading scene storage or putting secrets in it.
- Using the deprecated view-controller restoration API.
- Not calling `completeStateRestoration()` after extending.

## Checklist
- [ ] Activity type registered in Info.plist, one per scene type.
- [ ] Activity updated as the user navigates, containing only identifiers or primitives.
- [ ] Scene delegate returns the restoration activity and restores on connect.
- [ ] Multi-scene apps read from `connectionOptions.userActivities` first.
- [ ] SwiftUI uses `.userActivity`/`.onContinueUserActivity` or `@SceneStorage` for light UI state.
- [ ] No sensitive or large data in scene storage.
- [ ] Restoration tested without force quit.
- [ ] No usage of the deprecated UIStateRestoring approach.
