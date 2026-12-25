import type { LampLightUniforms } from "#src/models/lamps/LampLightUniforms";

import { Data3DTexture, Vector3 } from "three";
import { texture3D, uniform } from "three/tsl";

// A material's lamp light before any lamp is in reach, one dark cell
export const createLampLightUniforms = (): LampLightUniforms => {
  const texture = new Data3DTexture(new Uint8Array(4), 1, 1, 1);
  texture.needsUpdate = true;
  return { light: texture3D(texture), origin: uniform(new Vector3()), size: uniform(new Vector3(1, 1, 1)) };
};
