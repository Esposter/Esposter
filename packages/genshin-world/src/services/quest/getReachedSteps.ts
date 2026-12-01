import type { Quest } from "#src/models/quest/Quest";
import type { QuestProgress } from "#src/models/quest/QuestProgress";
import type { QuestStep } from "#src/models/quest/QuestStep";

import { checkIsQuestFinished } from "#src/services/quest/checkIsQuestFinished";

// The steps a quest has reached: all of a finished quest's, those up to and including the current one of a quest in
// Progress, and none of a quest not started
export const getReachedSteps = (quest: Quest, progress: QuestProgress | undefined): QuestStep[] => {
  if (!progress) return [];
  if (checkIsQuestFinished(quest, progress)) return quest.steps;
  return quest.steps.slice(0, progress.stepIndex + 1);
};
