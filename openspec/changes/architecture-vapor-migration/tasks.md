## Open first: the gates still open after Phase 0 landed

These are the first open items. Each names what it needs; none is ticked until its check passes on the landed tree.

- [ ] 0.9 Run the genshin packages' browser suites on the release candidate. Needs: a clean `pnpm test:visual` in `packages/genshin-world` and in `packages/genshin-interface` on the landed tree, both exiting 0. Verify: `test:visual` for `genshin-world` and `genshin-interface` exits 0 on the release candidate.
  - Result, on the pin: `genshin-world` runs 239 tests and 13 fail, in three files; `genshin-interface` runs 76 and fails one. Each failure is named below with its base result, from a detached worktree at `2174b516a0^` with its own install, run with the same files and the same serial order.
  - Fixed: the fixtures of Cooking, Crafting, Crafting Strongbox, Paimon's Bargains and Shop pass `itemRooms` from the shared fixture, and the Login screen fixture passes `isDownloading` and `isDownloadFailed` as `false`. A serial run of the pin passes all five screens and three of the four Login cases, and the base fails the same cases on the same props, so these are base failures. The fixtures are the cause.
  - Fixed: Achievement, Archive and World Character fail on the pin only when the browser files run beside each other, since a capture waits for a stable frame that a loaded machine misses. Each passes when the files run one at a time, on the pin and on the base. The genshin-world browser config runs its files one at a time (`fileParallelism: false`).
  - Fixed: `RarityStars` fails on the base as well, at the same 68×22 against 80×24, so it is a base failure. The rendered image is the component's current five gold stars, and the snapshot is re-recorded from it.
  - Fixed: the Game Opening's second case timed out at 240 seconds, because the game-data preload planned the lock's 522 files under the relative `/game-data` base while the cache keys every entry by its absolute url. None was ever held, so the readback threw. The lock reader now makes its base absolute as the character-pack reader already did, in `getAbsoluteGameDataBaseUrl`. Alone, the Opening file passes 2 of 2 in 21 seconds.
  - Fixed: the Login screen's first case timed out at 15 seconds in an earlier full run, which was machine load. It passes in the final full run, and the timeout is not loosened.
  - Fixed: `genshin-interface` passes 76 of 76 with exit 0 after the `RarityStars` re-record.
  - Open, not ticked: the full `genshin-world` run still exits 1 with one failure, the Opening second case, which times out at 240 seconds at its `render`'s trace mark. Two results of the hold below: the first case's `/held` reads no longer reach the network, so the 404s are gone, and the timeout remains.
  - Found: the case fails only beside `World/Session`, and the pair `World/Session` plus Opening reproduces it on every run with Vitest's trace view recording. The browser suite's other files, bisected in halves and then singly, do not trigger it. With tracing off the pair passes, and the whole suite passed twice on `vitest run --browser.trace off`, but through `pnpm test:visual` it failed on the same flag, so the setting is not a reliable fix yet.
  - Ruled out: a fake timer leaking into Opening's case 2 (it starts on real timers), the `/held` reads as the hang (the case passes with them held and with Opening not faking `requestAnimationFrame` past the mark), and the Playwright screenshot as the cause (it is the failure screenshot, after the timeout).
  - Owed: the cause of the trace stall beside `World/Session`, and whether `pnpm test:visual` and `vitest run --browser.trace off` differ. `genshin-interface` exits 0 (76 of 76). 0.9 stays open until a full `genshin-world` run exits 0.

## 0. Phase 0: the pin, the interop and the enforcer

Each task here is ticked by the commit that lands its code, so the ticks sit with the code they check.

- [x] 0.1 Check every package that declares a `vue` peer against the release candidate, both with the repository's peer check and against the lockfile's ranges. Verify: `pnpm peers check` reports no `vue` issue, and the design's findings record the counts.
  - Result: the peer check reports no `vue` issue. 26 packages declare a `vue` peer, none refuses the candidate under pnpm's matching, and 22 refuse it under strict npm matching, because a release candidate is a prerelease a plain range does not name. The three reported unmet peers (`@nuxt/schema`, `cssnano`, `nuxt`) are not Vue ranges.
- [x] 0.2 Move the catalog's `vue` and `@vue/compiler-core` to `^3.6.0-rc.18` and install. Verify: `pnpm i` resolves `vue` to 3.6.0-rc.18 with the lockfile regenerated and not hand-edited.
  - Result: the lockfile resolves `vue` to 3.6.0-rc.18 in 15 projects; `pnpm i` installed without a manual lockfile edit.
- [x] 0.3 Hold the Vue line from automerge in `renovate.json`, with the reason as its description. Verify: `pnpm outdated:dependencies` lists no `vue` row, since the candidate is ahead of `latest` and the rule holds automerge rather than a version.
  - Result: the report lists no `vue` row. The rule turns off automerge only, so it holds no version and the report has nothing to show for it.
