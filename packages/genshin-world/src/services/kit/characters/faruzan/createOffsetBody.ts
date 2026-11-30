import type { KitBody } from "#src/models/kit/KitBody";

// A body the given metres ahead of another at its facing, and the given metres across it, as gcsim's offsets place a
// Point: forward runs along the facing's bearing, and across it lies the bearing a quarter turn to the right of that
export const createOffsetBody = (
  { facing, height, position }: KitBody,
  { forward, lateral }: { forward: number; lateral: number },
): KitBody => ({
  facing,
  height,
  position: {
    x: position.x - Math.sin(facing) * forward + Math.cos(facing) * lateral,
    z: position.z - Math.cos(facing) * forward - Math.sin(facing) * lateral,
  },
});
