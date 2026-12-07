## 1. The reactivity rewrite, in the virtual DOM

- [ ] 1.1 Move the Vue catalog entry onto the 3.6 release-candidate line and refresh the lockfile, keeping the peer rules accepting a prerelease. Verify: `pnpm outdated:dependencies` passes and `pnpm install` reports no unmet Vue peer.
- [ ] 1.2 Run the suites of every package and app that touches reactivity and fix what the rewrite breaks, checking the detached-scope route read by name. Verify: the touched suites pass with no component marked, and the commit body lists each fix and its cause.

## 2. Probe every Vize job

- [ ] 2.1 Compile a throwaway marked component in the app build and in Vitest under the node and Nuxt environments. Verify: the build output imports the Vapor runtime and the test renders it, with the result written as the first two rows of the matrix in the design.
- [ ] 2.2 Build the component through a published package's unplugin pipeline and check its declarations. Verify: the package build exits zero and the declaration file types its props, emits and slot, as the third matrix row.
- [ ] 2.3 Type check, format and lint the component through the repo's own commands. Verify: `tsrs` accepts it, `vize fmt` keeps the marker and `vize lint` reads its template, as the last two matrix rows. A failing row is filed upstream by hand and the part's `x-waiting` names it.

- [ ] 2.4 Compile one fixture component both ways and run one test against each, mounted through the test utilities and through Nuxt's mount. Verify: a test named after the scenario 'a component test passes against both compilations of one component', seen failing first with the Vapor compile off; a Nuxt-mount failure is filed upstream by hand. The probe also writes down which of `props()`, `setProps()` and `emitted()` each mount supports on a Vapor root and on a Vapor child found from a virtual-DOM root.

## 3. Interop on, nothing converted

- [ ] 3.1 Enable the Nuxt interop switch in the app's configuration and render a marked component in a virtual-DOM parent. Verify: tests named after the scenarios 'a Vapor component renders inside the virtual-DOM root' and 'a virtual-DOM component renders inside a Vapor component', seen failing first with the switch off.
- [ ] 3.2 Enable the unsupported-event lint rule for marked components. Verify: tests named after the scenarios 'a per-element lifecycle event in a Vapor component fails lint' and 'a per-element lifecycle event in a virtual-DOM component passes lint', seen failing first with the rule off.
- [ ] 3.3 Drive the built app once in a browser: a page hydrates, a dialog opens and a transition runs. Verify: the run shows no hydration message and no console error (the `run-app` skill).
- [ ] 3.4 Regenerate the bundle-size record and rebuild the libraries the bump touched. Verify: the size check passes with the new record committed in the same change.

## 4. Docs

- [ ] 4.1 Write the matrix and the probe's findings into the capability's design, update the `vize-compiler` page's roles with Vapor, and add the Vapor and instance-reading rules to the `vue` and `dependency-updates` skills. Verify: `pnpm exec openspec validate --all --strict --no-interactive` passes and the citation tests in `scripts` pass.
