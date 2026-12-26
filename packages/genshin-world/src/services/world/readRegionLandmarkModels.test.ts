import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import mondstadtRegionJson from "#src/data/regions/mondstadt.json";
import { LandmarkModelId } from "#src/models/world/LandmarkModelId";
import { regionDataSchema } from "#src/models/world/RegionData";
import { createStatue } from "#src/services/shared/createStatue.test";
import { createLandmarkModelGeometries } from "#src/services/world/createLandmarkModelGeometries";
import { readRegionLandmarkModels } from "#src/services/world/readRegionLandmarkModels";
import { describe, expect, test } from "vitest";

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

  test("every published model holds each part it places", async () => {
    expect.hasAssertions();

    const landmarkModelMap = await readRegionLandmarkModels(
      GAME_DATA_LOCAL_BASE_URL,
      Object.values(LandmarkModelId).map((modelId) => ({ ...createStatue(modelId, 0), modelId })),
    );
    const vertexCounts = Array.from(
      landmarkModelMap.values(),
      (landmarkModel) => createLandmarkModelGeometries(landmarkModel).plain.getAttribute("position").count,
    );

    expect(vertexCounts).toHaveLength(Object.values(LandmarkModelId).length);
    expect(Math.min(...vertexCounts)).toBeGreaterThan(0);
  });
});
