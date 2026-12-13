/**
 * Money, periods and the figures an offer is allowed to put on a screen.
 * Shared by offer.mjs (which prints them) and shoot.mjs (which checks the
 * rendered screens against them). No packages, no network.
 */

/** How many days each billing period is counted as. A year is 365, a month a twelfth of it. */
export const PERIODS = {
  week: { days: 7, per: "week", every: "every week", short: "wk", inYear: 365 / 7 },
  month: { days: 365 / 12, per: "month", every: "every month", short: "mo", inYear: 12 },
  quarter: { days: 365 / 4, per: "3 months", every: "every 3 months", short: "3 mo", inYear: 4 },
  half: { days: 365 / 2, per: "6 months", every: "every 6 months", short: "6 mo", inYear: 2 },
  year: { days: 365, per: "year", every: "every year", short: "yr", inYear: 1 },
  once: { days: Infinity, per: "once", every: "", short: "once", inYear: 0 },
};

export const cents = (n) => Math.round(n * 100);
/** Rounded the ordinary way to the cent. Used for "works out to" figures. */
export const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;

export function formatter(offer) {
  const locale = offer.locale || "en-US";
  const currency = offer.currency || "USD";
  let nf;
  try { nf = new Intl.NumberFormat(locale, { style: "currency", currency }); }
  catch { nf = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }); }
  const digits = nf.resolvedOptions().maximumFractionDigits;
  return {
    locale, currency, digits,
    money: (n) => nf.format(n),
    /** Whole amounts without ".00" when the currency allows it (a $60 plan reads "$60"). */
    tidy: (n) => (Number.isInteger(n) ? new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(n) : nf.format(n)),
    date: (d) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d),
    /** "Nov 20": the date on a paywall, where the year is obvious and every character costs. */
    short: (d) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" }).format(d),
  };
}

/** What a plan costs over a year if someone stays on it (null for a one-time price). */
export const yearly = (plan) => (plan.period === "once" ? null : plan.price * PERIODS[plan.period].inYear);

/** Structural problems that make an offer unusable. Returns a list of plain sentences. */
export function problems(offer) {
  const out = [];
  if (!offer || typeof offer !== "object") return ["offer.json is not an object."];
  if (!["app", "web"].includes(offer.surface)) out.push('"surface" must be "app" (iPhone) or "web".');
  if (!Array.isArray(offer.plans) || !offer.plans.length) return [...out, "No plans. An offer needs at least one."];
  const ids = new Set();
  for (const p of offer.plans) {
    const label = p.id || "(a plan with no id)";
    if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) out.push(`Plan ${label}: "id" must be lowercase letters, digits and dashes.`);
    if (ids.has(p.id)) out.push(`Two plans share the id "${p.id}".`);
    ids.add(p.id);
    if (!PERIODS[p.period]) out.push(`Plan ${label}: "period" must be one of ${Object.keys(PERIODS).join(", ")}.`);
    if (typeof p.price !== "number" || !(p.price >= 0)) out.push(`Plan ${label}: "price" must be a number, 0 or more.`);
    if (p.trialDays != null && (!Number.isInteger(p.trialDays) || p.trialDays < 1)) out.push(`Plan ${label}: "trialDays" must be a whole number of days.`);
    if (p.trialDays && p.price === 0) out.push(`Plan ${label}: a free plan can't have a trial.`);
    if (p.trialDays && p.period === "once") out.push(`Plan ${label}: a one-time price can't have a free trial that renews.`);
  }
  const paid = offer.plans.filter((p) => p.price > 0);
  if (!paid.length) out.push("Every plan is free. There is nothing to sell.");
  const defaults = offer.plans.filter((p) => p.default);
  if (defaults.length > 1) out.push(`More than one plan is marked "default": ${defaults.map((p) => p.id).join(", ")}.`);
  if (offer.plans.length > 1 && defaults.length === 0) out.push('No plan is marked "default". Say which plan is selected when the screen opens.');
  for (const o of offer.offers || []) {
    const label = o.id || "(an offer with no id)";
    if (!o.id) out.push('An offer has no "id".');
    const plan = offer.plans.find((p) => p.id === o.plan);
    if (!plan) out.push(`Offer ${label}: its plan "${o.plan}" is not in plans.`);
    if (typeof o.price !== "number" || !(o.price >= 0)) out.push(`Offer ${label}: "price" must be a number.`);
    if (plan && typeof o.price === "number" && o.price >= plan.price) out.push(`Offer ${label}: its price is not lower than the plan's price, so it is not an offer.`);
    if (!o.ends && !o.forWhom) out.push(`Offer ${label}: say when it ends ("ends": "2026-12-01") or who gets it ("forWhom": "first purchase only"). An offer with neither is just the price.`);
    if (o.ends && Number.isNaN(Date.parse(o.ends))) out.push(`Offer ${label}: "ends" is not a date.`);
  }
  for (const r of offer.rivals || []) {
    const label = r.name || "(a rival with no name)";
    if (!r.name) out.push('A rival has no "name".');
    if (typeof r.price !== "number") out.push(`Rival ${label}: "price" must be a number.`);
    if (!PERIODS[r.period]) out.push(`Rival ${label}: "period" must be one of ${Object.keys(PERIODS).join(", ")}.`);
    if (!r.source) out.push(`Rival ${label}: no "source". Give the page the price was read from.`);
    if (r.currency && !/^[A-Z]{3}$/.test(r.currency)) out.push(`Rival ${label}: "currency" is a three-letter code such as "USD" or "EUR".`);
  }
  for (const pr of offer.proof || []) {
    const label = pr.id || "(a proof with no id)";
    if (!pr.id) out.push('A proof has no "id".');
    if (!pr.text) out.push(`Proof ${label}: no "text" (the words or figure that go on the screen).`);
    if (!pr.source) out.push(`Proof ${label}: no "source". Where can someone check it? Without one it does not go on the screen.`);
  }
  return out;
}

