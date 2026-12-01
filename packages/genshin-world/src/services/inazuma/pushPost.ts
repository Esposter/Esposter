import { INAZUMA_POST_SIZE } from "#src/services/inazuma/constants";

// A post or a beam of the frame, centred on (x, z) and standing between two heights
export const pushPost = (boxes: number[][], x: number, z: number, minY: number, maxY: number): void => {
  boxes.push([
    x - INAZUMA_POST_SIZE / 2,
    minY,
    z - INAZUMA_POST_SIZE / 2,
    x + INAZUMA_POST_SIZE / 2,
    maxY,
    z + INAZUMA_POST_SIZE / 2,
  ]);
};
