# Live Photos

> Book 4, iOS Technologies and Frameworks, pp. 1149-1163. Use when: importing, displaying, inspecting or exporting Live Photos in an app.

## Core idea
A Live Photo is a short video plus a still (captured a moment before and after the shot) and is the Camera app's default format, so it is probably the most common media format around. Most apps only need to display them properly; showing one as a static image confuses or disappoints users. Capture, creation and track-level access are mostly for media-editing apps.

## Guidance
- Load with the system picker: `PHPickerViewController` / SwiftUI `PhotosPicker`. It runs out of process, so no photo library permission is needed. Advantages over `UIImagePickerController`: more assets, better stability for large assets, more input validation.
- Filter to Live Photos only: `.livePhotos`.
- Display with `PHLivePhotoView`; user presses and holds to play. SwiftUI has no native equivalent, so wrap it in a `UIViewRepresentable`.
- `PHLivePhoto` is display data only (like `UIImage` is not the file). To get media tracks, use `PHAssetResource` / `PHAssetResourceManager`.
- Make support obvious: add the badge, and hint playback when scrolled into view.
- Exporting for upload: get resources with `PHAssetResource.assetResources(for: livePhoto)`; find the video as `PHAssetResourceType.pairedVideo` plus the photo.
- Web: Apple's LivePhotosKit JS (CDN script or `npm install livephotoskit`).

## APIs and code
UIKit picker:
```swift
var config = PHPickerConfiguration()
config.filter = .livePhotos
config.selectionLimit = 1
let picker = PHPickerViewController(configuration: config)
picker.delegate = self
```
In delegate: `itemProvider.canLoadObject(ofClass: PHLivePhoto.self)` then `loadObject(ofClass:)`; hop to main before setting `photosView.livePhoto`.
SwiftUI: `PhotosPicker("Choose", selection: $item, matching: .livePhotos)`, then `item.loadTransferable(type: PHLivePhoto.self) { ... }`.
Via asset: `PHImageManager.default().requestLivePhoto(for:targetSize:contentMode:options:)` with `PHLivePhotoRequestOptions` (`isNetworkAccessAllowed`, `deliveryMode`, `progressHandler`).
Legacy: `UIImagePickerController` with `mediaTypes` including image and live photo; `editingInfo[.livePhoto]`.

Wrapper skeleton: `UIViewRepresentable` with `@Binding var livePhoto: PHLivePhoto?`, `updateUIView` sets `uiView.livePhoto`, Coordinator conforms to `PHLivePhotoViewDelegate` (`canBeginPlaybackWith`, `willBeginPlaybackWith`, `didEndPlaybackWith`).

Badge: `PHLivePhotoView.livePhotoBadgeImage(options: .overContent)` (or `.liveOff`) shown in a `UIImageView`.
Hint: `livePhotoView.startPlayback(with: .hint)` (brief, silent); `.full` for full. `playbackGestureRecognizer` is accessible if you want to move it.
Resource data: `PHAssetResourceManager.default().requestData(for:options:dataReceivedHandler:completionHandler:)` with `isNetworkAccessAllowed = true`.

## Pitfalls
- Showing Live Photos as plain images.
- Off-main updates after the async load.
- Searching old docs that propose heavy approaches; the picker route is simplest.
- Needing network (iCloud) for resources: set `isNetworkAccessAllowed`.

## Checklist
- [ ] Picker filter includes Live Photos where relevant (`.livePhotos`).
- [ ] Display uses `PHLivePhotoView` (wrapped in SwiftUI).
- [ ] Badge shown; playback hint where appropriate.
- [ ] UI updates dispatched to main.
- [ ] Exports include both `pairedVideo` and photo resources.
