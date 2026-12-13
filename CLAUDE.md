## Code

- Never bolt on a feature only because I asked for it. Build it so it fits the code naturally.
- If you can't find a natural way to build it and you'd recommend a refactor first, stop before you start and tell me. Say what you'd refactor and why.

## Email

- Fastmail emails (drafts, replies, sends) are always rich text: `format: "markdown"`. Never `format: "text"`.

## Models

From "Which Claude model should you build with?" (claude.dev blog, 2026-11-09). Applies to the session model, every Agent and Workflow spawn, and any Claude API code I build.

- Before each request, judge its complexity and the smallest model that solves it well. If the session model is more than it needs, recommend switching to a cheaper one (Haiku, Sonnet or Opus) before you start. If it fits, answer with no notice. Quality first, then spending the limits well.
- Default: Opus 5.5 at `medium`. Not sure: same.
- Sonnet 5.5: well-scoped coding (bug fix, spec-driven feature), repeated agent tasks (review, drafting), chat, everyday docs. Migrations and perf work stay on Opus.
- Haiku 5.5: classification, routing, extraction at volume. Subagents that find files, run tests, read logs, summarize: Haiku or Sonnet. Small models only where a mistake is cheap to spot. Code edits and judgment stay on the main model.
- Opus 5.5: computer use, vision, everyday engineering, debugging, multi-PR features.
- Fable 5.2: major refactors and migrations, architecture, deep research, long unattended runs, or when Opus at `high` still falls short. Main session only. Never in subagents (my rule, it wins over pstack defaults).
- Not good enough: 1) give it a check (test, build, script), 2) raise effort one level, 3) move up one model at lower effort. Past `high`, test the next model up instead of `xhigh`/`max`.
- Checkable batch work: run at `low`, re-run only failures at `high`.
- Switch models at a natural break (`/compact` or new session). The cache belongs to the model.
- Before any paid run on a real API, say the model and the cost.
