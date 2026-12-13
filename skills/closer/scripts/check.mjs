#!/usr/bin/env node
/**
 * Closer's checker. Zero dependencies, Node 18+.
 *
 *   node check.mjs <draft> [--for <platform>] [--lang <code>] [--voice <voice.md>] [--json]
 *       Counts every field against the platform's real limits and folds, scans for the
 *       words and shapes that make copy read as machine-written (in the draft's language),
 *       measures the rhythm, and compares it with the writer's voice fingerprint.
 *
 *   node check.mjs fingerprint <file...> [--lang <code>]
 *       Measures how a person writes (from their own posts, emails, pages) and prints a
 *       fingerprint block to paste into their voice file.
 *
 *   node check.mjs limits [platform]
 *       Prints the limits table.
 *
 * A draft may hold several fields, each under a "## name" line (## subject, ## preheader,
 * ## body; ## headlines with one per line for Google Ads). With no headings, the whole
 * text is the platform's main field. Text inside <!-- --> is ignored.
 */

import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

// ---------------------------------------------------------------------------------------
// LIMITS. max = the platform refuses or cuts beyond it. fold = where the reader stops
// seeing text without tapping ("see more", the inbox preview, the ad's visible text).
// best = a range that tends to perform, from the research (references/platforms.md).
// perLine = every non-empty line is its own asset (ad headlines). count = how many assets.
// Sources and dates live in references/platforms.md; update both together.
// ---------------------------------------------------------------------------------------
export const PLATFORMS = {
  x: {
    name: "X post",
    fields: { post: { max: 280, note: "280 for free accounts. Premium posts can run to 25,000, but the timeline folds long posts at ~280: the first 280 must stand alone." } },
  },
  "x-thread": {
    name: "X thread (posts separated by a line with ---)",
    fields: { post: { max: 280, split: "---", note: "each post 280; the first one does all the work." } },
  },
  linkedin: {
    name: "LinkedIn post",
    fields: { post: { max: 3000, fold: 210, foldMobile: 140, note: "\"…see more\" cuts near 210 characters on desktop and earlier on phones; the first two lines are the hook." } },
  },
  "linkedin-ad": {
    name: "LinkedIn single-image ad",
    fields: {
      intro: { max: 600, fold: 150, note: "introductory text folds at ~150" },
      headline: { max: 200, best: [0, 70], note: "~70 shows before it is cut on most placements" },
      description: { max: 100 },
    },
  },
  instagram: {
    name: "Instagram caption",
    fields: { caption: { max: 2200, fold: 125, hashtags: 5, note: "folds at ~125 characters (\"… more\"); Instagram caps a post at 5 hashtags." } },
  },
  threads: { name: "Threads post", fields: { post: { max: 500 } } },
  tiktok: {
    name: "TikTok caption",
    fields: { caption: { max: 4000, fold: 100, note: "only the first line or two show over the video" } },
  },
  "video-script": {
    name: "Short video script (Reels, TikTok, Shorts)",
    fields: {
      hook: { best: [0, 12], unit: "words", note: "the first spoken line: under ~12 words, said in the first 2-3 seconds" },
      "on-screen": { best: [0, 8], unit: "words", note: "on-screen text over the hook: a few words, readable in a second" },
      script: { best: [60, 170], unit: "words", note: "~150 spoken words a minute: 60 words ≈ 25 s, 170 ≈ 70 s" },
    },
  },
  youtube: {
    name: "YouTube video",
    fields: {
      title: { max: 100, fold: 70, note: "titles cut near 70 characters in search and suggestions" },
      description: { max: 5000, fold: 150, note: "the first ~150 characters show above \"…more\"" },
    },
  },
  "meta-ad": {
    name: "Facebook / Instagram ad",
    fields: {
      primary: { fold: 125, note: "primary text: ~125 characters show before \"… more\"; longer is allowed and can win, but the first 125 must sell" },
      headline: { best: [0, 40], fold: 27, note: "headline: ~27-40 show depending on placement" },
      description: { best: [0, 30], note: "link description: ~30 show, often hidden" },
    },
  },
  "google-rsa": {
    name: "Google responsive search ad",
    fields: {
      headlines: { max: 30, perLine: true, count: [3, 15], bestCount: [12, 15], note: "up to 15 headlines of 30 characters (CJK count double); write 12-15" },
      descriptions: { max: 90, perLine: true, count: [2, 4], bestCount: [4, 4], note: "up to 4 descriptions of 90; write all 4" },
      paths: { max: 15, perLine: true, count: [0, 2], note: "two display-URL paths of 15" },
      sitelinks: { max: 25, perLine: true, count: [0, 8], note: "sitelink text 25" },
      callouts: { max: 25, perLine: true, count: [0, 10], note: "callouts 25" },
    },
  },
  "tiktok-ad": { name: "TikTok ad", fields: { text: { max: 100, best: [12, 100], note: "ad text 12-100 Latin characters; no emoji in some regions" } } },
  email: {
    name: "Email",
    fields: {
      subject: { max: 150, best: [20, 50], fold: 40, note: "phones show ~35-45 characters; keep the point in the first 40" },
      preheader: { best: [30, 100], note: "30-50 converts best (Attentive 2026); phones show ~40-100 after the subject" },
      body: {},
    },
  },
  "cold-email": {
    name: "Cold email",
    fields: {
      subject: { best: [1, 40], note: "short, lowercase-looking, like a colleague wrote it" },
      body: { best: [25, 90], unit: "words", note: "25-90 words with the greeting and sign-off: shorter gets more replies; add a line only if it carries the trigger, the proof or a term they gave" },
    },
  },
  dm: { name: "Direct message (LinkedIn, Instagram, X)", fields: { message: { best: [15, 90], unit: "words", note: "a DM that needs scrolling is a pitch; one ask" } } },
  sms: { name: "SMS", fields: { text: { sms: true, note: "160 characters in GSM-7; one emoji or accented letter outside GSM-7 drops a segment to 70" } } },
  whatsapp: { name: "WhatsApp message", fields: { text: { max: 1024, best: [0, 300], note: "template messages: 1,024; keep the ask above the fold" } } },
  push: {
    name: "Push notification",
    fields: { title: { best: [0, 40], max: 65 }, body: { best: [0, 110], max: 178, note: "iOS lock screen shows ~110 of the body" } },
  },
  "app-store": {
    name: "App Store listing",
    fields: {
      name: { max: 30 }, subtitle: { max: 30 }, "promotional-text": { max: 170 },
      keywords: { max: 100 }, description: { max: 4000, fold: 170, note: "~3 lines show before \"more\"" },
    },
  },
  "google-play": {
    name: "Google Play listing",
    fields: { title: { max: 30 }, "short-description": { max: 80 }, description: { max: 4000 } },
  },
  "product-hunt": {
    name: "Product Hunt launch",
    fields: { tagline: { max: 60 }, description: { max: 500 }, "first-comment": { best: [80, 250], unit: "words" } },
  },
  amazon: {
    name: "Amazon listing",
    fields: { title: { max: 75, note: "75 characters since 27 Jul 2026 (most categories); the old 200 is gone" }, highlights: { max: 125 }, bullets: { max: 500, perLine: true, count: [1, 5], best: [0, 250] }, description: { max: 2000 } },
  },
  shopify: { name: "Product page", fields: { title: { best: [0, 70] }, "meta-description": { max: 160, best: [120, 160] }, description: {} } },
  "landing-page": {
    name: "Landing / sales page",
    fields: { headline: { best: [0, 10], unit: "words" }, subheadline: { best: [0, 30], unit: "words" }, button: { best: [0, 25], note: "a button longer than ~25 characters wraps on phones" }, "under-button": { best: [0, 90] }, proof: {}, body: {}, "meta-title": { best: [0, 60] }, "meta-description": { max: 160 }, hero: {}, problem: {}, mechanism: {}, "how-it-works": {}, benefits: {}, offer: {}, objections: {}, faq: {}, "final-cta": {} },
  },
  reddit: { name: "Reddit post", fields: { title: { max: 300 }, body: {} } },
  facebook: { name: "Facebook post", fields: { post: { fold: 480, note: "folds after ~5 lines (~480 characters)" } } },
};

