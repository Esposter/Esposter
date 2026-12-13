# Parity capture noise

The `WorldScreen` capture of the Genshin world's parity page differs from a repeat of the same code by about a tenth of its bound, so a regression of that size is invisible to `genshin:parity scenes compare`. This change finds the source of that run-to-run difference and pins it in the parity harness. It changes no scene's code.

## Scope

**Today.** `genshin:parity scenes compare` shoots each scene on the held frame clock, waits for each frame request while the page loads, takes a fixed settle window, and compares the still with its committed baseline. `LoginScreen` and `PropsFixture` hold exact across runs. `WorldScreen` does not: its runs split into clusters, and its still follows the count of frames drawn by the end of the settle window.

**What the change adds.** The pin that brings every pair of five pinned runs under a tenth of the bound, which is 0.1. It edits the harness and, only if the pin moves the still, the baseline and the constant's value. A pin is not a scene branch.

## How it works

```mermaid
flowchart TD
  LOAD["Load: each frame request waits for its frame"] --> PRE["Frames drawn before ready"]
  PRE --> SETTLE["Settle window: the held clock steps each frame"]
  SETTLE --> AA["Temporal anti-aliasing jitter follows the frames drawn"]
  AA --> SHOT["Still of the settled frame"]
  SHOT --> CMP{"Mean difference against the baseline"}
  CMP -->|"under the bound"| PASS["Pass"]
  CMP -->|"over the bound"| FAIL["Fail: a regression or the noise"]
```

The first two steps and the held clock are the harness's; the anti-aliasing step is the scene's own post chain, which the harness only reads. The open question is which of the frames drawn the jitter follows, and the sections below record what was measured and what was ruled out.

## The WorldScreen capture's variance

Task 1.1 measured what moves the WorldScreen still between runs of unchanged code. The bound is 0.1 in the code, so the criterion of task 1.1, a tenth of it, is 0.01. Every figure is the mean difference between two runs, as a percentage of full scale, over every pair of the five runs.

- **Sky held only** (`heldMinutes`, released at the settle window): runs 1 to 3 at 0.0001 to 0.0009; run 4 against runs 1 to 3 at 0.054, with 11.7 percent of pixels differing and a largest step of 205. The residual is time-driven animation that accumulated while the page loaded.
- **Frame clock held through the load** (`performance.now` held, and moved by each settle frame; the sky runs from it): five runs, ten pairs. Two runs were identical (0.0000); the other nine ran 0.053 to 0.084. LoginScreen and PropsFixture were exact in all five runs.
- **The same, with a counter on the load frames** (pre-ready frames 223, 227, 66, 104 and 245): ten pairs from 0.0049 (runs 1 and 3, 2.6 percent of pixels, largest step 60) to 0.084. Frame count does not sort the runs into their outcomes. LoginScreen was exact in three runs and 0.03 percent against its baseline in two (about 10 percent of pixels), so the hold is not yet clean for LoginScreen either.
- **Frame clock held, plus 15 seconds of real-time frames before the settle window** with the clock not moved: ten pairs from 0.037 to 0.084. LoginScreen moved 0.03 to 0.05 percent against its baseline in every run, so the wait is rejected.

Ruled out by measurement:

- **A global offset.** A sub-pixel shift search finds zero the best match in the pairs tried, so the differences are per object, not the whole frame moving.
- **Timers or wall-clock reads in the render path.** The engine's only `setInterval` is the music player's.
- **Temporal jitter.** The parity page provides the witness, which switches the post chain to SMAA and keeps no temporal history.
- **Frame-count parity.** Runs 1 and 3 differ in pre-ready frames by a factor of three and nearly agree.

Not ruled out: the differences are edge-only, on the character, the statue and the foliage. That fits the toon outline pass. `SharedToonOutlinePassNode` builds its outline materials the first time a view meets them, and its `compileAsync` waits for the GPU to go idle, so a silhouette can draw before or after its pipeline exists. This is not measured.

One batch run failed in `openParityPage` at `clock.pauseAt` with "Cannot fast-forward to the past", and its capture was excluded from the figures above. Its cause and fix are in "Paused clock margin".

The first series ran its held clock from a scratch copy outside the repository. The committed `holdFrameClock` (under Pinned world clock) follows the same approach: the page's `performance.now` held in an init script, and a step before each settle frame.