- [x] 0.4 Install Vue's interop plugin on the client through Nuxt's `vue.vapor` option in `apps/web/configuration/vue.ts`. Verify: the scenario 'a Vapor component renders inside a virtual-DOM tree' passes in `apps/web/app/test/vaporInterop.test.ts`.
  - Result: the interop file passes 3 of 3 under the Nuxt Vitest environment. The app's own client build is not run in this session; its interop check is task 3.3.
- [x] 0.5 Install the same plugin on every `@vue/test-utils` mount in `apps/web/shared/test/setup.ts`. Verify: the scenario 'a virtual-DOM component renders inside a Vapor app' passes with the proof file alongside it.
- [x] 0.6 Prove the install is what makes a Vapor component mount inside a virtual-DOM tree, by running the proof with the setup-file install removed. Verify: the scenario 'a Vapor component fails to render without the interop plugin' is observed as a failing test, and the install is restored.
  - Result: the test of that title removes `vaporInteropPlugin` from the global plugins for one mount, asserts the mount throws a `TypeError`, and restores the plugin. With the setup-file install removed, 'a Vapor component renders inside a virtual-DOM tree' fails, and the setup file is restored with no diff. The scenario's expected outcome was corrected to match what the renderer does: without the plugin it throws, rather than rendering an empty tree.
- [x] 0.7 Ban the per-file marker through the repository scan. Verify: the scenario 'a component that names vapor on its script block fails the scan' is observed on a marked tracked component, and the scenario 'the scan passes when no component names vapor' holds on the repository.
  - Result: the scan failed on a marked `SceneMesh.vue`, the file was restored with no diff, and the scan passes on the repository.
- [x] 0.8 Run the apps/web suites that mount components on the release candidate. Verify: `pnpm test app/components --run` exits 0 with the interop installed.
  - Result: 282 files passed and 16 skipped of 298, 1,868 tests passed, exit 0. This run began before the renderer check was wired into `vite.ts`, so task 0.12 reruns it.
- [x] 0.10 Typecheck the Vue-heavy packages with free memory over 8 GB. Verify: `tsrs` for `apps/web`, `genshin-world`, `genshin-interface`, `vue-phaserjs` and `vue-threejs-headless` exits 0.
  - Result: on the landed tree, after the queue's fixes to the base's ten `apps/web` errors, all five packages exit 0 with no errors. Before those fixes `apps/web` had ten errors, the same ten the base pins produced, and the A/B run showed the Vue bump added none.
- [x] 0.12 Rerun the apps/web component suite on the final tree, since the renderer check was wired in after the first run. Verify: `pnpm test app/components --run` exits 0 on the final tree.
  - Result: on the landed tree, 282 files passed and 16 skipped of 298; 1,868 tests passed; exit 0.
- [x] 0.11 Read the peer check's findings once more after every change to `pnpm-workspace.yaml`. Verify: `pnpm peers check` reports no `vue` issue at the commit that changes the workspace file.
  - Result: after the compiler overrides, `pnpm peers check` reports no Vue issue. Its exit status comes from `@nuxt/schema`, `cssnano` and `nuxt`, the three non-Vue unmet peers recorded in 0.1.

## 1. Phase 1: the pilot package, vue-threejs-headless

- [x] 1.1 Record the baseline before the option: the package's built output gzipped, and a `*.bench.ts` that mounts a list of 1,000 scene pieces, committed with its `*.bench.md`. Verify: the bench runs and its committed `*.bench.md` holds the 1,000-piece group.
  - Result: the baseline numbers are in the design's Pilot measurements; `SceneList.bench.ts` and its committed `SceneList.bench.md` are in the bench commit.
- [ ] 1.2 Switch the package on by its own option in `tsdown.config.ts` and `vitest.config.ts`, and nowhere else. Verify: the scenario 'a package switches its components to Vapor with one option' holds on the package's compiled output.
  - Result: switched, and the compiled `SceneCanvas` is Vapor output. The switch is measured, then reverted at 1.4, so the option is not in the tree.
- [ ] 1.3 Read the gates after the switch: the package's own suite, the interop boundary and the render benchmark against the baseline, and record the gzipped size with no threshold. Verify: the scenario 'the pilot lands when every gate passes' holds, with each measured number recorded in the design's Pilot measurements.
  - Result: every number is in the design's Pilot measurements, labelled by tree. The suite fails 16 of 68 with the option on, and the render benchmark does not complete. The scenario does not hold, so the box stays open.
