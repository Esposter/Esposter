import type { LoraSlot } from "image-diffusion";

// The denoiser's LoRA slots, which the converter publishes beside the model's files. An empty list maps no key to a
// Slot, so every LoRA is refused as made for another model rather than guessed at
export const imageStudioLoraSlots: readonly LoraSlot[] = [];
