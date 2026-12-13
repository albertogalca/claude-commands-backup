# VisionKit

> Book 4, Frameworks, pp. 1356-1378. Use when: adding live data scanning (text, barcodes), Live Text / subject lifting on images, or document scanning to an app.

## Core idea
VisionKit gives high-level, ready-made interfaces over the Vision framework: scan text and barcodes live, add Live Text interactions to images, and scan paper documents. Vision is the powerhouse for custom work; VisionKit does common tasks faster with prebuilt UI. All three controls are UIKit-only (no native SwiftUI), so bridge with representables.

## Guidance

### Pick the control
- `DataScannerViewController`: live camera feed, find text (phone numbers, URLs, etc.) and barcodes. No audio/video session management.
- `ImageAnalysisInteraction` + `ImageAnalyzer`: analyze an existing image; offers Live Text (select/copy), subject lifting, Visual Lookup, machine-readable codes.
- `VNDocumentCameraViewController`: scan paper documents (same as Files, Messages, Notes, Mail). Auto lighting, perspective correction, user crop. Returns a `VNDocumentCameraScan` you post-process with Vision.

### Data scanner decisions (made up front in the initializer)
- Be as specific as possible about `recognizedDataTypes`: narrower types improve performance and Apple uses a better-suited ML model. Specify languages and a content type; default to the device locale's language rather than generalizing. The author saw dramatic results from this.
- `qualityLevel` trades resolution/accuracy against speed (`.balanced`, `.fast`, `.accurate`). Experiment, test on device every time; you can often "get away with" the most accurate setting.
- `recognizesMultipleItems`: false focuses on the item in the middle of view (user can tap to change).
- `isHighFrameRateTrackingEnabled`: turn on only if you overlay your own adornments on the feed.
- `isHighlightingEnabled`: the yellow target highlight; keep on unless you provide custom match feedback.
- Always set `delegate`, or you get no results.
- Before presenting check both `DataScannerViewController.isSupported` (hardware) and `isAvailable` (camera permission). Call `stopScanning()` yourself when dismissing.
- Add `NSCameraUsageDescription`; make it specific (e.g. "We'll scan documents locally on your device").

### Document scanner
- Least setup: present, set delegate. You must dismiss the controller yourself when done.
- Using results needs Vision: for text, `VNRecognizeTextRequest` run through `VNImageRequestHandler`. Use `recognitionLevel = .accurate` and `usesLanguageCorrection = true` for stills; use less accurate values for live video.
- Vision reads multi-column pages roughly top-to-bottom, left-to-right.

### Threading
- Nearly all of these APIs run on background threads (processing is expensive). Hop back to the main queue before touching UI. Forgetting won't crash but stalls the app for seconds or hangs; the Main Thread Checker will flag it.

## APIs and code

Data scanner:
```swift
import VisionKit
let scanner = DataScannerViewController(
    recognizedDataTypes: [.text(languages: ["en-US"], textContentType: .URL)],
    qualityLevel: .balanced,
    recognizesMultipleItems: false,
    isHighFrameRateTrackingEnabled: false,
    isHighlightingEnabled: true)
scanner.delegate = self
if DataScannerViewController.isSupported && DataScannerViewController.isAvailable {
    present(scanner, animated: true) { try? scanner.startScanning() }
}
// Delegate: DataScannerViewControllerDelegate
func dataScanner(_ s: DataScannerViewController, didAdd added: [RecognizedItem], allItems: [RecognizedItem]) {}
func dataScanner(_ s: DataScannerViewController, didTapOn item: RecognizedItem) {}
func dataScanner(_ s: DataScannerViewController, becameUnavailableWithError error: DataScannerViewController.ScanningUnavailable) {}
```
- `RecognizedDataType` has two domains: `.text(languages:textContentType:)` and `.barcode(symbologies:)`.
- Text content types: `dateTimeDuration`, `emailAddress`, `flightNumber`, `fullStreetAddress`, `shipmentTrackingNumber`, `telephoneNumber`, `URL`, `currency`.
- Barcodes use `VNBarcodeSymbology`: aztec, code39 (+Checksum, FullASCII, FullASCIIChecksum), code93, code93i, code128, dataMatrix, ean8, ean13, i2of5(+Checksum), itf14, pdf417, qr, upce; iOS 15: codabar, gs1DataBar (+Expanded, Limited), microPDF417, microQR; iOS 17: msiPlessey.

Image interaction (Live Text):
```swift
let interaction = ImageAnalysisInteraction(self)   // delegate: ImageAnalysisInteractionDelegate
interaction.preferredInteractionTypes = [.textSelection] // default is empty: nothing happens
imageView.addInteraction(interaction)
let config = ImageAnalyzer.Configuration([.text])
let analysis = try await ImageAnalyzer().analyze(image, configuration: config)
interaction.analysis = analysis
interaction.preferredInteractionTypes = .automatic
```
Flow: create interaction and set preferred types, add to view, build analyzer configuration, analyze, assign result back. VisionKit draws the Live Text button. Delegate: `interaction(_:liveTextButtonDidChangeToVisible:)`.

Document scanner:
```swift
if VNDocumentCameraViewController.isSupported {
    let vc = VNDocumentCameraViewController(); vc.delegate = self
    present(vc, animated: true)
}
func documentCameraViewController(_ c: VNDocumentCameraViewController, didFinishWith scan: VNDocumentCameraScan) {
    c.dismiss(animated: true) {
        DispatchQueue.global(qos: .userInitiated).async {
            guard scan.pageCount > 0, let cg = scan.imageOfPage(at: 0).cgImage else { return }
            try? VNImageRequestHandler(cgImage: cg).perform([self.textRequest])
        }
    }
}
// textRequest: VNRecognizeTextRequest completion -> results as [VNRecognizedTextObservation],
// topCandidates(1).first (a VNRecognizedText; use .string), then DispatchQueue.main.async to update UI.
```
Note: the book's sample concatenates `foundText` directly; the string lives on `VNRecognizedText.string`.

## Pitfalls
- Vision vs VisionKit naming confusion: two frameworks.
- Skipping the delegate on the data scanner; skipping `stopScanning()` on dismiss.
- Presenting without checking `isSupported`/`isAvailable` (hardware and permission).
- Image interaction does nothing until `preferredInteractionTypes` is set.
- Updating UI from the Vision completion handler off-main.
- Forgetting to dismiss the document camera yourself.
- Generic language/data types hurt accuracy and speed.
- Using live-video-grade (fast) recognition settings on still document scans.

## Checklist
- [ ] `NSCameraUsageDescription` present and specific.
- [ ] Data types narrowed (language from device locale, content type).
- [ ] Availability checked (`isSupported` and `isAvailable`) before presenting.
- [ ] Delegate set; scanning stopped on dismiss.
- [ ] Quality level tuned on a real device.
- [ ] Image interaction has preferred types set and analysis assigned back.
- [ ] Document scanner dismissed manually; text request set to accurate for stills.
- [ ] Results processed off-main, UI updates on main.
- [ ] UIKit controls wrapped for SwiftUI.
