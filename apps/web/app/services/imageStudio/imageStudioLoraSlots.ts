import type { LoraSlot } from "image-diffusion";

// The denoiser's LoRA slots, which the model publishes beside its files. Until the converter publishes the list, no key
// Maps to a slot, so every LoRA is refused as made for another model rather than guessed at
export const imageStudioLoraSlots: readonly LoraSlot[] = [];
