import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { getActionButtonLineCount } from "#src/services/sweeps/multipleActionButtons/getActionButtonLineCount";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

await runCommand(
  defineCommand({
    meta: {
      description:
        "Print each .vue file under apps/web/app with more than one line holding an action button, and its count",
      name: "ai:sweep:multiple-action-buttons",
    },
    run: () => {
      const paths = readSweepFilePaths("apps/web/app");
      for (const path of paths) {
        if (!path.endsWith(".vue")) continue;

        const count = getActionButtonLineCount(readFileSync(resolve(REPOSITORY_ROOT, path), "utf8"));
        if (count > 1) console.info(`${path}:${count}`);
      }
    },
  }),
);
