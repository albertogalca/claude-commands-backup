# Criterio setup and build: one path

State: confirmed with Alberto 2026-11-04, after a grilling session. Waiting for his go on phase 1. Nothing built. Read against `main` at `dffb650`.

## Who it is for

Freelancers and small studios that make landings for clients, and in-house teams that make many landings for one brand. One brand or client is one project. Nothing carries between projects in the first release. Repeated learnings across projects are the evidence for shared rules later.

## The promise

A person leaves with their criterio, and with a landing when they want one. The path is the same in Claude Code, Cursor, Codex, ChatGPT, Claude on the web and the Criterio website. They can stop anywhere and continue from any other door.

## Setup: five steps

| # | Step | What happens | Done when |
| --- | --- | --- | --- |
| 1 | Project | New, or found in the person's list | The project exists |
| 2 | Source | Site or repo read, brand brought in with one yes | Brand brought in, or "nothing yet" |
| 3 | Questions | Read answers confirmed in one list, then `goal`, `audience`, `why-us`, `proof` | `goal` answered |
| 4 | References | Optional. Landing pages the person likes, each with a note | Added, or skipped |
| 5 | Criterio | `run_pass` writes `criterio.md` | A pass ran. The setup is complete |

Only `goal` stops the setup, because it decides the structure of the page. Anything else can stay open and appear as a marked gap.

## Build: offered after the setup, in an agent only

When `criterio.md` exists, the agent offers a landing. A yes starts Build. A no ends there, with nothing unfinished. Someone who only keeps a brand for the team is complete at step 5.

| # | Step | What happens | Done when |
| --- | --- | --- | --- |
| 6 | Direction | 2 heroes, the person picks and says why | A pick is saved |
| 7 | Landing | A named outline, then section by section, copy included | The landing is built |

Then the normal loop starts: check, comment, fix, learn.

### Each step on each surface

| Step | Website | Agent with a repo | Chat (ChatGPT, Claude web) |
| --- | --- | --- | --- |
| Start | `ProjectStart` wizard | `/criterio:setup`, or "set up criterio" | "Set up criterio" |
| 1 Project | Create project | `start_setup`, `create_project` | Same |
| 2 Source | URL field, "Bring in an existing brand" | Scan repo, `measure_site`, `bring_brand` | `measure_site`, `bring_brand` |
| 3 Questions | Wizard step, answers prefilled | Chat, `answer_question` | Same |
| 4 References | Wizard step | `add_reference` | Same |
| 5 Criterio | Pass runs | `run_pass` | Same |
| Handoff | Connect screen | None | None |
| 6 Direction | Agent only | 2 heroes in the repo | 2 heroes as HTML |
| 7 Landing | Agent only | Code in the repo | HTML file, or artifact |

A pasted `criterio.md` walks the same steps, saves nothing, and says that connecting saves the work.

### Website handoff

The website ends at `criterio.md`. Result stays out. The last screen asks which tool the person uses, gives its steps from `components/ConnectDialog.tsx`, and detects when the agent connects. "Copy the file" is the quiet second option, with one line saying that a copy saves nothing.

## The one idea that makes it coherent

**The server owns the path. Every surface only asks "what now?".**

```ts
type SetupKey = "project" | "source" | "questions" | "references" | "criterio";
type BuildKey = "direction" | "landing";
interface SetupState {
  steps: { key: SetupKey; state: "done" | "open" | "skipped" }[];
  next: SetupKey | BuildKey | null;  // a BuildKey only as an offer
  ask: QuestionId[];      // open questions, `goal` first
  confirm: QuestionId[];  // read answers not yet confirmed
  waiting: QuestionId[];  // sent to the client
}
```

`lib/setup-core.ts` derives this from rows the app already writes, the way `lib/first-steps-core.ts` does. It keeps no checklist of its own. Skipping a step is the only new fact, stored in the brief.

Everything reads this one function:

- `start_setup` returns the state and the instruction for the next step.
- Every write tool returns `next`, as `answer_question` already returns the open questions. An agent needs no skill to stay on the path.
- "Start here" in `criterio.md` shows the setup while it is open, then the session loop.
- `ProjectStart` renders the open steps as the wizard.
- `FirstSteps` and Tino's nudges read it. `STEPS` in `first-steps-core.ts` goes away.

