import { OUTSIDE_PARTS } from "#src/services/genshinParity/radiance/constants";

// The family a pixel's part index names, or the outside family where no part stands
export const getFamilyName = (families: readonly string[], index: number): string =>
  index < 0 ? OUTSIDE_PARTS : (families[Math.round(index)] ?? OUTSIDE_PARTS);
