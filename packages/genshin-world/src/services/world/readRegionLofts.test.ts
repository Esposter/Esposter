import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { readRegionLofts } from "#src/services/world/readRegionLofts";
import { takeOne } from "@esposter/shared";
import { computeOutlineDistance } from "genshin-engine/pure";
import { Color } from "three";
import { assert, describe, expect, test } from "vitest";

describe(readRegionLofts, () => {
  // The two sides of the city's main street and the palace over it, by the names the game gives their parts
  const STREET_AND_PALACE_PARTS = ["_Zuojiedao_", "_Youjiedao_", "_Chengbao_"];
  // The snow pines and the bare ones, by the names the game gives them
  const PINE_REGEX = /_Tree_Common_(?:ChiSong|XueSong)_/u;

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

  test("a factory stands among the nation's industrial landmarks", async () => {
    expect.hasAssertions();

    const record = await readRegionLofts(GAME_DATA_LOCAL_BASE_URL, "snezhnaya");
    assert.exists(record);

    // The city's boiler works and the chimneys over them
    for (const part of ["_Guolu_", "_Yancong_"])
      expect(record.placements.filter(({ mesh }) => mesh.includes(part))).not.toHaveLength(0);
  });

  test("dark conifers stand on the peaks", async () => {
    expect.hasAssertions();

    const record = await readRegionLofts(GAME_DATA_LOCAL_BASE_URL, "snezhnaya");
    assert.exists(record);
    const heights = record.placements.flatMap(({ mesh, position: [, y] }) => (PINE_REGEX.test(mesh) ? [y] : []));
    const cityHeight = Math.max(
      ...record.placements.flatMap(({ mesh, position: [, y] }) => (mesh.includes("_Zuojiedao_") ? [y] : [])),
    );
    const trunkColors = Object.entries(record.lofts).flatMap(([mesh, lofts]) =>
      PINE_REGEX.test(mesh) && mesh.includes("_Bark_") ? lofts.map(({ color }) => new Color(color)) : [],
    );

    expect(Math.max(...heights)).toBeGreaterThan(cityHeight);
    expect(trunkColors).not.toHaveLength(0);
    // A trunk is darker than half the snow's own light
    expect(trunkColors.every(({ g }) => g < 0.18)).toBe(true);
  });

  test("a region with no lofts record has none", async () => {
    expect.hasAssertions();

    await expect(readRegionLofts(GAME_DATA_LOCAL_BASE_URL, "liyue")).resolves.toBeUndefined();
  });
});
