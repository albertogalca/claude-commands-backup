# Building it: web (Stripe)

Read when the person wants the pricing page, upgrade moment, checkout and
cancel flow in their own code. Stripe names below were checked against
docs.stripe.com on 13 November 2026 (API version `2026-10-28.endive`). If the
project uses another payment provider, the design and the rules are the same;
read that provider's current docs for the calls.

Build in the project's own stack and components. Keep the `data-pw` marks in
the real markup so `shoot.mjs http://localhost:3000/pricing` checks the real
page against `offer.json`.

## The one rule

**No price is typed in the page.** Amounts, currency and intervals are read
from Stripe (or from one shared price file that also creates the Stripe
prices), so the page can never disagree with the charge. Give each price a
`lookup_key` and fetch by it:

```js
const { data: prices } = await stripe.prices.list({
  lookup_keys: ["pro_yearly", "pro_monthly"],
  expand: ["data.product"],
});
```

Savings and per-month figures are worked out from those amounts with the same
rule as `offer.mjs`: savings rounded down, per-month rounded to the cent.

## 1. Starting the subscription

Stripe Checkout, hosted, is the least to build and its final button and
disclosures are Stripe's. The shape, from Stripe's own example:

```js
const session = await stripe.checkout.sessions.create({
  mode: "subscription",
  success_url: "https://example.com/welcome?session_id={CHECKOUT_SESSION_ID}",
  cancel_url: "https://example.com/pricing",
  line_items: [{ price: priceId, quantity: 1 }],
  subscription_data: {
    trial_period_days: 7,                       // only if offer.json has a trial
  },
});
// redirect to session.url
```

Things that changed or bite:

- **`ui_mode` values were renamed in 2026.** They are `hosted_page` (the
  default), `embedded_page`, `form` and `elements`. The old `hosted`,
  `embedded` and `custom` now fail.
- **A trial without a card:** `payment_method_collection: "if_required"`, and
  decide what happens at the end with
  `subscription_data.trial_settings.end_behavior.missing_payment_method`:
  `"cancel"`, `"pause"` or `"create_invoice"`. With no card, "cancel" or
  "pause" is the honest default: nobody is charged by surprise.
- **Tax in the price:** a price's `tax_behavior` is `inclusive` or
  `exclusive` and can't be changed later. Consumers in the EU and UK must see
  the total with tax (rules.md): use `inclusive` for those prices.
- **Local currency:** Adaptive Pricing shows local currency in Checkout and
  the customer pays a 2 to 4% conversion fee. If the page shows one currency
  and Checkout another, say so on the page.
- **Stripe as the seller:** Managed Payments (`managed_payments: { enabled: true }`)
  makes Stripe the merchant of record for digital products, handling tax in
  80+ countries. It works with Checkout and Payment Links only and needs
  Stripe's approval.

**Your own button before Checkout** ("Start 7-day free trial",
`data-pw="cta"`) is not the final order button: Stripe's is. If you build the
payment form yourself (`elements`), then yours is the final button: mark it
`data-pw="pay"` and give it words that name the payment, with the plan, total
per period, renewal and cancel terms directly above it (rules.md, EU).

## 2. Opening and closing access

Don't unlock on the redirect alone. Listen to webhooks and verify the
signature:

| Event | Do |
|---|---|
| `checkout.session.completed` | Link the Stripe customer to your user. |
| `customer.subscription.created` / `.updated` | Store status, plan, `current_period_end`, `cancel_at_period_end`, `trial_end`. |
| `invoice.paid` | Access is good while the subscription's status is `active` (or `trialing`). |
| `invoice.payment_failed` | Tell the customer and send them to update their card. Keep access through Stripe's retries, then close it. |
| `customer.subscription.deleted` | Close access. |

Stripe now recommends its Entitlements API for this: attach features to
products, listen to `entitlements.active_entitlement_summary.updated`, and
read the customer's active entitlements instead of deriving them from plans.

## 3. What the page promised, kept

- **The trial reminder.** Turn on Stripe's "Send a reminder email 7 days
  before a free trial ends" (for a shorter trial the email goes when the trial
  starts). For a reminder timed like the timeline on the page, handle
  `customer.subscription.trial_will_end` (sent 3 days before by default) and
  send your own, with the date and the amount. Card networks have their own rules for
  trial offers; Stripe's
  [trial compliance page](https://docs.stripe.com/billing/subscriptions/trials/manage-trial-compliance)
  says what it handles for you.
- **Cancelling online.** Either Stripe's customer portal (cancel is on by
  default, at once or at period end; a cancellation-reason question is on by
  default; plan switching and retention coupons are off until you enable
  them), or your own cancel page that sets `cancel_at_period_end: true` and
  shows "You keep access until <date>". Either way it is reachable from the
  account page in as few steps as joining, with a working cancel button on
  the first view (`data-pw="cancel"`). A retention offer sits beside that
  button, never in front of it.
- **Withdrawing (EU consumers, since 19 June 2026).** A "Withdraw from
  contract" function in the account area during the first 14 days, a "Confirm
  withdrawal" step, and an acknowledgement by email. If the product starts at
  once and you rely on the digital-content exception, collect the consent and
  acknowledgement with an unticked box at checkout and keep the record.
- **The receipt.** After paying: what was bought, the amount, when it renews,
  how to cancel. One screen and one email.

## 4. The pricing page itself

- The plans, their order and the selected one come from the same data as the
  mockup. The monthly/yearly switch, if there is one, opens on the plan
  marked default in `offer.json`.
- Show what is charged **today** and what **later**, in words, by the button.
- Stripe's embeddable `<stripe-pricing-table>` is the quick version: up to
  four products per interval, set up in the Dashboard. It gives up the design;
  use it only when the page isn't the product's main sales surface.
- The upgrade moment is a real dialog (`<dialog>` or `role="dialog"`) with
  focus trapped, Escape to close, and a visible close button.

## 5. Prove it

1. `node <skill>/scripts/shoot.mjs http://localhost:3000/pricing http://localhost:3000/account/cancel`
   with the marks in place. No FAIL at 390 and 1440.
2. In Stripe test mode: subscribe, see access open from the webhook; cancel,
   see "access until"; let a trial end with and without a card.
3. Compare the amounts on the page with the Checkout page and the receipt.
   One figure, three places.
4. Keyboard only: reach every plan, the button and the close. Read the page
   with a screen reader once: the price and the terms are announced.

## Analytics: see where people leave

Send these events with whatever the product already uses (PostHog,
Amplitude, Mixpanel, Firebase, RevenueCat's own): `onboarding_step_viewed`
(step id), `onboarding_answer` (question id, answer), `onboarding_completed`,
`paywall_viewed` (placement, variant A or B), `plan_selected`,
`purchase_started`, `trial_started` / `purchase_completed`, `paywall_closed`,
`abandon_offer_viewed` / `abandon_offer_accepted`, `permission_prompted` /
`permission_granted`. The variant goes on every event after the paywall, so
the A/B pair can be judged on money per paywall view after refunds.
