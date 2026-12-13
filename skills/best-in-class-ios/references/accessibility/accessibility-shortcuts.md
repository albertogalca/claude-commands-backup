# Accessibility Shortcuts (and Epilogue: Are You Done?)

> Book 1, Accessibility, pp. 378-386 (epilogue pp. 384-386 merged). Use when: setting up fast ways to toggle accessibility features while testing, or when deciding how seriously to treat accessibility work.

## Core idea
Testing with the real technologies, often, is the best accessibility testing. iOS lets you toggle them in seconds, so there is no excuse to skip it. And accessibility work is never "done": it is about people, and a daily practice.

## Guidance

### Fast toggles (use them constantly)
- Accessibility Shortcut: Settings > Accessibility > Accessibility Shortcut, choose features. Triple-press the side/sleep-wake button (home button on older devices) to toggle VoiceOver, change Dynamic Type, etc. The author's most-used test technique.
- Control Center: add accessibility shortcut controls in Settings > Control Center, plus a dedicated Text Size control for Dynamic Type; long press the icon for options.
- Screen Curtain: with VoiceOver on, three-finger triple tap toggles a fully black screen. The best VoiceOver test: you cannot fall back on visuals. Also the strongest way to show teammates why accessibility matters.
- Siri and Shortcuts: Shortcuts gallery has accessibility actions (say "toggle increase contrast"). Build combined shortcuts for frequent test setups, e.g. "Test Type" = large Dynamic Type plus Bold Text.

### Epilogue message
- Accessibility programming is about people; code is the easy part. "We will fix it next sprint" tends to become never.
- There is no finish line: zero Inspector errors, a passed audit, or testing at work do not mean done. Reaching out to people with real disabilities is part of it.
- Aim to make the app better than yesterday, daily. Never being done is described as a privilege and responsibility.

## Pitfalls
- Relying on feature flips or Settings detours slows testing and reduces how often you test.
- Treating audits or tooling as completion.

## Checklist
- [ ] Accessibility Shortcut configured on the test device.
- [ ] Control Center has accessibility and Text Size controls.
- [ ] Key flows completed with Screen Curtain on.
- [ ] Shortcuts exist for common combined test setups.
- [ ] Accessibility is tracked as ongoing work, not a one-time task.