const ALIASES = {
  twitter: "x", tweet: "x", thread: "x-thread", li: "linkedin", ig: "instagram", insta: "instagram",
  reel: "video-script", reels: "video-script", shorts: "video-script", script: "video-script", "tiktok-script": "video-script",
  fb: "facebook", "facebook-ad": "meta-ad", "instagram-ad": "meta-ad", "ig-ad": "meta-ad", meta: "meta-ad",
  "google-ads": "google-rsa", rsa: "google-rsa", newsletter: "email", "email-subject": "email",
  "cold": "cold-email", outreach: "cold-email", "linkedin-dm": "dm", "instagram-dm": "dm",
  "app-store-listing": "app-store", appstore: "app-store", play: "google-play", ph: "product-hunt",
  "sales-page": "landing-page", landing: "landing-page", lp: "landing-page", "product-page": "shopify", "product-description": "shopify",
};

// ---------------------------------------------------------------------------------------
// TELLS. Words and shapes that make a reader think "a machine wrote this". Each entry:
// [regex source, what to do]. Matched case-insensitively, on word boundaries for letters.
// Sources: references/human.md. These are flags, not bans: if the writer's own samples
// use one, the voice wins (the check says so).
// ---------------------------------------------------------------------------------------
const W = (s) => `(?<![\\p{L}\\p{N}])(?:${s})(?![\\p{L}\\p{N}])`;

