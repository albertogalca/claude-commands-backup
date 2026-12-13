# Bars

> Book 2, Design, pp. 469-491. Use when: designing or reviewing navigation bars, tab bars, sidebars, toolbars, search bars and status bar handling, including bar item counts and adaptive placement.

## Core idea
Bars are front and center in iOS design: each has a defined role, and picking the right one for the situation is paramount. Rule of thumb: navigation = navigation bar, tab bar, sidebar; actions = toolbar; filtering the current data = search bar; the status bar is mostly left alone.

## Guidance
### Navigation bar
- Always at the top, under the status bar; usually with a navigation controller, but can stand alone (e.g. modal).
- Three parts: leading bar button items, title view, trailing items (plus an optional prompt above the title).
- Leading: nearly always a back button. When more than one level deep, it should be a back button. In a standalone modal bar, leading can hold context actions.
- Title: label naming the screen; think "if this view were a book, what is its name?". Skip it if the context already tells where the user is. Large titles only when they drive emphasis on content, not distract. Title view can hold other views, e.g. a segmented control that flattens navigation (Phone app).
- Trailing: actions for the current context (Add, Edit) or Done for a modal. Done goes top right, following Apple's lead.
- Highly customizable (font, spacing, background material).

### Tab bar
- At the bottom; each tab is a mode. Every item should have both an image and a title (SF Symbols). Aim for fewer than five items; the More button signals you should rethink top-level structure.
- Do not remove, reorder or disable tabs between launches. If content is unavailable, explain in the content view or with an alert.
- Badges: use for important items; do not overuse, since users cannot turn tab badges off like notifications.
- On iPad, consider a sidebar instead; switch dynamically with size classes (multitasking means iPad may be compact).

### Sidebar
- Lives in split views; vertical, uses large screens better than a tab bar. Offer show/hide (a system control exists). Can go two levels (three with detail), combining hierarchical and flat. Built from generic views, so power features such as customizing shortcuts are possible.

### Toolbar
- Looks like a tab bar but brings attention to common actions of the current context (Photos edit). Question to ask: actions or navigation? Actions = toolbar; navigation = tab bar or sidebar.
- Regular size class: elevate actions into the navigation bar (visible, easier). Compact: bottom toolbars are reachable and attention-grabbing.
- Follow the bar item rules; add controls like segments only if filtering data in context.

### Search bar
- Use it for any in-app search; a text field feels out of place and loses built-in behavior (clear, cancel). Usually below the navigation bar; can be pinned or collapsed. Supports placeholder text. When focused it can show an entirely different results view.

### Status bar
- Do not design over it. Two concerns: when to hide it (video, media) and not obstructing it. If content scrolls beneath it (safe-area-ignoring, transparent or no navigation bar), put a blur view or opaque color under it, though avoiding the situation is better.

### Tips
- Do not overcrowd: with a back button, add no more leading items; trailing items at most 3 in compact width, 4 in regular.
- Be consistent: do not mix glyph and text bar items; glyphs attract more attention (Wallet: title plus one bold add button).
- Push/pop can be customized with custom transitions without leaving hierarchical navigation.
- Spring loading: bar items can activate when a drag hovers; support via `UISpringLoadedInteractionSupporting` (adopted by `UIBarButtonItem`).
- Give bar items different placement per size class (Photos adapts positions and even a toolbar).
- Custom back button image: supply a custom mask image or you get clipping while popping.
- Keyboard accessory toolbar (Done, next action, Messages-style) is a valid toolbar use. Otherwise toolbar and tab bar are mutually exclusive on screen.
- By default tab and navigation bar backgrounds are transparent until content scrolls under; customize with `UITabBarAppearance` (and navigation counterpart), including scroll-edge versus standard appearances, fonts, opacity.
- Search tokens (iOS 13) combine common terms and undo with a tap; scope bars add a segmented control (e.g. current mailbox vs all) but keep it to that.

## APIs and code
- `UIBarButtonItem`, `.toolbar { ToolbarItem(placement: ...) }`, `UITabBarAppearance`, `UINavigationBarAppearance`, `UISearchController`, `UISearchToken`, scope buttons via `searchBar.scopeButtonTitles`, SwiftUI `.searchable`, `.searchScopes`, `inputAccessoryView`, `UISpringLoadedInteractionSupporting`.

## Pitfalls
- More than 5 tabs; tabs that appear/disappear or are disabled.
- Mixing text and glyph bar items; stacking leading items next to the back button.
- Toolbar and tab bar together (outside the keyboard accessory case).
- Custom back button without a mask.
- Content illegible under the status bar.

## Checklist
- [ ] Each bar is used for its role (navigate / act / search).
- [ ] Tab bar has under 5 items, each with icon and title, stable across launches.
- [ ] Trailing items stay within 3 (compact) or 4 (regular).
- [ ] Bar items are consistently glyphs or text.
- [ ] iPad uses sidebar or adapted bar placement via size classes.
- [ ] Search uses a real search bar, with scopes or tokens where helpful.
- [ ] Content under the status bar has a blur or opaque backing.