Resume is free. A person can create the project on the website, answer in ChatGPT, and build in Claude Code. A repo keeps its project through one line in `AGENTS.md` or `CLAUDE.md`, added with the person's yes. A setup can sit in many repos.

## What exists today

| Need | State | Where |
| --- | --- | --- |
| Remote MCP with OAuth | Done | `app/mcp/route.ts`, `lib/mcp/` |
| Works in Claude, ChatGPT, Claude Code, Cursor by pasting the address | Done | `components/ConnectDialog.tsx` |
| Agent asks 23 starting questions, one at a time | Done | `lib/playbook-questions.ts`, `answer_question` |
| Answers reach every model pass | Done | `briefForModel`, `lib/brief.ts:85` |
| Agent records learnings, shown in the MD | Done | `record_learning`, `project_system.learned`, max 50 |
| Agent proposes decisions, team accepts | Done | `propose_decision` |
| A version per meaningful change | Done | `lib/criterio-versions.ts` |
| Form removed from the app | Mostly done | Brief panel unmounted. `ProjectStart` still asks what the project is |
| Slop skill | Done, opt-in | `no-ai-slop` is a recommended skill of Voice, off unless switched on |


## What the path needs, by step

### Questions (step 3)

- `PLAYBOOK_QUESTIONS` gains `stops` (`goal`), `core` (`audience`, `why-us`, `proof`) and `read` (`offer`, `current-site`, `product`, `markets`, `brand-material`, `competitors`, `platforms-stack`). The 12 others stay as "Go deeper" in `criterio.md`, never in the setup. `a11y` defaults to AA.
- Answers gain `source: "person" | "read" | "client"` and `from`. The agent shows read answers once, as one list. A correction becomes `person`.
- `answer_question` text changes. Today it forbids what the agent read.
- The website uses the same questions. Wizard steps are generated from the same list, so the two doors cannot drift.
- Answers stay editable in place in `criterio.md`. Then delete `BriefPanel.tsx`.
- Rewrite `sections` and `platforms-stack` for landing pages.

### Client link

The operator answers what they know. For an open question, the agent or the website offers a link. The client opens it with no account and sees that project's open questions, and nothing else. It reuses the token pattern of `/s/[token]`. It holds answers only. Comments still need an account.

- When the client presses Send, the operator gets one email and sees the answers in "What waits".
- The file does not change alone. The operator starts any new pass.
- The agent then updates only the sections the answers affect. A `proof` placeholder is the first thing it fills.

### Source (step 2)

One workflow in every client. Only the measure changes:

| Source | Agent with a repo | Chat with no repo |
| --- | --- | --- |
| Public site | `measure_site` | `measure_site` |
| localhost, a page behind a login | `skills/bring-brand` script, local Chrome | Person shares a screenshot, values marked inferred |
| Repo tokens, logo, fonts | `scan-codebase.sh` | Person uploads |
| Guide | Reads it | Person pastes it |

**New tool `measure_site(url)`.** Read-only. Runs `extractDesign` on the server, with no model call, and reuses the stored result for a site measured before. Returns the tokens, the logo and screenshots as addresses, and the site's copy (`SiteCopy`). Sections are to add: I found no `sections` key in `lib/design-extract.ts`. The agent shows the values and calls `bring_brand` after the person's yes. Rejected: a site `url` on `bring_brand`, because it writes with nothing to show first.

**One measure feeds the whole setup:** tokens to the brand, the sections to the draft outline, and the page's text to `offer`, `proof` and Voice as `read` answers.

**Improve the skill, `skills/bring-brand`:**

- `import_existing` already holds the portable workflow. Point it at `measure_site` and call it from `setup_project`, because web clients have no skills. The skill keeps only what needs a machine.
- Use `measure_site` first. Local Chrome only for localhost and private pages, which removes `npm install` from the common path.
- Make `DESIGN.md` optional. A setup must not add a 200-line file to a repo unless the person asks. Pass the values straight to `bring_brand`.
- Replace "the presentation": that tab left the app. Say "the brand's values".
- Give `extract-url.mjs` and `lib/design-extract.ts` the same output shape, so the mapping table in the skill serves both. They are two measures of the same thing today.

