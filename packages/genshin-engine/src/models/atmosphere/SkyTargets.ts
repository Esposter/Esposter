import type { CloudShadowUniforms } from "#src/models/atmosphere/CloudShadowUniforms";
import type { SkyUniforms } from "#src/models/atmosphere/SkyUniforms";
import type { LightUniforms } from "#src/models/nodes/LightUniforms";
import type { FogUniforms } from "#src/models/post/FogUniforms";
import type { PostUniforms } from "#src/models/post/PostUniforms";
import type { DirectionalLight, HemisphereLight } from "three";

// Everything the sky lights: the sun light and, where its clouds shade the ground, their shade, and, where a scene
// Draws god rays, the unlit sun they read, which both stand this far from their targets, the ambient hemisphere, and
// The uniforms of the materials, the fog, the post chain and the sky itself
export interface SkyTargets {
  cloudShadowUniforms?: CloudShadowUniforms | undefined;
  fogUniforms: FogUniforms;
  godraysLight?: DirectionalLight;
  hemisphere: HemisphereLight;
  light: DirectionalLight;
  lightDistance: number;
  lightUniforms: LightUniforms;
  postUniforms: PostUniforms;
  skyUniforms: SkyUniforms;
}