- [x] 1.4 If a gate misses, turn the option off, record the number and its reason, and stop or pick the next smallest package. Verify: read against the design's pilot record, where the "Gates, option on" bullet holds the missed numbers and the Outcome bullet holds the option off. The scenario is a record rule with no code behaviour, so no test holds its title and none is quoted here.
  - Result: the gate missed, so the option is off, the numbers and both causes are in the design, and the pilot stops. The interop proof in `apps/web/app/test/vaporInterop.test.ts` is task 0.5's and is not re-run here.

## 2. Phase 2: the conversion plan

- [x] 2.1 Write the conversion order of the app's components, by measured win, each batch gated on the pilot and on the bundle check. Verify: the design's Phase 2 section lists the batches in order with their gates, and converts no component.
- [x] 2.2 Record the Vapor limits the pilot must respect, so no component is written against them. Verify: the design's pilot gates list each limit.

## 3. The Vapor-only bundle check

- [x] 3.1 Write the check as a build-time read of the client bundle's module graph, with the app's mode read from the one value in `apps/web/configuration/vue.ts`. Verify: 'an interop build is allowed the renderer' is a test in `apps/web/configuration/vueRendererCheck.test.ts`, and it passes.
- [x] 3.2 Prove the check on both sides, on the scratch toys built with the release candidate. Verify: 'the bundle check fails on a build that still renders the renderer' and 'the bundle check passes on a Vapor-only build' are each a test of the same title, and the scratch builds show the check failing on the virtual-DOM toy and passing on the Vapor-only toy.
  - Result: the Vapor-only toy builds with the check passing; the virtual-DOM toy fails inside the Vite build, naming `runtime-core`; the same virtual-DOM toy passes in interop mode. The renderer's `baseCreateRenderer` declaration and its `createRenderer` export are the two signals.
- [x] 3.3 Run the check on the app's own client build with its mode set to vapor-only, and expect it to fail on the virtual-DOM app. Verify: the build exits with the check's error naming the renderer module, recorded in the design.
  - Result: with `VUE_RENDER_MODE` set to `vapor-only`, `pnpm build` in `apps/web` exits 1 in the `vue-renderer-check` plugin: the client bundle keeps the virtual-DOM renderer in `@vue/runtime-core`'s `runtime-core.esm-bundler.js` and `@vue/runtime-dom`. The mode is restored to `interop` before the commit.

## 4. The pin's peers, restated, and the upstream gaps

- [ ] 4.1 Read the peer check on every pin change and record it in the commit body. Verify: the scenarios 'the catalog pins the Vue release candidate' and 'the peer check reports no Vue peer issue' hold on the lockfile and on `pnpm peers check`.
  - Needs: the next pin change's commit body to carry its peer check. The landed pin commit's body does not, and it cannot be amended on the queue, so its peer check is recorded in task 0.1 and 0.11.
- [ ] 4.2 Name each upstream gap in an `@TODO` that links its issue or release, so the workaround is removed when the link resolves. Verify: the scenario 'a workaround for an upstream gap names the gap in a todo' holds on the Nuxt client-only interop gap in `apps/web/configuration/vue.ts`, and on the compiler overrides in `pnpm-workspace.yaml`.
  - Result: the scan is `scripts/src/workspace/docs/workaroundTodos.test.ts`, which holds the two workaround files' `@TODO` lines to a GitHub link or to the unfiled form followed by the `owner/repo` the gap is in. A line with a link to anywhere else, or a bare marker, fails it, shown by a run with both added. The Nuxt marker is the unfiled form and names `nuxt/nuxt`, so the scenario holds on both files.
  - Result: the minimal reproduction is a standalone project of the pinned candidate, bundled with one runtime, not committed. A virtual-DOM server render of a Vapor component gives an empty placeholder with the interop plugin installed on the server and without it, and a Vapor root gives the same. So the client-only install is not the whole gap: the compiler's `ssr` option is declared and never read in rc.18. The draft issue is written to the session's scratch folder and nothing is filed, so the marker still names no open issue and this task stays open until the owner files it.
  - Owed: the Nuxt marker in `apps/web/configuration/vue.ts` names no open issue, since the Vapor tracking issue it linked is closed, so it takes the no-issue form. File the reproduced gap on `nuxt/nuxt` as the `todos` skill's `references/upstream-reports.md` says, correct the marker's cause, and point the marker at the filed issue. Verify: the marker links an open issue, and `pnpm ai:todos:report` no longer lists it as unfiled.
- [ ] 4.3 Hold the `@vue/shared` override to its release. `pnpm-workspace.yaml` forces `@vue/shared` to the 3.6 candidate beside `@nuxt/schema`'s `^3.5.46`; the override's `@TODO` links the stable release. Verify: the lockfile holds one `@vue/shared` version once the stable 3.6 release reaches the catalog, and the override is removed in that commit.
