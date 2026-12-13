# Loading States

> Book 3, User Experience, pp. 722-736. Use when: choosing spinners, progress bars, refresh controls or skeletons, and wording long-running load feedback.

## Core idea
Loading is unavoidable in a server-driven world and will sometimes fail. Make it tolerable and informative. Three goals: informational (show how far along when you can), sensible (placement matches importance: toolbar for minor, prominent for critical data), truthful (never show 80 percent when 10 percent is done).

## Guidance
### Determinate versus indeterminate
- Determinate (progress bar): shows done versus remaining; preferred. Required if loading will take longer than 10 seconds, else the app feels frozen.
- Indeterminate (spinner): just says "loading"; fine for short loads of a few seconds (feed fetch on open). Determinate detail can distract on short loads.
- For long loads without byte counts, chunk work: four sets of data means four units. Label with progress ("2 of 4 workouts loaded") and animate the bar rather than jumping.
- These are suggestions: Safari uses a determinate bar even for sub-second loads because networks can be slow.

### Controls
- Progress bar: when you can measure accurately; feels heavy for quick events (implies at least a few seconds).
- Refresh control (pull to refresh): for updating content already shown, requires user action; not for initial loading.
- Activity indicator: indeterminate; often paired with text to remove ambiguity; add text on the fly if it runs long.
- Custom loading experiences (tips, mini games) belong mainly to games; use stock controls otherwise.

### Skeleton UI: be careful
- The author advises caution: skeletons do not match the real result (five blocks, then two items; different heights), give a false impression, and some people think they are interactive. Widgets' placeholders are different since they match one-to-one and mask sensitive data. Spinners promise no layout. If you still want skeletons, go ahead.

### Tips
- Long-winded loads: after about 5 seconds, reveal a message that things are progressing.
- Human language: not "860 kilobytes fetched of 23,434 kilobytes". Use Foundation formatters to avoid "1 items left" or raw sizes ("3 MB").
- Best loading is none: use background updates so the app is fresh on return.
- Failures and empty states: handle no-data results gracefully (the chapter text on this section is thin; see Search and the Reloading Data chapter for empty-state views).

## APIs and code
`Progress` models work, and SwiftUI's `ProgressView` takes it directly with label feedback:
```swift
class Loader: ObservableObject {
    let work = Progress(totalUnitCount: 100)
}
VStack { Text("Downloading Workouts"); ProgressView(loader.work) }
```
UIKit:
```swift
let progressBar = UIProgressView(progressViewStyle: .bar)
progressBar.observedProgress = loader.work     // text labels are yours to manage
loader.work.publisher(for: \.completedUnitCount).sink { _ in /* update label */ }.store(in: &subs)
```
`Progress` supports cancel, pause and lifecycle observation, and can aggregate child progress.

5-second "still working" reveal:
```swift
DispatchQueue.main.asyncAfter(deadline: .now() + 5) { [weak self] in
    guard loader.isLoading else { return }
    self?.loadingText.isHidden = false
}
```

## Pitfalls
- Long loads with an indeterminate spinner and no copy.
- Fake or untruthful progress.
- Progress bars for instant operations.
- Skeletons that do not match the final layout.
- Unformatted counts and sizes.
- Using pull-to-refresh for the initial load.

## Checklist
- [ ] Loads over about 10 seconds use determinate progress (chunked if needed).
- [ ] Short loads use a spinner; copy added if over about 5 seconds.
- [ ] Progress is truthful and animated smoothly.
- [ ] Indicator placement matches importance.
- [ ] Messages use plain language and proper formatters.
- [ ] Refresh control used only to refresh existing content.
- [ ] Failure and empty states are handled.
- [ ] Background refresh used where possible to avoid loading altogether.
