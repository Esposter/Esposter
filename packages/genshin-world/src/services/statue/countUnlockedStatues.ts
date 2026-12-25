import { checkIsStatueKind } from "#src/services/statue/checkIsStatueKind";
import { parsePointLandmarkId } from "#src/services/world/parsePointLandmarkId";

// How many statues are among the unlocked landmarks, the Statues of the New Moon with the Statues of The Seven
export const countUnlockedStatues = (unlockedLandmarkIds: Iterable<string>): number =>
  [...unlockedLandmarkIds].filter((landmarkId) => {
    const kind = parsePointLandmarkId(landmarkId)?.kind;
    return kind && checkIsStatueKind(kind);
  }).length;
