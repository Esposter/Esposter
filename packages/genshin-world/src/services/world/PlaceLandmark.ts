import type { KresnikTorchLandmark } from "#src/models/world/KresnikTorchLandmark";
import type { Landmark } from "#src/models/world/Landmark";
import type { OfferingLandmark } from "#src/models/world/OfferingLandmark";
import type { RockLandmark } from "#src/models/world/RockLandmark";

import { LandmarkKind } from "#src/models/world/LandmarkKind";

// A landmark a player visits, reads off the map or jumps to: every landmark but a rock, an offering and a Kresnik's
// Torch, which are walked up to where they stand and are never a place to jump to or to resonate with
export type PlaceLandmark = Exclude<Landmark, KresnikTorchLandmark | OfferingLandmark | RockLandmark>;
// Every kind that is no such place, so a landmark left out of the type is left out of the check
const StandingLandmarkKindMap: Record<Exclude<Landmark, PlaceLandmark>["kind"], true> = {
  [LandmarkKind.KresnikTorch]: true,
  [LandmarkKind.Offering]: true,
  [LandmarkKind.Rock]: true,
};

export const checkIsPlaceLandmark = (landmark: Landmark): landmark is PlaceLandmark =>
  !(landmark.kind in StandingLandmarkKindMap);
