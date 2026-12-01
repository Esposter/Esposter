import type { Quest } from "#src/models/quest/Quest";

import { questSchema } from "#src/models/quest/Quest";
import { QuestIds } from "#src/models/quest/QuestId";
import { readGameData } from "#src/services/data/readGameData";
import { z } from "zod";

// The carried quests in the order `QuestIds` names them, each read off its table and checked against the world's schema
export const readQuests = async (gameDataBaseUrl: string): Promise<Quest[]> => {
  const tables = await Promise.all(
    QuestIds.map((questId) => readGameData(gameDataBaseUrl, `quests/${questId}`, z.unknown())),
  );
  return z.array(questSchema).parse(tables);
};
