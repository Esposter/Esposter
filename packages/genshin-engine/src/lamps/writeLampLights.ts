import type { Lamp } from "#src/models/lamps/Lamp";
import type { DataTexture, Vector3Like } from "three";

import { LAMP_CHANNEL_COUNT, LAMP_TEXEL_COUNT, LampTexel } from "#src/lamps/constants";
import { sampleLampKeys } from "#src/lamps/sampleLampKeys";

// Each lamp's light at a minute of the day with the eye at a place of the world's, written into its run of the lamps'
// Texture (`createLampTexture`)
export const writeLampLights = (
  texture: DataTexture,
  lamps: readonly Lamp[],
  minutes: number,
  eye: Vector3Like,
): void => {
  const { data } = texture.image;
  if (!data) return;
  for (let index = 0; index < lamps.length; index++) {
    const lamp = lamps[index];
    if (!lamp) continue;
    const { color, distances, hours, position } = lamp;
    const distance = distances ? Math.hypot(position[0] - eye.x, position[1] - eye.y, position[2] - eye.z) : 0;
    const strength = sampleLampKeys(hours, minutes) * sampleLampKeys(distances, distance);
    const texel = (index * LAMP_TEXEL_COUNT + LampTexel.Light) * LAMP_CHANNEL_COUNT;
    data[texel] = color[0] * strength;
    data[texel + 1] = color[1] * strength;
    data[texel + 2] = color[2] * strength;
  }
  texture.needsUpdate = true;
};
