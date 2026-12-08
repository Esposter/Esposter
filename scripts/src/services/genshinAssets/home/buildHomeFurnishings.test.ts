import { buildHomeFurnishings } from "#src/services/genshinAssets/home/buildHomeFurnishings";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { GameDataset } from "genshin-world/definitions";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinText/readExcelTable"));

describe(buildHomeFurnishings, () => {
  // Made-up furnishing item ids
  const FURNITURE_ID = 1;
  const FISH_ID = 2;
  const STRUCTURE_ID = 3;

  test("a fish is written with a zero load, and a row with neither a cost nor a fish type is left out", () => {
    expect.hasAssertions();

    vi.mocked(readExcelTable).mockReturnValueOnce([
      { cost: 40, discountCost: 4, id: FURNITURE_ID },
      { id: FISH_ID, specialFurnitureType: "Fish" },
      { id: STRUCTURE_ID },
    ]);

    expect(buildHomeFurnishings()).toStrictEqual({
      [`${GameDataset.Home}/furnishings`]: [
        { discountLoad: 4, itemId: FURNITURE_ID, load: 40 },
        { discountLoad: 0, itemId: FISH_ID, load: 0 },
      ],
    });
  });
});
