import type { SceneRenderMode } from "#src/models/SceneRenderMode";
import type { ToneMapping, WebGPURenderer } from "three/webgpu";
import type { MaybeRefOrGetter } from "vue";

// Every option is optional, and an absent one is the package's default: the WebGPU renderer, always mode, the device's
// Pixel ratio, errors logged to the console. A host states only what differs
export interface SceneCanvasOptions {
  // The alpha the canvas clears to, set after the renderer is made. Absent, 1: an opaque clear, as the TresJS canvas drew
  clearAlpha?: number | undefined;
  // Called once, in the host's mount, with the canvas. Absent, the package's default renderer is made
  createRenderer?: ((canvas: HTMLCanvasElement) => WebGPURenderer) | undefined;
  // Turns the shadow map on, set after the renderer is made. Absent, the factory's shadow map is left as it made it
  hasShadows?: true | undefined;
  // Every failure: a failed init, a throwing frame, a missing camera, a canvas that never mounted, a box with no area
  // After layout (reported once). Absent, logged
  onError?: ((error: unknown) => void) | undefined;
  // Once, after the first drawn frame
  onReady?: (() => void) | undefined;
  // The device pixel ratio clamped to this range, read on each frame so a change is followed; absent, the device's own
  pixelRatio?: MaybeRefOrGetter<readonly [min: number, max: number] | undefined> | undefined;
  // Absent, always
  renderMode?: MaybeRefOrGetter<SceneRenderMode | undefined> | undefined;
  // Set after the renderer is made. Absent, the renderer's own, which the default renderer sets to ACES Filmic
  toneMapping?: ToneMapping | undefined;
}
