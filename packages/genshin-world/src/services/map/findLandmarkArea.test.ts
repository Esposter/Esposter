import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { GALESONG_HILL_STATUE } from "#src/services/map/constants.test";
import { findLandmarkArea } from "#src/services/map/findLandmarkArea";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { describe, expect, test } from "vitest";

const catalogue = await readCatalogue(GAME_DATA_LOCAL_BASE_URL);

describe(findLandmarkArea, () => {
  test("names the area a chosen landmark stands in, as its teleport panel does", () => {
    expect.hasAssertions();

    expect(findLandmarkArea(catalogue, GALESONG_HILL_STATUE)?.name).toBe("Galesong Hill");
  });

  test("names no area for a landmark whose area the catalogue lacks", () => {
    expect.hasAssertions();

    const statue = { ...GALESONG_HILL_STATUE, areaId: "no-such-area" };

    expect(findLandmarkArea(catalogue, statue)).toBeUndefined();
  });
});
