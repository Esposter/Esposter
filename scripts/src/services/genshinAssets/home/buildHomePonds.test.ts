import { buildHomePonds } from "#src/services/genshinAssets/home/buildHomePonds";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { GameDataset } from "genshin-world/definitions";
import { describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinText/readExcelTable"));

describe(buildHomePonds, () => {
  // Made-up furnishing item ids
  const POND_ID = 10;
  const TANK_ID = 11;
  const LAVA_POND_ID = 12;

  test("each pond with a count is published with its fish limit, and a lava pond with none is left out", () => {
    expect.hasAssertions();

    vi.mocked(readExcelTable).mockReturnValueOnce([
      { id: TANK_ID, specialFurnitureType: "Fishtank" },
      { id: LAVA_POND_ID, specialFurnitureType: "LavaFishpond" },
      { id: POND_ID, specialFurnitureType: "Fishpond" },
    ]);

    expect(buildHomePonds()).toStrictEqual({
      [`${GameDataset.Home}/ponds`]: [
        { fishLimit: 5, itemId: POND_ID },
        { fishLimit: 3, itemId: TANK_ID },
      ],
    });
  });
});
