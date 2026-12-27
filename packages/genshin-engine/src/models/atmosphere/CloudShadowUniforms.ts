import type { Vector2, Vector3 } from "three";
import type { UniformNode } from "three/webgpu";

// What the clouds' shade over the ground is drawn with: the share of the ground it covers, none drawing none, the way
// To the light it falls from, and the world's place the scene's origin stands on, so the shade holds still over the
// Ground as the origin moves
export interface CloudShadowUniforms {
  cover: UniformNode<"float", number>;
  lightDirection: UniformNode<"vec3", Vector3>;
  origin: UniformNode<"vec2", Vector2>;
}
