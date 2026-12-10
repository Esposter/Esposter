import type { PerspectiveCamera } from "three/webgpu";

// The time a frame callback reads, in seconds: since the previous frame, and since the first one. It carries the
// Canvas's active camera for that frame, so a callback reads the camera without a context, and is undefined when none
// Is mounted
export interface SceneClock {
  camera?: PerspectiveCamera | undefined;
  delta: number;
  elapsed: number;
}
