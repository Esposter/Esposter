# Tasks

## 1. The rule

- [ ] 1.1 Rank the loop directives by shape with the census and record in this design, as magnitudes, how many carry a recognised dependency and how many a shape the text cannot show. Verify: `pnpm ai:sweep:directives` prints the loop rule's reasons ranked, and the design's Notes name the magnitudes.
- [ ] 1.2 Write the loop rule with a planted violation and a passing twin per form, outside nested functions and unaffected by `for await`. Verify: tests named after the scenarios "A cursor carried from one page to the next", "A retry that runs again only on failure", "A loop that stops at the first answer", "An independent write per element" and "An accumulator is not a dependency", written first and seen failing.
- [ ] 1.3 Keep the shape-name check for the loops the rule still reports. Verify: tests named after the scenarios "A one-device loop with a named shape" and "A one-device loop without a directive", written first and seen failing.

## 2. The cutover

- [ ] 2.1 Turn the stock loop rule off and the replacement on, then read every loop the replacement newly accepts. A loop a reader judges parallel is a rule bug: tighten the form. Verify: the replacement reports every loop the stock rule reported minus the accepted ones and no new loop, and the reading finds none that could run in parallel.
- [ ] 2.2 Delete the directives for the recognised shapes with the fix script and mark on the shape page which shapes the rule reads. Verify: the census lists no loop directive for a recognised shape, and the root lint passes.
- [ ] 2.3 Compare the loop rule's calls and its time before and after, alternating the two on one machine. Verify: the calls column is no higher than the stock rule's and the replacement is kept only if no slower.
