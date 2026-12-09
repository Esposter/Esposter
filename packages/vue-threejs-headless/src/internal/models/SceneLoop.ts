import type { SceneRenderMode } from "#src/models/SceneRenderMode";

// The frame of one canvas, as the canvas composable drives it
export interface SceneLoop {
  advance: () => void;
  begin: () => Promise<void>;
  redraw: () => void;
  resize: (box: { height: number; width: number }) => void;
  setMode: (mode: SceneRenderMode) => void;
}
