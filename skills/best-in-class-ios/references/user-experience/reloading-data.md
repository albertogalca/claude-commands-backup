# Reloading Data

> Book 3, User Experience, pp. 856-877. Use when: loading or refreshing lists, animating inserts/removals, diffable data sources, empty states (`ContentUnavailableView`), or deciding when not to animate.

## Core idea
Loading and reloading data is one of the most important UX interactions in any app. Data "blinking" into place feels rushed or non-native. Showing a loading indicator is better; showing one and then animating the content in is best. The animation only needs to convey a context switch: a brief opacity fade is usually enough.

## Guidance

### The ladder
| Experience | Loading indicator | Animated change |
|---|---|---|
| Bad | no | no |
| Better | yes | no |
| Best | yes | yes |

- Loading steps: begin, convey loading, show data (animated).
- Animate adds/removals to existing data too; people can see where the new row landed. Un-animated "blink reloads" are a last resort or prototyping tool.
- Reload animations are seen many times; if over the top they become annoying.

### When not to animate
- Initial loads or data you can have ready before the UI shows (e.g. locally cached data). Show it immediately; the faster people reach content the better. Cached data on foreground should always beat an animation.
- Wholesale hierarchy changes (a one-row view swapping to several rows plus a new section). Animation feels slower; just swap. Small changes (showing a login button) can animate.

### Empty states
- Purpose: hint at what will appear, and give a clear call to action. Show for: no data returned, network error, call to action warranted.
- Prefer system views: `ContentUnavailableView` (SwiftUI) and `UIContentUnavailableConfiguration` (UIKit). Use `.search` variants for search; they are localized and append the search text.
- For custom empty views in SwiftUI, prefer `.overlay { if data.isEmpty { emptyView } }` over ZStack or if/else: it states a clear purpose and centers inside greedy `List`/`ScrollView`.
- Voice: like reactions and exploding hearts are reloads with personality; fine if not annoying after hundreds of uses.

## APIs and code

SwiftUI: animate any mutation of displayed data.
```swift
List(foods) { Text($0.name) }
    .animation(.default, value: foods)        // implicit: one place, less to forget

withAnimation { foods.append(newFood) }       // explicit: more control, must be used at every mutation
```

Transitions for rows outside `List` (List overrides them):
```swift
ForEach(games) { game in VideoGameCell(game: game)
    .transition(.asymmetric(insertion: .slide, removal: .opacity.combined(with: .scale))) }
```

UIKit: diffable data source does the diffing; just apply a new snapshot each time.
```swift
var snap = datasource.snapshot()
snap.appendSections([0]); snap.appendItems(places)
datasource.apply(snap, animatingDifferences: true)
```
- It diffs old vs new snapshots, animating only differences (index-out-of-bounds crashes are mostly a thing of the past). Use `animatingDifferences: false` for initial loads.

Empty states:
```swift
.overlay {
  if names.isEmpty {
    ContentUnavailableView {
        Label("No Favorites", systemImage: "star")
    } description: { Text("When you favorite items, they'll show up here.") }
    actions: { Button("Add a Favorite") { showAdd = true } }
    .transition(.blurReplace())
  }
}
ContentUnavailableView.search(text: query)
```
UIKit:
```swift
contentUnavailableConfiguration = UIContentUnavailableConfiguration.loading()
override func updateContentUnavailableConfiguration(using state: UIContentUnavailableConfigurationState) {
    var cfg: UIContentUnavailableConfiguration? = nil
    if isEmpty { cfg = .empty(); cfg?.image = UIImage(systemName: "scribble.variable"); cfg?.text = "Create a Drawing" }
    contentUnavailableConfiguration = cfg
}
```
Older UIKit approach: after `apply`, check `datasource.snapshot().itemIdentifiers.isEmpty` and add or remove a custom empty view.

## Pitfalls
- Instant, unanimated reloads; loading indicator with a hard cut to content.
- Animating cached or pre-available data into view.
- Animating drastic hierarchy swaps.
- Forgetting that `.transition` is overridden inside `List`.
- Using explicit `withAnimation` in some mutation paths and forgetting others.

## Checklist
- [ ] Network-backed lists show a loading state and animate content in.
- [ ] Inserts and removals are animated (`.animation(_:value:)`, `withAnimation`, or diffable `animatingDifferences`).
- [ ] Cached or immediately available data appears without animation.
- [ ] Large structural changes swap without animation.
- [ ] Empty, error and search-empty states use `ContentUnavailableView`/`UIContentUnavailableConfiguration` with a call to action.
- [ ] Reload animations are short and fade-based.
- [ ] Diffable snapshots are rebuilt and applied rather than hand-managing index paths.
