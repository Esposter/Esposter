import type { SightTrailRibbon } from "#src/models/sight/SightTrailRibbon";

import { SIGHT_TRAIL_CAPACITY, SIGHT_TRAIL_POINT_CAPACITY } from "#src/services/elementalSight/constants";
import { describe } from "vitest";

// A ribbon with room for the sight's whole capacity of trails, each point a pair of vertices
export const createRibbon = (): SightTrailRibbon => {
  const vertexCount = SIGHT_TRAIL_CAPACITY * SIGHT_TRAIL_POINT_CAPACITY * 2;
  return {
    colors: new Float32Array(vertexCount * 3),
    indices: new Uint32Array(SIGHT_TRAIL_CAPACITY * (SIGHT_TRAIL_POINT_CAPACITY - 1) * 6),
    positions: new Float32Array(vertexCount * 3),
  };
};

describe.todo("createRibbon");
