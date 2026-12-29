import type { SceneMaterial } from "genshin-engine";

import { SnowCoverProperty } from "#src/models/genshinAssets/fit/SnowCoverProperty";
import { createHeightBlend } from "#src/services/genshinAssets/fit/createHeightBlend";

// How a stone's or an ice's snow meets what is under it, along the heights its material names
export const createSnowHeightBlend = ({
  floats,
}: Pick<SceneMaterial, "floats">): ReturnType<typeof createHeightBlend> =>
  createHeightBlend({
    contrast: floats[SnowCoverProperty.HeightContrast] ?? 0,
    inversion: floats[SnowCoverProperty.HeightInversion] ?? 0,
    offset: floats[SnowCoverProperty.HeightOffset] ?? 0,
    spread: floats[SnowCoverProperty.HeightSpread] ?? 0,
  });
