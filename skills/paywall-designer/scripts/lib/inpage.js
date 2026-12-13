/**
 * Runs inside the rendered page. Measures every screen (iPhone mockups) or the
 * page itself (web) and returns plain facts: what the text says and how big
 * and legible it is, where the button sits, whether there is a way out, which
 * plan is selected. It judges only what needs no knowledge of the offer
 * (clipped text, contrast, tiny type); judge.mjs decides the rest against
 * offer.json and talk.json.
 *
 * Roles are read from data-pw attributes. See references/markup.md.
 */
window.__pwGather = function (opts) {
  const MODE = opts.mode; // "app" | "web"
  const FLOOR = MODE === "app" ? 11 : 12;
  const parse = (c) => {
    const m = c && c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const hsl = ({ r, g, b }) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
    if (max === min) return { h: 0, s: 0, l };
    const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: h * 60, s, l };
  };
  const isChrome = (el) => !!el.closest(".ac-status,.ac-island,.ac-home,.mini");
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").replace(/\s+/g, " ").trim();
  const label = (e) => (e.getAttribute("aria-label") || e.innerText || e.textContent || "").replace(/\s+/g, " ").trim();
  const role = (e, r) => (e.getAttribute("data-pw") || "").split(/\s+/).includes(r);
  const q = (root, r) => [...root.querySelectorAll(`[data-pw~="${r}"]`)];
  let pxId = 0;

  const roots = MODE === "app" ? [...document.querySelectorAll(".screen")] : [document.body];
  const out = [];
  for (const root of roots) {
    if (MODE === "app") root.scrollIntoView({ block: "start" });
    const sr = MODE === "app" ? root.getBoundingClientRect() : { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight, width: window.innerWidth, height: window.innerHeight };
    const firstView = MODE === "app" ? opts.screenH || 874 : window.innerHeight;
    const name = MODE === "app" ? root.dataset.name || "screen" : opts.name;
    const fails = [], warns = [];

    const shown = (e) => {
      const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
      if (r.width <= 0 || r.height <= 0 || cs.visibility === "hidden" || cs.display === "none") return false;
      for (let n = e; n && n !== document.documentElement; n = n.parentElement) if (+getComputedStyle(n).opacity < 0.05) return false;
      return MODE === "app" ? r.bottom > sr.top && r.top < sr.bottom && r.right > sr.left && r.left < sr.right : true;
    };
    const opacityOf = (e) => { let o = 1; for (let n = e; n && n !== document.documentElement; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; };
    // The solid colour behind an element, or null when an image or gradient is in the way.
    const bgOf = (el) => {
      const layers = [];
      for (let n = el; n; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (cs.backgroundImage && cs.backgroundImage !== "none") return null;
        const c = parse(cs.backgroundColor);
        if (c && c.a > 0) { layers.push(c); if (c.a >= 0.99) break; }
        if (n === root || n === document.documentElement) break;
      }
      let base = { r: 255, g: 255, b: 255, a: 1 };
      for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base);
      return base;
    };
    const overPicture = (e) => {
      const r0 = e.getBoundingClientRect();
      const stack = document.elementsFromPoint(Math.min(Math.max(r0.left + Math.min(r0.width / 2, 40), 0), window.innerWidth - 1), Math.min(Math.max(r0.top + r0.height / 2, 0), window.innerHeight - 1));
      const at = stack.indexOf(e);
      if (at === -1) return false;
      for (const n of stack.slice(at + 1)) {
        // An ancestor with a solid ground (a card or sheet over the picture) hides the picture from this text.
        if (n.contains(e)) { if ((parse(getComputedStyle(n).backgroundColor)?.a || 0) > 0.95) break; continue; }
        if (n.matches("img,svg,canvas,video,picture") || n.closest("svg") || getComputedStyle(n).backgroundImage !== "none") return true;
        if ((parse(getComputedStyle(n).backgroundColor)?.a || 0) > 0.95) break;
      }
      return false;
    };
    /** Legibility of one element's ink: { px, weight, ratio | null, pixel: id | null, need }. */
    const ink = (e, prop = "color") => {
      const cs = getComputedStyle(e);
      const px = parseFloat(cs.fontSize), weight = +cs.fontWeight || 400;
      const large = px >= 24 || (px >= 18.6 && weight >= 600);
      const need = large ? 3 : 4.5;
      const fg0 = parse(cs[prop]);
      if (!fg0) return { px, weight, ratio: null, pixel: null, need };
      const fg = { ...fg0, a: fg0.a * opacityOf(e) };
      let bg = bgOf(e);
      if (bg && MODE === "web") { const r = e.getBoundingClientRect(); if (r.top >= 0 && r.bottom <= window.innerHeight && overPicture(e)) bg = null; }
      else if (bg && overPicture(e)) bg = null;
      if (!bg) { const id = String(++pxId); e.setAttribute("data-pw-px", id); return { px, weight, ratio: null, pixel: id, fg: { r: fg0.r, g: fg0.g, b: fg0.b }, need }; }
      return { px, weight, ratio: contrast(blend(fg, bg), bg), pixel: null, need };
    };
    const box = (e) => { const r = e.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), top: Math.round(r.top - sr.top + (MODE === "web" ? window.scrollY : 0)), bottom: Math.round(r.bottom - sr.top + (MODE === "web" ? window.scrollY : 0)), left: Math.round(r.left - sr.left) }; };

    const all = [...root.querySelectorAll("*")].filter((e) => !isChrome(e));
    const textEls = all.filter((e) => own(e) && shown(e) && !e.closest("[data-system]") && !e.closest("script,style,noscript,template"));

    // The paywall inside this screen or page: the element marked data-pw="paywall".
    // The summary before the final pay button is judged like a paywall: the plan, the amount, the renewal, the tax.
    const pw = root.matches('[data-pw~="paywall"],[data-pw~="summary"]') ? root : root.querySelector('[data-pw~="paywall"],[data-pw~="summary"]');
    const inPw = (e) => !!pw && (pw === e || pw.contains(e));

    // ---- text, with what each piece is
    const texts = [], tiny = [], low = [];
    for (const e of textEls) {
      const t = own(e);
      // Text inside a drawn picture (an invoice, a receipt, a chart drawn in HTML) is part of the image:
      // its money is still checked, its size and contrast are not.
      if (e.closest("[data-figure]")) { texts.push({ t, px: 99, ratio: null, pixel: null, need: 0, inPw: inPw(e), notPrice: !!e.closest("[data-not-price]"), proof: null, role: "figure", quote: false }); continue; }
      const k = ink(e);
      const proof = e.closest('[data-pw~="proof"]');
      const item = { t, px: k.px, ratio: k.ratio, pixel: k.pixel, fg: k.fg, need: k.need, inPw: inPw(e), notPrice: !!e.closest("[data-not-price]"), proof: proof ? proof.getAttribute("data-source") || "" : null, role: e.closest("[data-pw]")?.getAttribute("data-pw") || "", quote: !!e.closest("blockquote,q,[data-pw~=quote]") };
      texts.push(item);
      if (k.px < FLOOR) tiny.push(`${k.px}px "${t.slice(0, 40)}"`);
      if (k.ratio != null && k.ratio < k.need) low.push(`${k.ratio.toFixed(2)}:1 ${k.px}px "${t.slice(0, 40)}"`);
    }
    if (tiny.length) fails.push({ id: "tiny-text", msg: `Text below ${FLOOR}px: ${tiny.slice(0, 4).join("; ")}. If it matters, it must be readable; if it doesn't, cut it.` });
    if (low.length) fails.push({ id: "contrast", msg: `Text too faint to read on its ground (needs 4.5:1, 3:1 when large): ${low.slice(0, 5).join("; ")}` });

    // ---- clipped, overlapping, off-screen
    const clipped = [], overlaps = [], offscreen = [], boxes = [];
    for (const e of textEls) {
      const cs = getComputedStyle(e); const t = own(e).slice(0, 30);
      if (cs.overflow !== "visible" || cs.overflowX !== "visible") {
        if (e.scrollWidth > e.clientWidth + 1 && cs.textOverflow !== "ellipsis") clipped.push(`"${t}"`);
        if (e.scrollHeight > e.clientHeight + 2 && !String(cs.webkitLineClamp || "").match(/\d/)) clipped.push(`"${t}" (height)`);
      }
      for (const n of e.childNodes) {
        if (n.nodeType !== 3 || !n.textContent.trim()) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        const fs = parseFloat(cs.fontSize);
        for (const lr of rg.getClientRects()) {
          if (lr.width < 1) continue;
          const inkTop = Math.max(lr.top, lr.bottom - 0.98 * fs), inkBottom = lr.bottom - 0.04 * fs;
          const r = { left: lr.left, right: lr.right, top: inkTop, bottom: inkBottom, height: inkBottom - inkTop };
          boxes.push({ e, r, t });
          if (MODE === "app" && (r.left < sr.left - 1 || r.right > sr.right + 1) && !e.closest("[data-bleed]")) offscreen.push(`"${t}"`);
        }
      }
    }
    for (const b of boxes) {
      if (b.e.closest("[data-behind]")) continue; // the view under a sheet or dialog: covered on purpose
      for (let n = b.e.parentElement; n && n !== root; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (cs.overflow === "visible" && cs.overflowX === "visible") continue;
        if (n.hasAttribute("data-scrolls")) break;
        const pr = n.getBoundingClientRect();
        if (b.r.right > pr.right + 1 || b.r.left < pr.left - 1 || b.r.bottom > pr.bottom + 2) clipped.push(`"${b.t}" cut by its container`);
        break;
      }
    }
    if (boxes.length < 400) for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.e === b.e || a.e.contains(b.e) || b.e.contains(a.e)) continue;
      const floats = (x) => !!x.e.closest(".glass,.glass-dark,[data-system],[data-float],[data-pw~=sticky]");
      if (floats(a) !== floats(b)) continue;
      if (a.e.closest("[data-behind]") || b.e.closest("[data-behind]")) continue;
      const ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (ox > 2 && oy > Math.min(a.r.height, b.r.height) * 0.35) overlaps.push(`"${a.t}" / "${b.t}"`);
    }
    // Text spilling over the edge of its own box (a card, a button, a pill): nothing cuts it, it just runs over the border.
    const spill = [];
    for (const b of boxes) {
      if (b.e.closest("[data-bleed]")) continue;
      for (let n = b.e.parentElement; n && n !== root && n !== document.body; n = n.parentElement) {
        const cs = getComputedStyle(n);
        const boxed = parseFloat(cs.borderLeftWidth) > 0 || parseFloat(cs.borderRightWidth) > 0 || (parse(cs.backgroundColor)?.a || 0) > 0.05;
        if (!boxed) continue;
        const pr = n.getBoundingClientRect();
        // Past the box's content edge (its padding is the margin the design gave the text) by more than 2px.
        const right = pr.right - (parseFloat(cs.borderRightWidth) || 0) - (parseFloat(cs.paddingRight) || 0);
        const left = pr.left + (parseFloat(cs.borderLeftWidth) || 0) + (parseFloat(cs.paddingLeft) || 0);
        if (b.r.right > right + 2 || b.r.left < left - 2) spill.push(`"${b.t}"`);
        break;
      }
    }
    if (spill.length) fails.push({ id: "spill", msg: `Text running over the edge of its box: ${[...new Set(spill)].slice(0, 4).join("; ")}. Shorten it, let it wrap, or give the box room.` });
    if (clipped.length) fails.push({ id: "clipped", msg: `Text cut off: ${[...new Set(clipped)].slice(0, 4).join("; ")}` });
    if (overlaps.length) fails.push({ id: "overlap", msg: `Text on top of text: ${[...new Set(overlaps)].slice(0, 4).join("; ")}` });
    if (offscreen.length) fails.push({ id: "offscreen", msg: `Text running off the screen: ${[...new Set(offscreen)].slice(0, 3).join("; ")}` });
    if (MODE === "web" && document.documentElement.scrollWidth > window.innerWidth + 1) fails.push({ id: "sideways", msg: `The page scrolls sideways at ${window.innerWidth}px wide (${document.documentElement.scrollWidth}px of content).` });

    const allText = texts.map((x) => x.t).join(" \n ");
    const emoji = allText.match(/\p{Extended_Pictographic}/gu);
    if (emoji) fails.push({ id: "emoji", msg: `Emoji used as icons or in the copy: ${[...new Set(emoji)].join(" ")}. Draw the icon, or drop it.` });

    // The look every generated paywall shares.
    let purple = 0;
    for (const e of all) {
      const bi = getComputedStyle(e).backgroundImage;
      if (!bi || !bi.includes("gradient") || !shown(e)) continue;
      const stops = [...bi.matchAll(/rgba?\([^)]+\)/g)].map((m) => parse(m[0])).filter(Boolean).map(hsl);
      if (stops.some((x) => x.s > 0.35 && x.h >= 235 && x.h <= 295)) purple++;
    }
    if (purple) warns.push({ id: "purple", msg: `A purple or indigo gradient (x${purple}). It is the look of every generated paywall. Does the product itself use it?` });

    // ---- tap targets
    const small = [];
    const minTap = MODE === "app" ? 44 : 24;
    for (const e of root.querySelectorAll("button,a,[role=button],[role=radio],[role=switch],[data-tap],input,select")) {
      if (isChrome(e) || !shown(e) || e.hasAttribute("data-hit-expanded")) continue;
      const r = e.getBoundingClientRect();
      if (Math.min(r.width, r.height) < minTap) small.push(`${Math.round(r.width)}x${Math.round(r.height)} "${label(e).slice(0, 24)}"`);
    }
    if (small.length) warns.push({ id: "tap", msg: `Tap targets under ${minTap}px: ${small.slice(0, 4).join("; ")}` });

    // ---- the paywall's parts
    const facts = { isSummary: !!pw && pw.matches('[data-pw~="summary"]'), state: (pw && (pw.getAttribute("data-state") || pw.closest("[data-state]")?.getAttribute("data-state"))) || null, name, mode: MODE, width: Math.round(sr.width), firstView, isPaywall: !!pw, hard: pw ? pw.getAttribute("data-hard") : null, dialog: !!pw && (pw.matches("dialog,[role=dialog],[role=alertdialog]") || !!pw.closest("dialog,[role=dialog]")), texts };
    const scope = pw || root;
    const pwTop = pw && MODE === "web" ? pw.getBoundingClientRect().top + window.scrollY : 0;
    facts.pwTop = Math.round(pwTop);
    const part = (e) => ({ t: label(e), ...box(e), ...ink(e), opacity: opacityOf(e), shown: shown(e) });

    facts.ctas = q(scope, "cta").filter(shown).map((e) => {
      const bg = parse(getComputedStyle(e).backgroundColor);
      return { ...part(e), plan: e.getAttribute("data-plan") || e.closest("[data-plan]")?.getAttribute("data-plan") || null, bg: bg && bg.a > 0.1 ? `${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)}` : "none", sticky: /sticky|fixed/.test(getComputedStyle(e).position) || !!e.closest("[data-pw~=sticky]") || [...(function* (n) { for (; n && n !== root; n = n.parentElement) yield n; })(e)].some((n) => /sticky|fixed/.test(getComputedStyle(n).position)) };
    });
    facts.plans = q(scope, "plan").filter(shown).map((e) => {
      const billed = q(e, "billed").filter(shown)[0], per = q(e, "per").filter(shown)[0];
      const selected = e.getAttribute("aria-checked") === "true" || e.getAttribute("aria-pressed") === "true" || e.getAttribute("aria-selected") === "true" || e.hasAttribute("data-selected") || !!e.querySelector("input:checked");
      // The price's own row (the billed element and its parent): where a tax line must sit to count.
      const row = !billed ? "" : billed.parentElement && billed.parentElement !== e
        ? label(billed.parentElement).slice(0, 200)
        : [billed.previousElementSibling, billed, billed.nextElementSibling].filter((x) => x && !x.matches("ul,ol,button,a")).map(label).join(" ").slice(0, 200);
      return { row, id: e.getAttribute("data-plan") || "", selected, t: label(e).slice(0, 160), ...box(e), billed: billed ? part(billed) : null, per: per ? part(per) : null };
    });
    facts.billed = q(scope, "billed").filter(shown).map(part);
    facts.per = q(scope, "per").filter(shown).map(part);
    facts.renewal = q(scope, "renewal").filter(shown).map(part);
    facts.savings = q(scope, "saving").filter(shown).map(part);
    const closeEl = q(scope, "close")[0];
    if (closeEl) {
      const cs = getComputedStyle(closeEl);
      // The glyph may be drawn with stroke or fill; take the most visible ink it has.
      // The glyph's real ink: every drawn part of the icon, stroke and fill, not the <svg> wrapper.
      const parts = [...closeEl.querySelectorAll("svg path, svg line, svg polyline, svg circle, svg rect, svg polygon")];
      const inks = parts.flatMap((g) => { const gc = getComputedStyle(g); return [gc.stroke !== "none" ? parse(gc.stroke) : null, gc.fill !== "none" ? parse(gc.fill) : null]; });
      const candidates = (parts.length ? inks : [parse(cs.color)]).filter((c) => c && c.a > 0);
      const bg = bgOf(closeEl);
      let ratio = null, pixel = null, fg = candidates[0] || null;
      if (bg && !overPicture(closeEl)) ratio = Math.max(0, ...candidates.map((c) => contrast(blend({ ...c, a: c.a * opacityOf(closeEl) }, bg), bg)));
      else if (fg) { pixel = String(++pxId); closeEl.setAttribute("data-pw-px", pixel); }
      const delays = [cs.animationDelay, cs.transitionDelay].join(",").split(",").map((s) => parseFloat(s) * (/ms/.test(s) ? 0.001 : 1)).filter((n) => !Number.isNaN(n));
      facts.close = { ...box(closeEl), t: label(closeEl), shown: shown(closeEl), opacity: opacityOf(closeEl), ratio, pixel, fg: fg ? { r: fg.r, g: fg.g, b: fg.b } : null, need: 3, delay: Math.max(0, ...delays, parseFloat(closeEl.getAttribute("data-delay") || "0") || 0), expanded: closeEl.hasAttribute("data-hit-expanded") };
    } else facts.close = null;
    facts.decline = q(scope, "decline").filter(shown).map(part);
    facts.keep = q(root, "keep").filter(shown).map(part);
    facts.cancel = q(root, "cancel").filter(shown).map(part);
    facts.cancelFlow = !!(root.matches('[data-pw~="cancel-flow"]') || root.querySelector('[data-pw~="cancel-flow"]'));
    facts.pay = q(root, "pay").filter(shown).map(part);
    facts.links = { restore: q(scope, "restore").some(shown), terms: q(scope, "terms").some(shown), privacy: q(scope, "privacy").some(shown) };
    facts.timers = [...q(root, "timer")].filter(shown).map((e) => ({ t: label(e), offer: e.getAttribute("data-offer") || "" }));
    facts.proofs = [...q(root, "proof")].filter(shown).map((e) => ({ t: label(e), source: e.getAttribute("data-source") || "" }));
    facts.preticked = [...scope.querySelectorAll('input[type=checkbox]:checked, [role=checkbox][aria-checked="true"], [role=switch][aria-checked="true"]')]
      .filter((e) => shown(e) && !e.closest('[data-pw~="plan"]'))
      .map((e) => label(e.closest("label") || e.parentElement || e).slice(0, 60));
    facts.switches = [...scope.querySelectorAll("[role=switch], input[type=checkbox][role=switch]")].filter(shown).length;
    facts.listItems = pw ? [...pw.querySelectorAll("li")].filter(shown).length : 0;
    facts.answers = [...root.querySelectorAll("[data-answers]")].filter(shown).flatMap((e) => e.getAttribute("data-answers").split(/[\s,]+/).filter(Boolean));
    // Parts that are in the markup but can't be seen at this size (pushed off the screen, or hidden).
    facts.unseen = ["cta", "billed", "renewal", "restore", "terms", "privacy", "close", "decline"].filter((r) => { const els = q(scope, r); return els.length > 0 && !els.some(shown); });
    // On a phone screen, a part that is only partly on the screen is cut off: the home indicator or the edge hides it.
    facts.cut = MODE !== "app" ? [] : ["cta", "billed", "renewal", "restore", "terms", "privacy", "close", "decline"].filter((r) => {
      const els = q(scope, r).filter(shown);
      return els.length > 0 && els.every((e) => { const b = e.getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(e); const t = rg.getBoundingClientRect(); const ink = t.width > 0 ? t : b; return ink.bottom > sr.bottom - 13 || ink.top < sr.top || ink.right > sr.right + 1 || ink.left < sr.left - 1; });
    });
    facts.freeTexts = texts.filter((t) => t.inPw && /\b(free|trial)\b/i.test(t.t) && !/cta|renewal|plan|per|billed/.test(t.role)).map((t) => ({ t: t.t, px: t.px }));
    facts.headline = (() => { const h = [...scope.querySelectorAll("h1,h2,[data-pw~=headline]")].filter(shown).sort((a, b) => parseFloat(getComputedStyle(b).fontSize) - parseFloat(getComputedStyle(a).fontSize))[0]; return h ? label(h) : ""; })();
    // ---- how much it says. Screens are scanned, not read: every word costs.
    const counted = (e) => !e.closest(".ac-status,.ac-island,.ac-home,[data-figure],[data-behind],[data-system],script,style,noscript");
    const legalEl = (e) => !!e.closest('[data-pw~="renewal"],[data-pw~="restore"],[data-pw~="terms"],[data-pw~="privacy"]');
    let words = 0, legalWords = 0;
    const wscope = pw || root;
    const tw = document.createTreeWalker(wscope, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const e = n.parentElement; if (!e || !counted(e) || !shown(e)) continue;
      const k = n.textContent.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
      words += k; if (legalEl(e)) legalWords += k;
    }
    facts.words = words; facts.legalWords = legalWords;
    // How much of the screen is a picture, and which hues paint it (for the flow's "monochrome" warn).
    {
      const sr0 = root.getBoundingClientRect(), area = Math.max(1, sr0.width * sr0.height);
      let pic = 0; const hues = {};
      for (const e of [root, ...all]) {
        const r = e.getBoundingClientRect(); const a = Math.max(0, Math.min(r.right, sr0.right) - Math.max(r.left, sr0.left)) * Math.max(0, Math.min(r.bottom, sr0.bottom) - Math.max(r.top, sr0.top));
        if (!a) continue;
        const cs = getComputedStyle(e);
        if ((e.matches("img,canvas,video,picture") || (e.matches("svg") && !e.parentElement.closest("svg")) || cs.backgroundImage !== "none") && a / area >= 0.04) pic = Math.max(pic, a / area);
        const c = parse(cs.backgroundColor);
        if (c && c.a > 0.5) {
          const mx = Math.max(c.r, c.g, c.b) / 255, mn = Math.min(c.r, c.g, c.b) / 255, l = (mx + mn) / 2, d = mx - mn;
          const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
          if (sat > 0.3 && l > 0.08 && l < 0.92) {
            let h = 0; const R = c.r / 255, G = c.g / 255, B = c.b / 255;
            if (mx === R) h = ((G - B) / d) % 6; else if (mx === G) h = (B - R) / d + 2; else h = (R - G) / d + 4;
            const fam = Math.round(((h * 60 + 360) % 360) / 30) % 12;
            hues[fam] = (hues[fam] || 0) + a / area;
          }
        }
      }
      facts.picture = Math.round(pic * 100) / 100; facts.hues = hues;
    }
    facts.step = !!(root.matches('[data-pw~="step"]') || root.querySelector('[data-pw~="step"]'));
    // The headline: the biggest text. Is it the first thing read, and how long is it?
    const blocks = textEls.filter((e) => counted(e) && wscope.contains(e)).map((e) => ({ e, r: e.getBoundingClientRect(), px: parseFloat(getComputedStyle(e).fontSize) }));
    const big = blocks.slice().sort((a, b) => b.px - a.px)[0];
    if (big) {
      const ht = (big.e.closest("h1,h2,[data-pw~=headline]") || big.e).innerText.replace(/\s+/g, " ").trim();
      facts.headlineWords = ht.split(" ").filter(Boolean).length;
      facts.headlineText = ht.slice(0, 80);
      // Above it, only small labels may come first (a kicker, a close button): no paragraph, no chart caption.
      facts.beforeHeadline = blocks.filter((b) => b.r.bottom <= big.r.top + 2 && b.px >= 14 && own(b.e).split(/\s+/).length > 4 && !b.e.closest('[data-pw~="close"],[data-pw~="decline"]')).map((b) => own(b.e).slice(0, 40));
    }
    // Blocks that run past two lines (the legal line included: it must stay short).
    facts.long = blocks.filter((b) => b !== big && !b.e.closest("h1,h2,[data-pw~=headline]")).filter((b) => { const lh = parseFloat(getComputedStyle(b.e).lineHeight) || b.px * 1.3; return b.r.height > lh * 2.6 && own(b.e).split(/\s+/).length > 6; }).map((b) => ({ t: own(b.e).slice(0, 50), legal: legalEl(b.e), lines: Math.round(b.r.height / ((parseFloat(getComputedStyle(b.e).lineHeight) || b.px * 1.3))) }));
    // The same words on more than one plan card.
    const cardWords = q(scope, "plan").filter(shown).map((e) => new Set([...e.querySelectorAll("*")].map(own).filter((t) => t && t.split(/\s+/).length >= 2 && !/^[^\p{L}]*$/u.test(t))));
    const rep = new Map();
    cardWords.forEach((set) => set.forEach((t) => rep.set(t, (rep.get(t) || 0) + 1)));
    facts.repeated = [...rep].filter(([, n]) => n > 1).map(([t]) => t);
    facts.exits = [facts.close ? "close" : null, facts.decline.length ? "decline" : null].filter(Boolean);
    // Text covered by something drawn over it (a card that slid up, a sticker): the eye can't read it.
    const covered = [];
    for (const e of textEls) {
      if (e.closest("[data-behind],[data-figure]")) continue;
      // Every line of the text, not just the middle of the block: a card can slide over line two only.
      const rg = document.createRange(); rg.selectNodeContents(e);
      const lines = [...rg.getClientRects()].filter((lr) => lr.width > 2 && lr.height > 2);
      for (const lr of lines) {
        let hit = false;
        for (const [fx, fy] of [[0.2, 0.5], [0.5, 0.5], [0.8, 0.5], [0.3, 0.8], [0.7, 0.8]]) {
          const y = lr.top + lr.height * fy;
          const x = lr.left + lr.width * fx;
          if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) continue; // only what is in view can be tested
          const top = document.elementFromPoint(x, y);
          if (!top || top === e || e.contains(top) || top.contains(e)) continue;
          if (top.closest(".ac-status,.ac-island,.ac-home,.glass,.glass-dark,[data-float],[data-system],[data-pw~=sticky]")) continue;
          const tcs = getComputedStyle(top);
          const painted = (parse(tcs.backgroundColor)?.a || 0) > 0.3 || tcs.backgroundImage !== "none" || top.matches("img,svg,canvas,video") || !!top.closest("button,[role=radio]");
          if (painted) { hit = true; break; }
        }
        if (hit) { covered.push(`"${own(e).slice(0, 30)}"`); break; }
      }
    }
    facts.covered = [...new Set(covered)];
    // Onboarding sins the old flows commit: a form before any value, a screen that asks nothing and shows nothing of theirs.
    facts.form = [...root.querySelectorAll('input[type=email],input[type=password],input[type=text],input:not([type])')].filter(shown).length;
    facts.isFirst = !root.previousElementSibling || !root.previousElementSibling.matches?.(".screen");
    // Onboarding: what each screen asks for, and where an answer is used again.
    facts.asks = [...root.querySelectorAll("[data-ask]")].map((e) => e.getAttribute("data-ask"));
    facts.uses = [...root.querySelectorAll("[data-uses]")].filter(shown).flatMap((e) => e.getAttribute("data-uses").split(/[\s,]+/).filter(Boolean));
    out.push({ name, fails, warns, facts });
  }
  return out;
};
