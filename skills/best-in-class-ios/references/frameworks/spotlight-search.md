# Spotlight Search

> Book 4, iOS Technologies and Frameworks, pp. 1325-1337. Use when: making app content searchable in Spotlight, linking Core Spotlight items with NSUserActivity, handling taps from search, or keeping the index in sync.

## Core idea
Spotlight is the primary way people search content on iOS and keeps getting smarter. By supplying your app's data to the on-device index you let people find it without opening the app; the same metadata also helps Safari search results, Siri, Handoff and Reminders. There are two stores: the on-device index (private, never synced or shared) and Apple's server-side index (public content tied to your website; requires user activity). The chapter focuses on the on-device index.

## Guidance
- Two APIs get content in: Core Spotlight (`CSSearchableItem` / `CSSearchableIndex`) and `NSUserActivity`. Both take metadata via `CSSearchableItemAttributeSet`. In most cases use both.
- Core Spotlight: index anything at any point in the app's lifecycle. Local only.
- User activity: normally indexed only after the user views something; geared to navigating back to content; more powerful (weights results, markup of web content, Siri Suggestions); the only route to Apple's public server index.
- Using both: set `attributeSet.relatedUniqueIdentifier` to the searchable item's `uniqueIdentifier`. Spotlight then uses the Core Spotlight entry for display and the activity for Siri Suggestions, and the system boosts your search weight.
- Always set `displayName` on the attribute set: omitting it can make the item silently not appear.
- `uniqueIdentifier` identifies the content; `domainIdentifier` groups app-specific categories (e.g. an album) so you can delete by domain.
- Content type: use your own UTType if you have one, otherwise `.content` for generic user content.
- Thumbnails: default is the app icon. Provide `thumbnailURL` or `thumbnailData`, and `darkThumbnailURL` for dark mode; reuse custom thumbnails you already have.
- Keep the index in lockstep with app state: delete or reindex when items are renamed, deleted or changed.
- Debug: Settings > Developer > "Corespotlight Testing" to reindex quickly (simulator or device).
- Continue the search in-app (like Maps): add Info.plist `CoreSpotlightContinuation` = true; the app receives an activity of type `CSQueryContinuationActionType` with the term in `userInfo[CSSearchQueryString]`.

## APIs and code
Core Spotlight:
```swift
let attrs = CSSearchableItemAttributeSet(contentType: .content)
attrs.title = "..."
attrs.displayName = "..."              // always set
attrs.contentDescription = "..."
attrs.relatedUniqueIdentifier = id
let item = CSSearchableItem(uniqueIdentifier: id, domainIdentifier: "com.example.chapters", attributeSet: attrs)
try await CSSearchableIndex.default().indexSearchableItems([item])
// removal
try await CSSearchableIndex.default().deleteSearchableItems(withIdentifiers: [id])
```
User activity:
```swift
let activity = NSUserActivity(activityType: "com.example.viewChapter")  // also in NSUserActivityTypes
activity.title = title
activity.userInfo = ["id": id]
activity.persistentIdentifier = id
activity.isEligibleForSearch = true
activity.isEligibleForPrediction = true
activity.keywords = [title]
activity.contentAttributeSet = attrs     // same attribute set as the searchable item
// UIKit: viewController.userActivity = activity   SwiftUI/no VC: activity.becomeCurrent()
```
Handling a tap from Spotlight:
```swift
// UIKit scene delegate
func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
    if userActivity.activityType == CSSearchableItemActionType { /* from Core Spotlight; id in userInfo[CSSearchableItemActivityIdentifier] */ }
    else { /* your own activity type */ }
}
// SwiftUI
RootView().onContinueUserActivity(CSSearchableItemActionType) { activity in ... }
```
Query continuation:
```swift
if userActivity.activityType == CSQueryContinuationActionType,
   let term = userActivity.userInfo?[CSSearchQueryString] as? String { /* show search UI */ }
```
Thumbnails: `attributeSet.thumbnailURL`, `.thumbnailData = image.pngData()`, `.darkThumbnailURL`.

## Pitfalls
- Missing `displayName`: item may never show.
- Stale index after rename/delete.
- Expecting user activity alone to index content the user has never opened.
- Expecting Core Spotlight alone to produce public (server-side) search results.
- Not handling `CSSearchableItemActionType` so taps land on the home screen.
- Not linking the two APIs via `relatedUniqueIdentifier`, losing the search-weight boost.

## Checklist
- [ ] Searchable content indexed with `CSSearchableIndex` and rich attribute sets (title, displayName, description, thumbnail).
- [ ] `NSUserActivity` set for viewed content with `isEligibleForSearch`/`Prediction`, linked through `relatedUniqueIdentifier`.
- [ ] Tap handling implemented for `CSSearchableItemActionType` (scene delegate or `onContinueUserActivity`).
- [ ] Index updated or pruned when data changes.
- [ ] Dark-mode thumbnails supplied where custom thumbnails exist.
- [ ] Domain identifiers chosen so groups can be removed.
- [ ] In-app search continuation wired if the app has its own search.
- [ ] Verified via Developer > Corespotlight Testing.
