# Security and Privacy

> Book 4, iOS Technologies and Frameworks, pp. 1257-1275. Use when: asking for permissions, storing credentials, adding Face ID/Touch ID locks, adding analytics or third-party SDKs, or reviewing an app's data handling.

## Core idea
Security and privacy are a mindset plus the right APIs, not one framework. Apple's stance: if you use data, people should know about it and control how much they share (see iOS 14.5 tracking prompt, App Store privacy "nutrition labels"). Treat all user data as data to protect, take only what you need, and always ask.

## Guidance

### Apple's four privacy pillars (adopt them)
1. Data minimization: ask for and take only what you need, only after permission.
2. On-device processing: do not send to a server what you can compute locally (Photos face recognition is the example).
3. Transparency and control: make what you track completely obvious and let people change it.
4. Security protections: avoid careless leaks, use the correct APIs.

### Permissions
- Opt-in is required for personal data (location, health, finance, contacts), user-generated content (mail, messages, calendar, Apple Music, HomeKit, photos, audio, video), protected resources (Bluetooth, local network, Wi-Fi, home automation), device capabilities (camera, mic), visionOS Full Space/ARKit data, and the advertising identifier.
- Permissions can be revoked anytime in Settings > Privacy and Security. Check authorization state before every read or write, not just once. All frameworks follow the same pattern: check state, prompt with a reason, re-check on each access.
- Prompt in context, never as a launch-time wall. Copy examples: "We've lost access to read your caffeine data." / "We'll need access to your caffeine data stored on your device. We don't send this data anywhere."
- For one-time location, use `CLLocationButton` (UIKit) / `LocationButton` (SwiftUI).
- CloudKit (iOS 15+) can encrypt and manage keys for primitive data types.

### Tracking
- Always ask, state what you collect, provide a human-readable privacy policy, and an easy opt-out.
- Put a clear tracking settings screen in the app: what is tracked, per-field disabling, and a master off switch. Also offer data export.
- Ask whether you need the email at all, or a generated identifier would do.

### Third-party code
Audit every SDK, especially analytics: data hoarding and privacy conflict. Advocate for less tracking internally and question assumptions.

### Biometric auth UX
- Prefer a button to start authentication, especially for Face ID: an automatic scan removes the user's agency (unlike Touch ID, which needs a conscious finger press).
- Blur sensitive content (e.g. `.thinMaterial` overlay) until authenticated, and re-apply the blur when the app is backgrounded so it does not show in the app switcher.
- Which method runs (Touch ID, Face ID, Optic ID, passcode) is decided by the system.

## APIs and code

Text content types so Hide My Email, Mail Privacy Protection, Password AutoFill etc. work:
```swift
TextField("Email", text: $email).textContentType(.emailAddress)   // SwiftUI
tf.textContentType = .emailAddress                                // UIKit
```
(See the "Text that Works" chapter.)

Keychain (encrypted local store for passwords, keys, certificates, identifiers):
```swift
let item: [String: Any] = [kSecClass as String: kSecClassInternetPassword,
                           kSecAttrServer as String: "www.example.com",
                           kSecAttrAccount as String: name,
                           kSecValueData as String: passwordData]
let status = SecItemAdd(item as CFDictionary, nil)
guard status == errSecSuccess else { throw KeychainAdditionError.osError(status: status) }
```

Local Authentication:
```swift
import LocalAuthentication
let context = LAContext()
var error: NSError?
guard context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error) else { return false }
do {
    try await context.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: "View your recent transactions.")
    return true
} catch { return false }
```
Info.plist: `NSFaceIDUsageDescription` with a plain reason ("We'll use Face ID to view your transactions."). `.deviceOwnerAuthentication` falls back to passcode (the simulator shows a password prompt); `.deviceOwnerAuthenticationWithBiometrics` is biometrics only.

Authorization-check pattern (HealthKit example): wrap `requestAuthorization` in its own async function returning Bool; before each fetch call `health.authorizationStatus(for:)` and bail out unless it is `.sharingAuthorized`. Note the book uses this in an example; authorization status for read access is not exposed by HealthKit, so treat it as the book's illustration of the pattern.

## Pitfalls
- Assuming a past grant still holds.
- Prompting for permission immediately at launch with no explanation.
- Starting Face ID scans automatically on view appear (removes user choice).
- Leaving sensitive data visible in the app switcher snapshot.
- Adding analytics/SDKs without auditing what they collect.
- Missing usage-description Info.plist strings (crash or silent failure).
- Skipping `textContentType` on credential/address fields.

## Checklist
- [ ] Every protected API checks authorization before each use and handles denial/revocation.
- [ ] Each permission request is contextual with a plain-language reason and matching Info.plist string.
- [ ] Only the minimum data is collected; computation stays on device where possible.
- [ ] Tracking is explained in-app and can be disabled; a privacy policy is readable.
- [ ] Secrets and credentials are in the Keychain, not UserDefaults.
- [ ] Biometric flows use a user-initiated button and blur sensitive UI, including on backgrounding.
- [ ] Text fields carry correct `textContentType`.
- [ ] Third-party SDKs audited; identifiers used instead of emails where possible.
- [ ] Users can export their data.
