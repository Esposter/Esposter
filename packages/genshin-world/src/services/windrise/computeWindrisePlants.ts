import type { PlantedTerrainTile } from "#src/models/shared/PlantedTerrainTile";
import type { WindrisePlantsGround } from "#src/models/windrise/WindrisePlantsGround";

import { placeTilePlants } from "#src/services/shared/placeTilePlants";
import { scatterTilePoints } from "#src/services/shared/scatterTilePoints";
import {
  FLOWER_CANDIDATE_COUNT,
  FLOWER_COLORS,
  FLOWER_MAX_SIZE,
  FLOWER_MIN_GRASS,
  FLOWER_MIN_SIZE,
  FLOWER_SPACING,
} from "#src/services/windrise/constants";
import { getSlope } from "#src/services/windrise/getSlope";
import { GroundLayer } from "genshin-engine/terrainWorker";
import { Color, MathUtils } from "three";

// Converted to the linear working space once
const flowerColors = FLOWER_COLORS.map((flowerColor) => new Color(flowerColor));
// Windrise's flowers on one finest tile, scattered over its square where the ground is grass above the water, the
// Tile's key their seed, so the same tile always grows the same flowers. Each stands on the ground, turned and sized
// At random, in one of the palette's colours
export const computeWindrisePlants = (
  key: number,
  size: number,
  { getHeight, getWeights, waterLevel }: WindrisePlantsGround,
): Pick<PlantedTerrainTile, "plantColors" | "plantMatrices"> => {
  const points = scatterTilePoints({
    candidateCount: FLOWER_CANDIDATE_COUNT,
    checkIsGround: (height, worldX, worldZ) =>
      getWeights(height, getSlope(getHeight, worldX, worldZ), worldX, worldZ)[GroundLayer.Grass] >= FLOWER_MIN_GRASS,
    getHeight,
    key,
    size,
    spacing: FLOWER_SPACING,
    waterLevel,
  });
  const plantColors = new Float32Array((points.length / 2) * 3);
  const plantMatrices = placeTilePlants({
    drawPlant: (plantIndex, random) => {
      // The terrain worker draws these and loads no package but three, so the colour is picked here, not by a shared
      // Helper. It is drawn after the scale, the order the plants have always been drawn in
      const plantScale = MathUtils.lerp(FLOWER_MIN_SIZE, FLOWER_MAX_SIZE, random());
      flowerColors[Math.floor(random() * flowerColors.length)]?.toArray(plantColors, plantIndex * 3);
      return plantScale;
    },
    getHeight,
    key,
    points,
    size,
  });
  return { plantColors, plantMatrices };
};
