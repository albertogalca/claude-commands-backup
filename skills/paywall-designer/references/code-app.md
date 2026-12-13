# Building it: iPhone (SwiftUI and StoreKit)

Read when the person wants the paywall in their app. API names below were
checked against Apple's documentation on 13 November 2026 (newest iOS: 27).
Build after every step: the compiler and the simulator are the check, not
this file.

## The one rule

**No price is typed in code.** Every amount, period and trial length on the
screen comes from StoreKit at run time (`product.displayPrice`,
`product.subscription`). That way each country sees its own currency, a price
changed in App Store Connect shows up without a release, and the screen can
never disagree with what Apple charges. The mockup's figures came from
`offer.json`; the products in App Store Connect must be set to the same.

## 1. Products

In App Store Connect (and in a local `Products.storekit` file for testing in
Xcode): one subscription group, one product per plan in `offer.json`, the
trial as an introductory offer on the plan that has it. Product ids go in one
place in code.

## 2. The store

```swift
import StoreKit
import Observation

@MainActor @Observable
final class Store {
    static let ids = ["app.yearly", "app.monthly"]          // your product ids

    private(set) var products: [Product] = []
    private(set) var isSubscribed = false
    private(set) var trialEligible = false
    private var updates: Task<Void, Never>?

    init() {
        // Renewals, refunds and purchases made elsewhere arrive here.
        updates = Task { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let transaction) = result { await transaction.finish() }
                await self?.refresh()
            }
        }
    }

    func load() async {
        let found = (try? await Product.products(for: Self.ids)) ?? []
        products = Self.ids.compactMap { id in found.first { $0.id == id } }   // keep your order
        if let subscription = products.first?.subscription {
            trialEligible = await subscription.isEligibleForIntroOffer
        }
        await refresh()
    }

    func refresh() async {
        var active = false
        for await result in Transaction.currentEntitlements {
            if case .verified(let transaction) = result, transaction.revocationDate == nil { active = true }
        }
        isSubscribed = active
    }

    /// Call with the result of the purchase action. Returns true when access should open.
    func handle(_ result: Product.PurchaseResult) async -> Bool {
        guard case .success(.verified(let transaction)) = result else { return false }   // cancelled, pending or unverified
        await transaction.finish()
        await refresh()
        return true
    }

    func restore() async {
        try? await AppStore.sync()      // only ever from the person pressing Restore
        await refresh()
    }
}
```

`isEligibleForIntroOffer` matters to honesty: someone who already used the
trial must not see "7 days free". Branch the button and the renewal line on
it.

## 3. The words, from StoreKit

```swift
extension Product {
    /// "$59.99 per year": the amount charged, for data-pw="billed".
    var billedLine: String {
        guard let period = subscription?.subscriptionPeriod else { return displayPrice }
        return "\(displayPrice) per \(period.words)"
    }
    /// "$5.00/month": only ever shown smaller than billedLine.
    var perMonthLine: String? {
        guard let period = subscription?.subscriptionPeriod, period.unit == .year else { return nil }
        return (price / Decimal(12 * period.value)).formatted(priceFormatStyle) + "/month"
    }
    /// 7, when this plan has a free trial the person can still use.
    func trialDays(eligible: Bool) -> Int? {
        guard eligible, let offer = subscription?.introductoryOffer, offer.paymentMode == .freeTrial else { return nil }
        return offer.period.days
    }
}

extension Product.SubscriptionPeriod {
    var days: Int {
        switch unit {
        case .day: value
        case .week: value * 7
        case .month: value * 30
        case .year: value * 365
        @unknown default: value
        }
    }
    var words: String {
        let name = switch unit {
        case .day: "day"
        case .week: "week"
        case .month: "month"
        case .year: "year"
        @unknown default: "period"
        }
        return value == 1 ? name : "\(value) \(name)s"
    }
}
```

Localise these strings with the rest of the app (String Catalog); the logic
stays the same.

## 4. The paywall view

Build the chosen design with the app's own tokens. The parts that must not go
missing, in SwiftUI terms:

