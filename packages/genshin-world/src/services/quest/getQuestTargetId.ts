import type { Quest } from "#src/models/quest/Quest";
import type { QuestProgress } from "#src/models/quest/QuestProgress";

import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";

// A step sends the player to its first unfinished objective. A talk is had with the first
// Character the game begins it on, so that character is the target, and a talk begun on no one is its own. "" for a
// Quest past its last step
export const getQuestTargetId = ({ steps, talks }: Quest, progress?: QuestProgress): string => {
  const objective = steps[progress?.stepIndex ?? 0]?.objectives.find(
    ({ count }, index) => (progress?.objectiveCounts[index] ?? 0) < count,
  );
  if (!objective) return "";
  const [targetId = ""] = objective.targetIds;
  const talkNpcId =
    objective.kind === QuestObjectiveKind.TalkTo ? talks.find(({ id }) => id === targetId)?.npcIds[0] : undefined;
  return talkNpcId ?? targetId;
};
