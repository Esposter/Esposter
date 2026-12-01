import type { ForgeTalent } from "#src/models/forging/ForgeTalent";

import { characterForgeTalentSchema } from "#src/models/forging/CharacterForgeTalent";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The forging talent each character's passive gives, by the character's id, as `pnpm -C scripts genshin:assets forging`
// Publishes them. A character with no forging talent has no entry
export const readForgeTalents = async (gameDataBaseUrl: string): Promise<Record<number, ForgeTalent>> => {
  const talents = await readGameData(gameDataBaseUrl, "forging/talents", z.array(characterForgeTalentSchema));
  return Object.fromEntries(
    talents.map(({ characterId, forgeType, kind, ratio }) => [characterId, { forgeType, kind, ratio }]),
  );
};