```swift
struct Paywall: View {
    @Environment(Store.self) private var store
    @Environment(\.purchase) private var purchase          // iOS 17+
    @Environment(\.dismiss) private var dismiss
    @State private var selected: Product?
    @State private var working = false
    @State private var problem: String?

    var body: some View {
        VStack(spacing: 0) {
            // ...the design: headline, the answer to the leading doubt, the plans...

            Button(buttonTitle) { Task { await buy() } }
                .disabled(selected == nil || working)

            if let plan = selected {
                Text(renewalLine(for: plan))                // what is charged, when, that it renews
                    .font(.footnote)
            }

            HStack {
                Button("Restore Purchases") { Task { await store.restore(); if store.isSubscribed { dismiss() } } }
                Link("Terms of Use", destination: URL(string: "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/")!)
                Link("Privacy Policy", destination: URL(string: "https://example.com/privacy")!)   // yours
            }
            .font(.footnote)
        }
        .overlay(alignment: .topTrailing) {
            Button { dismiss() } label: { Image(systemName: "xmark") }
                .frame(width: 44, height: 44)               // there from the first frame
                .accessibilityLabel("Close")
        }
        .task { if store.products.isEmpty { await store.load() }; selected = store.products.first }
        .alert("Couldn't complete the purchase", isPresented: .constant(problem != nil)) {
            Button("OK") { problem = nil }
        } message: { Text(problem ?? "") }
    }

    private var buttonTitle: String {
        guard let plan = selected else { return "Subscribe" }
        if let days = plan.trialDays(eligible: store.trialEligible) { return "Start \(days)-day free trial" }
        return "Subscribe for \(plan.displayPrice)"
    }

    private func renewalLine(for plan: Product) -> String {
        let renews = "Renews until you cancel. Cancel any time in Settings."
        if let days = plan.trialDays(eligible: store.trialEligible) {
            return "\(days) days free, then \(plan.billedLine). \(renews)"
        }
        return "\(plan.billedLine). \(renews)"
    }

    private func buy() async {
        guard let plan = selected else { return }
        working = true; defer { working = false }
        do {
            if await store.handle(try await purchase(plan)) { dismiss() }
        } catch { problem = error.localizedDescription }
    }
}
```

Use the standard Apple EULA link above only if the app has no custom one.
Design the states the mockup had: loading (prices not yet fetched: show the
layout with the price lines redacted, never a made-up price), purchase in
progress, failure, and already subscribed.

## 5. What the screen promised, kept

- **The reminder.** If the timeline says "we remind you two days before",
  schedule it when the trial starts: ask for notification permission right
  after the purchase succeeds ("So we can remind you before the trial ends"),
  then add a `UNCalendarNotificationTrigger` or `UNTimeIntervalNotificationTrigger`
  for `trialDays - 2` days, with the date and the amount in the text. If
  permission is refused, send it by email if you have one, or change the
  screen's promise. Never promise a reminder the app can't send.
- **Cancelling.** On the account screen: `.manageSubscriptionsSheet(isPresented:)`
  opens Apple's own manage and cancel screen. Two taps from the paywall's
  promise to the cancel button.
- **Unlocking.** Gate features on `store.isSubscribed`, refreshed at launch
  and from `Transaction.updates`. For a server, verify with the App Store
  Server API; don't trust the device alone.

## 6. Apple's ready-made view, when custom isn't needed

`SubscriptionStoreView(groupID:)` (iOS 17) draws a compliant purchase screen
with your marketing content on top. Add `.storeButton(.visible, for: .restorePurchases)`,
`.storeButton(.visible, for: .policies)` and
`.subscriptionStorePolicyDestination(url:for:)`. It gives up most of the
design. Use it for a first version or a settings-screen upgrade, and the
custom view for the screen that matters.

## 7. With RevenueCat

Same design, different plumbing (SDK 5, checked against its source):
`Purchases.configure(withAPIKey:appUserID:)` at launch;
`try await Purchases.shared.offerings()` then `offerings.current?.availablePackages`;
`try await Purchases.shared.purchase(package:)`;
`try await Purchases.shared.restorePurchases()`;
access from `customerInfo.entitlements["pro"]?.isActive`. Prices still come
from the store: `package.storeProduct.localizedPriceString`. For Expo, React
Native or Flutter, use RevenueCat's SDK for that framework and read its
current docs before writing calls.

## 8. Prove it

1. Run in the simulator with the `.storekit` file. Screenshot the paywall and
   put it beside the mockup. Same hierarchy, same words, same sizes.
2. Buy, cancel the sheet, restore, and open the app already subscribed. Each
   state looks designed.
3. Switch the simulator's region and language: the price follows, nothing
   clips.
4. Set Dynamic Type two steps larger: the amount charged and the renewal line
   are still on screen.
5. Before submitting: the store page's subscription description says the same
   price and trial as the screen (rules.md).

## Analytics: see where people leave

Send these events with whatever the product already uses (PostHog,
Amplitude, Mixpanel, Firebase, RevenueCat's own): `onboarding_step_viewed`
(step id), `onboarding_answer` (question id, answer), `onboarding_completed`,
`paywall_viewed` (placement, variant A or B), `plan_selected`,
`purchase_started`, `trial_started` / `purchase_completed`, `paywall_closed`,
`abandon_offer_viewed` / `abandon_offer_accepted`, `permission_prompted` /
`permission_granted`. The variant goes on every event after the paywall, so
the A/B pair can be judged on money per paywall view after refunds.
