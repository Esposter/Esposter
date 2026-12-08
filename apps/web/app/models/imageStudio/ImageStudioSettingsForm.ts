import {
  DEFAULT_GENERATION_STEP_COUNT,
  DETAILED_IMAGE_SIZE,
  MAX_GENERATION_STEP_COUNT,
  MAX_IMAGE_STUDIO_SEED,
  MIN_GENERATION_STEP_COUNT,
  STANDARD_IMAGE_SIZE,
} from "#src/services/imageStudio/constants";
import { drawImageStudioSeed } from "#src/services/imageStudio/drawImageStudioSeed";
import { z } from "zod";

// The settings the drawer holds, each one a field with its default, so a new setting is one more field here and the
// Drawer draws it. The seed's default is drawn anew each time it is read
export const imageStudioSettingsFormSchema = z.object({
  seed: z.int().min(0).max(MAX_IMAGE_STUDIO_SEED).meta({ title: "Seed" }).default(drawImageStudioSeed),
  size: z
    .union([
      z.literal(STANDARD_IMAGE_SIZE).meta({ title: "Standard" }),
      z.literal(DETAILED_IMAGE_SIZE).meta({ title: "Detailed, about four times slower" }),
    ])
    .meta({ title: "Image size" })
    .default(STANDARD_IMAGE_SIZE),
  steps: z
    .int()
    .min(MIN_GENERATION_STEP_COUNT)
    .max(MAX_GENERATION_STEP_COUNT)
    .meta({ title: "Steps" })
    .default(DEFAULT_GENERATION_STEP_COUNT),
});
