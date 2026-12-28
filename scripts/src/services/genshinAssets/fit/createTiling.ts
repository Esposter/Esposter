import type { SceneMaterial } from "genshin-engine";

import { BuildingShaderProperty } from "#src/models/genshinAssets/fit/BuildingShaderProperty";

// Where a layer of a material's texture is read for a point of its surface: as many times over the point's coordinates
// As its tiling says, and shifted by its offset
export const createTiling = (
  { colors }: Pick<SceneMaterial, "colors">,
  layer = "",
): ((uv: readonly [number, number]) => readonly [number, number]) => {
  const [scaleU, scaleV, offsetU, offsetV] = colors[`${BuildingShaderProperty.DiffuseTiling}${layer}`] ?? [1, 1, 0, 0];
  return ([u, v]) => [u * scaleU + offsetU, v * scaleV + offsetV];
};