export const TELLS = {
  en: [
    [W("delv(e|es|ed|ing)"), "say what you actually did: \"looked at\", \"dug into\", or cut it"],
    [W("tapestry|testament to|symphony of|treasure trove|labyrinth"), "an image nobody uses out loud"],
    [W("seamless(ly)?|effortless(ly)?"), "show the step it removes instead"],
    [W("elevate|elevates|elevating"), "say what gets better, by how much"],
    [W("unlock(s|ing)?|unleash(es|ing)?"), "name the result, not a door"],
    [W("game[- ]?changer|game[- ]?changing|revolutioni[sz]e\\w*|transformative"), "claim without proof: show the change"],
    [W("cutting[- ]edge|state[- ]of[- ]the[- ]art|best[- ]in[- ]class|world[- ]class|next[- ]level|top[- ]notch|unparalleled"), "brochure words: replace with a fact"],
    [W("in today'?s (fast[- ]paced|digital|ever[- ]changing|modern) (world|age|landscape)|in the digital age|in an era of"), "the throat-clearing opener: start with the reader's problem"],
    [W("ever[- ]evolving|navigat(e|ing) the complexit\\w*"), "abstract scenery: name the thing"],
    [W("landscape|realm"), "abstract scenery, unless it's a real landscape: name the thing", "soft"],
    [W("embark|journey"), "only if there's an actual trip", "soft"],
    [W("harness|leverag(e|es|ing)|empower(s|ing)?|supercharg\\w*|streamlin\\w*|optimi[sz]e your"), "corporate verbs: use the plain verb"],
    [W("robust|holistic|synerg\\w*|paradigm|pivotal|crucial|meticulous(ly)?|intricate|myriad|plethora|bustling|vibrant|nestled|boasts"), "a word people don't say: plain word or a fact"],
    [W("let'?s dive in|dive (deep|into)|deep dive|buckle up|without further ado|here'?s the (thing|kicker|deal)|the best part\\?|picture this|imagine a world|look no further"), "a stock transition: cut it and start"],
    [W("whether you'?re an? .{1,40}? or an? "), "the \"whether you're X or Y\" frame: pick one reader"],
    [W("say goodbye to|say hello to"), "template line: say the change plainly"],
    [W("(it|this|that)(?:'?s| is) not (just |only |merely )?(about )?[^.?!\\n]{1,60}[,.;—–-]+\\s*(it|this|that)(?:'?s| is)|this isn'?t (just )?[^.?!\\n]{1,40}[,.;—–-]+\\s*it'?s|more than just an?"), "\"it's not X, it's Y\": the most recognised machine shape; state Y"],
    [W("in (conclusion|summary)|to sum up|ultimately,|at the end of the day|it'?s worth noting|it is important to note|rest assured"), "summary filler: cut"],
    [W("moreover|furthermore|additionally"), "essay connector: use \"and\", \"also\", or a new line"],
    [W("i hope this (email|message) finds you well|i wanted to reach out|just checking in|circle back|touch base|i hope you'?re doing well"), "email filler: open with the reason you're writing"],
    [W("don'?t miss out|act now|limited time only|once in a lifetime|what are you waiting for\\??"), "pressure cliché: give the real deadline and the reason"],
    [W("tailored to your (unique )?needs|one[- ]stop[- ]shop|comprehensive solutions?|comprehensive (dental |legal |marketing )?services"), "agency filler: say what it is"],
    [W("learn more|click here|find out more|submit|get started today"), "a vague button: say what they get (\"Book my check-up\", \"Send me the plan\")", "soft"],
    [W("the (secret|answer|result|catch|truth|kicker|twist|best part|difference|problem)\\?"), "question-then-answer (\"The secret? X.\"): say X as a sentence"],
    [W("curated|bespoke"), "agency filler, unless it's literal (a bespoke tailor): say what it is", "soft"],
    [W("ready to (take|transform|level|elevate|unlock|supercharge)[^?]{0,40}\\?"), "the closing question every bot writes: ask for the action"],
    [W("this matters|why (this|it|that|[\\p{L}]+) matters|here'?s why (this|it) matters|that'?s what matters"), "the 2026 model tell (\"this matters\" runs ~100x the human rate): say the consequence"],
    [W("multifaceted"), "mid-2026 model vocabulary: a plain word or a fact"],
    [W("dependabl[ey]|quietly|steady|steadily|practical (way|steps?|guide)"), "mid-2026 model vocabulary, unless literal (steady hands, a quiet room): a plain word or a fact", "soft"],
    [W("(rather than|instead of) (just |simply )?[^.?!\\n]{1,40}[,.]? (it|we|you|this)|not (simply|merely) (a|an|the)"), "corrective framing (\"not simply X\", \"Y rather than X\"): state Y"],
    [W("(no|zero) [\\p{L}-]+\\. (no|zero) [\\p{L}-]+\\.( (no|zero) [\\p{L}-]+\\.)? just"), "\"No X. No Y. Just Z.\": say what does happen"],
    [W("serves as|stands as|boasts|acts as a testament"), "copula dodging: use \"is\" or \"has\""],
    ["[,—–]\\s*(ensuring|highlighting|underscoring|showcasing|fostering|empowering|enabling|allowing|making sure)(?![\\p{L}])", "trailing -ing clause: end on the claim; give the benefit its own sentence"],
    [W("from (startups|beginners|small businesses|solopreneurs) to (enterprises?|experts|pros|large)"), "false range: name the one reader"],
    [W("i hope this helps|let me know if|feel free to|certainly!|absolutely!|great question"), "chat residue: cut"],
  ],
  it: [
    [W("in un mondo (in cui|dove|sempre più)|nell'?era (digitale|moderna)|al giorno d'oggi|nel panorama( attuale)?|nel contesto attuale"), "apertura da tema: parti dal problema di chi legge"],
    [W("non (è|si tratta) solo (di )?[^.?!\\n]{1,60}[,.;—–-]+\\s*(è|ma)|non è semplicemente|più di (un|una) semplice"), "\"non è solo X, è Y\": dì Y e basta"],
    [W("scopri (come|il|la|i|le|tutti|tutte)|sblocca\\w*|sbloccare il (tuo )?potenziale|libera il (tuo )?potenziale"), "verbo da template: dì il risultato"],
    [W("rivoluzion\\w+|all'?avanguardia|senza soluzione di continuità|innovativ[oaie]|game[- ]?changer|di nuova generazione|a 360 gradi"), "aggettivo da brochure: metti un fatto"],
    [W("porta(re)? (il tuo|la tua|i tuoi|le tue) [^.?!\\n]{1,30} al (livello successivo|prossimo livello)|fai il salto di qualità"), "cliché tradotto dall'inglese"],
    [W("immergiti|tuffiamoci|immergiamoci|intraprendi|viaggio (verso|alla scoperta)|un vero e proprio viaggio"), "metafora finta: dì cosa succede"],
    [W("in conclusione|in sintesi|in definitiva|è importante (notare|sottolineare)|vale la pena (notare|sottolineare)|inoltre,"), "riempitivo da tema"],
    [W("eleva(re)?|potenzia(re)?|ottimizza(re)?|sinergi\\w*|valore aggiunto|eccellenza|esperienza unica|soluzioni? su misura|pensat[oa] per te"), "parola da agenzia: concretezza"],
    [W("ma non è tutto|e non finisce qui|cosa aspetti\\??|non lasciarti sfuggire|approfitta(ne)? subito"), "chiusura da televendita: scadenza vera e motivo"],
    [W("la verità è che|ecco la verità|ed è esattamente questo il punto|ma c'?è un problema|una cosa è certa|alla fine dei conti|il futuro si preannuncia"), "riscaldamento o chiusa da IA: parti dal fatto"],
    [W("gioca(re|no)? un ruolo|un ruolo (cruciale|fondamentale|chiave)|cruciale|imprescindibile|nell'?ambito di|a tal proposito|navigare (la|l'|le|il)"), "lessico da IA o calco (\"giocare un ruolo\"): parola semplice"],
  ],
  es: [
    [W("en el mundo (actual|de hoy)|en la era digital|hoy en día|en el panorama actual|en un mundo (donde|cada vez más)"), "apertura de redacción escolar: empieza por el problema"],
    [W("no (es|se trata) solo (de )?[^.?!\\n]{1,60}[,.;—–-]+\\s*(es|sino)|más que (un|una) simple"), "\"no es solo X, es Y\": di Y"],
    [W("descubre (cómo|el|la|los|las|todo)|desbloquea\\w*|libera tu potencial|desata"), "verbo de plantilla: di el resultado"],
    [W("revolucion\\w+|de vanguardia|sin fisuras|innovador(a|es)?|de última generación|game[- ]?changer"), "folleto: pon un dato"],
    [W("lleva(r)? tu [^.?!\\n]{1,30} al siguiente nivel|sumérgete|embárcate|un viaje (hacia|de)"), "calco del inglés"],
    [W("en resumen|en conclusión|cabe destacar|es importante (destacar|señalar)|además,"), "relleno"],
    [W("potencia(r)?|eleva(r)?|sinergi\\w*|experiencia única|soluciones a medida|pensado para ti"), "palabra de agencia"],
    [W("no te lo pierdas|¿a qué esperas\\??|aprovecha ya|por tiempo limitado"), "cierre de teletienda: fecha real y motivo"],
  ],
  pt: [
    [W("no mundo (atual|de hoje)|na era digital|hoje em dia|no cenário atual|em um mundo (onde|cada vez mais)"), "abertura de redação: comece pelo problema"],
    [W("não (é|se trata) apenas (de )?[^.?!\\n]{1,60}[,.;—–-]+\\s*(é|mas)|mais do que (um|uma) simples"), "\"não é apenas X, é Y\": diga Y"],
    [W("descubra (como|o|a|os|as|tudo)|desbloqueie|libere seu potencial|destrave"), "verbo de modelo: diga o resultado"],
    [W("revolucion\\w+|de ponta|sem complicações|inovador(a|es)?|de última geração|divisor de águas|game[- ]?changer"), "folheto: um dado"],
    [W("lev(e|ar) (o seu|a sua|seu|sua) [^.?!\\n]{1,30} ao próximo nível|mergulhe|embarque|jornada"), "decalque do inglês"],
    [W("em resumo|em conclusão|vale (ressaltar|destacar)|é importante (ressaltar|destacar)|além disso,"), "enchimento"],
    [W("potencializ\\w+|elev(e|ar)|sinergi\\w*|experiência única|soluções sob medida|pensado para você"), "palavra de agência"],
    [W("não perca|o que você está esperando\\??|aproveite já|por tempo limitado"), "fechamento de televendas"],
  ],
  fr: [
    [W("dans un monde (où|en constante)|à l'?ère (du numérique|numérique|digitale)|de nos jours|dans le paysage actuel|aujourd'?hui plus que jamais"), "ouverture de dissertation : commencez par le problème"],
    [W("ce n'?est pas (seulement|juste|qu'?un) [^.?!\\n]{1,60}[,.;—–-]+\\s*c'?est|plus qu'?un(e)? simple"), "« ce n'est pas X, c'est Y » : dites Y"],
    [W("découvrez (comment|le|la|les|tout)|débloquez|libérez (votre|ton) potentiel"), "verbe de modèle : dites le résultat"],
    [W("révolutionn\\w+|de pointe|sans couture|innovant(e|s|es)?|dernière génération|incontournable|game[- ]?changer"), "plaquette : un fait"],
    [W("(passez|faites passer) [^.?!\\n]{1,30} au niveau supérieur|plongeons|plongez au cœur|embarquez|un véritable voyage|au cœur de"), "calque de l'anglais"],
    [W("en conclusion|en résumé|il est important de noter|il convient de noter|de plus,|par ailleurs,"), "remplissage"],
    [W("booste[rz]?|sublime[rz]?|synergi\\w*|expérience unique|solutions sur mesure|pensé pour vous"), "mot d'agence"],
    [W("ne manquez pas|qu'?attendez-vous\\s*\\??|profitez-en vite|offre à durée limitée"), "clôture de téléachat"],
  ],
  de: [
    [W("in der heutigen (schnelllebigen|digitalen) welt|im digitalen zeitalter|heutzutage|in zeiten von"), "Aufsatz-Einstieg: mit dem Problem anfangen"],
    [W("es geht nicht nur um [^.?!\\n]{1,60}[,.;—–-]+\\s*(es geht|sondern)|mehr als nur (ein|eine)"), "„nicht nur X, sondern Y“-Schablone: Y sagen"],
    [W("entdecke(n sie)? (wie|jetzt|die|den|das|unsere)|entfessel\\w*|schalte(n sie)? [^.?!\\n]{1,20} frei"), "Vorlagen-Verb: das Ergebnis nennen"],
    [W("revolution(är|ieren)\\w*|bahnbrechend\\w*|nahtlos\\w*|innovativ\\w*|gamechanger|game[- ]changer|der nächsten generation"), "Prospektwort: eine Tatsache"],
    [W("auf das nächste level|aufs nächste level|tauchen wir ein|tauche(n sie)? ein|begib dich auf eine reise|eine reise"), "Lehnübersetzung aus dem Englischen"],
    [W("zusammenfassend|abschließend|es ist wichtig zu beachten|darüber hinaus|des weiteren"), "Füllwort"],
    [W("ganzheitlich\\w*|maßgeschneidert\\w*|synergie\\w*|einzigartiges erlebnis|optimal\\w*"), "Agentur-Deutsch"],
    [W("verpasse(n sie)? nicht|worauf wartest du( noch)?\\??|worauf warten sie( noch)?\\??|nur für kurze zeit"), "Teleshopping-Schluss"],
  ],
  nl: [
    [W("in de (snelle|digitale) wereld van vandaag|in het digitale tijdperk|tegenwoordig|in een wereld waarin"), "opstel-opening: begin bij het probleem"],
    [W("het (is|gaat) niet (alleen|enkel) (om )?[^.?!\\n]{1,60}[,.;—–-]+\\s*het|meer dan (zomaar )?een"), "\"niet alleen X, maar Y\": zeg Y"],
    [W("ontdek (hoe|de|het|onze)|ontgrendel\\w*|naar een hoger niveau|naar het volgende niveau|duik in|reis"), "sjabloon of anglicisme"],
    [W("revolutionair\\w*|naadloos|innovatief\\w*|gamechanger|baanbrekend\\w*"), "folderwoord: een feit"],
    [W("kortom|samenvattend|het is belangrijk om op te merken|bovendien,"), "opvulling"],
    [W("mis het niet|waar wacht je nog op\\??|profiteer nu|voor korte tijd"), "telesell-afsluiter"],
  ],
};

