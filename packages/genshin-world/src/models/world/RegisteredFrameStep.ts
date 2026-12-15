import type { WorldFrameContext } from "#src/models/world/WorldFrameContext";
import type { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";

export interface RegisteredFrameStep {
  run: (frame: WorldFrameContext) => void;
  slot: WorldFrameSlot;
}
