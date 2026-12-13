import type { Scene } from "three";
import type { Renderer } from "three/webgpu";

import { withFinalizer } from "@esposter/shared";
import { Color } from "three";

// Both the tree bake and ground capture temporarily take over the renderer. A failed capture must also give
// the shared scene back its materials and sky before the main view draws again.
export const withOffscreenRender = <T>(renderer: Renderer, render: () => T, scene?: Scene): T => {
  const target = renderer.getRenderTarget();
  const face = renderer.getActiveCubeFace();
  const level = renderer.getActiveMipmapLevel();
  const alpha = renderer.getClearAlpha();
  const color = new Color();
  renderer.getClearColor(color);
  const material = scene?.overrideMaterial;
  const background = scene?.backgroundNode;
  return withFinalizer(render, () => {
    if (scene) {
      scene.overrideMaterial = material ?? null;
      scene.backgroundNode = background ?? null;
    }
    renderer.setRenderTarget(target, face, level);
    renderer.setClearColor(color, alpha);
  });
};
