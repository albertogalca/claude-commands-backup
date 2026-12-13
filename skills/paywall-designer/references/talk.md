# The conversation

Read before writing `talk.json`. A paywall is one turn in a conversation that
started before it and continues after it. The person arrives with something
they were promised and two or three doubts. The screen either answers those
doubts or it decorates around them.

`talk.json` has five parts. Write them in the person's words, not the
product's.

## 1. The buyer, and what they were promised

**buyer**: one sentence on who is looking at this screen and what they did in
the minute before. "Someone who did one lesson last night" is a different
screen from "someone on day 9 who just hit the limit".

**promise**: what they were told before they got here: the ad, the store
page, the landing page headline, the first onboarding screen. Find the real
words. The paywall must ask for money for *that*, in those words. A paywall
that sells something the ad never mentioned starts the conversation again
from zero.

## 2. The moment

**moment**: when the ask appears, and why then. There are three honest ones.

| Moment | What it is | Works when |
|---|---|---|
| After the first win | The product has just done its thing once for this person | The win takes under a few minutes |
| At the wall | They reached for something that is paid | The free part is useful by itself |
| Before anything | The app is paid; the store page said so | The promise is strong and specific, and the first session proves it fast |

Most trial starts happen in the first session (78 to 90%, price.md). That is a
reason to make the first session reach a real win before the ask, not a
reason to ask sooner. An onboarding that asks five questions and then shows a
plan built from the answers is earning the ask; one that asks five questions
it never uses is stalling.

**For an app, design the screens that earn it**: the promise, the questions
whose answers will visibly change something, the result built from them, then
the ask. A multi-step flow beat a single screen by 27% in one vendor's case
study; treat that as a hint, not a law.

## 3. The doubts

Nobody pays without a doubt. Write the two or three this buyer has, as they
would say them, each with a `kind`:

| Kind | Sounds like | What answers it |
|---|---|---|
| price | "60 dollars for an app?" | The comparison they'd make themselves, with its source. What it replaces. The amount per month, smaller, beside the amount charged. |
| fit | "Will it work for me?" | Their own answers or data, played back. A real example like theirs. |
| effort | "I'll stop using it in a week" | The smallest version of the habit, shown. What happens if they miss days. |
| trust | "Who are these people? Is this a scam?" | Sourced proof (a real rating, a named customer). A plain refund or cancel line. |
| commitment | "I'll forget to cancel and get charged" | The trial timeline with the reminder. "Cancel in two taps", if it is true. |
| timing | "I'll do it later" | Usually nothing honest. If nothing changes later, later is fine: let them go and ask again at the next real moment. |

Each doubt gets an `answer`: the thing on the screen that responds to it. Then
the element that carries the answer is marked `data-answers="<id>"`, and
`shoot.mjs` fails the flow if a doubt has no answer on any screen.

**The rule that keeps paywalls short:** everything on the paywall is the
offer, an answer to a listed doubt, or the way out. A line that is none of
those is cut. A list of ten features answers no one's doubt; the one feature
this buyer came for answers "fit".

## 4. The no

**no.close**: what happens when they close the screen. Decide it; print it
only if it fits in six words ("Not now · it stays free"). "The first three lessons stay free" on the
screen makes the close button safe to see, and a visible exit makes the
button beside it more believable.

**no.second**: `null`, or one more offer, shown once.

- A smaller ask is the honest second offer: monthly instead of yearly, a
  longer trial, the one feature alone.
- A discount as a second offer teaches people to decline first. If you use
  one, it is a real `offers` entry with `forWhom`, shown once per person.
- Never a loop, never a guilt line. The check fails "No thanks, I don't want
  to save money".

## 5. After

**after**: what the person can count on once they've said yes. This is where
trust is kept or lost, and where refunds come from.

- **The reminder before the trial ends.** Blinkist's trial timeline with a
  reminder is retold as +23% conversion and 55% fewer complaints (a vendor's
  retelling, no sample given). An independent developer who copied it got 4%
  more trial starts, and about 75% of people asked for the reminder; among
  those who asked, fewer went on to pay (7.8% lower, on two weeks of data).
  Fewer accidental payments is the point: it is also fewer refunds and
  complaints. If the screen
  promises a reminder, the product must send it (code-app.md, code-web.md).
- **Cancelling.** On iPhone it is in Settings; link to it from the account
  screen (`manageSubscriptionsSheet`). On the web it is online, in as few
  steps as joining (rules.md). Design that screen too.
- **When a promise needs permission.** A reminder or an alert needs
  notifications. Design the screen that asks for them right after "yes",
  and the state when they are refused (an email reminder, or the promise
  changed on screen). Never show "Alert is on" before it is.
- **The receipt.** One screen or email that restates what was bought, when it
  renews, and how to stop it.

## 6. What persuades, in five lines

- A selected default plan works (robust across 58 studies); a "recommended" badge alone doesn't.
- Clear terms and a visible exit cost little and are the law; dark patterns lift sign-ups short term and are what regulators fine.
- Decoy plans, .99 endings and "anchoring" on an invented price are weak or fragile in replications: don't build on them.
- Fewer choices matter when options are complex: two plans, differing in one way.
- Guilt wording and fake countdowns raise resistance and anger. Never.
