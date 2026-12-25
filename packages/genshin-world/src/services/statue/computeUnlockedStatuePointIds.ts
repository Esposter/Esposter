import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { parsePointLandmarkId } from "#src/services/world/parsePointLandmarkId";

// The scene points of the Statues of The Seven among the unlocked landmarks, the points an expedition's condition may
// Name
export const computeUnlockedStatuePointIds = (unlockedLandmarkIds: Iterable<string>): ReadonlySet<number> =>
  new Set(
    [...unlockedLandmarkIds].flatMap((landmarkId) => {
      const name = parsePointLandmarkId(landmarkId);
      return name?.kind === LandmarkKind.StatueOfTheSeven ? [name.pointId] : [];
    }),
  );
