import type { Lamp } from "#src/models/lamps/Lamp";
import type { LampCells } from "#src/models/lamps/LampCells";
import type { LampTextures } from "#src/models/lamps/LampTextures";

import { createLampCellTexture } from "#src/lamps/createLampCellTexture";
import { createLampFalloffTexture } from "#src/lamps/createLampFalloffTexture";
import { createLampShadowTexture } from "#src/lamps/createLampShadowTexture";
import { createLampTexture } from "#src/lamps/createLampTexture";
import { listLampFalloffs } from "#src/lamps/listLampFalloffs";

// The textures of these lamps, listed by the cubes given (`computeLampCells`). None of them shines until its hour is
// Written into the lamps' own (`writeLampLights`)
export const createLampTextures = (lamps: readonly Lamp[], lampCells: LampCells): LampTextures => {
  const { falloffs, rows } = listLampFalloffs(lamps);
  return {
    cells: createLampCellTexture(lampCells),
    counts: lampCells.counts,
    falloffs: createLampFalloffTexture(falloffs),
    lamps: createLampTexture(lamps, rows),
    origin: lampCells.origin,
    shadows: createLampShadowTexture(lamps),
  };
};
