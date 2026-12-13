# The onboarding

Read before Step 2. The onboarding is the part of the funnel that decides the
sale. Most purchases in a subscription app happen in the first session, so
the screens before the paywall are the paywall's argument, not a welcome
tour. Design them to convert, and design them with the paywall as one flow.

## 1. The rule that makes it work

**Every screen has one job, and every question changes something.** A
question earns its screen only if its answer visibly changes what comes
after: the result, the plan, the paywall's headline, the default plan, the
first notification. Mark each question `data-ask="<id>"` and each place its
answer shows up again `data-uses="<id>"`. The check fails a question whose
answer is never used.

Asking for a name, an age or a gender and never using it is the most common
onboarding filler. So is a feature tour. Both are cut.

## 2. iPhone: the order

| # | Screen | Its one job | Words |
|---|---|---|---|
| 1 | **Promise** | The exact promise from the ad or store page, one product visual, one button | ≤ 15 |
| 2 | **Goal** | One question with 3 to 5 big answer cards; a tap moves on by itself | ≤ 12 + answers |
| 3–6 | **Questions that change the output** | One per screen, a progress bar that moves fast early, the previous answer echoed back | ≤ 20 each |
| — | **Permission** (only if the promise needs it) | A screen in the app's words with **one** button ("Continue"), then the system prompt. No "Not now" on it (Apple HIG) | ≤ 25 |
| 6b | **The personal number** | One number counted from their answers and real data that reframes the problem: Opal's years on your phone, "9 GO days at Linda Mar in October, 4 on your weekends", with the calendar or chart it was counted from. Real data only; say where it comes from in `flow.json` | ≤ 20 |
| 6c | **When** (the commitment) | They choose when they'll use it (the alert time, the session time), shown as the real thing they will get (the notification). Ask the notification permission right after, before any screen promises a reminder or an alert. The paywall and the after-yes use the choice | ≤ 25 |
| 7 | **Result** (plan ready) | The first win, real, built from the answers, free | ≤ 25 |
| 8 | **Paywall** | Picks up from the result: "keep this" | ≤ 60, legal line included |
| 9a | **No** | One offer, shown once, then into the free product | ≤ 25 |
| 9b | **Yes** | What was bought, when it charges, how to stop; then the notification ask if not asked yet | ≤ 45 |

**Length by category.** Utilities and tools: 3 to 6 screens before the
paywall. Health, fitness, learning, money: 8 to 20, but only when every
answer changes the plan. Length cuts both ways in the data (one app lost 13%
of conversions by shortening; Headspace lost 38% of people inside its
onboarding), so the length is a test, not a rule: the A/B pair can differ in
it.

**Spread the doubts across the flow.** Each doubt from `talk.json` is
answered where it arises, so the paywall carries only what is left:

| Doubt | Answered on |
|---|---|
| fit ("will it work for me") | the result screen |
| trust ("who are these people") | the promise or a question screen (a real, sourced proof) |
| commitment ("I'll forget to cancel") | the paywall's timeline |
| price ("is it worth it") | the plan card (the saving) and the result (what they'd lose) |

## 3. Web SaaS

Sign-up (one tap: Google or Apple, no form), then one or two questions that
change the empty state (role, what they're making), then a first win in
under two minutes (a template filled with their data, an import). The upgrade
comes at the **usage wall**, never at sign-up: the moment they reach for the
paid thing, showing that thing.

## 4. Web-to-app quiz funnel

For apps that buy traffic on Meta or TikTok: ad, then a quiz page with no
menu, the same promise as the ad, then the questions, then the email once
they've put work in and before the result, then the result built from their
answers, then checkout on the web (price with tax, the intro price and the
price after), at most one upsell, then the app download with sign-in by
magic link. The app opens already set up. Apple's rules for linking out from
inside the app do not apply here (the person pays before installing); the
web's rules do (rules.md, web).

## 5. Banned (cargo cult)

- Feature-tour carousels.
- "Analysing your answers…" loaders with made-up percentages. A loader that
  really computes for under two seconds is fine.
- Pledges and "commit" signatures outside health habits.
- A "your plan is reserved until 15:00" timer.
- Asking for a rating during onboarding or before the person has used the
  app. Apple's HIG: "Avoid asking for a rating on first launch or during
  onboarding."
- "Personalised" charts or plans that are the same for everyone.
- Account sign-up before any value, unless the app truly needs an account
  (Apple 5.1.1: apps may not require registration for features that don't
  need it).
- A result screen that doesn't use the answers. If the answers don't change
  it, the questions were filler.

## 6. What to measure

The code step adds these events, so the owner can see where people leave:
`onboarding_step_viewed` (step id), `onboarding_answer` (question id, answer),
`onboarding_completed`, `paywall_viewed` (placement, variant),
`plan_selected`, `purchase_started`, `trial_started` / `purchase_completed`,
`paywall_closed`, `abandon_offer_viewed` / `accepted`, `permission_prompted`
/ `granted`. Then: continue rate per screen, completion, paywall view to
trial, trial to paid, refunds, day-7 retention. On web-to-app also email
capture and the share who open the app after paying.

## 7. What the skill needs to know (Step 0)

The traffic source and its exact promise; the first win and whether it can
happen in session one; which inputs change the output; the category; whether
an account is truly needed; which permissions the promise needs; current
funnel numbers if any. If there is an existing onboarding, rebuild it and
check it like the paywall (the "before").

## 8. The evidence behind it

Read from the sources on 13 November 2026. Vendor data is marked; most of
it is observational, so treat it as direction, not proof.

- **The first session is the sale.** 89.4% of trial starts happen on day 0
  (Adapty, vendor, 16k apps). Paywalls shown in onboarding convert 0.85% of
  views against 0.23% for later ones, and 93% of first purchases come within
  24 hours of install (Adapty, vendor, 78k paywalls).
- **Ask for the account later.** Duolingo: "simply moving the sign-up
  screen back a few steps led to about a 20% increase in DAUs" (company
  report, 2017). Forcing an account makes 18% abandon a checkout (Baymard).
- **Questions that lead somewhere.** Headspace with Irrational Labs: a short
  quiz plus a matched course doubled course starts (31% to 63%), though days
  meditated didn't change. An app-unnamed Adapty test: questions plus a sample
  lesson beat either alone (trial starts +25%, vendor).
- **Ask for reminders when they make sense.** Calm: under 1% set a reminder
  from Settings; a prompt after the first session got 40% (Amplitude, vendor,
  2016).
- **Paywall in pages.** Multi-page onboarding paywalls converted 12.4% vs
  9.1% single-page (Superwall, vendor, nothing controlled).
- **Loaders.** Showing real work can raise trust (Buell & Norton, 2011);
  removing a fake loader raised one app's trial conversion 22% (Adapty,
  vendor). Real and short, or none.
- **Progress bars.** A constant-speed bar did not reduce drop-off across 32
  experiments; fast-then-slow did (Villar et al., 2013, web surveys).
- **What it costs to trick people.** Aggressive dark patterns nearly
  quadrupled sign-ups and caused backlash (Luguri & Strahilevitz, 2021);
  Amazon paid $2.5B over Prime sign-up (FTC, 2025); Noom settled for $62M
  over its "risk-free" trial (2022). Apple counts "excessive refund requests"
  as a sign of low quality (5.6.4).
- **A personal number, then the ask.** Opal put its paywall right after a
  report that turns your daily phone hours into years of your life; trial
  starts reportedly went from 7% to 17% of downloads (founder, via a
  third-party summary of a podcast).
- **Choosing when.** Headspace: a step where people chose when and how to
  meditate gave +7.5% app opens (Irrational Labs). Implementation
  intentions have a medium-to-large effect on follow-through (Gollwitzer &
  Sheeran 2006, d ≈ 0.65).
- **More questions can sell more,** while each one is used: Cal AI's
  founder says adding questions raised conversion. Opal found too much
  choice in onboarding hurt.
- **The honest timeline.** Blinkist's trial timeline with a real reminder:
  +23% conversion and 55% fewer complaints (company, on a podcast).
- **One abandonment offer** after a cancelled purchase: 17% more revenue
  across 18 apps (Superwall, vendor). One real offer, shown once.
- **Hard paywalls** convert more (median 10.7% vs 2.1% download to paid,
  RevenueCat 2026, vendor) and refund more (5.8% vs 3.4%).
- **Web vs in-app paywall.** One dataset: web converts 1.13% vs 1.65% in
  app, with lower long-run value (Adapty, vendor); another vendor claims the
  opposite. Undecided: test it.
