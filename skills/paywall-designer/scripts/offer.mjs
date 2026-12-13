#!/usr/bin/env node
/**
 * Paywall Designer · the offer.
 *
 * The price lives in one file, paywall/offer.json. This tool checks it, works
 * out every figure a screen may show (savings, per-month prices, trial dates)
 * and prints the exact lines to paste. A figure typed by hand is how a paywall
 * ends up saying "Save 60%" when the saving is 49.
 *
 *   node offer.mjs init app|web [--dir paywall]   write a starting offer.json and talk.json
 *   node offer.mjs card  [paywall/offer.json]     the price card: the ladder, the plans, free/paid, the test, what the owner decides
 *   node offer.mjs check [paywall/offer.json]     is it sound, and what should you think twice about
 *   node offer.mjs lines [paywall/offer.json]     the exact words and figures for the screens
 *   node offer.mjs json  [paywall/offer.json]     the same, as JSON
 *
 *   --today 2026-11-13   work out trial and offer dates from this day (default: today)
 *
 * Node 18+, no packages, no network.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PERIODS, allowed, derive, formatter, problems, round2 } from "./lib/money.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const cmd = argv[0];
const opt = (n, d) => { const i = argv.indexOf(n); return i > -1 && argv[i + 1] ? argv[i + 1] : d; };
const positional = argv.slice(1).filter((a, i, all) => !a.startsWith("--") && !(all[i - 1] || "").startsWith("--"));
const today = opt("--today") ? new Date(opt("--today") + "T00:00:00Z") : new Date();

function load(file) {
  const f = path.resolve(file || "paywall/offer.json");
  if (!fs.existsSync(f)) { console.error(`Can't find ${f}. Start one with:  node ${path.relative(process.cwd(), fileURLToPath(import.meta.url))} init app   (or: init web)`); process.exit(2); }
  try { return JSON.parse(fs.readFileSync(f, "utf8")); }
  catch (e) { console.error(`${f} is not valid JSON: ${e.message}`); process.exit(2); }
}

/** The same day one billing period later (month ends clamp: 31 January + 1 month = 28 or 29 February). */
function addPeriod(from, period) {
  const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()));
  if (period === "week") return new Date(d.getTime() + 7 * 86400_000);
  const months = { month: 1, quarter: 3, half: 6, year: 12 }[period] || 1;
  const day = d.getUTCDate();
  const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(day, last));
  return target;
}

const perWords = (p) => (p.period === "once" ? "once" : `per ${PERIODS[p.period].per}`);
const slash = (p) => (p.period === "once" ? "" : `/${PERIODS[p.period].per}`);

