import type { ImageStudioSettings } from "#src/models/imageStudio/ImageStudioSettingsForm";

// What the page generates: the prompt beside the drawer's settings
export interface ImageStudioGenerateSettings extends ImageStudioSettings {
  prompt: string;
}