- A site that is brought in also becomes `current-site`, so the project is a redesign, as in the modal.
- **With a brand:** the 2 heroes keep the brand and differ in layout and density only.
- **With an existing `criterio.md` in the repo:** the agent asks if it belongs to a Criterio project. If it does, connect. If not, bring it in as guidelines.
- Values a person set by hand stay, as today.


### References (step 4): Board, Polish, System

The app's three modes stay. The setup is the short way through them.

| Mode | In the setup | After the setup |
| --- | --- | --- |
| Board | Step 4. `add_reference` lands on the same Board as the app | The agent or the person keeps adding |
| Polish | Not a step | In the app only, when the Board grows |
| System | Step 5. Same pass | Each pass reads what is left on the Board |

- References are optional. Someone can only bring a brand and keep it for the team.
- A new brand with no references gets one line from the agent saying that the file will be generic. Then it continues.
- With references, each carries a note in the person's words, on what to take from it. Passes already read notes.
- The agent can suggest candidates. The operator chooses and writes the note.
- **Polish never runs in the agent, and the agent never votes.** Polish is a calm review by hand, and in a team each person votes (`2026-10-06-vuelve-pulido-como-fase-entre-tablon-y-sistema.md`).
- **A project that already has a Board:** step 4 is done on arrival. With 24 references or more, or an open team vote, `start_setup` says so and gives the link to Polish. The person can go on.
- The setup ends with links to the Board and the System.

### Criterio (step 5)

New tool `run_pass(project)` calls the same `runSystem` as the website. One engine writes the file on every door, so an improvement to generation reaches every surface and evals apply to all of them. Later changes follow the old rule: the agent proposes and the team confirms. The first pass is already free for each account. Learnings go into the passes through one helper. The steps must not depend on the file's format, so generation can change freely.

### Direction (step 6)

- Two heroes with the same copy and a different direction. They differ in type, layout, density or tone, never colour alone. With a brand brought in, layout and density only.
- The person picks and says why in a line. `record_learning` saves it with `section` and `pick: true`. What was rejected goes in the same note.
- The pick acts at once. A pick that settles an area also goes through `propose_decision`, and the team still confirms it.
- Fallback if two heroes stall in a chat: build one, offer a second.

### Landing (step 7)

A landing is an ordered list of sections. `kind` comes from `SECTIONS` in `lib/taxonomy.ts`.

```ts
interface LandingSection { id: string; kind: Section; job: string; proof?: string; cta?: string; refs: string[] }
interface LandingOutline { id: string; name: string; goal: string; sections: LandingSection[]; built?: { at: string; via: string; url?: string } }
// project_system.outlines: LandingOutline[]
```

- New tool `set_outline`, stored on `project_system`. It is a plan, so it writes directly, and `criterio.md` shows it as "The landing".
- **Every section serves `goal`.** A landing's job is to explain the problem and move the visitor to the one action. The outline derives from `goal`: each section's `job` says what it does for that action, and a section that does nothing for it is cut. Style never overrides this. Calm and simple are not rules, because they are taste. Only the project's own decisions set taste.
- `built` closes step 7.
- One project can hold several named outlines. They share `criterio.md`, learnings and references. No `page` table. Build asks "which landing?" only when more than one exists. Comments and checks attach to an outline.
- Learnings key on `kind`, so "no gradients on the hero" holds for every landing of the brand.
- A first build does not wait for 8 areas. Logo and iconography can stay open.

**Copy is an add-on inside `criterio.md`, on by default.**

