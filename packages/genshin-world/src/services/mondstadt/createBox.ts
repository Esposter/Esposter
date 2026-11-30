import type { BufferGeometry } from "three";

import { BoxGeometry } from "three";

// A box between two corners, non-indexed so that every part of one material merges into one geometry
export const createBox = (
  minX: number,
  minY: number,
  minZ: number,
  maxX: number,
  maxY: number,
  maxZ: number,
): BufferGeometry => {
  const box = new BoxGeometry(maxX - minX, maxY - minY, maxZ - minZ).translate(
    (minX + maxX) / 2,
    (minY + maxY) / 2,
    (minZ + maxZ) / 2,
  );
  const part = box.toNonIndexed();
  box.dispose();
  return part;
};
