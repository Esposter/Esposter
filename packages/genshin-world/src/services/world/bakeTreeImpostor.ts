import type { Impostor } from "genshin-engine";
import type { BufferGeometry } from "three";
import type { Renderer } from "three/webgpu";

import { withOffscreenRender } from "#src/services/world/withOffscreenRender";
import { bakeImpostor, createLeafShapeNode, IMPOSTOR_RESOLUTION } from "genshin-engine";

// A tree's impostor baked from its own bark and leaf meshes in their colours, so a tree is drawn as one card where the
// Mesh is too far to read, whether it is one tree's own or a whole row of them drawn instanced. A throwing render would
// Leave the renderer on the bake's target and clear colour, so both are given back whether the bake completes or not
export const bakeTreeImpostor = (
  renderer: Renderer,
  branchGeometry: BufferGeometry,
  leafGeometry: BufferGeometry,
  barkColor: string,
  leafColor: string,
): Impostor =>
  withOffscreenRender(renderer, () =>
    bakeImpostor(
      renderer,
      [
        { color: barkColor, geometry: branchGeometry },
        { color: leafColor, geometry: leafGeometry, maskNode: createLeafShapeNode() },
      ],
      IMPOSTOR_RESOLUTION,
    ),
  );
