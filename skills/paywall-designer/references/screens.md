# The screens

Read before Step 3. A paywall or onboarding screen is scanned in two
seconds. Everything below serves that.

## 1. The budget

| Screen | Words (all visible text, legal included) | Headline |
|---|---|---|
| Onboarding screen | 25 (35 fails) | ≤ 7 words |
| iPhone paywall, web upgrade dialog | 50 (60 fails) | ≤ 7 words, first thing read, 28pt or more |
| One web pricing tier | 40 (50 fails) | the plan name and its price |
| The legal line | the `terms` template, ≤ 20 words, ≤ 2 lines | |

- **One idea a screen.** If a screen needs two ideas, it is two screens.
- **No block past two lines.** Cut it to two, or cut it.
- **At most three benefits**, six words each, and none when the result or
  the timeline is the hero.
- **Nothing twice.** A fact, a price or a trial length appears once per
  screen. The exception is the legal line, which may repeat the trial and
  the price because Apple wants them next to the button.
- **One way out**: a thumb-sized ✕, or "Not now". Not both.

## 2. The paywall picks up where the onboarding left off

The doubts were answered along the way (onboarding.md §2), so the paywall
carries four things: a headline that continues the result ("Keep your
week at Bolinas"), the hero, the plans, the button with the legal line under
it. That is all.

**The hero is one of three**, and the two versions you draw differ in it:

| Hero | When | What it is |
|---|---|---|
| **The result** | the onboarding built something | their plan, their week, their first output, with the paid part visibly waiting (blurred, counted, locked), never handed over |
| **The timeline** | the trial is the offer | three stops, three words each: "Today · Free", "Nov 18 · Reminder", "Nov 20 · $29.99" |
| **The offer** | a single plan, a paid app | the price, big, and one line of what it unlocks |

**Plans**: two, differing in one way. Yearly selected, with the trial and a
small "Save 49%". Monthly plain. Two lines per card at most. No string
repeated across cards.

**Legal line**: exactly the `terms` line from `offer.mjs lines` ("7 days
free, then $29.99/year. Auto-renews. Cancel anytime."), then Restore ·
Terms · Privacy on iPhone. Dates, where to cancel, what happens on "no" go
on the after-yes screen, the receipt and the checkout summary.

## 3. Onboarding screens

- **Answer cards, not forms.** 3 to 5 big cards, a tap moves on. Text input
  only where nothing else works.
- **Answers in the thumb zone.** The question sits high, the answer cards
  sit low, just above the home indicator. A list floating at the top with
  60% empty screen under it looks unfinished.
- **Order answers by something the person can see** (nearest first, smallest
  first), or mark one ("Nearest").
- **A progress bar** on question screens.
- **Echo the last answer** in the next screen's headline ("Bolinas. How far
  will you drive?"): it proves the answers matter.
- **The result** is the moment: big, specific, theirs. It uses the answers
  (`data-uses`), and it is real.
- **Permissions** get a pre-prompt in the app's words, only when the promise
  needs them, and never before the person has seen why.

## 4. Web

- **Pricing page**: two or three tiers that differ along one line, the
  recommended one filled, the price with tax for consumers, ≤ 40 words a
  tier. No 20-row tick table above the fold.
- **Upgrade dialog**: one column, ≤ 560px wide, the thing they reached for
  as the header, the plans, the button. The long terms are on checkout.
- **Checkout summary** (`data-pw="summary"`): plan, total per period with
  tax, when it renews, how to cancel, the withdrawal note (EU), then the
  button that says it pays. This is where the long version lives.
- **Cancel**: the cancel button on the first view, what they keep until
  when, at most one honest alternative beside it.

## 5. Craft

1. **The product's look**: its colours, type and button, made premium
   (§6). No purple gradient, no crown, no stock 3D.
2. **Richness from the product**: the real result, a real screen of the paid
   feature. A chart carries data (times, a "now" marker, a value) or it is
   cut: a curve with no axis reads as clip art. Keep one motif through the
   whole flow rather than a new drawing per screen.
3. **Locked content looks hidden, not loading.** Show the real thing (the
   verdict words, the numbers) blurred, with one small lock. Grey dots or
   bars read as a loading skeleton.
4. **Hierarchy**: the eye goes headline, hero, plan, button. Nothing
   competes with the headline.
5. **The amount charged is the biggest price** (rules.md). Only the
   selected plan is outlined.
6. **The button says what it does**: "Start free trial", "Subscribe
   monthly". The trial length and the price are already on the card and in
   the legal line: the button doesn't repeat them. On web, before checkout,
   "Continue to payment" is fine.
7. **Fits a small phone** (`--small`): button and legal line in view, no
   scrolling.
8. **Every plan has its picked state** (`data-state`): the button and the
   legal line follow the selected plan.
9. **Motion**: at most one moment (the result arriving). Nothing pulses or
   counts down.

## 6. Premium, not monochrome

The screens are the product's shop window: they must look like the best
apps in the store, not like a dark form with one accent colour. A flow that
is one hue plus one accent, with no picture, is not finished, however
correct it is. What made the difference in testing:

1. **A picture on every screen.** The product's own richness: its photos,
   a drawn scene of the place, the object it makes, the person's own
   result. Crisp shapes; physical gradients only (sky, light, water, depth).
   No blurred colour blobs, no glow.
2. **Colour that means something.** Each hue has one owner, used the same
   way on every screen (Go is orange, Maybe is amber, Skip is grey; a
   habit's own colour). Three to five hues, tuned to the same energy. And
   one change of colour that carries the flow: the light rising screen by
   screen, a ground that fills as the steps advance. It is the progress bar
   people feel.
3. **Two layers.** The picture above; the work (answers, the number, plans,
   button) on a light sheet below, in the thumb zone. Objects on the sheet
   get soft depth (a top highlight, a two-layer shadow in the ground's
   hue); one shadow style per level. On iPhone the close button and the
   notifications are glass; content cards are not.
4. **Type with a voice.** One display face with character (a serif, an
   expanded or condensed sans) for the headline, the verdict and big
   numbers; the system face for everything else. Nine sizes at most.
5. **The engineering shows, in pictures.** The answers already show live
   data (today's waves at each beach); a figure shows what each answer
   means (the water at knee, waist or chest); the personal number comes
   with the calendar it was counted from; the alert they choose is drawn as
   the notification they will get. Pictures, not sentences.
6. **Text on a picture is the picture's job.** Keep the sky or the photo
   deep where the text sits, keep the sun off the headline, and pin the art
   to the top (`preserveAspectRatio="xMidYMin slice"`) so a small phone
   doesn't slide the horizon under the words. The check measures it.

Before showing anyone, put the strongest screen next to a featured App
Store app in your head (Apple Weather, Flighty, Atoms). Flatter, cheaper or
emptier means not done.
