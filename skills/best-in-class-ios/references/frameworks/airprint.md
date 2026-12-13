# AirPrint

> Book 4, iOS Technologies and Frameworks, pp. 1031-1042. Use when: adding printing (text, images, PDFs, maps, web) to a UIKit or SwiftUI app.

## Core idea
AirPrint hides printer drivers and setup behind one system interface, and is built into most printers, so it is the way to print from an iOS app. It is UIKit-only (no native SwiftUI API), but the controller is decoupled from view-controller presentation, so SwiftUI can call it easily.

## Guidance
- Everything runs through `UIPrintInteractionController.shared`; present it and the system guides the user.
- Choose the content route:
  - Ready-to-print: `printingItem` (single) or `printingItems` (array). Must be `URL`, `Data` or `UIImage`.
  - Formatters: `printFormatter` for text, attributed text, HTML or views.
  - Full control: `UIPrintPageRenderer` subclass (custom headers, footers, content), with or without formatters.
  - It is either/or: setting `printingItem(s)` nils `printPageRenderer` and `printFormatter`.
- Provide `UIPrintInfo.printInfo()` only when you need to change defaults: `jobName`, `orientation`, `duplex` (short or long edge), `outputType` (`.general`, `.grayscale`, `.photo`, `.photoGrayscale`). `printerID` is read-only (user picks it).
- Formatters: `UIViewPrintFormatter` (drawn view content), `UISimpleTextPrintFormatter` (plain or attributed text), `UIMarkupTextPrintFormatter` (HTML). Web views, text views and map views vend their own via `viewPrintFormatter()`.
- For complex PDFs, draw with `UIGraphicsPDFRenderer().pdfData { ctx in ... }` and assign as `printingItem`.
- Opt into Cmd+P on iPad keyboards and macOS menu bar: Info.plist `UIApplicationSupportsPrintCommand = YES`, then implement `printContent(_ sender: Any?)` on a responder; UIKit walks the responder chain to the first implementer.
- SwiftUI: call the controller from a button action using a formatter built from your model; no UIKit view needed.

## APIs and code
```swift
let pc = UIPrintInteractionController.shared
let info = UIPrintInfo.printInfo()
info.outputType = .general
info.jobName = "Shopping List"
pc.printInfo = info
pc.printFormatter = UISimpleTextPrintFormatter(attributedText: text)
pc.present(animated: true) { controller, completed, error in /* handle */ }
```
Map: `pc.printFormatter = mapView.viewPrintFormatter()`. Hide copies: `pc.showsNumberOfCopies = false`.

iPad vs iPhone presentation: iPhone slides up from bottom via `present(animated:)`; iPad needs a popover anchor: `pc.present(from: rect, in: view, animated: true, completionHandler:)` (or from a bar button item). The iPad variant also works on iPhone, so the author uses it for both.

## Pitfalls
- Expecting a SwiftUI-native print API; it does not exist.
- Mixing `printingItem` with a renderer/formatter (the latter get nil'd).
- Forgetting a popover source on iPad.
- Not handling the completion error.

## Checklist
- [ ] Content type matches route (image/URL/Data direct; text/HTML/view via formatter).
- [ ] `UIPrintInfo` job name and output type set when the default is wrong (photos use `.photo`).
- [ ] iPad presentation uses a source rect/item.
- [ ] Completion handler reports errors.
- [ ] `UIApplicationSupportsPrintCommand` and `printContent(_:)` added for keyboard/menu printing.
- [ ] SwiftUI screens trigger printing through a thin wrapper around the controller.
