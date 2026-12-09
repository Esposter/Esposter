import type { SceneRenderMode } from "#src/models/SceneRenderMode";

// The frame of one canvas, as the canvas composable drives it
export interface SceneLoop {
  advance: () => void;
  begin: () => Promise<void>;
  redraw: () => void;
  reportNoArea: () => void;
  resize: (box: { height: number; width: number }) => boolean;
  setMode: (mode: SceneRenderMode) => void;
}
