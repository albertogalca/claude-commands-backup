# Share and Action Extensions

> Book 4, iOS Technologies and Frameworks, pp. 1308-1325. Use when: adding a share sheet extension or action extension target, declaring what content it accepts, loading items from NSExtensionContext, or using SwiftUI/programmatic UI inside an extension.

## Core idea
Share and action extensions (since iOS 8) extend your app's footprint beyond the app target: they run from the share sheet, operate on data, then dismiss. A share extension sends or saves data into a service or your app (social, journals, notes); an action extension transforms or augments incoming data and returns it. In practice the line is blurry and most apps ship only a share extension, since share extensions sit higher and with the app's icon in the sheet, while action extensions appear lower with grayscale icons. Users expect them and know the share sheet even if not the terms.

## Guidance

### Choosing and constraints
- Share extension: more prominent, uses your app icon, only one per app target, so reserve it for a critical workflow. Action extensions have no such limit.
- Do not repurpose a share extension later. Users build muscle memory. If you add capability, add to it (e.g. optionally post to a feed) rather than changing what it does.
- Extensions run in a separate, constrained process: do what is required and little else. Not available: `UIApplication.shared`, microphone, HealthKit/EventKit UI; anything marked `NS_EXTENSION_UNAVAILABLE`. Avoid long-running tasks.
- Memory is tight and undocumented: reports of 10-15 MB, with crashes anywhere around there. Large photos from the camera roll crash extensions that do not downsample. Downsample or otherwise shrink large assets from the extension context.
- Sharing data with the app: enable App Groups for shared UserDefaults and files (same for widgets and any new target). The book also puts models in separate Swift packages/frameworks shared across targets.
- Extensions are not discoverable. Hint at them with TipKit or a short how-to (share icon, scroll to "Edit", choose the app name, with images in a paged scroll). Action extensions are even less visible (scroll down, "Edit Actions...").

### Share vs action differences
1. Template default view controller names: `ShareViewController` vs `ActionViewController`.
2. Action extension returns items to the host via `completeRequest(returningItems: extensionContext.inputItems)` (or something new); share extension returns an empty array.
3. `ShareViewController` inherits `SLComposeServiceViewController` by default, which is dated and inflexible; usually change it to `UIViewController` and style it yourself.

## APIs and code

Info.plist `NSExtension` declares what you accept:
```xml
<key>NSExtensionActivationRule</key>
<dict>
  <key>NSExtensionActivationSupportsImageWithMaxCount</key>
  <integer>1</integer>
</dict>
```
`TRUEPREDICATE` accepts anything (default for dev). Replace it before shipping: Xcode warns, and any extension still using it is rejected at review. Rules can use UTIs, keys like `...SupportsText`/web pages, or full predicates with `SUBQUERY` over `extensionItems` and `attachments.registeredTypeIdentifiers UTI-CONFORMS-TO "..."`.

Reading input (every `UIViewController` has `extensionContext`):
```swift
guard let item = extensionContext?.inputItems.first as? NSExtensionItem,
      let provider = item.attachments?.first,
      provider.hasItemConformingToTypeIdentifier(UTType.image.identifier) else {
    cancelExtension(error: .noPhotosFound); return
}
provider.loadItem(forTypeIdentifier: UTType.image.identifier, options: nil) { data, error in
    DispatchQueue.main.async { /* use data (URL/UIImage/Data) */ }
}
```
(See Drag and Drop and AirDrop chapters for `NSItemProvider` and `Transferable`.)

Finishing (always signal the system, on success, error or cancel):
```swift
extensionContext?.completeRequest(returningItems: [])
extensionContext?.cancelRequest(withError: BICExtensionError.noPhotosFound)
enum BICExtensionError: Error { case noPhotosFound, genericError(NSError), cancelled }
```

Programmatic UI (no storyboard): remove `NSExtensionMainStoryboard`, add `NSExtensionPrincipalClass` = `$(PRODUCT_MODULE_NAME).ShareViewController` (Swift needs the module prefix; Objective-C just the class name).

SwiftUI in an extension via hosting controller:
```swift
let host = UIHostingController(rootView: ImageSizeView(image: image))
addChild(host); view.addSubview(host.view); host.didMove(toParent: self)
host.view.translatesAutoresizingMaskIntoConstraints = false
host.view.backgroundColor = .clear
// pin to all edges / center, or present with modalPresentationStyle = .currentContext
```
Pass the extension context (or use Combine) so the SwiftUI view can signal done/cancel; show an activity indicator while processing items before presenting.

## Pitfalls
- Shipping `NSExtensionActivationRule = TRUEPREDICATE` (app rejected).
- Never calling `completeRequest`/`cancelRequest`, leaving the extension hanging.
- Loading full-resolution images in the extension and crashing on memory.
- Using unavailable APIs (`UIApplication.shared`, mic).
- Changing a share extension's behavior in an update.
- Forgetting App Groups so the extension cannot see app data.
- Storyboard key left in place when switching to a programmatic principal class.

## Checklist
- [ ] Right extension type chosen; only one, high-value share extension.
- [ ] `NSExtensionActivationRule` is specific, not `TRUEPREDICATE`.
- [ ] Input read through `extensionContext.inputItems` and `NSItemProvider` with UTI checks and error handling.
- [ ] Every path ends with `completeRequest` or `cancelRequest`.
- [ ] Large images downsampled to stay well under ~10 MB.
- [ ] App Group (and shared package/framework) used for shared data.
- [ ] Share extension UI is a plain `UIViewController` or SwiftUI host, not the dated compose sheet, unless intended.
- [ ] No extension-unavailable APIs used.
- [ ] The app tells users how to enable the extension (TipKit or onboarding).
