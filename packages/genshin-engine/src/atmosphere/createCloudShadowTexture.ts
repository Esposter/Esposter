import type { DataTexture as DataTextureType } from "three";

import { computeCloudShadowField } from "#src/atmosphere/computeCloudShadowField";
import { CLOUD_SHADOW_RESOLUTION } from "#src/atmosphere/constants";
import { MAX_BYTE } from "#src/constants";
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping } from "three";

// The clouds' shade (`computeCloudShadowField`) as one channel of bytes, its banks lying by the seed, tiled at every
// Edge
export const createCloudShadowTexture = (seed: number): DataTextureType => {
  const field = computeCloudShadowField(CLOUD_SHADOW_RESOLUTION, seed);
  const texels = Uint8Array.from(field, (value) => Math.round(value * MAX_BYTE));
  const texture = new DataTexture(texels, CLOUD_SHADOW_RESOLUTION, CLOUD_SHADOW_RESOLUTION, RedFormat);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
};
