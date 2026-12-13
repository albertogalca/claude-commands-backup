# The Fidelity Problem

> Book 2, Design, pp. 428-437. Use when: deciding whether to design in Figma/Sketch first or design in code (SwiftUI/UIKit), or when reviewing a high-fidelity mockup for real-world robustness.

## Core idea
After sketching, you choose when to pay the time cost: upfront with a pixel-perfect high-fidelity design, or later by finding the design in code. Neither is wrong; it depends on your skills, personality and team. The author mixes both: a half-finished Sketch file as a guideline, finishing in code.

## Guidance
### High fidelity (every flow, screen, button, color and copy defined)
Pros:
- Less guessing: hard questions (flows, button placement, text fit) are answered, and faster to resolve in a design tool than in code.
- Faster implementation: it is a blueprint, so developers can reason about technical questions.
- Predefined components: a design system (atomic design: small pieces compose into screens) makes new screens, e.g. Settings, trivial to assemble.
Cons:
- Time investment: done well it should take a while (colors, active/inactive states, flows).
- Golden path: mockups assume perfect data and text that fits. Real life has Dynamic Type, longer or shorter names, right-to-left text, clipped images, stacking, axis changes, dark mode, accessibility. Account for these yourself or challenge the designer to. Dribbble-style shots are often "too good to be true".

### Low fidelity (find it in code)
Pros:
- Instant gratification: progress and momentum; the app is on your device quickly.
- Design and implementation are married: SwiftUI gives visual feedback as you code, ending debates about storyboards vs code.
Cons:
- Time can be a gamble: you are tied to a simulator or device. Deep flows (three taps to reach a screen) are slow to iterate; if no shortcut exists, mock those in high fidelity.
- Lack of references: no design system to look up. Set up a loose design system somewhere (colors, type) so you do not need to boot the app to know a section header's color.
- The author's variant: a "low-fidelity" Figma/Sketch version of the wireframe that answers just enough (colors, font sizes).

### Choosing
- Teams skew toward high fidelity; solo you have freedom.
- Developers tend to dive into code; designers tend to polish first. Try the one you did not expect to work; you will learn something either way.
- With SwiftUI, coding the design is nearly as fast or faster for many people.

## Pitfalls
- Treating a polished mockup as validated: it hides long text, Dynamic Type, localization, dark mode.
- Designing in code with no written-down tokens, forcing you to read source to recall the system.

## Checklist
- [ ] A fidelity approach was chosen deliberately.
- [ ] Mockups were checked against Dynamic Type, long/short data, RTL, dark mode and accessibility.
- [ ] When designing in code, a loose design system (colors, type) is documented.
- [ ] Deeply nested screens have a quick way to be reached while iterating (or a hi-fi mock).
