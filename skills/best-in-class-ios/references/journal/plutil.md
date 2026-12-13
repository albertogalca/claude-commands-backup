# plutil

> Journal, pp. 1445-1448. Use when: validating, converting, or editing .plist files from the command line.

## Core idea
`plutil` (Xcode tools) manipulates property lists: lint them, convert between formats, insert/replace/remove keys.

## APIs and code (commands)
```
plutil -convert swift info.plist     # dictionary literal in Swift
plutil -convert objc info.plist      # Objective-C (add -header to generate a header file)
plutil -convert json info.plist -r   # JSON (-r readable); easier to edit
plutil -convert xml1 info.plist      # back to XML (book's text shows "xm1", a typo)
plutil -insert / -replace / -remove  # add, change, delete keys
plutil -lint info.plist              # -> "info.plist OK"
```
Other targets: XML, binary, JSON. Useful with third-party plist UI tools.

## Guidance
- Author's flow: convert to JSON for easier editing, then back to XML.
- Run `-lint` after hand edits to confirm the file is still valid.

## Checklist
- [ ] Edited plists linted with `plutil -lint`.
- [ ] Format restored to XML before committing, if edited as JSON.
