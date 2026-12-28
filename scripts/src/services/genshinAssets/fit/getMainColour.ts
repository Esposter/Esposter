import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { BuildingShaderProperty } from "#src/models/genshinAssets/fit/BuildingShaderProperty";
import { WHITE } from "#src/services/genshinAssets/fit/constants";
import { MAIN_COLOUR_PROPERTY } from "#src/services/genshinAssets/shared/constants";

// The main colour a building's or a prop's shader draws both its paint and its light under, and white for any other: a
// Grass's shader holds a main colour it never reads, and only a building's or a prop's has a tint beside it
export const getMainColour = ({ colors }: Pick<SceneMaterial, "colors">): Vector => {
  const [red, green, blue] = colors[MAIN_COLOUR_PROPERTY] ?? WHITE;
  return BuildingShaderProperty.DiffuseTint in colors ? [red, green, blue] : WHITE;
};
