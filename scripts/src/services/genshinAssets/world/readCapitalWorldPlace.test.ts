import type { SceneTransportPoint } from "#src/models/genshinAssets/world/SceneTransportPoint";
import type { WorldArea } from "#src/models/genshinAssets/world/WorldArea";

import { WorldAreaType } from "#src/models/genshinAssets/world/WorldAreaType";
import { OPEN_WORLD_SCENE_ID } from "#src/services/genshinAssets/shared/constants";
import { readCapitalWorldPlace } from "#src/services/genshinAssets/world/readCapitalWorldPlace";
import { readSceneTransportPoints } from "#src/services/genshinAssets/world/readSceneTransportPoints";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { readTextMap } from "#src/services/genshinText/readTextMap";
import { RegionId } from "genshin-world/definitions";
import { beforeEach, describe, expect, test, vi } from "vitest";

vi.mock(import("#src/services/genshinAssets/world/readSceneTransportPoints"));
vi.mock(import("#src/services/genshinText/readExcelTable"));
vi.mock(import("#src/services/genshinText/readTextMap"));

const createWaypoint = (areaId: number, x: number): SceneTransportPoint => {
  const place = { height: 0, position: { x, z: -x }, turnDegrees: 0 };
  return { ...place, area: areaId, gadgetId: 0, id: String(x), stand: place };
};

describe(readCapitalWorldPlace, () => {
  const area: WorldArea = {
    areaID1: 0,
    areaID2: 1,
    areaNameTextMapHash: 0,
    areaType: WorldAreaType.Level2,
    sceneID: OPEN_WORLD_SCENE_ID,
  };

  beforeEach(() => {
    vi.mocked(readExcelTable).mockReturnValue([area]);
    vi.mocked(readTextMap).mockReturnValue(new Map([["0", "Snezhnograd"]]));
  });

  test("a capital no landmark draws is placed by its waypoints", async () => {
    expect.hasAssertions();

    vi.mocked(readSceneTransportPoints).mockResolvedValue([
      createWaypoint(1, 1),
      createWaypoint(1, 2),
      createWaypoint(1, 3),
      createWaypoint(2, 4),
    ]);

    await expect(readCapitalWorldPlace(RegionId.Snezhnaya)).resolves.toStrictEqual({ x: 2, z: -2 });
  });

  test("a capital with no waypoint is an error", async () => {
    expect.hasAssertions();

    vi.mocked(readSceneTransportPoints).mockResolvedValue([createWaypoint(2, 4)]);

    await expect(readCapitalWorldPlace(RegionId.Snezhnaya)).rejects.toThrowErrorMatchingInlineSnapshot(
      `[InvalidOperationError: Invalid operation: Read, name: snezhnaya, has no waypoint in Snezhnograd]`,
    );
  });
});
