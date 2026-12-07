## 1. Prove one test form

- [ ] 1.1 Compile one fixture component both ways and run one test against each, mounted through the test utilities and through Nuxt's mount. Verify: a test named after the scenario 'a component test passes against both compilations of one component', seen failing first with the Vapor compile off; a Nuxt-mount failure is filed upstream by hand.

## 2. Collect, then rewrite

- [ ] 2.1 Create the sweep ledger with one unit per component folder and collect every instance-proxy read with the whole-workspace lint run that does not stop at the first failing package. Verify: the ledger lists each unit with its violation count magnitude, and the `sweeps` skill's ledger checks pass.
- [ ] 2.2 Rewrite each unit's tests to click the child's element, read the DOM or await the tick directly, and tick the unit with its `Ledger:` trailer. Verify: each unit's suites pass in the virtual DOM, run in the background while the next unit starts.

## 3. Hold the line

- [ ] 3.1 Enable the instance-proxy ban as a selector ban whose message names the replacement, in the same change as the last unit. Verify: tests named after the scenarios 'a component test reading a wrapper instance fails lint' and 'a component test driving the DOM passes lint', seen failing first with the ban off.

## 4. Docs

- [ ] 4.1 Rewrite the `testing` skill's component section around the mode-independent forms and write the capability's built design on archive. Verify: `pnpm exec openspec validate --all --strict --no-interactive` passes and no skill example reads a wrapper instance.
