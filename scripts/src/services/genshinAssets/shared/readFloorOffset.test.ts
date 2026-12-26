import type { LoftsRecord } from "genshin-world";

import { readGameDataLock } from "#src/services/gameData/readGameDataLock";
import { readPublishedGameData } from "#src/services/gameData/readPublishedGameData";
import { readFloorOffset } from "#src/services/genshinAssets/shared/readFloorOffset";
import { readRegionData } from "#src/services/genshinAssets/shared/readRegionData";
import { RegionId } from "genshin-world/definitions";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/gameData/readGameDataLock"));
vi.mock(import("#src/services/gameData/readPublishedGameData"));
vi.mock(import("#src/services/genshinAssets/shared/readRegionData"));

describe(readFloorOffset, () => {
  const ORIGIN_HEIGHT = 200;
  const GROUND_HEIGHT = 5;
  const TERRACE_HEIGHT = 30;
  // The game stands a thing just over the terrace, which is built round the origin alone
  const height = ORIGIN_HEIGHT + TERRACE_HEIGHT + 0.2;
  const terrace: LoftsRecord = {
    lofts: {
      a: [
        {
          color: 0,
          outline: [
            [0, 0],
            [0, 1],
            [1, 1],
            [1, 0],
          ],
          rings: [
            [0, -1, -1, 1, 1],
            [TERRACE_HEIGHT, -1, -1, 1, 1],
          ],
          rotation: [0, 0, 0, 1],
        },
      ],
    },
    placements: [{ mesh: "a", position: [0, 0, 0], rotation: [0, 0, 0, 1], scale: [1, 1, 1] }],
  };

  beforeEach(() => {
    const key = `regions/${RegionId.Mondstadt}/lofts`;
    vi.mocked(readGameDataLock).mockResolvedValue({
      indexes: {},
      objects: { [key]: { bytes: 0, extension: ".json", scope: key, sha256: "" } },
    });
    vi.mocked(readPublishedGameData).mockResolvedValue(terrace);
    vi.mocked(readRegionData).mockResolvedValue({ data: { landmarks: [] }, file: "" });
  });

  test("a waypoint stands on the terrace the world builds under it", async () => {
    expect.hasAssertions();

    const getFloorOffset = await readFloorOffset(() => GROUND_HEIGHT, ORIGIN_HEIGHT);

    expect(getFloorOffset(height, { x: 0, z: 0 })).toBeCloseTo(TERRACE_HEIGHT - GROUND_HEIGHT, 1);
  });

  test("a waypoint stands on the ground where nothing is built", async () => {
    expect.hasAssertions();

    const getFloorOffset = await readFloorOffset(() => GROUND_HEIGHT, ORIGIN_HEIGHT);

    expect(getFloorOffset(height, { x: 10, z: 0 })).toBe(0);
    // One the game stands under our ground is brought up to it
    expect(getFloorOffset(0, { x: 0, z: 0 })).toBe(0);
  });
});
