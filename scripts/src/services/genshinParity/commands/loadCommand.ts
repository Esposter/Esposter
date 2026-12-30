import type { SubCommandsDef } from "citty";

import { parseScreenSize } from "#src/services/genshinParity/commands/parseScreenSize";
import { screenArgs } from "#src/services/genshinParity/commands/screenArgs";
import { buildParityPage } from "#src/services/genshinParity/load/buildParityPage";
import { ScreenCrossingMap } from "#src/services/genshinParity/load/ScreenCrossingMap";
import { ScreenLoadBudgetMap } from "#src/services/genshinParity/load/ScreenLoadBudgetMap";
import { startParityServer } from "#src/services/genshinParity/load/startParityServer";
import { loadScreen } from "#src/services/genshinParity/page/loadScreen";
import { formatLoadMeter } from "#src/services/genshinParity/shared/formatLoadMeter";
import { InvalidOperationError, Operation, withFinalizerAsync } from "@esposter/shared";
import { defineCommand } from "citty";
import { hostname } from "node:os";

export const loadCommand: SubCommandsDef[string] = defineCommand({
  args: {
    ...screenArgs,
    crossing: {
      description:
        "Then measure one of the screen's crossings, by its name in ScreenCrossingMap: moved once ready as it names, what the move cost until it settled",
      required: false,
      type: "string",
    },
    dev: {
      default: false,
      description: "Measure the dev server instead of a production build, to compare the two",
      required: false,
      type: "boolean",
    },
    paused: {
      default: false,
      description:
        "Load the screen paused, as the app loads the world under its opening, drawing only the frames it asks for",
      required: false,
      type: "boolean",
    },
  },
  meta: {
    description:
      "A screen's load before it shows, measured on a production build of the parity page: the time to ready, the requests and game data fetched, and the renderer's and scene's counts, each against its budget",
    name: "load",
  },
  run: async ({ args }) => {
    const crossing = args.crossing ? ScreenCrossingMap[args.screen]?.[args.crossing] : undefined;
    if (args.crossing && !crossing)
      throw new InvalidOperationError(Operation.Read, args.screen, `has no crossing ${args.crossing}`);
    // A paused screen draws only the frames it asks for, so nothing it streams after ready would settle
    if (crossing && args.paused)
      throw new InvalidOperationError(Operation.Read, args.screen, "cannot measure its crossing paused");
    const size = parseScreenSize(args);
    if (!args.dev) buildParityPage();
    const { origin, stop } = await startParityServer(args.dev);
    const reading = await withFinalizerAsync(
      () =>
        loadScreen(
          {
            ...size,
            pageRoot: `${origin}/parity/`,
            ...(args.paused && { props: { isPaused: true } }),
            ...(crossing && { props: crossing.fromProps }),
            screen: args.screen,
          },
          crossing,
        ),
      stop,
    );
    const { isOver, lines } = formatLoadMeter(reading, ScreenLoadBudgetMap[args.screen], hostname(), args.crossing);
    for (const line of lines) console.log(line);
    if (isOver) process.exitCode = 1;
  },
});
