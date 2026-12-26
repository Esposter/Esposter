import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { WorldLayer } from "#src/models/world/WorldLayer";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { describe, expect, test } from "vitest";

describe(readCatalogue, () => {
  test("names every region the game ships, Mondstadt first", async () => {
    expect.hasAssertions();

    const catalogue = await readCatalogue(GAME_DATA_LOCAL_BASE_URL);

    expect(catalogue.regions.map(({ id }) => id)).toStrictEqual([
      "mondstadt",
      "liyue",
      "inazuma",
      "sumeru",
      "fontaine",
      "natlan",
      "nod-krai",
      "snezhnaya",
    ]);
  });

  // The game's outlines cover its open world alone, so an area on the surface without one, or one with an outline off
  // It, is on the wrong layer, and its region would keep its capital's ground alone or load for a place it lacks
  test("the areas of the surface are the ones the open world outlines", async () => {
    expect.hasAssertions();

    const { regions } = await readCatalogue(GAME_DATA_LOCAL_BASE_URL);
    const areas = regions.flatMap((region) => region.areas);

    expect(areas.filter(({ layer }) => layer === WorldLayer.Surface).map(({ id }) => id)).toStrictEqual(
      areas.filter(({ outline }) => outline.length > 0).map(({ id }) => id),
    );
  });
});
