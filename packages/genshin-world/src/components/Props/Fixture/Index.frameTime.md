# Props fixture frame time: TresJS against vue-threejs-headless

This record is a parity-page measurement, not a vitest bench, so no suite regenerates it. It is the pilot's frame-time
gate (`openspec/changes/archive/2026-12-13-architecture-scene-components/design.md`, Pilot record). Rerun it by hand with the command below.

## Environment

- Browser: Microsoft Edge, launched by the parity page's Playwright (`channel: msedge`).
- GPU: AMD Radeon RX 7900 XT. CPU: AMD Ryzen 7 3700X, 31.9 GB RAM.
- OS: Windows 10 Home 10.0.19045. Node and pnpm as the repository pins them, Vue and three as the catalog pins them.
- Page: the parity page on Vite, `source` condition, viewport 1920 by 1080.
- Command: `GENSHIN_PARITY_PORT=<port> pnpm -C scripts genshin:parity bench --screen PropsFixture --frames 600 --warm 3000 --height 1080 --width 1920`,
  with the parity page served on that port.
- Each run is 600 frames on the real clock after a 3000 ms warm.

## The two builds

- **TresJS** is the `Props/Fixture/Index.vue` before the conversion (`TresCanvas` with `createTresRenderer`), with one
  bench-only line that was never committed: a publish of the renderer and scene into the scene context, so the page's
  bench could read them.
- **Package** is the committed fixture (`<SceneCanvas>` with the package's default renderer, the clear alpha and the ACES
  Filmic tone mapping as props). It publishes its canvas's renderer, scene and camera into the scene context on the
  canvas's ready event, through `SceneContextKey` as the post chains do. The record's bench-only line published the
  renderer and scene; the committed publish also hands the camera, which the frame bench does not read.

## Paired, idle (the gate)

Five pairs, each TresJS run then package run, on the landed tree. The GPU was not loaded by another process in the pass.

| Build   | Runs | Medians (ms)                 | Median of medians (ms) | Mean of medians (ms) | Slowest tenth (ms)           | Main thread busy (ms a frame) |
| :------ | ---: | :--------------------------- | ---------------------: | -------------------: | :--------------------------- | :---------------------------- |
| TresJS  |    5 | 0.20, 0.20, 0.20, 0.20, 0.30 |                   0.20 |                 0.22 | 0.40, 0.40, 0.40, 0.30, 0.50 | 0.3, 0.2, 0.2, 0.2, 0.3       |
| Package |    5 | 0.20, 0.30, 0.20, 0.30, 0.20 |                   0.20 |                 0.24 | 0.40, 0.40, 0.30, 0.40, 0.30 | 0.2, 0.3, 0.2, 0.3, 0.2       |

After the rebase onto the Vapor option, five runs of the package build alone read 0.20, 0.20, 0.20, 0.20 and 0.30 ms, the
same median and mean as the TresJS build.

Every median is a multiple of 0.10 ms, the finest step this measure reads. The two builds' medians are equal, and the
package's mean is one step above in two pairs and one step below in one. The gate reads the median, so it holds.
