import type { GroundPoint, TerrainBounds } from "genshin-engine";

import { describe } from "vitest";

// The four corners of a square's bounds, in the order a piece's outline walks them
export const createOutline = ({ maxX, maxZ, minX, minZ }: TerrainBounds): GroundPoint[] => [
  { x: minX, z: minZ },
  { x: maxX, z: minZ },
  { x: maxX, z: maxZ },
  { x: minX, z: maxZ },
];

describe.todo("createOutline");
