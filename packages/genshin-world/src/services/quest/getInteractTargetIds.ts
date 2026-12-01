import type { QuestStep } from "#src/models/quest/QuestStep";

import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";

// The targets of a step's Interact objectives, which name a transport point by its scene point
export const getInteractTargetIds = ({ objectives }: QuestStep): string[] =>
  objectives.filter(({ kind }) => kind === QuestObjectiveKind.Interact).flatMap(({ targetIds }) => targetIds);
