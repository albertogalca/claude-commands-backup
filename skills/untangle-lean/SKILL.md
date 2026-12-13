---
name: untangle-lean
description: Untangle a whole codebase so agents read less per change, break less without noticing, and debug faster. Same method as untangle-codebase, run on a token budget (fresh contexts per phase, one fix per agent, Sonnet for read-only work).
disable-model-invocation: true
argument-hint: "[optional area or concern to focus on]"
---

Refactor this codebase so that pieces that change together live together, pieces that change for different reasons aren't tied, and everything depends on what changes less. Finish it, within the run rules below.

The last full run of untangle-codebase (Cozy, 2026-11) spent about 1.04B tokens. 47% went to 8 long lanes that edited code (up to 280 turns and 554k context each), 24% to a main session that never compacted, and about 150M to tool and skill schemas that each `general-purpose` subagent loaded on every turn. These rules remove those three costs.

## Run rules

1. **Each phase ends in a fresh context.** The decision log (`docs/untangle-<yyyy-mm>.md` in the repo) holds everything between phases. At the end of phases 2, 3 and 4, and after each wave of fixes, bring the log up to date, then tell the user to run `/compact`, or to start a new session with `/untangle-lean continue`. On `continue`, read only the log and pick up at the first unfinished step.
2. **Subagents:**
   - Read-only work (surveys, summaries, checks): `untangle-scout` (Sonnet, read-only tools, 60 turns).
   - Code changes: `untangle-fixer` (Opus, file tools only, 70 turns), one fix from the log per agent, in its own worktree.
   - Never `general-purpose` or `fork`: they load every MCP schema and the skill list on every turn.
   - Never Fable in a subagent.
3. **One fix per fixer.** A fix too big for 70 turns gets split in the log first. When a fixer hits its budget, it leaves a handoff file. A new fixer continues from that file; don't resume the old one, because its context is already full.
4. **Edits stay small.** Fixers change existing files with Edit, never by rewriting them whole. Long files are read by line range.
5. **The main session orchestrates and nothing else.** It reads subagent reports, which are capped at 25 lines, and the log. It never reads findings files whole: it greps them for the fix it is planning. It never runs simulators, browsers or screenshot tools. A UI check is a scout's job, and the scout returns a pass/fail verdict.
6. **Checking is capped.** At most 2 rounds of checks (step 5). Round 2 re-checks only the areas where round 1 found something. Stop when a round finds nothing at risk ≥ med with size ≥ M.
7. **Command output stays short.** Run tests in quiet mode or through `tail -20`. Rerun only the failing file on a failure.

## 0. Skeleton and evidence (required, before anything else)

Script these into `<scratchpad>/untangle/`, once:

- `skeleton.txt`: every source file with its exports, signatures and imports, without function bodies. The whole codebase has to fit in about 30k tokens. If it doesn't, write one skeleton per top-level area.
- `deps.mjs`: shows importers, a file's imports, fan-in, and cycles. Rerun it as you go.
- `churn.txt` and `cochange.txt` from `git log`: how often each file changes, and which files change together.

Every scout reads the skeleton first and opens full source only for the files its findings depend on.

## 1. Ask

Besides untangling the codebase, there are two other things you may do:

| Addition | What it does |
| --- | --- |
| **Comments** | Remove comments that only restate the code. |
| **Tests** | Remove tests that wouldn't catch a real bug, and fix the ones that fail without one. |

List these, with their exact descriptions, for the user and ask which ones to do. Then do only those.

## 2. List every problem

Don't change anything yet. Split the codebase into 5–8 areas using the skeleton and co-change data. Give each area to one `untangle-scout` with a shared brief (template below). Run them in parallel.

Each scout asks one thing: **should these pieces change together?** It writes down every place the code gets the answer wrong. There are only three ways to get it wrong.

**Hidden links:** pieces that must change together, where the code doesn't show it.

- Copies of logic or values: change one and the others must change too, but nothing says so.
- A module that reads a global or file set by another module: change that module and this one breaks, but nothing shows it.
- A feature split across folders by layer, or related code in different folders: one change needs all of them, but the layout hides that.
- A call order or convention callers just have to know: change it and callers break, but nothing warns them.

**Needless links:** pieces tied together that change for different reasons.

- Callers that depend on internals.
- Stable code that imports something more volatile.
- A general function with a parameter only one workflow understands.
- A shallow module: its interface changes whenever its internals do.

**Surplus:** pieces with no reason of their own to change.

- Pass-through wrappers.
- Extension points and config for things that never vary.
- Dead code.

**Special cases:** code that exists for one situation instead of following from how the system works. An `if` for one value, a parameter for a specific caller, a swallowed exception, a retry or sleep, a disabled test. Each one is a requirement the design never accounted for, so use them to work out what the system needs to be.

