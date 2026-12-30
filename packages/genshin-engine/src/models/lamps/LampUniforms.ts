import type { Vector3 } from "three";
import type { TextureNode, UniformNode } from "three/webgpu";

// The lamps every material is lit by: their cubes (`LampCells`) with where the first stands and how many there are, and
// The lamps themselves (`createLampTexture`), their falloffs (`createLampFalloffTexture`) and their shadows
// (`createLampShadowTexture`). `origin` is the world's place the scene's origin stands on
export interface LampUniforms {
  cellCounts: UniformNode<"vec3", Vector3>;
  cellOrigin: UniformNode<"vec3", Vector3>;
  cells: TextureNode;
  falloffs: TextureNode;
  lamps: TextureNode;
  origin: UniformNode<"vec3", Vector3>;
  shadows: TextureNode;
}
