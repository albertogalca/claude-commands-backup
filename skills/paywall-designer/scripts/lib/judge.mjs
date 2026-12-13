/**
 * Judges the facts measured from the rendered screens against the offer
 * (offer.json) and the conversation (talk.json). Pure: no browser, no files.
 *
 * Three kinds of rule, and each message says which it is:
 *   TRUE    what the screen says must be true of the offer
 *   CLEAR   the person must be able to see the price, the terms and the way out
 *   RULE    what Apple's review or consumer law asks for (references/rules.md)
 *
 * FAIL means fix it. warn means decide, and write down why if you keep it.
 */
import { allowed, findMoney } from "./money.mjs";

const VAGUE_BUTTON = /^(continue|next|ok|okay|submit|go|proceed|confirm|done|get started|let'?s go|start|yes)[.!]?$/i;
const SHAMING = /\b(no,? thanks?,? i|i (don'?t|do not) (want|like|care|need)|i('ll| will) (stay|keep|pay|miss|pass)|i('d| would) rather|i prefer (to|not)|i hate|i('m| am) (fine|ok|okay|happy) (with|being|paying)|i('m| am) not interested in (saving|getting|being|my))/i;
const URGENCY = /(limited[- ]time|last chance|hurry|only \d+ (left|spots?|seats?|remaining)|ends (soon|tonight|today|in)|today only|don'?t miss|act now|expires? (soon|in|today)|while (it|supplies) lasts?|before it'?s gone|price goes up)/i;
const COUNTDOWN = /\b\d{1,2}\s?:\s?\d{2}\s?:\s?\d{2}\b|\b\d{1,2}\s?h\s?\d{1,2}\s?m(\s?\d{1,2}\s?s)?\b|\b\d{1,2}\s?m\s?\d{1,2}\s?s\b/i;
const CLAIM = /(\d[\d,.]*\s?(k|m|thousand|million)?\+?\s+(users|customers|people|members|downloads|reviews|ratings|learners|teams|companies|subscribers|families|creators|students|businesses)\b)|★|✦{3,}|\b[1-5][.,]\d\s*(stars?|\/\s?5|out of 5|rating|average)|#\s?1\b|\bno\.\s?1\b|\baward|as (seen|featured) (in|on)|trusted by|loved by|\bbest[- ]selling|\beditor'?s choice|\bapp of the (day|year)|\b\d{1,3}\s?% of (users|people|customers|members|learners)/i;
const SLOP = ["unlock", "supercharge", "elevate", "seamless", "effortless", "next level", "full potential", "go premium", "unleash", "limitless", "level up", "your journey", "game-chang", "like never before", "take control"];
const PAY_WORD = /\b(pay|buy|order|purchase|subscribe|checkout|check out)\b/i;

const near = (list, v) => list.some((a) => Math.abs(a.value - v) < 0.005);

export function judge(screens, ctx) {
  const { offer, talk, today = new Date() } = ctx;
  const mode = offer.surface;
  const ok = allowed(offer, today);
  const d = ok.derived;
  const trialPlans = d.plans.filter((p) => p.trial);
  const freePlan = d.plans.some((p) => p.price === 0);
  const liveOffers = d.offers.filter((o) => !o.over);
  const recurring = d.plans.some((p) => p.price > 0 && p.period !== "once");
  const proofById = new Map((offer.proof || []).map((p) => [p.id, p]));
  const results = [];

  for (const s of screens) {
    const f = s.facts;
    const fails = [...s.fails], warns = [...s.warns];
    const fail = (id, kind, msg) => fails.push({ id, msg: `${kind}  ${msg}` });
    const warn = (id, kind, msg) => warns.push({ id, msg: `${kind}  ${msg}` });
    const pwTexts = f.texts.filter((t) => t.inPw);
    const pwText = pwTexts.map((t) => t.t).join(" \n ");

    // ---------- TRUE: every figure on any screen comes from the offer
    const strangers = [];
    for (const t of f.texts) {
      if (t.notPrice) continue;
      for (const m of findMoney(t.t)) if (!near(ok.amounts, m.value)) strangers.push(`${m.raw} in "${t.t.slice(0, 50)}"`);
    }
    if (strangers.length) fail("money", "TRUE", `Price figures that are not in offer.json or worked out from it: ${[...new Set(strangers)].slice(0, 5).join("; ")}. Use the lines from offer.mjs, or mark the product's own content (not a price) with data-not-price.`);

    const maxPct = Math.max(0, ...ok.percents.map((p) => p.value));
    const badPct = [];
    for (const t of f.texts) {
      if (t.notPrice || t.proof !== null) continue;
      for (const m of t.t.matchAll(/(\d{1,3})\s?%/g)) {
        const v = +m[1];
        const saving = /sav|off|cheaper|less|discount|lower/i.test(t.t) || /saving/.test(t.role);
        if (saving && !ok.percents.some((p) => v <= p.value)) badPct.push(`${v}% in "${t.t.slice(0, 50)}" (the largest true saving is ${maxPct}%)`);
        else if (!saving && t.inPw && !/\b(vat|tax|battery)\b/i.test(t.t)) badPct.push(`${v}% in "${t.t.slice(0, 50)}" (a percentage with no source: put it in a data-pw="proof" element with a data-source, or cut it)`);
      }
    }
    if (badPct.length) fail("percent", "TRUE", `Percentages the offer doesn't support: ${[...new Set(badPct)].slice(0, 4).join("; ")}`);

    // "Then $2.50 a month" on a yearly plan: nobody is ever charged $2.50. After "then" comes an amount that is really billed.
    const billedAmounts = [...d.plans.map((p) => p.price), ...liveOffers.map((o) => o.price)];
    for (const t of f.texts) {
      if (t.notPrice) continue;
      for (const m of t.t.matchAll(/\bthen\b(.{0,40})/gi)) {
        const first = findMoney(m[1])[0];
        if (first && !billedAmounts.some((v) => Math.abs(v - first.value) < 0.005)) fail("then", "TRUE", `"${m[0].trim().slice(0, 50)}": ${first.raw} is a worked-out figure, and nobody is ever charged it. After "then" comes the amount that is really billed, with its period.`);
      }
      // "Half price", "half the monthly price": true only from 50%.
      if (/\bhalf\b/i.test(t.t) && /price|cost|monthly|yearly|off|pay/i.test(t.t) && !ok.percents.some((p) => p.value >= 50)) fail("half", "TRUE", `"${t.t.slice(0, 50)}" says half, and the largest true saving is ${Math.max(0, ...ok.percents.map((p) => p.value))}%.`);
    }

    const maxFree = Math.max(0, ...d.plans.map((p) => p.versus?.monthsFree || 0));
    for (const m of pwText.matchAll(/(\d+)\s+months?\s+free/gi)) if (+m[1] > maxFree) fail("months-free", "TRUE", `"${m[0]}" but the offer works out to ${maxFree} whole month${maxFree === 1 ? "" : "s"} free.`);
    const trialDays = new Set(trialPlans.map((p) => p.trial.days));
    for (const m of pwText.matchAll(/(\d+)[\s-]*days?[\s-]*(?:free|trial)|free\s+for\s+(\d+)\s+days|(\d+)[\s-]*days?\s+for\s+free/gi)) {
      const n = +(m[1] || m[2] || m[3]);
      if (!trialDays.has(n)) fail("trial-days", "TRUE", `"${m[0]}" but ${trialPlans.length ? `the trial in offer.json is ${[...trialDays].join(" or ")} days` : "no plan in offer.json has a trial"}.`);
    }
    const saysFree = /\bfree\b/i.test([...f.ctas.map((c) => c.t), f.headline].join(" "));
    if (f.isPaywall && saysFree && !trialPlans.length && !freePlan) fail("free", "TRUE", `The headline or button says "free" but nothing in offer.json is free: no trial, no free plan.`);

    // Deadlines and scarcity must be real.
    for (const t of f.timers) {
      const o = liveOffers.find((x) => x.id === t.offer);
      if (!o) fail("timer", "TRUE", `A countdown ("${t.t.slice(0, 30)}") tied to ${t.offer ? `offer "${t.offer}", which is not a live offer in offer.json` : "no offer"}. A timer counts down to a real "ends" date, the same for everyone, or it does not exist.`);
      else if (!o.ends) fail("timer", "TRUE", `A countdown on offer "${o.id}", which has no "ends" date.`);
    }
    const loose = f.texts.filter((t) => !/timer/.test(t.role) && !t.notPrice && COUNTDOWN.test(t.t) && (t.inPw || /left|ends|expire|offer|price/i.test(t.t)));
    if (loose.length) fail("timer", "TRUE", `Something that reads as a countdown: "${loose[0].t.slice(0, 40)}". If it is one, mark it data-pw="timer" data-offer="<offer id>"; if it is the product's content, mark it data-not-price.`);
    // A legal period (withdrawal, cancelling, a refund window) is a real deadline, not urgency.
    const urgent = f.texts.filter((t) => URGENCY.test(t.t) && !/withdraw|refund|cancel/i.test(t.t));
    if (urgent.length && !liveOffers.some((o) => o.ends)) fail("urgency", "TRUE", `Urgency with no real deadline: "${urgent[0].t.slice(0, 60)}". There is no offer with an "ends" date in offer.json. Remove it, or make a real offer that really ends.`);

    // Proof must have a source.
    for (const p of f.proofs) {
      const src = proofById.get(p.source);
      if (!p.source) fail("proof", "TRUE", `A proof element with no data-source: "${p.t.slice(0, 50)}". Add the proof to offer.json with where it can be checked.`);
      else if (!src) fail("proof", "TRUE", `Proof "${p.source}" is on the screen but not in offer.json "proof".`);
      else {
        const digits = (x) => (String(x).match(/\d+(?:[.,]\d+)?/g) || []).map((n) => n.replace(",", "."));
        const have = digits(src.text), shown = digits(p.t);
        const strange = shown.filter((n) => !have.includes(n) && !digits(src.what || "").includes(n) && !digits(src.date || "").includes(n));
        if (strange.length) fail("proof", "TRUE", `Proof "${p.source}" shows ${strange.join(", ")} but offer.json says "${src.text}". Show the figure you can back.`);
      }
    }
    const claims = f.texts.filter((t) => t.proof === null && !t.notPrice && (CLAIM.test(t.t) || (t.quote && t.inPw)));
    if (claims.length) fail("claim", "TRUE", `Claims with no source: ${claims.slice(0, 3).map((t) => `"${t.t.slice(0, 50)}"`).join("; ")}. Ratings, user counts, awards and quotes go in a data-pw="proof" element whose data-source is a proof in offer.json. If you can't source it, it doesn't go on the screen.`);

    if ((f.covered || []).length) fail("covered", "CLEAR", `Text covered by something drawn over it: ${f.covered.slice(0, 3).join(", ")}. Move the box, or give the text room.`);

    // ---------- how much it says: one idea a screen, a word budget, a short legal line
    const words = f.words || 0;
    if (f.step) {
      if (words > 35) fail("words", "CLEAR", `${words} words on an onboarding screen. The budget is 25 (35 at most): one question or one idea, big enough to answer with a thumb.`);
      else if (words > 25) warn("words", "CLEAR", `${words} words on an onboarding screen. Aim for 25 or fewer.`);
    }
    if (f.isPaywall && !f.isSummary && (mode === "app" || f.dialog)) {
      if (words > 60) fail("words", "CLEAR", `${words} words on the paywall (${f.legalWords} of them legal). The budget is 60, legal line and links included. Each doubt answered earlier in the flow is a line the paywall no longer needs: move it there, or cut it.`);
      else if (words > 50) warn("words", "CLEAR", `${words} words on the paywall. Under 50 reads at a glance.`);
    }
    if (f.isPaywall && mode === "web" && !f.dialog && !f.isSummary) for (const p of f.plans) {
      const n = p.t.split(/\s+/).filter(Boolean).length;
      if (n > 50) fail("words", "CLEAR", `Plan "${p.id}" carries ${n} words. A pricing tier is 40 at most: the price, what it is for, three things it adds.`);
    }
    if (f.isPaywall || f.step) {
      if ((f.headlineWords || 0) > 10) fail("headline", "CLEAR", `The headline is ${f.headlineWords} words ("${f.headlineText}"). Seven or fewer: what they get, in their words.`);
      else if ((f.headlineWords || 0) > 7) warn("headline", "CLEAR", `The headline is ${f.headlineWords} words. Seven or fewer reads in one glance.`);
      if ((f.beforeHeadline || []).length) warn("headline", "CLEAR", `Text before the headline: "${f.beforeHeadline[0]}". The headline is the first thing read; a small label above it is fine, a sentence isn't.`);
      const longCopy = (f.long || []).filter((b) => !b.legal);
      if (longCopy.length) warn("lines", "CLEAR", `Blocks running past two lines: ${longCopy.slice(0, 3).map((b) => `"${b.t}…" (${b.lines} lines)`).join("; ")}. Cut them to two, or cut them.`);
      if ((f.repeated || []).length) warn("repeat", "CLEAR", `The same words on more than one plan card: ${f.repeated.slice(0, 3).map((t) => `"${t}"`).join(", ")}. Say it once, where it differs.`);
    }

    // ---------- only screens that hold the ask
    if (f.isPaywall) {
      const NAMES = { cta: "the button", billed: "the amount charged", renewal: "the renewal line", restore: "Restore Purchases", terms: "Terms of Use", privacy: "Privacy Policy", close: "the close button", decline: "the way out" };
      const unseen = new Set(f.unseen || []);
      if ((f.cut || []).length) fail("unseen", "CLEAR", `Cut off at the edge of the screen: ${f.cut.map((k) => NAMES[k]).join(", ")}. Part of it is under the home indicator or off the screen. Make the layout fit at this size.`);
      if (unseen.size) fail("unseen", "CLEAR", `In the markup but not visible at this size: ${[...unseen].map((k) => NAMES[k]).join(", ")}. The layout doesn't fit: it pushes them off the screen. Make it flex, or cut something above.`);

      // CLEAR: one button, and it says what it does
      if (!f.ctas.length && !unseen.has("cta") && !(f.isSummary && f.pay.length)) fail("cta", "CLEAR", f.isSummary ? 'The summary has no final button (data-pw="pay").' : 'No button marked data-pw="cta" in the paywall.');
      const planButtons = f.ctas.filter((c) => c.plan).length;
      if (mode === "app" && f.ctas.length > 1 && planButtons < f.ctas.length) fail("cta", "CLEAR", `${f.ctas.length} main buttons on one paywall (${f.ctas.map((c) => `"${c.t}"`).join(", ")}). One button. Plans are picked above it.`);
      if (mode === "web" && f.ctas.length > 1 && new Set(f.ctas.map((c) => c.bg)).size === 1 && f.plans.length > 1) warn("cta", "CLEAR", `All ${f.ctas.length} plan buttons look the same. Which plan is the answer for most people? Give that one the filled button.`);
      for (const c of f.ctas) {
        if (VAGUE_BUTTON.test(c.t)) fail("cta-words", "CLEAR", `The button says "${c.t}". It must say what pressing it does: start the trial, subscribe, buy, with the plan it applies to.`);
        // Faint words on the button are already a "contrast" FAIL above (the text pass sees them); say it once.
        if (c.ratio != null && c.ratio < c.need && !fails.some((x) => x.id === "contrast" && x.msg.includes(`"${c.t.slice(0, 40)}"`))) fail("cta-contrast", "CLEAR", `The button's words are faint on the button (${c.ratio.toFixed(2)}:1): "${c.t}".`);
      }
      const main = f.ctas[0];
      if (main && !main.sticky) {
        const limit = (mode === "web" ? f.pwTop : 0) + f.firstView;
        if (main.bottom > limit + 1) (mode === "app" || f.dialog ? fail : warn)("fold", "CLEAR", `The button is below the first view (${main.bottom}px down, the view is ${f.firstView}px). On a phone the person must see the price and the button without scrolling, or the button must stay pinned.`);
      }

      // CLEAR + RULE: plans, the amount billed, what it works out to
      if (f.plans.length > 1) {
        const sel = f.plans.filter((p) => p.selected);
        if (mode === "app" || f.ctas.length <= 1) {
          if (sel.length !== 1) fail("selected", "CLEAR", `${sel.length} plans are selected when the screen opens. Exactly one must be (aria-checked="true" on the plan).`);
          else {
            const def = d.plans.find((p) => p.default);
            if (def && sel[0].id && sel[0].id !== def.id && !f.state) warn("selected", "TRUE", `The screen opens on "${sel[0].id}" but offer.json marks "${def.id}" as the default. Make them agree.`);
          }
        }
      }
      for (const p of f.plans) {
        const plan0 = d.plans.find((x) => x.id === p.id);
        if (mode === "app" && plan0?.trial && trialPlans.length < d.plans.filter((x) => x.price > 0).length && !/free|trial/i.test(p.t)) warn("trial-card", "CLEAR", `Plan "${p.id}" has a free trial, but its card doesn't say so, and not every plan has one. Say "${plan0.trial.days} days free" on the card.`);
        if (mode === "app" && plan0?.trial && trialPlans.length === d.plans.filter((x) => x.price > 0).length && f.plans.length > 1 && !p.selected && !/free|trial/i.test(p.t) && /trial|free/i.test(f.ctas.map((c) => c.t).join(" "))) warn("trial-card", "CLEAR", `The button offers a free trial, and plan "${p.id}" has one too, but its card doesn't say so: a buyer looking at it can't tell. Say "${plan0.trial.days} days free" on the card.`);
        const plan = plan0;
        if (!p.id || !plan) { fail("plan", "TRUE", `A plan on the screen (data-plan="${p.id}") is not in offer.json.`); continue; }
        if (plan.price === 0) continue;
        if (!p.billed) { fail("billed", "RULE", `Plan "${p.id}" doesn't show the amount that is charged (no data-pw="billed"). Show ${plan.price} with its period.`); continue; }
        const live = liveOffers.find((o) => o.plan === plan.id);
        const billedOk = findMoney(p.billed.t).some((m) => Math.abs(m.value - plan.price) < 0.005 || (live && Math.abs(m.value - live.price) < 0.005));
        if (!billedOk) fail("billed", "TRUE", `Plan "${p.id}": the element marked as the amount billed says "${p.billed.t.slice(0, 40)}", which is not what is charged (${plan.price}${live ? ` or the offer price ${live.price}` : ""}).`);
        if (p.per && p.per.px > p.billed.px + 0.5) (mode === "app" ? fail : warn)("billed-size", "RULE", `Plan "${p.id}": the worked-out price ("${p.per.t.slice(0, 24)}", ${p.per.px}px) is bigger than the amount actually charged ("${p.billed.t.slice(0, 24)}", ${p.billed.px}px). Apple: "the amount that will be billed must be the most prominent pricing element in the layout".`);
        for (const k of [p.billed]) if (k.ratio != null && k.ratio < k.need) fail("billed-contrast", "CLEAR", `Plan "${p.id}": the amount charged is faint (${k.ratio.toFixed(2)}:1).`);
      }
      if (!f.plans.length && !f.billed.length && !unseen.has("billed")) fail("billed", "RULE", 'The paywall never shows the amount that is charged (nothing marked data-pw="billed").');
      if (!f.plans.length && f.billed.length && f.per.length) {
        const b = Math.max(...f.billed.map((x) => x.px)), p = Math.max(...f.per.map((x) => x.px));
        if (p > b + 0.5) (mode === "app" ? fail : warn)("billed-size", "RULE", `The worked-out price (${p}px) is bigger than the amount actually charged (${b}px). The amount charged must be the most prominent price.`);
      }

      // RULE + CLEAR: what is charged, when, and that it renews
      if (recurring) {
        const r = f.renewal[0];
        if (r && r.t.split(/\s+/).length > 22) fail("renewal", "CLEAR", `The legal line is ${r.t.split(/\s+/).length} words. Use the fixed template from offer.mjs lines ("terms", 20 words or fewer): trial, amount, period, auto-renews, cancel. Dates, where to cancel and what happens on "no" belong on the after-yes screen, the receipt and the checkout summary.`);
        if (!r && unseen.has("renewal")) { /* reported above */ }
        else if (!r) fail("renewal", "RULE", 'No line says what is charged, when, and that it renews until cancelled (data-pw="renewal"). Use the "terms" line from offer.mjs lines, next to the button.');
        else {
          const prices = d.plans.filter((p) => p.price > 0).flatMap((p) => [p.price, ...liveOffers.filter((o) => o.plan === p.id).map((o) => o.price)]);
          if (!findMoney(r.t).some((m) => prices.some((v) => Math.abs(v - m.value) < 0.005))) fail("renewal", "RULE", `The renewal line doesn't state the amount charged: "${r.t.slice(0, 70)}".`);
          if (!/cancel/i.test(r.t)) warn("renewal", "RULE", "The renewal line doesn't say how or that the person can cancel.");
          if (!/renew|every|each|per |until|\/(wk|mo|yr|week|month|year)/i.test(r.t)) fail("renewal", "RULE", `The renewal line doesn't say that it renews: "${r.t.slice(0, 70)}".`);
          if (r.ratio != null && r.ratio < 4.5) fail("renewal", "CLEAR", `The renewal line is too faint to read (${r.ratio.toFixed(2)}:1). It is the part of the deal people later say they never saw.`);
          if (f.ctas.length && Math.min(...f.ctas.map((c) => Math.min(Math.abs(r.top - c.bottom), Math.abs(c.top - r.bottom)))) > 220) warn("renewal", "CLEAR", "The renewal line sits far from the button. Put it where the eye is when the thumb is.");
        }
        if (trialPlans.length && /trial|free/i.test(f.ctas.map((c) => c.t).join(" ")) && r) {
          const tp = trialPlans.find((p) => findMoney(r.t).some((m) => Math.abs(m.value - p.price) < 0.005 || liveOffers.some((o) => o.plan === p.id && Math.abs(o.price - m.value) < 0.005)));
          if (!tp) fail("trial-terms", "RULE", "The button offers a free trial, but the line under it doesn't say what is charged when the trial ends.");
        }
      }

      // CLEAR: the way out
      if (mode === "app" || f.dialog) {
        if (!f.close && !f.decline.length) {
          if (f.hard) warn("close", "RULE", `A paywall with no way past it ("${f.hard}"). That is honest only if the store page says the app needs a subscription before anyone downloads it. Write that in PAYWALL.md.`);
          else fail("close", "CLEAR", 'No way to close the paywall (nothing marked data-pw="close" or "decline"). If the app truly can\'t be used without paying, say so with data-hard="<why>" on the paywall and on the store page.');
        }
        if (f.close) {
          const c = f.close, min = mode === "app" ? 44 : 24;
          if (!c.shown || c.opacity < 0.6) fail("close", "CLEAR", `The close button is hidden or faded (opacity ${c.opacity.toFixed(2)}).`);
          if (c.delay > 0.3) fail("close", "CLEAR", `The close button appears ${c.delay}s late. It is there from the first frame.`);
          if (Math.min(c.w, c.h) < min && !c.expanded) fail("close", "CLEAR", `The close button is ${c.w}x${c.h}px. It needs ${min}x${min} to be tapped on purpose.`);
          if (c.ratio != null && c.ratio < 3) fail("close", "CLEAR", `The close button is nearly invisible on its ground (${c.ratio.toFixed(2)}:1, needs 3:1).`);
        }
      }
      if ((f.exits || []).length > 1 && mode === "app") warn("exits", "CLEAR", "Two ways out (a close button and a text link). Keep one: a close button the size of a thumb, or \"Not now\".");
      // A rival's name on your paywall sends people to the rival. Comparisons belong in the price card for the owner.
      const rivalNames = (offer.rivals || []).map((r) => String(r.name || "").split(/[ ,(]/)[0]).filter((n) => n.length > 2);
      const named = rivalNames.filter((n) => pwText.toLowerCase().includes(n.toLowerCase()));
      if (named.length && mode === "app") warn("rival", "CLEAR", `A rival is named on the paywall (${named.join(", ")}). It sends the doubtful buyer to look them up. Keep rival prices in the price card, for the owner.`);
      for (const x of [...f.decline, ...f.keep]) if (SHAMING.test(x.t)) fail("shaming", "CLEAR", `The way out is worded to shame: "${x.t}". "Not now" is enough.`);
      for (const x of f.decline) if (x.ratio != null && x.ratio < 4.5) fail("decline", "CLEAR", `"${x.t}" is too faint to read (${x.ratio.toFixed(2)}:1).`);

      // RULE: what Apple asks for on the purchase screen
      if (mode === "app") {
        const missing = ["restore", "terms", "privacy"].filter((k) => !f.links[k] && !unseen.has(k));
        if (missing.length) fail("links", "RULE", `Missing on the paywall: ${missing.map((k) => NAMES[k]).join(", ")} (mark them data-pw="restore", "terms", "privacy"). Apple asks for a way to restore on the sign-up screen and for both links inside the app.`);
        if (f.switches) fail("switch", "RULE", "A switch on the paywall. Since January 2026 Apple's review rejects purchase screens with a toggle that adds or removes a free trial (reported by RevenueCat, Adapty and Superwall). Show the options as plans.");
        const bigBilled = Math.max(0, ...f.billed.map((x) => x.px), ...f.plans.map((p) => p.billed?.px || 0));
        const loud = (f.freeTexts || []).filter((t) => bigBilled && t.px > bigBilled * 1.5);
        if (loud.length) warn("trial-loud", "RULE", `"${loud[0].t.slice(0, 40)}" (${loud[0].px}px) is much louder than the amount charged (${bigBilled}px). One developer reported a rejection in August 2026 for promoting the free trial "more clearly and conspicuously than the billed amount". Bring the amount up, or the trial down.`);
      }
      if (f.preticked.length) fail("preticked", "RULE", `Switched on for the buyer in advance: ${f.preticked.map((t) => `"${t}"`).join(", ")}. Extras are chosen, never pre-chosen.`);

      // RULE (web, EU and UK consumers): the price people see is the price with tax, and the page says so.
      if (mode === "web") {
        const taxWord = /\b(vat|tax|gst|mwst|iva|tva|btw|moms)\b/i;
        if (offer.taxIncluded === undefined) warn("tax", "RULE", 'offer.json doesn\'t say whether prices include tax ("taxIncluded": true or false). Consumers in the EU and UK must see the total with tax.');
        else if (offer.taxIncluded) {
          // Next to each price, not anywhere on the page: an invoicing tool says "VAT" in its features.
          const bare = f.plans.filter((p) => { const pl = d.plans.find((x) => x.id === p.id); return pl && pl.price > 0 && !taxWord.test(p.row || "") && !(p.billed && taxWord.test(p.billed.t)); });
          const loose = !f.plans.length && f.billed.length && !f.billed.some((b) => taxWord.test(b.t)) && !f.renewal.some((r) => taxWord.test(r.t));
          if (bare.length || loose) warn("tax", "RULE", `The prices include tax, but ${bare.length ? `the price of ${bare.map((p) => `"${p.id}"`).join(", ")} doesn't say so` : "no price says so"}. Put the tax line (offer.mjs lines: billedTax) next to each price, not elsewhere on the page.`);
        }
        else if (offer.taxIncluded === false && !pwTexts.some((t) => taxWord.test(t.t))) warn("tax", "RULE", "The prices are before tax and the page doesn't say so. Business buyers expect \"excl. VAT\"; consumers in the EU and UK must be shown the total with tax.");
      }

      // The generated look, in words
      const lower = pwText.toLowerCase();
      const slop = SLOP.filter((w) => lower.includes(w));
      if (slop.length) warn("slop", "CLEAR", `Words every paywall uses and nobody reads: ${slop.map((w) => `"${w}"`).join(", ")}. Say what the person gets, in the product's own nouns.`);
      if (f.listItems >= 5) warn("list", "CLEAR", `A list of ${f.listItems} features. Which doubt from talk.json does each line answer? Cut the lines that answer none.`);
    }

    // RULE (web): the final button names the payment; cancelling is as easy as joining
    for (const p of f.pay) if (!PAY_WORD.test(p.t)) (/trial/i.test(p.t) ? warn : fail)("pay-words", "RULE", `The final button says "${p.t}". In the EU the order button must carry words that make clear pressing it means paying ("Pay \u20ac144", "Buy now", "Subscribe and pay"); otherwise the buyer is not bound by the order.`);
    if (f.cancelFlow) {
      const c = f.cancel[0];
      if (!c) fail("cancel", "RULE", 'The cancel screen has no button marked data-pw="cancel" that actually cancels.');
      else {
        if (c.bottom > f.firstView) fail("cancel", "CLEAR", "The button that cancels is below the first view of the cancel screen.");
        if (c.ratio != null && c.ratio < 4.5) fail("cancel", "CLEAR", `The button that cancels is too faint (${c.ratio.toFixed(2)}:1).`);
        const k = f.keep[0];
        if (k && c.px < k.px - 2) warn("cancel", "CLEAR", `"${c.t}" is set smaller (${c.px}px) than "${k.t}" (${k.px}px). Leaving must be as plain as staying.`);
      }
    }
    results.push({ name: s.name, mode: f.mode, width: f.width, isPaywall: f.isPaywall, fails, warns, facts: { button: f.ctas.map((c) => c.t), plans: f.plans.map((p) => p.id + (p.selected ? "*" : "")), headline: f.headline, answers: f.answers } });
  }

  // ---------- across the whole flow
  const flow = { fails: [], warns: [] };
  // Every plan someone can pick needs its own picked state: the button, the timeline and the terms change with it.
  if (offer.surface === "app") {
    const pw = screens.filter((s) => s.facts.isPaywall && s.facts.plans.length > 1 && !/\(small phone\)/.test(s.name));
    if (pw.length) {
      const picked = new Set(pw.flatMap((s) => s.facts.plans.filter((p) => p.selected).map((p) => p.id)));
      const never = d.plans.filter((p) => p.price > 0 && pw.some((s) => s.facts.plans.some((x) => x.id === p.id)) && !picked.has(p.id));
      if (never.length) flow.warns.push({ id: "states", msg: `CLEAR  No screen shows ${never.map((p) => `"${p.id}"`).join(", ")} selected, so what the button, the timeline and the terms say for it is undesigned. Add that state as its own screen, marked data-state="${never[0].id} picked".` });
    }
  }
  if (offer.surface === "web") {
    // Selected by a radio and one button (a dialog, a pricing card): each plan needs its picked state, as on iPhone.
    const pw = screens.filter((s) => s.facts.isPaywall && !s.facts.isSummary && s.facts.plans.length > 1 && s.facts.ctas.length <= 1);
    if (pw.length) {
      const picked = new Set(pw.flatMap((s) => s.facts.plans.filter((p) => p.selected).map((p) => p.id)));
      const never = d.plans.filter((p) => p.price > 0 && pw.some((s) => s.facts.plans.some((x) => x.id === p.id)) && !picked.has(p.id));
      if (never.length) flow.warns.push({ id: "states", msg: `CLEAR  No page shows ${never.map((p) => `"${p.id}"`).join(", ")} selected where plans are picked with one button, so what the button and the terms say for it is undesigned. Draw that state (data-state).` });
    }
    // Consumers in the EU and UK: the flow is not done until paying, cancelling and withdrawing are designed.
    if (offer.taxIncluded) {
      const all = screens.map((s) => s.facts);
      if (!all.some((x) => x.pay.length)) flow.warns.push({ id: "flow-pay", msg: 'RULE  No screen has the final pay button (data-pw="pay"). If a hosted checkout (Stripe) shows it, say so in PAYWALL.md; otherwise draw the summary before it (data-pw="summary").' });
      if (!all.some((x) => x.cancelFlow)) flow.warns.push({ id: "flow-cancel", msg: 'RULE  No cancel screen in the flow (data-pw="cancel-flow"). Cancelling online, as easily as joining, is the law in California and the UK and the norm in the EU: design it.' });
      if (!all.some((x) => x.texts.some((t) => /withdraw/i.test(t.t)))) flow.warns.push({ id: "flow-withdraw", msg: 'RULE  Nothing in the flow offers to withdraw from the contract. EU consumers must find a "Withdraw from contract" button during the 14 days (rules.md, Article 11a).' });
    }
  }
  // Onboarding: every question asked must change something later (the result, the plan, the paywall).
  const ordered = screens.filter((s) => !/\(small phone\)| at \d+px/.test(s.name) || / at (3\d\d|4\d\d)px/.test(s.name));
  const asked = ordered.flatMap((s, i) => (s.facts.asks || []).map((id) => ({ id, i, name: s.name })));
  const unused = asked.filter((a) => !ordered.slice(a.i + 1).some((s) => (s.facts.uses || []).includes(a.id)) && !ordered[a.i].facts.uses?.includes(a.id));
  if (unused.length) flow.fails.push({ id: "ask-unused", msg: `CLEAR  Asked and never used: ${[...new Set(unused.map((a) => `${a.id} (${a.name})`))].join(", ")}. Every onboarding question must visibly change something after it (mark it data-uses="<id>"), or be cut.` });
  // The two onboarding sins that lose the most people: a form before any value, and a tour.
  const firstWin = ordered.findIndex((s) => (s.facts.uses || []).length);
  const formFirst = ordered.filter((s, i) => s.facts.form && (firstWin === -1 || i < firstWin) && !s.facts.isPaywall && !s.facts.isSummary);
  if (formFirst.length) flow.warns.push({ id: "account-first", msg: `CLEAR  A form before the first win (${formFirst.map((s) => s.name).join(", ")}). An account asked before any value is where onboardings lose the most people; ask for it after the result, or only when it's needed (Apple 5.1.1(v)).` });
  const tour = ordered.filter((s) => s.facts.step && !(s.facts.asks || []).length && !(s.facts.uses || []).length && !s.facts.isFirst && !s.facts.isPaywall);
  if (tour.length >= 2) flow.warns.push({ id: "tour", msg: `CLEAR  ${tour.length} onboarding screens ask nothing and show nothing of theirs (${tour.map((s) => s.name).join(", ")}): a feature tour. Cut them, or turn one into a question that changes the result.` });
  const steps = ordered.filter((s) => s.facts.step).length;
  if (steps && !ordered.some((s) => (s.facts.uses || []).length)) flow.warns.push({ id: "result", msg: "CLEAR  The onboarding never shows a result built from the answers. The screen before the paywall should be the first win, made from what they told you." });
  // A flow that is one hue and an accent, with no picture anywhere, looks unfinished next to the store's best apps.
  if (screens.length >= 3 && screens.every((s) => s.facts.picture != null)) {
    const fams = {};
    for (const s of screens) for (const [k, v] of Object.entries(s.facts.hues || {})) fams[k] = (fams[k] || 0) + v / screens.length;
    const strong = Object.values(fams).filter((v) => v >= 0.03).length;
    const pic = Math.max(...screens.map((s) => s.facts.picture || 0));
    if (pic < 0.25 && strong <= 2) flow.warns.push({ id: "monochrome", msg: "CLEAR  The flow is one colour and an accent, with no picture on any screen. It will look like a form next to the store's best apps: give it the product's picture (a photo, a drawn scene, the object it makes) and colour that means something (screens.md §6)." });
  }
  if (!screens.some((s) => s.facts.isPaywall)) flow.fails.push({ id: "no-paywall", msg: 'CLEAR  No screen or section is marked data-pw="paywall". Mark the one where the price is asked.' });
  if (talk === "none") { /* the screens alone: an existing paywall, checked before the conversation is written */ }
  else if (talk && /EXAMPLE/.test(JSON.stringify(talk.doubts || []))) {
    flow.fails.push({ id: "example", msg: "TRUE  talk.json still holds EXAMPLE doubts, so the doubts were not checked. Write this buyer's (Step 2), or pass --talk none to judge the screens alone." });
  } else if (talk) {
    const answered = new Set(screens.flatMap((s) => s.facts.answers));
    const doubts = (talk.doubts || []).filter((x) => x.id);
    const open = doubts.filter((x) => !answered.has(x.id));
    if (!doubts.length) flow.fails.push({ id: "doubts", msg: "CLEAR  talk.json lists no doubts. Nobody pays without one; write the two or three this buyer has." });
    if (open.length) flow.fails.push({ id: "doubts", msg: `CLEAR  Doubts from talk.json that no screen answers: ${open.map((x) => `${x.id} ("${String(x.says).slice(0, 40)}")`).join("; ")}. Mark the element that answers each with data-answers="<id>", or admit the screen has no answer and change it.` });
    const unknown = [...answered].filter((id) => !doubts.some((x) => x.id === id));
    if (unknown.length) flow.warns.push({ id: "doubts", msg: `CLEAR  data-answers on the screens that talk.json doesn't list: ${unknown.join(", ")}.` });
    if (/EXAMPLE/.test(JSON.stringify(talk))) flow.fails.push({ id: "example", msg: "TRUE  talk.json still holds EXAMPLE text. Replace it with this product's buyer, promise, moment and doubts." });
  } else flow.warns.push({ id: "talk", msg: "CLEAR  No talk.json found, so the doubts were not checked against the screens." });
  const { offersExample, _fields, ...used } = offer;
  if (/EXAMPLE/.test(JSON.stringify(used))) flow.fails.push({ id: "example", msg: "TRUE  offer.json still holds EXAMPLE values (product, proof or rivals). Replace each with the product's own, or empty the list: never keep an example proof." });
  return { screens: results, flow };
}
