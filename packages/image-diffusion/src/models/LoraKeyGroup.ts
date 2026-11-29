import type { LoraSlot } from "#src/models/LoraSlot";

// The keys a LoRA file holds for one slot, each by the role its tensor plays
export interface LoraKeyGroup {
  alphaKey?: string;
  downKey?: string;
  slot: LoraSlot;
  upKey?: string;
}
