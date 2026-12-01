# Tasks

## 1. The rule

- [x] 1.1 Rank the loop directives by shape with the census and record in this design, as magnitudes, how many carry a recognised dependency and how many a shape the text cannot show. Verify: `pnpm ai:sweep:directives` prints the loop rule's reasons ranked, and the design's Notes name the magnitudes.
- [x] 1.2 Write the loop rule with a planted violation and a passing twin per form, outside nested functions and unaffected by `for await`. Verify: tests named after the scenarios "A cursor carried from one page to the next", "A retry that runs again only on failure", "A loop that stops at the first answer", "An independent write per element" and "An accumulator is not a dependency", written first and seen failing.
- [x] 1.3 Keep the shape-name check for the loops the rule still reports. Verify: tests named after the scenarios "A one-device loop with a named shape" and "A one-device loop without a directive", written first and seen failing.

## 2. The cutover

- [x] 2.1 Turn the stock loop rule off and the replacement on, then read every loop the replacement newly accepts. A loop a reader judges parallel is a rule bug: tighten the form. Verify: the replacement reports every loop the stock rule reported minus the accepted ones and no new loop, and the reading finds none that could run in parallel.
- [x] 2.2 Delete the directives for the recognised shapes with the fix script and mark on the shape page which shapes the rule reads. Verify: no loop directive silences a loop the rule accepts, which the unused-directive report proves, and the root lint passes.
- [x] 2.3 Judge the loop rule by the absolute time it adds to the pass on the repository's real sizes, read off the timings table beside the pass's total and alongside its calls column; the stock rule's native time is no measure of it. Verify: the design's Notes record the magnitudes, and the replacement is kept while the added time is a small share of the pass, else a cheaper gate is written and measured again.
