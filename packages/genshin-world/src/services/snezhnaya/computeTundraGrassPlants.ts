import type { TundraGrassGround } from "#src/models/snezhnaya/TundraGrassGround";

import {
  TUNDRA_GRASS_CANDIDATE_COUNT,
  TUNDRA_GRASS_MAX_GRASS,
  TUNDRA_GRASS_MAX_SIZE,
  TUNDRA_GRASS_MIN_GRASS,
  TUNDRA_GRASS_MIN_SIZE,
  TUNDRA_GRASS_MIN_SNOW,
  TUNDRA_GRASS_SPACING,
} from "#src/services/snezhnaya/constants";
import {
  computeScatterPoints,
  createSeededRandom,
  getTerrainTileColumn,
  getTerrainTileRow,
  GroundLayer,
  takeOne,
} from "genshin-engine/terrainWorker";
import { MathUtils, Matrix4, Quaternion, Vector3 } from "three";

const UP = new Vector3(0, 1, 0);
const matrix = new Matrix4();
const rotation = new Quaternion();
const scale = new Vector3();
const translation = new Vector3();
// The tundra grass on one finest tile, scattered over its square where snow lies over grass: the snow covers the
// Ground and the grass shows through it in tufts, so a point takes grass only while its grass share stays under a
// Meadow's. The tile's key seeds it, so the same tile always grows the same tufts, each turned and sized at random
export const computeTundraGrassPlants = (
  key: number,
  size: number,
  { getHeight, getWeights, waterLevel }: TundraGrassGround,
): Float32Array => {
  const left = getTerrainTileColumn(key) * size;
  const back = getTerrainTileRow(key) * size;
  const points = computeScatterPoints({
    candidateCount: TUNDRA_GRASS_CANDIDATE_COUNT,
    checkIsAccepted: (x, z) => {
      const worldX = left + x;
      const worldZ = back + z;
      const height = getHeight(worldX, worldZ);
      if (height < waterLevel) return false;
      const weights = getWeights(height, worldX, worldZ);
      return (
        weights[GroundLayer.Snow] >= TUNDRA_GRASS_MIN_SNOW &&
        weights[GroundLayer.Grass] >= TUNDRA_GRASS_MIN_GRASS &&
        weights[GroundLayer.Grass] <= TUNDRA_GRASS_MAX_GRASS
      );
    },
    seed: key,
    size,
    spacing: TUNDRA_GRASS_SPACING,
  });
  const plantCount = points.length / 2;
  const plantMatrices = new Float32Array(plantCount * 16);
  const random = createSeededRandom(key + 1);
  for (let plantIndex = 0; plantIndex < plantCount; plantIndex++) {
    const x = takeOne(points, plantIndex * 2);
    const z = takeOne(points, plantIndex * 2 + 1);
    translation.set(x, getHeight(left + x, back + z), z);
    rotation.setFromAxisAngle(UP, random() * Math.PI * 2);
    scale.setScalar(MathUtils.lerp(TUNDRA_GRASS_MIN_SIZE, TUNDRA_GRASS_MAX_SIZE, random()));
    matrix.compose(translation, rotation, scale).toArray(plantMatrices, plantIndex * 16);
  }
  return plantMatrices;
};
