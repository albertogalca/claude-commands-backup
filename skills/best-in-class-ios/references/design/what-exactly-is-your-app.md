# What, Exactly, Is Your App?

> Book 2, Design, pp. 398-415. Use when: starting a new app or major version, scoping v1, writing a mission statement, deciding what to build now, later or never.

## Core idea
The hardest part of design is the beginning, and it does not start in Figma. Answer three questions first (30-60 minutes, no analysis paralysis): what problem does the app solve, who is it for, what is the smallest version. The answers become a short mission statement that benchmarks every later decision. Ambiguity is the number-one enemy of great iOS design.

## Guidance
### The three questions
1. What problem is this app trying to solve?
2. Who is it for (who is most likely to use it)?
3. What does the smallest version look like?
Do not worry about edge cases yet; design surfaces the hard questions organically and stopping momentum early can kill a project.

### Mission statement
- Templates: "(App Name) is a (category) that does (problem it solves)", "(App Name) (problem) for (audience)", or the minimal "(App Name) (value add)".
- One sentence; if longer, narrow it. It does not have to be grand.
- Example narrowing: "MiniStocks is a way to view three stocks at once with the ability to view their historical data for traders who only care about certain companies" becomes "MiniStocks is a stocks ticker built for quick, short-burst viewing of three stocks." Historical data is a child feature of quick viewing, so it drops out of the statement (not out of the app).
- Use the parent-child method when torn between two ideas: the one the other depends on is the core.
- Uses: benchmark features ("does X help us do the statement?"), reset your frame of mind, know what to cut or keep, onboard collaborators, elevator pitch for promotion.
- Two competing ideas is a crowd; cut or demote one to a complementary feature. It can evolve later, but start with a North Star.
- Warning from Spend Stack: it was a finance app, shopping list and expense calculator at once, so users told the author what the app was after launch.

### Who is it for
- Niche or general? "Everyone" usually means you have not looked closely. Even a large audience has overlaps to optimize for.
- Narrow as much as you can, leaving wiggle room for people just above or below. Knowing the audience tells you what not to pursue.
- Same mission, different audience means different execution (novices get education and lower density; established traders get higher density; experts get power features).

### Narrow to the smallest shippable version
Sort features into three buckets from the mission statement: do now, might do later, will not do at all. The "now" bucket: one major feature, a few supporting ones, and one "nice to have" polish item (e.g. a custom transition).
- Shipping 1.0 means leaving features out, not leaving design considerations on the chopping block.
- People delete apps they do not enjoy visually quickly, but tolerate missing features. The inverse is not true. Slow, web-view-heavy or off-looking apps get deleted.
- Do a few things well. Version one should be rock solid in accessibility, design sensibility and UX. Sacrifice features first, never quality. What delays 1.0 is shipping many features, not building quality.
- The author keeps a short now/later/never document to avoid development hell.

### Bonus questions
- How can it be set apart? "An app like this exists but I can do it better" is a valid motive; market saturation should not kill a project, but execution must make up for lack of originality.
- Is it on iPad? Nearly always yes; AutoLayout, SwiftUI and UIKit make it easier than ever. If not in v1, ship it shortly after.
- Who do I look up to? Pick "North Star apps", keep them on your home screen, return to them when stuck.

## Pitfalls
- Starting in design tools before answering the questions.
- Mission statements that are long, or contain two core ideas.
- Believing the app is "for everyone".
- Cutting quality instead of features to ship.
- Spending days comparing API/data providers; time-box the decision, take a compromise and move on.

## Checklist
- [ ] A one-sentence mission statement exists and is short enough to glance at.
- [ ] The target audience is named, even loosely.
- [ ] Features are sorted into now / later / never against the mission statement.
- [ ] v1 scope is small enough that accessibility and design polish fit in the schedule.
- [ ] An iPad plan exists (v1 or shortly after).
- [ ] A few North Star reference apps are chosen.
