#!/usr/bin/env node
/**
 * Paywall Designer · shoot and check.
 *
 * Renders the screens and checks them against the offer and the conversation.
 *
 *   iPhone mockups (a file whose screens are <section class="screen">):
 *     node shoot.mjs paywall/flow.html
 *     node shoot.mjs paywall/flow.html --small          also proves it on a 375 x 667 phone
 *   Web (a file or a running page; several at once make one flow):
 *     node shoot.mjs paywall/pricing.html paywall/upgrade.html paywall/cancel.html
 *     node shoot.mjs http://localhost:3000/pricing
 *
 *   --out dir            where the pictures go (default: shots/ next to the first file)
 *   --offer file         default: offer.json next to the first file, else paywall/offer.json
 *   --talk file          default: talk.json beside the offer. "--talk none" judges the screens
 *                        alone (the check of an existing paywall, before talk.json is written)
 *   --widths 390,1440    web widths (default 390 and 1440)
 *   --scale 3            pixel density (default 3 for iPhone, 2 for web)
 *   --today YYYY-MM-DD   the day trial and offer dates are worked out from
 *   --no-check           pictures only
 *
 * Every iPhone screen is saved at 3x with a real status bar; web pages as the
 * first view and the whole page at each width; sheet.png shows the flow.
 * Exit code 1 on any FAIL. A warn never fails the run: answer it in PAYWALL.md.
 *
 * Uses the Chrome or Edge already on the machine through playwright-core.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { findChrome, loadPlaywright } from "./lib/browser.mjs";
import { judge } from "./lib/judge.mjs";
import { problems } from "./lib/money.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const VALUE_FLAGS = ["--out", "--offer", "--talk", "--widths", "--scale", "--today"];
const opt = (n, d) => { const i = argv.indexOf(n); return i > -1 && argv[i + 1] ? argv[i + 1] : d; };
const has = (n) => argv.includes(n);
const targets = argv.filter((a, i) => !a.startsWith("--") && !VALUE_FLAGS.includes(argv[i - 1]));
if (!targets.length) {
  console.error("usage: node shoot.mjs <flow.html | url> [more pages] [--out dir] [--offer offer.json] [--talk talk.json] [--small] [--widths 390,1440] [--no-check]");
  process.exit(2);
}
const isUrl = (t) => /^https?:\/\//i.test(t);
const firstFile = targets.find((t) => !isUrl(t));
for (const t of targets) if (!isUrl(t) && !fs.existsSync(t)) { console.error(`Can't find ${t}`); process.exit(2); }
const baseDir = firstFile ? path.dirname(path.resolve(firstFile)) : path.resolve("paywall");
const OUT = path.resolve(opt("--out", path.join(baseDir, "shots")));
fs.mkdirSync(OUT, { recursive: true });
const today = opt("--today") ? new Date(opt("--today") + "T00:00:00Z") : new Date();
const check = !has("--no-check") && !has("--no-scan");

const offerFile = opt("--offer") || [path.join(baseDir, "offer.json"), path.resolve("paywall/offer.json"), path.resolve("offer.json")].find((f) => fs.existsSync(f));
let offer = null, talk = null;
if (check) {
  if (!offerFile || !fs.existsSync(offerFile)) { console.error("No offer.json found. The screens are checked against the offer: start one with  node " + path.join(here, "offer.mjs") + " init app   (or pass --offer, or --no-check for pictures only)."); process.exit(2); }
  try { offer = JSON.parse(fs.readFileSync(offerFile, "utf8")); } catch (e) { console.error(`${offerFile} is not valid JSON: ${e.message}`); process.exit(2); }
  const bad = problems(offer);
  if (bad.length) { console.error(`${offerFile} can't be used yet:\n` + bad.map((b) => "  WRONG  " + b).join("\n")); process.exit(2); }
  const talkFile = opt("--talk") || path.join(path.dirname(offerFile), "talk.json");
  if (opt("--talk") === "none") talk = "none";
  else if (fs.existsSync(talkFile)) { try { talk = JSON.parse(fs.readFileSync(talkFile, "utf8")); } catch (e) { console.error(`${talkFile} is not valid JSON: ${e.message}`); process.exit(2); } }
}

const chromium = loadPlaywright();
const browser = await chromium.launch({ executablePath: findChrome(), headless: true });
const inpage = fs.readFileSync(path.join(here, "lib", "inpage.js"), "utf8");
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "page";
const errors = [];

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    for (const a of document.getAnimations()) {
      try {
        const host = a.effect?.target?.closest?.("[data-freeze]");
        if (host) { a.pause(); a.currentTime = parseFloat(host.dataset.freeze) || 0; continue; }
        const t = a.effect?.getComputedTiming?.(); if (t && t.endTime !== Infinity) a.finish();
      } catch {}
    }
    await new Promise((r) => setTimeout(r, 250));
  });
}

/** Text over a picture: hide the ink, photograph what is behind it, measure against that. */
async function pixelPass(page, screens) {
  const jobs = [];
  const walk = (o) => { if (!o || typeof o !== "object") return; if (typeof o.pixel === "string" && o.fg) jobs.push(o); for (const v of Object.values(o)) walk(v); };
  for (const s of screens) walk(s.facts);
  for (const j of jobs.slice(0, 60)) {
    const h = await page.$(`[data-pw-px="${j.pixel}"]`); if (!h) continue;
    try {
      await h.evaluate((e) => { for (const x of [e, ...e.querySelectorAll("*")]) { x.style.setProperty("color", "transparent", "important"); x.style.setProperty("text-shadow", "none", "important"); } for (const x of e.querySelectorAll("svg,img")) x.style.setProperty("visibility", "hidden", "important"); });
      const buf = await h.screenshot({ scale: "css", animations: "disabled" });
      await h.evaluate((e) => { for (const x of [e, ...e.querySelectorAll("*")]) { x.style.removeProperty("color"); x.style.removeProperty("text-shadow"); } for (const x of e.querySelectorAll("svg,img")) x.style.removeProperty("visibility"); });
      j.ratio = await page.evaluate(async ({ b64, fg }) => {
        const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        const x = c.getContext("2d"); x.drawImage(img, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data;
        const L = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const lf = L(fg.r, fg.g, fg.b), ratios = [];
        for (let i = 0; i < d.length; i += 4) { const lb = L(d[i], d[i + 1], d[i + 2]); ratios.push((Math.max(lf, lb) + 0.05) / (Math.min(lf, lb) + 0.05)); }
        ratios.sort((a, b) => a - b);
        return ratios[Math.floor(ratios.length * 0.12)] || 21;
      }, { b64: buf.toString("base64"), fg: j.fg });
    } catch {}
  }
  for (const s of screens) {
    const low = s.facts.texts.filter((t) => t.pixel && t.ratio != null && t.ratio < t.need);
    if (low.length) s.fails.push({ id: "contrast", msg: `Text over a picture can't be read across part of it: ${low.slice(0, 4).map((t) => `${t.ratio.toFixed(2)}:1 "${t.t.slice(0, 36)}"`).join("; ")}. Add a scrim, move it, or change the ink.` });
  }
}

const gathered = [];   // facts for the judge, across every target
const pictures = [];   // { file, label, w } for the sheet

for (const target of targets) {
  const url = isUrl(target) ? target : pathToFileURL(path.resolve(target)).href;
  const base = slug(isUrl(target) ? new URL(target).pathname.replace(/\/$/, "") || new URL(target).host : path.basename(target, path.extname(target)));
  const probe = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1 });
  probe.on("pageerror", (e) => errors.push(`${base}: ${e.message}`));
  probe.on("requestfailed", (r) => errors.push(`${base}: request failed: ${r.url()}`));
  try { await probe.goto(url, { waitUntil: "networkidle", timeout: 45000 }); }
  catch (e) { console.error(`Couldn't open ${target}: ${e.message.split("\n")[0]}`); await browser.close(); process.exit(2); }
  const isApp = (await probe.$$(".screen")).length > 0;
  await probe.close();

  if (isApp) {
    const sizes = [{ w: null, h: null, tag: "" }, ...(has("--small") ? [{ w: 375, h: 667, tag: "-small" }] : [])];
    for (const size of sizes) {
      const scale = parseFloat(opt("--scale", "3"));
      const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: size.tag ? 2 : scale });
      if (size.w) await page.addInitScript((css) => {
        const add = () => { const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); };
        if (document.head) add(); else document.addEventListener("DOMContentLoaded", add, { once: true });
      }, `:root{--screen-w:${size.w}px !important;--screen-h:${size.h}px !important;}`);
      await page.goto(url, { waitUntil: "networkidle" });
      await settle(page);
      const screens = await page.$$(".screen");
      const unsized = await page.evaluate(() => [...document.querySelectorAll(".screen")].filter((e) => { const r = e.getBoundingClientRect(); return r.width < 10 || r.height < 10; }).length);
      if (unsized) { console.error(`${unsized} screen(s) have no size, so device.css did not load. Link it with an absolute file:// URL to <skill>/assets/device.css.`); await browser.close(); process.exit(2); }
      await page.addStyleTag({ content: "html,body{background:transparent!important}" });
      const dir = size.tag ? path.join(OUT, "small") : OUT;
      fs.mkdirSync(dir, { recursive: true });
      for (let i = 0; i < screens.length; i++) {
        const name = slug((await screens[i].getAttribute("data-name")) || `screen-${i + 1}`);
        const file = path.join(dir, `${String(i + 1).padStart(2, "0")}-${name}.png`);
        await screens[i].screenshot({ path: file, omitBackground: true });
        if (!size.tag) pictures.push({ file, label: name, w: 402, radius: 55 });
      }
      if (check) {
        await page.addScriptTag({ content: inpage });
        const found = await page.evaluate((o) => window.__pwGather(o), { mode: "app", screenH: size.h || 874 });
        await pixelPass(page, found);
        for (const s of found) { if (size.tag) s.name += " (small phone)"; gathered.push(s); }
      }
      await page.close();
    }
  } else {
    const widths = opt("--widths", "390,1440").split(",").map((n) => parseInt(n, 10)).filter(Boolean);
    for (const w of widths) {
      const h = w <= 500 ? 844 : 900;
      const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: parseFloat(opt("--scale", "2")), isMobile: w <= 500, hasTouch: w <= 500 });
      await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
      await settle(page);
      const fold = path.join(OUT, `${base}-${w}.png`);
      await page.screenshot({ path: fold });
      await page.screenshot({ path: path.join(OUT, `${base}-${w}-full.png`), fullPage: true });
      pictures.push({ file: fold, label: `${base} · ${w}px`, w: w <= 500 ? 300 : 620, radius: 10 });
      const pw = await page.$('[data-pw~="paywall"]');
      if (pw) {
        const at = await pw.evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
        if (at > h * 0.5) { await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - 16)), at); await page.waitForTimeout(150); const f2 = path.join(OUT, `${base}-${w}-paywall.png`); await page.screenshot({ path: f2 }); pictures.push({ file: f2, label: `${base} · the ask · ${w}px`, w: w <= 500 ? 300 : 620, radius: 10 }); await page.evaluate(() => window.scrollTo(0, 0)); }
      }
      if (check) {
        await page.addScriptTag({ content: inpage });
        const found = await page.evaluate((o) => window.__pwGather(o), { mode: "web", name: `${base} at ${w}px` });
        await pixelPass(page, found);
        gathered.push(...found);
      }
      await page.close();
    }
  }
}

