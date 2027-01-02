import type { WorldFrameContext } from "#src/models/world/WorldFrameContext";
import type { WorldFrameSlot } from "#src/models/world/WorldFrameSlot";
import type { InputState } from "genshin-engine";

export interface RegisteredFrameStep {
  run: (frame: WorldFrameContext, inputState: InputState) => void;
  slot: WorldFrameSlot;
}
