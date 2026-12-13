# In-App Purchases and Subscriptions

> Book 3, User Experience, pp. 688-706. Use when: designing paywalls, upgrade prompts, trial flows, refund and subscription-status screens (the feel, not pricing or conversion copy).

## Core idea
IAP and subscriptions drive most iOS revenue, and a good purchase experience literally pays. The goal: sell, do not just state a price. People like being sold something when it is done with a human connection (Castro walks you through why you would love the product; a bare price tag does not). This chapter is about making the flow feel right, not pricing strategy or conversion tweaking.

## Guidance
### Show selling points clearly
- Clearly delineate what they have from what they get. Do not diminish the free tier; shift focus to how good the paid features are (Flighty, Craft Docs list free versus paid).
- Do not be boring: tailor the buying experience to the app's voice, with graphics that show what each feature does (Castro).

### Time to paywall
"Time to paywall" is the time from launch to the first sales prompt. A paywall right after launch feels icky even if well made. Techniques:
- Discoverability: show paid features in the interface (lock icon or "Pro" label) and show the paywall on interaction; users should not feel "gotcha'd". Optionally let people hide paid items. Natural touchpoints: Settings, after a big update (Apollo). Make it front and center without being obviously so.
- Onboarding paywall (for subscription-required apps, often SaaS): first tell people why they would want it, offer a read-only demo or sandbox mode (Buffer's tour). Expect drop-off; optimize for organic discoverers, not just web-app converts. Better they leave than pay for something they did not expect.
- Action-based: meter key actions (for example N posts) and/or days of use, or both, then present. Or show a subtle "Explore Pro" banner rather than a surprise modal; let them engage on their terms (like ratings prompt timing).

### Refunds
- Make refunds easy, with the system UI via `Transaction.beginRefundRequest`. Statuses: `.userCancelled`, `.success`. Better than support tickets or sending users to a URL. Use the result to tailor copy or offer more help.

### Timely information in-app
- Offer codes, subscription management: renewal date, current tier. Query with StoreKit (`product.subscriptionInfo`). Keep these in the app to reduce friction.

### Set expectations upfront
- Break a trial into three junctures: Today (trial begins, features free), Payment reminder date (push notification; also email if you have a backend, since push may not be granted), Charge date (trial ended, becomes paying). Apple recommends this flow too. Especially critical if the paywall is in onboarding.

### Be honest
- No hidden close buttons, no dishonest copy, no shady tricks. Shortcuts with payments are the quickest route to a bad reputation.

### Tailor promotional copy to state
- Track trial eligibility, trial used, reactivation etc. If eligible show "Try it Free for 7 Days"; once used, do not show it. StoreKit 2 makes testing these states easier. Getting this wrong undermines trust.

## APIs and code
```swift
try? await Transaction.beginRefundRequest(aTransaction)   // book shows the call without await/scene details
// Transaction.RefundRequestStatus: .userCancelled, .success

let info = myProduct.subscriptionInfo   // renewal, status, tier info
```
Note: in current StoreKit 2, `beginRefundRequest(in:)` needs a window scene; check the SDK signature.

## Pitfalls
- Paywall straight after launch, or modal ambush without user action.
- Hidden or tiny close button.
- Stale promo copy ("free trial") shown to users who already used it.
- Forcing support tickets for refunds.
- Surprising users with price or timing at trial end.
- Not testing the many states (trial, expired, reactivation).

## Checklist
- [ ] Free versus paid features clearly presented, without belittling free.
- [ ] Time to paywall is deliberate; not on first launch unless required.
- [ ] Paid features marked (lock/Pro) and discoverable; option to hide if feasible.
- [ ] If paywall in onboarding: value pitch and demo/sandbox mode first.
- [ ] Refund request via `beginRefundRequest` in-app.
- [ ] Renewal date, tier and offer codes visible in-app.
- [ ] Trial timeline (today, reminder, charge date) stated, reminder scheduled.
- [ ] Promo copy reflects trial eligibility and subscription state.
- [ ] Close button always visible; copy honest.
