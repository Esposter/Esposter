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

// The settings a generation is made from, each one present
export interface ImageStudioSettings {
  seed: number;
  size: typeof DETAILED_IMAGE_SIZE | typeof STANDARD_IMAGE_SIZE;
  steps: number;
}
// The drawer's fields, each with its title and no default: a field the drawer cleared is refused rather than filled in
const imageStudioSettingsFields = {
  seed: z.int().min(0).max(MAX_IMAGE_STUDIO_SEED).meta({ title: "Seed" }),
  size: z
    .union([
      z.literal(STANDARD_IMAGE_SIZE).meta({ title: "Standard" }),
      z.literal(DETAILED_IMAGE_SIZE).meta({ title: "Detailed, about four times slower" }),
    ])
    .meta({ title: "Image size" }),
  steps: z.int().min(MIN_GENERATION_STEP_COUNT).max(MAX_GENERATION_STEP_COUNT).meta({ title: "Steps" }),
};
// The check a generation waits on, which holds every setting to a value
export const imageStudioSettingsSchema = z.object(imageStudioSettingsFields);
// The settings the drawer holds, each one a field with its default, which the drawer draws and the store starts from
// The seed's default is drawn anew each time it is read
export const imageStudioSettingsFormSchema = z.object({
  seed: imageStudioSettingsFields.seed.default(drawImageStudioSeed),
  size: imageStudioSettingsFields.size.default(STANDARD_IMAGE_SIZE),
  steps: imageStudioSettingsFields.steps.default(DEFAULT_GENERATION_STEP_COUNT),
});
