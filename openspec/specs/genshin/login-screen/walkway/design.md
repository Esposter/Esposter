# Login walkway

The walkway the camera looks down: its pieces, each its fitted outline extruded from the walkway's underside to its stone, painted in the game's own tones and carved as the game's normal map carves it. Its pieces assemble ahead of the glide, so the walkway's far end is always being built as the camera nears it.

## How it works

```mermaid
flowchart TD
  DIST{"Camera's distance ahead of the piece"}
  DIST -->|"beyond the rise's start"| HIDDEN["Not standing, so no shadow either"]
  DIST -->|"within the rise"| RISE["Rising from below, carried past its place"]
  RISE --> SETTLE["Settles into its place"]
```

- **The walkway is 23 pieces, each one outline**, though the count is unconfirmed (see the [spec's Open](spec.md)). Each piece is its fitted outline extruded from the walkway's underside up to its stone, at the height most of its tops stand at, seen from above (`packages/genshin-world/src/services/login/walkway/createLoginWalkwayPieces.ts`). Its curbs and its lanes' borders are traced from above and extruded over the piece to their own heights, whose sizes are open (see the spec's Open), so near the camera the curbs widen its outline and stand their inner faces as the game's do. Every copy of a piece is an instance of one batch, and each piece rises on its own.
- **The paint is a plan read from the game's own textures.** Each piece's tops are drawn into a plan of one copy of the walkway through their own texture coordinates and the textures their materials hold (`fitLoginPaving`, `scripts/src/services/genshinAssets/fit/fitLoginPaving.ts`). The pattern repeats twice a copy, as the wings stand, so the plan is folded onto that repeat, each cell the mean of its repeats; the repeat's length and the cell size are not yet read from the record (see Open). Folding also averages out the speckle each repeat paints differently (`foldPlanRepeats`, `scripts/src/services/genshinAssets/fit/foldPlanRepeats.ts`).
- **Three tones are read from the plan.** The plan is read as three tones, as the door's front is (`fitPlanTones`, `scripts/src/services/genshinAssets/fit/fitPlanTones.ts`): the middle lane's paler bricks, the side lanes' and the wings' darker pockets, and the stone between. Three is the reading kept: five tones are believed to score worse on the walkway's structure than three, and a single tone with darker pockets to miss its mean colour by far more, though no scoring run of either is kept (see Open).
- **The paint is drawn once and read where each piece stands.** The tones are filled once as smooth curves into a texture of the repeat. Each piece reads it where its own geometry stands, and the plan repeats along the copy (`createPlanCanvasNode`, `packages/genshin-world/src/services/login/shared/createPlanCanvasNode.ts`), so every copy and every rising piece carries its own paint.
- **The carving is relief, not a dark line.** The game paints no dark line on its paving. Its stone's normal map carves each pocket's rim as a bevel and each joint between two bricks as a groove, and the low sun leaves the rims turned from it dark, the carving the recording is expected to show (see the spec's Open). The fit reads that normal map over the same plan (`fitLoginPaving`, `scripts/src/services/genshinAssets/fit/fitLoginPaving.ts`). A rim is where the normal tilts past the split between the flat stone and its bevels beside a pocket's edge; a groove is the stone tilted anywhere else, the joints and the lanes' borders. Both carry their median slope, width and direction.
- **The scene draws the carving as depth.** The pockets and grooves are drawn into one canvas (`createLoginPaving`, `packages/genshin-world/src/services/login/walkway/createLoginPaving.ts`), blurred over the rim's width into the stone's depth, and each top's normal is tilted by that depth's slopes. The scene's own sun and sky then light the carving at every hour. Dark lines drawn over the paint are believed to score the walkway worse than relief does, though no score of the dark-line variant is kept (see Open).
- **The walkway assembles ahead of the camera.** The recording's walkway is read to end a fixed distance ahead however far the world has moved (see the [spec's Open](spec.md)), its far blocks stacked above its surface as they rise into place. Each piece rises from 3 metres down at 17.5 metres ahead, carries 0.45 metres past its place and settles into it by 13.5 metres, its span staggered by up to 2 metres of its neighbours' (`getLoginWalkwaySink`, `packages/genshin-world/src/services/login/walkway/getLoginWalkwaySink.ts`, `packages/genshin-world/src/services/login/walkway/constants.ts`). These rows are read by eye off the recording, where its walkway settles and ends, so they stay provisional until the login title rows (`login-day-title`, `login-dawn-title`, `login-night-title`) read them. Its far blocks stack over the surface by `LOGIN_WALKWAY_RISE_OVERSHOOT` (`packages/genshin-world/src/services/login/walkway/constants.ts`), a step the game's export does not show at that size (see Open). A piece past the rise does not stand at all, so neither it nor its shadow shows before its turn (`packages/genshin-world/src/services/login/walkway/createLoginWalkway.ts`, whose `update` places each copy each frame).
- **The exports' walkway assembles the same way.** `sinkLoginWitnessWalkway` (`packages/genshin-world/src/services/login/walkway/sinkLoginWitnessWalkway.ts`) assembles the exports' own walkway pieces as ours do, so the stand-in is compared with the export at the same stage of assembly.

