# Safari Services

> Book 4, iOS Technologies and Frameworks, pp. 1275-1291. Use when: showing a web page from inside an app, wrapping SFSafariViewController in SwiftUI, or deciding between Safari view controller, WKWebView and a custom browser.

## Core idea
Before iOS 9 every app hand-rolled a fake Safari from WebKit, giving users a fragmented, confusing experience. `SFSafariViewController` (Safari Services framework) is a full Safari browser view you present with one URL. People recognize and trust it, and you get AutoFill, history, website data, reading list, and easy authentication for free. Apple's HIG says replicating Safari in your app is "unnecessary and discouraged".

## Guidance
- Present it modally only. It already embeds its own navigation controller; pushing it onto a nav stack (UIKit `pushViewController`) or using a `NavigationLink` (SwiftUI) produces a doubled navigation bar. In SwiftUI use `.sheet` or `.fullScreenCover` (with `.ignoresSafeArea()`); in UIKit `present(_:animated:)` as form sheet or any modal style.
- Interactions inside it are invisible to your app (this is the security story). Never keep it hidden or in the background to sniff browsing events: App Store review rejects it and can cost the developer account.
- Do not build a custom browser; the main real reason is tracking. For a one-off interaction that needs full web control inside a page, use WebKit's `WKWebView`.
- Use `ASWebAuthenticationSession` for frictionless sign-in to services the user already uses.
- Tinting (`preferredBarTintColor`, `preferredControlTintColor`) is only a preference: the system may override it. Keep it legible; system defaults are usually best, match branding only if needed.
- Prewarm connections only for sites that will take more than a few seconds to load, even on a good connection. Hold the returned token strongly; release/cancel it when no longer relevant. HTTP timeouts are still possible.
- Make URL entry easy: `textContentType = .URL`, `keyboardType = .URL`, no autocapitalization/autocorrect, a placeholder like "Enter in URL", and let the keyboard's return key open the page.

## APIs and code
UIKit:
```swift
import SafariServices
let vc = SFSafariViewController(url: url)   // or init(url:configuration:)
vc.delegate = self
present(vc, animated: true)
```
SwiftUI wrapper (no native SwiftUI view):
```swift
struct SafariBrowserView: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(context: Context) -> SFSafariViewController {
        let vc = SFSafariViewController(url: url)
        vc.delegate = context.coordinator
        return vc
    }
    func updateUIViewController(_ vc: SFSafariViewController, context: Context) {}
    func makeCoordinator() -> Coordinator { Coordinator() }
    final class Coordinator: NSObject, SFSafariViewControllerDelegate { ... }
}
// presenting: .fullScreenCover(item: $destination) { SafariBrowserView(url: $0).ignoresSafeArea() }
```
(The book makes `URL` `Identifiable` via an extension to use `item:`; that retroactive conformance with a fresh UUID each time is a shortcut, prefer a small wrapper type.)

Configuration:
```swift
let config = SFSafariViewController.Configuration()
config.entersReaderIfAvailable = true
config.barCollapsingEnabled = true
```
Delegate (`SFSafariViewControllerDelegate`): `safariViewControllerDidFinish(_:)`, `safariViewController(_:didCompleteInitialLoad:)`, plus hooks to add UIActivity items to the share sheet.

Prewarm: `let token = SFSafariViewController.prewarmConnections(to: [url])` (keep `token`).

SwiftUI URL field:
```swift
TextField("", text: $link, prompt: Text("Enter in URL"))
    .textContentType(.URL).keyboardType(.URL)
    .autocorrectionDisabled().textInputAutocapitalization(.never)
    .onSubmit { ... }
```

## Pitfalls
- Pushing or NavigationLink-ing the Safari controller (double nav bars).
- Hiding it to track users (rejection, possible account loss).
- Over-tinting so controls become illegible.
- Prewarming everything (waste, timeouts).
- Rebuilding Safari with WKWebView just to look custom.

## Checklist
- [ ] Web links open in `SFSafariViewController`, not a bespoke browser.
- [ ] Presented modally (sheet/full-screen cover/`present`), never pushed.
- [ ] SwiftUI wrapper has a coordinator if delegate callbacks are needed.
- [ ] Tint colors are legible or left at defaults.
- [ ] URL entry fields have URL content type, keyboard, no autocapitalization, return key opens.
- [ ] `WKWebView` used only for in-page interactions that need full web access.
- [ ] Safari controller never hidden or used for tracking.
