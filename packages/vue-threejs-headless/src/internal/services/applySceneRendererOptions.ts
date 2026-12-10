import type { SceneCanvasOptions } from "#src/models/SceneCanvasOptions";
import type { WebGPURenderer } from "three/webgpu";

// The opaque clear the TresJS canvas drew with, which a renderer's own clear alpha (zero where it draws a transparent
// Canvas) does not give
const DEFAULT_CLEAR_ALPHA = 1;

// The canvas options that the renderer takes after its factory, for every factory alike. A host that asks for shadows
// switches the shadow map on, and one that does not leaves the factory's shadow map as it made it
export const applySceneRendererOptions = (
  renderer: WebGPURenderer,
  {
    clearAlpha = DEFAULT_CLEAR_ALPHA,
    hasShadows,
    toneMapping,
  }: Pick<SceneCanvasOptions, "clearAlpha" | "hasShadows" | "toneMapping">,
): void => {
  renderer.setClearAlpha(clearAlpha);
  if (hasShadows) renderer.shadowMap.enabled = true;
  if (toneMapping !== undefined) renderer.toneMapping = toneMapping;
};