## Tests

- `createLoginWalkwayPieces.test.ts` holds each piece's span from its underside to its curbs' tops, each about its own middle, and no piece standing past the widest (`packages/genshin-world/src/services/login/walkway/createLoginWalkwayPieces.test.ts`).
- `getLoginWalkwaySink.test.ts` covers how far each piece stands under its place as the walkway assembles (`packages/genshin-world/src/services/login/walkway/getLoginWalkwaySink.test.ts`).

## Key files

| File                                                                            | Role                                                                             |
| :------------------------------------------------------------------------------ | :------------------------------------------------------------------------------- |
| `packages/genshin-world/src/services/login/walkway/createLoginWalkwayPieces.ts` | The walkway's pieces, each its fitted outline extruded to its top, curbs over it |
| `packages/genshin-world/src/services/login/walkway/createLoginPaving.ts`        | The walkway's paint over its repeat, and its pockets and grooves as relief       |
| `packages/genshin-world/src/services/login/walkway/createLoginWalkway.ts`       | The walkway's one batch, each copy's pieces placed on the glide each frame       |
| `packages/genshin-world/src/services/login/walkway/getLoginWalkwaySink.ts`      | How far under its place a piece stands as the walkway assembles                  |
| `packages/genshin-world/src/services/login/walkway/sinkLoginWitnessWalkway.ts`  | The exports' walkway pieces assembling as ours do, for the stand-in table        |
| `packages/genshin-world/src/services/login/walkway/constants.ts`                | The walkway's rise, settling and curb heights                                    |
| `packages/genshin-world/src/services/login/shared/createPlanCanvasNode.ts`      | A part's plan drawn once into a canvas and read where its geometry stands        |
| `scripts/src/services/genshinAssets/fit/foldPlanRepeats.ts`                     | A plan folded onto the repeat of its pattern, over blocks of its cells           |
| `scripts/src/services/genshinAssets/fit/fitPlanTones.ts`                        | A surface's texture read as the tones it paints a plan in, as loops              |

## Open

Items this page shares with the [walkway spec](spec.md) are kept there.

- [ ] **Each cell is the mean of its repeats over two centimetres a side, and the pattern repeats twice a copy onto an 8 metre repeat** — no source yet: the hosted walkway record is not on disk, so the fold's block size and the repeat length are not read from it; the fit's own constants (`scripts/src/services/genshinAssets/fit/fitLoginPaving.ts`'s `CELL_SIZE`, `PLAN_SIZE`, `PAINT_BLOCK_CELLS` and `PAINT_REPEATS`) hold the same values, and no game file this pass read states the pattern's repeat.
- [ ] **the far blocks stack over the surface in steps of about 15 centimetres** — contradicted by `{data-root}/genshin-parity/extracted/login-layout/16000354/GameObject/LoginScene_Bridge01_01_Vo.json` line 44, with its mesh `{data-root}/genshin-parity/extracted/login/Mesh/LoginScene_Bridge01_01_Vo.obj`: all but three pieces (7, 9 and 13) have rest tops between 0.3034 and 0.3168 metres, and those three stand 0.2258 metres lower, so no step in the export is near 15 centimetres (the page's own value: about 15 centimetres).
- [ ] **Three tones score the walkway's structure better than five, and a single tone with darker pockets misses its mean colour by far more** — no source yet: no scoring run of the tone counts is kept in `{data-root}/genshin-parity/comparisons/`.
- [ ] **Dark lines drawn over the paint scored the walkway worse than relief does** — no source yet: no score of the dark-line variant is kept.
