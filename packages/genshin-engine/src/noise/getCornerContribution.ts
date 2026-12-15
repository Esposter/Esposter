import { takeOne } from "#src/services/shared/takeOne";

// Eight gradients around the circle, one picked for each corner of the grid by the shuffled table
const GRADIENTS_X = [1, -1, 1, -1, 1, -1, 0, 0];
const GRADIENTS_Y = [1, 1, -1, -1, 0, 0, 1, -1];
// One corner's share: a falloff of its distance, times its gradient's dot product with the offset to it
export const getCornerContribution = (gradientIndex: number, offsetX: number, offsetY: number): number => {
  const falloff = 0.5 - offsetX * offsetX - offsetY * offsetY;
  if (falloff < 0) return 0;
  const gradient = gradientIndex & 7;
  return falloff ** 4 * (takeOne(GRADIENTS_X, gradient) * offsetX + takeOne(GRADIENTS_Y, gradient) * offsetY);
};
