# Reacting to Low Power Mode

> Book 4, iOS Technologies and Frameworks, pp. 1140-1149. Use when: adapting animations, networking, sync or effects to Low Power Mode and thermal state.

## Core idea
Low Power Mode (iOS 9; iPadOS 15 and macOS Monterey later) cuts anything that drains battery. Your app should do its part: when it is on, pause or reduce your own expensive work. Read state through `ProcessInfo` and wrap it in one observable object that works in UIKit and SwiftUI.

## Guidance
- What the system does in LPM: reduced CPU/GPU, paused discretionary and background activity (including networking), reduced brightness, shorter auto-lock, Mail fetch/motion effects/animated wallpapers disabled, ProMotion refresh limited, 5G limited on iPhone 12 models.
- Match it in your app: skip expensive animations; replace vibrancy/blur with opaque colors; pause background networking/chatter; turn off non-critical location services; disable non-critical syncing and automatic backups; prefer cache updates over aggressive fetches.
- Do not read the flag once; the state changes at runtime (user toggles Control Center; iOS turns LPM off at 80 percent charge). Observe the notification.
- Centralize in one class vending `ProcessInfo` values (LPM, thermal state) so both UIKit and SwiftUI plug in; SwiftUI has no environment value for it.
- Thermal state is a close cousin: `.nominal`, `.fair`, `.serious`, `.critical`; at serious/critical pause expensive work. Always include `@unknown default`.

## APIs and code
```swift
let on = ProcessInfo.processInfo.isLowPowerModeEnabled

final class ProcessUtil: ObservableObject {
    @Published private(set) var lowPowerModeOn = false
    @Published private(set) var thermalState: ProcessInfo.ThermalState = .nominal
    let info = ProcessInfo.processInfo
    private var subs: [AnyCancellable] = []
    init() {
        lowPowerModeOn = info.isLowPowerModeEnabled
        NotificationCenter.default.publisher(for: .NSProcessInfoPowerStateDidChange)
            .sink { [weak self] _ in self?.lowPowerModeOn = ProcessInfo.processInfo.isLowPowerModeEnabled }
            .store(in: &subs)
        NotificationCenter.default.publisher(for: ProcessInfo.thermalStateDidChangeNotification)
            .sink { [weak self] _ in self?.thermalState = ProcessInfo.processInfo.thermalState }
            .store(in: &subs)
    }
}
```
SwiftUI reaction: `.onReceive(processUtil.lowPowerModeChanged) { _ in ... }`.
Other: `ProcessInfo` also offers `hostName`, environment and arguments. Debug sudden termination in LLDB: `p (long)[[NSClassFromString(@"NSProcessInfo") processInfo] _suddenTerminationDisablingCount]` (private API, debugging only).

## Pitfalls
- Checking LPM once in `viewDidLoad`/`onAppear` and never updating.
- Reaching into the notification center from every view (word salad); abstract it.
- Ignoring that LPM can end automatically.

## Checklist
- [ ] Initial state read and notification observed.
- [ ] A single shared observable wraps LPM and thermal state.
- [ ] Heavy animations, blur/vibrancy, background network, location, sync and backups reduced under LPM.
- [ ] Thermal `.serious`/`.critical` also reduces work.
- [ ] Normal behavior resumes when LPM turns off.
