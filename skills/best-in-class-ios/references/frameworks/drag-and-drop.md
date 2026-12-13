# Drag and Drop

> Book 4, iOS Technologies and Frameworks, pp. 1115-1140. Use when: making views or list items draggable, accepting drops, reordering lists, or supporting multi-item drags.

## Core idea
Drag and drop enables three flows: move, copy, reorder. Do it wherever it is the obvious way to do something. Sources should be reliable, informative and smooth; destinations obvious, feedback-giving and lenient. The "what" of a drag is an `NSItemProvider` (a promise to deliver listed UTI types lazily) or, in SwiftUI, preferably `Transferable`.

## Guidance
- Support as many drag/drop interactions as you can ("the more, the better"); ask where copy, move or reorder fits.
- The outcome of a drop should yield no surprises.
- Item providers: `NSString`, `NSURL`, `UIColor`, `UIImage`, `NSAttributedString` already work. Custom models need `NSItemProviderWriting` (and maybe `NSItemProviderReading`). Hierarchical UTIs let receivers pick the richest or simplest representation.
- Make drop zones obvious: animate on enter (scale/border), undo on exit, and animate alongside the drop.
- Give a clear undo after a drop (banner "X moved to Y" with Undo), plus system undo/redo.
- Round drag preview corners via `UIDragPreviewParameters.visiblePath` (default is a sharp rectangle).
- Support spring loading so controls (e.g. a back button) can be activated mid-drag.
- Interop: a SwiftUI `.draggable("text")` can be dropped into a UIKit view accepting text UTIs.

## APIs and code
### UIKit
Drag: `UIDragInteraction(delegate:)` added with `addInteraction`; delegate returns `[UIDragItem(itemProvider:)]` from `dragInteraction(_:itemsForBeginning:)`. Session type: `UIDragSession`.
Drop: `UIDropInteraction(delegate:)`; implement `dropInteraction(_:canHandle:)` (`session.canLoadObjects(ofClass:)`), `dropInteraction(_:sessionDidUpdate:)` returning `UIDropProposal(operation: .copy)`, `dropInteraction(_:performDrop:)` (`session.loadObjects(ofClass:)`). The system draws the green plus from your proposal.
Feedback: `sessionDidEnter`, `sessionDidExit`, `dropInteraction(_:item:willAnimateDropWith: UIDragAnimating)` (`animator.addAnimations`).
Multiple items (flocking): implement `dragInteraction(_:itemsForAddingTo:withTouchAt:)`; no item limit.
Preview classes: `UIDragPreviewParameters`, `UIDragPreview`, `UIDragPreviewTarget`, `UITargetedDragPreview`; `dragItem.previewProvider`.
Spring loading: `UISpringLoadedInteraction { interaction, context in }` (buttons support it via `UISpringLoadedInteractionSupporting`).

Table/collection views: set `dragDelegate`, `dropDelegate`, `dragInteractionEnabled = true`; implement `UITableViewDragDelegate` (`itemsForBeginning ... at:`, set `dragItem.localObject`) and `UITableViewDropDelegate` (`dropSessionDidUpdate` returning `UITableViewDropProposal(operation: .move, intent: .insertAtDestinationIndexPath)`, `performDropWith`). For reordering with a diffable data source, subclass it and override `canMoveRowAt` and `moveRowAt` to update the snapshot.

### SwiftUI
Drag: `.draggable(value)` (Transferable), optional trailing closure for a custom preview view; or `.onDrag { NSItemProvider(...) }`.
Drop, three ways:
1. `.onDrop(of: [UTType.text], isTargeted: $targeted) { providers in ... }` (simplest).
2. `.onDrop(of:delegate:)` with a `DropDelegate` (`validateDrop`, `performDrop`, `dropEntered`, `dropUpdated` returning `DropProposal`, `dropExited`): most flexible, best for enter/exit animation. Load via `loadTransferable(type:)`.
3. `.dropDestination(for: String.self) { items, location in ... }` (most SwiftUI-native, Transferable).

## Pitfalls
- Forgetting to subclass the diffable data source for reorder; methods live there.
- Forgetting `dragInteractionEnabled = true` (needed on iPhone table/collection).
- Not setting delegates on the table.
- Drops that give no visual cue are invisible outside list contexts.
- Reconciling the data store: without a diffable data source you must update your model in `performDropWith`.

## Checklist
- [ ] Drag sources return item providers or Transferable payloads of suitable types.
- [ ] Drop destinations validate types and return the correct operation (copy/move).
- [ ] Drop zones animate/enter/exit feedback.
- [ ] Preview shape polished (rounded corners).
- [ ] Multi-item drags supported where it makes sense.
- [ ] Lists support reorder via drag/drop.
- [ ] Undo offered after a drop.
- [ ] Tested dragging between apps/windows on iPad.
