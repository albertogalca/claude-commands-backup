# WidgetKit

> Book 4, Frameworks, pp. 1378-1406. Use when: building or reviewing widgets (Home/Lock Screen, StandBy, watch, Mac), timelines and reload budgets, interactive widgets, Smart Stack relevance.

## Core idea
Widgets show glanceable, timely information and are expected in third-party apps. They are a WidgetKit extension target, built only in SwiftUI, rendered in a separate process from archived views, and updated through a timeline the system schedules against a budget. The framework is huge; start with a minimal widget, then expand.

## Guidance

### Mental model
- Widget views are serialized and rendered out of process, so iOS must know the data and look ahead of time. You supply a timeline of entries; the system shows them at their dates.
- Reloads draw on a daily budget that the system tunes from the last 24 hours of usage. Updates are never guaranteed. Do the fewest updates that are still useful (once a day to once a minute, depending on app).
- Reloads that do NOT count against the budget: containing app in foreground; app has an active audio or navigation session; widget performs an App Intent (button/toggle); widget performs an animation; system locale changes; Dynamic Type or Accessibility settings change.
- Reload policy at end of a timeline: `.atEnd` (new timeline after last entry), `.after(Date)`, or `.never` (app or an intent reloads it manually).
- Mapping: view = View, entry = model, provider = controller-ish.

### Setup
- New WidgetKit extension target: share data via an App Group (shared `UserDefaults(suiteName:)`), and put models in a framework or Swift package. Enable App Groups on both the app and widget targets.
- Vend multiple widgets with `WidgetBundle`.
- `StaticConfiguration` for no user options; use a dynamic (intent) configuration if the user should pick something.

### Interface
- SwiftUI only, but interactivity is limited to `Button` and `Toggle`. Lists will not work. A big red X means an unsupported view.
- iOS 17+: smooth animations and most transitions out of the box, and interactivity via App Intents (buttons run an intent, then the timeline reloads with animation).
- Use `.containerBackground(_:for: .widget)` for the background.
- Sizes: small, medium, large, extra large, accessory circular, accessory rectangular, accessory corner (watchOS only), accessory inline. Read the current one with `@Environment(\.widgetFamily)` and switch views per family.
- Availability: small = iPhone Home/Today/StandBy, iPad Home/Today/Lock, Mac desktop/notification. Medium, large = Home/Today on iPhone and iPad, Mac. Extra large = iPad only (plus Mac). Accessory circular/rectangular = Lock Screen (iPhone, iPad), watchOS Smart Stack and complications. Accessory corner = watchOS complications. Accessory inline = Lock Screen and watchOS complications.
- Handle states in the view: not signed in (show sign-in prompt, unless showing in the gallery preview), empty data, then switch on family.

### Approach
- Iterate: start with 3 questions: what quick useful info can I surface, should it be interactive, which sizes make sense? Ship that MVP, then add sizes, configuration, options. Extending later to StandBy etc. is cheap.
- Promote widgets in-app: a tip or callout explaining that widgets exist and how to add them (examples: Up Ahead, Buffer listing widgets with steps).
- Reload selectively: `reloadTimelines(ofKind:)` instead of `reloadAllTimelines()`; wholesale reloads can drain the budget, and then reloads may be ignored.
- Objective-C apps: WidgetCenter is Swift-only, make an `@objc` Swift shim class.
- Apple's start-up questions: per-platform feature availability, extra frameworks, appearances/sizes, content update tech, animation, interactivity (deep links, buttons, toggles), configuration, Smart Stack visibility, functional constraints.

