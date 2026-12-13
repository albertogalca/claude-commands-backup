---
name: paywall-designer
description: >
  Designs the path to paying, for iPhone apps and web products: the
  onboarding, designed to convert (promise, the questions that change the
  result, the first win, permissions), the price, set against what
  competitors really charge (one price card: the ladder, the plans, what
  stays free, the test to run), and the paywall that closes it, built as one
  flow. Draws two versions as real screens in the product's own look (iPhone
  at 3x, web at phone and desktop width) and checks them: a word budget per
  screen, every onboarding question used again, every price figure true, the
  amount charged the biggest price, one clear way out, no fake timers or
  invented reviews. One fresh critic cuts before it adds. Then writes the
  code (SwiftUI with StoreKit or RevenueCat, Stripe for web) with the
  analytics events. Use for "onboarding", "design my onboarding", "onboarding
  that converts", "paywall", "design my paywall", "pricing", "what should I
  charge", "price against competitors", "pricing page", "upgrade screen",
  "free trial", "quiz funnel", "web to app funnel", "nobody is paying",
  "my paywall doesn't convert", "App Store rejected my paywall",
  "paywall designer", "/paywall-designer".
allowed-tools: Bash, Read, Write, Edit, Glob, Grep, AskUserQuestion, Agent
---

# Paywall Designer

Version 2.1 · 13 November 2026.

It designs the three things that decide whether people pay, as one flow:

1. **The onboarding**, designed to convert: every screen has one job, every
   question changes what comes after, and it ends on a real first win.
2. **The price**, set against what competitors really charge, on one card
   the owner can act on.
3. **The paywall**, which picks up from the first win and says only what is
   left to say.

Short beats complete. A screen is scanned, not read: every word costs, and
the check holds a word budget. Honest beats clever: no fake timers, no
invented reviews, no hidden exit. Apple rejects them and the law fines them.

**Output**, in `paywall/`: `offer.json` (the price), `flow.json` (the
screens and their jobs), `talk.json` (the buyer), the screens and their
pictures in `shots/`, the price card, `PAYWALL.md` (short: the assumptions
and one line per warn), and, when asked, the code.

`<skill>` is this folder, normally `~/.claude/skills/paywall-designer`. If a
script says playwright-core is missing: `(cd <skill> && npm install)`. If
App Designer or Web Designer is installed and the product has a
`DIRECTION.md`, its look is the look.

| Read | Before |
|---|---|
| [onboarding.md](references/onboarding.md) | Step 2 |
| [price.md](references/price.md) | Step 1 |
| [talk.md](references/talk.md) | Step 2 |
| [screens.md](references/screens.md) | Step 3: structures, the word budget, craft |
| [markup.md](references/markup.md) | Step 3: how screens are marked for the check |
| [rules.md](references/rules.md) | Step 3; [rules-detail.md](references/rules-detail.md) only for a compliance question |
| [critique.md](references/critique.md) | Step 4 |
| [code-app.md](references/code-app.md), [code-web.md](references/code-web.md) | Step 5 |

## Step 0: Read the product, ask only what's missing

From the repo, a link or screenshots: what it is, its look (colours, type,
button, one real screen), the promise that brings people in (the ad, the
store page, the landing headline: the exact words), the current onboarding
and paywall, the price, and any payment code.

Then ask, in one short message, only what you couldn't find: the price and
whether it may change; where the traffic comes from; the first win a new
user can get in session one; which answers would change what they get; what
one user costs per month; any proof with a source (a real rating). If the
owner can't be reached, decide, and mark every assumption **assumed**.

```bash
node <skill>/scripts/offer.mjs init app      # or: init web
```

