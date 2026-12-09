import type { SceneRenderMode } from "#src/models/SceneRenderMode";
import type { WebGPURenderer } from "three/webgpu";
import type { MaybeRefOrGetter } from "vue";

export interface SceneCanvasOptions {
  // Called once, in the host's mount, with the canvas. The renderer's settings are set here and nowhere else
  createRenderer: (canvas: HTMLCanvasElement) => WebGPURenderer;
  // Every failure: a failed init, a throwing frame, a missing camera, a canvas that never mounted
  onError: (error: unknown) => void;
  // Once, after the first drawn frame
  onReady?: () => void;
  // The device pixel ratio clamped to this range; absent, the device's own
  pixelRatio?: readonly [min: number, max: number];
  renderMode: MaybeRefOrGetter<SceneRenderMode>;
}