### Smart Stack visibility (three ways)
- Donate intents (`IntentDonationManager.shared.donate(intent:)` or `intent.donate()`) when the user repeatedly uses an intent tied to a widget. Boosts rank in a Smart Stack or gets suggested if absent. Side effect: the intent also surfaces in Spotlight, Lock Screen suggestions, Siri watch face.
- `RelevantIntentManager` with `RelevantIntent(intent, widgetKind:, relevance: .date(from:to:))`: suggest a widget that will matter later (team's game 19:00-21:00).
- `TimelineEntryRelevance` on the entry: your own absolute score scale (1-10, 1-100 etc.), higher when more relevant (gameday 10, game week 5, bye week 0).

## APIs and code

Entry, provider, widget, view:
```swift
struct ChapterEntry: TimelineEntry { let date: Date; let book: Book; let chapter: BookChapter }

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> ChapterEntry { /* demo data */ }
    func getSnapshot(in context: Context, completion: @escaping (ChapterEntry) -> ()) { /* current state */ }
    func getTimeline(in context: Context, completion: @escaping (Timeline<ChapterEntry>) -> ()) {
        var entries: [ChapterEntry] = []
        for hourOffset in 0 ..< 24 {               // book's sample loops 0..<23
            let date = Calendar.current.date(byAdding: .hour, value: hourOffset, to: .now)!
            entries.append(ChapterEntry(date: date, /* data */))
        }
        completion(Timeline(entries: entries, policy: .atEnd))
    }
}

struct WidgetExample: Widget {
    let kind = "WidgetExample"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            WidgetExampleEntryView(entry: entry)
                .containerBackground(.fill.tertiary, for: .widget)
        }
        .supportedFamilies([.systemSmall])
        .configurationDisplayName("Chapter Widget")
        .description("Shows a random chapter.")
    }
}
```
- `placeholder`: shown in the gallery and when first added. `getSnapshot`: represents current state. `getTimeline`: the update mechanism.

Interactive widget (iOS 17): shared state via App Group, an `AppIntent` used from both targets, `Button(intent:)`, and `.never` policy since the intent triggers the reload:
```swift
struct ExampleIntent: AppIntent {
    static var title: LocalizedStringResource = "Increment Count"
    func perform() async throws -> some IntentResult { Counter.incrementCount(); return .result() }
}
Button(intent: ExampleIntent()) { Text("Increment Count") }
// Counter uses UserDefaults(suiteName: "<app group>"); app view refreshes on scenePhase change.
```

Reloading:
```swift
WidgetCenter.shared.reloadTimelines(ofKind: "WidgetExample")
WidgetCenter.shared.getCurrentConfigurations { result in /* .success([WidgetInfo]) */ }
WidgetCenter.shared.reloadAllTimelines()   // use sparingly
@objc class SwiftShims: NSObject { @objc class func reloadAllWidgets() { WidgetCenter.shared.reloadAllTimelines() } }
```

Relevance:
```swift
let rel = RelevantIntent(intent, widgetKind: "WidgetExample", relevance: .date(from: start, to: end))
try await RelevantIntentManager.shared.updateRelevantIntents([rel])
var relevance: TimelineEntryRelevance? { .init(score: 10) }   // on TimelineEntry
```

## Pitfalls
- Expecting guaranteed or frequent updates; over-reloading gets reloads ignored.
- Using unsupported views (lists, scrolling) and getting the red X.
- Forgetting App Groups on both targets, so the widget cannot see app data.
- Showing a sign-in or empty state incorrectly in gallery previews.
- Trying to support every size and place at once.
- Calling WidgetCenter from Objective-C without a Swift shim.
- Donating intents widely also widens where the system may surface them.

## Checklist
- [ ] Widget extension target with App Group shared by app and extension.
- [ ] Timeline entries minimal and cheap; policy chosen deliberately (`.atEnd`, `.after`, `.never`).
- [ ] `placeholder`, `getSnapshot`, `getTimeline` all implemented with sensible data.
- [ ] `containerBackground(for: .widget)` applied.
- [ ] `supportedFamilies` limited to sizes that make design sense; per-family views via `widgetFamily`.
- [ ] Interactivity only via Button/Toggle with App Intents.
- [ ] Reloads targeted by kind, triggered on real data change.
- [ ] Signed-out and empty states handled.
- [ ] In-app callout teaches users how to add the widget.
- [ ] Smart Stack relevance (donation, RelevantIntent, or entry relevance) considered.