// The flow on one sheet. Detail lives in the full-size pictures; open those too.
if (pictures.length) {
  const html = `<html><body style="margin:0;padding:40px;background:#d9d9d6;display:flex;flex-wrap:wrap;gap:40px 32px;align-items:flex-start;width:1760px;box-sizing:border-box">${pictures
    .map((p) => `<figure style="margin:0;font:500 13px -apple-system,system-ui,Segoe UI,sans-serif;color:#555"><img src="${pathToFileURL(p.file).href}" style="width:${p.w}px;display:block;border-radius:${p.radius}px"><figcaption style="padding-top:10px;text-align:center">${p.label}</figcaption></figure>`)
    .join("")}</body></html>`;
  const tmp = path.join(OUT, "_sheet.html");
  fs.writeFileSync(tmp, html);
  const sp = await browser.newPage({ deviceScaleFactor: 1, viewport: { width: 1760, height: 1000 } });
  await sp.goto(pathToFileURL(tmp).href, { waitUntil: "load" });
  await sp.screenshot({ path: path.join(OUT, "sheet.png"), fullPage: true });
  fs.unlinkSync(tmp);
}
await browser.close();

const listed = [];
for (const p of pictures) {
  listed.push("  " + p.file);
  const full = p.file.replace(/\.png$/, "-full.png");
  if (fs.existsSync(full) && full !== p.file) listed.push("  " + full + (/-(3\d\d|4\d\d)-full\.png$/.test(full) ? "   (the whole page: on a phone, what is below the first view is only here)" : "   (the whole page)"));
}
console.log(`\n${listed.length} picture(s) -> ${OUT}`);
for (const l of listed) console.log(l);
console.log("  " + path.join(OUT, "sheet.png") + "   (the flow; open each picture above for detail)");
if (errors.length) { console.log("\nPage errors:"); for (const e of [...new Set(errors)].slice(0, 8)) console.log("  " + e); }
if (!check) process.exit(0);