- New skill `copy` in `MD_SKILLS`, text in `lib/md-skills-more.ts`, section "Write the copy". `skills` needs a default. Today every skill starts off.
- Project half: Voice, `audience`, `why-us`, `proof`, `never-say`, voice learnings, and the outline's jobs. `skillSections` must also get the brief.
- Craft half: read the real text first, write section by section against its job, then run the `no-ai-slop` rules, which sit inside this section.
- Never invent a claim, a figure or a quote. A claim with no `proof` is left out and reported.
- `copy` replaces `microcopy` and `no-ai-slop` in the file. Buttons, errors and forms from `microcopy` move into it.
- A correction becomes `record_learning` with `area: "voice"` and its `section`.
- `review_against_criterio` reads this section. `npm run skills:build` writes `skills/copy/SKILL.md`.
- Check that the text still matches Peter Yang's MIT source. Say "adapted", as today.


## After the setup

### Check

New tool `check_landing(project, url)`:

1. Opens the URL with `withPage`, at phone and desktop widths. Public URLs and previews only. Goes through `lib/egress-proxy.ts`.
2. Measures facts: first-screen text and H1, primary actions and their count, sections found, colours and fonts outside the brand, contrast of the headline and the action, page weight.
3. Returns facts, screenshots, and the rules with ids (`color-no-gradients`) and the outline.
4. The agent's model judges against the rules. Criterio does not call a model.

Landing rules on top of the project's: one primary action, the action visible on the first screen at phone width, the headline matches `first-seconds`, every claim traces to `proof`.

- A breach comes back with its rule id and goes to the agent to fix.
- For localhost, the person's machine runs the same measure as a script in the plugin, as `bring-brand` does.
- Then a GitHub Action can run it on previews. Later, not in this plan.


### Comments

Decided 2026-11-04. No script in client repos. This replaces the dev script idea.

The extension already has what a script would have to build: a signed-in person (`crit_` key in `chrome.storage.local`), a project picker, `activeTab`, `scripting` and `captureVisibleTab`.

- **Flow:** the person presses the extension on a tab, picks "Comment", picks an element, writes. The note saves with a screenshot.
- **Where it works:** localhost, previews and live sites, with the same flow.
- **Injection:** on click only, through `activeTab` and `chrome.scripting`, the way `import.js` injects its collectors. Nothing runs on a page until the person asks.
- **Section:** the picker offers the outline's sections and preselects the one the element sits in. A comment on the hero stays on the hero when selectors change.
- **Picker:** a new file `extension/chrome/comment-pick.js`, framework-free, its UI in a shadow root. Keeps element, path, selected text and viewport.
- **Project:** the popup's picker, remembered per host in `chrome.storage.local`.
- **Write:** new `POST /api/ext/v1/comments`, into the same `addAreaComment`, signed `via: "Extension"`, with a probe in `tests/isolation/`.
- **Setup:** the agent's only step is to give the install link if the person wants to comment on pages. It edits nothing in the repo.

Prerequisite for anyone outside the team: publish in the Chrome Web Store (`extension/STORE.md`) and ship a Safari version. Today the install is a hand-loaded zip for Chrome that does not update itself. The repo has no Safari build yet. It needs a Safari Web Extension target, and `content.js`, `captureVisibleTab` and the key storage need a test there.

First check, before any picker work: confirm that `activeTab` plus `chrome.scripting` work on `http://localhost:3000` in the packed build. `build.mjs` removes the localhost entries from that build. Expected to work (guess, not run).

Rejected: a dev script (`@criterio/dev`). It needs a package, one snippet per stack, an origin list, a scoped token table, a connect page and CORS on a public endpoint, and it puts third-party code in client repos. Come back to it only if clients refuse to install an extension.

Comments need a Criterio account, for now. No guests.

**Data for comments.** Extend `AreaAbout` in `lib/area-comments.ts`:

```ts
| { page: { url: string; section?: string; selector: string; text?: string; viewport?: string; shot?: string; state: "open" | "resolved" } }
```

`"page"` joins `PARTS` and the database check. Thread, email and replies do not change. New tools: `list_comments` (open by default, filter by section) and `resolve_comment`, with one line on what changed. An agent resolves alone, because a comment changes no decision. Loose comments stay out of the file.

**What waits.** The `guide` read gains a server-written block: open proposals, open comments, open questions, last check.


### What waits

The `guide` read gains a server-written block: open proposals, open comments, open questions, last check.

### Promotion

