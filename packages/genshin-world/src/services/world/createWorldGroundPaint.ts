import type { WindrisePlantsGround } from "#src/models/windrise/WindrisePlantsGround";
import type { RegionGroundPaint } from "#src/models/world/RegionGroundPaint";
import type { TerrainTileOptions } from "genshin-engine";

import { createFieldGroundPaint } from "#src/services/world/createFieldGroundPaint";
import { checkIsGroundPainted, createGroundLayerWeights, createGroundPaintColor } from "genshin-engine/terrainWorker";

// The world's ground painted: each region's own paint where its tiles lie, and Windrise's everywhere else, each layer
// Of a region no texel shows taking the ground's own colour
export const createWorldGroundPaint = (
  windrisePaint: RegionGroundPaint,
  regionPaints: readonly RegionGroundPaint[],
  groundColor: string,
  seed: number,
): Pick<TerrainTileOptions, "writeColor"> & Pick<WindrisePlantsGround, "getWeights"> => {
  const createPainter = (regionGroundPaint: RegionGroundPaint) => {
    const groundPaint = createFieldGroundPaint(regionGroundPaint, groundColor);
    return {
      field: regionGroundPaint.field,
      getWeights: createGroundLayerWeights(groundPaint),
      writeColor: createGroundPaintColor(groundPaint, seed),
    };
  };
  const windrisePainter = createPainter(windrisePaint);
  const regionPainters = regionPaints.map((regionPaint) => createPainter(regionPaint));
  const getPainter = (x: number, z: number) => {
    for (const painter of regionPainters) if (checkIsGroundPainted(painter.field, x, z)) return painter;
    return windrisePainter;
  };
  return {
    getWeights: (height, slope, x, z) => getPainter(x, z).getWeights(height, slope, x, z),
    writeColor: (colors, offset, height, slope, x, z) => {
      getPainter(x, z).writeColor(colors, offset, height, slope, x, z);
    },
  };
};
