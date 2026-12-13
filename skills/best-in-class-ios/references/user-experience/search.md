# Search

> Book 3, User Experience, pp. 706-722. Use when: adding or reviewing search UI, suggestions, scopes, filters and empty/feedback states in UIKit or SwiftUI.

## Core idea
Almost every app benefits from search, and people want to find things quickly. iOS has a well-defined search experience: follow its conventions unless you have a compelling reason, and make search obvious, quick and accessible. You can still suggest common data upfront to make it efficient.

## Guidance
### Where to put search
- Navigation bar (most common, best system support; default choice).
- Dedicated tab bar item (App Store) for near-immediate access.
- Bottom sheet (Maps) for immersive interfaces with no top nav or tab bar.
- Three rules: make it obvious (common patterns, copy, icons), make it quick (present the search UI right away even if data is still loading), make it accessible (always visible; not buried in a menu or settings unless it searches only that content).
- By default the search bar hides until scroll; `navigationItem.hidesSearchBarWhenScrolling = false` shows it always. VoiceOver may miss a hidden bar, so test and show it by default when `UIAccessibility.isVoiceOverRunning`.

### Components
- Search input: `UISearchBar` with `UISearchController` (UIKit); `.searchable(text:)` in SwiftUI (placement from where you apply it and the environment).
- Trailing buttons: always include at least the clear button (faster than selecting and deleting text); a bookmark button also exists.
- Scope bar (`UISegmentedControl` under the bar, like Mail): for known categories; more than three options means filtering has outgrown it.
- Search controller: you choose whether to show a results controller (`searchController.showsSearchResultsController = true`) or filter existing data in place. In SwiftUI it is implicit from view structure; you drive results and suggestions.

### Tips
- UIKit search tokens combine multiple criteria (Photos: year + location), simpler than long queries.
- Hint at common data when search is tapped (recent links, contacts as in Messages); users may skip typing entirely.
- Empty data view: when nothing is searched or no results, use the middle of the screen (no system support, a bit tricky to implement; also useful for first-run lists, e.g. "Create Your First Post"). See the Reloading Data chapter.
- Feedback: whether searching as you type or on submit, show progress (spinner) for remote results; if it takes over about 4 to 5 seconds, update the message. Use helpful placeholder text ("Find bookings, flights and more...", not "Search...").
- Filtering: if the scope bar is too limiting, add a filter button. About four to five options fit a context menu (can nest menus); more involved needs a sheet or modal.
- Custom search: acceptable if it reinforces conventions (search button opens search, text field narrows). Things 3 uses a gesture to open a card-style search. In UIKit the search bar's text field is public (`searchTextField`) to customize fonts, colors, padding.

## APIs and code
```swift
// SwiftUI
List(places) { Text($0.name) }
    .searchable(text: $searchTerm) {
        ForEach(suggestions) { s in
            Label(s.name, systemImage: "globe.americas.fill").searchCompletion(s.name)
        }
    }

// UIKit
navigationItem.hidesSearchBarWhenScrolling = false
searchController.showsSearchResultsController = true
```

## Pitfalls
- Hiding search in menus or settings.
- No feedback during slow remote search (looks frozen).
- Generic "Search..." placeholder.
- Scope bars with more than three segments.
- A hidden search bar that VoiceOver users cannot find.
- Over-clever custom search that breaks conventions.

## Checklist
- [ ] Search placed in nav bar, tab bar or bottom sheet using standard patterns.
- [ ] Search UI appears immediately; results stream in.
- [ ] Clear button present; placeholder is specific.
- [ ] Hidden search bar shown when VoiceOver is running.
- [ ] Suggestions or recents shown when search activates.
- [ ] Empty and no-results states handled with helpful copy.
- [ ] Progress shown for network searches, with update after about 5 seconds.
- [ ] Scope bar has three or fewer options; richer filters use a menu or sheet.
