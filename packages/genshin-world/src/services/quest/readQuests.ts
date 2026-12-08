import type { Quest } from "#src/models/quest/Quest";

import { questSchema } from "#src/models/quest/Quest";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The carried quests in the order `QuestIds` names them, read as one record and checked against the world's schema
export const readQuests = (gameDataBaseUrl: string): Promise<Quest[]> =>
  readGameData(gameDataBaseUrl, "quests/carried", z.array(questSchema));
