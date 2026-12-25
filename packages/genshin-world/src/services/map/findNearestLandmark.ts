import type { JumpLandmark } from "#src/services/world/JumpLandmark";
import type { GroundPoint } from "genshin-engine";

import { computeGroundDistance } from "genshin-engine";

// The landmark standing nearest a point on the ground within the max distance, or none when no landmark is that near
export const findNearestLandmark = (
  landmarks: readonly JumpLandmark[],
  point: GroundPoint,
  maxDistance = Infinity,
): JumpLandmark | undefined => {
  let nearestLandmark: JumpLandmark | undefined;
  let nearestDistance = Infinity;
  for (const landmark of landmarks) {
    const distance = computeGroundDistance(landmark.position, point);
    if (distance <= maxDistance && distance < nearestDistance) {
      nearestLandmark = landmark;
      nearestDistance = distance;
    }
  }
  return nearestLandmark;
};
