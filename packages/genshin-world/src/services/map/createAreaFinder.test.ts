import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { createAreaFinder } from "#src/services/map/createAreaFinder";
import { findAreaAt } from "#src/services/map/findAreaAt";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { describe, expect, test } from "vitest";

const catalogue = await readCatalogue(GAME_DATA_LOCAL_BASE_URL);

describe(createAreaFinder, () => {
  test("finds the area each corner of every outline stands in, as the search over every area does", () => {
    expect.hasAssertions();

    const findArea = createAreaFinder(catalogue);
    const corners = catalogue.regions.flatMap(({ areas }) => areas.flatMap(({ outline }) => outline.slice(0, 3)));

    expect(corners.map(({ x, z }) => findArea(x, z)?.id)).toStrictEqual(
      corners.map(({ x, z }) => findAreaAt(catalogue, x, z)?.id),
    );
  });
});
