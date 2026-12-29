import type { IceTextures } from "#src/models/genshinAssets/fit/IceTextures";
import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { SurfacePoint } from "#src/models/genshinAssets/fit/SurfacePoint";
import type { Vector } from "#src/models/shared/Vector";
import type { SceneMaterial } from "genshin-engine";

import { CoverMaskProperty } from "#src/models/genshinAssets/fit/CoverMaskProperty";
import { IceShaderProperty } from "#src/models/genshinAssets/fit/IceShaderProperty";
import { computeIceTopColour } from "#src/services/genshinAssets/fit/computeIceTopColour";
import { computeMeanTexel } from "#src/services/genshinAssets/fit/computeMeanTexel";
import { NONE } from "#src/services/genshinAssets/fit/constants";
import { createSnowCover } from "#src/services/genshinAssets/fit/createSnowCover";
import { readIceDetail } from "#src/services/genshinAssets/fit/readIceDetail";
import { mapVector } from "#src/services/shared/mapVector";
import { mixVectors } from "#src/services/shared/mixVectors";
import { MathUtils } from "three";

// What a cracked ice's material draws at a point of its surface, as the program the game compiles for it computes it,
// Seen from past the distance its cracks fade over. Its sides are a tint as light as their detail map over the tint
// That lies under them, and its top a tint between a dark and a light one over its under layer, where the vertices'
// Colour paints a point for it and the material draws one at all. The shape of the ice lets a light of its own through
// Where it is thin, and snow lies over that. The top's texture is laid by the place in the world, one tile over some
// Hundred metres, so a part takes its mean, and sides laid by the mesh's second texture coordinates are read by its
// First, since their detail repeats too finely for a part to show. The ground's tint, which the game lays over ice seen
// From afar, leaves ice under snow as it is. The cube map it reflects is not read
export const createIcePaintReader = (
  material: SceneMaterial,
  { near, side, structure, top, underlayer }: IceTextures,
): ((point: SurfacePoint) => SurfacePaint) => {
  const { colors, floats, keywords } = material;
  const getColour = (name: IceShaderProperty): Vector => {
    const [red, green, blue] = colors[name] ?? NONE;
    return [red, green, blue];
  };
  const [sideTint, sideUnderlayer, glowTint] = [
    getColour(IceShaderProperty.Side),
    getColour(IceShaderProperty.SideUnderlayer),
    getColour(IceShaderProperty.StructureGlow),
  ];
  const [width = 1, height = 1, left = 0, down = 0] = colors[IceShaderProperty.SideTiling] ?? [];
  const isTopped = !keywords.includes("ENABLE_SIDE_CRACK_ONLY_ON");
  const topColour = isTopped ? computeIceTopColour(material, { top, underlayer }) : NONE;
  const topHeight = near ? computeMeanTexel(near).coverage : 0;
  const [edgeOffset = 0, edgeScale = 1] = colors[IceShaderProperty.TopEdge] ?? [];
  const edge = MathUtils.clamp(topHeight * edgeScale + edgeOffset, 0, 1);
  const topChannel = floats[IceShaderProperty.TopChannel] ?? 0;
  // This shader lays its snow whatever its material's switch for the mask says
  const coverSnow = createSnowCover({ ...material, floats: { ...floats, [CoverMaskProperty.Mask]: 1 } });
  return (point) => {
    const { uv, vertexColour } = point;
    const { light: sideLight } = readIceDetail(side, [uv[0] * width + left, uv[1] * height + down]);
    const { height: shapeHeight, light: shapeLight } = readIceDetail(structure, uv);
    const painted = isTopped ? (vertexColour[topChannel] ?? 0) : 0;
    const topShare = painted * (1 - painted * edge) + painted * edge;
    const sideColour = mapVector((channel) => sideLight * sideTint[channel] + sideUnderlayer[channel]);
    const ice = mixVectors(sideColour, topColour, topShare);
    const colour = mapVector((channel) => ice[channel] + shapeLight * glowTint[channel]);
    return { colour: coverSnow(colour, point, MathUtils.lerp(shapeHeight, topHeight, topShare)), glow: NONE };
  };
};
