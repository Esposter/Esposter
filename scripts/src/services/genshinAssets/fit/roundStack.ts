import type { StatueStack } from "genshin-engine";

import { roundFitted } from "#src/services/genshinAssets/fit/roundFitted";
import { roundRotation } from "#src/services/genshinAssets/fit/roundRotation";

// A stack as the data file keeps it: its places, heights and radii to `decimals`, its turn to the ten-thousandth
export const roundStack = ({ position, rotation, sections }: StatueStack, decimals: number): StatueStack => ({
  position: position.map((value) => roundFitted(value, decimals)),
  rotation: rotation.map((value) => roundRotation(value)),
  sections: sections.map(({ centre, colors, height, radii }) => ({
    centre: centre.map((value) => roundFitted(value, decimals)),
    colors,
    height: roundFitted(height, decimals),
    radii: radii.map((value) => roundFitted(value, decimals)),
  })),
});
