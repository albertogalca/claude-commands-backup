# Launch Time

> Book 3, User Experience, pp. 627-641. Use when: a cold launch feels slow, auditing AppDelegate/SceneDelegate work, or setting up launch measurement.

## Core idea
Launch is the time from tapping the icon to the first interactive UI, and speed is the one goal that matters. Apple's standard is 400 milliseconds (about half a second). Sluggish launch plus poor onboarding may leave no second chance. Performance is a feature and is inseparable from UX.

## Guidance
### Launch types
- Cold launch: app read from disk into memory; this is what you optimize.
- Warm launch: app already in memory, much faster.
- Resume: returning from the app switcher; not a launch, never use it to measure launch time.

### Cold launch phases and what you can do
1. System interface initialization (dyld, libSystemInit): mostly fixed cost. dyld 3 (about iOS 13) caches dependencies. Do remove unused linked frameworks. Avoid `dlopen` or `NSBundle load` (dynamic loading undoes the caching); hard link dependencies.
2. Static runtime initialization (ObjC/Swift runtimes): avoid `+[Class load]` (runs every launch); prefer lazy `+initialize`. Check third-party dependencies for it too.
3. Interface initialization (UIApplication, delegate created): only matters if you subclass UIApplication or do real work in the app delegate initializer; try not to. No heavy network, main-thread blocking or big assets; do it later on a background queue.
4. Application initialization: your biggest lever. Non-scene apps: `willFinishLaunching` / `didFinishLaunching`. Scene apps (preferred): `willConnectTo`, `sceneWillEnterForeground`, `sceneDidBecomeActive`. Rule: do the bare minimum, set up critical objects and interface, return fast. Share resources between scenes.
5. Initial frame rendering: flatten view hierarchy, avoid complex layout, use fewer views to get going.
6. Extended phase (app-specific work between first frame commit and final display): stay responsive; load costly data off the main queue, never block on network.
General rule: the more you do, and the more synchronously, the slower you are.

### Tips
- Store launch-time files in the right place via FileManager (e.g. Application Support for backed-up mission-critical data).
- Prewarming (iOS 15+): the system may run launch up to but not including `main()`. Launches can get faster with no code change, so measurement can be skewed.
- Measure accurately: Release scheme (not Debug), Airplane Mode to remove network variance, test min-mid-max devices (oldest supported, most common, high-end Pro).
- Automate: XCTest launch metric in CI. Check Xcode Organizer between versions to spot regressions (data only from users who opted in to share, assume about 25%).
- State preservation helps launch (see state-restoration).
- Instruments App Launch template is the number-one tool. First look for slow work on the main thread. Goals: minimize work (defer anything not needed for the first frame), prioritize work (background queues, QoS), optimize work (less launch data, right data structures, lazy objects).
- MetricKit (`MXMetricManagerSubscriber`) aggregates over 24 hours and delivers to the app for custom handling; same data as Organizer.
- SwiftUI: no special official launch guidance; benchmark with the same tools.
- dyld diagnostics: `man dyld` lists env vars such as `DYLD_PRINT_LIBRARIES`, `DYLD_PRINT_INITIALIZERS`, `DYLD_PRINT_APIS`, set in the scheme; output in the Xcode console.

## APIs and code
```swift
// Application Support directory
FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)

// XCTest launch measurement
measure(metrics: [XCTOSSignpostMetric.applicationLaunch]) {
    XCUIApplication(bundleIdentifier: "com.your.identifier").launch()
}
```

## Pitfalls
- Measuring a resume or a prewarmed launch as a real cold launch.
- Measuring in Debug or on a networked, fast device only.
- Synchronous data loading in the app delegate or scene connect.
- Forgotten linked frameworks and third-party `+load` methods.
- Dynamic library loading with `dlopen`.

## Checklist
- [ ] Cold launch to first interactive frame is about 400 ms or less on the target device range.
- [ ] Scene/app delegate launch methods do minimum work; no sync I/O or network.
- [ ] No unused frameworks linked; no `dlopen`/`NSBundle load`; no `+load`.
- [ ] Heavy work deferred to a background queue with sensible QoS.
- [ ] Launch measured in Release, Airplane Mode, on oldest/common/newest devices.
- [ ] XCTOSSignpostMetric.applicationLaunch test or Organizer check on every release.
- [ ] Instruments launch profile reviewed for main-thread stalls.
