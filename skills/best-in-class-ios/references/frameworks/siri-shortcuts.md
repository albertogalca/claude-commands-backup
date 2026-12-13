# Siri Shortcuts (App Intents)

> Book 4, iOS Technologies and Frameworks, pp. 1291-1308. Use when: exposing app actions to Siri, Shortcuts, Spotlight, widgets and the Action button via the App Intents framework, or deciding what deserves to be an App Shortcut.

## Core idea
Apple says the future of automation on its platforms is Shortcuts. Your app offers small, self-contained actions (App Shortcuts) that work across iOS, iPadOS, macOS, watchOS, HomePod and AirPods as soon as the app is installed, and users can chain them in the Shortcuts app, run them from Siri suggestions, Spotlight, widgets, the Action button and more. The book teaches only the modern App Intents framework (iOS 16+), designed with progressive disclosure: little code for simple cases. Use it as the single entry point for common app logic.

## Guidance

### When SiriKit is still needed
SiriKit predefined intents are still the only route for specialized domains: media (playlists, search), messaging, payments, car commands (CarPlay), lists and notes, workouts, VoIP calls. Everything else: App Intents.

### Designing shortcuts
- Hard limit of 10 App Shortcuts per app.
- Apple's test for each: self-contained and able to run in isolation; achievable without opening the app; efficient, easy, uncomplicated.
- Keep intents single-responsibility: the same intent gets reused in widgets, Live Activities, Siri and the app.
- Order matters: the order in `appShortcuts` is mirrored in Spotlight and the Shortcuts app. Put a new shortcut first; leave more relevant existing ones in front.
- Pick the tile color from Apple's `ShortcutTileColor` enum (red, orange, tangerine, yellow, lime, teal, lightBlue, blue, navy, grape, purple, pink, grayBlue, grayGreen, grayBrown); custom colors are not allowed. SF Symbol name supplies the icon.
- Hide intents that make no sense outside one place (e.g. a widget-only toggle) with `static var isDiscoverable: Bool = false`.

### Architecture
- Put models, API utilities and data-fetching code in a shared framework or Swift package; intents run in several targets (app, widget extension) and interactive widgets run intents.
- Make intents the one code path for common actions (DRY): `Button(intent:)` can run the same intent from the main app and from a widget.
- Share app objects with intents via `AppDependencyManager`. If intents are also used in a widget extension, register the dependencies in the `WidgetBundle` too.

### Surfacing shortcuts
- `SiriTipView(intent:isVisible:)` (SwiftUI) / `SiriTipUIView` (UIKit): adaptive tip that dismisses itself.
- `ShortcutsLink()` (SwiftUI) / `ShortcutsUIButton` (UIKit): link to all your actions in the Shortcuts app.
- Users can also say "Siri, what can I do here?" inside the app to list your shortcuts.

## APIs and code
Three responsibilities of an `AppIntent`: title/description, parameters, `perform()`.
```swift
struct SayPhraseIntent: AppIntent {
    static var title: LocalizedStringResource = "Say a phrase."
    static var description = IntentDescription("Repeats a phrase you type in.")

    @Parameter(title: "Phrase") var phrase: String?

    init() { self.phrase = nil }                   // required default init
    init(phrase: String) { self.phrase = phrase }  // and one for the parameters

    func perform() async throws -> some ProvidesDialog {
        guard let phrase else { throw $phrase.needsValueError("What phrase do you want to say?") }
        return .result(dialog: IntentDialog(stringLiteral: phrase))
    }
}

struct IntentProvider: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {   // result builder
        AppShortcut(intent: SayPhraseIntent(),
                    phrases: ["Say a Phrase in \(.applicationName)."],
                    shortTitle: "Speak Phrase",
                    systemImageName: "speaker.wave.2.fill")
    }
    static var shortcutTileColor: ShortcutTileColor { .lightBlue }
}
```
You never instantiate the provider; the system finds the conforming type.

`@Parameter` supports: Bool, Int, Double, String, Duration, Date, Decimal, Measurement, URL, arrays and sets, `IntentPerson`, `IntentFile`, enums conforming to `AppEnum` (static values known at build time), and your own types conforming to `AppEntity`.

Return types: `perform()` must return `some IntentResult` composed with what you provide:
```swift
func perform() async throws -> some IntentResult & ReturnsValue<Int> & ProvidesDialog {
    .result(value: total, dialog: "The sum is \(total)")
}
```
Missing `IntentResult` still compiles but `perform()` never runs.

Parameter resolution: throw `$param.needsValueError("prompt")` to ask for a missing optional value (also used for disambiguation).

Dependencies:
```swift
AppDependencyManager.shared.add(dependency: myDataManager)   // at app init
struct MyIntent: AppIntent { @Dependency private var dao: DataAccessObject }  // also in EntityQuery
```
Run an intent from UI: `Button(intent: SayPhraseIntent(phrase: phrase)) { Text("Speak Phrase") }`.

Debugging: open the Shortcuts app on the simulator, add your intent to a shortcut, run it, and set breakpoints in `perform()` with LLDB.

## Pitfalls
- Omitting `IntentResult` from the return type: compiles, never runs.
- Missing the empty `init()` or the parameter init: intent may not work in other targets or never run (the compiler cannot synthesize them).
- Exceeding 10 App Shortcuts, or exposing complex multi-step flows that need the app open.
- Forgetting to register `AppDependencyManager` dependencies in the widget bundle.
- Trying a custom tile color from the asset catalog.
- Duplicating widget/app logic instead of centralizing in an intent.

## Checklist
- [ ] Intents (not SiriKit) unless the use case is in a SiriKit-only domain.
- [ ] Every intent has title, description, `init()`, parameter init, and `perform()` returning a result including `IntentResult`.
- [ ] One `AppShortcutsProvider` with at most 10 meaningful, self-contained shortcuts, phrases using `.applicationName`.
- [ ] Shortcuts ordered deliberately; tile color and SF Symbol set.
- [ ] Shared logic lives in a framework/package used by app, widgets and intents.
- [ ] Dependencies registered with `AppDependencyManager` in all relevant targets.
- [ ] Widget-only intents marked `isDiscoverable = false`.
- [ ] `SiriTipView` and/or `ShortcutsLink` expose the shortcuts in-app.
- [ ] Verified in the Shortcuts app with a breakpoint in `perform()`.
