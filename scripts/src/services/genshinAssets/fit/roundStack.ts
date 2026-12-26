import type { StatueStack } from "genshin-engine";

import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { roundRotation } from "#src/services/genshinAssets/fit/roundRotation";

// A stack as the data file keeps it: its places, heights and radii to `decimals`, its turn to the ten-thousandth. A
// Section too thin to round to them still stands the least they hold, since a section of no height is no section
export const roundStack = ({ position, rotation, sections }: StatueStack, decimals: number): StatueStack => ({
  position: position.map((value) => roundFitted(value, decimals)),
  rotation: rotation.map((value) => roundRotation(value)),
  sections: sections.map(({ centre, colors, height, radii }) => ({
    centre: centre.map((value) => roundFitted(value, decimals)),
    colors,
    height: Math.max(roundFitted(height, decimals), 10 ** -decimals),
    radii: radii.map((value) => roundFitted(value, decimals)),
  })),
});
