import type { SubCommandsDef } from "citty";

import { exportMaterialCubeMaps } from "#src/services/genshinAssets/cubeMaps/exportMaterialCubeMaps";
import { CAB_MAP_PATH, COMPONENT_NAMES } from "#src/services/genshinAssets/shared/constants";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { parseDerivedAssetComponent } from "#src/services/genshinAssets/shared/parseDerivedAssetComponent";
import { parseCabMap } from "#src/services/recreation/animeStudio/parseCabMap";
import { defineCommand } from "citty";
import { readFile } from "node:fs/promises";

export const cubeMapsCommand: SubCommandsDef[string] = defineCommand({
  args: {
    component: {
      description: `The component whose cube maps to export: ${COMPONENT_NAMES.join(", ")}`,
      required: true,
      type: "positional",
    },
  },
  meta: {
    description: "Export the pixels of the cube maps a component's ice is seen through, beside its extracted assets",
    name: "cube-maps",
  },
  run: async ({ args }) => {
    const { assets } = getComponentDirectory(parseDerivedAssetComponent(args.component));
    const cabMap = parseCabMap(await readFile(CAB_MAP_PATH));
    console.log(`${await exportMaterialCubeMaps(assets, cabMap)} cube maps exported for ${args.component}`);
  },
});