/** The plan every saving is measured against: the shortest paid plan that renews. */
export function reference(offer) {
  const recurring = offer.plans.filter((p) => p.price > 0 && p.period !== "once");
  return recurring.sort((a, b) => PERIODS[a.period].days - PERIODS[b.period].days)[0] || null;
}

/**
 * Everything worked out from the offer. Savings and "months free" are rounded
 * DOWN (a claim is never rounded in the seller's favour); per-month, per-week
 * and per-day figures are rounded the ordinary way to the cent.
 */
export function derive(offer, today = new Date()) {
  const ref = reference(offer);
  const plans = offer.plans.map((p) => {
    const y = yearly(p);
    const d = { id: p.id, name: p.name || p.id, period: p.period, price: p.price, trialDays: p.trialDays || 0, default: !!p.default, unit: p.unit || null, yearly: y };
    if (p.period !== "once" && p.price > 0) {
      d.perMonth = round2(y / 12);
      d.perWeek = round2(y / (365 / 7));
      d.perDay = round2(y / 365);
    }
    if (ref && p !== ref && p.price > 0 && p.period !== "once" && PERIODS[p.period].days > PERIODS[ref.period].days) {
      const same = ref.price * (PERIODS[p.period].days / PERIODS[ref.period].days); // the reference plan, paid for as long
      const saved = same - p.price;
      d.versus = { plan: ref.id, sameTime: round2(same), saved: round2(saved), percent: saved > 0 ? Math.floor((saved / same) * 100 + 1e-9) : 0 };
      if (ref.period === "month" && saved > 0) d.versus.monthsFree = Math.floor(saved / ref.price + 1e-9);
    }
    if (p.period === "once" && ref) d.paysBackAfter = { plan: ref.id, periods: Math.ceil(p.price / ref.price - 1e-9), period: ref.period };
    if (p.trialDays) {
      const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
      const charge = new Date(start.getTime() + p.trialDays * 86400_000);
      const remindIn = p.trialDays >= 5 ? p.trialDays - 2 : p.trialDays >= 2 ? p.trialDays - 1 : null;
      d.trial = { days: p.trialDays, chargeOn: charge.toISOString().slice(0, 10), remindIn, remindOn: remindIn == null ? null : new Date(start.getTime() + remindIn * 86400_000).toISOString().slice(0, 10) };
    }
    return d;
  });
  const offers = (offer.offers || []).map((o) => {
    const plan = offer.plans.find((p) => p.id === o.plan);
    const was = plan ? plan.price : null;
    const percent = was ? Math.floor(((was - o.price) / was) * 100 + 1e-9) : 0;
    const ends = o.ends ? new Date(o.ends) : null;
    return { id: o.id, plan: o.plan, price: o.price, was, percent, saved: was == null ? null : round2(was - o.price), ends: o.ends || null, over: !!ends && ends.getTime() < today.getTime(), forWhom: o.forWhom || null, wasSince: o.wasSince || null, reason: o.reason || null };
  });
  return { ref: ref?.id || null, plans, offers };
}