`distill_learnings` turns repeated learnings into proposals, once real learnings exist. After the first release.

## Across the path

### Integration: one MCP, thin wrappers

| Step | What | Cost | When |
| --- | --- | --- | --- |
| 1 | Claude Code plugin: `.claude-plugin/` in the public repo with `.mcp.json`, the skills, and `/criterio:setup` | Small | Phase 8 |
| 2 | Same bundle for Codex and Cursor. Manifests differ, so a build script writes each | Small, unverified | Phase 8 |
| 3 | Anthropic connector directory | Review, privacy, test account | Phase 8 |
| 4 | ChatGPT app directory | Org verification, public domain, review | Phase 8 |

No per-provider tool. Directories come last. New tools in total: `start_setup`, `measure_site`, `run_pass`, `set_outline`, `check_landing`, `list_comments`, `resolve_comment`. That takes the connector from 10 to 17, and it is the reason to stop there.

### Tino

Decided 2026-11-04, then changed the same day: Tino is the favicon drawing, and during the setup the agent talks as Tino (`TINO_VOICE`), with no technical words. Saved words and client copy stay out of his voice.

- **Connector icon:** done. `serverInfo` serves `/app-icon-512.png`, which is Tino. Each client decides whether to show it.
- **In the chat:** the drawing below, generated from `app/icon.png` at 24 columns. `start_setup` tells the agent to print it once, verbatim, in a code block, at the start of the setup.
- **Generate, do not hand-copy:** a script writes the block from `app/icon.png`, so it follows the favicon if the favicon changes. The script must keep the visor's lower edge straight. The plain downsample leaves a gap in that row.
- **Test in phase 2:** a model can distort the block when it retypes it, and proportional fonts break it outside a code block. Check Claude Code, Claude and ChatGPT. If a client garbles it, drop it there. The icon stays.
- **Extension:** the page-comment control carries `TinoMark`.

```
            ▄
     █▄    ▄██
    ████▄  ████
    █████ █████
     ████████████▄▄
   ▄████████████████▄
  ███████████▀▀▀▀▀▀▀▀█
 ████████████▄▄▄▄▄▄▄▄██
 ██████████████████████
 ▀████████████████████▀
   ▀████████████████▀
```

**Motion.** Only the ears move. The visor stays still. Decided 2026-11-04, for the agent surfaces. It stops under reduced motion.

- **Chat text cannot move.** The block above stays still.
- **Chat clients:** an MCP App. `start_setup` gains a `ui://` resource with the favicon as inline SVG, ears in CSS. The client draws it in a sandboxed frame. A client without MCP Apps shows the tool's text and the static block. Sources say Claude and ChatGPT support it, Cursor is unclear. All are secondary, so read the spec at modelcontextprotocol.io first.
- **Agent's terminal:** static. An agent's shell output is captured, so frames may not reach the person (guess, test in Claude Code).
- **Person's terminal:** `proto/tino.mjs` moves the ears in repeated wiggles, 2 wiggles per loop for 3 loops, then restores the cursor. It prints still when output is not a terminal. Open: use it in `npx criterio`.

Rejected: an image in a tool or prompt result. It reaches the model and may not reach the person (guess).


### Trim to landing pages

- **Remove from `MD_SKILLS`:** `logo-svg`, `iso-figure`, `icons`. `microcopy` and `no-ai-slop` fold into `copy`.
- **Keep:** `fonts`, `color-tokens`, `grid`, `gsap`, `transitions`, `images`, `no-ui-slop`, `a11y`, `tailwind`, plus `bring-brand`.
- Delete their folders in `skills/`, their text in `lib/md-skills-more.ts`, their lines in `lib/area-skills.ts`, and update the marketing skills page. No users yet, so no migration.
- **Examples:** keep only landing pages.


### Pricing

Alberto agreed 2026-11-04. Confirm with Eric. Charge for shared memory, people and checks. Stop leading with AI actions. `lib/plans.ts`, `marketing-site/src/plans.ts` and the plan texts change together, or `tests/marketing-site-copy.test.ts` fails.

## Implementation

