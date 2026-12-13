# The rules in full (read for a compliance question)

A designer's checklist, not legal advice. Every quote below was read from the
linked page on **13 November 2026**. Rules change: when a build depends on one,
open the link and read it again. `shoot.mjs` checks what can be checked on a
rendered screen; the rest is for you to state in PAYWALL.md.

Where the law differs by country, design to the strictest one the product
sells into. It costs nothing: every rule here asks for the same three things.
**Say the real price. Say what happens next. Make leaving as easy as joining.**

## 1. iPhone apps (Apple)

### What the purchase screen must show

Apple, [Auto-renewable subscriptions](https://developer.apple.com/app-store/subscriptions/):

> the following details must be included in your subscription's sign-up
> screen: Subscription name and duration, and the content or services provided
> during the subscription period / Full renewal price, shown clearly and
> prominently, and localized in available currencies / A way for current
> subscribers to sign in or restore purchases

> your app and App Store metadata must include links to your Terms of Use and
> Privacy Policy.

So every paywall carries: the plan's name, its length, what the person gets,
the full price, **Restore Purchases**, and links to **Terms of Use** and
**Privacy Policy**. The check fails a paywall missing any of the last three.

### The amount charged is the biggest price

Same page, "Billing amount":

> In the purchase flow, the amount that will be billed must be the most
> prominent pricing element in the layout. For example, an annual subscription
> should clearly display the total amount that will be billed upon purchase.
> While you may also present a breakdown price that the annual amount is
> equivalent to or a savings when compared to weekly or monthly subscriptions,
> these additional elements should be displayed in a subordinate position and
> size to the annual price.

A yearly plan shows **$59.99 per year** as its main price. "$5.00/month" or
"$1.15/week" may sit beside it, smaller. The check measures both sizes.

### Free trials

> In the purchase flow for a free trial, clearly indicate how long the free
> trial lasts and the price billed once the free trial is over.

Human Interface Guidelines, [Apple In-App Purchase](https://developer.apple.com/design/human-interface-guidelines/apple-in-app-purchase):

> It's particularly important to make sure people know that when the free
> trial is over, a payment will be automatically initiated for the next
> subscription period.

> If you offer an introductory price, be sure to list the introductory price,
> the duration of the offer, and the standard price the customer pays after
> the offer ends.

Two things reviewers have rejected in 2026 (reported by developers and
vendors, not published by Apple):

- **A toggle that adds or removes the free trial.** Rejections began in
  January 2026. The notice, as quoted by
  [RevenueCat](https://www.revenuecat.com/blog/growth/rip-toggle-paywall):
  "The purchase screen includes a toggle to add or remove a free trial from
  the subscription purchase. This design is confusing and may prevent users
  from understanding that they are committing to an auto-renewing
  subscription". Show the options as plans. The check fails a switch on an
  app paywall.
- **A trial promoted louder than the price.** One
  [developer report](https://developer.apple.com/forums/thread/841626)
  (August 2026) of a rejection under 3.1.2(c): "promotes the free trial,
  introductory pricing, or introductory period for the subscription more
  clearly and conspicuously than the billed amount." The check warns when
  "free" is set much larger than the amount.

### Honesty, in Apple's words

[App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/), 3.1.2(a):

> Apps that attempt to scam users will be removed from the App Store. This
> includes apps that attempt to trick users into purchasing a subscription
> under false pretenses or engage in bait-and-switch and scam practices

3.1.2(c):

> Before asking a customer to subscribe, you should clearly describe what the
> user will get for the price.

5.6:

> Apps should never prey on users or attempt to rip off customers, trick them
> into making unwanted purchases, force them to share unnecessary data, raise
> prices in a tricky manner, charge for features or content that are not
> delivered, or engage in any other manipulative practices

### What Apple does not say

- **A close button.** No Apple page requires one on an iPhone paywall. This
  skill requires one anyway (or an honest hard paywall, below) because a
  screen with no visible exit gets the purchase and the refund request.
  Google Play does list it as a violation (section 2).
- **A hard paywall** (no way past without paying). No Apple rule against it.
  The HIG advises "Let people experience your app before making a purchase."
  If the product is paid-only, say so on the store page and on the screen,
  and mark the paywall `data-hard="<why>"`.
- **"Cancel at least 24 hours before the period ends."** That old sentence is
  on no current Apple page. Don't copy it from old paywalls.
- The standard EULA applies if the app has no custom one; link to whichever
  applies.

### Sending people to a web checkout from the app

It depends on the storefront, and it is moving.

| Storefront | State on 13 Nov 2026 |
|---|---|
| United States | Allowed since 1 May 2025: buttons and links to other ways to pay need no entitlement (guideline 3.1.1(a)). What Apple may charge on those sales is before the Supreme Court (docket 25-1311, argument set for 11 January 2027). |
| European Union | New terms from 1 October 2026: In-App Purchase 26%, another payment method inside the app 20%, a web link 15% on sales within 7 days of the tap (lower rates for small developers and after year one). "Apple In-App Purchase must be displayed at least as prominently as any other payment option shown." [Source](https://developer.apple.com/support/apps-in-the-eu) |
| Japan, Brazil | Alternative payment and web links allowed, with their own rates. |
| Everywhere else | "apps and their metadata may not include buttons, external links, or other calls to action that direct customers to purchasing mechanisms other than in-app purchase." |

Design the in-app paywall first. A web checkout for an app is a second
paywall with web rules (section 3), and only for the storefronts that allow
the link.

### New in 2026 that changes a screen

- **Monthly billing with a 12-month commitment** (iOS 26.4, not in the US or
  Singapore): "You're required to display both the monthly billing price and
  the total commitment amount to the customer before they initiate a
  purchase."
- **Retention messages in Apple's own cancel flow** (announced 4 November
  2026). The cancel screen is Apple's; you write one honest line for it.

## 2. Android apps (Google Play), in brief

[Subscriptions policy](https://support.google.com/googleplay/android-developer/answer/9900533):

> You must be transparent about your offer. This includes clearly and
> explicitly disclosing your offer terms, the cost of your subscription, the
> frequency of your billing cycle, the automatic renewal terms, whether a
> subscription is required to use the app, and any other material information

Listed as a violation: "Dismiss button is missing or not clearly visible and
users may not understand that they can access functionality without accepting
the subscription offer."

This skill renders iPhone screens. The same paywall, built to section 1 with
a visible close button, meets these.

## 3. Web

### European Union (selling to consumers)

Consumer Rights Directive 2011/83/EU, [consolidated text](https://publications.europa.eu/resource/celex/02011L0083-20260927):

- **The final button says it costs money.** Article 8(2): "the button or
  similar function shall be labelled in an easily legible manner only with the
  words 'order with obligation to pay' or a corresponding unambiguous
  formulation indicating that placing the order entails an obligation to pay
  the trader. If the trader has not complied with this subparagraph, the
  consumer shall not be bound by the contract or order." "Pay €144", "Buy
  now", "Subscribe and pay" pass. "Continue", "Confirm", "Get started" do
  not. Mark the final button `data-pw="pay"`.
- **Directly before that button:** what it is, the total price, how long the
  contract runs and how it ends (Article 8(2) with 6(1)(a), (e), (o), (p)).
- **The total price includes taxes**, and for a subscription "the total price
  shall include the total costs per billing period" (Article 6(1)(e)). Show
  consumers the price with VAT.
- **No pre-ticked extras.** Article 22: the trader "shall seek the express
  consent of the consumer to any extra payment". An add-on switched on by
  default must be refunded.
- **14 days to withdraw** (Article 9). For digital content the right ends once
  delivery starts only if the person gave "prior express consent" and
  "acknowledgement that he thereby loses his right of withdrawal" (Article
  16(m)): an unticked box at checkout, worded plainly. For a digital service
  the right lasts until the service is fully performed.
- **A withdrawal button, since 19 June 2026** (Article 11a): "the trader shall
  ensure that the consumer can also withdraw from the contract by using a
  withdrawal function", "labelled with the words 'withdraw from contract
  here' or an unambiguous corresponding formulation", "continuously available
  throughout the withdrawal period". It belongs in the account area, next to
  cancel.

Unfair Commercial Practices Directive 2005/29/EC, Annex I, [always unfair](https://publications.europa.eu/resource/celex/02005L0029-20260927):

- Point 7: "Falsely stating that a product will only be available for a very
  limited time, or that it will only be available on particular terms for a
  very limited time, in order to elicit an immediate decision". A countdown
  that resets is this.
- Point 20: "Describing a product as 'gratis', 'free', 'without charge' or
  similar if the consumer has to pay anything".
- Point 23b: stating that reviews come from real customers "without taking
  reasonable and proportionate steps to check that they originate from such
  consumers."
- Point 23c: "Submitting or commissioning another legal or natural person to
  submit false consumer reviews or endorsements".

Price reductions: the 30-day rule ("the lowest price applied by the trader
during a period of time not shorter than 30 days", Price Indication Directive
Article 6a) is written for goods. For a subscription, a "was" price nobody
paid is still a misleading practice. `offer.mjs` asks for `wasSince`.

A **Digital Fairness Act** was proposed by the Commission on 11 November 2026
(dark patterns, cancelling, auto-renewal, trials that turn paid). It is a
proposal, not law.

### United States

- **ROSCA**, [15 U.S.C. § 8403](https://www.govinfo.gov/content/pkg/USCODE-2023-title15/html/USCODE-2023-title15-chap110-sec8403.htm):
  disclose "all material terms of the transaction before obtaining the
  consumer's billing information", get "express informed consent before
  charging", and provide "simple mechanisms for a consumer to stop recurring
  charges".
- **The FTC's Click-to-Cancel rule is not in force.** A court vacated it on
  8 July 2025; the FTC opened a new rulemaking in March 2026 and has proposed
  nothing since. ROSCA and state laws are what apply.
- **California** (Bus. & Prof. Code § 17602, contracts from 1 July 2025): a
  person who signed up online can cancel "exclusively online, at will"; a
  retention offer is allowed only with a cancel button shown at the same time;
  price changes need 7 to 30 days' notice; a yearly reminder. *(Read from a
  mirror of the code, not the state's own site.)*
- **What it costs to get wrong:** Amazon paid $2.5 billion in September 2025
  over Prime sign-up and cancellation, and agreed to a clear decline button
  and cancellation "using the same method that consumers used to sign up".
  [FTC](https://www.ftc.gov/news-events/news/press-releases/2025/09/ftc-secures-historic-25-billion-settlement-against-amazon)

### United Kingdom

- In force since 6 April 2025: fake reviews are banned, and the price shown
  must be the total a person will necessarily pay (no drip pricing).
  [DMCC Act 2024](https://www.legislation.gov.uk/ukpga/2024/13/section/230)
- Announced for **January 2027**, not yet in force: key terms shown together
  before sign-up, reminder notices before a trial turns paid and before
  renewals, ending a contract online when it was started online, a 14-day
  cooling-off period after a trial converts.

### What that makes a web paywall carry

| Where | What |
|---|---|
| Pricing page | The price with tax for consumers. What each plan includes. What is charged today and what later. |
| Before the final button | Plan, total per period, when it renews, how to cancel. No extras ticked. |
| The final button | Words that say paying: `data-pw="pay"`. |
| After a trial starts | A reminder before it converts (see code-web.md). |
| Account | Cancel online in as few steps as joining; the withdrawal button; a retention offer only beside a working cancel button. |

## Not verified

- Any Apple statement about a missing close button or a hard paywall on
  iPhone: none found.
- Apple's rejection wordings for toggles and loud trials are quoted by third
  parties and one developer, not published by Apple.
- What Apple will be allowed to charge on US web links.
- California's text on the state's own site (it refused automated reads).
- The UK start date rests on a government announcement and draft regulations.
