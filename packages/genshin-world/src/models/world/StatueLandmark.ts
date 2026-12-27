import type { BaseLandmark } from "#src/models/world/BaseLandmark";
import type { ModelledLandmark } from "#src/models/world/ModelledLandmark";

import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { modelledLandmarkSchema } from "#src/models/world/ModelledLandmark";
import { z } from "zod";

// A Statue of The Seven, one per area, which exploring jumps to as the game fast-travels
export interface StatueLandmark extends BaseLandmark, ModelledLandmark {
  kind: typeof LandmarkKind.StatueOfTheSeven;
}

export const statueLandmarkSchema = modelledLandmarkSchema.safeExtend({
  kind: z.literal(LandmarkKind.StatueOfTheSeven),
}) satisfies z.ZodType<StatueLandmark>;
