import type { DevHandle } from "#src/models/dev/DevHandle";
import type { DevResult } from "#src/models/dev/DevResult";

// The one table of commands an automation calls into
export interface DevRegistry {
  register: (handle: DevHandle) => () => void;
  run: (line: string) => DevResult;
}
