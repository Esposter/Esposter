import type { OutlineWidthKnots } from "genshin-engine";
import type { Vector4Tuple } from "three";

import { readColour } from "#src/services/character/avatar/readColour";
import { UNIT_OUTLINE_WIDTH_KNOTS } from "genshin-engine";

// An outline's width knots as one value, or none where the material names neither. A material that names one of the two
// Keeps the unit knots for the other
export const readOutlineWidthKnots = (
  colors: Readonly<Record<string, Vector4Tuple>>,
): OutlineWidthKnots | undefined => {
  const depths = readColour(colors, "_OutlineWidthAdjustZs");
  const scales = readColour(colors, "_OutlineWidthAdjustScales");
  if (!depths && !scales) return undefined;
  return { depths: depths ?? UNIT_OUTLINE_WIDTH_KNOTS.depths, scales: scales ?? UNIT_OUTLINE_WIDTH_KNOTS.scales };
};
