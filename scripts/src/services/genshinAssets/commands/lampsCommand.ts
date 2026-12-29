import type { SubCommandsDef } from "citty";

import { exportWorldLamps } from "#src/services/genshinAssets/lamps/exportWorldLamps";
import { COMPONENT_NAMES } from "#src/services/genshinAssets/shared/constants";
import { getComponentDirectory } from "#src/services/genshinAssets/shared/getComponentDirectory";
import { parseDerivedAssetComponent } from "#src/services/genshinAssets/shared/parseDerivedAssetComponent";
import { readWorldOptions } from "#src/services/genshinAssets/world/readWorldOptions";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { defineCommand } from "citty";

export const lampsCommand: SubCommandsDef[string] = defineCommand({
  args: {
    component: {
      description: `The part of the open world whose lights to export: ${COMPONENT_NAMES.join(", ")}`,
      required: true,
      type: "positional",
    },
  },
  meta: {
    description: "Export the layers that hold a part of the open world's lights, beside its extracted streams",
    name: "lamps",
  },
  run: async ({ args }) => {
    const component = parseDerivedAssetComponent(args.component);
    const world = await readWorldOptions(component);
    if (!world) throw new InvalidOperationError(Operation.Read, component, "is no part of the open world");
    const layerCount = await exportWorldLamps(world, getComponentDirectory(component).world);
    console.log(`${layerCount} layers with lights exported for ${component}`);
  },
});
