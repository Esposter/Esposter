import type { SubCommandsDef } from "citty";

import { screenArgs } from "#src/services/genshinParity/commands/screenArgs";
import { measureStalls } from "#src/services/genshinParity/shared/measureStalls";
import { parseNumbers } from "#src/services/shared/parseNumbers";
import { defineCommand } from "citty";

const SIZE_SEPARATOR = "x";

export const stallsCommand: SubCommandsDef[string] = defineCommand({
  args: {
    screen: screenArgs.screen,
    scale: { default: "1", description: "The device's pixel ratio the page is drawn at", type: "string" },
    size: {
      default: `1600${SIZE_SEPARATOR}900`,
      description: "The viewport in CSS pixels, as WIDTHxHEIGHT",
      type: "string",
    },
    trace: {
      default: false,
      description: "Records each GPU call the page makes, and names the slow frames by the calls they made",
      type: "boolean",
    },
  },
  meta: {
    description:
      "The frame stalls of the parity page's screen: a cold orbit, a second orbit and a walk, with the programs held",
    name: "stalls",
  },
  run: async ({ args }) => {
    const [width = 0, height = 0] = parseNumbers(args.size.replace(SIZE_SEPARATOR, ","), "size", 2);
    console.log(
      await measureStalls({ height, scale: Number(args.scale), screen: args.screen, trace: args.trace, width }),
    );
  },
});
