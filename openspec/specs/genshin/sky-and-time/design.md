# Sky and time

Genshin's landscapes are as much sky as ground. The dawn is apricot (`{data-root}/genshin-parity/captures/login-dawn.mkv` is apricot on the horizon under blue), the afternoon a high clear blue, the dusk indigo and gold (`{data-root}/genshin-parity/captures/world-weather-turn.dusk.mkv` shows apricot and gold cloud edges), and the night deep blue under a large moon, and the whole world is lit to match. So the sky is the one source of every colour the [rendering style](../rendering-style/design.md)'s materials, fog and post chain read: a region describes its day as a handful of keyframes, and the clock moves the world through them.

## How it works

```mermaid
flowchart TD
  F[Frame's real seconds] --> C[Clock: minutes into the day, at its rate]
  C --> K{Keyframes either side of the minute}
  K --> S[Sky state: colours and strengths blended]
  C --> D[Sun on its path, moon opposite]
  D --> L{Between six and eighteen?}
  L -->|yes| SL[Light from the sun, no lower than its least height]
  L -->|no| ML[Light from the moon, no lower than its least height]
  S --> X{Crossing into another region, or a subarea with its own sky?}
  X -->|yes| B[Blended in from the sky left behind]
  X -->|no| W[Written into what the sky lights]
  B --> W
  SL --> W
  ML --> W
  W --> LU[Light, which the cascades follow]
  W --> CS[Clouds' shade: its cover, and the light it is carried along]
  CS -->|keeps off the ground under a bank| LU
  W --> HU[Hemisphere: sky and ground colours]
  W --> MU[Materials' rim, fog colour, god rays' colour]
  W --> SU[Sky uniforms: gradient, discs, stars, clouds]
  W --> G{A god rays' sun, and has the light turned far enough?}
  G -->|yes| GR[God rays' map redrawn]
  G -->|no| N[Nothing more]
```

