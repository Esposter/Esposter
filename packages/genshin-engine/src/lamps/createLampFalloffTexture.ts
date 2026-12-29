import type { LampKey } from "#src/models/lamps/LampKey";

import { LAMP_FALLOFF_WIDTH } from "#src/lamps/constants";
import { getLampFalloff } from "#src/lamps/getLampFalloff";
import { sampleLampKeys } from "#src/lamps/sampleLampKeys";
import { DataTexture, DataUtils, HalfFloatType, LinearFilter, RedFormat } from "three";

// Falloffs (`listLampFalloffs`) as the texture a material reads them from, one a row, from the lamp itself to its reach
export const createLampFalloffTexture = (falloffs: readonly (readonly LampKey[] | undefined)[]): DataTexture => {
  const data = new Uint16Array(LAMP_FALLOFF_WIDTH * falloffs.length);
  for (const [row, falloff] of falloffs.entries())
    for (let column = 0; column < LAMP_FALLOFF_WIDTH; column++) {
      const share = column / (LAMP_FALLOFF_WIDTH - 1);
      const strength = falloff ? sampleLampKeys(falloff, share) : getLampFalloff(share);
      data[row * LAMP_FALLOFF_WIDTH + column] = DataUtils.toHalfFloat(strength);
    }
  const texture = new DataTexture(data, LAMP_FALLOFF_WIDTH, falloffs.length, RedFormat, HalfFloatType);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
};
