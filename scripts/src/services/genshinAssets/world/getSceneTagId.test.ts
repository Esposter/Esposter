import { getSceneTagId } from "#src/services/genshinAssets/world/getSceneTagId";
import { describe, expect, test } from "vitest";

describe(getSceneTagId, () => {
  test("hashes a name to the id the game's streams hold for it", () => {
    expect.hasAssertions();

    // The two states of one place, whose names differ in their last character alone
    expect(["ZD_SJC_1", "ZD_SJC_3"].map((name) => getSceneTagId(name))).toStrictEqual([1_357_142_293, 194_342_879]);
  });
});
