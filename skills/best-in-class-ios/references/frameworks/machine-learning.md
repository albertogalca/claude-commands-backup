# Machine Learning

> Book 4, iOS Technologies and Frameworks, pp. 1163-1188. Use when: choosing which Apple ML framework (Core ML, Create ML, Vision, Natural Language, Speech, Sound Analysis) fits a feature, or wiring a first request.

## Core idea
There is no single "MachineLearning" import; several frameworks sit on Core ML. Get a broad map of what exists, then apply it where it serves your app. Do not force ML into an app; find compelling use cases. Apple runs most models on device: private (user data stays local) and fast (no network failure point). Speech is the notable exception.

## Guidance
### The map
- Core ML: runs models in apps and converts others to its format; builds on Accelerate, BNNS, Metal Performance Shaders. Xcode supports sample inputs, model encryption, performance reports and Instruments profiling; many ready-made Apple models generate Swift/Obj-C interfaces.
- Create ML: macOS app (and framework) to train custom models from templates and your data, export to Core ML; supports Continuity with iPhone for video/audio training data and pause/resume training.
- Vision / VisionKit: classification, saliency, alignment, similarity, object detection, tracking, trajectory, contours, text detection and recognition, faces (detection, tracking, landmarks, capture quality), human body, body and hand poses, animals (cats and dogs), barcodes, rectangles, horizon, optical flow, person segmentation (subject lift), document detection.
- Natural Language: tokenization, language identification, named entities, parts of speech, word and sentence embeddings, sentiment.
- Speech: transcription with confidence and alternatives, live or recorded.
- Sound Analysis: sound classification (300+ sounds with Apple's classifier, or your own Core ML model).

### Vision patterns
- Build a `VNImageRequestHandler`, add requests, `perform`, then hop to main for UI.
- Read any main-thread UI values (like `imageView.bounds`) before starting the request, or the Main Thread Checker fires.
- Bounding boxes (`VNDetectedObjectObservation.boundingBox`) are normalized with origin at lower-left. Convert with `VNImageRectForNormalizedRect(_:width:height:)`. Pass the displaying view's size, not raw pixel size, when overlaying on an image view. Do not hand-roll a conversion.

### Natural Language
- `NLLanguageRecognizer`: `processString`, read `dominantLanguage`, `reset()` between strings; speed up with `languageConstraints = [.korean, .polish]`. Use `Locale.localizedString(forIdentifier:)` for human-readable names.

### Speech
- `SFSpeechRecognizer` may send audio to Apple's servers (not all languages on-device); assume network. Needs user consent: Info.plist `NSSpeechRecognitionUsageDescription` that plainly describes what you do with audio, plus mic permission.
- Live transcription: `SFSpeechAudioBufferRecognitionRequest` (`shouldReportPartialResults`), `recognitionTask(with:)`; use `bestTranscription.formattedString`, stop the audio engine and remove the tap when `isFinal` or on error. Must run on device, not the simulator. One language per recognizer.

### Sound
- `SNClassifySoundRequest(classifierIdentifier: .version1)` (iOS 15+); `knownClassifications` lists labels (snake_case like `baby_crying`). Localized names exist in a bundle table (`SoundNames`), but the book is unsure this is officially supported.
- File: `SNAudioFileAnalyzer(url:)`, `add(request, withObserver:)`, `analyze()`; observer conforms to `SNResultsObserving` (`request(_:didProduce:)`, optional `didFailWithError`, `requestDidComplete`). Streaming: `SNAudioStreamAnalyzer`.
- Tune with confidence (`classification.confidence > 0.7`), `windowDuration`, and `SNTimeDurationConstraint` (`.enumeratedDurations`, `.durationRange`).

## Pitfalls
- Updating UI from Vision/Speech callbacks off the main queue.
- Using UIKit's top-left origin on Vision boxes.
- Assuming Speech is offline or skipping consent.
- Testing live speech in the simulator.
- Using non-public localization bundles for sound labels in production.

## Checklist
- [ ] Feature chosen from the right framework, grounded in a real use case.
- [ ] Vision requests run off main; UI work and view sizes handled correctly on main.
- [ ] Bounding boxes converted with `VNImageRectForNormalizedRect`.
- [ ] Speech usage description present and clear; offline behavior considered.
- [ ] Confidence thresholds and windows tuned for sound classification.
- [ ] On-device privacy benefit preserved (no unnecessary server round trips).
