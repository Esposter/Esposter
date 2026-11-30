import type { AbyssBenedictionChoice } from "#src/models/spiralAbyss/AbyssBenedictionChoice";

import { abyssBenedictionChoiceSchema } from "#src/models/spiralAbyss/AbyssBenedictionChoice";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The Benediction lists of every chamber `pnpm -C scripts genshin:assets spiral-abyss` publishes, keyed by the
// Chamber's level id, each with its three lists as the level row gives them
export const readAbyssBenedictionChoices = (
  gameDataBaseUrl: string,
): Promise<Record<string, AbyssBenedictionChoice[][]>> =>
  readGameData(
    gameDataBaseUrl,
    "spiralAbyss/benedictionChoices",
    z.record(z.string(), z.array(z.array(abyssBenedictionChoiceSchema)).length(3)),
  );