const verdict = judge(gathered, { offer, talk, today });
let failed = 0;
for (const s of verdict.screens) {
  console.log(`\n── ${s.name}${s.isPaywall ? "  · the ask" : ""} ─────────────────────────────`);
  if (s.isPaywall) console.log(`  button ${JSON.stringify(s.facts.button)}  plans [${s.facts.plans.join(", ")}]  answers [${[...new Set(s.facts.answers)].join(", ")}]`);
  for (const f of s.fails) console.log("  FAIL  " + f.msg);
  for (const w of s.warns) console.log("  warn  " + w.msg);
  if (!s.fails.length && !s.warns.length) console.log("  clean");
  failed += s.fails.length;
}
if (verdict.flow.fails.length || verdict.flow.warns.length) {
  console.log("\n── the whole flow ─────────────────────────────");
  for (const f of verdict.flow.fails) console.log("  FAIL  " + f.msg);
  for (const w of verdict.flow.warns) console.log("  warn  " + w.msg);
  failed += verdict.flow.fails.length;
}
fs.writeFileSync(path.join(OUT, "check.json"), JSON.stringify({ offer: offerFile, today: today.toISOString().slice(0, 10), failed, ...verdict }, null, 2));
console.log(`\n${failed ? failed + " FAIL(s)." : "No FAILs."} The check proves the screens are true and clear. It can't tell you they persuade: read sheet.png, then get the critic's score.`);
process.exit(failed ? 1 : 0);
