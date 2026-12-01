import type { Quest } from "#src/models/quest/Quest";

import { QuestKind } from "#src/models/quest/QuestKind";
import { QuestObjectiveKind } from "#src/models/quest/QuestObjectiveKind";
import { describe } from "vitest";

// A quest of one archon step asking for target 0, with no talks or rewards
// A suite overrides the fields its case reads
export const createQuest = (overrides: Partial<Quest> = {}): Quest => ({
  descriptionTextId: "descriptionTextId",
  id: "0",
  kind: QuestKind.Archon,
  mainId: "0",
  offerTalkIds: [],
  parentQuestIds: [],
  rewards: [],
  steps: [{ id: "0", objectives: [{ count: 1, kind: QuestObjectiveKind.GoTo, targetIds: ["0"] }], textId: "textId" }],
  talks: [],
  titleTextId: "titleTextId",
  ...overrides,
});

describe.todo("createQuest");
