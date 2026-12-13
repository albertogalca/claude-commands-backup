# App Clips

> Book 4, iOS Technologies and Frameworks, pp. 1018-1031. Use when: building, sizing, testing or promoting an App Clip target.

## Core idea
An App Clip is a slice of your app that downloads on the fly and does one singular task your app does well (order coffee, unlock a scooter). It is transient by design: the goal is a quick, focused, delightful experience that ends with the user wanting the full app. Technically it is "just your app": few special lifecycle or memory rules, and most work is administrative.

## Guidance
### Product
- One job per clip. Keep it lightweight and focused; people should not need to reuse it, they should want more of your app.
- Use one App Clip target for many variations, driven by a URL parameter, rather than several clip targets.
- After the primary task succeeds (even one coffee ordered), offer the full app download.
- Migrate data or sign-in state from clip to app when it makes sense (Sign in with Apple state via `ASAuthorizationAppleIDProvider`).

### Entry points (all lead to the same clip)
- App Clip Codes (Apple's preferred; circular dashed pattern, scan with Camera or Control Center Code Scanner; can embed NFC, print on flyers/posters), NFC tags, Smart App Banner in Safari (lets prospects "preview" your app), Messages links, QR codes, Maps (tie to a place, great for cafes and restaurants), Spotlight/Siri suggestions.

### Anatomy and lifecycle
- Three parts: the containing app (no clip without an app), the App Clip Experience (URLs registered in App Store Connect, can still work as web pages), the App Clip extension (the vertical slice).
- iOS deletes an unused clip, plus its keychain data and shared container. Do not rely on long-term local storage.
- Most frameworks work (including Sign in with Apple, Apple Pay, read-only access to the CloudKit public container). Health and Fitness frameworks do not.
- Admin work: App Store Connect metadata, optional App Clip card, `apple-app-site-association` file for universal links.

### Keeping size down (App Clips take part in app thinning)
- SVGs for iconography; SF Symbols wherever possible (bundled with the OS).
- Compress audio (MP3/AAC, reduced bit rate); Xcode asset catalogs do not optimize audio.
- Audit shared dependencies: reusing app code can drag in unneeded third-party libraries. Prefer Apple frameworks (for example your own `Codable` over a JSON library).
- Use asset catalogs; remove stray files (a README that slipped in).

## APIs and code
Read the invocation URL in SwiftUI:

```swift
WindowGroup { ContentView() }
.onContinueUserActivity(NSUserActivityTypeBrowsingWeb) { activity in
    guard let url = activity.webpageURL,
          let items = URLComponents(string: url.absoluteString)?.queryItems else { return }
    // choose content from items
}
```
UIKit equivalents: `scene(_:willContinueUserActivityWithType:)`; legacy delegate: `application(_:continue:restorationHandler:)`.

Conditional compile: add `APPCLIP` under Build Settings, Swift Compiler, Active Compilation Conditions (Define New Condition) for both schemes:
```swift
#if !APPCLIP
// HealthKit etc.
#endif
```

Offer the full app with a StoreKit overlay:
```swift
.appStoreOverlay(isPresented: $purchaseData.hasBoughtCoffee) {
    SKOverlay.AppClipConfiguration(position: .bottom)
}
```

Testing:
- Run the clip target from Xcode; add env var `_XCAppClipURL` to the clip scheme to simulate `webpageURL`.
- Enable Local Experiences in Settings, Developer, to test Messages, Safari, NFC, codes.
- Verify AASA: `swcutil dl -d example.com` (shows `appclips` and `applinks` entries; catches wrong or missing bundle IDs).
- Check size: Archive the primary app scheme (not the clip), Organizer, Distribute App, Development, choose the clip, pick App Thinning variants, export, read `App Thinning Size Report.txt`.

## Pitfalls
- Archiving the clip scheme instead of the app's primary scheme when measuring size.
- Wrong or missing bundle identifier in the AASA file.
- Pulling in frameworks that do not work in clips (Health, Fitness).
- Assuming clip data persists: iOS will delete it.

## Checklist
- [ ] Clip does exactly one task and ends with a clear path to the full app.
- [ ] Parameters from the invocation URL are handled via `NSUserActivity` webpageURL.
- [ ] AASA verified with `swcutil`; App Store Connect experience and card configured.
- [ ] Size measured from the App Thinning Size Report per device variant.
- [ ] Unneeded dependencies, audio and assets removed; SF Symbols/SVGs used.
- [ ] `APPCLIP` compile flag guards unsupported code.
- [ ] App download prompt (`SKOverlay.AppClipConfiguration`) shown after the task.
- [ ] Sign-in/data migration to the full app considered.
- [ ] Tested through Local Experiences, not just direct Xcode runs.