## Pinned world clock

The held clock is the page's only clock for the capture. `holdFrameClock` (`scripts/src/services/genshinParity/shared/holdFrameClock.ts`) holds `performance.now` and steps it with `parityStepFrameClock`, and it also replaces `Temporal.Now.instant` with `PARITY_WORLD_START_MS` plus the same held time, the scripted clock's pin in genshin-phases. The page's `Date` fake does not reach `Temporal.Now`, which reads the machine's clock, so the hold replaces `Temporal.Now` as well, and the world's clock (`worldNow`, the spawns, the outcrops and the timers) moves only with the frames.

The sky is held by the same clock, and nothing else in the capture pins it. The game minute starts at `WINDRISE_START_MINUTES` (no `heldMinutes` reaches the WorldScreen fixture) and advances by the frame delta, the cloud drift integrates that delta, and the wind's TSL `time` reads `performance.now` (three's `NodeFrame`). Weather draws `Math.random` each frame, which reaches no pixel in Windrise's clear weather. This shape is measured by the desktop compare named in task 1.1, not yet by a run; the figures above are the earlier tree's.

## Held frame clock, five runs

The frame clock is held through the load (`performance.now` stands still in an init script, and each settle frame moves it on before the frame runs: `isFrameClockHeld`, `captureScene`). Every figure is `scenes compare` on a fresh worktree, the captures served from its own source.

- **Untouched, against the baseline written before the hold.** LoginScreen 0.0000 in five runs of five, PropsFixture 0.0000. WorldScreen against its baseline 0.1176, 0.2284, 0.2516, 0.2892 and 0.2144 percent. Pairwise, the five WorldScreen captures differ by 0.08 to 0.18 percent (20 to 61 percent of pixels). No run of this series reads LoginScreen above zero.
- **Held, with the baseline rewritten from one held run.** LoginScreen 0.0000 and PropsFixture 0.0000 in ten runs of ten. WorldScreen against the rewritten baseline 0.0654, 0.0656, 0.0524, 0.0526 and 0.0007 percent; pairwise 0.0024 to 0.0690 (up to 13.8 percent of pixels). The runs split into two clusters, about 0.065 and about 0.001, and the source of that split is not isolated. Tasks 1.1a to 1.1c stay open.
- **The bound** `SCENE_MAX_MEAN_DIFFERENCE_PERCENT.WorldScreen` is 0.001 on the pinned tree (see "Pinned draw count"). On the held-clock trees measured here it was 0.1, the smallest round value above the largest run of the fixed load wait series below (0.0952 percent). LoginScreen and PropsFixture stay at zero.
- **Environment, not the scene.** Commit 35533ac6d9 made `genshin-interface` build as Vapor, and its dist imports Vapor helpers that Vue 3.6.0-rc.18 does not export, so Node's import of the parity scripts fails (`genshin-world/definitions` reaches the interface root). The captures were run against the pre-Vapor interface dist, copied into the worktree for the Node side only; the parity page itself is served from source. The main checkout's interface dist is that same pre-Vapor build.

## Fixed load wait, five runs

A load step waited for the page's frame request for two seconds at most (`FRAME_REQUEST_WAIT_MS`), and one first frame that came later expired that wait and switched it off for the rest of the load. On the TresJS build, `LoginScreen` took ten steps with one expiry; on the converted build it took ten with none, and the frames drawn before its still differed, 42 against 43 post-chain draws. So the still depended on how fast the first frame arrived. The load now waits up to the page's ready timeout for each frame (`waitForRequestedFrame(page, PARITY_READY_TIMEOUT_MS)`), and a page with no frames pays that timeout once.

Five runs of the untouched tree against a baseline written by the same harness: LoginScreen 0.0000 and PropsFixture 0.0000 in five of five. WorldScreen 0.0069, 0.0523, 0.0654, 0.0067 and 0.0952 percent (3.9 to 15.4 percent of pixels). The WorldScreen split between about 0.007 and about 0.05 to 0.10 remains and its source is not isolated, so it is the floor this change measured rather than a removed cause. Pairwise, the five WorldScreen captures differ by 0.0008 to 0.0962 percent (0.5 to 16.1 percent of pixels), the largest pairs being run five against runs one and four. The bound stays at 0.1 because the largest run is 0.0952: it is not lowered further, and it is not raised. The largest pair sits at the bound, so a sixth run may read past it, and that is the gate's floor rather than a margin.