/**
 * Every amount and percentage a screen may show, with what it is. The scan
 * fails any money figure that is not in this list.
 */
export function allowed(offer, today = new Date()) {
  const d = derive(offer, today);
  const amounts = [{ value: 0, what: "nothing due today" }];
  const percents = [];
  const add = (value, what) => { if (typeof value === "number" && Number.isFinite(value)) amounts.push({ value: round2(value), what }); };
  for (const p of d.plans) {
    add(p.price, `${p.id}: the amount billed`);
    add(p.perMonth, `${p.id}: works out to, per month`);
    add(p.perWeek, `${p.id}: works out to, per week`);
    add(p.perDay, `${p.id}: works out to, per day`);
    if (p.yearly != null && p.period !== "year") add(p.yearly, `${p.id}: paid for a whole year`);
    if (p.versus) {
      add(p.versus.sameTime, `${p.id}: what ${p.versus.plan} costs over the same time`);
      add(p.versus.saved, `${p.id}: saved against ${p.versus.plan}`);
      // A saving may be stated lower than it is, never higher.
      if (p.versus.percent > 0) percents.push({ value: p.versus.percent, what: `${p.id}: saving against ${p.versus.plan}`, upTo: true });
    }
  }
  for (const o of d.offers) {
    if (o.over) continue;
    add(o.price, `offer ${o.id}: the price`);
    add(o.saved, `offer ${o.id}: saved`);
    const plan = d.plans.find((p) => p.id === o.plan);
    if (plan && plan.period !== "once") {
      const inYear = PERIODS[plan.period].inYear;
      add(round2((o.price * inYear) / 12), `offer ${o.id}: works out to, per month`);
      add(round2((o.price * inYear) / (365 / 7)), `offer ${o.id}: works out to, per week`);
    }
    if (o.percent > 0) percents.push({ value: o.percent, what: `offer ${o.id}: off the usual price`, upTo: true });
  }
  // A rival's price may be quoted only in the offer's own currency (a "$14" on a euro page is not "€14").
  for (const r of offer.rivals || []) if (!r.currency || r.currency === (offer.currency || "USD")) add(r.price, `rival ${r.name}: their price`);
  return { amounts, percents, derived: d };
}

/**
 * Read money out of a line of text: "$59.99", "59,99 €", "US$1,299", "EUR 12".
 * Returns [{ raw, value }]. A lone separator followed by exactly three digits
 * is a thousands separator ("1.299" = 1299); otherwise the last separator is
 * the decimal one.
 */
export function findMoney(text) {
  const sym = "(?:US\\$|CA\\$|A\\$|\\$|€|£|¥|₹|₩|₽|₺|R\\$|CHF|kr|zł|USD|EUR|GBP|JPY|CAD|AUD)";
  const num = "(\\d{1,3}(?:[.,\\u00a0\\u202f ]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)";
  const re = new RegExp(`${sym}\\s?${num}|${num}\\s?${sym}`, "g");
  const out = [];
  for (const m of text.matchAll(re)) {
    const raw = m[0];
    const digits = (m[1] || m[2]).replace(/[   ]/g, "");
    out.push({ raw, value: parseNumber(digits) });
  }
  return out;
}

export function parseNumber(s) {
  const last = Math.max(s.lastIndexOf("."), s.lastIndexOf(","));
  if (last === -1) return Number(s);
  const after = s.length - last - 1;
  const seps = (s.match(/[.,]/g) || []).length;
  if (seps === 1 && after === 3) return Number(s.replace(/[.,]/g, "")); // 1.299 → 1299
  if (after === 3) return Number(s.replace(/[.,]/g, ""));
  return Number(s.slice(0, last).replace(/[.,]/g, "") + "." + s.slice(last + 1));
}
