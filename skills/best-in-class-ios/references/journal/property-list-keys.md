# Property List Keys

> Journal, pp. 1430-1435. Use when: editing Info.plist, picking less-known keys, per-device/platform keys, or declaring encryption exemption.

## Core idea
Property list keys are key-value metadata (XML dictionary under the hood) that iOS frameworks read at runtime. Missing keys can crash (e.g. hardware access without a usage description). Newer SwiftUI templates may hide Info.plist until you add something like a privacy key. You can use separate plists per debug/release via build settings paths.

## Guidance
- Open your Info.plist in Xcode, click plus: a dropdown shows hundreds of human-readable names for the actual keys.
- Per-platform and per-device keys use the syntax `key-<platform>~<device>`; platforms `iphoneos`, `macos`; devices `iphone`, `ipad`. Example: `UISupportedInterfaceOrientations~ipad` with `UIInterfaceOrientationPortrait` (the author calls portrait-only iPad a bad idea).

## APIs and code (keys)
- `CoreSpotlightContinuation` (Boolean): app handles searches continuing from Spotlight.
- `INAlternativeAppNames` (Array): other names Siri recognizes your app by.
- `UIViewControllerBasedStatusBarAppearance` (Boolean): whether the view controller determines status bar style.
- `UIWhitePointAdaptivityStyle` (String): `UIWhitePointAdaptivityStyleStandard`, `...Reading`, `...Photo`, `...Video`, `...Game`. Tunes True Tone behavior.
- `LSSupportsOpeningDocumentsInPlace` (Boolean): handle the original file instead of a copy.
- `CFBundleDisplayName` (String): name on Home Screen, recognized by Siri.
- `CFBundleIdentifier` (String): bundle identifier.
- `CFBundleShortVersionString` (String): current version, useful for a Settings screen or debug files.
- `NSExtensionActivationRule` (Dictionary): rules for when your extension appears in the share sheet.
- `NSExtensionPrincipalClass` (String): view controller class the extension presents (replace template default).
- `UIDocumentPickerModes` (Array of String): `UIDocumentPickerModeImport`, `...Open`, `...ExportToService`, `...MoveToService`.
- `NSExtensionJavaScriptPreprocessingFile` (String): JS file for a Share extension.
- `ITSAppUsesNonExemptEncryption` (Boolean): set NO to skip the App Store Connect encryption prompt (when the app uses no non-exempt encryption).

## Pitfalls
- Missing usage-description or capability keys crash on access.
- Mixing platform/device suffix syntax incorrectly.

## Checklist
- [ ] Every privacy/hardware API has its usage-description key.
- [ ] `ITSAppUsesNonExemptEncryption` set correctly.
- [ ] Per-device keys use `key~ipad` / `key~iphone` form where needed.
- [ ] Share extensions declare `NSExtensionActivationRule` intentionally.
- [ ] Display name and version keys correct.
