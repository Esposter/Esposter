import type { SightTrailRibbon } from "#src/models/sight/SightTrailRibbon";

import { SIGHT_TRAIL_FADE, SIGHT_TRAIL_LIFT } from "#src/services/elementalSight/constants";
import { takeOne } from "@esposter/shared";

// A trail's points as a strip of two vertices each, the pair across the trail at its width and as bright as the trail's
// Fade leaves it there, from the vertex and index it starts at. Each segment between two pairs is two triangles
export const writeTrail = (
  { colors, indices, positions }: SightTrailRibbon,
  points: Float32Array,
  pointCount: number,
  acrossX: number,
  acrossZ: number,
  vertexStart: number,
  indexStart: number,
): void => {
  for (let index = 0; index < pointCount; index++) {
    const x = takeOne(points, index * 3);
    const y = takeOne(points, index * 3 + 1);
    const z = takeOne(points, index * 3 + 2);
    const left = (vertexStart + index * 2) * 3;
    const right = left + 3;
    const brightness = 1 - SIGHT_TRAIL_FADE * (index / (pointCount - 1));
    positions[left] = x + acrossX;
    positions[left + 1] = y + SIGHT_TRAIL_LIFT;
    positions[left + 2] = z + acrossZ;
    positions[right] = x - acrossX;
    positions[right + 1] = y + SIGHT_TRAIL_LIFT;
    positions[right + 2] = z - acrossZ;
    colors.fill(brightness, left, left + 3);
    colors.fill(brightness, right, right + 3);
  }
  for (let segment = 0; segment < pointCount - 1; segment++) {
    const first = vertexStart + segment * 2;
    const offset = indexStart + segment * 6;
    indices[offset] = first;
    indices[offset + 1] = first + 2;
    indices[offset + 2] = first + 1;
    indices[offset + 3] = first + 1;
    indices[offset + 4] = first + 2;
    indices[offset + 5] = first + 3;
  }
};