Then end the phase (run rule 1).

## 3. Redesign from first principles

In a fresh context, read the scouts' short reports and grep their findings files. Work out the fixes as if the system had known today's requirements from the start. Look for the one fix behind several problems. Don't fix special cases one by one.

Ask the same thing of every fix: pieces that change together end up together, pieces that don't aren't tied, and everything depends on what changes less.

Write each fix above the problems it solves, as in the [decision log example](#decision-log-example). Give each fix an id, a risk (low/med/high) and a size. A fix bigger than one fixer can do in 70 turns gets split into steps that each pass the checks on their own. Order the fixes so that ones touching the same files run in sequence, and the rest in parallel waves of at most 4.

Then end the phase.

## 4. Fix everything on the list

One `untangle-fixer` per fix, in waves (template below). After each wave, merge the branches, run the full checks once, mark the fixes done in the log, and end the phase.

Remove the special cases the redesign makes unnecessary, and keep the ones the system still needs. Don't go looking for bugs separately.

If the user chose Comments, fixers drop restating comments in the code they move. A last fixer then sweeps the files the scouts named:

- Comments that restate the implementation go, even when phrased as a why.
- Comments about something outside the code (`// the proxy drops websockets, so we poll`) stay.
- Comments that explain a workaround go when the redesign removes the problem behind it.

If the user chose Tests, do this last, because tests are your regression safety net:

- Tests that repeat the implementation: remove.
- Tests tied to internals: rewrite them against behavior.
- Tests that can't fail: remove.

## 5. Check (at most 2 rounds)

Scouts check the areas that changed, with the check brief, and report only items worth fixing that the log doesn't already list. Fixes found go through steps 3–4 again, inside the round cap.

You're done when:

- As few special cases as possible are left.
- A typical change lands in one place.
- Every import is reasonable, and nothing imports anything more volatile than itself (`deps.mjs cycles` is empty).
- A check round finds nothing at risk ≥ med with size ≥ M.
- Intended behavior is the same as at the start, apart from bugs the refactor fixed. The full test suite is green, and any UI check was run by a scout.

## Brief templates

Write each brief to `<scratchpad>/untangle/` once and pass its path. Don't paste it into every prompt.

**Survey brief:** repo and branch, read-only. A 3-line summary of the product. The categories above. The paths to the skeleton, `deps.mjs`, churn and co-change. The findings format: Fixes with risk and size, each with `path:line` problems under it; unfixed problems with a reason; special cases marked needed (why) or removable by fix X; comment and test cleanup targets if the user chose them. Where to write the findings file. Reply at most 25 lines.

**Fix brief:** the worktree setup (symlink `node_modules` if needed). The fix id and the log path. The rules: behavior-preserving; migrate every caller, then delete the old code (no shims); each bug fix is its own commit with a test that fails before and passes after. The checks to run before each commit (typecheck, the tests for touched files, lint on changed files). The commit format. Where the handoff file goes. Reply at most 20 lines.

**Check brief:** read-only. Read the log first and don't re-report what it lists. Only items worth fixing, with `path:line`, the fix in one sentence, risk and size. "This area is clean" is a valid result. Reply at most 25 lines.

<a id="decision-log-example"></a>**Decision log example**

The list of problems:

```md
- `ui/LogoutDialog.tsx:30` waits 100ms after closing and hopes the message input can take focus by then.
- `ui/Toolbar.tsx:40` and `ui/Menu.tsx:22` call the same actions, each with its own check for when they're disabled.
- `checkout/submit.ts:9` depends directly on `payments/stripe.ts`.
- `ui/SettingsDialog.tsx:61` sets a global `skipRefocus` flag to stop the logout dialog it opens from sending focus to the message input.
- `refunds/refund.ts:22` wraps every Stripe call in `if (order.provider === "paypal")`.
```

Then with the fixes:

```md
- F1 [risk: low] [size: S] Make the general `Dialog` give focus back to whatever had it before it opened, so the wait and the flag can both go.
  - `ui/LogoutDialog.tsx:30` waits 100ms after closing and hopes the message input can take focus by then.
  - `ui/SettingsDialog.tsx:61` sets a global `skipRefocus` flag to stop the logout dialog it opens from sending focus to the message input.
- F2 [risk: med] [size: M] Define a `PaymentProvider` interface that Stripe and PayPal both implement, so checkout and refunds no longer know which one they're using.
  - `checkout/submit.ts:9` depends directly on `payments/stripe.ts`.
  - `refunds/refund.ts:22` wraps every Stripe call in `if (order.provider === "paypal")`.
```
