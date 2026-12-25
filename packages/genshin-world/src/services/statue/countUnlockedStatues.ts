import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { parsePointLandmarkId } from "#src/services/world/parsePointLandmarkId";

// How many statues are among the unlocked landmarks, the Statues of the New Moon with the Statues of The Seven, since
// Each of either raises the Restorative Power
export const countUnlockedStatues = (unlockedLandmarkIds: Iterable<string>): number =>
  [...unlockedLandmarkIds].filter((landmarkId) => {
    const kind = parsePointLandmarkId(landmarkId)?.kind;
    return kind === LandmarkKind.StatueOfTheNewMoon || kind === LandmarkKind.StatueOfTheSeven;
  }).length;
