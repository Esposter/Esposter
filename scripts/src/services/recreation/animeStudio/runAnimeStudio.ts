import type { AnimeStudioOptions } from "#src/models/recreation/animeStudio/AnimeStudioOptions";

import { judgeAnimeStudioRun } from "#src/services/recreation/animeStudio/judgeAnimeStudioRun";
import { prepareAnimeStudioRun } from "#src/services/recreation/animeStudio/prepareAnimeStudioRun";
import { spawnSync } from "@esposter/shared-node/child-process";

// Runs AnimeStudio's command line from its own folder, since it keeps its CAB map beside its working directory,
// Blocking and quiet but for warnings and errors. It reads its input alone and sends nothing out, and it refuses to
// Start while the guard in its options finds one of its files in use. A run that exits 0 but logged an exception fails
// Too, since AnimeStudio skips what threw and carries on.
// On macOS it starts under the utility QoS clamp, so a long sweep of the blocks yields to the user's foreground apps
export const runAnimeStudio = (args: string[], options: AnimeStudioOptions): void => {
  const { args: spawnArgs, command, cwd } = prepareAnimeStudioRun(args, options);
  const { error, status, stderr, stdout } = spawnSync(command, spawnArgs, {
    cwd,
    encoding: "utf8",
    maxBuffer: 1024 ** 3,
  });
  const failure = judgeAnimeStudioRun(
    status,
    `${stdout}\n${stderr}`,
    stderr || stdout || error?.message || `exited with ${status}`,
  );
  if (failure) throw failure;
};
