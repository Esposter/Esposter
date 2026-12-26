import type { LandmarkModelId } from "genshin-world/definitions";

import { GadgetIdLandmarkModelIdMap } from "#src/services/genshinAssets/landmarks/GadgetIdLandmarkModelIdMap";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The model a scene point's gadget is drawn as. A gadget the map does not know, as a new version may stand, is an error
// Rather than a landmark drawn as nothing
export const getLandmarkModelId = (gadgetId: unknown): LandmarkModelId => {
  const modelId = GadgetIdLandmarkModelIdMap.get(gadgetId);
  if (!modelId)
    throw new InvalidOperationError(
      Operation.Read,
      String(gadgetId),
      "is a scene point's gadget with no landmark model",
    );
  return modelId;
};
