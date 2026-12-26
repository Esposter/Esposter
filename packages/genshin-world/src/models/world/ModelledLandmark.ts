import type { BaseLandmark } from "#src/models/world/BaseLandmark";

import { baseLandmarkSchema } from "#src/models/world/BaseLandmark";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { z } from "zod";

// A landmark the game stands a prefab of its own at, drawn as the model fitted from it
export interface ModelledLandmark extends BaseLandmark {
  modelId: LandmarkModelId;
}

export const modelledLandmarkSchema = baseLandmarkSchema.safeExtend({
  modelId: z.enum(LandmarkModelId),
}) satisfies z.ZodType<ModelledLandmark>;
