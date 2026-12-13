# Handoff

> Book 3, User Experience, pp. 913-924. Use when: implementing Handoff via `NSUserActivity`, routing a user from one device (or the web) to another, or reviewing activity payloads.

## Core idea
Handoff lets a user start something on one device and continue on another. Apple handles the whole interaction; you advertise an `NSUserActivity` on one side and handle it on the other. It's a low-effort, high-delight feature, and it rewards having clean routing code. The same user activities power Spotlight, Siri Shortcuts, universal links, state restoration, Quick Notes and scene targeting.

## Guidance

### Prerequisites
- Same developer Team ID for all participating apps.
- Same Apple ID signed in on every device.
- Bluetooth and Wi-Fi both on. Check these first if Handoff doesn't show.

### Design of activities
- Send the minimum to route someone to the right place: identifiers, not data graphs. The payload limit is about 3 KB before you need other APIs. Messages Handoff opens the thread; it does not ship the draft.
- Version payloads: add a version key (e.g. `"myActivityVersion": 2`) to `userInfo` so old/new app versions can handle it without crashing.
- Platforms can differ: a mature Mac app may support more activity types than the iPhone app. watchOS can only send activities, not receive.
- Handoff is about navigation: build solid routing early; push notifications and state restoration need it too. Reuse the state restoration function for continuation (the sample uses one `openBookChapter(with:)` for both).
- You can also hand off to a website, and apps with a web counterpart can hand off to it (needs the apple-app-site-association file; see the website chapter).

### File URLs
- If you pass URLs, call `startAccessingSecurityScopedResource()` (must return true) before use and balance with `stopAccessingSecurityScopedResource()`. A missed call shows in console logs or a file manager error.

## APIs and code

Info.plist: `NSUserActivityTypes` is an array of unique activity type strings; Apple recommends reverse-DNS (`com.yourDomain.appName.activity`).

Advertise (UIKit): set the activity on the window scene.
```swift
var activity = view.window?.windowScene?.userActivity
    ?? NSUserActivity(activityType: "com.bestinclasstour.openSampleActivity")
activity.title = chapter.rawValue
activity.addUserInfoEntries(from: ["SelectedChapter": chapter.rawValue])
view.window?.windowScene?.userActivity = activity
```
Receive in the scene delegate:
```swift
func scene(_ scene: UIScene, willContinueUserActivityWithType userActivityType: String) { }   // optional
func scene(_ scene: UIScene, didFailToContinueUserActivityWithType userActivityType: String, error: Error) { }  // optional
func scene(_ scene: UIScene, continue userActivity: NSUserActivity) { route(userActivity) }
```
Also route in `scene(_:willConnectTo:options:)` when the connection options contain an activity.

SwiftUI scene lifecycle:
```swift
Text("...")
  .userActivity("com.test.example.activity") { activity in
      activity.addUserInfoEntries(from: ["SomeID": id])
  }
  .onContinueUserActivity("com.test.example.activity") { activity in
      guard let id = activity.userInfo?["SomeID"] as? String else { return }
  }
```

## Pitfalls
- Skipping the `NSUserActivityTypes` entry.
- Different Team ID, Apple ID, or Bluetooth/Wi-Fi off, which looks like a code bug.
- Stuffing whole models into `userInfo`.
- Unversioned payloads breaking when app versions differ.
- Forgetting security-scoped resource calls for file URLs.
- Expecting watchOS to receive activities.

## Checklist
- [ ] Activity type declared in Info.plist `NSUserActivityTypes` (reverse DNS).
- [ ] Main user flows publish an `NSUserActivity` with only identifiers needed.
- [ ] Continuation handled (scene delegate or `.onContinueUserActivity`) via shared routing code.
- [ ] Payload carries a version number.
- [ ] Payload stays well under 3 KB.
- [ ] File URL access wrapped in start/stop security-scoped calls.
- [ ] Verified with same Team ID, same Apple ID, Bluetooth and Wi-Fi on.
