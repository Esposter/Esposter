import type { CloudShadowUniforms } from "#src/models/atmosphere/CloudShadowUniforms";
import type { Texture } from "three";
import type { Node } from "three/webgpu";

import { CLOUD_SHADOW_SOFTNESS, CLOUD_SHADOW_TILE_SIZE } from "#src/atmosphere/constants";
import { LEAST_LIGHT_HEIGHT } from "#src/nodes/constants";
import { positionWorld, smoothstep, texture } from "three/tsl";

// How much of the light the clouds let through to a point, from none to all, as the game's shadow pass reads its
// Clouds' layer: the point is carried up the light onto the layer, and the layer's shade read there. A low light meets
// The layer ever further off, so it is read as no lower than `LEAST_LIGHT_HEIGHT`
export const createCloudShadowNode = (
  cloudShadowTexture: Texture,
  { cover, lightDirection, origin }: CloudShadowUniforms,
): Node<"float"> => {
  const slope = lightDirection.xz.div(lightDirection.y.max(LEAST_LIGHT_HEIGHT));
  const place = positionWorld.xz.add(origin).sub(slope.mul(positionWorld.y));
  const shade = texture(cloudShadowTexture, place.div(CLOUD_SHADOW_TILE_SIZE)).r;
  return smoothstep(cover.sub(CLOUD_SHADOW_SOFTNESS), cover, shade);
};
