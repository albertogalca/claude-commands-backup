# Custom View Controller Transitions

> Book 3, User Experience, pp. 752-774. Use when: building custom UIKit present/dismiss transitions, interactive dismissal, dimming chrome, or deciding whether a custom transition is warranted.

## Core idea
Custom transitions add delight when they are noticed only as nice, not as obstacles (Photos expanding a photo, App Store Today). Best ones feel utilitarian and playful at once, keep stock duration, and ideally are interactive and interruptible (swipe back mid-transition). The API is confusing because many objects participate; learn what each one does and use only what you need. UIKit only; SwiftUI's closest analog is `.matchedGeometryEffect`.

## Guidance
### Stock first
- `modalPresentationStyle`: `.automatic`, `.currentContext`, `.none`, `.fullScreen`, `.pageSheet` (card, rounded top), `.formSheet` (centered; same as page sheet unless regular size class; size via `preferredContentSize`), `.overFullScreen` (keeps views underneath, good for blur or transparency), `.custom`.
- `modalTransitionStyle` (cross dissolve, page curl, etc.) is separate: presentation style says where it goes, transition style says how it animates. Some combine, and partial curl requires full screen.
- Bottom sheets with detents do not need a custom transition: use `sheetPresentationController` (`UISheetPresentationController`) and set `detents`.
- Full-screen styles remove the views underneath; use `.overFullScreen` if you want to see content through blur.

### The objects
Ones you make:
- Transitioning delegate (required, `UIViewControllerTransitioningDelegate`): the "brains". Vends animation controllers, interactive controllers, and a presentation controller. Keep a strong reference (typically in the presenting view controller) and assign to the presented controller's `transitioningDelegate`.
- Animation controller (`UIViewControllerAnimatedTransitioning`): runs the animation and declares duration (`transitionDuration(using:)`, `animateTransition(using:)`). It does not decide the final frame (the presentation controller does).
- Interactive controller: easiest is `UIPercentDrivenInteractiveTransition`, vended via `interactionControllerForDismissal(using:)`; update progress from a gesture.
- Presentation controller (subclass `UIPresentationController`): chrome such as a dimming view, final frame via `frameOfPresentedViewInContainerView`, trait/size class reactions, and the pan gesture for swipe-to-dismiss (add in `presentationTransitionDidEnd`).
Ones UIKit makes:
- Transition coordinator (`transitionCoordinator`): `animate(alongsideTransition:completion:)` to run extra animations in the same group; handle `context.isCancelled`.
- Transition context (`UIViewControllerContextTransitioning` for animators; coordinator context for coordinators): container view, from/to controllers and views, cancelled or finished state.

### Animator flow
1. Get containerView and from/to views and controllers from the context.
2. Put them in starting positions.
3. Animate (e.g. spring `usingSpringWithDamping: 0.8`, velocity 0.9).
4. In completion: remove views as needed and call `completeTransition(!transitionContext.transitionWasCancelled)`.

### Tips
- Use only what you need: tint/animate the presenting view alongside via coordinator only; vend just an animator if you only change the presented frame.
- Good places to use them: onboarding or very early in the app. High payoff, high risk: a heavy or in-the-way transition can lose people early.
- Kick-off is two steps: `modalPresentationStyle = .custom`, then set `transitioningDelegate`. (Book's sample used `.overFullScreen` with a delegate.)

## APIs and code
```swift
vc.transitioningDelegate = customTransitionDelegate   // keep a strong ref
vc.modalPresentationStyle = .custom
present(vc, animated: true)

// Presentation controller
override var frameOfPresentedViewInContainerView: CGRect { /* final frame */ }
override func presentationTransitionWillBegin() {
    dimmingView.alpha = 0; containerView?.insertSubview(dimmingView, at: 0)
    presentedViewController.transitionCoordinator?.animate(alongsideTransition: { _ in
        self.dimmingView.alpha = 1 }, completion: { ctx in if ctx.isCancelled { self.dimmingView.alpha = 0 } })
}

// Animator completion
let succeeded = !transitionContext.transitionWasCancelled
transitionContext.completeTransition(succeeded)

// Native sheet
if let sheet = vc.sheetPresentationController { sheet.detents = [.medium(), .large()] }
```

## Pitfalls
- Not retaining the transitioning delegate (it deallocates and the transition vanishes).
- Putting final-frame logic in the animator instead of the presentation controller.
- Forgetting `completeTransition` or mishandling the cancelled case (views left behind).
- Using full screen style and wondering why underlying views disappear.
- Building a custom presentation for something detents already do.
- Transitions longer or heavier than stock.

## Checklist
- [ ] A stock presentation style or sheet detent was considered first.
- [ ] Transitioning delegate strongly held.
- [ ] Final frame comes from the presentation controller.
- [ ] Animator calls `completeTransition` with the cancelled state handled.
- [ ] Interactive dismissal supported where natural (`UIPercentDrivenInteractiveTransition`).
- [ ] Duration comparable to stock transitions.
- [ ] Only the objects needed are implemented.
- [ ] SwiftUI equivalent uses `matchedGeometryEffect`.
