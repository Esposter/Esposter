import type { CloudShadowUniforms } from "#src/models/atmosphere/CloudShadowUniforms";
import type { AnchoredCascadeShadowNode } from "#src/models/nodes/AnchoredCascadeShadowNode";
import type { DirectionalLight, Texture } from "three";

export interface SunLight {
  cascadedShadowNode: AnchoredCascadeShadowNode;
  cloudShadowTexture: Texture;
  cloudShadowUniforms: CloudShadowUniforms;
  light: DirectionalLight;
}