/** Shapes, in every language. */
const SHAPES = [
  { id: "emdash", re: /—/g, msg: (n) => `${n} em dash${n > 1 ? "es" : ""} (—): the punctuation most linked to AI copy; use a full stop, comma or colon unless the writer's samples use them` },
  { id: "rhetorical-reveal", re: /(^|[.!?\n]\s*)[^.!?\n]{2,45}\?\s+[^.!?\n]{1,40}\./gmu, msg: (n) => `${n} short question answered at once ("The secret? X."): fine once, a tell when repeated`, min: 2 },
  { id: "colon-reveal", re: /(^|\n)[^\n:]{2,40}:\s*$/gmu, msg: (n) => `${n} line${n > 1 ? "s" : ""} ending on a colon to set up a reveal ("Here's why:"): one at most`, min: 2 },
  { id: "arrows", re: /(→|➡️|👉|✅|🚀|✨|💡|🔥|⚡️?|🎯|💪)/gu, msg: (n) => `${n} stock emoji/arrows (🚀✨💡🔥👉✅): the bot palette; only if the writer uses them`, min: 2 },
  { id: "tricolon", re: /(^|[.!?\n]\s*)[\p{Lu}][\p{L}-]+, [\p{L}-]+,? (and|&) [\p{L}-]+[.!]/gmu, msg: (n) => `${n} three-adjective line ("Fast, secure, and scalable."): keep the one the reader cares about and prove it (fine if it's a real list: "bread, butter and jam")`, min: 1, level: "look" },
  { id: "bold", re: /\*\*[^*\n]+\*\*/g, msg: (n) => `${n} bold phrases: platforms don't render markdown; bold-everything reads generated`, min: 3 },
];

// ---------------------------------------------------------------------------------------
// Text utilities
// ---------------------------------------------------------------------------------------
const seg = (lang, granularity) => {
  try { return new Intl.Segmenter(lang || "en", { granularity }); } catch { return new Intl.Segmenter("en", { granularity }); }
};
export const graphemes = (s) => [...seg("en", "grapheme").segment(s)].length;
export const words = (s, lang) => [...seg(lang, "word").segment(s)].filter((x) => x.isWordLike).map((x) => x.segment);
export function sentences(s, lang) {
  const out = [];
  for (const line of s.split(/\n+/)) {
    const t = line.trim();
    if (!t) continue;
    for (const x of seg(lang, "sentence").segment(t)) {
      const v = x.segment.trim();
      if (words(v, lang).length) out.push(v);
    }
  }
  return out;
}
const GSM = "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
const GSM_EXT = "^{}\\[~]|€";
function smsSegments(s) {
  const gsm = [...s].every((c) => GSM.includes(c) || GSM_EXT.includes(c));
  if (gsm) {
    const len = [...s].reduce((n, c) => n + (GSM_EXT.includes(c) ? 2 : 1), 0);
    return { encoding: "GSM-7", len, segments: len <= 160 ? 1 : Math.ceil(len / 153) };
  }
  const len = [...s].length;
  const bad = [...new Set([...s].filter((c) => !GSM.includes(c) && !GSM_EXT.includes(c)))].join(" ");
  return { encoding: `UCS-2 (because of: ${bad})`, len, segments: len <= 70 ? 1 : Math.ceil(len / 67) };
}
const cjkWeight = (s) => [...s].reduce((n, c) => n + (/[ᄀ-ᇿ⺀-꓏가-힯豈-﫿︰-﹏＀-｠￠-￦]/u.test(c) ? 2 : 1), 0);

function guessLang(text) {
  const t = ` ${text.toLowerCase()} `;
  const score = {
    en: [" the ", " and ", " you ", " your ", " is ", " to ", " of ", " it's ", " don't "],
    it: [" il ", " che ", " non ", " per ", " una ", " sono ", " gli ", " della ", " è ", " ti ", " anche "],
    es: [" el ", " que ", " los ", " las ", " para ", " una ", " con ", " está ", " tu ", " pero ", " muy "],
    pt: [" você ", " não ", " que ", " para ", " uma ", " com ", " os ", " é ", " seu ", " mais ", " isso "],
    fr: [" le ", " les ", " des ", " est ", " pour ", " vous ", " une ", " pas ", " que ", " dans ", " c'est "],
    de: [" der ", " die ", " und ", " ist ", " nicht ", " du ", " sie ", " das ", " mit ", " ein ", " ich "],
    nl: [" de ", " het ", " een ", " van ", " niet ", " je ", " jij ", " voor ", " met ", " zijn ", " ook "],
  };
  const hint = {
    fr: (t.match(/[éèêëàâçîôûœ]| [:;?!»]|« |\b(vous|votre|avec|pour|les|des|jours|mes|une)\b/g) || []).length,
    de: (t.match(/[äöüß]|„|\b(und|nicht|für|ihre|sie|jetzt|mit)\b/g) || []).length,
    es: (t.match(/[ñ¿¡]|\b(para|con|tu|los|las|ahora|más)\b/g) || []).length,
    pt: (t.match(/[ãõ]|ção|\b(você|para|com|não|seu|sua)\b/g) || []).length,
    it: (t.match(/[ìòù]|\b(è|il|gli|che|per|con|ti|tuo|tua|della|sono|di|da|non|una|facciamo|siamo)\b/g) || []).length,
    nl: (t.match(/\bij|\b(het|een|niet|voor|jouw|ook|zijn)\b/g) || []).length,
  };
  let best = "en", bestN = -1;
  for (const [l, ws] of Object.entries(score)) {
    const n = ws.reduce((a, w) => a + t.split(w).length - 1, 0) + (hint[l] || 0) * 0.8;
    if (n > bestN) { best = l; bestN = n; }
  }
  if (/[぀-ヿ]/u.test(text)) return "ja";
  return best;
}

