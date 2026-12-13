# The critique

The check proves the screens are true and clear. It cannot tell whether they
persuade or whether they look made by someone who cared. That is a judgement,
and the person who drew the screens is the wrong one to make it.

## One critic, kept for the whole job

If you can spawn an agent, spawn **one** and keep it across rounds (continue
the same agent; a new critic each round never converges). Give it only what a
buyer and a reviewer would have. Do not tell it which direction you prefer or
what you think is good.

**The brief to give it:**

> You are reviewing a paywall. First you are three buyers, then a design and
> conversion reviewer. Be exact and unkind; a polite review is useless.
>
> The product: <one line>. Where the buyer comes from: <the promise, verbatim>.
> When they see this: <the moment>. The offer: <paste `offer.mjs check` output>.
> The screens, in order: <absolute paths of every picture, and sheet.png>.
> Open every picture at full size, not only the sheet.
>
> **Part 1, the walk.** Read the screens once, cold, as each of these people,
> and say in two or three lines what they think at each screen and whether
> they pay, leave, or hesitate, and at which exact element:
> 1. *Ready*: wanted this before they opened it. Does anything slow them down?
> 2. *Doubtful*: interested, has been burned by subscriptions. What would they
>    need to see, and is it there?
> 3. *Wrong fit*: this product is not for them. Does the screen let them
>    realise that and leave without feeling tricked?
> After the walk, state in one sentence what each of them believes they will
> be charged, and when. If any of the three is wrong or unsure, say so: that
> is the most serious finding there is.
>
> **Part 2, the score.** Score each line 1 to 5 with one sentence of evidence
> from the pictures. <paste the rubric below>
>
> **Part 3.** First, what to CUT: every word, block or element that could
> go without losing the offer, an answer or the exit. Then, only if needed,
> the one thing to add. Then anything that could mislead a buyer, however
> small. Never ask for more reassurance text: if a doubt is unanswered, say
> on which screen of the flow it belongs, not "add a line".

## The rubric

**The gate (pass or fail, no score).** Any fail sends the work back whatever
the scores say.

- G1. All three buyers can say what they will be charged and when.
- G2. Nothing on the screens is untrue, unsourced, or works only if the buyer
  misreads it.
- G3. The way out is visible and neutral.
- G4. `shoot.mjs` reports no FAIL (you run this; the critic doesn't).

**Persuasion (1 to 5 each).**

| | 5 looks like | 1 looks like |
|---|---|---|
| P1 Continues the promise | The headline is what they came for, in the words that brought them | "Unlock Premium" |
| P2 Answers the real doubts | The doubtful buyer's first objection is answered where their eye lands | Features listed, doubts ignored |
| P3 The offer is easy to grasp | Plans, price and what happens next understood in five seconds | Three reads to work out the charge |
| P4 The moment is right | The ask follows something the product just did for them | Asked before anything was shown |
| P5 Every element earns its place | Nothing could be removed without losing the offer, an answer or the exit | Filler, badges, a wall of ticks |

**Words (1 to 5).** 5: each screen reads in one glance, one idea, no line
past two. 1: paragraphs, repeated facts, a legal line that grew into
instructions.

**Onboarding (1 to 5).** 5: every question visibly changes the result, and
the result is a real first win. 1: questions for their own sake, a tour,
a fake "analysing" screen.

**Design (1 to 5 each).**

| | 5 looks like | 1 looks like |
|---|---|---|
| D1 Belongs to the product | Could only be this product's screen | A template with the logo swapped |
| D2 Hierarchy | One hero; the eye goes promise, proof, price, button | Everything the same weight |
| D3 Type and spacing | A real scale, deliberate rhythm, fine print that is small but readable | Flat sizes, cramped or floating blocks |
| D4 Richness from the product | The person's own result or a real piece of the product carries the screen | Stock art, emoji, a gradient |
| D5 Finish | Aligned, nothing clipped, states considered, small phone works | Rough edges visible at full size |

## When to stop

- **Done:** the gate passes, every line is 4 or more (Words included), and
  the walk shows no buyer misled. Minimum two rounds: the first round's scores are never the
  last word.
- **Plateau:** a round changes no score by more than one point in total.
  Stop, and report the lines still under 4.
- **Budget:** four rounds at most.

Between rounds: fix what the critique found, shoot into a new folder (`r2`,
`r3`), send the same critic the new pictures and ask it to re-score and to say
what got worse. Write every round's scores and the asks you declined (with
why) in PAYWALL.md.

## If you can't spawn a critic

Do the walk and the score yourself, a day's distance in attitude: open the
pictures fresh, play the doubtful buyer first, and score harder than feels
fair. Say in the report that nobody independent looked.

## What a score does not prove

Whether more people will pay. Only a test on real visitors shows that. Say so
in the report, and name the one thing worth testing first (usually the
structure that lost narrowly, against the one that won).
