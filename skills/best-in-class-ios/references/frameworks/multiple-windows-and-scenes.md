# Multiple Windows and Scenes

> Book 4, iOS Technologies and Frameworks, pp. 1205-1222. Use when: adding multi-window support to an iPad app, wiring scene delegates or SwiftUI WindowGroups, opening a detail in a new window, or reviewing architecture for multitasking safety.

## Core idea
Multiple windows arrived in iOS 13 and matter more every year (Stage Manager, visionOS). Any iPadOS app should support them unless it is highly specialized (the author cites a medical app that needs the whole screen for 3D anatomy). Think in macOS terms, not iPhone terms: each window is independent, state may or may not be shared, and the architecture must tolerate that.

## Guidance

### What to ask of your app
- Does it resize correctly in Stage Manager and all multitasking modes?
- Is data and state reflected accurately across every open window?
- Do power flows exist: drag and drop between windows, context menus that open new windows?
- Can specialized windows (e.g. editing one photo) open independently?

### Multitasking modes to expect
- Stage Manager (free-form, resizable windows), Slide Over, Split View (adjustable divider), Picture in Picture (video only). They can combine, e.g. Split View plus Slide Over.
- Windows play roles: a primary window (can reach anywhere in the app) and optional auxiliary windows (one specific task).
- Presentation styles you can suggest: Prominent (modal-like, dims surroundings, focused flow, e.g. Quick Look), Standard (side-by-side, fully interactive), Automatic (system decides).

### Tips
- Do not branch on `UIDevice.current.userInterfaceIdiom == .pad`. An iPad window can be as small as a phone. Build adaptive views instead: Auto Layout in UIKit (avoid hard frames), `ViewThatFits` and size classes in SwiftUI.
- React to data changes instantly. If the user deletes in one window the item that another window shows, respond (the author prefers an alert with an option to restore; closing the view is also fine). Observe models via Combine or similar.
- Be careful with singletons. Per-window state (e.g. a `selectedUserProfileID` on a shared store) breaks two-window scenarios such as being signed in as different accounts. Singletons are fine for things every window must honor, like accessibility settings.
- Offer "Open in New Window" in context menus, as Apple's apps do.
- Pass an identifier (not the whole model) to a new window and let the consumer fetch the model. Make the identifier `Hashable` and `Codable` for state restoration.
- Allow drag and drop on controls holding user-editable data (profile photo, text, URLs). Drag and Drop chapter has details.
- Pinch-out on a collection view item can open a window in the prominent style.

## APIs and code

### UIKit
Info.plist: `UIApplicationSceneManifest` with `UIApplicationSupportsMultipleScenes` = YES. Register custom activity types under `NSUserActivityTypes`.

```swift
// AppDelegate
func application(_ application: UIApplication,
                 configurationForConnecting connectingSceneSession: UISceneSession,
                 options: UIScene.ConnectionOptions) -> UISceneConfiguration {
    let config = UISceneConfiguration(name: "Default Configuration",
                                      sessionRole: connectingSceneSession.role)
    config.delegateClass = SceneDelegate.classForCoder()
    return config
}

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = RootViewController()
        window?.makeKeyAndVisible()
        if let activity = session.stateRestorationActivity { /* restore */ }
    }
}
```
`UIScene.ConnectionOptions` carries `userActivities` and `urlContexts`: use them to configure the scene differently or restore state. The app delegate now manages scenes; scene delegate handles things like opening URLs.

Open a new window programmatically:
```swift
let activity = NSUserActivity(activityType: "com.example.openWindow")
activity.userInfo = ["id": model.id]           // app-specific data
let options = UIWindowScene.ActivationRequestOptions()
options.placement = nil                         // let UIKit decide
let req = UISceneSessionActivationRequest(role: .windowApplication,
                                          userActivity: activity, options: options)
UIApplication.shared.activateSceneSession(for: req) { error in print(error) }
```
Pinch to open: `collectionView(_:sceneActivationConfigurationForItemAt:point:)`, or install `UIWindowScene.ActivationInteraction` on any view. `QLPreviewSceneActivationConfiguration` is the Quick Look example of prominent style.

### SwiftUI
An app is App + Scene + View. Scene types: `WindowGroup` (multi-window default), `Window` (single unique window, e.g. game or global state), `DocumentGroup`, `Settings`, `MenuBarExtra` (macOS). They compose.
```swift
@main struct MyApp: App {
    var body: some Scene {
        WindowGroup { ContentView() }
        Window("Editing", id: "editingWindow") { EditingView() }
        WindowGroup("Recipe Detail", for: Recipe.ID.self) { $recipeID in
            RecipeView(id: recipeID)
        }
    }
}

struct OpenRecipeWindowButton: View {
    let recipe: Recipe
    @Environment(\.openWindow) private var openWindow
    var body: some View {
        Button("Open \(recipe.name) in New Window") { openWindow(value: recipe.id) }
    }
}
```
The value type passed to `openWindow(value:)` must match the `for:` type of a declared `WindowGroup`; each unique value gets its own window (hence `Hashable`). `@Environment(\.supportsMultipleWindows)` tells you if the platform/app supports it. macOS only: `\.newDocument`, `\.openDocument`.

## Pitfalls
- Missing `UIApplicationSupportsMultipleScenes` or unregistered `NSUserActivityTypes` entry: new windows will not spawn.
- Idiom checks for layout decisions.
- Singletons holding per-window state.
- Passing whole models to new windows instead of identifiers.
- Not handling the underlying data vanishing while a window shows it.

## Checklist
- [ ] Info.plist has `UIApplicationSceneManifest` with multiple scenes enabled.
- [ ] Scene configuration and `UIWindowSceneDelegate` (or SwiftUI `WindowGroup`) exist.
- [ ] Layout adapts to any window size; no `userInterfaceIdiom` layout branching.
- [ ] Detail items offer "Open in New Window" via `openWindow(value:)` or scene activation.
- [ ] Window values are identifiers, `Hashable` and `Codable`.
- [ ] Per-window state is not in a singleton.
- [ ] Deleting data in one window is handled gracefully in another.
- [ ] Editable controls accept drops.
- [ ] State restoration via `stateRestorationActivity` / `connectionOptions` is handled.

- Related chapters: Drag and Drop; Quick Look (Book 3).
