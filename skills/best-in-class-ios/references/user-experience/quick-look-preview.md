# Quick Look Preview

> Book 3, User Experience, pp. 675-688. Use when: opening files your app does not natively support, or replacing a hand-built image/document viewer with the system previewer.

## Core idea
Quick Look (since iOS 4) lets your app present, and potentially edit, files of many types, including ones from other apps (Keynote, Numbers, USDZ AR models). Tapping a file and getting nothing or an error is a bad experience; Quick Look gives the "it just works" feel. It also supports previewing your own custom file formats and custom thumbnails (not covered in depth; use `QLPreviewingController`). This chapter focuses on previewing.

## Guidance
### Core pieces
- `QLPreviewController` presents like any view controller (present or push).
- Data comes from `QLPreviewControllerDataSource` (UIKit) plus `QLPreviewItem` values. `NSURL` already conforms, so file URLs are the simplest items. SwiftUI takes plain `URL`s. Quick Look picks the display from each file's UTType.
- `QLPreviewControllerDelegate`: strongly recommended. `previewController(_:transitionViewFor:)` returns the source view so you get the zoom transition like Photos/Messages.

### Tips
- Use Quick Look's image viewer instead of building your own: pinch zoom, double-tap scale, and the zooming transition come free.
- Know the limits: lightweight viewing and editing only. For overlays, custom controls or video playback controls, use the proper frameworks (such as `AVPlayer` for video).
- Titles: default title is the URL; to set one, create a class conforming to `QLPreviewItem` with `previewItemURL` and `previewItemTitle`.
- Prefer `NSURL` (Swift `URL as NSURL`, toll-free bridged) unless you need a custom title.
- Present via system interactions: `QLPreviewSceneActivationConfiguration` (with `Options.initialPreviewIndex`) from a context menu item (`UIWindowScene.ActivationAction`) or any view via `UIWindowScene.ActivationInteraction`.

## APIs and code
```swift
// UIKit
let ql = QLPreviewController(); ql.dataSource = self; ql.delegate = self
present(ql, animated: true)

extension VC: QLPreviewControllerDataSource {
    func numberOfPreviewItems(in c: QLPreviewController) -> Int { urls.count }
    func previewController(_ c: QLPreviewController, previewItemAt i: Int) -> QLPreviewItem { urls[i] as NSURL }
}
extension VC: QLPreviewControllerDelegate {
    func previewController(_ c: QLPreviewController, transitionViewFor item: QLPreviewItem) -> UIView? { cell.imageView }
}
```
SwiftUI:
```swift
@State private var url: URL?
Button("Show") { url = allURLs.first }
    .quickLookPreview($url)              // single
    // .quickLookPreview($url, in: allURLs)  // multiple; url must be in the list
```
SwiftUI with delegate: wrap `QLPreviewController` in a `UIViewControllerRepresentable`, set a Coordinator as `dataSource` and `delegate`.

Custom title item:
```swift
class PreviewingImage: NSObject, QLPreviewItem {
    var previewItemURL: URL?
    var previewItemTitle: String?
}
```
Scene activation:
```swift
let options = QLPreviewSceneActivationConfiguration.Options()
options.initialPreviewIndex = index
let config = QLPreviewSceneActivationConfiguration(itemsAt: [url], options: options)
let interaction = UIWindowScene.ActivationInteraction({ _, _ in config }, errorHandler: { _ in })
view.addInteraction(interaction)
```

## Pitfalls
- Building a custom zoom viewer when Quick Look already does it.
- Expecting overlays or playback controls from Quick Look.
- The default title being a raw file URL.
- In SwiftUI, the selected `url` must be in the `in:` list.

## Checklist
- [ ] Unsupported file types open via Quick Look rather than failing silently.
- [ ] Delegate provides `transitionViewFor` for the zoom transition.
- [ ] Items are `NSURL`/`URL`, or a custom `QLPreviewItem` when a readable title is needed.
- [ ] Custom viewers replaced by Quick Look unless there is a specific requirement.
- [ ] Video or advanced needs use AVPlayer or other frameworks.
- [ ] Custom file formats consider `QLPreviewingController` and thumbnails.
