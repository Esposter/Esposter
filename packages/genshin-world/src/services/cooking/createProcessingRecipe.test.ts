import type { ProcessingRecipe } from "#src/models/cooking/ProcessingRecipe";

import { describe } from "vitest";

// A processing of one unit that takes two of an ingredient and makes one of its result, queued up to 99 units
export const createProcessingRecipe = (): ProcessingRecipe => ({
  costTime: 60,
  id: 1001,
  ingredients: [{ count: 2, id: 100_017 }],
  isDefaultUnlocked: true,
  nameTextId: "nameTextId",
  queueSize: 99,
  rankLevel: 1,
  result: { count: 1, id: 110_001 },
});

describe.todo("createProcessingRecipe");
