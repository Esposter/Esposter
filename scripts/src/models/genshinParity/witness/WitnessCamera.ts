import type { WitnessView } from "genshin-world/parity/models/witness/WitnessView";

import { vectorSchema } from "#src/models/shared/Vector";
import { z } from "zod";

// The camera a witness view poses: the eye's place in three's axes, its heading about y and its pitch about x in
// Radians, and its vertical field of view in degrees
export const witnessCameraSchema = z.object({
  fov: z.number().positive(),
  pitch: z.number(),
  position: vectorSchema,
  yaw: z.number(),
}) satisfies z.ZodType<NonNullable<WitnessView["camera"]>>;
