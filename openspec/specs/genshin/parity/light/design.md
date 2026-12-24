# Parity light

The light pass recovers how the game lights its stone, from the exports the reference shows.

- **The stone's light is solved by regression, never searched.** `calibrate` solves a reference's stone light as the game's deferred pass casts it (`scripts/src/services/genshinParity/commands/calibrateCommand.ts`, `scripts/src/services/genshinParity/witness/solveStoneLight.ts`). Each interior pixel's reference colour is taken back into scene colour, less the glow and rim its material adds after lighting, leaving the part the haze lets through: the material's albedo times the toon ramp at its coordinate (facing the sun, scaled by its visibility from the witness's shadow target), plus the sky's spherical harmonics at its normal, plus a light fading with height over the ground by `STONE_HEIGHT_FALLOFF` (`packages/genshin-world/src/components/Login/Scene/Light.reference.ts`), all darkened by the scene's occlusion there, plus the stone's haze colour blended toward its sunward one by the scene's scatter at the scene's haze opacity. The model is linear in the ramp's knots, the harmonics' colours, that light's colour and the haze's two. Pixels are binned by part, depth, height, ramp coordinate and how far a face turns up, because the exports' texels do not line up with the reference's. The solve is non-negative least squares over the bins' means (`scripts/src/services/genshinParity/witness/solveStoneLight.ts`), over lights that can be: the ramp rises from none at its dark end without falling, its bends are held toward a straight line, the sky is a sum of lights from directions spread over the sphere, each lighting no face below none, and the height fall-off and haze colours are none or more. Those constraints are the reason rather than a tuning: left free, the lights cancel one another, a fading light goes red below none, and each tower takes a colour rising through its height. Each part's bins weigh the same, so a thin far tower counts as much as the walkway (`scripts/src/services/genshinParity/witness/groupStoneBins.ts`). Several references of one hour, separated by commas, are solved as one, each one's bins kept apart from the others' since two cameras show a face through different haze; references of different hours are refused (`scripts/src/services/genshinParity/witness/solveReferenceStoneLight.ts`). The solve prints its residual beside the bins' spread; `--write` publishes the light in the world's stone-light record under the reference's hour (`scripts/src/services/genshinParity/commands/calibrateCommand.ts`, `packages/genshin-world/src/services/login/readLoginData.ts`). `--self` solves against the exports as our scene draws them under its own light, a check that the solve models the renderer, and prints the residual against the published light (see Open). The haze over the stone has colours of its own, solved with the light (`scripts/src/services/genshinParity/witness/computeHazeResidual.ts`), while the cloud sea keeps the colours measured where it shows them (see the [spec's Open](spec.md)). A bin under thirty pixels is too few to read and is dropped, and a solve left with none fails rather than hand back a light of none (`scripts/src/services/genshinParity/witness/constants.ts`, `scripts/src/services/genshinParity/witness/groupStoneBins.ts`).

```mermaid
flowchart TD
  PIX["Interior pixels, colour taken back into scene colour"] --> BIN["Binned pixels"]
  BIN --> SOLVE["Non-negative least squares over the bins' means"]
  SOLVE --> RES["Residual printed beside the bins' spread"]
  RES --> PUB["--write publishes the light under the reference's hour"]
  RES --> SELF["--self checks the solve against the exports under our light"]
```

## Key files

| File                                                                  | Role                                                                        |
| :-------------------------------------------------------------------- | :-------------------------------------------------------------------------- |
| `scripts/src/services/genshinParity/commands/calibrateCommand.ts`     | Solves the stone light, prints the self-check residual, publishes the light |
| `scripts/src/services/genshinParity/witness/solveStoneLight.ts`       | The non-negative least-squares solve of the stone light                     |
| `scripts/src/services/genshinParity/witness/groupStoneBins.ts`        | Bins the reference's pixels by part, depth, height and ramp coordinate      |
| `scripts/src/services/genshinParity/witness/computeHazeResidual.ts`   | The haze's colours, solved with the light                                   |
| `packages/genshin-world/src/services/login/scene/LoginSkyStateMap.ts` | The cloud sea's colours for each sky state                                  |

## Open

- [ ] **The self check's margin** — no source yet: a recorded run of `pnpm --filter @esposter/scripts genshin:parity calibrate <reference> --self` that states the residual, since `calibrateCommand.ts` prints the error and its scale but sets no threshold for `--self`.
- [ ] **The self check finds the haze's blend, the rim's glow, the grade and the bloom** — no source yet: no commit, snapshot or report records those finds.
- [ ] **Left free, the lights cancel one another, a fading light goes red below none, and each tower takes a colour rising through its height** — no source yet: no solve run without these constraints is kept (the solver's comment above `solveStoneLight` in `scripts/src/services/genshinParity/witness/solveStoneLight.ts` narrates one with no output); the night case in `scripts/src/services/genshinParity/witness/solveStoneLight.test.ts`'s test "solves a scene a free solve would light below none to a light that never is", run with the constraints off, would settle it.
