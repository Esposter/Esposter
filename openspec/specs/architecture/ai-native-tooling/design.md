# AI-native tooling

The development tools here have one reader, an agent. A panel or an overlay gives an agent nothing without a screenshot, and it is code to maintain and time taken from the frame being measured. So a tool is a command that prints data, and the rules for writing one are in the `ai-native-tooling` skill (`.agents/skills/ai-native-tooling/SKILL.md`).

## Decisions

- **One command measures every quality tier.** `pnpm ai:engine:probe --tier all` uses the engine's source tier list and one browser and server. Each tier has a fresh page, closed before the next opens so they do not compete for the GPU. The JSON `reports` array holds a timing report or an error for each tier. A failed tier leaves the other reports available and sets a top-level error and nonzero exit status. The default and named single tiers keep their flat report. The `--no-outlines` switch applies to the whole run.

- **Browser startup errors reach the report immediately.** Before navigation the probe listens for uncaught exceptions, script request failures and HTTP errors on scripts. The first failure ends the wait for that page, with the script URL when applicable. The timeout still covers a renderer that stalls silently.

- **The browser probe follows workspace source exports.** The Vite server adds the workspace source condition to its browser defaults. A renderer edit reaches the next measurement directly, even while a package build replaces its output.

- **Data rather than an interface.** Rejected: a developer panel with stats and sliders, which only a person could use.
- **The engine is measured on its own test scene**, seeded boxes, a ring of props in their own materials and a pool of water under god rays, so a cost is the engine's and repeats from run to run. Rejected: measuring inside a product's scene, where content changes move the number.
- **The probe fails a frame whose outlines interleave with fills.** It watches each draw and answers an `error` when a toon fill follows an outline draw in the same render target, or when outlines are on and none was drawn (`scripts/src/services/engineProbe/page/createDrawOrderCheck.ts`). It is a check rather than a timing bar, so it holds on any GPU.

- **The probe marks the shadow cascades each frame**, since its sun stands still and they would otherwise never be redrawn or timed.
- **The timing labelled `Outline Pass` covers the scene fill and the outlines together.** Use `--compare-outlines` to measure each requested tier with outlines on, off, off and on. With `--no-outlines` the order reverses. Each run keeps the geometry, lighting, camera path and post-processing settings. The report gives the two signed differences between scene medians with and without outlines, their mean in `outlineCostMs` and the underlying runs in `pairs`. A missing scene sample or mismatched setting fails the tier. A negative difference remains visible so timing noise can be assessed.
- **The probe creates the extra shadow map for god rays only when the tier uses them.** Each pass reports its median and slowest tenth boundary in GPU milliseconds under `median` and `p90`, using the scene benchmark's quantile rule. These use the same samples as the mean, sorted after the timed frames. Pass percentiles can come from different frames, so adding them does not give a frame percentile.
- **The probe can compare quality tiers.** Run `pnpm ai:engine:probe --tier Low`, `--tier Medium` or `--tier High`. High is the default. The tier selects the engine's shadow cascade count, shadow map size and post-processing settings, and the JSON includes the selected tier. The canvas resolution and scene geometry stay fixed so the comparison isolates those rendering changes.

- **Each timed frame is read separately.** A whole orbit can exceed the pending pass limit. After warm-up, the probe resolves each frame before submitting another. For each label, `passes` gives mean GPU milliseconds over the frames that recorded it and `frames` gives that count. Compare it with `timedFrames` before comparing runs. Synchronization makes this a pass cost measurement, unsuitable for estimating throughput.
- **A partial GPU reading fails the tier.** The timer rejects a read with a lost query, an invalid duration or an overflow. WebGPU needs a start timestamp even when the elapsed time is zero. WebGL supplies duration alone. On overflow the renderer continues drawing without collecting further samples until the read. The next read starts with an independent buffer.
- **Unattended runs have a bounded wait for the page result.** The page publishes a completed report so the readiness timeout covers rendering too. An empty frame, a page failure or a browser startup failure produces a JSON `error` and a nonzero exit. The scene needs neither a reference recording nor a running application.

## Key files

| File                                                        | Role                                               |
| :---------------------------------------------------------- | :------------------------------------------------- |
| `scripts/src/engineProbe/index.ts`                          | The `ai:engine:probe` command                      |
| `scripts/src/services/engineProbe/probeEngine.ts`           | Serves the test page to a headless browser         |
| `scripts/src/services/engineProbe/readProbePage.ts`         | Reads a page's timings or startup failure          |
| `scripts/src/services/engineProbe/compareOutlineTimings.ts` | Measures incremental outline cost in both orders   |
| `scripts/src/services/engineProbe/page/main.ts`             | The test scene, its frames and the JSON it answers |
| `packages/genshin-engine/src/renderer/createPassTimer.ts`   | GPU time of each pass                              |
