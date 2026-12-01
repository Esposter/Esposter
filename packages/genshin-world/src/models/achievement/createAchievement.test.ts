import type { Achievement } from "#src/models/achievement/Achievement";

import { describe } from "vitest";

// An achievement with no pre-stage, reward or text, which a suite overrides only in the fields it reads
export const createAchievement = (overrides: Partial<Achievement> = {}): Achievement => ({
  categoryId: 1,
  descriptionTextId: "",
  id: 1,
  isHidden: false,
  orderId: 1,
  preStageAchievementId: 0,
  primogems: 0,
  progress: 1,
  titleTextId: "",
  trigger: { parameters: [], type: "TRIGGER_TALK_NUM" },
  ...overrides,
});

describe.todo("createAchievement");
