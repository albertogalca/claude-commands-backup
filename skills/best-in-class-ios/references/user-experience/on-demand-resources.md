# On-Demand Resources

> Book 3, User Experience, pp. 641-653. Use when: keeping install size small by tagging and fetching assets (videos, tips, game levels, onboarding media) after download.

## Core idea
Download is the first user experience, so keep the binary slim. On-demand resources (ODR) let you tag assets and fetch them later from Apple's servers (or your own) rather than shipping them. Any non-executable asset (not Swift, ObjC, C, C++ code) works, including whole asset catalogs. Assets are transient: once fetched they live until the system purges them, so save them yourself if you need them permanently.

## Guidance
### Workflow
1. Create tags in Xcode (project settings, Resource Tags, "+").
2. Assign tags to assets (Attributes Inspector, "On Demand Resource Tags").
3. Fetch by tag with `NSBundleResourceRequest`.

### Tag types
- Initial Install: downloaded with the app (counts to download size). Use for assets needed at first run that can be purged later, such as onboarding media.
- Prefetch Tag Order: starts downloading after install, in the order you specify.
- Only On Demand: fetched manually only.

### Tips
- Put a set of images/media in one asset catalog and tag the catalog once; asset catalogs also get App Slicing (device-specific variants only).
- Limits: each tag at most 512 MB after slicing; total ODR storage at most 20 GB.
- `loadingPriority` is a double 0.0 to 1.0, default 0.5; `NSBundleResourceRequestLoadingPriorityUrgent` is 1.0.
- `progress` is a `Progress`: use for a download indicator.
- Preservation priority: `Bundle.main.setPreservationPriority(1.0, forTags:)` (0 to 1); higher priority is purged later. Does nothing if all tags have equal priority.
- Think of `NSBundleResourceRequest` as an informer: it tells you the resource is there, then you access it as if bundled.

## APIs and code
```swift
func fetch(tag: String) async throws -> UIImage {
    let request = NSBundleResourceRequest(tags: [tag])
    if await request.conditionallyBeginAccessingResources() {
        return imageFromCatalog()           // already local
    }
    request.loadingPriority = NSBundleResourceRequestLoadingPriorityUrgent
    try await request.beginAccessingResources()
    // ... use the asset, then:
    request.endAccessingResources()
    return imageFromCatalog()
}
private func imageFromCatalog() -> UIImage { UIImage(named: "DemoImage") ?? UIImage() }
```
Progress:
```swift
let sub = request.progress.publisher(for: \.fractionCompleted).sink { _ in /* update UI */ }
```
Note: the book's sample calls `endAccessingResources()` immediately after the fetch; keep the request (and do not end it) as long as you need the resources to stay available.

Errors to handle: `NSBundleOnDemandResourceExceededMaximumSizeError` (over the size limits), `NSBundleOnDemandResourceInvalidTagError` (typo or missing tag), `NSBundleOnDemandResourceOutOfSpaceError` (device full), plus no-network errors. Xcode has a built-in ODR state debugger.

## Pitfalls
- Assuming fetched assets persist; they can be purged and must be refetched.
- Missing error handling (the book's sample is not resilient).
- Misspelled tag names.
- Setting up many tags when one asset catalog tag would do.

## Checklist
- [ ] Non-essential, later-used assets (videos, tips, later levels) are tagged ODR, not bundled.
- [ ] Assets grouped in asset catalogs with one tag each.
- [ ] Tag type fits the need (initial install, prefetch, only on demand).
- [ ] Fetch handles the three ODR errors and offline.
- [ ] No UI blocked on the fetch; progress shown if long.
- [ ] Assets needed permanently are copied out; purge priority set for important tags.
- [ ] Tag size under 512 MB, total under 20 GB.
