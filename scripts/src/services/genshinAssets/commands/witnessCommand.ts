import type { SubCommandsDef } from "citty";

import { writeWitnessLayout } from "#src/services/genshinAssets/scene/writeWitnessLayout";
import { COMPONENT_NAMES } from "#src/services/genshinAssets/shared/constants";
import { parseDerivedAssetComponent } from "#src/services/genshinAssets/shared/parseDerivedAssetComponent";
import { parseNames } from "#src/services/shared/parseNames";
import { defineCommand } from "citty";

export const witnessCommand: SubCommandsDef[string] = defineCommand({
  args: {
    component: {
      description: `The component to lay out: ${COMPONENT_NAMES.join(", ")}`,
      required: true,
      type: "positional",
    },
    roots: { description: "Roots to lay out in place of the component's own, comma separated", type: "string" },
  },
  meta: {
    description: "Lay a component's exports out as the witness render draws them, beside the exports",
    name: "witness",
  },
  run: async ({ args }) => {
    const roots = args.roots === undefined ? undefined : parseNames(args.roots, "roots");
    console.log(await writeWitnessLayout(parseDerivedAssetComponent(args.component), roots));
  },
});
