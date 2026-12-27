import type { Loft } from "genshin-engine";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { loftsRecordSchema } from "#src/models/world/LoftsRecord";
import { readRegionKresnikTorchLandmarks } from "#src/services/world/readRegionKresnikTorchLandmarks";
import { readRegionLandmarkModels } from "#src/services/world/readRegionLandmarkModels";
import { readRegionRecord } from "#src/services/world/readRegionRecord";
import { takeOne } from "@esposter/shared";
import { assert, describe, expect, test } from "vitest";

// How bright the brightest of some lofts glows, by how bright the eye finds each colour, and none where none glows
const getBrightestGlow = (lofts: readonly Pick<Loft, "glow">[]): number =>
  Math.max(...lofts.map(({ glow: [red, green, blue] = [0, 0, 0] }) => 0.2126 * red + 0.7152 * green + 0.0722 * blue));

describe(readRegionKresnikTorchLandmarks, () => {
  // The doors and windows of a village's houses, by the names the game gives them, and how far across a village reaches
  const HOUSE_REGEX = /_Build_Common_(?:Door|Window)_/u;
  const VILLAGE_METRES = 60;

  test("a region's torches stand on the ground, each drawn as the game's lantern", async () => {
    expect.hasAssertions();

    const torches = await readRegionKresnikTorchLandmarks(GAME_DATA_LOCAL_BASE_URL, "snezhnaya");
    const { id, position } = takeOne(torches);

    expect(takeOne(torches)).toStrictEqual({
      heightOffset: 0,
      id,
      kind: LandmarkKind.KresnikTorch,
      modelId: LandmarkModelId.KresnikTorch,
      position,
      rotation: 0,
    });
    expect(new Set(torches.map((torch) => torch.id)).size).toBe(torches.length);
  });

  test("a village's torch is the brightest light at night", async () => {
    expect.hasAssertions();

    const [torches, record] = await Promise.all([
      readRegionKresnikTorchLandmarks(GAME_DATA_LOCAL_BASE_URL, "snezhnaya"),
      readRegionRecord(GAME_DATA_LOCAL_BASE_URL, "snezhnaya", "lofts", loftsRecordSchema),
    ]);
    const models = await readRegionLandmarkModels(GAME_DATA_LOCAL_BASE_URL, torches);
    const model = models.get(LandmarkModelId.KresnikTorch);
    assert.exists(record);
    assert.exists(model);
    const torchLofts = Object.values(model.parts).flatMap((part) => ("lofts" in part ? part.lofts : []));
    const villageGlows = torches.flatMap(({ position: { x, z } }) => {
      const nearPlacements = record.placements.filter(
        ({ position: [placementX, , placementZ] }) => Math.hypot(placementX - x, placementZ - z) < VILLAGE_METRES,
      );
      return nearPlacements.some(({ mesh }) => HOUSE_REGEX.test(mesh))
        ? nearPlacements.map(({ mesh }) => getBrightestGlow(takeOne(record.lofts, mesh)))
        : [];
    });

    expect(villageGlows).not.toHaveLength(0);
    expect(getBrightestGlow(torchLofts)).toBeGreaterThan(Math.max(...villageGlows));
    // A warm light has more red in it than blue
    expect(torchLofts.reduce((sum, { glow: [red, , blue] = [0, 0, 0] }) => sum + red - blue, 0)).toBeGreaterThan(0);
  });

  test("a region with no torches has none", async () => {
    expect.hasAssertions();

    await expect(readRegionKresnikTorchLandmarks(GAME_DATA_LOCAL_BASE_URL, "liyue")).resolves.toStrictEqual([]);
  });
});
