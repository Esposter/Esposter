import type { Landmark } from "#src/models/world/Landmark";
import type { ModelledLandmark } from "#src/models/world/ModelledLandmark";

// Whether a landmark is drawn as the model of the prefab the game stands there: a waypoint, a statue or a domain's
// Door, save the one entrance the game draws as an effect alone
export const checkIsModelledLandmark = (landmark: Landmark): landmark is Landmark & ModelledLandmark =>
  "modelId" in landmark && Boolean(landmark.modelId);
