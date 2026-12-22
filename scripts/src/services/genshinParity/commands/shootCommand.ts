import type { SubCommandsDef } from "citty";

import { ParityMotion } from "#src/models/genshinParity/shared/ParityMotion";
import { parseScreenSize } from "#src/services/genshinParity/commands/parseScreenSize";
import { screenArgs } from "#src/services/genshinParity/commands/screenArgs";
import { shootScreen } from "#src/services/genshinParity/shared/shootScreen";
import { defineCommand } from "citty";

export const shootCommand: SubCommandsDef[string] = defineCommand({
  args: {
    screen: screenArgs.screen,
    width: { description: "Width to draw it at, in pixels", required: true, type: "positional" },
    height: { description: "Height to draw it at, in pixels", required: true, type: "positional" },
    motion: {
      default: ParityMotion.Props,
      description: "The motion held at each time: the screen's entry, or its fixture's motion props",
      options: Object.values(ParityMotion),
      type: "enum",
    },
  },
  meta: {
    description: "The parity page's screen at a size, its motion held at each time in milliseconds given after it",
    name: "shoot",
  },
  run: async ({ args }) => {
    const paths = await shootScreen({
      ...parseScreenSize(args),
      motion: args.motion,
      screen: args.screen,
      timesMs: args._.slice(3).map(Number),
    });
    for (const path of paths) console.log(path);
  },
});
