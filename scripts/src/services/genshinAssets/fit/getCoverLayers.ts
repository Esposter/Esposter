import type { CoverLayer } from "#src/models/genshinAssets/fit/CoverLayer";
import type { SceneMaterial } from "genshin-engine";

import { BuildingShaderProperty } from "#src/models/genshinAssets/fit/BuildingShaderProperty";
import { takeOne } from "@esposter/shared";

// The endings of the names the game's shaders give a material's layers, in the order they lie
const LAYERS = ["", "_CopyID_1", "_CopyID_2"];
// The keyword each layer over a material's own surface is drawn under, with what its blend's names end in
const BLENDS = [
  { blend: "", keyword: "ENABLE_SECOND_TEX_ON" },
  { blend: "_CopyID_1", keyword: "ENABLE_SECOND_TEX_ON_COPYID_1" },
];
// The layers a building's or a prop's material lays over its own surface, such as Snezhnaya's snow, from the lowest. A
// Material's own surface takes the first layer's names, or names of its own where it is a sheet, and those over it take
// The names after. A material of another shader, which has no such layer to tint, has none
export const getCoverLayers = ({
  colors,
  keywords,
  textures,
}: Pick<SceneMaterial, "colors" | "keywords" | "textures">): CoverLayer[] => {
  const firstCover = textures[BuildingShaderProperty.LayeredDiffuseTexture] ? 0 : 1;
  return BLENDS.flatMap(({ blend, keyword }, index) => {
    const layer = takeOne(LAYERS, firstCover + index);
    const isLaid = keywords.includes(keyword) && `${BuildingShaderProperty.DiffuseTint}${layer}` in colors;
    return isLaid ? [{ blend, layer }] : [];
  });
};
