import type { LandmarkKind } from "#src/models/world/LandmarkKind";
import type { ModelledLandmark } from "#src/models/world/ModelledLandmark";

// A Kresnik's Torch, the small furnace that warms the cold round it in Snezhnaya, stood where the official map marks
// One. It is read from its own record and never from a region's data
export interface KresnikTorchLandmark extends ModelledLandmark {
  kind: typeof LandmarkKind.KresnikTorch;
}
