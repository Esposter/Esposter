# Props fixture frame time: TresJS against vue-threejs-headless

This record is a parity-page measurement, not a vitest bench, so no suite regenerates it. It is the pilot's frame-time
gate (`openspec/changes/architecture-scene-components/design.md`, Pilot record). Rerun it by hand with the command below.

## Environment

- Browser: Microsoft Edge 158.0.4370.61, launched by the parity page's Playwright (`channel: msedge`).
- GPU: AMD Radeon RX 7900 XT, driver 32.0.32029.2010. CPU: AMD Ryzen 7 3700X, 31.9 GB RAM.
- OS: Windows 10 Home 10.0.19045. Node v26.14.0, pnpm v12.28.0, Vue 3.5.47, three 0.187.0.
- Page: the parity page on Vite, `source` condition, viewport 1920 by 1080.
- Command: `GENSHIN_PARITY_PORT=3002 pnpm genshin:parity bench --screen PropsFixture --frames 600 --warm 3000 --height 1080 --width 1920`.
- Each run is 600 frames on the real clock after a 3000 ms warm. Each run's GPU load is sampled just before it.

## The two builds

- **TresJS** is the committed `Props/Fixture/Index.vue` (`TresCanvas` with `createTresRenderer`), with one bench-only
  change not committed: a publish of the TresJS ready payload into the scene context, so the page's bench can read it.
- **Package** is the converted fixture (`<SceneCanvas>` with the package's default renderer, the clear alpha and the
  ACES tone mapping the TresJS build had), the same publish removed.

## Idle, paired (the gate)

Both builds ran back to back with the GPU idle (total 9 to 13 percent).

| Build   | Runs | Median (ms) |  Fps | Slowest tenth (ms) | Slowest frame (ms, per run)  | Main thread busy (ms a frame) | GPU total (%)                |
| :------ | ---: | ----------: | ---: | -----------------: | :--------------------------- | :---------------------------- | :--------------------------- |
| TresJS  |    5 |        0.20 | 5000 |    0.30 (all five) | 1.00, 0.70, 0.70, 1.90, 2.10 | 0.3, 0.2, 0.2, 0.2, 0.2       | 9.8, 9.9, 9.6, 9.2, 10.8     |
| Package |    5 |        0.20 | 5000 |       0.30 to 0.40 | 1.80, 1.60, 0.90, 1.40, 0.90 | 0.3, 0.3, 0.3, 0.2, 0.2       | 13.5, 12.4, 12.2, 11.1, 11.2 |

Every median in both builds is 0.20 ms, so the medians resolve to 0.10 ms steps, the resolution this measure can tell two
builds apart at. The two builds are equal at that resolution.

## Contended (excluded)

Five TresJS runs at 16:33 to 16:39 recorded medians of 0.30 ms while another browser held the GPU at 240 to 270 percent.
They are not comparable with the paired idle runs above, and no package run was made under that load, so the contended
set is not a result. It shows the measure moves by one step (0.10 ms) with GPU load alone.
