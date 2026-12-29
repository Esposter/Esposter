import type { QuestStep } from "#src/models/quest/QuestStep";

// The quest screen and tracker show the first unfinished count above one after the step's line.
export const getQuestCounter = ({ objectives }: QuestStep, objectiveCounts: readonly number[]): string => {
  const countedIndex = objectives.findIndex(({ count }, index) => count > 1 && (objectiveCounts[index] ?? 0) < count);
  const counted = objectives[countedIndex];
  return counted ? `(${objectiveCounts[countedIndex] ?? 0}/${counted.count})` : "";
};