## Desktop compare

`genshin:parity scenes compare` on the desktop GPU is the latest read, at `3761e64282`, against the baselines and the 0.1 WorldScreen bound: LoginScreen and PropsFixture read 0.0000 percent, and WorldScreen reads 0.0955 percent (15.57 percent of pixels) against its bound. The read before it, at `d19a64f30f`, read 0.0954. Each is one run, so WorldScreen's run-to-run spread is not yet pinned (task 1.1).

## Five pinned runs

Five `scenes compare` runs on the desktop GPU at `c6badafd21`, each run's captures kept beside the others. Against the baselines, WorldScreen reads 0.0805, 0.0800, 0.0477, 0.0945 and 0.0955 percent (14.90, 14.87, 11.53, 15.33 and 15.52 percent of pixels). LoginScreen and PropsFixture read 0.0000 with no pixel differing in every run, and their captures are byte-identical across the five runs and to their baselines (LoginScreen `82fe30c2`, PropsFixture `36e28207`).

Pairwise, the five WorldScreen captures differ by 0.0030 to 0.1093 percent. The largest pairs are runs three against four and five, at 0.1093 percent (16.3 percent of pixels), and runs one against three and two against three sit at 0.085 to 0.086. The criterion of task 1.1, every pair under a tenth of the bound, is 0.01, so it is not met. The bound stays at 0.1: the largest run is 0.0955, so 0.1 is still the smallest round bound above every run, and no run of this tree exceeds it.

Against the baseline the five runs spread from 0.0477 to 0.0955 percent, and the source of that spread is not isolated, so task 1.1b's pin is not found.

## Settle-window source and the pins that did not hold

Tasks 1.1a to 1.1e on the queue's tip (`1999b6393d`). The probes were a scratch build that counts the outline pass's materials and draws, and a copy of the capture's steps that reads the count after each one; nothing of them is committed.

- **The outline is not the source (1.1a).** Three probe runs built two outline materials each, all of them before the settle frames, so the materials built per run do not differ. The outline pass drew 29, 32 and 34 times before ready, so the load's frame count varies from run to run.
- **The still follows the drawn count (1.1a).** Each probe still is paired with the count of draws at the end of its settle window. Stills that ended at the same count agree to 0.0012 and 0.0014 percent of full scale, while stills one count apart differ by 0.077 percent. The difference is on edges across the whole frame, not on one object. WorldScreen's temporal anti-aliasing steps its jitter by the frames drawn, so the frames drawn before the settle decide the jitter the still shows.
- **Reseeding the random source (1.1b, not kept).** The page's random source is drawn once a frame, since the weather's lightning check draws even in clear weather. Seeding it again at the settle start brought three probe stills to 0.0008 to 0.0017 percent of one another. Five `scenes compare` runs with that reseed still split into two clusters, 0.0038 to 0.1055 percent pairwise, and one run read 0.1055 against the 0.1 bound, so the reseed is not the pin and was not kept.
- **Pinning the drawn count, by the requested frames (1.1b, not landed).** A pin that pads the frames drawn before the settle to a fixed count was tried. The page's requested frames, the count the harness can read, passed 40 during WorldScreen's load, so that count is not the scene's own draw count, and the pin was not landed.
- **Pinning the drawn count, by the TRAA frames (1.1b, not kept).** The pad counts the frames WorldScreen's temporal anti-aliasing resolves (one `clearViewOffset` a frame, its jitter repeating every 32 frames) and draws with the clock held until the count reaches 40, then the settle starts. A first version spun forever on PropsFixture, which has no post pipeline and so never moves the count; the pad now runs only for a scene whose frames pass the anti-aliasing. Five `scenes compare` runs on that tree, against the original baselines: LoginScreen reads 0.0503 percent (14.25 percent of pixels) in all five, and the five are identical to one another, so the pin moves LoginScreen off its baseline (1.1d). WorldScreen reads 0.0750 in run 1 and 0.1100, 0.1103, 0.1102 and 0.1103 in runs 2 to 5, above the 0.1 bound in four. Pairwise, run 1 differs from runs 2 to 5 by 0.0961 to 0.0963 percent, while runs 2 to 5 differ among themselves by 0.0003 to 0.0017. The runs still form two clusters, so 1.1's criterion (every pair under 0.01) is not met, and the pin is discarded. The shared baselines were not written, so their hashes are the committed ones (LoginScreen `82fe30c2`, PropsFixture `36e28207`, WorldScreen `67ede6e9`).
- **The bound (1.1c).** `SCENE_MAX_MEAN_DIFFERENCE_PERCENT.WorldScreen` stays at 0.1. The unpinned tree's five runs read 0.0477 to 0.0955 against the baseline, so 0.1 is still the smallest round bound above them. The TRAA-count tree reads up to 0.1103, which is not a basis for a new bound, since that tree is discarded.
- **LoginScreen (1.1d).** LoginScreen is byte-identical to its baseline (sha256 `82fe30c2`) in every run of the committed tree, including the five reseed runs, so the two-state reading does not recur there. The TRAA-count pin is the one change that moves it, by 0.0503 percent in all five runs, and that is a finding against the pin, not a new LoginScreen baseline.
- **The clock.pauseAt failure (1.1e).** Traced apart from this series (see "Paused clock margin").
- **The jitter-cycle pin with a discarded warm-up (1.1b, not kept).** WorldScreen's page was padded, after its load, to the next multiple of 32 frame requests, the length of three's anti-aliasing jitter cycle (`TRAANode`), and it was loaded once and discarded before the measured load. The other two screens were not padded. A count fixed at 320 was tried first and refused: the load requested 949 frames before ready in a probe, so a fixed count below the load cannot be reached. Five `scenes compare` runs against a baseline written by this tree read WorldScreen at 0.0171, 0.0712, 0.0598, 0.0634 and 0.0833 percent of full scale, and pairwise at 0.0447 to 0.0982 percent, so no pair is under 0.01 and the 0.0017 agreement the TRAA-count tree recorded did not recur. LoginScreen and PropsFixture read 0.0000 in all five runs. The pin is discarded, and the three baselines are the committed ones (LoginScreen `82fe30c2`, PropsFixture `36e28207`, WorldScreen `67ede6e9`).

