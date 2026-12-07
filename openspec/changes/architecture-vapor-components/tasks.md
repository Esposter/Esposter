## 1. Measure the boundary

- [ ] 1.1 Write the list-row benchmark in its three forms and record mount time and retained heap for each. Verify: the benchmark page states which of the program's three outcomes holds, in prose with magnitudes only (the `bench` skill).

## 2. Classify

- [ ] 2.1 Create the sweep ledger with one unit per component folder, each marked convert, VNode-bound, renderer-bound or no DOM. Verify: every `.vue` file belongs to a unit and the `sweeps` skill's ledger checks pass.
- [ ] 2.2 Add the exemption directive, with its reason, to every renderer-bound, VNode-bound and no-DOM component. Verify: tests named after the scenarios 'a virtual-DOM component with a stated reason passes lint' and 'a virtual-DOM component with an empty reason fails lint', seen failing first.
- [ ] 2.3 Count the test files that read a child's props through the wrapper, and list each child whose conversion would break one of them. Verify: the ledger names each such child with its file count, and each child is either left virtual DOM or converted with its reads rewritten, as the design's measured-need decision settles.

## 3. Convert

- [ ] 3.1 When the benchmark's outcome is that interop is above baseline, rebuild each `Ui*` wrapper whose behaviour Vuetify 0 ships as a composable, one at a time, and leave the others virtual DOM, then rerun the benchmark. Verify: the Ui suites pass, the ledger names each wrapper left as it was and why, and the rerun states the new outcome.
- [ ] 3.2 Expose the root element of each converted component that a parent reads through a template ref. Verify: tests named after the scenarios 'a parent reads the element of a Vapor child that exposes it' and 'a parent reading a child with no exposed element gets none', seen failing first.
- [ ] 3.3 Mark each region's components Vapor, region by region, and tick its ledger unit with its `Ledger:` trailer. Verify: the region's suites pass in the background and a driven-browser run of its page shows no hydration message and no console error.
- [ ] 3.4 Convert the published packages' components after the app and add the interop line to each README. Verify: each package's build and declarations pass, its suites pass, and its README names the plugin.

## 4. Hold the line

- [ ] 4.1 Enable the rule that rejects a component without a stated mode in the same change as the last ledger unit. Verify: a test named after the scenario 'a component without a mode fails lint', seen failing first with the rule off.

## 5. Docs

- [ ] 5.1 Write the capability's built design and the benchmark's page, add the owners-table row in `AGENTS.md`, list the capability in the architecture index, update the UI library's design page with the wrapper rule the benchmark settled, and update the `ui-library`, `vuetify0`, `vue-component-patterns` and `vue` skills. Verify: `pnpm exec openspec validate --all --strict --no-interactive` passes and the citation tests in `scripts` pass.
