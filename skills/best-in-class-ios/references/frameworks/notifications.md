# Notifications (User Notifications)

> Book 4, iOS Technologies and Frameworks, pp. 1222-1239. Use when: requesting notification permission, scheduling local notifications, handling taps, setting interruption levels, linking to in-app notification settings, or testing pushes in the simulator.

## Core idea
Push notifications are about information and attention. Used with empathy (timely status, things the user cares about) they become something people rely on. Used for promotions or dark-pattern re-engagement they get switched off, and Apple makes switching off very easy. Alert pushes can be local (scheduled by the app) or remote (your server POSTs to APNs); both need user permission and share most of the code.

## Guidance

### Permission
- Never fire the system prompt instantly in onboarding. Explain the value first, with copy in the shape "Allow notifications so (benefit)": "...so we can tell you when timers are up."
- Request only what you need. Options: `.badge`, `.sound`, `.alert` (almost always wanted), `.criticalAlert` (rare, health/safety), `.providesAppNotificationSettings`, `.provisional` (quiet delivery straight into Notification Center, no prompt interruption).
- Background notifications (e.g. CloudKit change pushes) are not visible and usually need no permission; they deliver data so the app can fetch.

### Interruption levels (Focus modes)
The notification is always delivered; the Focus mode only changes how it is presented. Set `content.interruptionLevel` on local ones (server side for remote):
- `.passive`: read at leisure, nice-to-have (a new book chapter).
- `.active`: default, timely (sports scores).
- `.timeSensitive`: directly affects the person, needs prompt action (package delivery).
- `.critical`: rare, health and safety, governmental alerts.

### In-app notification settings
Add `.providesAppNotificationSettings` when requesting authorization. The system then shows a button in Settings > your app > Notifications that calls your delegate so you can present your own settings screen (per-topic toggles, etc.).

### Payload design
Everything in `aps` follows Apple's schema (`alert` with `title`/`subtitle`/`body`, `sound`, `badge`). Put your own routing data (ids, chapter names) as extra top-level keys and read them from `userInfo`. Apple also offers buttons (categories), images, and thread identifiers for grouping.

## APIs and code

Setup (UIKit app delegate; in SwiftUI use `@UIApplicationDelegateAdaptor` or a delegate object):
```swift
func application(_ application: UIApplication,
                 didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
    UIApplication.shared.registerForRemoteNotifications() // only for remote pushes
    UNUserNotificationCenter.current().delegate = self
    return true
}
```
Authorization:
```swift
UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .sound]) { granted, error in ... }
```
Delegate (`UNUserNotificationCenterDelegate`):
```swift
func userNotificationCenter(_ center: UNUserNotificationCenter,
                            didReceive response: UNNotificationResponse,
                            withCompletionHandler completionHandler: @escaping () -> Void) {
    let userInfo = response.notification.request.content.userInfo
    // route using userInfo["chapter"] etc.
    completionHandler()                       // ALWAYS call, even if parsing failed
}
func userNotificationCenter(_ center: UNUserNotificationCenter,
                            willPresent notification: UNNotification,
                            withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
    completionHandler([.banner, .badge, .sound])   // without this, nothing shows in the foreground
}
func userNotificationCenter(_ center: UNUserNotificationCenter,
                            openSettingsFor notification: UNNotification?) { /* present own settings */ }
```
Local push, three steps (content, trigger, request):
```swift
let content = UNMutableNotificationContent()
content.title = "The Accessibility Chapter"
content.body = "Learn about AX Notifications"
content.userInfo = ["chapter": "ax_notifications"]
content.categoryIdentifier = "book_push"
content.sound = .default
content.interruptionLevel = .passive
let trigger = UNTimeIntervalNotificationTrigger(timeInterval: 2, repeats: false)
let request = UNNotificationRequest(identifier: UUID().uuidString, content: content, trigger: trigger)
UNUserNotificationCenter.current().add(request) { error in ... }
```
Triggers: `UNTimeIntervalNotificationTrigger` (elapsed time), `UNCalendarNotificationTrigger` (date components), `UNLocationNotificationTrigger` (geofence with a `CLRegion`, needs Core Location When In Use authorization). `removeAllPendingNotificationRequests()` clears the queue.

Testing in the simulator:
```
xcrun simctl push booted <bundle.id> test_payload.json
```
Or drag a `.apns` file onto the simulator: the same JSON plus `"Simulator Target Bundle": "<bundle.id>"`.

## Pitfalls
- Forgetting `completionHandler()` in `didReceive` (also on the early-return path) leaves iOS thinking you are still handling it.
- Omitting `willPresent` or its options: banners never appear while the app is foregrounded.
- Prompting for permission before showing any value.
- Misusing `.timeSensitive`/`.critical` for non-urgent content.
- Location triggers silently failing without Core Location authorization.
- Wrong file extension (must be `.apns`) or missing bundle key for drag-and-drop testing.

## Checklist
- [ ] Delegate set to `UNUserNotificationCenter.current().delegate` at launch.
- [ ] Permission requested in context, with benefit-oriented copy, not on first launch blindly.
- [ ] Only needed authorization options requested.
- [ ] `didReceive` always calls its completion handler; routing reads custom keys outside `aps`.
- [ ] `willPresent` returns sensible foreground options.
- [ ] Interruption level chosen deliberately per notification type.
- [ ] `.providesAppNotificationSettings` plus `openSettingsFor` if the app has its own notification settings.
- [ ] No promotional or re-engagement-only pushes.
- [ ] Verified with `simctl push` or a `.apns` drop.
