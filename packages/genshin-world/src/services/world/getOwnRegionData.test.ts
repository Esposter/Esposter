import type { SceneExport } from "#src/models/scene/SceneExport";

import { createLoadedRegion } from "#src/composables/createLoadedRegion.test";
import { getOwnRegionData } from "#src/services/world/getOwnRegionData";
import { describe, expect, test } from "vitest";

describe(getOwnRegionData, () => {
  test("a region the game's export stands in draws no river or fall of its own", () => {
    expect.hasAssertions();

    const liyue = createLoadedRegion("liyue");
    const mondstadt = createLoadedRegion("mondstadt");
    const sceneExportMap = new Map<string, SceneExport>([["liyue", {} as SceneExport]]);

    expect(
      getOwnRegionData(
        new Map([
          ["liyue", liyue],
          ["mondstadt", mondstadt],
        ]),
        sceneExportMap,
      ),
    ).toStrictEqual([mondstadt]);
  });
});
