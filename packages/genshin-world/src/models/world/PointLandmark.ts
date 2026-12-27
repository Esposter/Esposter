import type { BaseLandmark } from "#src/models/world/BaseLandmark";
import type { LandmarkArrival } from "#src/models/world/LandmarkArrival";
import type { ModelledLandmark } from "#src/models/world/ModelledLandmark";
import type { PointLandmarkKind } from "#src/models/world/PointLandmarkKind";

// A landmark at a transport point of the scene, which exploring jumps to
export interface PointLandmark extends BaseLandmark, ModelledLandmark {
  arrival: LandmarkArrival;
  kind: PointLandmarkKind;
}
