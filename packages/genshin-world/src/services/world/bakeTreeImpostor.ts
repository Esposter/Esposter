import type { Impostor } from "genshin-engine";
import type { BufferGeometry } from "three";
import type { Renderer } from "three/webgpu";

import { withFinalizer } from "@esposter/shared";
import { bakeImpostor, createLeafShapeNode, IMPOSTOR_RESOLUTION } from "genshin-engine";
import { Color } from "three";

// A tree's impostor baked from its own bark and leaf meshes in their colours, so a tree is drawn as one card where the
// Mesh is too far to read, whether it is one tree's own or a whole row of them drawn instanced. A throwing render would
// Leave the renderer on the bake's target and clear colour, so both are given back whether the bake completes or not
export const bakeTreeImpostor = (
  renderer: Renderer,
  branchGeometry: BufferGeometry,
  leafGeometry: BufferGeometry,
  barkColor: string,
  leafColor: string,
): Impostor => {
  const previousRenderTarget = renderer.getRenderTarget();
  const previousClearAlpha = renderer.getClearAlpha();
  const previousClearColor = new Color();
  renderer.getClearColor(previousClearColor);
  return withFinalizer(
    () =>
      bakeImpostor(
        renderer,
        [
          { color: barkColor, geometry: branchGeometry },
          { color: leafColor, geometry: leafGeometry, maskNode: createLeafShapeNode() },
        ],
        IMPOSTOR_RESOLUTION,
      ),
    () => {
      renderer.setRenderTarget(previousRenderTarget);
      renderer.setClearColor(previousClearColor, previousClearAlpha);
    },
  );
};
