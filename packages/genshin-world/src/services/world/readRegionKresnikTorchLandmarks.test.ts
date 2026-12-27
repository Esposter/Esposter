import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { readRegionKresnikTorchLandmarks } from "#src/services/world/readRegionKresnikTorchLandmarks";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe(readRegionKresnikTorchLandmarks, () => {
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

  test("a region with no torches has none", async () => {
    expect.hasAssertions();

    await expect(readRegionKresnikTorchLandmarks(GAME_DATA_LOCAL_BASE_URL, "liyue")).resolves.toStrictEqual([]);
  });
});
