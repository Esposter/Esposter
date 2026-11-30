import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { getMaterialExperience } from "#src/services/artifact/getMaterialExperience";
import { readStatTables } from "#src/services/character/readStatTables";
import { assert, describe, expect, test } from "vitest";

const { artifactExpMaterialMap } = await readStatTables(GAME_DATA_LOCAL_BASE_URL);

describe(getMaterialExperience, () => {
  test("sums each enhancement material's EXP from the game's table, times its count", () => {
    expect.hasAssertions();

    const sanctifyingUnction = artifactExpMaterialMap.get(105_002);
    const sanctifyingEssence = artifactExpMaterialMap.get(105_003);
    assert(sanctifyingUnction !== undefined && sanctifyingEssence !== undefined);

    expect(
      getMaterialExperience(artifactExpMaterialMap, [
        { count: 2, id: 105_002 },
        { count: 1, id: 105_003 },
      ]),
    ).toBe(sanctifyingUnction.experience * 2 + sanctifyingEssence.experience);
  });
});
