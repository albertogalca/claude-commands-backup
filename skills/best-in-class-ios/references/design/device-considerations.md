# Device Considerations

> Book 2, Design, pp. 572-584. Use when: handling safe areas, the status bar, notch/home indicator, or designing iPad vs iPhone layouts, multitasking and sidebars.

## Core idea
Apple controls the hardware, but form factors still vary. Do not interfere with known system areas (safe area, status bar), and design iPad deliberately instead of blowing up the phone UI. Think "lots of space vs limited space", not "iPhone vs iPad".

## Guidance
### Safe area
- The safe area keeps content clear of the notch, home indicator and similar. Designers should know margins differ by device (home indicator vs SE-style without one). If you follow the safe area, you rarely need to worry.
- Going beyond it (more immersion) is almost only for media and games.

### Status bar
- Present nearly always; it holds critical info. You may animate it away or change it to light/dark content, but do not intentionally hide it to replace it with your own (uncanny valley).
- When content scrolls beneath it, add a blur (material) under the status bar to preserve legibility.

### iPhone vs iPad
- Do not ship iPad until you have been intentional about its design; a stretched phone app is a baseline at best.
- On iPhone people want to see or do something relatively quickly; on iPad they want to see and do more and have more time, often with keyboard, mouse or Pencil. Optimize for that.
- Reduce modality (covers context, confuses navigation flows, often misused): edit inline (rename, change quantity), and move info into persistent places (Calendar moved its popover data into a sidebar). Applies to iPhone too.
- Multitasking: Slide Over, side-by-side resizable, multiple windows. Your "iPhone" layout will appear on iPad; the reverse is not as true. Use size classes.
- Flatten navigation with sidebars: define "easier" as fewer taps. Saving taps is one of the highest-impact tweaks.

## APIs and code
Safe area layout guide / `safeAreaInsets`, `.ignoresSafeArea()`, `prefersStatusBarHidden`, `preferredStatusBarStyle`, `UIVisualEffectView`, size classes (`horizontalSizeClass`), sidebars via split views.

## Pitfalls
- Content under the notch or home indicator.
- Custom replacement of the status bar.
- Illegible content scrolling under the status bar.
- Scaling the phone UI to iPad unchanged; modal-heavy iPad flows.
- Assuming iPad means regular size class.

## Checklist
- [ ] Layouts respect safe areas on notched and non-notched devices.
- [ ] Status bar remains visible except for media/games and has a blur or backing when content scrolls underneath.
- [ ] iPad design uses extra space (sidebar, inline edit, more info visible).
- [ ] Layouts adapt via size classes, tested in Slide Over and split view.
- [ ] Taps to reach key content are minimized on iPad.
