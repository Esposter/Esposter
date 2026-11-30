import type { ShadingRegionColours } from "genshin-engine";
import type { Vector3Tuple, Vector4Tuple } from "three";

import { WHITE } from "#src/services/character/avatar/constants";
import { readColour } from "#src/services/character/avatar/readColour";
import { readRegionValues } from "#src/services/character/avatar/readRegionValues";

// A material's colours for each region, the fallback where the material holds none
export const readRegionColors = (
  colors: Readonly<Record<string, Vector4Tuple>>,
  name: string,
  fallback: Vector3Tuple = WHITE,
): ShadingRegionColours => readRegionValues(name, (valueName) => readColour(colors, valueName) ?? fallback);
