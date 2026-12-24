import type { SubCommandsDef } from "citty";

import { composeTreeReport } from "#src/services/genshinAssets/commands/composeTreeReport";
import { parseTreeDepth } from "#src/services/genshinAssets/commands/parseTreeDepth";
import { COMPONENT_NAMES } from "#src/services/genshinAssets/shared/constants";
import { parseDerivedAssetComponent } from "#src/services/genshinAssets/shared/parseDerivedAssetComponent";
import { defineCommand } from "citty";

export const treeCommand: SubCommandsDef[string] = defineCommand({
  args: {
    block: { description: "Only the tops dumped from this block, such as 01329466", type: "string" },
    component: {
      description: `The component whose layout dumps to print: ${COMPONENT_NAMES.join(", ")}`,
      required: true,
      type: "positional",
    },
    depth: { description: "How many levels below each top to print (every level unless told)", type: "string" },
    root: {
      description: "Print the subtree of every object so named, at any depth, in place of the tops",
      type: "string",
    },
  },
  meta: {
    description:
      "Print a component's scene hierarchy from its layout dumps, each spawned prefab under its anchor: each object's block, place, turn, scale and world scale, what it draws, its named components and children, flagging empty anchors, lost fathers and children, roots at the origin and meshes under several roots",
    name: "tree",
  },
  run: async ({ args }) => {
    const component = parseDerivedAssetComponent(args.component);
    console.log(await composeTreeReport(component, args.block, parseTreeDepth(args.depth), args.root));
  },
});
