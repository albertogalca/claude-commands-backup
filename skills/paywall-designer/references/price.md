# The price

Read before writing `offer.json`. The price is decided before any screen is
drawn, because the screen is an argument for the price and you can't argue for
a number you haven't chosen.

Figures below were read from their sources on 13 November 2026. They describe
what apps and SaaS products in each vendor's dataset do, which is not the same
as what would work for this product. Use them to see where a price sits, never
as a target.

## 1. Four questions, in this order

1. **What does the person compare it with?** Not only direct rivals: the thing
   they do today instead (a spreadsheet, a class, a freelancer, nothing). Run
   `rivals.mjs` for the direct ones and write down the indirect one with its
   real cost and where you read it.
2. **What is it worth to them, in their own units?** Hours saved, a class not
   paid for, a mistake avoided. If you can't name the unit, the paywall will
   have nothing to say except features.
3. **Who pays, and how often do they use it?** Daily habit, a project that
   ends, a team tool. This picks the billing period (section 3) more than any
   benchmark does.
4. **What does serving them cost?** If each user costs money every month (AI
   calls, storage), the price has a floor. Ask; don't assume it is zero.

Then set the price against the comparison, and say in PAYWALL.md, in one
sentence, why this number: "Yearly at $59.99: under Babbel's $107.99, above
the $39.99 the median app charges, because it replaces a $240 evening class."

**When there is already a price,** the default is to keep it and fix the
screen. A price change is a separate decision the owner makes; propose it,
with the reason, and design for the price they confirm.

## 2. Where prices sit

Median subscription app prices in 2026 (RevenueCat, 115,000+ apps): weekly
about $5, monthly $8 ($9.99 in North America), yearly $34.80 ($39.99 in
North America). Adapty's data runs higher. Use them only to see where a
price sits, never as a target.

## 3. Which plans

**Most paywalls show two.** In RevenueCat's data, two plans is the most common
layout (41 to 60% of paywalls by category). Each extra plan is another
decision before paying; `offer.mjs` questions more than three on an app and
four on the web.

| Plan | Take it when | Know that |
|---|---|---|
| Yearly | The product is a habit that pays off over months | Keeps people: 30.7% still subscribed after a year, against 9.5% on monthly and 1.7% on weekly (RevenueCat 2026, non-AI apps). 35% of yearly cancellations happen in month one, and only 5% of those who cancel a yearly plan come back. |
| Monthly | People need to try a full cycle, or the need may end | The honest default beside yearly. About 20% of monthly churners return. |
| Weekly | The need is short and sharp (a trip, an exam week) | In Adapty's data weekly plans make 55.5% of revenue and keep 5.5% of people past a year: revenue from people who leave. `offer.mjs` prints what a year on weekly costs. If that number would embarrass you on the screen, the plan is wrong. |
| Lifetime | Fans ask for it, and serving a user costs nearly nothing | Apps that mostly sell lifetime earn the least per install in RevenueCat's data ($0.24 at day 60, against $0.46 for yearly-led apps). |
| Free plan (web) | The product spreads by being used, or is useful alone | Freemium converts few (2.6% of free users in one agency's 86 clients; 3 to 5% is called good) but brings many in. |

**The yearly discount must be real.** Savings are worked out by `offer.mjs`
and rounded down. Under about 15% there is little reason to commit for a
year; that is judgement, not a finding.

## 4. Trial or not, and how long

- **Most trial starts happen on day one**: 78 to 90% by category (RevenueCat),
  89.4% (Adapty). The paywall people see in their first session is the one
  that matters.
- **Longer trials convert more of those who start them**: 25.5% for 4 days or
  fewer, 37.4% for 5 to 9 days, 42.5% for 17 to 32 days (RevenueCat medians).
  Yet a field experiment on a SaaS product found shorter trials did best
  overall on sign-ups, retention and profit
  ([Yoganarasimhan et al., 2022](https://doi.org/10.1287/mnsc.2022.4507)).
  The trial should be as long as it takes to feel the product work once, and
  no longer. Say what that moment is.
- **3-day trials get cancelled at once**: 55.4% of their cancellations happen
  on day 0, against 39.8% for 7-day trials. People cancel straight away so
  they aren't caught. That is a trust problem a reminder solves better than a
  short trial does.
- **A hard paywall sells more per download and keeps people equally well**:
  10.7% of downloads paying by day 35, against 2.1% for freemium, with
  first-year retention about the same (27% and 28%; RevenueCat, whose own
  blog labels this figure inconsistently). It only works when the store page
  has already said what the app is and that it is paid.
- **Web, card or no card.** Asking for a card cuts trial starts and raises the
  share who pay: 2.5% of visitors start and 48.8% of them pay, against 8.5%
  and 18.2% with no card (one agency's 86 SaaS clients). ChartMogul's 200
  products agree on direction (card trials convert about five times more of
  their starters). Roughly the same share of visitors ends up paying either
  way, so choose by what the product needs: fewer, surer customers, or more
  people inside it.
- **A trial that renews by itself earns more at first and the same after a
  year.** A newspaper tested it on over a million readers: auto-renew offers
  drew a quarter fewer takers, made 21% more at the start, equal revenue
  after a year, and left readers 9% less likely to subscribe in the next two
  years ([Miller, Sahni & Strulov-Shlain](https://www.chicagobooth.edu/review/why-locking-subscribers-bad-business)).
  Money made from people forgetting is borrowed from later.

## 5. Offers

An offer is a lower price with a reason and an end: a launch price until a
date, a first-year price, a student price. It goes in `offers` with `ends` or
`forWhom`. Without one of those it is just the price, and saying "limited"
about it is false (rules.md, Annex I point 7).

- Few subscriptions use one at all: 6.9% in Adapty's data.
- One offer after someone backs out of the purchase is reported to be fine
  with Apple's review, and a loop of offers is not (Superwall, from a meeting
  with Apple, June 2026). It appears once, and never again for
  that person.
- A countdown may show only a real `ends` date that is the same for everyone.
  In a large experiment on these patterns, a countdown made no significant
  difference to sign-ups, and people shown deceptive timers called the site
  manipulative (talk.md, section 6). It costs trust and buys nothing.

## 6. What the screen may say about the price

Only what `offer.mjs lines` prints. It gives, per plan: `billed` (the
amount charged), `short`, `worksOutMonth`, `worksOutWeek` (apps only),
`saving`, `monthsFree`, the trial's `button`, `timeline` and `terms`, on the
web `billedTax` ("€15 per month, VAT included"), and for a plan with no
trial `nextCharge` and `cancelUntil` with real dates. Set `taxWord` in
offer.json to the word your buyers use (VAT, GST); the default is "tax". In
particular:

- The **amount charged** with its period, as the main price.
- A **worked-out** price (per month, per week) beside it, smaller. Splitting a
  yearly price into a daily one is a lab finding with no field proof found;
  use it when it helps the person compare, not to shrink the number.
- A **saving** against the shorter plan, rounded down, with what it is
  measured against.
- A **rival's price** only with its source in `rivals`.
- For consumers in the EU and UK, the price **with tax**.
- In the product itself, prices come from StoreKit or Stripe at run time,
  never from typed text, so every currency and every later change is right.
