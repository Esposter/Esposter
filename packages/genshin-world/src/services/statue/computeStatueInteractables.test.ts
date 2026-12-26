import type { StatueLandmark } from "#src/models/world/StatueLandmark";

import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { computeStatueInteractables } from "#src/services/statue/computeStatueInteractables";
import { InteractionKind } from "genshin-interface";
import { describe, expect, test } from "vitest";

describe(computeStatueInteractables, () => {
  test("f on a resonated statue opens the worship screen", () => {
    expect.hasAssertions();

    const GROUND_HEIGHT = 3;
    const WORSHIP_NAME = "Worship Statue";
    const statue: StatueLandmark = {
      areaId: "areaId",
      heightOffset: 4,
      id: "mondstadt-seven-statue-4",
      kind: LandmarkKind.StatueOfTheSeven,
      modelId: LandmarkModelId.StatueMondstadt,
      position: { x: 1, z: 2 },
      rotation: 0,
    };

    expect(computeStatueInteractables([statue], WORSHIP_NAME, () => GROUND_HEIGHT)).toStrictEqual([
      {
        id: "mondstadt-seven-statue-4",
        kind: InteractionKind.Activate,
        name: WORSHIP_NAME,
        position: { x: 1, y: GROUND_HEIGHT + statue.heightOffset, z: 2 },
      },
    ]);
  });
});
