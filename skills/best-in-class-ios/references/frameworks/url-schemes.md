# URL Schemes

> Book 4, Frameworks, pp. 1406-1421 (includes the Book Four epilogue "Always Onward", p. 1419). Use when: registering or handling custom URL schemes, opening other apps via their schemes, deep linking, or deciding between schemes and Universal Links.

## Core idea
Custom URL schemes are an extension point: they let other apps (or your own surfaces) reference data and actions in your app without an SDK, and let you open other apps via their documented schemes (`twitter://status?id=...`). They only suit deep linking; for more, use Universal Links. Any app or user can call them, so validate everything.

## Guidance

### How they work
- Register the scheme in Xcode (Info > URL Types). Role is Editor if you define the scheme, Viewer if you only consume. You only need to register schemes you handle yourself; opening someone else's scheme just needs `UIApplication.shared.open`.
- Identifier: reverse-DNS (company domain plus app name), like uniform type identifiers.
- Handler depends on architecture: app delegate lifecycle functions; scene delegate functions with UIKit scenes; the `onOpenURL` / `openURL` modifiers in SwiftUI.
- Collisions: if several apps register the same scheme, behavior is undefined; there is no ranking or override. Hijacking is rare; most apps publicly document their schemes since it makes their app more useful.
- Document your public schemes on your website or in the app. Apple's stock ones: `mailto:addr`, `mailto:addr?&subject=...&body=...`, `tel:number`, `sms:number`.

### Security
- Treat every URL as malformed or hostile. Validate all parameters; assume anyone can call any scheme, including undocumented ones.
- Never make destructive actions (delete or remove an account) reachable by URL scheme.

### Patterns
- Parse with `URLComponents(url:resolvingAgainstBaseURL:)` and `queryItems`; return a Bool from the handler saying whether you handled it. If the scene delegate also handles other URL-like input (AirDrop file), try the scheme first, then fall through.
- Markdown deep links: SwiftUI `Text` with `AttributedString` markdown supports inline links; point them at your custom scheme and route in `.onOpenURL`. The author models destinations as an enum, resolves query items in a small `DeepLinker` ObservableObject, logs unparseable URLs, and presents via `.fullScreenCover(item:)`.
- Universal Links: standard http(s) links tied via associated domains to your site and app. They work on the web when the app is not installed, have SEO benefits and App Clip support. Use these when you need more than app-to-app deep linking.

## APIs and code
```swift
// Open someone else's (or your own) scheme
UIApplication.shared.open(URL(string: "twitter://status?id=1397894126432030722")!)

// Scene delegate (UIKit)
func scene(_ scene: UIScene, openURLContexts contexts: Set<UIOpenURLContext>) {
    guard let ctx = contexts.first else { return }
    guard !openURLContextIfPossible(ctx) else { return }
    // ...other URL handling (e.g. AirDrop: url.startAccessingSecurityScopedResource())
}

private func openURLContextIfPossible(_ ctx: UIOpenURLContext) -> Bool {
    let source = ctx.options.sourceApplication ?? "N/A"
    guard let comps = NSURLComponents(url: ctx.url, resolvingAgainstBaseURL: true),
          let params = comps.queryItems,
          let value = params.first(where: { $0.name == "chapter" })?.value,
          let model = BookChapter(rawValue: value) else { return false }
    // navigate...
    return true
}
```
- `UIOpenURLContext` holds `url` and `options` (`sourceApplication`, annotation, `openInPlace`).
- SwiftUI: `.onOpenURL { handle($0) }` / `@Environment(\.openURL)`.
- Test from simulator: `xcrun simctl openurl booted <url>` (see simctl note).

## Pitfalls
- Registering a scheme and assuming exclusivity; collisions are undefined.
- Trusting parameters, or exposing destructive actions.
- Using schemes where Universal Links are the right tool (web fallback, uninstalled app).
- Forgetting scene-based apps route through the scene delegate, not the app delegate.

## Checklist
- [ ] Scheme registered with reverse-DNS identifier and correct role.
- [ ] Handler returns whether it handled the URL; unrelated URLs fall through.
- [ ] All query parameters validated; malformed URLs ignored and logged.
- [ ] No destructive or account-level actions behind a scheme.
- [ ] Public schemes documented for other developers.
- [ ] Right handler for the lifecycle (app delegate, scene delegate, or `onOpenURL`).
- [ ] Universal Links considered when web fallback or more reach is needed.

## Closing note: "Always Onward" (Book Four epilogue)
The author closes the largest, most technical book with one word, curiosity. Frameworks keep shifting (SwiftUI is young next to UIKit, as UIKit is next to AppKit), so we relearn constantly; stay curious and revisit the book with each iOS release. "Keep learning, keep going."
