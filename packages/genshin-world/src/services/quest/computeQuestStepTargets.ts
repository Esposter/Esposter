import type { Quest } from "#src/models/quest/Quest";
import type { QuestProgress } from "#src/models/quest/QuestProgress";

import { getInteractTargetIds } from "#src/services/quest/getInteractTargetIds";
import { getReachedSteps } from "#src/services/quest/getReachedSteps";

// The Interact targets the quests name are every step's as named, and those of the steps reached.
// A step still ahead of a quest in progress names its target without reaching it.
// That is how a transport point stays hidden until its step is carried.
export const computeQuestStepTargets = (
  quests: readonly Quest[],
  questProgressMap: ReadonlyMap<string, QuestProgress>,
): { named: ReadonlySet<string>; reached: ReadonlySet<string> } => {
  const named = new Set<string>();
  const reached = new Set<string>();
  for (const quest of quests) {
    for (const step of quest.steps) for (const targetId of getInteractTargetIds(step)) named.add(targetId);
    for (const step of getReachedSteps(quest, questProgressMap.get(quest.id)))
      for (const targetId of getInteractTargetIds(step)) reached.add(targetId);
  }
  return { named, reached };
};