// ---------------------------------------------------------------------------------------
// Measuring a voice
// ---------------------------------------------------------------------------------------
const FIRST = { en: ["i", "i'm", "i've", "my", "me"], it: ["io", "mi", "mio", "mia", "miei", "ho", "sono"], es: ["yo", "mi", "mis", "me", "he"], pt: ["eu", "meu", "minha", "me"], fr: ["je", "j", "moi", "mon", "ma", "mes"], de: ["ich", "mein", "meine", "mir", "mich"], nl: ["ik", "mijn", "me", "mij"] };
const YOU = { en: ["you", "your", "you're", "yours"], it: ["tu", "ti", "tuo", "tua", "tuoi", "voi", "vi", "vostro", "vostra"], es: ["tú", "tu", "te", "tus", "usted", "ustedes", "vosotros"], pt: ["você", "vocês", "seu", "sua", "te", "tu"], fr: ["vous", "tu", "te", "ton", "ta", "tes", "votre", "vos"], de: ["du", "dich", "dir", "dein", "deine", "sie", "ihr", "euch"], nl: ["je", "jij", "jou", "jouw", "u", "uw", "jullie"] };

export function measure(text, lang) {
  const ws = words(text, lang);
  const n = Math.max(ws.length, 1);
  const ss = sentences(text, lang).map((s) => words(s, lang).length);
  const mean = ss.reduce((a, b) => a + b, 0) / Math.max(ss.length, 1);
  const sd = Math.sqrt(ss.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(ss.length, 1));
  const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean);
  const per100 = (k) => +((k / n) * 100).toFixed(2);
  const count = (re) => (text.match(re) || []).length;
  const lw = ws.map((w) => w.toLowerCase());
  const inList = (list) => lw.filter((w) => (list || []).includes(w)).length;
  const lowerStarts = lines.filter((l) => /^\p{Ll}/u.test(l)).length;
  return {
    words: ws.length,
    sentences: ss.length,
    sentence_mean: +mean.toFixed(1),
    sentence_sd: +sd.toFixed(1),
    sentence_spread: +(sd / Math.max(mean, 1)).toFixed(2),
    short_sentences_pct: Math.round((ss.filter((x) => x <= 5).length / Math.max(ss.length, 1)) * 100),
    long_sentences_pct: Math.round((ss.filter((x) => x >= 25).length / Math.max(ss.length, 1)) * 100),
    words_per_paragraph: +(ws.length / Math.max(paras.length, 1)).toFixed(1),
    one_line_paragraphs_pct: Math.round((paras.filter((p) => !p.includes("\n") && words(p, lang).length <= 20).length / Math.max(paras.length, 1)) * 100),
    lowercase_line_starts_pct: Math.round((lowerStarts / Math.max(lines.length, 1)) * 100),
    emoji_per_100: per100(count(/\p{Extended_Pictographic}/gu)),
    exclamations_per_100: per100(count(/!/g)),
    questions_per_100: per100(count(/\?/g)),
    em_dash_per_100: per100(count(/—/g)),
    ellipsis_per_100: per100(count(/…|\.\.\./g)),
    caps_words_per_100: per100(ws.filter((w) => w.length > 2 && w === w.toUpperCase() && /\p{Lu}/u.test(w)).length),
    i_per_100: per100(inList(FIRST[lang])),
    you_per_100: per100(inList(YOU[lang])),
    avg_word_length: +(ws.reduce((a, w) => a + w.length, 0) / n).toFixed(2),
    long_words_pct: Math.round((ws.filter((w) => w.length >= 9).length / n) * 100),
  };
}

const STOP = new Set("the a an and or but of to in on for with at by from is are was were be been it this that i you we they he she my your our me us so if as just not no do does did have has had will would can could what when how all more one about up out than then there their them its it's i'm don't".split(" ").concat("il lo la i gli le un una e di da in con su per tra fra che non è sono ho ha mi ti si ci ma se come più anche del della dei delle al alla nel nella".split(" "), "el la los las un una y de del en con por para que no es son me te se lo le mi tu su pero como más".split(" "), "le la les un une et de des du en avec pour que ne pas est sont je tu il nous vous ce qui mais".split(" "), "der die das ein eine und zu in mit für von ist sind ich du er sie es wir nicht auch auf an aber".split(" ")));

export function petPhrases(text, lang) {
  const ws = words(text, lang).map((w) => w.toLowerCase());
  const counts = new Map();
  for (let size = 2; size <= 4; size++) {
    for (let i = 0; i + size <= ws.length; i++) {
      const g = ws.slice(i, i + size);
      if (g.every((w) => STOP.has(w))) continue;
      if (STOP.has(g[0]) && STOP.has(g[g.length - 1]) && size === 2) continue;
      const k = g.join(" ");
      counts.set(k, (counts.get(k) || 0) + 1);
    }
  }
  return [...counts].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, 15).map(([k, c]) => `${k} (${c})`);
}

function openers(text, lang) {
  const paras = text.split(/\n\s*\n|^-{3,}$/m).map((p) => p.trim()).filter(Boolean);
  return paras.map((p) => words(p.split("\n")[0], lang).slice(0, 3).join(" ")).filter(Boolean).slice(0, 12);
}

// Labels a delivery may use instead of "## field", in seven languages.
const LABELS = {
  subject: ["subject", "subject line", "oggetto", "asunto", "objet", "betreff", "assunto", "onderwerp"],
  preheader: ["preheader", "pre-header", "preview", "preview text", "anteprima", "testo di anteprima", "preencabezado", "texto de vista previa", "texte d'aperçu", "pré-en-tête", "vorschautext", "vorschau", "pré-cabeçalho", "voorvertoning"],
  headline: ["headline", "title", "titolo", "título", "titre", "überschrift", "titel", "kop", "kopregel"],
  subheadline: ["subheadline", "subhead", "subtitle", "sottotitolo", "subtítulo", "sous-titre", "unterzeile", "untertitel", "ondertitel"],
  button: ["button", "cta", "pulsante", "bottone", "botón", "bouton", "botão", "knop", "schaltfläche"],
  "under-button": ["under the button", "under-button", "sotto il pulsante", "bajo el botón", "debajo del botón", "sous le bouton", "unter dem button", "unter der schaltfläche", "abaixo do botão", "onder de knop"],
  proof: ["proof", "social proof", "prova", "prova sociale", "prueba", "prueba social", "preuve", "preuve sociale", "beweis", "social proof", "bewijs"],
  primary: ["primary text", "texto principal", "testo principale", "texte principal", "primärtext", "haupttext"],
  description: ["description", "descrizione", "descripción", "descrição", "beschreibung", "beschrijving"],
};
const LABEL_OF = new Map(Object.entries(LABELS).flatMap(([k, v]) => v.map((x) => [x, k])));

