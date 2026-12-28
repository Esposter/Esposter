import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { loftsRecordSchema } from "#src/models/world/LoftsRecord";
import { regionGroundPaintSchema } from "#src/models/world/RegionGroundPaint";
import { createWorldGroundPaint } from "#src/services/world/createWorldGroundPaint";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { readRegionRecord } from "#src/services/world/readRegionRecord";
import { takeOne } from "@esposter/shared";
import { GroundLayer } from "genshin-engine";
import { computeOutlineDistance } from "genshin-engine/pure";
import { Color } from "three";
import { assert, describe, expect, test } from "vitest";

describe(readRegionRecord, () => {
  // The two sides of the city's main street and the palace over it, by the names the game gives their parts
  const STREET_AND_PALACE_PARTS = ["_Zuojiedao_", "_Youjiedao_", "_Chengbao_"];
  // The snow pines and the bare ones, by the names the game gives them
  const PINE_REGEX = /_Tree_Common_(?:ChiSong|XueSong)_/u;
  // The white birches, by the name the game gives them, and how far across a wood of them reaches
  const BIRCH_REGEX = /_Tree_Common_BaiHua_/u;
  const WOOD_METRES = 120;

  test("snezhnograd's main street is drawn in Everfrozen Earth", async () => {
    expect.hasAssertions();

    const [record, { regions }] = await Promise.all([
      readRegionRecord(GAME_DATA_LOCAL_BASE_URL, "snezhnaya", "lofts", loftsRecordSchema),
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

    const record = await readRegionRecord(GAME_DATA_LOCAL_BASE_URL, "snezhnaya", "lofts", loftsRecordSchema);
    assert.exists(record);

    // The city's boiler works and the chimneys over them
    for (const part of ["_Guolu_", "_Yancong_"])
      expect(record.placements.filter(({ mesh }) => mesh.includes(part))).not.toHaveLength(0);
  });

  test("dark conifers stand on the peaks", async () => {
    expect.hasAssertions();

    const record = await readRegionRecord(GAME_DATA_LOCAL_BASE_URL, "snezhnaya", "lofts", loftsRecordSchema);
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
    // Bark is darker than half the snow's own light, and snow lies on the lesser part of the trunks and boughs
    expect(trunkColors.filter(({ g }) => g < 0.18).length).toBeGreaterThan(trunkColors.length / 2);
  });

  test("a birch forest stands in snow", async () => {
    expect.hasAssertions();

    const [record, groundPaint] = await Promise.all([
      readRegionRecord(GAME_DATA_LOCAL_BASE_URL, "snezhnaya", "lofts", loftsRecordSchema),
      readRegionRecord(GAME_DATA_LOCAL_BASE_URL, "snezhnaya", "ground-paint", regionGroundPaintSchema),
    ]);
    assert.exists(record);
    assert.exists(groundPaint);
    const birches = record.placements.filter(({ mesh }) => BIRCH_REGEX.test(mesh) && mesh.includes("_Bark_"));
    const [firstBirch] = birches;
    assert.exists(firstBirch);
    const wood = birches.filter(
      ({ position: [x, , z] }) => Math.hypot(x - firstBirch.position[0], z - firstBirch.position[2]) < WOOD_METRES,
    );
    const trunkLights = birches.map(({ mesh }) => {
      const lights = takeOne(record.lofts, mesh).map(({ color }) => new Color(color).g);
      return lights.reduce((sum, light) => sum + light, 0) / lights.length;
    });
    const { getWeights } = createWorldGroundPaint(groundPaint, [], "#000000", 0);
    const snowShares = wood.map(({ position: [x, y, z] }) => getWeights(y, 0, x, z)[GroundLayer.Snow]);

    expect(wood.length).toBeGreaterThan(30);
    // A birch's bark is lighter than the snow's own light in shade, its few dark scars aside
    expect(Math.min(...trunkLights)).toBeGreaterThan(0.35);
    expect(Math.min(...snowShares)).toBeGreaterThan(0.5);
  });

  test("a region with no lofts record has none", async () => {
    expect.hasAssertions();

    await expect(
      readRegionRecord(GAME_DATA_LOCAL_BASE_URL, "liyue", "lofts", loftsRecordSchema),
    ).resolves.toBeUndefined();
  });
});
