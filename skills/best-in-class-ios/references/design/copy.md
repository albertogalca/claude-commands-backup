# Copy

> Book 2, Design, pp. 541-550. Use when: writing alerts, errors, button labels, explanations, or formatting dates, currency and plurals in an app.

## Core idea
Copy is a design discipline and mistakes stand out. Write for your audience, avoid developer talk, keep it short, and format data (dates, money, plurals) correctly.

## Guidance
### Who you build for
- Tie copy to your voice and audience: bug messages differ for a grocery list app vs a developer tool. Unsure of the audience? Assume a general one and be direct, polite and simple.
- Developers must fight talking like programmers: no jargon (unless the audience is developers, and even then carefully), no raw error text, no leftover "TODO fix X" notes.

### Actionable text
- Pair interactive elements with verbs; if context is unclear use verb-noun ("Create a Message", "Delete Message" rather than "Create", "Delete"). Short and scannable, but explanatory enough.

### Length
- First drafts are too long. For technical consequences (e.g. clearing cache), explain in one or two sentences why the user would do it; people will not read paragraphs, yet must understand a consequential button.

### Dates
- Use friendly words ("Today", "Tomorrow", "Yesterday") when picking or displaying dates. Include time when tied to an event (Calendar); over large spans, day-of-week and date matter more than time. Watch time zones; check that the output would make sense to you as the user.

### Currency and numbers
- iOS formatter styles for 12.21: none (12), decimal (12.21), currency ($12.21, localized), percent (1,221%), scientific, spell out (twelve point two one), ordinal (12th), ISO code (USD 12.21), plural (12.21 US dollars), accounting.
- Decide rounding, symbol and granularity by context. Money is high stakes ($1.2 vs $1.2k).

### Plurals
- Pluralize correctly ("Close Tab" vs "Close 2 Tabs", "One Minute Remaining"). Do not show "One Minutes Remaining".

## APIs and code
`NumberFormatter` (`numberStyle`: `.none`, `.decimal`, `.currency`, `.percent`, `.scientific`, `.spellOut`, `.ordinal`, `.currencyISOCode`, `.currencyPlural`, `.currencyAccounting`), `DateFormatter`, `RelativeDateTimeFormatter`; stringsdict or String Catalog plural variations.

Note: the book lists the style names without code; the enum names above are the standard `NumberFormatter.Style` cases.

## Pitfalls
- Programmer-speak in user messages; surfacing raw errors.
- Walls of text for technical consequences.
- Singular/plural mismatch.
- Locale-blind money or date formatting.

## Checklist
- [ ] Copy matches the app's voice and audience.
- [ ] No jargon or raw error strings.
- [ ] Buttons use verbs (verb-noun where ambiguous).
- [ ] Explanations are 1-2 sentences.
- [ ] Dates use friendly words and the right granularity; currency uses localized formatters.
- [ ] Plurals handled everywhere, including countdowns.
