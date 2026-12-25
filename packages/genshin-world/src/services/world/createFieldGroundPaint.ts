import type { RegionGroundPaint } from "#src/models/world/RegionGroundPaint";
import type { GroundPaint } from "genshin-engine";

import { GroundLayer } from "genshin-engine/terrainWorker";
import { Color } from "three";

// A ground painted as its terrain paints it: each layer lies where the tiles' cells are painted in it, the roads its
// Path, as fitted into its field of their shares, never by a slope or a height, and each layer paints the mean of the
// Base-map texels on its cells (a layer no texel stands on takes the ground's own colour). Its layers' weights also
// Place the flowers
export const createFieldGroundPaint = ({ colors, field }: RegionGroundPaint, groundColor: string): GroundPaint => {
  const getGroundLayerColors = (layer: GroundLayer) => {
    const color = new Color(colors[layer] ?? groundColor).getHex();
    return { color, patchColor: color };
  };
  return {
    layerColors: {
      [GroundLayer.Earth]: getGroundLayerColors(GroundLayer.Earth),
      [GroundLayer.Grass]: getGroundLayerColors(GroundLayer.Grass),
      [GroundLayer.Path]: getGroundLayerColors(GroundLayer.Path),
      [GroundLayer.Rock]: getGroundLayerColors(GroundLayer.Rock),
      [GroundLayer.Sand]: getGroundLayerColors(GroundLayer.Sand),
      [GroundLayer.Snow]: getGroundLayerColors(GroundLayer.Snow),
    },
    layerField: field,
    patchScale: 18,
    pathFalloff: 0.6,
    paths: [],
  };
};
