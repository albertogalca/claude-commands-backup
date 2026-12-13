# Scrolling Performance

> Book 3, User Experience, pp. 653-675. Use when: lists or grids hitch, images in scroll views balloon memory, or you are optimizing UITableView/UICollectionView/SwiftUI lists.

## Core idea
Smooth scrolling is arguably the most critical UX piece on iOS; even non-technical users notice hitches. Hitches come from many causes. The system runs a render loop (CFRunLoop): events, then render server, then display. At 60 Hz you have about 16.7 ms per frame; ProMotion displays at 120 Hz leave 1/120 s, about 8.33 ms. A frame that is ready late is a hitch. UI frameworks must run on the main thread.

## Guidance
### Do not block the main queue
- Offload network, file I/O and other hands-off work to a background queue, then update UI on main.
- Do not do this by default: concurrency is easy to get wrong. Apply it in response to measured bottlenecks.
- Pick a Quality of Service: `.userInteractive` (highest, directly updating UI), `.userInitiated` (needed work, not directly UI), `.default`, `.utility` (long work, user not tracking), `.background` (cleanup).

### Collection and table views
- Use prefetching: `UICollectionViewDataSourcePrefetching` set on `prefetchDataSource`, implement `collectionView(_:prefetchItemsAt:)`, cache results for cells, and implement `collectionView(_:cancelPrefetchingForItemsAt:)`. Table views have the equivalent API.
- Understand cell reuse: cells go into a reuse pool, not repeatedly allocated. Preparation phase (handed model, sizes itself) versus display phase (visible, work must be done). Prefetching lets you finish before display.
- If SwiftUI scrolling cannot hit the target, consider wrapping a collection/table view; their imperative nature lets you tune every phase.

### SwiftUI
- First stop: swap `VStack`/`HStack` in a `ScrollView` for `LazyVStack`/`LazyHStack` (create views only when needed). Then reduce view updates and use the SwiftUI Instruments templates (body invocation sources, slow frames).
- Avoid expensive computed properties on models used in `body` (for example a `hasImages` property that downloads/decodes images); they get re-evaluated repeatedly. Refactor so the work happens once. The author avoids costly computed properties generally.

### Text
- Text measurement is hierarchical and costly, more so for dense scripts (Korean, Chinese, Tajik). Do not put a huge body (an entire ebook) in one text view; split text into smaller pieces.

### Layout (UIKit)
- Auto Layout is generally slower than manual frames, but much improved (iOS 12 made many scenarios O(n) instead of O(n^2)). Start with Auto Layout; move to manual only when Instruments proves the solver is a noticeable cost.
- Manual layout: set frames, use `autoresizingMask` (for example `[.flexibleWidth, .flexibleHeight]`), recompute in `viewWillLayoutSubviews`.
- Cache computed cell heights (for fixed width, dynamic text) and return them from `heightForRowAt` or layout APIs. Use `boundingRect(with:options:attributes:context:)` with `.usesLineFragmentOrigin` to compute text height.

### Opaque backgrounds
- Opaque views are cheaper than transparent ones (no blending). Do not set cell `contentView.backgroundColor = .clear`; set the container's actual color. Verify with Simulator Debug, Color Blended Layers: red is blended, green is good; aim for mostly green.

### Image decoding
- Memory cost comes from pixel dimensions, not file size or view size: 1718 x 2048 px at 4 bytes per pixel is about 13.4 MB even if the file is 266 KB and the image view is 200 pt. Pipeline: load, decode (uncompressed, big), render; iOS keeps the decoded buffer.
- Fix: downsample to the display size with `preparingThumbnail(of:)` or ImageIO thumbnails. Asset catalog images are generally optimized for you. Cache images like heights.

### Tooling
- Instruments "Animation Hitches" template: hitch track with duration, preceding code and type (commit phase vs GPU); select a range and read the call tree.

## APIs and code
```swift
func collectionView(_ cv: UICollectionView, prefetchItemsAt indexPaths: [IndexPath]) { /* start async loads, cache */ }
func collectionView(_ cv: UICollectionView, cancelPrefetchingForItemsAt indexPaths: [IndexPath]) { }

ScrollView { LazyVStack { ForEach(model, id: \.identifier) { SomeView(data: $0) } } }

let thumb = UIImage(named: "MyImage")?.preparingThumbnail(of: CGSize(width: 200, height: 200))
```
ImageIO downsample:
```swift
func downsampleImage(at url: URL, maxSize: CGFloat) -> UIImage? {
    let src = CGImageSourceCreateWithURL(url as CFURL, [kCGImageSourceShouldCache: false] as CFDictionary)!
    let opts = [kCGImageSourceCreateThumbnailFromImageAlways: true,
                kCGImageSourceThumbnailMaxPixelSize: maxSize,
                kCGImageSourceShouldCacheImmediately: true,
                kCGImageSourceCreateThumbnailWithTransform: true] as CFDictionary
    return CGImageSourceCreateThumbnailAtIndex(src, 0, opts).map(UIImage.init(cgImage:))
}
```
Height cache pattern: in `heightForRowAt`, return `cachedHeight[indexPath.row]` if present, else compute and store.

## Pitfalls
- Decoding full-size images for small views, hundreds of times in a list.
- Heavy computed properties read from `body`.
- Transparent cell backgrounds causing blending.
- Reflexively adding threads before measuring.
- Unbounded text in a single text view.
- Eager `VStack` with thousands of rows.

## Checklist
- [ ] No main-thread network, file I/O or decoding in scroll paths.
- [ ] Prefetch (and cancel) implemented for remote content in lists.
- [ ] SwiftUI long lists use Lazy stacks (or a wrapped collection view).
- [ ] Images downsampled to display size and cached; asset catalogs used where possible.
- [ ] Cell heights cached; layout cost measured before going manual.
- [ ] Cells and views opaque; Color Blended Layers mostly green.
- [ ] Animation Hitches and SwiftUI instruments run on 120 Hz hardware.
- [ ] Large text chunked.
