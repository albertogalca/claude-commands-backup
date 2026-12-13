# Quick Actions

> Book 4, Frameworks, pp. 1338-1356. Use when: adding Home Screen Quick Actions (long-press app icon shortcuts), static or dynamic, UIKit or SwiftUI, and debugging them at launch.

## Core idea
Home Screen Quick Actions are shortcuts shown when someone presses and holds your app icon. They jump straight to a high-value task. A small, to-the-point API: `UIApplicationShortcutItem` is a container (title, subtitle, icon, type, userInfo). Mix always-relevant static actions with dynamic ones that reflect recent user activity (Messages: "New Message" plus recent threads).

## Guidance

### Static vs dynamic
- Static: declared in Info.plist, always relevant, need no dynamic data (e.g. "New Message", "View All Code Samples"). Define icon at build time.
- Dynamic: created at runtime from user choices (recently viewed items). Assign to `UIApplication.shared.shortcutItems`.
- Hard cap: 4 actions total, static and dynamic combined.
- Do not truncate dynamic arrays to the remaining slots (no `.prefix(3)`). iOS takes only as many as fit and shows the most recent; extras cause no crash.
- Keep dynamic items fresh as data changes (recent recipes, recent conversations), so the menu stays useful.

### Copy
- Titles short, localizable, and predictable: the result must be obvious before the tap. "Find Nearest Store", not "Find".
- Subtitle only when it adds essential context (inbox name as title, unread count as subtitle). It is optional; the author finds it extra visual load otherwise.

### Edge cases
- Quick actions exist as soon as the app is installed. Do not assume the user is signed in or the app is ready (a "view feed" action before login makes no sense). Check app state before performing.
- Even "always signed in" assumptions break (Messages after Apple ID sign-out).

### Handling
- Write one handler that performs the action and returns a Bool (handled or not), because actions arrive in two places.
- Use string constants for the `type` values; string APIs are easy to get wrong.
- Cold launch from an action: the item arrives in `connectionOptions.shortcutItem` inside `scene(_:willConnectTo:options:)`. Store it, run it in `sceneDidBecomeActive`.
- App already running: `windowScene(_:performActionFor:completionHandler:)` hands it over; you must call the completion handler with true/false.
- SwiftUI has no first-class handling. Use `@UIApplicationDelegateAdaptor` with an app delegate whose `configurationForConnecting` sets `configuration.delegateClass = SceneDelegate.self`, and handle the action in that scene delegate.

## APIs and code

Static action, Info.plist:
```xml
<key>UIApplicationShortcutItems</key>
<array><dict>
  <key>UIApplicationShortcutItemIconType</key>
  <string>UIApplicationShortcutIconTypeSearch</string>
  <key>UIApplicationShortcutItemTitle</key>
  <string>View All Code Samples</string>
  <key>UIApplicationShortcutItemType</key>
  <string>ShowAllSamplesQuickActionType</string>
</dict></array>
```
- Other plist keys: `UIApplicationShortcutItemSubtitle` (optional), `UIApplicationShortcutItemIconSymbolName` (SF Symbol name instead of IconType), `UIApplicationShortcutItemUserInfo`.
- System icon types: Compose, Play, Pause, Add, Location, Share, Search, Prohibit, Contact, Home, Mark Location, Favorite, Love, Cloud, Invitation, Confirmation, Mail, Message, Date, Time, Capture Photo, Capture Video, Task, Task Completed, Alarm, Bookmark, Shuffle, Audio, Update. Plist form: prepend `UIApplicationShortcutIconType`, drop spaces (`UIApplicationShortcutIconTypeCapturePhoto`).
- In code: `UIApplicationShortcutIcon(type: .favorite)` or `UIApplicationShortcutIcon(systemImageName: "rays")`.

Dynamic action:
```swift
let action = UIApplicationShortcutItem(
    type: "ShowSampleQuickActionType",
    localizedTitle: chapter.rawValue,
    localizedSubtitle: "View Code Samples",
    icon: UIApplicationShortcutIcon(systemImageName: "keyboard.fill"),
    userInfo: ["interface": interface.rawValue as NSSecureCoding])
var items = UIApplication.shared.shortcutItems ?? []
items.append(action)
UIApplication.shared.shortcutItems = items
```

Scene delegate wiring:
```swift
private var executedQuickAction: UIApplicationShortcutItem?

func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
           options connectionOptions: UIScene.ConnectionOptions) {
    if let item = connectionOptions.shortcutItem { executedQuickAction = item }
}
func sceneDidBecomeActive(_ scene: UIScene) {
    if let item = executedQuickAction { _ = handleQuickAction(shortcutItem: item) }
}
func windowScene(_ windowScene: UIWindowScene,
                 performActionFor shortcutItem: UIApplicationShortcutItem,
                 completionHandler: @escaping (Bool) -> Void) {
    completionHandler(handleQuickAction(shortcutItem: shortcutItem))
}
```
SwiftUI: `@UIApplicationDelegateAdaptor(SomeAppDelegate.self) var appDelegate` in the `App` struct.

Debug a launch-time action: Edit Scheme > Run > Info > Launch > "Wait for the executable to be launched"; lldb attaches on launch. Breakpoint at `scene(_:willConnectTo:options:)`.

## Pitfalls
- Forgetting the completion handler in `performActionFor`.
- Not storing the cold-launch item; UI is not ready in `willConnectTo`, so act in `sceneDidBecomeActive`.
- Assuming auth/onboarding state when a static action fires.
- Vague titles and long, untranslated copy that truncates.
- Note: the book's sample appends a new item on every view without de-duplicating; dedupe by type and title in real code (not stated in the book).

## Checklist
- [ ] At most 4 actions total; mix of static and dynamic.
- [ ] Static actions do not depend on dynamic data.
- [ ] Dynamic actions updated as recents change; array not pre-truncated.
- [ ] Titles clear, short, localized; subtitle only when essential.
- [ ] Type strings are shared constants.
- [ ] Cold-launch item stored and executed in `sceneDidBecomeActive`.
- [ ] Warm path calls the completion handler with a real Bool.
- [ ] Handler guards against signed-out or not-ready app state.
- [ ] SwiftUI app uses `UIApplicationDelegateAdaptor` plus a scene delegate class.
