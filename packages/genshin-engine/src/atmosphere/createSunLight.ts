import type { SunLight } from "#src/models/atmosphere/SunLight";
import type { SunLightOptions } from "#src/models/atmosphere/SunLightOptions";

import { createCloudShadowTexture } from "#src/atmosphere/createCloudShadowTexture";
import { createCloudShadowUniforms } from "#src/atmosphere/createCloudShadowUniforms";
import { AnchoredCascadeShadowNode } from "#src/models/nodes/AnchoredCascadeShadowNode";
import { createCloudShadowNode } from "#src/nodes/createCloudShadowNode";
import { DirectionalLight } from "three";
import { OperatorNode } from "three/webgpu";

// How far behind each cascade toward the sun its camera starts, so a tall caster outside the view still shadows it
const LIGHT_MARGIN = 100;
const SHADOW_BIAS = -0.0005;
const SHADOW_NORMAL_BIAS = 0.05;
// The sun, casting through cascades split from the eye outward, so near shadows stay crisp and far ones cheap: each
// Cascade's map spans more ground than the last, which blurs the far shadows into the soft blotches the game draws.
// Neighbouring cascades fade into each other rather than meeting at a seam. The cascades are centred on the sun node's
// `anchor`, which its owner sets to the point the camera orbits, so the light's position sets only the sun's direction,
// And its colour and strength are the sky's to write. The cascades are drawn only when their `needsUpdate` is set, by
// Whatever has turned the sun or moved a caster, or by the anchor moving a texel, so the flag is set here for the first
// Draw, and the cascades copy it when they are built. The clouds' shade falls with the cascades', so whatever the sun
// Lights stands in it, however far past the last cascade
export const createSunLight = ({ cascadeCount, cloudShadowSeed, maxFar, shadowMapSize }: SunLightOptions): SunLight => {
  const light = new DirectionalLight();
  light.castShadow = true;
  light.shadow.autoUpdate = false;
  light.shadow.needsUpdate = true;
  light.shadow.mapSize.set(shadowMapSize, shadowMapSize);
  light.shadow.bias = SHADOW_BIAS;
  light.shadow.normalBias = SHADOW_NORMAL_BIAS;
  light.shadow.camera.far = maxFar + LIGHT_MARGIN * 2;
  const cascadedShadowNode = new AnchoredCascadeShadowNode(light, {
    cascades: cascadeCount,
    lightMargin: LIGHT_MARGIN,
    maxFar,
    mode: "practical",
  });
  cascadedShadowNode.fade = true;
  const cloudShadowTexture = createCloudShadowTexture(cloudShadowSeed);
  const cloudShadowUniforms = createCloudShadowUniforms();
  const cloudShadowNode = createCloudShadowNode(cloudShadowTexture, cloudShadowUniforms);
  light.shadow.shadowNode = new OperatorNode("*", cascadedShadowNode, cloudShadowNode);
  return { cascadedShadowNode, cloudShadowTexture, cloudShadowUniforms, light };
};
