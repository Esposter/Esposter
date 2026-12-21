import type { DevCommand } from "#src/models/dev/DevCommand";

// What an owner registers when it mounts and gives back on disposal
export interface DevHandle {
  commands: readonly DevCommand[];
}