/** What to think twice about. Judgement, said as judgement; the arithmetic under it is exact. */
export function notes(offer, d, f) {
  const out = [];
  const by = (id) => d.plans.find((p) => p.id === id);
  const paid = d.plans.filter((p) => p.price > 0);
  for (const p of d.plans) {
    if (p.versus && p.versus.percent <= 0) out.push(`${p.name} costs the same or more than staying on ${by(p.versus.plan).name} for as long (${f.money(p.price)} against ${f.money(p.versus.sameTime)}). Nobody has a reason to pick it.`);
    else if (p.versus && p.versus.percent < 15) out.push(`${p.name} is only ${p.versus.percent}% cheaper than ${by(p.versus.plan).name} over the same time. That is a small reason to commit for longer.`);
    if (p.paysBackAfter && p.paysBackAfter.periods <= (p.paysBackAfter.period === "year" ? 1 : 18)) out.push(`${p.name} (${f.money(p.price)} once) costs no more than ${p.paysBackAfter.periods} ${p.paysBackAfter.period}${p.paysBackAfter.periods === 1 ? "" : "s"} of ${by(p.paysBackAfter.plan).name}. Every one sold ends a renewal early.`);
  }
  const week = d.plans.find((p) => p.period === "week" && p.price > 0);
  const year = d.plans.find((p) => p.period === "year" && p.price > 0);
  if (week && year && week.yearly / year.price >= 3) out.push(`Someone who stays on ${week.name} for a year pays ${f.money(round2(week.yearly))}: ${(week.yearly / year.price).toFixed(1)} times the ${year.name} plan. If that gap is the business model, it is one people complain about and ask refunds for.`);
  const limit = offer.surface === "app" ? 3 : 4;
  if (paid.length > limit) out.push(`${paid.length} paid plans. Each extra plan is one more decision before paying. Can two of them merge?`);
  const trials = d.plans.filter((p) => p.trialDays);
  const recurringPaid = paid.filter((p) => p.period !== "once");
  if (offer.surface === "app" && trials.length > 1 && trials.length === recurringPaid.length && recurringPaid.some((p) => p.period === "year")) out.push(`Every plan has the trial. A trial on the yearly plan only is the usual set-up: it is the main reason to pick yearly, and the monthly plan stays the honest way to try one month.`);
  if (!offer.freeLine) out.push('No "freeLine" in the offer: what stays free, and where the wall is. That is the biggest pricing decision of all; write it down ({ "free": "...", "wall": "..." }).');
  if (trials.length && trials.length < paid.filter((p) => p.period !== "once").length) out.push(`The free trial is on ${trials.map((p) => p.name).join(" and ")} only. Say so on the screen where plans are picked, or someone picks another plan and is charged at once.`);
  for (const o of d.offers) {
    if (o.over) out.push(`Offer "${o.id}" ended on ${o.ends}. Take it off every screen, or move the date for a reason you can state.`);
    else if (!o.forWhom && !o.wasSince) out.push(`Offer "${o.id}" shows a "was" price. In the EU, an announced reduction must be measured against the lowest price of the 30 days before it. Add "wasSince" with the day the usual price started.`);
    else if (o.wasSince && !o.forWhom && today.getTime() - Date.parse(o.wasSince) < 30 * 86400_000) out.push(`Offer "${o.id}": the usual price has been in place for under 30 days (since ${o.wasSince}). A "was" price that young misleads, and breaks the EU's 30-day rule.`);
  }
  const cur = offer.currency || "USD";
  const other = (offer.rivals || []).filter((r) => r.currency && r.currency !== cur);
  if (other.length) out.push(`${other.length} rival price${other.length === 1 ? " is" : "s are"} in another currency (${[...new Set(other.map((r) => r.currency))].join(", ")}): left out of the comparison below and never shown on a screen. Note them in PAYWALL.md as they are; don't convert them.`);
  const noCur = (offer.rivals || []).filter((r) => !r.currency);
  if (noCur.length) out.push(`${noCur.length} rival price${noCur.length === 1 ? " has" : "s have"} no "currency" and ${noCur.length === 1 ? "is" : "are"} read as ${cur}. Add "currency" to each, so a dollar price is never compared as a euro one.`);
  const rivals = (offer.rivals || []).filter((r) => typeof r.price === "number" && PERIODS[r.period] && r.period !== "once" && (!r.currency || r.currency === cur));
  const unknownTax = offer.surface === "web" && offer.taxIncluded !== undefined ? rivals.filter((r) => r.taxIncluded === undefined) : [];
  if (unknownTax.length) out.push(`${unknownTax.length} rival price${unknownTax.length === 1 ? "'s" : "s'"} tax basis is unknown (no "taxIncluded" on ${unknownTax.map((r) => r.name).join(", ")}). Your prices ${offer.taxIncluded ? "include" : "exclude"} tax, so the comparison below may set a with-tax price against before-tax ones. Read it as rough, and never print "cheaper than" from it.`);
  const def = d.plans.find((p) => p.default) || paid[0];
  if (rivals.length && def && def.perMonth != null) {
    const monthly = rivals.map((r) => ({ name: r.name, m: round2((r.price * PERIODS[r.period].inYear) / 12) })).sort((a, b) => a.m - b.m);
    const lo = monthly[0], hi = monthly[monthly.length - 1], mid = monthly[Math.floor((monthly.length - 1) / 2)];
    const where = def.perMonth < lo.m ? "below all of them" : def.perMonth > hi.m ? "above all of them" : "inside their range";
    out.push(`Against ${rivals.length} rival price${rivals.length === 1 ? "" : "s"}, per month: lowest ${f.money(lo.m)} (${lo.name}), middle ${f.money(mid.m)} (${mid.name}), highest ${f.money(hi.m)} (${hi.name}). ${def.name} works out to ${f.money(def.perMonth)}: ${where}.`);
  }
  if (!(offer.rivals || []).length) out.push("No rival prices in the offer. Run rivals.mjs and add what the alternatives charge, so the price is set against something.");
  return out;
}

