import type { LampUniforms } from "#src/models/lamps/LampUniforms";
import type { Color, Vector3 } from "three";
import type { UniformNode } from "three/webgpu";

// The light every material reads, written once a frame by whatever owns the hour: the direction toward the light in
// World space and its colour, the lamps a region stands in the light of, how far what glows of itself is lit, from none
// By day to whole at night, the rim's colour and strength, and how wet the ground stands, from none to soaked
export interface LightUniforms {
  lamps: LampUniforms;
  lampStrength: UniformNode<"float", number>;
  lightColor: UniformNode<"color", Color>;
  rimColor: UniformNode<"color", Color>;
  rimStrength: UniformNode<"float", number>;
  sunDirection: UniformNode<"vec3", Vector3>;
  wetness: UniformNode<"float", number>;
}