**If an onboarding or paywall exists**, read [markup.md](references/markup.md),
rebuild it as `paywall/before.html` (faithfully; if you only have a
description, build only what's described and note what you guessed), copy
`offer.json` to `offer.before.json` with today's plans, and check it alone:

```bash
node <skill>/scripts/shoot.mjs paywall/before.html --offer paywall/offer.before.json --talk none --out paywall/shots/before
```

## Step 1: The price, on one card

Read [price.md](references/price.md).

```bash
node <skill>/scripts/rivals.mjs app "surf forecast" --limit 6          # App Store in-app prices
node <skill>/scripts/rivals.mjs web https://rival.com/pricing --click "Yearly"
node <skill>/scripts/offer.mjs card        # the ladder, the plans, free/paid, cost floor, the test
node <skill>/scripts/offer.mjs lines       # the only price words the screens may use
```

Fill `offer.json`: plans (yearly selected, with the trial; monthly without),
`freeLine` (what stays free, where the wall is), `costPerUser`, `why` (one
sentence), `test` (the paywall-hero A/B pair you'll draw in Step 3),
`confirm` (what the owner must say yes to). A price change is always the
owner's decision: if they can't be reached, draw your proposal, keep today's
price in `offer.before.json`, and list the change in `confirm`.

## Step 2: The flow

Read [onboarding.md](references/onboarding.md) and [talk.md](references/talk.md).

Write `talk.json` (the buyer, the promise, two or three doubts) and
`flow.json`: one entry per screen, in order, each with its `job`, what it
`asks` (if anything), and what it `uses` from earlier answers.

```json
[
  { "screen": "promise", "job": "repeat the store page's promise" },
  { "screen": "goal", "job": "what they want", "asks": "goal" },
  { "screen": "beach", "job": "their beach, with today's waves at each", "asks": "beach" },
  { "screen": "when", "job": "when the alert comes, drawn as the notification; then the permission", "asks": "when" },
  { "screen": "number", "job": "their number: GO weekends at their beach last month", "uses": ["beach", "goal"] },
  { "screen": "result", "job": "the first win: today at their beach", "uses": ["beach", "goal"] },
  { "screen": "paywall", "job": "keep it", "uses": ["beach"] }
]
```

Every `asks` must appear in a later `uses`. Place each doubt where it arises
(onboarding.md §2): the paywall answers only what is left. Show the owner
`flow.json` before drawing if they are reachable.

## Step 3: Draw it, two versions, and check

Read [screens.md](references/screens.md), [markup.md](references/markup.md)
and [rules.md](references/rules.md).

Draw the whole flow in the product's look, made premium (screens.md §6): a
picture on every screen, colour that means something, the work on a sheet
in the thumb zone. The picture is the product's own (its photos, its
result). If it has none and an image tool is connected, generate **one
series**: the product's world at different moments (the same beach at dawn,
sunrise and morning), one style preamble reused verbatim, open sky where the
words go, no text in the image; ask the owner first if it spends their
credits. Otherwise draw it. Then: `paywall/flow.html` (iPhone,
one `<section class="screen">` per screen) or one file per page (web). Then
a second version that differs **only in the hero** of the paywall (the
result, the timeline or the offer leads): the A/B pair the owner can test.

```bash
node <skill>/scripts/shoot.mjs paywall/flow.html --small --out paywall/shots/r1
node <skill>/scripts/shoot.mjs paywall/flow-b.html --small --out paywall/shots/r1-b
```

The check fails: a screen over its word budget (onboarding 35, paywall 60
with the legal line), a headline over 10 words, a legal line over 22 words,
a question whose answer is never used, any price figure not from the offer,
a saving overstated, the amount charged smaller than a worked-out price, a
button that says "Continue", no visible way out, a fake timer or urgency, an
unsourced rating or count, guilt wording, a pre-ticked extra, missing
Restore/Terms/Privacy on iPhone, text cut, overlapping, faint or spilling
over its box, a layout that doesn't fit a small phone.

Fix every FAIL. Answer every warn in one line. **Open every picture at full
size**: if a screen looks busy, it is; cut before the critic sees it.

## Step 4: The critic, who cuts first

Read [critique.md](references/critique.md). One fresh critic, kept across
rounds. It walks the flow as three buyers, scores it, and must propose cuts
before additions. Two rounds at least, four at most.

## Step 5: The code (when asked)

[code-app.md](references/code-app.md) or [code-web.md](references/code-web.md):
prices from StoreKit or Stripe at run time, never typed; the promises the
screens made kept in code (the reminder, the cancel path); the analytics
events from onboarding.md §6.

## Hard rules

| Never | Instead |
|---|---|
| A paragraph on a paywall or an onboarding screen | One idea a screen, inside the word budget |
| A question whose answer changes nothing | Cut it, or make the result use it |
| A feature tour, a fake "analysing" loader, a reserved-plan timer | The first win, built from their answers |
| Repeating on the paywall what the onboarding already said | The paywall says only what is left |
| A price, saving or date typed by hand | `offer.mjs lines`; StoreKit or Stripe in the product |
| A rival's name on the paywall | Rivals live on the price card, for the owner |
| A legal line that grows into instructions | The fixed `terms` template; details go after "yes" and at checkout |
| A rating, count, award or quote without a source | Leave it out |
| A countdown or "limited" with no real, shared deadline | A real offer with an `ends` date, or nothing |
| Changing the owner's price yourself | Propose it on the card; they decide |
| Two ways out on one screen | One: a thumb-sized ✕ or "Not now" |
| Saying it "will convert better" | Say what was checked, and give the A/B pair to test |

## Report

Short: the price card; the flow (one line a screen: its job); the two
versions and the hero each tests; the latest `sheet.png`; the check; the
critic's scores per round and what was cut; what is **assumed**; what the
owner must decide; the A/B test to run first.
