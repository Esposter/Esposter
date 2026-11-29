import type { ComputeKind } from "#src/models/fleet/ComputeKind";
import type { ComputeQueueReading } from "#src/models/fleet/ComputeQueueReading";

// A compute page as the fleet reads it: its folder, its kind and phase from the index, and its runnable and waiting
// Items
export interface ComputeArea extends ComputeQueueReading {
  folder: string;
  kind: ComputeKind;
  phase: number;
}
