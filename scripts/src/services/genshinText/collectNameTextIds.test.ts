import { collectNameTextIds } from "#src/services/genshinText/collectNameTextIds";
import { describe, expect, test } from "vitest";

describe(collectNameTextIds, () => {
  test("should collect every name and description text id at any depth, and no other number", () => {
    expect.hasAssertions();

    const textIds = new Set<string>();
    const colorTextIds = new Set<string>();
    collectNameTextIds(
      { blessing: { descriptionTextHash: 3, nameTextHash: 2 }, floors: [{ nested: { nameTextId: 1 } }], rowId: 4 },
      textIds,
      colorTextIds,
    );

    expect([...textIds].toSorted()).toStrictEqual(["1", "2", "3"]);
  });

  test("should collect a weapon's passive name and each rank's description, and no empty passive name", () => {
    expect.hasAssertions();

    const textIds = new Set<string>();
    const colorTextIds = new Set<string>();
    collectNameTextIds({ passiveNameTextId: "4", passiveRankDescriptionTextIds: ["5", "6"] }, textIds, colorTextIds);
    collectNameTextIds({ passiveNameTextId: "", passiveRankDescriptionTextIds: [] }, textIds, colorTextIds);

    expect([...textIds].toSorted()).toStrictEqual(["4", "5", "6"]);
  });

  test("should keep a weapon's rank descriptions as the colour-tagged texts, and a name as plain", () => {
    expect.hasAssertions();

    const textIds = new Set<string>();
    const colorTextIds = new Set<string>();
    collectNameTextIds(
      { nameTextId: "1", passiveNameTextId: "2", passiveRankDescriptionTextIds: ["3"] },
      textIds,
      colorTextIds,
    );

    expect([...colorTextIds]).toStrictEqual(["3"]);
  });
});
