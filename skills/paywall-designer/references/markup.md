# Markup: how the screens are built and marked

`shoot.mjs` reads roles from `data-pw` attributes. The marks cost nothing in
production code (they are plain attributes), so the same marks can stay in a
real web page and the check can run against the running site.

## iPhone screens

One HTML file, each screen a `<section class="screen">`. Link the device kit
with absolute `file://` URLs (`<skill>` is this skill's folder):

```html
<link rel="stylesheet" href="file://<skill>/assets/device.css">
...
<section class="screen" data-name="paywall" data-pw="paywall"> ... </section>
<script src="file://<skill>/assets/device.js"></script>
```

Each screen is a 402 x 874 iPhone with a real status bar, Dynamic Island and
home indicator added for you. Useful attributes on a screen:
`data-name="slug"` (the picture's name), `data-chrome="light"` (white status
bar, for dark or photo screens), `data-theme="dark"`, `data-time="18:52"`,
`data-freeze="450"` (hold an animation at 450 ms). Fonts: `var(--sf)`,
`var(--ny)`, `var(--sf-rounded)`, `var(--sf-mono)`, or the product's own.
Content starts below `var(--safe-top)` and ends above `var(--safe-bottom)`.
A half sheet is drawn inside a screen, with `data-behind` on the view under
it. Build with flex and `flex: 1`, not fixed coordinates, so `--small` passes.

## Web

One HTML file per surface (`pricing.html`, `upgrade.html`, `checkout.html`,
`cancel.html`), or the real page's URL. Each is shot at 390 and 1440 wide:
the first view, the whole page, and the paywall section when it starts lower
down. Pass several at once so they are judged as one flow.

## The roles

| `data-pw` | Put it on | Checked |
|---|---|---|
| `step` | An onboarding screen, and the screens after "no" and after "yes" (iPhone: the `.screen`; web: the page or section). | The onboarding word budget (25, 35 fails); a headline of 7 words or fewer. |
| `paywall` | The screen, section or dialog where the price is asked. Add `data-hard="why"` if there is truly no way past it. | Everything below applies inside it. One must exist. |
| `plan` | Each plan, with `data-plan="<id from offer.json>"`. The selected one has `aria-checked="true"`. | Known id; exactly one selected; opens on the default. |
| `billed` | The amount actually charged, with its period ("$59.99 per year"). Inside its plan, or alone when there is one plan. | Present; matches the offer; readable; never smaller than `per`. |
| `per` | A worked-out price ("$5.00/month"). | Not bigger than `billed` (fails on iPhone, warns on web). |
| `saving` | "Save 49%". | The percentage is no higher than the true one. |
| `cta` | The main button. On web tiers, add `data-plan`. | Exists; one per app paywall; says what it does; readable; in the first view or pinned. |
| `renewal` | The line that says what is charged, when, and that it renews until cancelled. | Present for any renewing plan; states the amount; readable; near the button. |
| `close` | The close button. | 44 x 44 on iPhone, 24 on web; visible from the first frame; 3:1 against its ground. |
| `decline` | A text way out ("Not now"). | Readable; no guilt wording. |
| `restore` `terms` `privacy` | The three links on an iPhone paywall. | All present. |
| `proof` | Any rating, user count, award, quote or statistic, with `data-source="<proof id in offer.json>"`. | The source exists; the figure shown is the figure sourced. Unmarked claims fail. |
| `timer` | A countdown, with `data-offer="<offer id>"`. | The offer is live and has a real `ends` date. |
| `pay` | Web: the final button that commits to paying. | Its words name the payment. |
| `summary` | Web: the block directly before the final button (plan, total with tax, renewal, cancel). Its button is `pay`, not `cta`. | Judged like a paywall: the plan, the amount, the renewal line, the tax. |
| `cancel-flow`, `cancel`, `keep` | Web cancel screen; the button that cancels; the button that stays. | Cancel is on the first view, readable, not set smaller than keep. |
| `sticky` | A bar pinned to the bottom holding the button. | Lets the button count as always in view. |

**Contrast.** Text needs 4.5:1 against its ground, or 3:1 when it is large
(24px and up, or 18.66px and up at weight 600 or more). If the product's own
button colours measure under 4.5:1 with its button text, either set the
button label large (for example 19px, weight 700) or use the product's
darker or lighter ink on the button, and note it in PAYWALL.md. Don't invent
a new button colour.

Onboarding attributes:

- `data-ask="<id>"` on the element that asks a question (the answer cards).
- `data-uses="<id> <id>"` on whatever shows an earlier answer again (the
  echoed headline, the result, the paywall's headline). The check fails a
  question whose id is never used on a later screen.

Three more attributes:

- `data-state="monthly picked"` on a screen that is another state of the
  paywall (after a tap). On iPhone every plan needs one: the check warns if
  a plan is never shown selected. It may open on a plan that is not the
  default.
- `data-figure` on a picture drawn in HTML (an invoice, a receipt, a chart):
  its money is still checked against the offer (mark it `data-not-price` if
  the figures are the product's own sample data), but its small text is not
  held to the size and contrast floor, because it is an image.

- `data-answers="<doubt id>"` on the element that answers a doubt from
  `talk.json`. Every doubt needs one somewhere in the flow.
- `data-not-price` on content that shows money or percentages that are the
  product's own data (a budget app's "$1,240 spent"), so it isn't read as a
  price claim.

**A page with a fixed dialog.** Its `-full` picture grows the window, so it
shows the page under the dialog without the scrim: no visitor sees that.
Judge the dialog from the first-view pictures, and make sure a dialog
taller than a phone scrolls inside itself.

## What the check reads without marks

Every money figure on every screen must be in `offer.json` or worked out from
it. "N days free" must match the trial. "N months free" may not exceed the
true figure. Urgency words need a live offer with an end date. Emoji, clipped
or overlapping text, text under the size floor, faint text, small tap
targets, sideways scrolling, switches on an iPhone paywall, boxes ticked in
advance, a purple gradient, the stock words ("unlock", "supercharge"), a list
of five or more features.

## Minimal iPhone paywall

```html
<section class="screen" data-name="paywall" data-pw="paywall">
  <button data-pw="close" aria-label="Close">…</button>
  <h1>…their gain, in their words…</h1>
  <div data-answers="trapped">…the timeline…</div>
  <div role="radiogroup">
    <div role="radio" aria-checked="true" data-pw="plan" data-plan="yearly">
      <span data-pw="billed">$59.99 per year</span>
      <span data-pw="per">$5.00/month</span>
      <span data-pw="saving">Save 49%</span>
    </div>
    <div role="radio" aria-checked="false" data-pw="plan" data-plan="monthly">
      <span data-pw="billed">$9.99 per month</span>
    </div>
  </div>
  <button data-pw="cta">Start free trial</button>
  <p data-pw="renewal">7 days free, then $59.99 per year. Renews every year until you cancel. Cancel any time in Settings.</p>
  <a data-pw="restore">Restore Purchases</a> <a data-pw="terms">Terms of Use</a> <a data-pw="privacy">Privacy Policy</a>
</section>
```
