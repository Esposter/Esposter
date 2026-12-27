import type { BaseLandmark } from "#src/models/world/BaseLandmark";

import { baseLandmarkSchema } from "#src/models/world/BaseLandmark";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { z } from "zod";

// What the model of a landmark is stood by: the prefab the game stands there, as the model fitted from it, and its
// Place
export interface ModelledLandmark extends Pick<BaseLandmark, "heightOffset" | "id" | "position" | "rotation"> {
  modelId: LandmarkModelId;
}

export const modelledLandmarkSchema = baseLandmarkSchema.safeExtend({
  modelId: z.enum(LandmarkModelId),
}) satisfies z.ZodType<BaseLandmark & ModelledLandmark>;