/** The exact words for the screens. */
export function lines(offer, d, f) {
  const out = [];
  const web = offer.surface === "web";
  const taxWord = offer.taxWord || "tax";
  const tax = web && offer.taxIncluded ? `, ${taxWord} included` : "";
  const m = (n) => f.tidy(n);
  for (const p of d.plans) {
    const L = { plan: p.id, name: p.name, lines: {} };
    const o = d.offers.find((x) => x.plan === p.id && !x.over);
    const price = o ? o.price : p.price;
    const unit = p.unit ? ` per ${p.unit}` : "";
    if (p.price === 0) { L.lines.billed = "Free"; out.push(L); continue; }
    L.lines.billed = `${m(price)}${unit} ${perWords(p)}`;
    L.lines.short = `${m(price)}${slash(p)}`;
    if (p.period !== "once" && p.period !== "month" && !o) L.lines.worksOutMonth = `${m(p.perMonth)}/month`;
    // A weekly figure only where weeks are how people think about it: apps sold beside a weekly plan, or asked for.
    if (p.period !== "once" && p.period !== "week" && !o && !web) L.lines.worksOutWeek = `${m(p.perWeek)}/week`;
    if (web && offer.taxIncluded !== undefined) L.lines.billedTax = `${m(price)}${unit} ${perWords(p)}, ${offer.taxIncluded ? `${taxWord} included` : `plus ${taxWord}`}`;
    if (p.period !== "once" && !p.trial) {
      const next = addPeriod(today, p.period);
      L.lines.nextCharge = `Next charge: ${m(p.price)} on ${f.date(next)}`;
      L.lines.cancelUntil = `If you cancel today, you keep it until ${f.date(next)}`;
      if (web && offer.taxIncluded) L.lines.withdrawUntil = `You can withdraw from the contract until ${f.date(new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + 14)))}`;
    }
    if (o) {
      L.lines.was = m(p.price);
      L.lines.offer = o.ends ? `${m(o.price)} until ${f.date(new Date(o.ends))}, then ${m(p.price)} ${perWords(p)}` : `${m(o.price)} (${o.forWhom}), then ${m(p.price)} ${perWords(p)}`;
      if (o.percent > 0) L.lines.offerSaving = `${o.percent}% off`;
    }
    if (p.versus && p.versus.percent > 0) {
      const ref = d.plans.find((x) => x.id === p.versus.plan);
      L.lines.saving = `Save ${p.versus.percent}%`;
      // The long form is for the receipt or a comparison table, never the paywall.
      L.lines.savingFull = `${p.versus.percent}% less than ${ref.name.toLowerCase()} over a year`;
      if (p.versus.monthsFree >= 1) L.lines.monthsFree = `${p.versus.monthsFree} month${p.versus.monthsFree === 1 ? "" : "s"} free`;
    }
    if (p.paysBackAfter) L.lines.paysBack = `Costs the same as ${p.paysBackAfter.periods} ${p.paysBackAfter.period}${p.paysBackAfter.periods === 1 ? "" : "s"} of ${d.plans.find((x) => x.id === p.paysBackAfter.plan).name.toLowerCase()}`;
    if (p.trial) {
      const t = p.trial;
      L.lines.trial = `${t.days} days free, then ${m(price)} ${perWords(p)}`;
      // The trial length is already on the plan card and in the legal line: the button doesn't repeat it.
      L.lines.button = "Start free trial";
      // Three stops, three words each: the timeline is a picture, not a paragraph.
      L.lines.timeline = [
        "Today · Free",
        ...(t.remindIn != null ? [`${f.short(new Date(t.remindOn))} · Reminder`] : []),
        `${f.short(new Date(t.chargeOn))} · ${m(price)}`,
      ];
      // The legal line: a fixed template, 20 words at most. The long version is for checkout and the receipt.
      L.lines.terms = `${t.days} days free, then ${m(price)}/${PERIODS[p.period].short === "yr" ? "year" : PERIODS[p.period].per}${tax}. Auto-renews. Cancel anytime.`;
      if (web) L.lines.checkout = `Nothing to pay today. On ${f.date(new Date(t.chargeOn))} you are charged ${m(price)}${tax}, then ${m(p.price)} ${PERIODS[p.period].every} until you cancel. Cancel online any time before then and you pay nothing.`;
    } else if (p.period === "once") {
      L.lines.button = `Buy for ${m(price)}`;
      L.lines.terms = `One payment of ${m(price)}${tax}. No renewal.`;
    } else {
      L.lines.button = web ? "Continue to payment" : `Subscribe ${p.period === "year" ? "yearly" : p.period === "month" ? "monthly" : "now"}`;
      L.lines.terms = `${m(price)}/${PERIODS[p.period].per}${tax}. Auto-renews. Cancel anytime.`;
      if (web) {
        L.lines.checkout = `You are charged ${m(price)} today${tax}, then ${m(p.price)} ${PERIODS[p.period].every} until you cancel. Cancel online any time.`;
        L.lines.pay = `Pay ${m(price)} and subscribe`;
      }
    }
    out.push(L);
  }
  return out;
}

