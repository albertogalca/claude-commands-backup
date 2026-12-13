# Micro Animations

> Book 3, User Experience, pp. 791-802. Use when: deciding whether and how to add small feedback animations (taps, likes, banners, state changes) without overdoing it.

## Core idea
Micro animations are tiny animations, usually under one second, that add confidence and delight to an interaction. They help replace the physical feedback of hardware (the iPhone keyboard's key-pop is the model). They are additive: the action works without them, but feels better with them. They must be earned, or the app becomes a toy.

## Guidance

### Four purposes (one animation can serve several)
- Informational: the Messages "Delivered" label scaling and fading in, then fading out after a few seconds.
- Reinforce an action: key pop on the keyboard, a "posted" banner after sending a tweet.
- Direct attention: tooltips, a jiggle plus haptic on a disabled control that was tapped.
- Delight: like/favorite pops and scales.
- Combine purposes for the best results (the toaster banner reinforces and informs; a tooltip directs and informs).

### Timing and restraint
- Keep them under one second; snappier is better. The pointer hover animation would not work if it took two seconds.
- The user has an attention budget, and animation spends it fast. The author admits his own animations are usually too long.
- Add one only when it follows from something that happened and fits a purpose above. Never animate everything.
- Users see the same animation hundreds of times, so judge it by the hundredth view, not the first.

### Learn from the system
- A stock `Button`/`UIButton` fades on tap. Without it users wonder whether the tap registered or the app froze.
- Settings: after going back with the swipe gesture, the selected row fades out of its selected state. This shows where you came from.
- Short, single-purpose, never in the way. Copy that.

### Voice
- A serious, "all business" app still uses micro animations; they just look different (like button styling varies across apps). Voice decides the style, not whether they exist.
- Ask whether an animation can inform, ease anxiety (did I really delete that?), inform navigation, or delight.

### Build a reference library
- Keep notes or screenshots of micro animations you like, with what each was for and why it worked. This helps one-person teams spot where users expect them, where they are a pleasant surprise, and how other designers solved the same problem.

## Pitfalls
- Overdone animation: every element pops, scales and fades.
- Long durations that make the app feel slow.
- Animation with no triggering event or purpose.

## Checklist
- [ ] Each micro animation maps to a purpose: inform, reinforce, direct attention, or delight.
- [ ] Durations are under about one second.
- [ ] Animations follow from a user action or system event, not decoration.
- [ ] Tapping a tappable element gives visible feedback (stock button fade or equivalent).
- [ ] Transient confirmations (e.g. "Delivered") fade away on their own.
- [ ] Style matches the app's voice.
- [ ] Animations still feel fine on the hundredth viewing.
