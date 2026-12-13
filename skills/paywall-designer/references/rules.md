# The rules, as a checklist

A designer's checklist, not legal advice. Read on 13 November 2026; the
quotes, links and the edge cases are in [rules-detail.md](rules-detail.md).
`shoot.mjs` checks what it can on the rendered screens.

## iPhone (Apple)

- [ ] The sign-up screen shows the plan's name, length, what it gives, and
      the full price. The **amount charged is the biggest price**; a
      per-month figure sits beside it, smaller.
- [ ] A trial says how long it lasts and what is charged after it.
- [ ] **Restore Purchases**, **Terms of Use** and **Privacy Policy** are on
      the paywall.
- [ ] No switch that adds or removes the trial (rejected since January 2026).
      Plans instead.
- [ ] The trial is not louder than the price.
- [ ] No registration required for features that don't need an account.
- [ ] Notifications and tracking are asked for with the system prompt, after
      a pre-prompt in your own words if you like; never with a fake one.
- [ ] Linking to a web checkout from inside the app: allowed in the US and
      (with fees) the EU, Japan and Brazil; not elsewhere. Details in
      rules-detail.md.

## Web, selling to consumers in the EU and UK

- [ ] Prices include VAT, and say so next to the price.
- [ ] Directly before the final button: plan, total per period, when it
      renews, how to cancel (`data-pw="summary"`).
- [ ] The final button says it means paying ("Pay €15 and subscribe").
- [ ] No extras ticked in advance.
- [ ] A "Withdraw from contract" function during the 14 days (EU, since
      19 June 2026).
- [ ] Cancelling online, in as few steps as joining.

## Everywhere

- [ ] No countdown or "limited time" without a real deadline that is the
      same for everyone.
- [ ] No rating, review, count or quote without a source.
- [ ] No "was" price nobody paid.
- [ ] A free trial that renews: a reminder before it charges (Stripe sends
      one; on iPhone, a notification you schedule).
