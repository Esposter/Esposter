import type { SubCommandsDef } from "citty";

import { parseScreenSize } from "#src/services/genshinParity/commands/parseScreenSize";
import { screenArgs } from "#src/services/genshinParity/commands/screenArgs";
import { benchScreen } from "#src/services/genshinParity/page/benchScreen";
import { parseWholeCount } from "#src/services/shared/parseWholeCount";
import { jsonDateParse } from "@esposter/shared";
import { defineCommand } from "citty";

export const benchCommand: SubCommandsDef[string] = defineCommand({
  args: {
    ...screenArgs,
    frames: { default: "300", description: "Frames to time", type: "string" },
    props: { description: "Props over the fixture's, as JSON", type: "string" },
    warm: { default: "3000", description: "Milliseconds drawn before timing, while pipelines compile", type: "string" },
  },
  meta: {
    description: "A scene's frame time, its main thread's share, and the renderer's draw calls and kept resources",
    name: "bench",
  },
  run: async ({ args }) => {
    await benchScreen({
      frameCount: parseWholeCount(args.frames, "frames", 1),
      ...parseScreenSize(args),
      props: args.props ? jsonDateParse<Record<string, unknown>>(args.props) : undefined,
      screen: args.screen,
      warmMs: parseWholeCount(args.warm, "warm", 0),
    });
  },
});
