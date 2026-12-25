import { LandmarkKind } from "#src/models/world/LandmarkKind";

// Whether a landmark of this kind is a statue, which lights its area on the map and raises the Restorative Power, the
// Statue of the New Moon as the Statue of The Seven does
export const checkIsStatueKind = (kind: LandmarkKind): boolean =>
  kind === LandmarkKind.StatueOfTheNewMoon || kind === LandmarkKind.StatueOfTheSeven;
