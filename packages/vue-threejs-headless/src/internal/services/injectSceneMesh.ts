import type { Mesh } from "three/webgpu";

import { SCENE_MESH_KEY } from "#src/internal/services/constants";
import { SceneParentMissingError } from "#src/models/SceneParentMissingError";

// oxlint-disable-next-line no-restricted-imports -- exception: a geometry or material piece reads the mesh above it
import { inject } from "vue";

// The mesh a geometry or material piece assigns itself to. With no mesh above, the piece throws the named error
export const injectSceneMesh = (): Mesh => {
  const mesh = inject(SCENE_MESH_KEY, undefined);
  if (!mesh) throw new SceneParentMissingError();

  return mesh;
};
