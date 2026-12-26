import type { Landmark } from "#src/models/world/Landmark";
import type { ModelledLandmark } from "#src/models/world/ModelledLandmark";
import type { DomainEntranceLandmark } from "#src/services/world/DomainEntranceLandmark";

import { LandmarkKind } from "#src/models/world/LandmarkKind";

// A landmark built by a kit of its kind, where any other is drawn as the model of the prefab the game stands there
export type BuiltLandmark = Exclude<Landmark, DomainEntranceLandmark | ModelledLandmark>;
// Every kind a kit builds, so a kind with neither a kit nor a model fails to compile until one draws it
const BuiltLandmarkKindMap: Record<BuiltLandmark["kind"], true> = {
  [LandmarkKind.Building]: true,
  [LandmarkKind.Offering]: true,
  [LandmarkKind.Rock]: true,
  [LandmarkKind.Tree]: true,
};

export const checkIsBuiltLandmark = (landmark: Landmark): landmark is BuiltLandmark =>
  landmark.kind in BuiltLandmarkKindMap;
