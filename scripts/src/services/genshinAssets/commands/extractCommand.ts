import type { SubCommandsDef } from "citty";

import { COMPONENT_NAMES } from "#src/services/genshinAssets/shared/constants";
import { extractComponent } from "#src/services/genshinAssets/shared/extractComponent";
import { parseDerivedAssetComponent } from "#src/services/genshinAssets/shared/parseDerivedAssetComponent";
import { defineCommand } from "citty";

export const extractCommand: SubCommandsDef[string] = defineCommand({
  args: {
    component: {
      description: `The component to export: ${COMPONENT_NAMES.join(", ")}`,
      required: true,
      type: "positional",
    },
  },
  meta: {
    description:
      "Export a component's closure: its roots' layout per file, then every mesh, material and texture they reach through their pointers, printing what could not be resolved",
    name: "extract",
  },
  run: async ({ args }) => {
    console.log(await extractComponent(parseDerivedAssetComponent(args.component)));
  },
});