The pinned tree meets task 1.1's criterion: its runs and the mechanism are in "Pinned draw count", which supersedes the open sources named above.

## Pinned draw count

The still follows the temporal anti-aliasing's jitter. `TRAANode` advances its jitter index in `clearViewOffset`, which the render pipeline calls once per draw (`three/examples/jsm/tsl/display/TRAANode.js`), and the still's jitter is that index mod 32. So the draw count is the input to the still, and a pin fixes it.

The untouched tree's draws come from three sources, each read from a per-draw log (scratch probe, not committed):

- **Draws inside frames before ready.** The load steps the page to ready one frame each. Its last 26 to 28 steps draw 28 to 30 frames in all, and the steps to ready vary from 122 to 205 across runs with real time.
- **Settle draws.** The settle's 30 steps draw 31 or 32 frames. The page's fake clock fires a requested frame at each 16 ms boundary (`16 - ticks % 16`), and a 1000 / 60 ms step crosses two boundaries at a phase the load's steps set, so a step can draw twice.
- **Real-time draws.** A resize redraw draws a frame outside any clock step: the scene canvas's `ResizeObserver` calls `sceneLoop.redraw()` (`useSceneCanvas`) when its notification lands after the camera has mounted. In two of six runs of the pad below without the mount wait, one such draw landed in the load, and those two moved 0.064 percent from the other four though their totals matched.

Runs with equal totals agree (0.0075 percent for 61 against 61 on the untouched tree), and a total one draw apart differs by 0.065 to 0.069 percent.

The pin is in the harness only (`scripts/src/services/genshinParity/`):

1. `openParityPage` waits for the scene to mount (`checkSceneRendered`) and then `PARITY_MOUNT_SETTLE_MS` (1000 ms) of real time before its first held step, so the canvas's first resize notification lands before any frame is stepped.
2. `captureScene` pads with one-frame clock steps (`PARITY_CLOCK_STEP_MS`, 16 ms, the held clock unmoved) until `SCENE_DRAWN_FRAMES` (64) frames have drawn. `trackRequestedFrames`, the page's one wrap of `requestAnimationFrame`, counts a requested frame that submits GPU work. The pad is bounded by `SCENE_PAD_MAX_STEPS` (256), and a scene that draws too few frames is refused.
3. The settle moves the held clock by `PARITY_FRAME_MS` and the faked clock by 16 ms, so each settle step draws exactly one frame.

