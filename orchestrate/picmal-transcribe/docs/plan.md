# Picmal Transcribe plan

New sidebar tool. Audio/video in, TXT/SRT/VTT out, on the Mac. whisper.cpp bundled. Models downloaded on demand from picmal.app. 5 PRs, in order: T1 engine, T2 models, T3 window, T4 CLI + Shortcut, T5 docs.

Spec: memory `transcription-model-optional-download.md`. Test evidence 2026-11-07 is summarized there too.

## Rules for every PR

- Branch from `main`, one PR each, Alberto merges.
- Verify: unit tests, then headless CLI checks, then `./scripts/test-rosetta.sh <Suite>`. No GUI automation without Alberto's go.
- `/deslop` before commit, `/no-comments` before review.
- No Homebrew links (`otool -L`), no GPL, universal binaries (`./scripts/verify-universal.sh`).

## T1. Bundle the engine and transcribe one file

- [ ] `scripts/build-whisper.sh`. Pinned whisper.cpp commit. Static (`BUILD_SHARED_LIBS=OFF`), Metal embedded on arm64, x86_64 `GGML_NATIVE=OFF` + AVX2, min target 15.0, `lipo`, `PKG_CONFIG_LIBDIR` pinned. Output `picmal/Resources/bin/whisper-cli`.
- [ ] `picmal/Resources/Models/ggml-silero-v5.1.2.bin` (885 KB, LFS). Extend `scripts/verify-model-weights.sh` to reject an LFS pointer for it.
- [ ] MIT texts for whisper.cpp and Silero in `picmal/Resources/Licenses/`.
- [ ] `Constants.bundledWhisperPath`, plain like `bundledVtracerPath`.
- [ ] Data shape: `TranscriptionJob { input, modelURL, language: auto|code, terms: String?, format: txt|srt|vtt, output }` and `TranscriptionOutcome = .written(URL) | .noSpeech | .failed(message, detail)`.
- [ ] `TranscriptionEngine` (shared with CLI, add to the CLI membership list in the pbxproj).
  - [ ] Decode input with bundled ffmpeg to 16 kHz mono WAV in a staging folder.
  - [ ] Pure `arguments(for:)`: `-m -f -l -t 4 --vad --vad-model -vt 0.2 [--prompt terms] -o<fmt> -of <staging> -pp`.
  - [ ] Run like `VideoDownloadEngine.download`. `nullDevice` stdin, `terminationHandler`, `ProcessTracker`, `CancelToken`, `DispatchQueue.global`.
  - [ ] Pure progress parser over `-pp` output.
  - [ ] `.noSpeech` when the transcript has fewer than 3 words (music gave 1 word in the test).
  - [ ] Stage, then atomic move. Name `<name>.<fmt>` next to source, uniquify unless overwrite (copy `UpscalerEngine.save`).
- [ ] Unit: arguments, progress parser, no-speech classifier, output naming. `TranscriptionEngineTests`.
- [ ] Integration, skipped when no model on disk: Spanish + English fixture to TXT/SRT/VTT, silence fixture to `.noSpeech`. Both arches.

## T2. Download, verify and manage models

- [ ] Registry `TranscriptionModel` enum. One table row per model: id, name (Fast, High Quality), file, URL, bytes, SHA-256.
  - Fast `ggml-small-q5_1.bin`, 190,085,487 B, `ae85e4a9…` (full hash from the upload script).
  - High Quality `ggml-large-v3-turbo-q5_0.bin`, 574,041,195 B, `39422170…`.
- [ ] `TranscriptionModelStore` state machine per model: `notInstalled → downloading(progress, resumeData) → verifying → installed | failed(reason)`.
  - [ ] `URLSession` download, Range resume, streamed SHA-256, atomic move into `~/Library/Application Support/Picmal/Models/`.
  - [ ] Network only on a user-started download. Delete removes the file.
- [ ] `scripts/upload-model.sh`. S3 API PUT with `curl --aws-sigv4` (wrangler caps at 300 MiB), key `downloads/models/<file>`, then `curl -r` checks for a 206 and the size, and prints the SHA-256.
- [ ] Alberto uploads both models once (needs an R2 S3 token).
- [ ] Unit: state transitions, hash mismatch to `failed`, resume after cancel, against a local test server.
- [ ] Live, headless: download Fast from picmal.app, kill mid-download, resume, verify, delete.

## T3. Transcribe tool in the window

- [ ] `AppTool.transcribe` in `.general`. Hooks in `ContentView`, `ToolActivity` (incl. `isAnyToolBusy`), test count 16 to 17.
- [ ] Store with per-row status like `VideoDownloadStore`: `queued / transcribing(progress) / done(URL) / noSpeech / failed`. One file at a time. Cancel puts the row back to queued. Retry Failed reruns non-done rows.
- [ ] Inputs: `Constants.allMediaFormats`.
- [ ] First screen when no model: both models with size and one line each. Default High Quality on arm64, Fast on x86_64. Note that High Quality is slow on Intel.
- [ ] Controls: model menu only when both installed, language (Automatic + list), Names and terms field, format TXT/SRT/VTT. Persist in `AppSettings`.
- [ ] `ProcessInfo.beginActivity(.userInitiated)` around the batch.
- [ ] Gate with `isEntitled` (trial works).
- [ ] Settings: Models section with size, installed state, add, delete.
- [ ] Unit: store with an injected engine closure, like `UpscalerStoreTests`.
- [ ] Review gate. Alberto runs it and reviews screenshots before merge.

## T4. CLI command and Shortcut

- [ ] `picmal-cli transcribe` modeled on `Commands/Upscale.swift`. `--model fast|hq`, `--language`, `--terms`, `--format`, `-o`, `-w`, `--json`. `CLILicenseGate`. `completed{produced,failed}` last.
- [ ] New stable exit code for a missing model, with a message that tells the user to download it in Picmal.
- [ ] `scripts/cli-smoke.sh` block.
- [ ] `TranscribeIntent` as a library action (the 10 App Shortcut slots are full). `isLicensed` gate.
- [ ] Tests: `CLITranscribeTests` (missing model exit, unlicensed exit, completed event), intent staging.

## T5. Docs and rules

- [ ] AGENTS.md: `whisper-cli` in the bin list, `transcribe` in the command lists, the model-download exception to the offline rule.
- [ ] CLAUDE.md and PRODUCT.md: the same exception.
- [ ] Changelog `## Unreleased` entry, in Alberto's voice.

## Risks

- Speed at VAD 0.2 was not measured. T1 measures a 60 min file. Fail if High Quality is under 5x on Apple Silicon, or Fast under 1x under Rosetta.
- No real Intel Mac. Rosetta is an estimate.
- Whisper auto-detect can pick the wrong language (Hindi became Urdu script on 6 of 30 files). The language menu is the fix.
- Model files are not inside the app signature. The SHA-256 check is the only guard.
- A wrong `-t` can starve the Mac. AGENTS.md requires resource limits.

## Unresolved questions

1. Exit code for a missing model. Recommended: new code 12, `model_missing`.
2. R2 S3 API token for the upload. Will you create one, or upload the models yourself?
3. Sidebar section. Recommended: General, because it takes audio and video.
4. Output name. Recommended: `<name>.txt` next to the source, uniquified, like other tools.
