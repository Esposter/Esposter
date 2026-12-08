import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { findRegionIdAt } from "#src/services/map/findRegionIdAt";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { describe, expect, test } from "vitest";

const catalogue = await readCatalogue(GAME_DATA_LOCAL_BASE_URL);

describe(findRegionIdAt, () => {
  test("names the region of the area the point is in, as the Seelie detector reads the player's region", () => {
    expect.hasAssertions();

    // The map fixture's player, which stands in the Sea of Clouds area of Liyue
    expect(findRegionIdAt(catalogue, -2390, -1560)).toBe("liyue");
  });

  test("names no region for a point past every outline", () => {
    expect.hasAssertions();

    expect(findRegionIdAt(catalogue, 1e6, 1e6)).toBe("");
  });
});
