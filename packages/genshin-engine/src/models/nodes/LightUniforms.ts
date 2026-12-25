import type { Color, Vector3 } from "three";
import type { UniformNode } from "three/webgpu";

// The light every material reads, written once a frame by whatever owns the hour: the direction toward the light in
// World space and its colour, how far the lamps are lit, from none by day to whole at night, the rim's colour and
// Strength, and how wet the ground stands, from none to soaked
export interface LightUniforms {
  lampStrength: UniformNode<"float", number>;
  lightColor: UniformNode<"color", Color>;
  rimColor: UniformNode<"color", Color>;
  rimStrength: UniformNode<"float", number>;
  sunDirection: UniformNode<"vec3", Vector3>;
  wetness: UniformNode<"float", number>;
}
