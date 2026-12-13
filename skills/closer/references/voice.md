# The voice file

Closer writes like the person because it **learns as they use it**: every fix, every edit, every
piece of their own writing they bring. It never asks for samples and never asks a questionnaire.
Things they've written are an optional head start, never a step.

## Learning as they use it (the default)

- **Two layers.** `voice.md` is the person: how *they* write, their fixes that hold everywhere.
  Each business they write for gets `voices/<brand>.md` (what it sells, market, its proof bank,
  its own fixes and samples). Writing for a business: read both; the brand file wins where they
  differ. A brand the person clearly *is* (their bakery, their course) still gets its own file.
- **First run:** create whichever is missing at `confidence: starting`: the brand file with the
  business, market and language; `voice.md` with the language. Requests are instructions, not
  copy: don't measure them. Say nothing.
- **Their own words are samples.** Their edited version of your draft, "I posted it like this",
  copy they say they wrote: save each to `samples/<file name>/<platform>-<date>.txt`, **without
  the signature line** (that goes under `## Signature lines`), and re-run the fingerprint for that
  platform. Your drafts are never samples, even approved ones (that would teach it to write like
  itself).
- **"Here's what I posted" is a lesson, not a request.** Learn it, answer in one line ("Noted:
  lowercase on Instagram, sign-off '— maya'. I'll remember it."), and write nothing new.
- **Approval counts.** "Perfect" or a good result after a draft confirms the choices that draft
  made where the file had no rule yet: record them under `## Fixes` as `kept:` lines.
- **Facts said in passing** ("we sold out by 10", "my grandma's recipe") go in the proof bank with
  the date and "said in chat".
- **A fix is a rule** (*Learning from fixes* below). **A result is a win** (*Wins*).
- **The file grows on its own:** `starting` (no piece of theirs yet) → `low` (the first) →
  `medium` → `high` as their own words add up (thresholds below). The stranger test starts once 4+ of their own pieces exist.
- Mention it only in the one line after a fix ("Noted: no exclamation marks. I'll remember it.").

## Where it lives

- `~/.claude/closer/voice.md`: the default writer (the user). Survives reinstalls of the skill.
- `~/.claude/closer/voices/<name>.md`: other writers or brands ("/closer as Marco: …", "write it
  for my bakery's account"). An agency keeps one per client.
- `.closer/voice.md` in the current project: a brand voice that wins inside that project.
- `~/.claude/closer/samples/<name>/`: the raw pieces it learned from (for measuring and the blind
  check). `~/.claude/closer/wins.md`: copy that worked, with what it did.

Which applies: the person's `voice.md` always, plus the business's file (the name the user gives
→ the project's `.closer/voice.md` → `voices/<brand>.md`). Say which brand file in one line the
first time.

## Where samples come from (never a questionnaire)

In order of value:
1. **Pieces they paste or point to** in the genre they're asking for: posts for posts, emails for
   emails. Sent emails are the best source for an email voice.
2. **Exports they hand over:** X archive (`data/tweets.js`), LinkedIn `Shares.csv`, Substack
   `posts.csv`, an Instagram export, files they say they wrote. `scripts/harvest.mjs x|linkedin|files`.
3. **How they write to you**, only when they ask ("learn from my chats"): `scripts/harvest.mjs
   chats` reads their own messages to Claude Code on this machine (user turns only). Chat is
   instructions, not copy: use it for words, casing, punctuation, emoji and mixed languages, not
   for how they sell. Mark it `register: chat`. Say what you're reading before you run it.
4. **The request itself.** Even with no voice file, the message they just typed tells you their
   language, register and casing. Use it lightly.

Be careful with project files: much of a repo's copy may be agent-written now. Use a page only if
the user says they wrote it.

**How much:** `confidence: high` = 8+ pieces and 2,000+ words; `medium` = 4+ pieces and 600+
words; `low` = less. Low still works: build the file, say it's rough, and keep learning from fixes.

## Building it from a head start (when they hand you things they wrote)

1. Save the samples to `~/.claude/closer/samples/<name>/` (one file per source).
2. **Hold two out, before reading anything.** With 4+ pieces, pick two by file name and
   platform only, ideally from the platform they write for most, and **don't open them**: list
   their paths under `## Held out`. They're never read while building or drafting, never
   examples, never measured; only the stranger sees them. (Read, they leak into your drafts.)
   With fewer than 4 pieces, there's no stranger test yet; say so on the plate.
3. Measure, **one fingerprint per platform or genre** the samples cover: a platform when there
   are 2+ pieces from it (`instagram`, `linkedin`, `x`, `email`), else the genre (`social`,
   `email`, `page`). People write differently in each (lowercase Instagram, capitalised
   LinkedIn): `node <skill>/scripts/check.mjs fingerprint <files…> --genre instagram`. The checker
   uses the platform's block, then the genre's, then punctuation only. A fingerprint under 300
   words gives hints (`look`), not fixes.
   It prints the block, repeated phrases and how their paragraphs open.
4. Read every sample yourself, slowly. Fill the template below with what you **see**, quoting
   their exact words. Anything you can't see in the samples is `not seen yet`, never guessed.
5. Pick **3–5 examples (from the pieces not held out) for diversity of genre, length and mood, not topic.** Same-topic examples
   make the model copy content (research: attribution fell from 69% to 36% with topic-matched
   examples), and going past 5 barely helps. Short pieces whole; long ones as one representative
   passage of ~150 words.
6. Write the file, show the user the **plate** (the short form below), and say: "From now on I
   write like this. Fix anything I get wrong and I'll remember it."

## The template

```markdown
# Voice: <name>
confidence: <starting | low | medium | high> · samples: <n pieces, n words> · languages: <it 80%, en 20%>
updated: <date>

## Plate
<5–7 lines a person can read in ten seconds: sentence length, emoji, what they say, what
they never say, how they talk to the reader. This is what you show the user.>

## Measured
```fingerprint social
<the JSON block check.mjs printed for their posts>
```
```fingerprint email
<…for their emails, if there are any>
```

## Language and register
<language(s) and market; tu/Lei, du/Sie, tú/usted/vos…; how they mix languages and which
foreign words they keep ("funnel", "shippare", "ok"); spelling habits worth keeping
("perchè"); typography (« » or " ", spaces, number format)>

## How they open and close
<verbatim openers and closers, with a count: "Opens with a short fact 6/9; with a question 1/9">

## Words
- Theirs: <words and phrases they use, verbatim, with how often>
- Never: <words they'd never say; from the samples' absence only when obvious, and from fixes>

## Rhythm and look
<sentence and paragraph habits; line breaks; lowercase; emoji (which, where, how many);
hashtags; lists; punctuation they lean on>

## How they persuade
<story first or claim first; humour (type); how hard they sell; how they handle doubt;
how they ask for the action>

## Facts they've used (proof bank)
<real numbers, results, customers, stories, running characters ("mio cugino"), credentials that
appear in their samples or that they told you, each with its source and date. Only these may
appear as proof without an [ADD]. Prices and stock go stale: prefer the request's>

## Signature lines
<at most 3 lines they repeat on purpose (a sign-off, a catchphrase). Only these may be reused
verbatim>

## Examples (style only: never reuse their content)
<example source="X post, 2026-10" words="62">
…
</example>
<example …>…</example>

## Held out (for the stranger test; never examples)
<file paths of the two pieces>

## Fixes
<one line per correction they made, newest first, with the date: "2026-11-17: 'too salesy',
cut the exclamation marks and the hard CTA on LinkedIn">
```

## Using it when writing

- Read the plate, the fingerprint, register, words, look, persuasion and the examples **before**
  drafting. Then put the examples away and write from the brief: you are learning the hand, not
  copying the letter.
- **Every habit at their real rate: not above, not below.** Above is a parody (imitations
  exaggerate the defining traits, more on generic topics): one emoji per post means one, not
  three. Below is a cleaned-up stranger: if they use asides, slips of register, parentheses and
  self-deprecation, the draft has them too. In testing, "too polished" gave drafts away more than
  anything else.
- **Start from their words** when you can: their own phrasing of this offer from the request, a
  line from their proof bank, their typical opener shape. Models imitate best when continuing the
  person's text.
- Run the checker with `--voice <file>`: it compares the draft with the fingerprint of the
  platform's genre (falling back to punctuation-only when there's no fingerprint for that genre)
  and refuses sentences lifted from the examples (6 words in a row) except the signature lines.
  Ads and search headlines are compared on words only, not rhythm.
- **Voice beats the tell lists.** If they write em dashes, write em dashes. If they lowercase
  everything, lowercase. If they swear, you may, at their rate.
- **Their stories are material, not reruns.** Don't retell a story they've already told on the
  same channel (their followers just read it); refer to it in a line, or use a new one. Keep
  running jokes and characters consistent: if the cousin said "buono", he said "buono".
- **Voice is constant; tone moves with the moment.** The same person is warmer in a thank-you
  email than in a launch ad. Keep their words and rhythm; let the tone follow the reader.
- **Platform rules still apply.** Their 300-word habit doesn't survive a 30-character Google
  headline; their voice shows in word choice, not length.

## Learning from fixes (the part that makes it theirs)

This runs on its own, every time, with no command.

Every correction is a sample. When the user:
- **edits the copy and pastes it back** (or says "I posted this version"): diff it against your
  draft. Each change is a rule: what they removed, what they added, what they reworded. Write the
  rules into `## Fixes`, and fold repeated ones into `## Words` or `## Rhythm`.
- **Scope every fix.** A fix said about one platform ("on insta I write lowercase") holds there
  only: `2026-11-17 [instagram]: lowercase`. A fix with no platform holds everywhere. A sign-off
  belongs to the platform it was seen on until it shows up on another.
- **says what's wrong** ("too formal", "I'd never say 'amazing'", "less hype", "more me"): write
  it into `## Fixes` as a concrete rule ("never 'amazing'", "max one exclamation mark"), then
  rewrite. If the fix contradicts a measured number ("I write shorter"), **edit that number in
  the fingerprint** too, so the checker follows the fix and not the old samples.
- If the fix names something the draft didn't do ("never end on a question" when it didn't),
  record it anyway as a rule, and say so in one honest line ("It didn't, but noted: never.").
- **hands you something new they wrote:** add it to the samples and re-run the fingerprint.

Tell them in one line, above the new copy: "Noted: no exclamation marks on LinkedIn. I'll remember it." Never ask for
permission to learn a fix; do ask before reading their chats or files they didn't point to.

Show the plate on "/closer voice" or "what do you know about how I write". Delete a line when they
say it's wrong. "Forget my voice" deletes the file (ask once, then do it).

## Wins

When they report a result ("this got 41 sales", "best open rate we've had"), add the piece to
`~/.claude/closer/wins.md` with the platform, the date, the number and what it did differently
(the hook type, the angle, the length; against their usual result if you know it, else "first
recorded"). Before writing for a platform, read their wins for it:
lean on what worked for **them** over any generic best practice, and say so in the delivery note.
