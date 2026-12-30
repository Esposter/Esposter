import type { BufferAttribute } from "three";

import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import mondstadtRegionJson from "#src/data/regions/mondstadt.json";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { PartLight } from "#src/models/world/PartLight";
import { regionDataSchema } from "#src/models/world/RegionData";
import { createStatue } from "#src/services/shared/createStatue.test";
import { createLandmarkModelGeometries } from "#src/services/world/createLandmarkModelGeometries";
import { readRegionLandmarkModels } from "#src/services/world/readRegionLandmarkModels";
import { toPlacedParts } from "#src/services/world/toPlacedParts";
import { Box3, Vector3 } from "three";
import { assert, describe, expect, test } from "vitest";

describe(readRegionLandmarkModels, () => {
  test("a region reads the models its landmarks are drawn as, and no other", async () => {
    expect.hasAssertions();

    const { landmarks } = regionDataSchema.parse(mondstadtRegionJson);
    const landmarkModelMap = await readRegionLandmarkModels(GAME_DATA_LOCAL_BASE_URL, landmarks);

    expect(new Set(landmarkModelMap.keys())).toStrictEqual(
      new Set([
        LandmarkModelId.DomainDoor,
        LandmarkModelId.DomainDoorTemple,
        LandmarkModelId.StatueMondstadt,
        LandmarkModelId.Waypoint,
      ]),
    );
  });

  test("every published model holds each part it places, and stands on its own point", async () => {
    expect.hasAssertions();

    const landmarkModelMap = await readRegionLandmarkModels(
      GAME_DATA_LOCAL_BASE_URL,
      Object.values(LandmarkModelId).map((modelId) => ({ ...createStatue(modelId, 0), modelId })),
    );
    const boxes = Array.from(landmarkModelMap.values(), (landmarkModel) => {
      const geometry = createLandmarkModelGeometries(toPlacedParts(landmarkModel)).get(PartLight.Plain);
      assert.exists(geometry);
      return new Box3().setFromBufferAttribute(geometry.getAttribute("position") as BufferAttribute);
    });

    expect(boxes).toHaveLength(Object.values(LandmarkModelId).length);
    expect(boxes.every((box) => box.distanceToPoint(new Vector3(0, box.min.y, 0)) === 0)).toBe(true);
  });
});
