import {
  DEFAULT_GENERATION_STEP_COUNT,
  DETAILED_IMAGE_GRAPHICS_MEMORY_GB,
  DETAILED_IMAGE_SIZE,
  MAX_GENERATION_STEP_COUNT,
  MAX_IMAGE_STUDIO_SEED,
  MIN_GENERATION_STEP_COUNT,
  STANDARD_IMAGE_SIZE,
} from "#src/services/imageStudio/constants";
import { drawImageStudioSeed } from "#src/services/imageStudio/drawImageStudioSeed";
import { getKeys, typedFromEntries } from "@esposter/shared";
import { z } from "zod";

// The one record of the settings, each setting once as its field with its title and its default. The drawer draws it,
// The store starts from it, and the seed's default is drawn anew each time it is read
export const imageStudioSettingsFormSchema = z.object({
  seed: z.int().min(0).max(MAX_IMAGE_STUDIO_SEED).meta({ title: "Seed" }).default(drawImageStudioSeed),
  size: z
    .union([
      z.literal(STANDARD_IMAGE_SIZE).meta({ title: "Standard" }),
      z
        .literal(DETAILED_IMAGE_SIZE)
        .meta({
          title: `Detailed, needs a graphics card with about ${DETAILED_IMAGE_GRAPHICS_MEMORY_GB} GB of memory`,
        }),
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
type ImageStudioSettingKey = keyof ImageStudioSettingsFormShape;
type ImageStudioSettingsFormShape = typeof imageStudioSettingsFormSchema.shape;
// The check a generation waits on: each setting's field with its default taken off, so a value the drawer
// Cleared is refused rather than filled in. It derives from the record, so a setting added there is gated too
export const imageStudioSettingsSchema = z.object(
  typedFromEntries<{ [Key in ImageStudioSettingKey]: ReturnType<ImageStudioSettingsFormShape[Key]["unwrap"]> }>(
    getKeys(imageStudioSettingsFormSchema.shape).map(
      (key) => [key, imageStudioSettingsFormSchema.shape[key].unwrap()] as const,
    ),
  ),
);
// The settings a generation is made from, each one present
export type ImageStudioSettings = z.infer<typeof imageStudioSettingsSchema>;
