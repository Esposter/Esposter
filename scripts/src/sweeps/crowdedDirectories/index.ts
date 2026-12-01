import { getCrowdedDirectoryLines } from "#src/services/sweeps/crowdedDirectories/getCrowdedDirectoryLines";
import { readSweepFilePaths } from "#src/services/sweeps/readSweepFilePaths";
import { runCommand } from "#src/services/timing/runCommand";
import { defineCommand } from "citty";

await runCommand(
  defineCommand({
    meta: {
      description: "Print each component directory holding ten or more .vue files, as its count and path",
      name: "ai:sweep:crowded-directories",
    },
    run: () => {
      const paths = readSweepFilePaths("apps/web/app/components").filter((path) => path.endsWith(".vue"));
      for (const line of getCrowdedDirectoryLines(paths)) console.info(line);
    },
  }),
);
