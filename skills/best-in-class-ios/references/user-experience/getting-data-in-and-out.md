# Getting Data In and Out

> Book 3, User Experience, pp. 968-987. Use when: adding export/import/sharing, making models `Codable` or `Transferable`, placing share buttons, or deciding on a share sheet.

## Core idea
People should own their data. Offering clean import and export builds trust, protects users if the app shuts down, and fits automation (Shortcuts). Technically a model needs two things: a way to convert to and from bytes, and a way to tell other apps what the data is (content type).

## Guidance

### UX
- Make I/O obvious: usually a settings screen, or inline near what is being edited (e.g. an export button at the top, or revealed contextually once something is selected).
- Server-heavy exports (years of social data) can't be immediate: say it will finish later and how it will be delivered.
- Show progress for client-side imports/exports that take a while (progress bar or status; see the Loading States chapter).
- When multiple formats exist, make that clear and make the choice clear, hinting formats up front (Notion).
- Use your app's voice even on utilitarian flows (Shuffle keeps its bold look).
- Don't rebuild the system share sheet. Users expect it, it is wasted effort, adds friction, and the system offers APIs for nearly everything. Exception: specialized exports to a social network via deep links.
- Use the standard share glyph: `square.and.arrow.up`.

### Types
- Content types come from Uniform Type Identifiers (`UTType`), hierarchical (general "image" down to "png"). For standard data (text, images, media) the system does the work; define custom types for your own models.
- Start models as `Codable` (free when all properties are). Handle mismatched JSON with `CodingKeys` or custom `init(from:)`/`encode(to:)`.
- `Transferable` (iOS 16): declarative serialization for copy/paste, drag and drop, share sheet, saving. Provide a hierarchy of representations; the receiver takes the first UTType it supports (e.g. custom Post type first, then text fallback).
  - `CodableRepresentation`: via Codable (JSON default).
  - `DataRepresentation`: to/from `Data` (e.g. CSV).
  - `FileRepresentation`: file on disk; for large items such as video, avoids loading into memory.
  - `ProxyRepresentation`: reuse another transferable type (e.g. a `String` property).

### Other routes
- Pasteboard: `UIPasteboard`, `UIPasteButton`; edit-menu items can also paste, avoiding the system's pasteboard-access alert on launch.
- AirPrint, PDFKit, TabularData (PDF, CSV), AirDrop, drag and drop, iCloud (syncing doubles as data-loss protection).

## APIs and code

```swift
struct Post: Codable { let text: String; let id: String; let publishedAt: Date; let lastModified: Date }

extension Post: Transferable {
    static var transferRepresentation: some TransferRepresentation {
        CodableRepresentation(contentType: .blogPost)   // custom UTType first
        CodableRepresentation(contentType: .text)       // fallback
        // or: ProxyRepresentation(exporting: \.text)
    }
}
```
```swift
// Custom coding keys
enum CodingKeys: String, CodingKey { case title = "item_title" }

// SwiftUI share
ShareLink("Share Book Series", item: url, subject: Text("View Details"), message: Text("..."))
// UIKit/representable
UIActivityViewController(activityItems: items, applicationActivities: nil)
controller.excludedActivityTypes = ...
controller.completionWithItemsHandler = { activityType, completed, returned, error in }
```

## Pitfalls
- Custom share sheets that duplicate the system one.
- Hiding export deep in the app or burying format choices.
- No progress or delivery notice on long exports.
- Querying the pasteboard at launch (triggers the system alert).
- Loading large files into memory instead of `FileRepresentation`.
- Nested/renamed JSON without `CodingKeys` or custom decoding.

## Checklist
- [ ] User data can be exported (and imported where it makes sense) in standard formats.
- [ ] Export/import is easy to find (settings or context).
- [ ] Models are `Codable` and, where shared, `Transferable` with a sensible fallback hierarchy.
- [ ] System share sheet used with `square.and.arrow.up`.
- [ ] Long operations show progress; server exports explain delivery.
- [ ] Multiple formats are listed clearly.
- [ ] Pasteboard read only on user action (`UIPasteButton`/edit menu).
- [ ] Large payloads use file representations.
