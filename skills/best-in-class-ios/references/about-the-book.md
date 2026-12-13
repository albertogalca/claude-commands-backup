# About "A Best-in-Class iOS App" (the series)

> Front matter, pp. 5-15 (Welcome, How to Use These Books, What's Not in this Book Series). Use when: deciding which reference file to load, or checking whether a topic is in scope for this skill.

## Core idea
The series by Jordan Morgan distills more than a decade of iOS work (award-winning apps, Spend Stack, a Webby at Buffer) into short, applicable chapters. The author's thesis: design is the most important thing in an iOS app, and "design" covers how it looks, how it feels, the emotion it evokes and the technology it uses. Knowing an API is never enough. Care, tact and resilience in how you apply it make the app best-in-class.

## Guidance

### Author's stance
- Design is not only visuals. It can come from how you use an API as much as from typography. The book is "primarily about design" in that sense.
- Technology knowledge alone does not make a great app. Accessibility, design and user experience must sit beside it. The series covers all of them, plus debugging skills for when things go wrong.
- Goal chain: bring the app to everyone (accessibility), get it covered by press and loved by users (design, user experience), get Apple's attention (iOS technologies and frameworks), be ready for roadblocks (tips journal).
- Think of the series as the Human Interface Guidelines plus the docs, combined into short, applicable posts.
- Early apps failed on hidden gestures as the only navigation, off-feeling colors, and missing things users expect from an iOS app. Check for these.

### SwiftUI and UIKit
- SwiftUI is the future for Apple platforms but is young. UIKit fills a decade-plus of gaps (AppKit more). Know both.
- There are things SwiftUI cannot do, so dropping to UIKit is sometimes necessary. Both frameworks are covered throughout.
- A "iOS app" binary can now run on iOS, iPadOS, tvOS, macOS, visionOS and watchOS. Think beyond one screen size.

### How the series is organized
- Five topics: 1. Accessibility, 2. Design, 3. User Experience, 4. iOS Technologies and Frameworks, 5. General Tips (the Journal).
- Nearly 40% of the series is design and user experience. Most readers gravitate to section 4 (core frameworks).
- Built to be leafed through, not read linearly. Pick the chapter relevant to the task.
- Topics can sit in an unexpected section. Example: Dynamic Type touches text controls and accessibility, so it lives in one and is referenced from the other. If a topic is missing where expected, check a related section.
- Chapter shape: (1) one-to-two paragraph intro, (2) a "How it Works" refresher assuming iOS experience, (3) a "Tips" bullet breakdown of APIs, properties and techniques. Design chapters are long-form instead. Each ends with Three Key Takeaways.
- The book is versioned like software: updated annually, "the shortest version you'll ever have".
- Assumes programming knowledge only. It teaches how to use Apple APIs well, not how to program.

### What is deliberately not covered
AirPlay; game frameworks (Apple Arcade, Games, Game Center, SceneKit, SpriteKit); ARKit; Apple News Format; Apple Pay; Business Chat; Bonjour; CareKit, ClassKit, ResearchKit, HealthKit; Catalyst; CarPlay; Exposure Notifications; MusicKit; HomeKit; iBeacon; Keyboard Extensions; Wallet and PassKit. For these, this skill has no book guidance.

## Checklist
- [ ] The task is covered by one of the five topics, or is on the not-covered list (then do not claim book backing).
- [ ] Both SwiftUI and UIKit paths were considered.
- [ ] Design and UX considered alongside the technical API choice.