function table(rows) {
  const w = rows[0].map((_, i) => Math.max(...rows.map((r) => String(r[i]).length)));
  return rows.map((r) => "  " + r.map((c, i) => String(c).padEnd(w[i])).join("   ").trimEnd()).join("\n");
}

/** The price card: the one screen a founder acts on. */
export function card(offer, d, f) {
  const cur = offer.currency || "USD";
  const def = d.plans.find((p) => p.default) || d.plans.find((p) => p.price > 0);
  const lines = [];
  lines.push(`${offer.product || "The product"} · ${offer.surface === "app" ? "iPhone app" : "web"} · price card`);
  lines.push("");
  // The ladder: everyone's price per month on one line, you marked.
  const rows = (offer.rivals || []).filter((r) => typeof r.price === "number" && PERIODS[r.period] && r.period !== "once" && (!r.currency || r.currency === cur))
    .map((r) => ({ name: r.name, m: round2((r.price * PERIODS[r.period].inYear) / 12), you: false, src: r.source, tax: r.taxIncluded }));
  for (const p of d.plans.filter((x) => x.perMonth != null)) rows.push({ name: `YOU · ${p.name}`, m: p.perMonth, you: true });
  rows.sort((a, b) => a.m - b.m);
  if (rows.length > 1) {
    lines.push("THE LADDER (per month)");
    for (const r of rows) lines.push(`  ${r.you ? "▶" : " "} ${f.money(r.m).padStart(9)}  ${r.name}${r.you ? "" : r.tax === undefined && offer.surface === "web" ? "  (tax basis unknown)" : ""}`);
    lines.push("");
  }
  lines.push("THE PLANS");
  for (const p of d.plans) lines.push(`  ${p.default ? "▶" : " "} ${p.name.padEnd(16)} ${p.price === 0 ? "free" : `${f.money(p.price)} ${p.period === "once" ? "once" : "per " + PERIODS[p.period].per}`}${p.trial ? `  · ${p.trial.days} days free` : ""}${p.versus?.percent > 0 ? `  · save ${p.versus.percent}%` : ""}`);
  if (offer.why) lines.push(`  Why: ${offer.why}`);
  lines.push("");
  if (offer.freeLine) { lines.push("FREE / PAID"); lines.push(`  Stays free: ${offer.freeLine.free}`); lines.push(`  The wall:   ${offer.freeLine.wall}`); lines.push(""); }
  if (typeof offer.costPerUser === "number" && def?.perMonth) {
    // What the owner keeps: after Apple's 15% (small business, or a subscriber's second year) or 30%; on the web, after card fees (about 3%).
    const keep = offer.surface === "app" ? [["after Apple's 15%", 0.85], ["after Apple's 30%", 0.7]] : [["after card fees", 0.97]];
    lines.push(`COST FLOOR  each user costs ${f.money(offer.costPerUser)} a month. ${def.name} pays ${f.money(def.perMonth)} a month; you keep ${keep.map(([w, k]) => `${f.money(round2(def.perMonth * k))} ${w}`).join(", or ")}. The cost is ${keep.map(([, k]) => `${Math.round((offer.costPerUser / (def.perMonth * k)) * 100)}%`).join(" or ")} of it.\n`);
  }
  if (offer.test) { lines.push("TEST FIRST (the paywall's hero: version A against version B)"); lines.push(`  A: ${offer.test.a}`); lines.push(`  B: ${offer.test.b}`); lines.push(`  Judge on money per paywall view after refunds, not on taps. ${offer.test.size || "Run it until each side has seen a few thousand paywall views."}`); lines.push(""); }
  const confirm = offer.confirm || [];
  lines.push("THE OWNER DECIDES");
  for (const c of confirm.length ? confirm : ["the price and plans above"]) lines.push(`  □ ${c}`);
  return lines.join("\n");
}

