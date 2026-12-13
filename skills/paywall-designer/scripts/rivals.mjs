#!/usr/bin/env node
/**
 * Paywall Designer · what the alternatives charge.
 *
 * A price is only high or low next to something. This reads the prices people
 * will compare yours with, from public pages, so the offer is set against
 * figures and not a feeling.
 *
 *   node rivals.mjs app "language learning" [--country us] [--limit 6]
 *       Searches the App Store and lists each app's in-app purchase prices,
 *       as its own store page shows them.
 *   node rivals.mjs app 570060128            one app, by id or App Store link
 *   node rivals.mjs web https://example.com/pricing [--click "Yearly"]
 *       Opens the page in your Chrome and lists every price on it with the
 *       words around it; --click presses a switch first (the other side of a
 *       monthly/yearly toggle).
 *   --json    machine-readable
 *
 * Apple shows a price and a name for each in-app purchase but not how often it
 * is charged. The period is guessed from the name ("Annual", "Monthly") and
 * marked "?" when the name doesn't say. Check a "?" inside the app before
 * using it. Nothing is estimated: no revenue, no conversion rates.
 *
 * Node 18+. The web command needs playwright-core (npm install in the skill folder).
 */
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { findMoney } from "./lib/money.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const [cmd, target] = argv;
const opt = (n, d) => { const i = argv.indexOf(n); return i > -1 && argv[i + 1] ? argv[i + 1] : d; };
const asJson = argv.includes("--json");
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";

const unescape = (s) => s.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");

export function guessPeriod(name) {
  const n = name.toLowerCase();
  if (/life\s?time|forever|one[- ]time|permanent/.test(n)) return "once";
  if (/\b(annual|annually|yearly|year|12[- ]?months?|1[- ]?year)\b/.test(n)) return "year";
  if (/\b(6[- ]?months?|half[- ]year|semi[- ]?annual)\b/.test(n)) return "half";
  if (/\b(3[- ]?months?|quarter|quarterly)\b/.test(n)) return "quarter";
  if (/\b(monthly|month|1[- ]?month)\b/.test(n)) return "month";
  if (/\b(weekly|week|7[- ]?days?)\b/.test(n)) return "week";
  return null;
}

/** The in-app purchases listed on an App Store page: [{ name, price, raw, period }]. */
export function parseIaps(html) {
  const at = html.search(/<dt[^>]*>\s*In-App Purchases\s*<\/dt>/i);
  if (at === -1) return null;
  const end = html.indexOf("</dd>", at);
  const block = html.slice(at, end === -1 ? at + 20000 : end);
  const out = [];
  for (const m of block.matchAll(/<div class="text-pair[^"]*">\s*<span>([\s\S]*?)<\/span>\s*<span>([\s\S]*?)<\/span>/g)) {
    const name = unescape(m[1].trim()), raw = unescape(m[2].trim());
    const money = findMoney(raw)[0];
    if (out.some((x) => x.name === name && x.raw === raw)) continue; // the store repeats rows per region and offer
    out.push({ name, raw, price: money ? money.value : null, period: guessPeriod(name) });
  }
  return out;
}

async function getJson(url) {
  const r = await fetch(url, { headers: { "user-agent": UA } });
  if (!r.ok) throw new Error(`${r.status} from ${new URL(url).host}`);
  return r.json();
}

async function appRivals() {
  const country = opt("--country", "us").toLowerCase();
  const limit = Math.min(12, parseInt(opt("--limit", "6"), 10) || 6);
  const idMatch = /^\d{6,}$/.test(target) ? target : (target.match(/\/id(\d{6,})/) || [])[1];
  let apps;
  if (idMatch) apps = (await getJson(`https://itunes.apple.com/lookup?id=${idMatch}&country=${country}`)).results || [];
  else apps = (await getJson(`https://itunes.apple.com/search?term=${encodeURIComponent(target)}&country=${country}&entity=software&limit=${limit}`)).results || [];
  apps = apps.filter((a) => a.trackId);
  if (!apps.length) { console.error(`Nothing found for "${target}" in the ${country.toUpperCase()} store.`); process.exit(1); }
  const out = [];
  for (const a of apps) {
    const row = { name: a.trackName, seller: a.sellerName, id: a.trackId, url: (a.trackViewUrl || "").split("?")[0], appPrice: a.formattedPrice || null, rating: a.averageUserRating ? Math.round(a.averageUserRating * 10) / 10 : null, ratings: a.userRatingCount || 0, purchases: null, note: null };
    try {
      const r = await fetch(row.url || `https://apps.apple.com/${country}/app/id${a.trackId}`, { headers: { "user-agent": UA, "accept-language": "en" } });
      if (!r.ok) throw new Error(`the store page answered ${r.status}`);
      const iaps = parseIaps(await r.text());
      if (iaps === null) row.note = "no in-app purchases listed on its page";
      else row.purchases = iaps;
    } catch (e) { row.note = `couldn't read its store page (${e.message})`; }
    out.push(row);
    await new Promise((r) => setTimeout(r, 400));
  }
  if (asJson) return console.log(JSON.stringify({ country, read: new Date().toISOString().slice(0, 10), apps: out }, null, 2));
  console.log(`App Store, ${country.toUpperCase()}, read ${new Date().toISOString().slice(0, 10)}. Prices as each app's own page lists them.\n`);
  for (const a of out) {
    console.log(`${a.name} · ${a.seller}${a.rating ? ` · ${a.rating} from ${a.ratings.toLocaleString("en-US")} ratings` : ""}${a.appPrice && a.appPrice !== "Free" ? ` · app costs ${a.appPrice}` : ""}`);
    console.log(`  ${a.url}`);
    if (!a.purchases) console.log(`  (${a.note})`);
    else for (const p of a.purchases) console.log(`  ${String(p.raw).padStart(9)}   ${(p.period || "?").padEnd(7)} ${p.name}`);
    console.log("");
  }
  console.log('A "?" means the name doesn\'t say how often it is charged: open the app and look before you use it.\nAdd the ones a buyer would really compare you with to "rivals" in offer.json:\n  { "name": "...", "period": "year", "price": 83.99, "source": "<its App Store link>" }');
}