- **The game's clock.** One in-game minute passes per real second, so a day lasts twenty-four minutes: dawn at six, noon at twelve, dusk at eighteen and midnight at twenty-four (`advanceGameClock`). A region starts at the hour its reference screenshots were taken, so Windrise loads at three in the afternoon. The clock carries its own rate, which the timescale command sets to zero to hold an hour still against a screenshot, or raises to fast-forward the day. A reference of the game's holds the world screen's clock at its own minute (`heldMinutes`), and a witness view holds it while a tool draws one frame. Otherwise the clock runs from the moment the screen mounts, so a frame read at ready is the sky at whatever minute the load took, and a slower machine's load reads a later one. The browser test that reads the frame holds the clock at `WINDRISE_START_MINUTES` (`packages/genshin-world/src/services/windrise/constants.ts`), the hour a load starts at (`Index.browser.test.ts`, the World screen's).
- **The sun and the moon.** Both turn on one path, the same over every region (`SUN_PATH`): a circle that leans from overhead toward the north, a little west of it, with the sun a few degrees to its low side and the moon, always opposite the sun, as far to its high side. So the sun rises well north of due east just after six, stands highest at noon and sets a little south of due west just before eighteen (`computeSunDirection`), and the moon sets a dozen degrees south of where the sun does. The world is lit by the sun from six to eighteen and by the moon the rest, and a region's keyframes bring the light near zero at the two hours where one hands over to the other, so the swap never shows.
- **The light stops before its body does.** The game's shadows stop lengthening while the sun is still a dozen degrees up, and its disc goes on down without them. So the light stands no lower than `LEAST_LIGHT_HEIGHT`, whatever the sun or the moon does.
- **Keyframes, blended.** A region's day is a handful of `SkyKeyframe`s in order of their minute: the zenith and horizon colours, the light's colour and strength, the hemisphere's sky and ground colours and strength, the clouds' lit and shade colours, and how bright the stars are. `sampleSkyState` blends linearly between the two either side of the clock's minute, wrapping through midnight, into one `SkyState` that is reused every frame. The colours away from the sun and the two halos are a whole `SkyState`'s alone, as a scene solved for one hour sets them, so a keyframe cannot carry one that nothing would blend.
- **Each region has its own sky.** A region's sky is its keyframes and its settings: how much of the horizon's cloud banks it draws, how much cloud there is overhead and how solid either is, how much of its ground the clouds shade, the haze's density, base height, falloff and start, how high the horizon's colour reaches, and the grade the frame is shown through ([rendering style](../rendering-style/design.md)) (`RegionSky`, `RegionIdSkyMap`). A region with none of its own draws Windrise's. The region is that of the last area the camera stood in (`useCameraArea`), so the stretch between two outlines keeps the sky it had. Crossing into another region blends the sky, the haze and the clouds in over `WEATHER_TRANSITION_SECONDS`, eased in and out, from wherever they stood; the first region's is set at once (`useSky`). A subarea lit by a profile of its own has a whole sky of its own beside its region's (`subareaSkyMap`), blended in the same way as the camera enters and leaves its outline. Snezhnograd's four subareas share one, which is the region's sky with the city's own light, ambient, haze and grade. Its profile is "ESP_Zd70_ZDB_GJY", the one for its streets, where "ESP_Zd70_ZDB_Inside" is for its rooms and lights them warmer. By day its colours are the profile's; its night is solved against Zapolyarny Palace's picture, through the grade. Its sky has no cloud of its own overhead, since the picture's holds none, and a sky's settings hold at every hour, so its day has none either. A keyframe may hold a haze colour apart from its horizon's (`fogColor`), and one that holds none blends from its horizon's.
- **The sky drives the world's light.** `applySkyState` writes the state into everything it lights: the light's direction, colour and strength, which the cascades follow on their own; the hemisphere, whose colours are the shade; the materials' light direction, light colour and rim colour; the fog's colour, which is the horizon's; the god rays' colour; and the sky's own uniforms. Every write is to an existing value, each measured colour inverted straight into its uniform, so an hour passing rebuilds and allocates nothing.
- **The clouds shade the ground.** The game multiplies its cascades' shadow by its clouds' layer, read where the light through a point meets it, so ground far past the last cascade still stands in shade. `createCloudShadowNode` does the same with a tiled field of soft banks that each stand for a share of the ground (`computeCloudShadowField`): a region's `cloudShadowCover` is the share in shade, and at none its light is as it was. Snezhnaya's near hills are dark and its city bright under one moon because of it.
- **What no light falls on follows the light too.** An outline is an ink and a rim a glow of the horizon's colour, so neither dims with the sun on its own, and at night both would stand out against what they edge. `applyFallingLight` scales the two by the light on open ground, the hemisphere's and the sun's or moon's together, which is about one at noon, so a day's outlines are unchanged. Only the open world calls it: the login's scene is solved with its own.
- **The god rays' map follows the light in steps**, in a scene that draws them. Their one shadow map is redrawn once the light has turned by the angle `SUN_REDRAW_COSINE` sets, rather than every frame.

### The painted sky

The sky is the scene's background node (`createSkyNode`), drawn behind everything at no depth, so the fog and the god rays pass over it. It is painted rather than physical, since the game's skies are art-directed, and drawn as the game's own sky shader draws it, ported from its decompiled programs:

- **Top and bottom colours, toward the sun and away from it.** A ray's height is the share of a right angle it looks up; the sky's gradient texture carries the bottom colour up to its reach and gives way to the top's, and each of the two blends from its colour away from the sun to its colour toward it, by how far toward the sun the ray looks, cubed. A sky that tells no back colour from its front, as a region's keyframes do, draws one gradient all round, and one with no gradient of its own falls in a smoothstep (`DEFAULT_SKY_GRADIENT`).
- **A horizon halo** rides the gradient's other channel up to its own reach, toward the sun and, once the sun is up, all round.
- **The sun's halo** as three lobes of one falloff, each ten times wider and fainter, tighter toward the zenith, and **the moon's glow**, the sixth power of its closeness, as wide as the sky's `moonSize` and as bright as its keyframes set it. Snezhnaya's lights half its night sky, and a sky that sets none has none.
- **The sun's disc**, brighter than white so bloom lifts it where a scene draws bloom: the game draws the sun and moon as bodies of their own.
- **The moon's disc** opposite the sun, and **stars** scattered by cell noise, as bright as the keyframes' star strength.
- **Cloud banks along the horizon.** A sky with a cloud bank cover draws that share of a ring of painted clouds round the eye (`CloudBanks`). They are the login's own bank of cumulus, traced from the game ([login clouds](../login-screen/clouds/design.md)), as one instanced sprite in the sky's cloud colours. They are drawn at the far plane, so land however distant stands before them, and they move with the eye, as the sky does. Their record is read with the first region in reach whose sky draws any, so a session that never leaves the others reads none. Snezhnaya alone draws them so far.
- **Stepped clouds.** Unless a scene hands its sky a cloud layer of the game's own program, which then takes their place (the [login screen](../login-screen/README.md)): noise projected onto a plane overhead, so clouds shrink toward the horizon, is cut into cumulus with a hard edge and a stepped shade band, as the ground's ramp steps its light. Their lit and shade colours come from the keyframes, the sun's glow warms their edges, and they fade out near the horizon. The layer drifts downwind with the [wind](../vegetation/design.md), and its coverage is the region's.

## What it costs to run

- **A frame's sky is arithmetic.** Sampling walks a handful of keyframes with no callback and writes into the one reused state, so a frame allocates nothing. The bench beside `sampleSkyState` holds its cost flat from a region's handful of keyframes to four times as many.
- **The sky is one full-screen background**, with no dome mesh and no texture.

## Key files

| File                                                                | Role                                                                      |
| :------------------------------------------------------------------ | :------------------------------------------------------------------------ |
| `packages/genshin-engine/src/clock/advanceGameClock.ts`             | The clock moved on by a frame at its rate, wrapping at midnight           |
| `packages/genshin-engine/src/atmosphere/computeSunDirection.ts`     | The sun's direction at a minute of the day                                |
| `packages/genshin-engine/src/atmosphere/sampleSkyState.ts`          | The keyframes blended at a minute, and whether the sun or the moon lights |
| `packages/genshin-engine/src/atmosphere/applySkyState.ts`           | The sky state written into the light, the hemisphere and every uniform    |
| `packages/genshin-engine/src/nodes/createSkyNode.ts`                | The painted sky: gradient, sun, moon, stars and stepped clouds            |
| `packages/genshin-world/src/composables/useSky.ts`                  | The sky as the background, and the clock run every frame unless held      |
| `packages/genshin-engine/src/atmosphere/blendSkyState.ts`           | One sky part way to another, for keyframes and for regions                |
| `packages/genshin-engine/src/atmosphere/applyFallingLight.ts`       | The outlines and the rim dimmed with the light on open ground             |
| `packages/genshin-engine/src/atmosphere/createSunLight.ts`          | The light, its cascades and the clouds' shade that falls with them        |
| `packages/genshin-engine/src/atmosphere/computeCloudShadowField.ts` | The banks of shade over a tile of ground                                  |
| `packages/genshin-engine/src/nodes/createCloudShadowNode.ts`        | The shade read at a point, carried along the light                        |
| `packages/genshin-world/src/services/world/RegionIdSkyMap.ts`       | Each region's own sky, Windrise's for a region with none                  |
| `packages/genshin-world/src/components/World/CloudBanks/Index.vue`  | The cloud banks along a region's horizon                                  |
| `packages/genshin-world/src/services/windrise/windriseSky.ts`       | Windrise's day as keyframes, its clouds and its haze                      |
| `packages/genshin-world/src/services/snezhnaya/snezhnayaSky.ts`     | Snezhnaya's: its night measured, its other hours provisional; its city's  |
| `packages/genshin-world/src/services/windrise/constants.ts`         | The start hour                                                            |
| `packages/genshin-world/src/services/constants.ts`                  | The path the sun and the moon turn on (`SUN_PATH`)                        |

## Notes

- **The banks of shade are placed to one picture.** That the clouds shade the ground is the game's, and where they do is not known: the game moves its layer, and no file read gives its place. So the field's seed and its slide (`CLOUD_SHADOW_SEED`, `CLOUD_SHADOW_OFFSET`) are the ones that shade what Everfrozen Earth's reference shows in shade, and the banks stand still. That picture is a night's, and its share in shade is held through the day, as no published frame of the region by day is matched yet.
- **A set hour is a cut, not a sweep.** Setting the clock jumps the keyframes; only the running clock blends, so reduced motion needs nothing extra.
- **Weather is its own page.** A weather raises the sky's cloud cover and the fog's density over these keyframes, as the [weather](../weather/design.md) page describes.
- **A development command sets the clock.** `time` sets the hour in development. The game's Time screen, the [Menu time](../menu-time/design.md) screen, sets it for a reader as the game does.

## Decisions

- **One path solved from the moon, not from shadows.** A shadow's edge needs a flat receiver and a caster drawn right, and no reference gives both, while the moon itself is in view in a day's recording and in the palace's picture. The recording gives the moon's bearing and height for half an hour before dawn at known minutes, and the picture gives one more place at an unknown one. A path with a lean, a heading and a declination, turning a full circle a day, meets the recording within about a tenth of a degree and the picture exactly. It comes out highest three minutes from midnight, which nothing in the solve asks for.
- **The declination is checked by a second recording.** Over Stormterror's Lair the sun sets about twelve and a half degrees to the right of where the moon does, seen from one place, and the path says twelve and two thirds. A path with no declination would set both in one place.

## Sources

- The path: `{data-root}/genshin-parity/captures/yt-zPDi6WBJW9Y.mp4`, a fixed camera at Windrise through a whole day, a game minute a second from six in the morning, whose camera is the `windrise-statue-day` reference's; the moon is in view from its 1374th second to its end. And Zapolyarny Palace's picture, the `zapolyarny-palace-location` reference, through its own camera.
- The declination's check: [Teyvat Sunrise & Sunset Timelapse from Every Viewpoints, Part 1: Mondstadt](https://www.youtube.com/watch?v=jtC-Bte9q0c), the moon setting from 135 to 142 seconds and the sun from 166 to 172.
- The light's least height: `{data-root}/genshin-parity/captures/yt-w-63Sw6IP2w.mp4`, where the evening's shadows stop between its 348th and 354th second, ten to five in the afternoon, and stand still until the light is gone.

- The game's shadow pass, `{data-root}/genshin-parity/extracted/login/shaders/12321956/Shader#139/00006.hlsl`: the point in the world carried through "_cloudShadowTransform", the clouds' layer read there, and its share multiplied into the cascades' shadow.
- [Time](https://genshin-impact.fandom.com/wiki/Time), Genshin Impact Wiki, cached at `{cache-root}/genshin-wiki/Page_Time.json`, wikitext line 19: one in-game minute per real second, dawn, midday, dusk and midnight at six-hour marks, and the twenty-four-minute cycle.
- [Console platform development in Genshin Impact](https://docswell.com/s/UnityJapan/KWRPQ5-210617-unity-dojo20211mihoyozhenzhongyi), Zhenzhong Yi, Unity Dojo 2021: ambient light from spherical harmonics probes, which the hemisphere colours simplify.
- [SkyMesh](https://threejs.org/docs/pages/SkyMesh.html), three.js: the physical sky this page chooses not to use, since the game's skies are painted.

## Open

The checks of the day's length and the reference hour are the [spec's](spec.md) open items.

- [ ] **The afternoon and night skies read as a high clear blue and a deep blue under a large moon** — no source yet: no afternoon or night frame was read.
- [ ] **The sun keeps to its path's clock near the horizon** — not settled: over Stormterror's Lair the sky is already the orange of about six in the evening while the sun still stands clear of the mountains, where the path has it set a quarter of an hour before. A recording of a sunset at a known minute, its camera solved, settles it.
- [ ] **The morning's light leaves its least height when the path lifts the sun past it** — contradicted by `{data-root}/genshin-parity/captures/yt-w-63Sw6IP2w.mp4`: the shadows measured there stand still until past eight, an hour longer than the path's height says, and the rocks they fall on may be what holds them.
- [ ] **The moon's disc is one size over every region** — not settled: it is drawn as Windrise's recording measures it, and the palace's picture shows one about a fifth smaller.
- [ ] **The painted sky draws as the game's own sky shader does, ported from its decompiled programs** — contradicted by `{data-root}/genshin-parity/extracted/shaders/asm/sky/00000.asm` line 2: the programs are on disk as seven D3D disassemblies, `{data-root}/genshin-parity/extracted/shaders/asm/sky/00000.asm` to `00006.asm`, and no in-world sky frame was compared.
