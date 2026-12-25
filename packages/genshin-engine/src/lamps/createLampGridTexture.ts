import type { LampGrid } from "#src/models/lamps/LampGrid";

import { Data3DTexture, DataUtils, HalfFloatType, LinearFilter } from "three";

// A lamp grid as the texture a material reads between its cells
export const createLampGridTexture = ({ data, size }: LampGrid): Data3DTexture => {
  const texture = new Data3DTexture(
    Uint16Array.from(data, (value) => DataUtils.toHalfFloat(value)),
    ...size,
  );
  texture.type = HalfFloatType;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
};
