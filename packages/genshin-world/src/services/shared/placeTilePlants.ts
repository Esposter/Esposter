import { getTileOrigin } from "#src/services/shared/getTileOrigin";
import { createSeededRandom, takeOne } from "genshin-engine/terrainWorker";
import { Matrix4, Quaternion, Vector3 } from "three";

const UP = new Vector3(0, 1, 0);
const matrix = new Matrix4();
const rotation = new Quaternion();
const scale = new Vector3();
const translation = new Vector3();
// Stands each scattered point's plant on the ground at its height, turned at random about the up axis, and sized by
// The scale `drawPlant` returns. The tile's key plus one seeds the draws, which come in a fixed order: the rotation,
// Then whatever `drawPlant` draws, so a caller that draws more per plant draws it after the scale. `drawPlant` may also
// Write what it draws for the plant into the caller's own arrays, at `plantIndex`
export const placeTilePlants = ({
  drawPlant,
  getHeight,
  key,
  points,
  size,
}: {
  drawPlant: (plantIndex: number, random: () => number) => number;
  getHeight: (x: number, z: number) => number;
  key: number;
  points: Float32Array;
  size: number;
}): Float32Array => {
  const { back, left } = getTileOrigin(key, size);
  const plantCount = points.length / 2;
  const plantMatrices = new Float32Array(plantCount * 16);
  const random = createSeededRandom(key + 1);
  for (let plantIndex = 0; plantIndex < plantCount; plantIndex++) {
    const x = takeOne(points, plantIndex * 2);
    const z = takeOne(points, plantIndex * 2 + 1);
    translation.set(x, getHeight(left + x, back + z), z);
    rotation.setFromAxisAngle(UP, random() * Math.PI * 2);
    scale.setScalar(drawPlant(plantIndex, random));
    matrix.compose(translation, rotation, scale).toArray(plantMatrices, plantIndex * 16);
  }
  return plantMatrices;
};
