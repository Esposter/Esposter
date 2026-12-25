import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { readRegionLofts } from "#src/services/world/readRegionLofts";
import { takeOne } from "@esposter/shared";
import { computeOutlineDistance } from "genshin-engine/pure";
import { assert, describe, expect, test } from "vitest";

describe(readRegionLofts, () => {
  // The two sides of the city's main street and the palace over it, by the names the game gives their parts
  const STREET_AND_PALACE_PARTS = ["_Zuojiedao_", "_Youjiedao_", "_Chengbao_"];

  test("snezhnograd's main street is drawn in Everfrozen Earth", async () => {
    expect.hasAssertions();

    const [record, { regions }] = await Promise.all([
      readRegionLofts(GAME_DATA_LOCAL_BASE_URL, "snezhnaya"),
      readCatalogue(GAME_DATA_LOCAL_BASE_URL),
    ]);
    const area = regions.flatMap(({ areas }) => areas).find(({ id }) => id === "everfrozen-earth");
    assert.exists(record);
    assert.exists(area);

    for (const part of STREET_AND_PALACE_PARTS) {
      const placements = record.placements.filter(({ mesh }) => mesh.includes(part));

      expect(placements).not.toHaveLength(0);
      expect(placements.every(({ mesh }) => takeOne(record.lofts, mesh).length > 0)).toBe(true);
      expect(placements.every(({ position: [x, , z] }) => computeOutlineDistance(area.outline, x, z) === 0)).toBe(true);
    }
  });

  test("a region with no lofts record has none", async () => {
    expect.hasAssertions();

    await expect(readRegionLofts(GAME_DATA_LOCAL_BASE_URL, "liyue")).resolves.toBeUndefined();
  });
});
