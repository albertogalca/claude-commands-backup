# vmmap

> Journal, pp. 1440-1444. Use when: inspecting an app's virtual memory (dirty/swapped/compressed), verifying memory fixes such as image downsampling, working with .memgraph files.

## Core idea
`vmmap` shows how a process's virtual memory is created and used, revealing where and what kind of memory is consumed. Best used with a `.memgraph` file (Xcode memory graph export).

## Guidance
- One argument: process ID, process name, or a `.memgraph` file. Find running processes via Xcode Debug > Attach to Process.
- Always use `--summary` (coalesces; easier to read). Focus on "Physical footprint" and "(peak)".
- Memory facts from the book: a page is about 16 KB. Clean memory is allocated but unused; dirty memory is allocated and used (too much is trouble); compressed memory is not accessed for a while and gets compressed by iOS (since iOS 7). Dirty and swapped memory is what you need to address.
- Workflow: capture memgraph, run vmmap, grep for suspect frameworks, fix, capture again, compare. Example: an un-downsampled 1718x2048 image gave Image IO 13.4M dirty and footprint 69.5M (peak 69.7M); after downsampling, 56.3M (peak 56.7M). Memory cost comes from image dimensions, not file size.
- Instruments templates Allocations and VM Tracker give a graphical view of similar information.

## APIs and code (commands)
```
vmmap --summary Best-in-Class-App
vmmap --summary demo.memgraph
vmmap --summary test.memgraph | grep "Image IO"
```
Options:
- `-s/-sortBySize` sort regions by size (dirty + swapped); `-w/-wide`; `-v/-verbose` (= `-w -submap -allSplitLibs -noCoalesce`)
- `-pages` sizes in pages not KB; `-interleaved` all regions in order
- `-submaps`; `-allSplitLibs`; `-noCoalesce`; `-summary` overall only
- `-stacks` allocation backtraces if MallocStackLogging (implies `-interleaved -noCoalesce`); `-fullStacks` one line per frame
- `-forkCorpse` run on a corpse fork of the process.

## Pitfalls
- Raw vmmap output without `--summary` is overwhelming.
- Judging by file size instead of decoded dimensions for images.

## Checklist
- [ ] Memory graph captured before and after a change.
- [ ] `--summary` used; physical footprint compared.
- [ ] Suspect frameworks grepped (e.g. Image IO).
- [ ] Images downsampled to display size.
- [ ] Instruments Allocations/VM Tracker used for visual confirmation.
