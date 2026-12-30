import type { Lamp } from "#src/models/lamps/Lamp";

import { LAMP_SHADOW_SIZE } from "#src/lamps/constants";
import { DataTexture, RedFormat, UnsignedByteType } from "three";

// The shadows of these lamps, in their order, as the texture a material reads them from: a row to each, which holds its
// Square a line after the one before it, so a region's are laid in it with one copy each
export const createLampShadowTexture = (lamps: readonly Lamp[]): DataTexture => {
  const shadows = lamps.flatMap(({ cone }) => cone?.shadow ?? []);
  const width = LAMP_SHADOW_SIZE * LAMP_SHADOW_SIZE;
  const height = Math.max(shadows.length, 1);
  const data = new Uint8Array(width * height);
  for (const [index, { depths }] of shadows.entries()) data.set(depths, index * width);
  const texture = new DataTexture(data, width, height, RedFormat, UnsignedByteType);
  texture.needsUpdate = true;
  return texture;
};
