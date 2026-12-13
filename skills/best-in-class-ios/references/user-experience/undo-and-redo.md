# Undo and Redo

> Book 3, User Experience, pp. 812-831. Use when: adding undo/redo, naming undo actions, wiring undo buttons, supporting shake and three-finger-swipe undo, or grouping operations ("Undo All").

## Core idea
Every user will change their mind or make a mistake. Undo and redo is table stakes, not optional, and it makes a new user feel safe exploring. System support (shake, three-finger swipe, Cmd+Z, edit menu, text controls) comes free if you register actions with `UndoManager`. The manager, not your data model, is the source of truth for what can be undone.

## Guidance

### System entry points (all driven by UndoManager)
- Shake to undo (the alert shows either one or both options).
- Three-finger swipe: leading to trailing edge undoes, the reverse redoes; iOS shows a toaster banner naming the action.
- Hardware keyboard shortcuts and the edit menu include undo/redo by default.
- `TextField`, `TextEditor`, `UITextField`, `UITextView` already support it. Only custom text built on CoreText needs work.

### What to undo
- Keep it simple: operations tied to the screen's main job (editing a photo, building a recipe, composing a post) participate. Mix adds, renames and data changes on the same manager.
- Better to have it and not need it than the reverse.
- Validate state: the undo stack may reference something a sync service re-added or changed. Check that the target still exists and makes sense before applying.

### Make it predictable
- Name actions: `setActionName("Add Pizza")` gives "Undo Add Pizza" in the shake alert. For edit menu titles there are `redoMenuTitle(forUndoActionName:)`.
- Call out the result in the UI after undo or redo: briefly highlight a row, scroll to the affected text, pop the photo.

### Interface buttons
- Apple says add them "only when necessary"; photo editors and PencilKit show them front and center. If undo is for a high-impact action and users may not know gestures, add buttons.
- Use the SF Symbols for undo/redo (search "Undo"/"Redo" in the SF Symbols app). Put them in a navigation or tool bar.
- Disable using the manager: `.disabled(!undoManager.canUndo)` / `canRedo`, not by checking if your array is empty.

### Disabling system gestures
- Rarely a good idea. If a game or custom interaction needs it: override `editingInteractionConfiguration` and return `.none` on a `UIResponder`. Future editing gestures Apple adds under that property will also be disabled.

## APIs and code

Registration with a closure (prefer over target-action selectors):
```swift
func add(food: Food) {
    undoManager.setActionName("Add \(food.name)")
    undoManager.registerUndo(withTarget: self) { target in
        target.remove(food: food)   // the inverse registers its own inverse
    }
    foods.append(food)
}
```
- In UIKit every `UIViewController` already has `undoManager`. In SwiftUI the author keeps an `UndoManager` reference on the data store.
- Mental model: a stack. Undo pops from the undo stack and pushes the inverse onto the redo stack.

Grouping for "Undo All":
```swift
undoManager.groupsByEvent = false
undoManager.beginUndoGrouping()
// ... user actions ...
undoManager.endUndoGrouping()
undoManager.groupsByEvent = true
undoManager.undo()          // undoes the whole group
// then begin a new group again
```

Shake in UIKit: the view controller must be able to become first responder.
```swift
override var canBecomeFirstResponder: Bool { true }
```
SwiftUI: wrap in a view controller representable that overrides this. You cannot trigger the system alert manually.

Notifications (all post with the undo manager as object; fully qualify the name in Swift, e.g. `Notification.Name.NSUndoManagerCheckpoint`): `NSUndoManagerCheckpoint`, `NSUndoManagerDidOpenUndoGroup`, `NSUndoManagerWillCloseUndoGroup`, `NSUndoManagerDidCloseUndoGroup`, `NSUndoManagerWillUndoChange`, `NSUndoManagerDidUndoChange`, `NSUndoManagerWillRedoChange`, `NSUndoManagerDidRedoChange`.

Disable system gestures:
```swift
override var editingInteractionConfiguration: UIEditingInteractionConfiguration { .none }
```

## Pitfalls
- Unbalanced `beginUndoGrouping()` without `endUndoGrouping()` throws `NSInternalInconsistencyException`.
- Buttons enabled when nothing can be undone; binding to your model instead of `canUndo`/`canRedo`.
- Stale stack entries pointing at data that no longer exists after sync.
- Shake does nothing if no responder in the chain can become first responder.
- Generic "Undo" titles that leave users guessing.

## Checklist
- [ ] Core user data edits register with an `UndoManager`.
- [ ] Action names are set ("Undo Add Pizza").
- [ ] Undo/redo results are visibly called out in the UI.
- [ ] Undo/redo buttons (if present) use SF Symbols, sit in a toolbar, and bind to `canUndo`/`canRedo`.
- [ ] Shake works: first-responder override in place (UIKit) or representable (SwiftUI).
- [ ] Undo targets are validated against current data (sync, deletes).
- [ ] Group begin/end calls are balanced.
- [ ] System gestures are not disabled without a strong reason.