Measured on the pinned tree (base `60e0404692` with this change), with five official `scenes compare` runs in a private parity folder:

- WorldScreen against its pinned baseline: 0.000024, 0.000038, 0.000024, 0.000018 and 0.000073 percent of full scale (0.01 to 0.05 percent of pixels).
- WorldScreen pairwise: 0.000000 to 0.000067 percent, the largest between runs four and five.
- LoginScreen and PropsFixture: 0.0000 percent in all five runs, and their captures byte-identical across the five.

Five probe runs of the same flow with the mount wait logged 94 draws each, none outside a frame, and 28 or 29 load steps. Their pairwise differences were 0.0000 to 0.0001 percent.

The bound `SCENE_MAX_MEAN_DIFFERENCE_PERCENT.WorldScreen` is 0.001: the smallest round bound above the largest run (0.000073) that also holds every pair under a tenth of it (0.000067 is under 0.0001). LoginScreen and PropsFixture stay at zero.

The pin moves two baselines, so both are rewritten from the pinned tree: LoginScreen `82fe30c2` becomes `54d65f2e`, and WorldScreen `67ede6e9` becomes `5ddb8183`. PropsFixture stays `36e28207`. The pin moves LoginScreen because its draw count goes from 42 (10 load draws and 32 settle draws) to 94.

The untouched tree is the control: six probe runs in the same session read 0.0452 to 0.0957 percent against the old baseline, and their pairwise values reach 0.1026. Three further untouched runs with the per-draw log read 0.0078, 0.0659 and 0.0020 percent against it.

Known limits:

- The mount wait is a fixed real-time allowance, measured on this machine only. On a slower machine the first resize notification may still land after the camera, and a real-time draw would then go uncounted by the pad, since the pad counts only frames that submit GPU work.
- The WorldScreen captures are not byte-identical from run to run: a few pixels differ, inside the bound. That residual is not isolated.

## Paused clock margin

`clock.install` leaves the faked clock flowing with real time until `pauseAt` reaches the page. Paused at the install time, the pause asks the clock to go back once that gap has passed the clock's own timer (at most 100 ms), and Playwright refuses with "Cannot fast-forward to the past", as on a loaded machine. A scratch run that waits 300 ms between the two calls fails that way every time.

`openParityPage` pauses at `PARITY_CLOCK_PAUSE_MS`, a minute ahead, so the gap has to pass a minute to fail. The loaded page's `performance.now` still starts at the gap, as before, since Playwright replays a pause into a new document as a wall time alone. The margin moves the page's `Date`, which starts a minute in.

Rejected: a second attempt after a failed pause, which leaves the race and hides it.

## Key files

| File                                                                 | Role                                                                                      |
| :------------------------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| `scripts/src/services/genshinParity/shared/holdFrameClock.ts`        | the held frame clock and world clock the capture steps                                    |
| `scripts/src/services/genshinParity/shared/waitForRequestedFrame.ts` | the wait for each frame request during a load or a settle step                            |
| `scripts/src/services/genshinParity/shared/openParityPage.ts`        | the faked clock, the frame wait and the seeded random source, shared with the motion pass |
| `scripts/src/services/genshinParity/shared/trackRequestedFrames.ts`  | the page's frame-request mark, and its count of frames that submit GPU work               |
| `scripts/src/services/genshinParity/shared/constants.ts`             | the settle steps, the frame request wait and its poll                                     |
| `scripts/src/services/genshinParity/scenes/captureScene.ts`          | a scene's load and settle steps, then its shot                                            |
| `scripts/src/services/genshinParity/scenes/compareSceneCaptures.ts`  | the mean difference of a capture against its baseline                                     |
| `scripts/src/services/genshinParity/scenes/writeSceneBaseline.ts`    | writes the committed baselines                                                            |
| `scripts/src/services/genshinParity/scenes/constants.ts`             | `SCENE_MAX_MEAN_DIFFERENCE_PERCENT`, the bound each scene is held to                      |
| `packages/genshin-world/parity/main.ts`                              | the parity page's scene context and its witness                                           |
| `packages/genshin-world/src/components/World/Weather/Index.vue`      | the weather's per-frame lightning draw from `Math.random`, probed as a source             |
