import type { Vector3 } from "three";
import type { Texture3DNode, UniformNode } from "three/webgpu";

// The lamps' light a material reads by where it stands, as the texture of its grid, with where the middle of the grid's
// First cell stands and how many cells there are along each axis
export interface LampLightUniforms {
  light: Texture3DNode;
  origin: UniformNode<"vec3", Vector3>;
  size: UniformNode<"vec3", Vector3>;
}
