# PencilKit

> Book 4, iOS Technologies and Frameworks, pp. 1239-1257. Use when: adding a drawing/markup/signature canvas, supporting Apple Pencil (double tap, hover, scribble, screenshot gesture), or inspecting strokes.

## Core idea
PencilKit gives you a ready-made drawing canvas, a data model for drawings, and a system tool picker, all tuned to Apple Pencil (240 Hz updates; detects altitude/tilt, force and azimuth/orientation). Interfaces should respond to the Pencil instantly (e.g. writing straight into text fields) so it behaves like a real pencil with almost no learning curve. PencilKit is the best choice for any drawing need, and the Pencil also serves markup, PDF annotation and more. Apple keeps adding features at no cost (Smart Selection, empty-space insertion, hover).

## Guidance
- Four building blocks: `PKCanvasView` (draw surface, subclass of `UIScrollView`), `PKDrawing` (data model: make images/thumbnails, serialize to `Data`, persist, AirDrop), `PKToolPicker` (UI to choose tools), `PKTool` types (inks, eraser, lasso).
- The tool picker is not a view: its visibility follows the responder chain. Show it with `setVisible(true, forFirstResponder:)` plus `canvas.becomeFirstResponder()`. One picker per window is now allowed. To keep it visible when another control becomes first responder, override `set(_:forResponder:)`.
- In compact size classes the picker docks at the bottom and hides undo/redo. Provide your own buttons using the canvas's `undoManager`, and enable/hide them by size class. In regular size classes the picker floats and can dock to any edge.
- Watch the picker's frame so it never covers content: adopt `PKToolPickerObserver`, adjust insets in `toolPickerFramesObscuredDidChange(_:)` using `frameObscured(in:)`.
- Use `PKCanvasViewDelegate` callbacks (`canvasViewDrawingDidChange`, `canvasViewDidBeginUsingTool`, `canvasViewDidEndUsingTool`, `canvasViewDidFinishRendering`) for feedback; rendering completion matters when restoring a big drawing from disk, so show loading UI until it fires.
- Offer a left/right-handed toggle that flips any custom controls over the canvas (leading vs trailing).
- Drawing policy (`canvas.drawingPolicy`): `.anyInput` (finger, stylus, Pencil), `.pencilOnly` (Pencil draws, finger scrolls/smart-selects), `.default` (respects the global `UIPencilInteraction.prefersPencilOnlyDrawing` while the tool picker shows; Pencil-only when hidden).
- Double tap: honor the user's system preference (`UIPencilInteraction.preferredTapAction`); only do non-destructive mode switching.
- Dark mode is handled automatically (inks adapt); opt out with `overrideUserInterfaceStyle` only if exact colors matter (e.g. an intricate portrait).
- Support the Pencil screenshot gesture (swipe from bottom-left): return PDF data via `UIScreenshotServiceDelegate` if you want a better format.
- Let empty space accept handwriting (like Reminders creating a new item) with `UIIndirectScribbleInteraction`.
- Since iOS 16 you no longer need to disable blur/visual-effect nav bars for Pencil latency; PencilKit optimizes it. Old sample code that swaps the nav bar background to a flat image can be dropped.
- SwiftUI has no PencilKit canvas; bridge it. The SwiftUI `Canvas` view is for efficient Core Graphics-style drawing, unrelated.

## APIs and code
```swift
let canvas = PKCanvasView(frame: .zero)
let toolPicker = PKToolPicker()            // or PKToolPicker.shared(for: window) in older code
override func viewDidLoad() {
    super.viewDidLoad()
    view.addSubview(canvas)
    canvas.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    canvas.frame = view.bounds
    toolPicker.addObserver(canvas)
}
override func viewWillAppear(_ animated: Bool) {
    super.viewWillAppear(animated)
    toolPicker.setVisible(true, forFirstResponder: canvas)
    canvas.becomeFirstResponder()
}
```
SwiftUI bridge: `UIViewControllerRepresentable` (or `UIViewRepresentable`) wrapping the controller above.

Tools: inks (pen, marker, pencil; width computed live from force/azimuth), eraser (vector = whole object, bitmap = pixels), lasso (smart selection), ruler = `canvasView.isRulerActive` (not a PKTool).

Undo/redo buttons:
```swift
UIBarButtonItem(systemItem: .undo, primaryAction: .init { _ in self.canvas.undoManager?.undo() })
registerForTraitChanges([UITraitVerticalSizeClass.self, UITraitHorizontalSizeClass.self]) { (self: Self, _) in
    // enable/show only when a size class is compact
}
```
Double tap:
```swift
let interaction = UIPencilInteraction(); interaction.delegate = self; view.addInteraction(interaction)
func pencilInteractionDidTap(_ i: UIPencilInteraction) {
    switch UIPencilInteraction.preferredTapAction {
    case .ignore: break
    case .switchEraser: ...
    case .switchPrevious: ...
    case .showColorPalette: ...
    case .showInkAttributes: ...
    @unknown default: break
    }
}
```
Screenshot: `windowScene.screenshotService?.delegate = self`, implement `screenshotService(_:generatePDFRepresentationWithCompletion:)` returning `(Data?, indexOfPage, rectInCurrentPage)`; the rect is in PDF coordinates (origin bottom-left).

Inspect strokes: `canvas.drawing.strokes`; each stroke has `path`, `ink`, `transform`, `mask`, `renderBounds`. Path points are B-spline control points, so interpolate:
```swift
for point in stroke.path.interpolatedPoints(by: .distance(10)) { ... }
```

## Pitfalls
- Hiding/showing the picker without managing first responder status.
- Forgetting undo/redo in compact size classes.
- Content hidden under the floating tool picker.
- Using raw `stroke.path` points instead of interpolated points.
- Overriding the user's Pencil tap preference or doing destructive actions on tap.
- Treating SwiftUI `Canvas` as the PencilKit canvas.

## Checklist
- [ ] `PKCanvasView` + `PKToolPicker` observer set up; picker shown via first responder.
- [ ] Undo/redo available in compact size classes.
- [ ] Layout accounts for picker frame changes.
- [ ] Drawing policy chosen deliberately (pencil-only vs any input).
- [ ] Pencil double tap follows `preferredTapAction`.
- [ ] Drawings persisted as `PKDrawing` data; loading UI waits for `canvasViewDidFinishRendering`.
- [ ] Left/right-handed placement of custom controls considered.
- [ ] Strokes read through `interpolatedPoints(by:)`.
- [ ] No legacy nav-bar blur workaround on iOS 16+.
