import type { CompoundRow } from "#src/models/genshinAssets/cooking/CompoundRow";

import { COMPOUND_COOK_TYPE } from "#src/services/genshinAssets/cooking/constants";
import { toProcessingRecipe } from "#src/services/genshinAssets/cooking/toProcessingRecipe";
import { describe, expect, test } from "vitest";

describe(toProcessingRecipe, () => {
  test("writes no processing for a row of the cook type that takes no ingredient", () => {
    expect.hasAssertions();

    const row: CompoundRow = {
      costTime: 0,
      id: 0,
      inputVec: [],
      isDefaultUnlocked: false,
      nameTextMapHash: 0,
      outputVec: [{ count: 1, id: 0 }],
      queueSize: 0,
      rankLevel: 0,
      type: COMPOUND_COOK_TYPE,
    };

    expect(toProcessingRecipe(row)).toBeUndefined();
  });
});
