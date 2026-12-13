# Leveraging Schemes

> Journal, pp. 1448-1453. Use when: configuring Xcode build schemes (Run args, diagnostics, test plans, profiling defaults, archive/analyze configs).

## Core idea
A scheme saves tedious work: language testing, launch arguments, build configuration, diagnostics, profiling defaults. A new project gets one scheme; each new target (e.g. a widget extension) gets its own; a scheme can manage several targets.

## Guidance
Six tabs:
- Build: build order can be parallel or manual dependency order. Prefer parallelize (manual order can slow builds and is deprecated). "Find Implicit Dependencies" is on by default; helps scheduling and speed.
- Run: pre/post actions; launch arguments and environment variables; Info section picks LLDB init files and build configuration (Debug/Release; e.g. release config to receive real APNS pushes); Diagnostics (Main Thread Checker, memory tools, Address Sanitizer). Diagnostics hurt build time and LLDB, so turn them off when finished.
- Test: its own target; build configuration and test plan.
- Profile (Product > Profile): pick a default Instruments template (the author sets Time Profiler); arguments and Options (state restoration, working directory).
- Analyze (Product > Analyze): one option, build configuration. Finds logic errors, Objective-C bugs, security issues.
- Archive: build configuration, archive name, reveal in Organizer. Used for every App Store submission.
Uses: big orgs make per-purpose schemes; indies make schemes per store (macOS App Store vs direct download); the author mainly sends launch arguments and sets simulator language. Cross-reference: Environment Variables and Launch Arguments.

## Checklist
- [ ] Parallel build order on.
- [ ] Diagnostics (sanitizers) off for regular runs.
- [ ] Separate schemes for languages, stores, or config needs.
- [ ] Profile scheme preset to the template you use most.
- [ ] Release config used when testing APNS pushes.
