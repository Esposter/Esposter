import type { ShadingRegionColours } from "genshin-engine";

import { readRegionValues } from "#src/services/character/avatar/readRegionValues";

// A material's floats for each region, zero where the material holds none
export const readRegionFloats = (
  nameFloatMap: ReadonlyMap<string, number>,
  name: string,
): Record<keyof ShadingRegionColours, number> =>
  readRegionValues(name, (valueName) => nameFloatMap.get(valueName) ?? 0);
