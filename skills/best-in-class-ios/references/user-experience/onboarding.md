# Onboarding

> Book 3, User Experience, pp. 612-627. Use when: designing, building or reviewing first-run flows, welcome screens, feature tours and sign-up gating.

## Core idea
Onboarding is the first experience in nearly every app and is easy to get wrong. It should be insanely quick, informative and cheerful, not annoying and intrusive. Contextualize it to your app: some apps need a little more, some a little less, but the three goals below always apply.

## Guidance
### Three goals
- Show just enough: no terms and conditions modal, sign-up badgering or huge feature carousel. Show the app's value or critical info, then get out of the way.
- Be quick: no loading indicators sitting longer than a few seconds, and always a clear, fast way out. Multi-device users should not see it again on every reinstall.
- Be happy: aim for a smile; use the app's voice to be delightful, without forced jokes.

### Patterns that work (each reinforces the three goals)
- Apple's "rule of three": three value adds, one or two sentences each, one clear button at the bottom (usually dismiss). Humans parse and remember lists of three; with four or more the items dilute each other.
- "Show, don't tell" (Craft Docs): drop users in with demo documents and guides available at their own pace. Good for broad-use apps with a knowledgeable audience.
- "Show and tell" (Things 3): a short interactive walkthrough teaching key actions, skippable, with a how-to project always available later. Riskier: can annoy right away.

### Harder than it looks
- Even the simplest rule-of-three screen must handle rotation, launching in landscape, and maximum Dynamic Type. Make it scroll, respond to accessibility settings and different view sizes.

### Tips
- Provide a way out: always a skip button. Forcing people is like an early ratings prompt, a quick way to a bad review. People want control.
- Make it repeatable: many people download to evaluate, so put a way to revisit onboarding in settings (Things 3 offers "restore demo project").
- Show only to fresh installs: track a flag in UserDefaults.
- Load critical assets in the background; never make people wait on a download. Better, rethink and show video/media where users can access it at their own pace (settings). On-demand resources can fetch them.
- Reinstall or new device: skip onboarding if possible. If using CloudKit, sync the flag with `NSUbiquitousKeyValueStore`. Not foolproof (may not have synced at launch), which is another reason onboarding must be skippable. Can track per-step progress the same way.
- Legalities: if T&Cs must appear, show them unobtrusively (Apple Translate puts them in secondary color at the bottom).
- Defer login if you can: let people try the app before a sign-up wall; they are more likely to try and subscribe.

## APIs and code
```swift
struct Store {
    static let OnboardingDefaultsKey = "hasViewedOnboarding"
    var didViewOnboarding: Bool { UserDefaults().bool(forKey: Store.OnboardingDefaultsKey) }
    func markOnboardingViewed() { UserDefaults().set(true, forKey: Store.OnboardingDefaultsKey) }
}
```
UIKit: pick the root in the scene delegate.
```swift
func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
           options connectionOptions: UIScene.ConnectionOptions) {
    guard let windowScene = scene as? UIWindowScene else { return }
    window = UIWindow(windowScene: windowScene)
    window?.rootViewController = Store().didViewOnboarding
        ? MainViewController() : OnboardingViewController()
    window?.makeKeyAndVisible()
}
```
SwiftUI: `@AppStorage("hasViewedOnboarding") var hasViewedOnboarding = false` and switch between `ContentView()` and `OnboardingView()` in the `WindowGroup`. (Book's sample puts the property in a store object; an `@AppStorage` directly in the `App`/view works the same.)

Cross-device sync: `NSUbiquitousKeyValueStore.default.set(true, forKey: "HasViewedOnboarding")`.

## Pitfalls
- No skip button, or onboarding that cannot be reopened.
- Modal T&Cs, sign-up walls or big carousels up front.
- Spinners or downloads blocking the first screen.
- Fixed-size layouts that break in landscape or at large Dynamic Type.
- Assuming the iCloud flag has synced by first launch.
- Four-plus bullet "features" that dilute each other.

## Checklist
- [ ] Onboarding shows at most about three value points, or a show-don't-tell / short interactive tour.
- [ ] Visible skip/exit, reachable in one tap.
- [ ] Re-accessible later (settings).
- [ ] Shown once per fresh install via UserDefaults/AppStorage flag; synced via NSUbiquitousKeyValueStore where it makes sense.
- [ ] No blocking network or media download.
- [ ] Works in landscape and at max Dynamic Type; scrolls.
- [ ] Legal text unobtrusive; login deferred when feasible.
- [ ] Copy has the app's voice.
