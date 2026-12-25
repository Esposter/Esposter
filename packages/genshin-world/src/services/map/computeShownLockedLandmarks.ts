import type { JumpLandmark } from "#src/services/world/JumpLandmark";

import { computeFilledAreaIds } from "#src/services/map/computeFilledAreaIds";
import { checkIsStatueKind } from "#src/services/statue/checkIsStatueKind";

// The locked landmarks the map marks: every one of an area that is lit, and the statue that lights one that is not, so
// A new player's map says where to go first
export const computeShownLockedLandmarks = (
  unlockedLandmarks: readonly JumpLandmark[],
  lockedLandmarks: readonly JumpLandmark[],
): JumpLandmark[] => {
  const filledAreaIds = computeFilledAreaIds(unlockedLandmarks);
  return lockedLandmarks.filter(({ areaId, kind }) => filledAreaIds.has(areaId) || checkIsStatueKind(kind));
};
