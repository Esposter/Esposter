import { REPOSITORY_ROOT } from "#src/services/shared/constants";
import { checkHasEmptyStateWithoutError } from "#src/services/sweeps/emptyStateWithoutError/checkHasEmptyStateWithoutError";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

await runCommand(
  defineCommand({
    meta: {
      description: "Print each component, page or layout drawing an empty state that names no error branch",
      name: "ai:sweep:empty-state-without-error",
    },
    run: () => {
      const paths = readSweepFilePaths("apps/web/app/components", "apps/web/app/pages", "apps/web/app/layouts");
      for (const path of paths) {
        if (!path.endsWith(".vue")) continue;

        const text = readFileSync(resolve(REPOSITORY_ROOT, path), "utf8");
        if (checkHasEmptyStateWithoutError(text)) console.info(path);
      }
    },
  }),
);
