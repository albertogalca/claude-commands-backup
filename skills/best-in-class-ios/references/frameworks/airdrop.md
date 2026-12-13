# AirDrop

> Book 4, iOS Technologies and Frameworks, pp. 1042-1055. Use when: sharing text/images/URLs or your own model types between devices via the share sheet.

## Core idea
There is no AirDrop framework: you integrate through the share sheet you already use. Simple types (text, images, URLs) get AirDrop with no extra work. Custom models need a custom Uniform Type Identifier (UTType) and a way to receive the file on the other end.

## Guidance
### Simple types
- `ShareLink` (SwiftUI) or `UIActivityViewController` (UIKit) with text, images or URLs automatically offers AirDrop. Do nothing special.
- Only exclude it via `excludedActivityTypes` (add `.airDrop`) if you truly must; the author struggles to find a reason.

### Custom models: five steps (UIKit and SwiftUI)
1. Declare a custom `UTType`.
2. Tell Xcode you can import/export it.
3. Associate your model with that type.
4. Present the share sheet.
5. Handle the incoming URL on the receiving app.

Xcode setup (target Info tab):
- Exported Type Identifiers: Description (short, shown in file operations), Identifier (reverse DNS, usually your bundle ID based), Conforms To (`public.data`, `public.json` for Codable JSON), Extensions (file extension; descriptive length is fine).
- Document Types: Types = same identifier; Handler Rank = Owner (you own the format, so you get first dibs).
- Info.plist: "Supports opening documents in place" = YES (if the warning lingers, restart Xcode).

### Design
- Make your model layer `Codable` by default: it enables disk saving, JSON, AirDrop, and one-line `Transferable`. Power users can even open the JSON.
- In UIKit, create a dedicated class (`NSObject` + `UIActivityItemSource`) for sharing, since protocol needs an object and your models may be structs. It often holds logic (titles, descriptions); keep that separate from the model.

## APIs and code
```swift
extension UTType {
    static let bestInClassChapter = UTType(exportedAs: "com.example.chapter")
}
extension BookChapter: Transferable {
    static var transferRepresentation: some TransferRepresentation {
        CodableRepresentation(contentType: .bestInClassChapter)
    }
}
ShareLink(item: chapter, preview: SharePreview(chapter.rawValue))
```
Receive (SwiftUI):
```swift
.onOpenURL { url in
    guard url.startAccessingSecurityScopedResource() else { return }
    defer { url.stopAccessingSecurityScopedResource() }
    let data = try Data(contentsOf: url)
    let model = try JSONDecoder().decode(Model.self, from: data)
}
```
UIKit: implement `UIActivityItemSource` (`activityViewControllerPlaceholderItem`, `itemForActivityType`, and critically `dataTypeIdentifierForActivityType` returning `UTType.x.identifier`, which links the custom type), present `UIActivityViewController(activityItems: [container], ...)`, and receive in `scene(_:openURLContexts:)`.

Note: the book's snippet omits `stopAccessingSecurityScopedResource()`; balance the call as shown.

## Pitfalls
- Skipping `dataTypeIdentifierForActivityType` in UIKit (type never linked).
- Forgetting "Supports opening documents in place".
- Using a struct directly as a UIKit activity item.
- Decoding the received URL off a security-scoped resource without starting access.

## Checklist
- [ ] Simple shares use `ShareLink`/`UIActivityViewController` with no AirDrop-specific code.
- [ ] Custom type exported (identifier, conforms to `public.json`/`public.data`, extension) and registered as a Document Type with Owner rank.
- [ ] Model is `Codable` and `Transferable` (SwiftUI) or wrapped in a `UIActivityItemSource` (UIKit).
- [ ] Receiving side handles `onOpenURL` / `scene(_:openURLContexts:)`, decodes, and navigates.
- [ ] Decode failures are handled gracefully.
