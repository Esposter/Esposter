import type { LoftPieceError } from "#src/models/genshinAssets/fit/LoftPieceError";

import { LOFT_HALVING_GAIN } from "#src/services/genshinAssets/shared/constants";

// Whether a piece's halves hold it closer than one loft does, by enough to be worth the lofts they add: nearer to it,
// Or missing less of it. Surface no half could be fitted to is lost, so it counts as wholly missed, and as far off as
// The piece is wide
export const checkIsHalvingCloser = (
  { area, distance, missShare }: LoftPieceError,
  halves: readonly LoftPieceError[],
): boolean => {
  const lostArea = area - halves.reduce((sum, half) => sum + half.area, 0);
  const halvesDistance = halves.reduce((sum, half) => sum + half.distance * half.area, Math.sqrt(area) * lostArea);
  const halvesMissShare = halves.reduce((sum, half) => sum + half.missShare * half.area, lostArea);
  return halvesDistance / area < distance * LOFT_HALVING_GAIN || halvesMissShare / area < missShare * LOFT_HALVING_GAIN;
};