async function webRivals() {
  let chromium;
  for (const base of [process.cwd(), path.join(here, "..")]) {
    try { ({ chromium } = createRequire(path.join(base, "package.json"))("playwright-core")); break; } catch {}
  }
  if (!chromium) { console.error("playwright-core not found. Run once:  npm install   in " + path.join(here, "..")); process.exit(2); }
  const { findChrome } = await import("./lib/browser.mjs");
  const browser = await chromium.launch({ executablePath: findChrome(), headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, userAgent: UA });
  try {
    await page.goto(target, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const click = opt("--click");
    var pressed = !!click;
    if (click) {
      // The other side of a monthly/yearly switch: press the control whose words match, then read again.
      const target = page.getByRole("button", { name: click }).or(page.getByRole("tab", { name: click })).or(page.getByRole("radio", { name: click })).or(page.getByRole("switch", { name: click })).or(page.getByText(click, { exact: true }));
      try { await target.first().click({ timeout: 5000 }); await page.waitForTimeout(900); }
      catch { console.error(`Couldn't find anything to press that says "${click}" on the page. Reading it as it loaded.`); pressed = false; }
    }
    const blocks = await page.evaluate(() => {
      const out = [], seen = new Set();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!/[$€£¥₹]|USD|EUR|GBP/.test(n.textContent)) continue;
        let el = n.parentElement;
        const r0 = el.getBoundingClientRect();
        if (r0.width === 0 || r0.height === 0) continue;
        // Climb to the block that holds the price and the words that explain it.
        for (let i = 0; i < 4 && el.parentElement && el.innerText.trim().length < 60; i++) el = el.parentElement;
        // "€ 8 .00" drawn in three pieces reads as one price: join a number to cents set apart from it.
        const text = el.innerText.replace(/\s+/g, " ").replace(/(\d)\s+([.,]\d{2})\b/g, "$1$2").trim().slice(0, 220);
        if (text && !seen.has(text)) { seen.add(text); out.push(text); }
      }
      return out;
    });
    const rows = blocks.map((text) => ({ text, prices: findMoney(text).map((m) => m.raw) })).filter((r) => r.prices.length);
    if (asJson) console.log(JSON.stringify({ url: target, read: new Date().toISOString().slice(0, 10), title: await page.title(), rows }, null, 2));
    else {
      console.log(`${await page.title()}\n${target} · read ${new Date().toISOString().slice(0, 10)}\n`);
      if (!rows.length) console.log("No prices found on the page as it loads. It may hide them behind a toggle, a login or \"Contact sales\": that itself is worth noting.");
      for (const r of rows) console.log(`  ${r.prices.join(", ").padEnd(22)} ${r.text}`);
      console.log(`\nThis is the page as it ${pressed ? `was after pressing "${opt("--click")}"` : "loaded (nothing was pressed)"}. A monthly/yearly switch shows one side: read the other with --click and the other side's own words.\nIt doesn't say whether these prices include tax: look on the page, and record it as "taxIncluded" (true, false, or leave it out if the page doesn't say).\nIn offer.json:  { "name": "...", "period": "month or year, as the page bills it", "price": 0, "currency": "EUR", "source": "${target}" }`);
    }
  } catch (e) {
    console.error(`Couldn't read ${target}: ${e.message.split("\n")[0]}`);
    process.exitCode = 1;
  } finally { await browser.close(); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (cmd === "app" && target) await appRivals();
  else if (cmd === "web" && target) await webRivals();
  else { console.log('usage: node rivals.mjs app "<search words | app id | App Store link>" [--country us] [--limit 6] [--json]\n       node rivals.mjs web <pricing page url> [--json]'); process.exit(cmd ? 2 : 0); }
}
