import type { Data3DTexture } from "three";

import { takeOne } from "#src/services/shared/takeOne";
import { MathUtils } from "three";

// One grade's cube part way to another's by an amount from none to all, written into the texture the post chain grades
// Through, so a sky's grade changes with its light and a frame allocates nothing
export const blendGradeLut = (
  from: Readonly<Uint8Array>,
  to: Readonly<Uint8Array>,
  amount: number,
  gradeLutTexture: Data3DTexture,
): void => {
  const { data } = gradeLutTexture.image;
  if (!data) return;
  for (let index = 0; index < to.length; index++)
    data[index] = Math.round(MathUtils.lerp(takeOne(from, index), takeOne(to, index), amount));
  gradeLutTexture.needsUpdate = true;
};
