import type { AnimeStudioOptions } from "#src/models/recreation/animeStudio/AnimeStudioOptions";

import { getUtilityClampedCommand } from "#src/services/machine/getUtilityClampedCommand";
import { assertAnimeStudioReady } from "#src/services/recreation/animeStudio/assertAnimeStudioReady";
import { getAnimeStudioArgs } from "#src/services/recreation/animeStudio/getAnimeStudioArgs";
import { dirname } from "node:path";

// The guard and the command every AnimeStudio run starts from, so no spawn path can skip the guard. The run starts
// From its own folder, since AnimeStudio keeps its CAB map beside its working directory
export const prepareAnimeStudioRun = (
  args: string[],
  options: AnimeStudioOptions,
): { args: string[]; command: string; cwd: string } => {
  assertAnimeStudioReady(options);
  return {
    ...getUtilityClampedCommand(options.executablePath, getAnimeStudioArgs(args, options.game)),
    cwd: dirname(options.executablePath),
  };
};