Each phase ends in a test on the real surface, and updates `docs/design-system/` and uses `registrar-decision`. Record the niche and the changes to earlier decisions first: `run_pass` changes 2026-10-06, and Result stays out as 2026-11-03 says.

**Phase 0. Baseline, no stop.**
Add a "no file" side to `eval:criterio`. Run 5 landing tasks with and without the file, and the team judges blind. Record the score. Build nothing on it. Needs an OpenRouter key and paid calls.

**Phase 1. The engine.** No new UI.
1. Trim skills and examples.
2. `lib/setup-core.ts`, with tests from a table of project states.
3. Question flags, answer source, new `answer_question` text.
4. `start_setup` as text, `next` on every write tool, "Start here" reads the state.
5. `measure_site`. Measure how long it takes inside each client first.
6. `run_pass`, and learnings in the passes.
Test: `check:mcp` walks steps 1 to 5, and stops and resumes at each one.

**Phase 2. Agent Build.**
1. Picks, `section` on learnings.
2. Outlines and `set_outline`.
3. The `copy` add-on.
4. The `bring-brand` changes, the repo line, the still Tino.
Test: all 7 steps from an empty account in Claude Code, Cursor, Codex, ChatGPT and Claude on the web. One hero is the fallback for a client that struggles with two.

**Phase 3. Website and client link.**
1. `ProjectStart` renders the state: Source, Questions, References.
2. The handoff screen.
3. `FirstSteps` and Tino read the state.
4. Editable answers. Delete `BriefPanel`.
5. The client link, the one email, `source: "client"`.
Test: start on the website, connect, finish in ChatGPT. Send the link to a real client.

**Phase 4. Check.** `check_landing`, the plugin's local measure, "What waits".
Test: finds the planted breach from `eval:criterio` on a live URL.

**Phase 5. Comments.** Anchor and agent tools, extension picker, ext route, Chrome Web Store, Safari.
Test: a client comments on a preview in Chrome and in Safari, and the agent fixes and resolves it.

**Phase 6. Moving ears.** `start_setup` gains the MCP App. Read the spec at modelcontextprotocol.io first. Other clients keep the still drawing.
Test: the ears move where MCP Apps work, and every other client shows the still block.

**Phase 7. Improve generation.** Reverse engineering of references and the rest of the core work on `criterio.md`.
Test: rerun phase 0 against the baseline.

**Gate.** The file wins at least 4 of 5 blind pairs, and the whole loop works on one real client. No strangers before this.

**Phase 8. Open the doors.** Plugin and wrappers, `ConnectDialog` leads with them, marketing site and `skills/README.md`, plans, directories.
Test: 3 strangers on different doors, with no help.

## Progress, 2026-11-04

Built on `feat/setup-engine`, not pushed, not deployed. 305 tests pass, production build passes. Phases 0 to 6 of the code are done, and phase 8's plugin. No real client has run any of it.

Changed from this spec while building:

- Answers are edited in `SetupQuestions`, in the wizard and from the System "..." menu, not in place in the file.
- "What waits" comes from `start_setup`, not from the `guide` read.
- The extension sends the heading of the section, not a picked outline section.
- The website has no separate Source step: "Bring in a brand" sits on the About step.
- `measure_site` always measures and stores nothing.
- Connector tools: 17, the limit this spec set.

Waiting for people or money: OpenRouter credit for round 4 and phase 7, plan figures, marketing copy, Chrome Web Store, Apple signing, deploy, the five-client test, directories, Codex and Cursor wrappers.

## Baseline result, 2026-11-04

Run `2026-11-04T12-36-21-888Z`, `anthropic/claude-sonnet-5.5`, one judge, $0.76. **The file won 1 of 5.**

| Task | File kind | Winner | Words, no file | Words, file | Brackets, file |
| --- | --- | --- | --- | --- | --- |
| multiverse | Finished | No file | 311 | 126 | 26 |
| zernio | Finished | No file | 365 | 66 | 0 |
| xabier | Finished | No file | 323 | 187 | 31 |
| criterio-landing | Generated | File | 294 | 320 | 0 |
| criterio-libreria | Generated | No file | 333 | 154 | 0 |

