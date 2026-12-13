# Reading Content

> Book 1, Accessibility, pp. 136-152. Use when: building custom long-form text/reader views (TextKit, CoreText, custom drawing) that VoiceOver reads all at once, not at all, or out of order.

## Core idea
Specialized reading views often break VoiceOver: content is read in one blob, skipped, or out of order (the book's mock recipe view produced nothing but the "ding" of an empty hierarchy). `UIAccessibilityReadingContent` lets you tell the engine which line is at a touch point, what each line says, where each line's frame is, and the whole page's text. Result: users can read everything at once or scrub a finger line by line with a correct focus rectangle on each line.

## Guidance
- Implement the protocol when you create custom reading experiences (books, articles, long text).
- Prefer a lean hierarchy: one TextKit-customized text view makes this much easier (track text and frames per line in one view). Multiple views (image, label, text view) force "global vs local" line-number bookkeeping.
- Represent line numbers with an enum mapped to views instead of magic numbers (tip from a 2019 WWDC session):
```swift
enum DisplayType: Int { case headerImage = 0, nameAndCaloriesLabel = 1, longFormDescription = 2 }
```
- Keep `accessibilityPageContent()` in the same order as the on-screen line order, otherwise "read all" differs from scrubbing.
- Write a named helper to translate global line number to the text view's local line (`global - DisplayType.longFormDescription.rawValue`) and document why.
- Consider auto page turning: `accessibilityScroll(_:)` plus the `.causesPageTurn` trait and posting `.pageScrolled` (see `navigation-and-interactions.md`).

## APIs and code
Four required methods:
```swift
func accessibilityLineNumber(for point: CGPoint) -> Int          // NSNotFound if none
func accessibilityContent(forLineNumber lineNumber: Int) -> String?
func accessibilityFrame(forLineNumber lineNumber: Int) -> CGRect // screen coords
func accessibilityPageContent() -> String?                       // everything, in order
```
- Line number at a point: find the subview whose frame contains the point (not `hitTest`, which usually returns the container itself); for the text view convert the point, find its line, and add the text view's base `DisplayType` value.
- Content at a line: for single-line views return the `accessibilityLabel`; for the text view translate global to local line and return that line's text.
- Frame at a line: for plain views return `accessibilityFrame`; for text lines convert the line rect to screen space with `textView.convert(rect, to: nil)` (passing `nil` = window/screen coordinates). Return `.zero` for out of range. The frame draws VoiceOver's black focus border per line.
- Optional attributed variants override the plain ones if implemented:
  `accessibilityAttributedPageContent() -> NSAttributedString?` and `accessibilityAttributedContent(forLineNumber:) -> NSAttributedString?`.
- Attributed keys (`UIAccessibilityConstants` / `NSAttributedString.Key`):
  - `.accessibilitySpeechLanguage` (e.g. `"es-MX"` for a Spanish name inside English text)
  - `.accessibilitySpeechPunctuation` (NSNumber 1 = speak punctuation, for code)
  - `.accessibilitySpeechPitch` (NSNumber 0 to 2, default 1.0)
  - `.accessibilitySpeechQueueAnnouncement` (NSNumber bool; controls whether an announcement queues behind current speech or interrupts it, the book's wording is ambiguous)
  - `.accessibilitySpeechIPANotation`, `.accessibilitySpeechSpellOut` (bool, read each letter)

## Pitfalls
- Using `hitTest` for the line lookup returns the container, not the subview you need.
- Forgetting to offset global vs local line numbers (off-by-N lines, wrong focus boxes).
- Returning the whole text view frame for every line: focus rect won't match the scrubbed line.
- Page content order differing from line order.

## Checklist
- [ ] Custom reader views implement all four required methods.
- [ ] Scrubbing a finger highlights one line at a time with a matching border.
- [ ] "Read all" matches on-screen order.
- [ ] Foreign words or code use speech attributes in attributed content.
- [ ] Line numbers come from an enum, not literals.
- [ ] Multi-page content pages automatically (`.causesPageTurn` + `accessibilityScroll`).
- [ ] Tested on device with VoiceOver, since the simulator does not run it.
