import type { LoraSlot } from "#src/models/LoraSlot";
import type { SafetensorsTensor } from "#src/models/SafetensorsTensor";

import { createTensor } from "#src/lora/createTensor.test";
import { describe } from "vitest";

export const SLOTS: LoraSlot[] = [{ inputDimension: 2, outputDimension: 2, slotName: "layers.0.attention.to_q" }];
export const DENOISER_DOWN = "diffusion_model.layers.0.attention.to_q.lora_A.weight";
export const DENOISER_UP = "diffusion_model.layers.0.attention.to_q.lora_B.weight";
// One kohya LoRA file for the slot, its down and up matrices read as a file's tensors
export const KOHYA_FILE: Map<string, SafetensorsTensor> = new Map<string, SafetensorsTensor>([
  ["lora_unet_layers_0_attention_to_q.lora_down.weight", createTensor([1, 2], [1, 0])],
  ["lora_unet_layers_0_attention_to_q.lora_up.weight", createTensor([2, 1], [1, 0])],
]);

describe.todo("constants");