The file won only on the one page with full copy. The run cannot ask questions, and `design_with_criterio` says "do not skip a phase or fill a gap with a default", so with 22 open questions the agent left holes. This is a likely cause, not a proven one. The result measures the rule as much as taste.

### Experiment: what closes the gap

Run `2026-11-04T13-33-26-138Z`, Zernio and Xabier, 10 calls, $8.99, 52 minutes of model time. See "To decide" below for Alberto's verdict.

| Round | What changed | Cost, Xabier | Cost, Zernio |
| --- | --- | --- | --- |
| A | Reference pictures, real texts, brand photos, Sonnet at medium | $0.18 | $0.15 |
| B | A on Opus at high | $0.86 | $1.25 |
| C | B plus 3 rounds of seeing its own render | $3.58 | $5.08 |

### Third round, after the outline and the `copy` add-on

Run `2026-11-04T13-21-26-848Z`, with the goal shown and the question "which better serves its goal?", one judge, $0.74. **The file won 4 of 5.** Only criterio-libreria lost. Alberto's verdict on both sides: "a bit shitty". So the first question of the gate passes and the second fails.

Measured on the 10 pages: no `<img>` in any page, 3 to 6 KB of CSS, and webfonts on only some file pages. The run gives the agent text only, one shot, at medium effort. The real multiverse template took 5 days and 31 deliveries.

### Second round, after the rule change

Run `2026-11-04T12-43-58-702Z`, same model, same answers on both sides, one judge, $0.78. **The file won 3 of 5: both generated files, and 1 of 3 finished files.** The score is below the gate's 4 of 5, and pages had no empty-copy problem.

| Task | File kind | Winner |
| --- | --- | --- |
| multiverse | Finished | No file |
| zernio | Finished | File |
| xabier | Finished | No file |
| criterio-landing | Generated | File |
| criterio-libreria | Generated | File |

Round 1 may read low. Its frames could hide pages that use `localStorage`, a bug in the test page, fixed for round 2. Five pairs and one judge show a direction only.

Consequences of round 1:

- The agent must write real draft copy from what it knows, and mark only claims it cannot back. A page with no words is not a marked gap.
- Done: the prompt and "Start here" rule changed, on the branch `eval/baseline-no-file`, not committed. It moves into phase 1.
- Alberto on the two losses: the no-file pages were calmer and simpler, and their content was better structured. He finds both sides generic.
- So the file changes the look more than the structure. Test after phase 2: rerun with the outline and the `copy` add-on, on the same 5 tasks.
- "Both look generic" is the larger signal for Improve generation: winning the pair is not the same as a page with taste. The gate judges two things: which page better serves its goal, shown next to the pair, and whether the winner is distinct from a generic landing.

## What to measure

- Minutes from start to `criterio.md`, and to first hero, by door.
- Share of people who reach the file, and share who build a landing. The second tells if the niche works.
- Where people stop, by step. The state gives this at no extra cost.
- Client links sent and answered.
- Share of people with a second session within 7 days.
- Breaches found and fixed per landing.

Clicks and installs are context only.

## Risks

- A new brand with no references gets a weak file. The one line from the agent is the only guard.
- The first release is wide: 5 clients, website, client link, Check, Comments, Safari, MCP App. This is the main schedule risk.
- The client link is the first thing with no account. It needs a rate limit, revocation and an isolation probe.
- `measure_site` and `run_pass` can exceed a client's tool time limit (guess). Fall back to a job and a `start_setup` poll.
- `measure_site` and `check_landing` open arbitrary URLs. They need the egress proxy, a rate limit and an isolation probe.
- A wrong read answer. The one list is the guard.
- Safari may not match Chrome on injection and capture.
- MCP Apps support comes from secondary sources. Read the spec before phase 6.
- A plugin runs as the person. Ship no hooks.

## Still open

- Eric confirms the pricing direction. Plan figures are not set.
- The gate's 4 of 5 is a proposal.
- `ProjectStart` keeps a place on the website. Its final form follows steps 2 to 4.
- Order of Check and Comments before Improve generation, proposed so the gate tests the whole loop.
- `npx criterio`: skip at first.
