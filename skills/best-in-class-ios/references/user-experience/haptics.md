# Haptics

> Book 3, User Experience, pp. 802-812. Use when: adding haptic feedback, choosing between impact/notification/selection generators, writing a haptics wrapper, or offering a haptics toggle.

## Core idea
Haptics bring physicality to a digital interaction and confirm that what the user expected actually happened. iOS 16's keyboard haptics made a 15-year-old act feel new, and Apple Pay's ding plus tap would feel broken without the haptic. Apple's controls already play haptics for pickers, switches and sliders; you add them where outcomes or physical metaphors need reinforcing. You can't design them in Figma, so they are found by playing with the app.

## Guidance

### Three families (UIKit feedback generators)
- Impact: physical metaphors such as snapping into place, colliding with bounds, an anvil landing. Styles by force: light, medium, heavy, rigid, soft. Pick by the physical metaphor.
- Notification: outcome of a task. success (it worked), warning (partial result, e.g. OCR read only some text), error (it failed). Good for async tasks and high-impact flows.
- Selection: one pattern only. Play whenever a selection changes (e.g. a picker scrolling through options).

### Where to use them
- Mirror Apple's own naming: use the family whose meaning matches the event.
- Not on every button tap. Stock `Button`/`UIButton` do not play haptics for a reason; if every button does, it is too much. Use them when a button's result is an outcome (places an order, posts a tweet).
- Do not skip iPad. `guard UIDevice.current.userInterfaceIdiom != .pad` is a mistake: Core Haptics also drives haptics on paired Xbox/PlayStation controllers.
- Make haptics optional: a boolean in `UserDefaults` is enough. Some people dislike them or turn them off.

### Core Haptics
- For custom patterns (games, collisions, synced audio, AHAP files) use Core Haptics (`CHHapticEngine`). Stock generators suffice for about 99% of apps and are recognizable, which gives muscle memory.
- Note: the book's takeaway says "Core Audio" for custom patterns; it means Core Haptics.

## APIs and code
Wrapper pattern (one line per call site):

```swift
struct Haptics {
    static func selection() {
        guard AppPrefs.hapticsEnabled() else { return }
        let g = UISelectionFeedbackGenerator()
        g.prepare()
        g.selectionChanged()
    }
    static func impact(style: UIImpactFeedbackGenerator.FeedbackStyle, intensity: CGFloat? = nil) {
        let g = UIImpactFeedbackGenerator(style: style)
        g.prepare()
        if let intensity { g.impactOccurred(intensity: intensity) } else { g.impactOccurred() }
    }
    static func notification(_ type: UINotificationFeedbackGenerator.FeedbackType) {
        let g = UINotificationFeedbackGenerator()
        g.prepare()
        g.notificationOccurred(type)
    }
}
// Usage: Haptics.notification(.success) / .error
```

Generators: `UIImpactFeedbackGenerator`, `UINotificationFeedbackGenerator`, `UISelectionFeedbackGenerator` (all subclasses of `UIFeedbackGenerator`; call `prepare()` first).

## Pitfalls
- Haptics on every tap dilutes them.
- Gating on iPad idiom blocks controller haptics.
- Forgetting the user opt-out.
- Using impact for outcomes (use notification) or notification for selection changes.

## Checklist
- [ ] Each haptic matches the meaning of its family (impact, notification, selection).
- [ ] Task outcomes (success/warning/error) reinforced with notification haptics.
- [ ] No haptics on routine button taps.
- [ ] No iPad-idiom guard around haptic code.
- [ ] Haptics wrapped in one helper and gated by a user preference.
- [ ] Core Haptics used only if stock patterns cannot express the need.
