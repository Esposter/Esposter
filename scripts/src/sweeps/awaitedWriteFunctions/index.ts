import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { getAwaitedWriteFunctionNames } from "#src/services/sweeps/awaitedWriteFunctions/getAwaitedWriteFunctionNames";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

await runCommand(
  defineCommand({
    meta: {
      description: "Print the name of each store or composable function that awaits a write, sorted and unique",
      name: "ai:sweep:awaited-write-functions",
    },
    run: () => {
      const names = new Set<string>();
      const paths = readSweepFilePaths("apps/web/app/store", "apps/web/app/composables");
      for (const path of paths) {
        if (path.includes(".test.")) continue;

        const text = readFileSync(resolve(REPOSITORY_ROOT, path), "utf8");
        for (const name of getAwaitedWriteFunctionNames(text)) names.add(name);
      }

      for (const name of [...names].toSorted()) console.info(name);
    },
  }),
);
