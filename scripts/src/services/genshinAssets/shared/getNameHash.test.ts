import { getNameHash } from "#src/services/genshinAssets/shared/getNameHash";
import { describe, expect, test } from "vitest";

describe(getNameHash, () => {
  test("hashes a name to the id the game's streams hold for it", () => {
    expect.hasAssertions();

    // The two states of one place, whose names differ in their last character alone
    expect(["ZD_SJC_1", "ZD_SJC_3"].map((name) => getNameHash(name))).toStrictEqual([1_357_142_293, 194_342_879]);
  });
});
