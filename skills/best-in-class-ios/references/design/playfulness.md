# Playfulness

> Book 2, Design, pp. 551-562. Use when: adding delight, micro-interactions, easter eggs or playful copy without hurting usability.

## Core idea
A dash of playfulness, a micro animation or unexpected interaction, makes people feel connected and "seen". It cannot be forced; it should be intuitive to the context. Guiding rule: use as much as needed, but as little as possible. Users come to get something done, and overuse saturates the effect.

## Guidance
### Sources of playfulness
- Physical metaphors and physics: iOS 7's Lock Screen camera slide that bounces when "dropped"; skeuomorphism existed to bridge people from physical objects; scrolling itself is a physics metaphor. Pushed things slide, dropped things accelerate. Button scale on press and release; a Picture-in-Picture window that snaps to a corner. Tactile feedback is as good for usability as for fun. Developers can use UIKit Dynamics.
- Surprise and delight: e.g. tilting the device (accelerometer) to reveal clipped regions of a full-screen image.
- Novelty: holiday-themed touches, Twitter's birthday balloons, easter eggs (an ominous "password" field in settings), unlockable icons. Can build community.
- Copy: playful text is hard; do not be patronizing in errors. Use low-impact moments (a sign-up form noticing it is the user's birthday). Test with people.

### Criteria for a playful feature
- Not critical: nothing is lost if it is never discovered.
- Does not get in the way or annoy.
- There is another, conventional way to reach the same function (e.g. also allow swipe to pan the image, not only tilt).

## APIs and code
UIKit Dynamics (`UIDynamicAnimator`), `CoreMotion` (`CMMotionManager`) for tilt, spring animations; none shown in code.

## Pitfalls
- Making playfulness the only way to do something.
- Playful copy on errors or high-stress moments.
- Too many novelties, which turn into roadblocks.
- Forcing it where it does not fit.

## Checklist
- [ ] Each playful touch is optional and ignorable.
- [ ] A conventional alternative exists for any hidden interaction.
- [ ] Playful copy avoids errors and tested well with real people.
- [ ] Frequency is low enough to stay special.
- [ ] Physics-based motion follows real-world expectations.
