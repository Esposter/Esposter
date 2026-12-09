import { readQuestChapters } from "#src/services/quest/readQuestChapters";
import { getResultAsync } from "@esposter/shared";

// A chapter read that fails is logged and leaves the series unlisted, so the quests still load without them
export const readQuestChaptersOrEmpty = (gameDataBaseUrl: string) =>
  getResultAsync(() => readQuestChapters(gameDataBaseUrl)).match(
    (newQuestChapters) => newQuestChapters,
    (error) => {
      console.error(error);
      return [];
    },
  );
