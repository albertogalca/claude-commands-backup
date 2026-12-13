# simctl

> Journal, pp. 1435-1440. Use when: scripting the iOS Simulator from Terminal: recording video, screenshots, opening URLs, installing/launching apps, erasing, diagnosing.

## Core idea
`simctl` (part of `xcrun`, since Xcode 6) is a CLI to control the simulator: device bookkeeping and quick time-savers. Mac apps that augment the simulator call it under the hood.

## Guidance
- Check which Xcode is active: `xcode-select --print-path` (beta shows `Xcode-Beta`). Switch with `xcode-select -switch <path>/Xcode.app`.
- Every subcommand takes a device parameter: a UDID, or `booted` (the booted device; if several are running, it picks one).
- `xcrun simctl diagnose` creates a detailed log dump (system logs, simulator logs, device and environment plists). It contains personal data (accounts, Apple ID, email, file paths, IPs, installed apps), so keep it local.

## APIs and code (commands)
```
xcrun simctl list                                  # devices, types, availability, runtimes, UDIDs
xcrun simctl io booted recordVideo <file>.<ext>    # .mov .h264 .mp4 .fmp4; stop with CTRL+C
xcrun simctl io booted screenshot <file>.png       # .png .tiff .bmp .gif .jpeg (CMD+S in simulator gives png)
xcrun simctl io <UDID> screenshot screen.png
xcrun simctl diagnose
xcrun simctl openurl booted https://www.bestinclassiosapp.com/
xcrun simctl openurl booted sms:                    # open another app via its scheme
xcrun simctl openurl booted sms:1-417-323-2345      # with parameters
xcrun simctl addmedia booted <path(s)>
xcrun simctl getenv booted <variable name>
xcrun simctl icloudsync booted
xcrun simctl erase booted                           # reset content and settings
xcrun simctl install booted <path to app>
xcrun simctl launch booted <bundle ID>
```
`recordVideo` can target a URL to pipe video over a server socket.

## Pitfalls
- Sharing the `diagnose` dump: it contains private info.
- Multiple booted devices: `booted` picks arbitrarily; use the UDID.

## Checklist
- [ ] Right Xcode selected via `xcode-select`.
- [ ] Device parameter explicit when more than one simulator is running.
- [ ] URL schemes and deep links tested with `openurl`.
- [ ] Diagnose logs stored privately.