if (cmd === "init") {
  const kind = positional[0];
  if (!["app", "web"].includes(kind)) { console.error("usage: node offer.mjs init app|web [--dir paywall]"); process.exit(2); }
  const dir = path.resolve(opt("--dir", "paywall"));
  fs.mkdirSync(dir, { recursive: true });
  for (const [from, to] of [[`offer.${kind}.json`, "offer.json"], ["talk.json", "talk.json"]]) {
    const dest = path.join(dir, to);
    if (fs.existsSync(dest)) { console.log(`  kept   ${dest} (already there)`); continue; }
    fs.copyFileSync(path.join(here, "..", "templates", from), dest);
    console.log(`  wrote  ${dest}`);
  }
  console.log("\nThey hold EXAMPLE values. Replace every one with the product's own before designing anything.");
} else if (cmd === "check" || cmd === "lines" || cmd === "json" || cmd === "card") {
  const offer = load(positional[0]);
  const bad = problems(offer);
  if (bad.length) {
    console.error("The offer can't be used yet:\n" + bad.map((b) => "  WRONG  " + b).join("\n"));
    process.exit(1);
  }
  const f = formatter(offer);
  const d = derive(offer, today);
  if (cmd === "card") {
    console.log(card(offer, d, f));
    const n = notes(offer, d, f);
    if (n.length) console.log("\nThink twice about:\n" + n.map((x) => "  ·  " + x).join("\n"));
  } else if (cmd === "json") {
    console.log(JSON.stringify({ today: today.toISOString().slice(0, 10), derived: d, lines: lines(offer, d, f), allowed: allowed(offer, today), notes: notes(offer, d, f) }, null, 2));
  } else if (cmd === "check") {
    console.log(`${offer.product || "The product"} · ${offer.surface === "app" ? "iPhone app" : "web"} · ${f.currency}\n`);
    const rows = [["plan", "billed", "a month", "a week", "a year", "against " + (d.ref || "-"), "trial"]];
    for (const p of d.plans) rows.push([
      p.name + (p.default ? " (selected)" : ""),
      p.price === 0 ? "free" : `${f.money(p.price)} ${perWords(p)}`,
      p.perMonth != null ? f.money(p.perMonth) : "-",
      p.perWeek != null ? f.money(p.perWeek) : "-",
      p.yearly != null && p.price > 0 ? f.money(round2(p.yearly)) : "-",
      p.versus ? (p.versus.percent > 0 ? `${p.versus.percent}% less` : "no saving") : "-",
      p.trial ? `${p.trial.days} days` : "-",
    ]);
    console.log(table(rows));
    for (const o of d.offers) console.log(`\n  offer ${o.id}: ${f.money(o.price)} instead of ${f.money(o.was)} on ${o.plan} (${o.percent}% off)${o.ends ? `, ends ${o.ends}${o.over ? " · ENDED" : ""}` : `, ${o.forWhom}`}`);
    const n = notes(offer, d, f);
    if (n.length) console.log("\nThink twice about:\n" + n.map((x) => "  ·  " + x).join("\n"));
    console.log("\nSavings and months free are rounded down. Next:  offer.mjs lines   (the exact words for the screens)");
  } else {
    console.log(`The only price figures the screens may show (worked out on ${today.toISOString().slice(0, 10)}):\n`);
    for (const L of lines(offer, d, f)) {
      console.log(`${L.name}`);
      for (const [k, v] of Object.entries(L.lines)) {
        if (Array.isArray(v)) { console.log(`  ${k.padEnd(14)}`); for (const x of v) console.log(`      ${x}`); }
        else console.log(`  ${k.padEnd(14)} ${v}`);
      }
      console.log("");
    }
    console.log(offer.surface === "app"
      ? "In the app itself these come from StoreKit (product.displayPrice), never from typed text: the figures above are for the mockups and must match what you set in App Store Connect."
      : "In the product these come from your price data (Stripe prices), never from typed text. The figures above are for the mockups.");
  }
} else {
  console.log("usage: node offer.mjs init app|web | check [offer.json] | lines [offer.json] | json [offer.json]   [--today YYYY-MM-DD]");
  process.exit(cmd ? 2 : 0);
}