// ---------------------------------------------------------------------------------------
// Parsing a draft
// ---------------------------------------------------------------------------------------
// "Subject: …" / "Titre : …" lines are one-line fields; a label alone on its line ("Primary text:")
// takes the lines under it, up to the next label. What's left is `rest`.
function parseLabels(text) {
  const out = [];
  const rest = [];
  let open = null;
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*([\p{L}' -]{2,30}?)\s?:\s?(.*)$/u);
    const key = m && LABEL_OF.get(m[1].trim().toLowerCase());
    if (key) {
      if (open) { open.text = open.text.trim(); out.push(open); open = null; }
      if (m[2].trim()) out.push({ name: key, text: m[2].trim() });
      else open = { name: key, text: "" };
    } else if (open) open.text += line + "\n";
    else rest.push(line);
  }
  if (open) { open.text = open.text.trim(); out.push(open); }
  return { out: out.filter((f) => f.text), rest: rest.join("\n").trim() };
}

function parseDraft(raw) {
  const text = raw.replace(/<!--[\s\S]*?-->/g, "").replace(/\r\n/g, "\n");
  const fields = [];
  const re = /^##\s+(.+?)\s*$/gm;
  const heads = [...text.matchAll(re)];
  if (!heads.length) {
    const { out, rest } = parseLabels(text);
    if (!out.length) return [{ name: null, text: text.trim() }];
    if (rest) out.push({ name: "body", text: rest });
    return out;
  }
  const pre = text.slice(0, heads[0].index).trim();
  if (pre) fields.push({ name: null, text: pre });
  heads.forEach((h, i) => {
    const end = i + 1 < heads.length ? heads[i + 1].index : text.length;
    const name = h[1].toLowerCase().replace(/\s+/g, "-");
    const inner = text.slice(h.index + h[0].length, end).trim();
    // a section (## hero) holding labelled fields (Headline: …): check each field, keep the rest as the section
    const { out, rest } = parseLabels(inner);
    if (out.length) { fields.push(...out); if (rest) fields.push({ name, text: rest }); }
    else fields.push({ name, text: inner });
  });
  return fields;
}

function matchField(spec, name) {
  const keys = Object.keys(spec.fields);
  if (!name) return keys[0];
  const n = name.replace(/s$/, "");
  return keys.find((k) => k === name || k.replace(/s$/, "") === n || n.startsWith(k.replace(/s$/, "")) || k.startsWith(n)) || null;
}

// ---------------------------------------------------------------------------------------
// The check
// ---------------------------------------------------------------------------------------
function readVoice(file) {
  if (!file || !existsSync(file)) return null;
  const v = readFileSync(file, "utf8");
  const fingerprints = {};
  for (const m of v.matchAll(/```fingerprint[ \t]*([a-z]*)\s*\n([\s\S]*?)```/g)) {
    try { fingerprints[m[1] || "default"] = JSON.parse(m[2]); } catch { /* hand-edited; skip */ }
  }
  const first = Object.values(fingerprints)[0] || null;
  // signature lines (a sign-off like "— maya"): counted for limits, never measured as their prose
  const sec = (v.match(/^##\s*Signature lines[^\n]*\n([\s\S]*?)(?=^##\s|(?![\s\S]))/m) || [, ""])[1];
  const signatures = sec.split("\n").map((l) => l.replace(/^\s*[-*]\s*/, "").replace(/\s+\(.*\)\s*$/, "").replace(/^["“”'`]+|["“”'`]+$/g, "").trim().toLowerCase()).filter((l) => l && !l.startsWith("<"));
  return { text: v, fingerprints, fingerprint: first, signatures };
}

export function check(raw, { platform, lang, voice } = {}) {
  if (voice && !voice.fingerprints && voice.fingerprint) voice = { ...voice, fingerprints: { default: voice.fingerprint } };
  const anyFp = (k) => Math.max(0, ...Object.values(voice?.fingerprints || {}).map((f) => f[k] || 0));
  const fields = parseDraft(raw);
  const sigs = voice?.signatures || [];
  const all = fields.map((f) => f.text).join("\n\n").split("\n").filter((l) => !sigs.includes(l.trim().toLowerCase())).join("\n");
  lang = lang || guessLang(all);
  const key = platform ? (PLATFORMS[platform] ? platform : ALIASES[platform]) : null;
  const spec = key ? PLATFORMS[key] : null;
  const report = { platform: spec ? spec.name : null, lang, limits: [], tells: [], shapes: [], rhythm: [], voice: [], placeholders: [], stats: null };

  // 1. limits
  if (platform && !spec) report.limits.push({ level: "info", msg: `unknown platform "${platform}": run "limits" for the list; counted characters only` });
  for (const f of fields) {
    const fname = spec ? matchField(spec, f.name) : null;
    const rule = spec && fname ? spec.fields[fname] : null;
    const label = f.name || fname || "text";
    if (spec && f.name && !rule) report.limits.push({ level: "info", msg: `## ${f.name}: not a field of ${spec.name} (${Object.keys(spec.fields).join(", ")})` });
    const items = rule?.perLine ? f.text.split("\n").map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").trim()).filter(Boolean)
      : rule?.split ? f.text.split(new RegExp(`^\\s*${rule.split}\\s*$`, "m")).map((x) => x.trim()).filter(Boolean)
      : [f.text];
    if (rule?.count) {
      const [lo, hi] = rule.count;
      if (items.length < lo || items.length > hi) report.limits.push({ level: "fix", msg: `${label}: ${items.length} given; ${spec.name} takes ${lo}-${hi}` });
    }
    if (rule?.perLine && items.length > 1) {
      const norm = (x) => words(x.toLowerCase(), lang);
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
        const a = norm(items[i]), b = norm(items[j]);
        const shared = a.filter((w) => b.includes(w)).length;
        if (Math.min(a.length, b.length) >= 2 && shared >= Math.max(a.length, b.length) - 1) report.limits.push({ level: "fix", msg: `${label} ${i + 1} and ${j + 1} say nearly the same thing ("${items[i]}" / "${items[j]}"): make one say something new` });
      }
    }
    if (rule?.bestCount && items.length >= rule.count[0] && items.length < rule.bestCount[0]) report.limits.push({ level: "look", msg: `${label}: ${items.length} given; write ${rule.bestCount[0]}-${rule.bestCount[1]}, each saying something the others don't` });
    items.forEach((it, i) => {
      const tag = items.length > 1 ? `${label} ${i + 1}` : label;
      const chars = key === "google-rsa" ? cjkWeight(it) : graphemes(it);
      const nWords = words(it, lang).length;
      const unitWords = rule?.unit === "words";
      const size = unitWords ? nWords : chars;
      const unit = unitWords ? "words" : "chars";
      let line = `${tag}: ${chars} chars, ${nWords} words`;
      let level = "ok";
      const notes = [];
      if (rule?.sms) {
        const s = smsSegments(it);
        line = `${tag}: ${s.len} chars, ${s.encoding}, ${s.segments} SMS segment${s.segments > 1 ? "s" : ""}`;
        if (s.segments > 1) { level = "fix"; notes.push("over one segment: costs double and can arrive split"); }
      }
      if (rule?.max && chars > rule.max) { level = "fix"; notes.push(`over the ${rule.max} limit by ${chars - rule.max}`); }
      if (rule?.best && (size < rule.best[0] || size > rule.best[1])) { if (level === "ok") level = "look"; notes.push(`outside the ${rule.best[0]}-${rule.best[1]} ${unit} that perform`); }
      if (rule?.fold && chars > rule.fold) {
        const visible = [...seg("en", "grapheme").segment(it)].slice(0, rule.fold).map((x) => x.segment).join("");
        notes.push(`only this shows before the fold (${rule.fold}): "${visible.replace(/\n/g, " ⏎ ")}…"`);
        if (level === "ok") level = "look";
      }
      if (rule?.hashtags) {
        const h = (it.match(/(^|\s)#[\p{L}\p{N}_]+/gu) || []).length;
        if (h > rule.hashtags) { level = "fix"; notes.push(`${h} hashtags; the limit is ${rule.hashtags}`); }
      }
      if (rule?.note && level !== "ok") notes.push(rule.note);
      report.limits.push({ level, msg: line + (notes.length ? `\n      ${notes.join("\n      ")}` : "") });
    });
  }

  // 2. tells, in the draft's language (English ones too when the draft mixes)
  const voiceText = voice?.text?.toLowerCase() || "";
  const langs = [...new Set([lang, "en"])].filter((l) => TELLS[l]);
  for (const l of langs) {
    for (const [src, fix, soft] of TELLS[l]) {
      const re = new RegExp(src, "giu");
      const hits = [...all.matchAll(re)].map((m) => m[0]);
      if (!hits.length) continue;
      const theirs = hits.some((h) => voiceText.includes(h.toLowerCase()));
      report.tells.push({ level: theirs ? "info" : soft ? "look" : "fix", msg: `"${[...new Set(hits)].slice(0, 3).join('", "')}": ${fix}${theirs ? " (but the writer's voice file uses it: keep if it's theirs)" : ""}` });
    }
  }
  for (const s of SHAPES) {
    const n = (all.match(s.re) || []).length;
    if (n >= (s.min || 1)) {
      const fpUses = s.id === "emdash" && anyFp("em_dash_per_100") > 0.2;
      report.shapes.push({ level: fpUses ? "info" : s.level || "fix", msg: s.msg(n) + (fpUses ? " (the writer uses them; fine)" : "") });
    }
  }
  // typography
  if (lang === "fr" && /[\p{L}\p{N}][?!;:»]/u.test(all.replace(/https?:\/\/\S+/g, ""))) report.shapes.push({ level: "fix", msg: "French needs a (thin) space before ? ! ; : and inside « »" });
  if (lang === "es" && /(^|[.!\n]\s*)[A-ZÁÉÍÓÚÑa-záéíóúñ][^¿?\n.!]{3,}\?/u.test(all)) report.shapes.push({ level: "look", msg: "Spanish questions open with ¿ (and exclamations with ¡)" });
  if (lang === "de" && /"[^"\n]{2,60}"/.test(all) && !/„/.test(all)) report.shapes.push({ level: "look", msg: "German quotes are „so“ (or »so«), not \"so\"" });
  if (lang !== "en" && lang !== "de") {
    const titleCase = all.split("\n").filter((l) => { const w = words(l, lang); return w.length >= 4 && w.filter((x) => /^\p{Lu}/u.test(x)).length >= w.length - 1; });
    if (titleCase.length) report.shapes.push({ level: "fix", msg: `English Title Case in a ${lang} line ("${titleCase[0].slice(0, 50)}"): only the first word is capitalised` });
  }
  const ph = all.match(/\[(?:ADD|AGGIUNGI|AÑADIR|AJOUTER|ERGÄNZEN|ADICIONAR)[^\]]*\]/giu);
  if (ph) report.placeholders = [...new Set(ph)];

  // 3. rhythm (not for lists of ad headlines, where it means nothing)
  const listy = spec && Object.values(spec.fields).some((f) => f.perLine) || ["google-rsa", "app-store", "google-play", "push"].includes(key);
  const m = measure(all, lang);
  report.stats = m;
  if (!listy && m.sentences >= 6 && m.sentence_spread < 0.38) report.rhythm.push({ level: "fix", msg: `sentences all about the same length (spread ${m.sentence_spread}; people write 0.5+): mix a 3-word line with a long one` });
  if (!listy && m.sentences >= 4 && m.sentence_mean > 22) report.rhythm.push({ level: "look", msg: `average sentence ${m.sentence_mean} words: hard on a phone; break the longest` });
  // the same fact three times (a price, a refund window, a count): reads like a template
  const factHits = {};
  for (const m of all.toLowerCase().matchAll(/(?:[£$€]\s?\d[\d.,]*|\d[\d.,]*\s?(?:€|%|-day|-days| days?| weeks?| students?| meals?| hours?))/gu)) { const k = m[0].replace(/\s+/g, " "); factHits[k] = (factHits[k] || 0) + 1; }
  const thrice = Object.entries(factHits).filter(([, n]) => n >= 3).map(([k]) => k);
  if (thrice.length && !listy) report.rhythm.push({ level: "look", msg: `"${thrice.slice(0, 3).join('", "')}" said 3+ times: once per fact; the button may repeat, the proof shouldn't` });
  const bangs = (all.match(/!/g) || []).length;
  if (bangs >= 2 && m.exclamations_per_100 > 2 && !(anyFp("exclamations_per_100") > 1.5)) report.rhythm.push({ level: "fix", msg: `${m.exclamations_per_100} exclamation marks per 100 words: hype; keep one at most` });

  // 4. voice: the fingerprint of this platform's genre; else punctuation only
  const GENRE = { x: "social", "x-thread": "social", linkedin: "social", instagram: "social", threads: "social", tiktok: "social", facebook: "social", dm: "social", whatsapp: "social", sms: "social", "video-script": "social", reddit: "social", email: "email", "cold-email": "email", "landing-page": "page", shopify: "page", amazon: "page", youtube: "page", "product-hunt": "page" };
  const genre = GENRE[key];
  const fps = voice?.fingerprints || {};
  const exact = (key && fps[key]) || (genre && fps[genre]);
  const fp = listy ? null : exact || fps.default || Object.values(fps)[0] || null;
  const punctOnly = !exact && !!fp;
  if (voice && !Object.keys(fps).length) report.voice.push({ level: "info", msg: "no fingerprint yet: it is measured once the writer's own words are in samples/" });
  // copy gate: the draft must not lift sentences from the writer's samples (only their signature lines)
  if (voice?.text) {
    const ex = (voice.text.match(/<example[^>]*>([\s\S]*?)<\/example>/g) || []).join(" ");
    const sig = (voice.text.match(/^##\s*Signature lines[\s\S]*?(?=^##\s)/m) || [""])[0].toLowerCase();
    if (ex) {
      const grams = (t) => { const w = words(t, lang).map((x) => x.toLowerCase()); const g = new Set(); for (let i = 0; i + 6 <= w.length; i++) g.add(w.slice(i, i + 6).join(" ")); return g; };
      const mine = grams(ex);
      const lifted = [...grams(all)].filter((g) => mine.has(g) && !sig.includes(g));
      if (lifted.length) report.voice.push({ level: "fix", msg: `copied from the writer's samples ("${lifted[0]}…"): learn the style, never reuse their sentences` });
    }
  }
  if (fp) {
    const cmp = [
      ["sentence_mean", "average sentence length (words)", 0.35, 3],
      ["words_per_paragraph", "words per paragraph", 0.5, 8],
      ["emoji_per_100", "emoji per 100 words", 0.6, 0.6],
      ["exclamations_per_100", "exclamation marks per 100 words", 0.6, 0.6],
      ["questions_per_100", "questions per 100 words", 0.7, 0.8],
      ["em_dash_per_100", "em dashes per 100 words", 0.7, 0.3],
      ["ellipsis_per_100", "ellipses per 100 words", 0.7, 0.4],
      ["lowercase_line_starts_pct", "lines starting lowercase (%)", 0.5, 15],
      ["i_per_100", "\"I/me/my\" per 100 words", 0.6, 1.2],
      ["long_words_pct", "long words (%)", 0.5, 4],
    ];
    for (const [k, label, rel, abs] of cmp) {
      if (fp[k] === undefined) continue;
      if (punctOnly && !k.endsWith("_per_100")) continue;
      const a = m[k], b = fp[k];
      if (k.endsWith("_per_100")) {
        // short drafts: compare counts, not rates (one dash in 16 words is not "6 per 100")
        const got = Math.round((a * m.words) / 100), expect = (b * m.words) / 100;
        const over = got > Math.max(1, expect * 2 + 0.5);
        const under = m.words >= 80 && expect >= 2 && got < expect / 3;
        if (over || under) report.voice.push({ level: (fp.words || 999) < 300 ? "look" : "fix", msg: `${label}: ${got} in this draft; the writer would use about ${expect < 1 ? "0-1" : Math.round(expect)}` });
        continue;
      }
      if (m.sentences < 4 && (k === "sentence_mean" || k === "words_per_paragraph")) continue;
      const diff = Math.abs(a - b);
      if (diff > abs && diff > rel * Math.max(b, 0.01)) report.voice.push({ level: (fp.words || 999) < 300 ? "look" : "fix", msg: `${label}: draft ${a}, writer ${b}` });
    }
    if (!report.voice.some((x) => x.level === "fix")) report.voice.push({ level: "ok", msg: punctOnly ? `punctuation inside the writer's range (no ${genre || "matching"} fingerprint, so rhythm wasn't compared)` : `rhythm and punctuation inside the writer's ${genre || ""} range` });
  }
  return report;
}

function print(r) {
  const icon = { ok: "  ok ", look: " look", fix: "  FIX", info: " note" };
  const out = [];
  out.push(`Closer check — ${r.platform || "no platform given"} · language: ${r.lang}`);
  const block = (title, rows) => { if (!rows.length) return; out.push(`\n${title}`); for (const x of rows) out.push(`${icon[x.level]}  ${x.msg}`); };
  block("LIMITS", r.limits);
  block("SOUNDS GENERATED", [...r.tells, ...r.shapes]);
  block("RHYTHM", r.rhythm);
  block("VOICE", r.voice);
  if (r.placeholders.length) out.push(`\nSTILL TO FILL (facts only the writer has)\n  ${r.placeholders.join("\n  ")}`);
  const s = r.stats;
  out.push(`\nNUMBERS  ${s.words} words · ${s.sentences} sentences · avg ${s.sentence_mean} (spread ${s.sentence_spread}) · emoji ${s.emoji_per_100}/100w · ! ${s.exclamations_per_100}/100w · you ${s.you_per_100}/100w · I ${s.i_per_100}/100w`);
  const fixes = [...r.limits, ...r.tells, ...r.shapes, ...r.rhythm, ...r.voice].filter((x) => x.level === "fix").length;
  out.push(fixes ? `\n${fixes} to fix.` : "\nClean.");
  return out.join("\n");
}

// ---------------------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------------------
function args(argv) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) { const k = a.slice(2); const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true; o[k] = v; }
    else o._.push(a);
  }
  return o;
}

function main() {
  const o = args(process.argv.slice(2));
  const cmd = o._[0];
  if (!cmd || cmd === "help" || o.help) {
    console.log("usage:\n  node check.mjs <draft | -> [--for <platform>] [--lang <code>] [--voice <voice.md>] [--json]\n  node check.mjs fingerprint <file...> [--genre <platform|social|email|page>] [--lang <code>]\n  node check.mjs limits [platform]");
    return;
  }
  if (cmd === "limits") {
    const want = o._[1] && (PLATFORMS[o._[1]] ? o._[1] : ALIASES[o._[1]]);
    for (const [k, p] of Object.entries(PLATFORMS)) {
      if (want && k !== want) continue;
      console.log(`${k.padEnd(14)} ${p.name}`);
      for (const [f, r] of Object.entries(p.fields)) {
        const bits = [r.max && `max ${r.max}`, r.fold && `fold ${r.fold}`, r.best && `best ${r.best[0]}-${r.best[1]}${r.unit === "words" ? " words" : ""}`, r.count && `${r.count[0]}-${r.count[1]} of them`, r.hashtags && `≤${r.hashtags} hashtags`, r.sms && "160 GSM / 70 unicode"].filter(Boolean).join(", ");
        console.log(`   ## ${f.padEnd(18)} ${bits}${r.note ? `  — ${r.note}` : ""}`);
      }
    }
    console.log(`\naliases: ${Object.keys(ALIASES).join(", ")}`);
    return;
  }
  if (cmd === "fingerprint") {
    const files = o._.slice(1);
    if (!files.length) { console.error("give the writer's sample files"); process.exit(2); }
    const text = files.map((f) => readFileSync(f, "utf8")).join("\n\n");
    const lang = o.lang || guessLang(text);
    const fp = measure(text, lang);
    fp.lang = lang;
    console.log("```fingerprint" + (o.genre && o.genre !== true ? ` ${o.genre}` : "") + "\n" + JSON.stringify(fp, null, 2) + "\n```");
    console.log(`\nrepeated phrases (keep the ones that are theirs, not the topic's):\n  ${petPhrases(text, lang).join("\n  ") || "(none repeated)"}`);
    console.log(`\nhow paragraphs open:\n  ${openers(text, lang).join(" | ")}`);
    if (fp.words < 300) console.log(`\nonly ${fp.words} words: the numbers are rough until there are ~300+.`);
    return;
  }
  const file = cmd;
  if (file !== "-" && !existsSync(file)) { console.error(`no such file: ${file}`); process.exit(2); }
  const voicePath = o.voice === true ? null : o.voice && o.voice.replace(/^~(?=\/)/, process.env.HOME || "~");
  const raw = file === "-" ? readFileSync(0, "utf8") : readFileSync(file, "utf8");
  const r = check(raw, { platform: o.for, lang: o.lang, voice: readVoice(voicePath && path.resolve(voicePath)) });
  console.log(o.json ? JSON.stringify(r, null, 2) : print(r));
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("check.mjs")) main();
