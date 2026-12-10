import type { SceneCanvasOptions } from "#src/models/SceneCanvasOptions";
import type { WebGPURenderer } from "three/webgpu";

// The canvas options that the renderer takes after its factory. A host that asks for shadows switches the shadow map on,
// and one that does not leaves the factory's shadow map as it made it
export const applySceneRendererOptions = (
  renderer: WebGPURenderer,
  { clearAlpha, hasShadows, toneMapping }: Pick<SceneCanvasOptions, "clearAlpha" | "hasShadows" | "toneMapping">,
): void => {
  if (clearAlpha !== undefined) renderer.setClearAlpha(clearAlpha);
  if (hasShadows) renderer.shadowMap.enabled = true;
  if (toneMapping !== undefined) renderer.toneMapping = toneMapping;
};
