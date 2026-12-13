# Development Assets

> Journal, pp. 1453-1456. Use when: supplying mock images, JSON or data for SwiftUI Previews without shipping them.

## Core idea
Xcode gives a Development Assets catalog by default. Anything in it is excluded when the app is archived, so rich preview assets cost no binary size and never reach production.

## Guidance
- If a project or target lacks one, add it under the target's General settings, "Development Assets", near the bottom. It is configured per target.
- Not only images: JSON mocks for Codable models, raw data assets (the author keeps a `.gif` to test GIF handling).
- Reference them only in Preview code.

## APIs and code
```swift
#Preview { Image("MyDevAssetName") }
let gifData = NSDataAsset(name: "Dev_Gif", bundle: .module)!.data
```

## Pitfalls
- Using a development asset in shipping code paths: it is stripped on archive.

## Checklist
- [ ] Mock images/JSON in the development asset catalog.
- [ ] Used only inside `#Preview` or preview helpers.
- [ ] Target General settings list the catalog.
