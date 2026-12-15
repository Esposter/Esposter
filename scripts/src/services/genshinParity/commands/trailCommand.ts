import type { SubCommandsDef } from "citty";

import { readRegionArgs } from "#src/services/genshinParity/commands/readRegionArgs";
import { regionArgs } from "#src/services/genshinParity/commands/regionArgs";
import { measureClipTrail } from "#src/services/genshinParity/trail/measureClipTrail";
import { writeTrailMeasure } from "#src/services/genshinParity/trail/writeTrailMeasure";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { defineCommand } from "citty";

export const trailCommand: SubCommandsDef[string] = defineCommand({
  args: {
    clip: { description: "The capture's path, a video FFmpeg reads", required: true, type: "positional" },
    ...regionArgs,
  },
  meta: {
    description:
      "The trail a claymore strike draws in a region of a capture: its width, colour and fade, and the frames it spans, written as JSON beside the capture",
    name: "trail",
  },
  run: async ({ args }) => {
    const region = readRegionArgs(args);
    const measure = await measureClipTrail(args.clip, region);
    if (!measure) throw new InvalidOperationError(Operation.Read, args.clip, "draws no trail in its region");
    const measurementPath = await writeTrailMeasure(args.clip, region, measure);
    console.log(
      `width ${measure.width} px, colour ${measure.colour.join(", ")}, frames ${measure.frames.join("-")}, fade ${measure.fadeSeconds ?? "none"} s, written to ${measurementPath}`,
    );
  },
});
