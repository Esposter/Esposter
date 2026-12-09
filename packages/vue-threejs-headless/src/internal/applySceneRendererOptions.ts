import type { SceneCanvasOptions } from "#src/models/SceneCanvasOptions";
import type { WebGPURenderer } from "three/webgpu";

// The canvas props that the renderer takes after its factory. Shadows are switched on by a host that asks for them; a
// Host that does not ask, or a Boolean prop Vue reads as false, leaves the factory's shadow map as it made it
export const applySceneRendererOptions = (
  renderer: WebGPURenderer,
  { clearAlpha, shadows, toneMapping }: Pick<SceneCanvasOptions, "clearAlpha" | "shadows" | "toneMapping">,
): void => {
  if (clearAlpha !== undefined) renderer.setClearAlpha(clearAlpha);
  if (shadows) renderer.shadowMap.enabled = true;
  if (toneMapping !== undefined) renderer.toneMapping = toneMapping;
};
