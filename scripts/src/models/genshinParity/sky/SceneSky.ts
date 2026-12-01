import type { Vector } from "#src/models/shared/Vector";

import { vectorSchema } from "#src/models/shared/Vector";
import { z } from "zod";

// The sky a scene draws, as the parity page's `getSceneSky` hands it on: the camera's world and inverse projection
// Matrices, column by column, and the sun's and the moon's directions the sky is drawn with
export interface SceneSky {
  matrixWorld: number[];
  moonDirection: Vector;
  projectionMatrixInverse: number[];
  sunDirection: Vector;
}
// A four by four matrix has sixteen elements, each read by position, so a short one is refused rather than solved
const MATRIX4_ELEMENT_COUNT = 16;

export const sceneSkySchema = z.object({
  matrixWorld: z.array(z.number()).length(MATRIX4_ELEMENT_COUNT),
  moonDirection: vectorSchema,
  projectionMatrixInverse: z.array(z.number()).length(MATRIX4_ELEMENT_COUNT),
  sunDirection: vectorSchema,
}) satisfies z.ZodType<SceneSky>;
