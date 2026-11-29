import { LoraKeyRole } from "#src/models/LoraKeyRole";

// The suffix a LoRA key ends with, in the forms kohya and PEFT publish their layers
export const LoraKeySuffixRoleMap: Record<string, LoraKeyRole> = {
  ".alpha": LoraKeyRole.Alpha,
  ".lora_A.weight": LoraKeyRole.Down,
  ".lora_B.weight": LoraKeyRole.Up,
  ".lora_down.weight": LoraKeyRole.Down,
  ".lora_up.weight": LoraKeyRole.Up,
};
