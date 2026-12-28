import type { WorldPlace } from "#src/models/genshinAssets/world/WorldPlace";
import type { WorldPlacement } from "#src/models/genshinAssets/world/WorldPlacement";

import { toPrefabPlaces } from "#src/services/genshinAssets/world/toPrefabPlaces";
import { takeOne } from "@esposter/shared";
import { describe, expect, test } from "vitest";

describe(toPrefabPlaces, () => {
  // A placement turned a quarter round the vertical, twice its size, and one of another prefab
  const placement: WorldPlacement = {
    instanceId: 0,
    pathHash: "",
    position: [10, 0, 0],
    prefabId: 1,
    radius: 0,
    rotation: [0, 90, 0],
    scale: [2, 2, 2],
  };
  const placements = [placement, { ...placement, prefabId: 2 }];
  const quarterTurn = [0, Math.SQRT1_2, 0, Math.SQRT1_2].map((value) => expect.closeTo(value));

  test("a prefab stands at its own placements alone", () => {
    expect.hasAssertions();

    expect(toPrefabPlaces(placements, { prefabId: 1 })).toStrictEqual([
      { position: [10, 0, 0], rotation: quarterTurn, scale: [2, 2, 2] },
    ]);
  });

  test("a prefab the game assembles as it runs lays out each of its parts, turned and scaled with it", () => {
    expect.hasAssertions();

    const part: WorldPlace = { position: [0, 1, 3], rotation: [0, 0, 0, 1], scale: [1, 1, 1] };
    const { position, rotation, scale } = takeOne(toPrefabPlaces(placements, { part, prefabId: 1 }));

    expect(position).toStrictEqual([expect.closeTo(16), expect.closeTo(2), expect.closeTo(0)]);
    expect(rotation).toStrictEqual(quarterTurn);
    expect(scale).toStrictEqual([expect.closeTo(2), expect.closeTo(2), expect.closeTo(2)]);
  });
});
