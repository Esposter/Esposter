import type { SubCommandsDef } from "citty";

import { extractComponentShaders } from "#src/services/genshinAssets/materials/extractComponentShaders";
import { COMPONENT_NAMES } from "#src/services/genshinAssets/shared/constants";
import { parseDerivedAssetComponent } from "#src/services/genshinAssets/shared/parseDerivedAssetComponent";
import { defineCommand } from "citty";

export const shadersCommand: SubCommandsDef[string] = defineCommand({
  args: {
    component: {
      description: `The component whose shaders to export: ${COMPONENT_NAMES.join(", ")}`,
      required: true,
      type: "positional",
    },
  },
  meta: {
    description: "Export the shaders a component's materials draw with, and disassemble their programs",
    name: "shaders",
  },
  run: async ({ args }) => {
    console.log((await extractComponentShaders(parseDerivedAssetComponent(args.component))).join("\n"));
  },
});
