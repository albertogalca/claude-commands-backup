# Environment Variables and Launch Arguments

> Journal, pp. 1422-1430. Use when: adding debug flags, forcing pro/demo data, testing long strings or other languages, or choosing between launch arguments and environment variables in Xcode schemes.

## Core idea
Xcode schemes can run the same app under different conditions. Launch arguments and environment variables, set in Edit Scheme > Run > Arguments, let you change behavior (double string length, force a language, unlock paid features) without touching code. They live in the scheme, so they cannot leak into production.

## Guidance
- Launch arguments: no key-value pair UI, start with a dash, `-Name value` (a few take no value). They override or add values in `UserDefaults` for the process lifetime only. Read with `UserDefaults.standard` using the name without the dash.
- Environment variables: real key-value pairs, any name, strongly typed `[String:String]` via `ProcessInfo.processInfo.environment`. Not SwiftUI's `@Environment`; same name, different thing.
- Author's rule: use environment variables for things you reach into during execution (e.g. force pro); launch arguments for things checked at launch, or Apple-supplied ones that act on their own.
- Uses for launch args: debug flags (IAP flows, feature gating), profiling toggles, flow tests (flag to jump straight to a deep screen with relevant data).
- Wrap env vars in a tiny config struct instead of scattering string lookups. The author's keys: `SHOULD_FORCE_PLUS`, `SHOLD_CREATE_DEMO_DATA` (sic), `SHOULD_CREATE_DEMO_TEAM`, each compared to "1".
- Apple's launch args and env vars are often undocumented and found by reading API docs. Dump all defaults to see what is active.

## APIs and code (commands and keys)

Useful launch arguments:
- `-NSDoubleLocalizedString YES`: repeats every localized string, to test long text (German, etc.).
- `-NSShowNonLocalizedStrings YES`: capitalizes strings that are not localized.
- `-AppleLanguages (es)`: switch language without Settings.
- `-UIFocusLoopDebuggerEnabled YES`: overlay showing which view has focus.
- `-UITraitCollectionChangeLoggingEnabled YES`: logs trait collection changes with details.
- Custom example: `-EnablePro YES`, read via `UserDefaults.standard["EnablePro"]` (as in the book; typically `string(forKey:)`/`bool(forKey:)`).

Dump active defaults:
```swift
let defaults = UserDefaults.standard.dictionaryRepresentation()
for key in defaults.keys { print("-- \(key): \(String(describing: defaults[key]))") }
```

Environment variables:
```swift
let flags: [String: String] = ProcessInfo.processInfo.environment
func checkIsPro() -> Bool {
    if let flag = ProcessInfo.processInfo.environment["ForcePro"], flag == "true" { return true }
    return userManager.entitlements.contains("pro")
}
```
Apple-supplied environment variables mentioned:
- `NSZombieEnabled` = `YES`: finds objects accessed after release.
- `LIBDISPATCH_COOPERATIVE_POOL_STRICT` = `1`: detects unsafe blocking primitives.
- `_XCAppClipURL` = a URL: passes the URL to an App Clip.
- `CI_PRINT_TREE` = graph/output/options: visualizes Core Image graphs.
- `TZ` = `UTC` as an example of name/value (time zone).
Metal has many more debug variables.

Where: Xcode > target > Edit Scheme... > Run > Arguments (Arguments Passed On Launch, Environment Variables).

## Pitfalls
- Confusing SwiftUI `@Environment` with process environment variables.
- Forgetting the leading dash on launch arguments or the space before the value.
- Forgetting flags are per-scheme; they only apply when running that scheme.

## Checklist
- [ ] Debug flags (force pro, demo data) live in scheme env vars, wrapped in one config type.
- [ ] Long-string and language testing done with `-NSDoubleLocalizedString YES` and `-AppleLanguages (xx)`.
- [ ] Launch arguments written as `-Name value`.
- [ ] No debug flag behavior reachable in release builds without the scheme.
- [ ] Undocumented Apple flags noted for the team.
