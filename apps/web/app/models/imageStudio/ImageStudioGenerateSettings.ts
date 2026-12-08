import { imageStudioSettingsFormSchema } from "#src/models/imageStudio/ImageStudioSettingsForm";
import { z } from "zod";

// What the page generates: the prompt beside the drawer's settings
// Typed from the schema the drawer is drawn by, so a new setting reaches generation with no other change
const imageStudioGenerateSettingsSchema = imageStudioSettingsFormSchema.safeExtend({ prompt: z.string() });

export type ImageStudioGenerateSettings = z.infer<typeof imageStudioGenerateSettingsSchema>;
