import { GAME_DATA_LOCAL_BASE_URL } from "#scripts/gameData/constants";
import { computeAreaLabels } from "#src/services/map/computeAreaLabels";
import { GALESONG_HILL_STATUE } from "#src/services/map/constants.test";
import { readCatalogue } from "#src/services/world/readCatalogue";
import { describe, expect, test } from "vitest";

const catalogue = await readCatalogue(GAME_DATA_LOCAL_BASE_URL);

describe(computeAreaLabels, () => {
  test("names no area while no landmark is unlocked", () => {
    expect.hasAssertions();

    expect(computeAreaLabels(catalogue, [])).toStrictEqual([]);
  });

  test("names the area its unlocked landmark stands in, and no other", () => {
    expect.hasAssertions();

    expect(computeAreaLabels(catalogue, [GALESONG_HILL_STATUE]).map(({ id }) => id)).toStrictEqual(["galesong-hill"]);
  });

  test("the map lists Snezhnaya's areas by the game's names", () => {
    expect.hasAssertions();

    const landmarks = [
      "everfrozen-earth",
      "fellfrost-peak",
      "flamefeather-valley",
      "volkodlak-tundra",
      "white-birch-snowgrave",
    ].map((areaId) => ({ ...GALESONG_HILL_STATUE, areaId }));

    expect(computeAreaLabels(catalogue, landmarks).map(({ name }) => name)).toStrictEqual([
      "Everfrozen Earth",
      "Fellfrost Peak",
      "Flamefeather Valley",
      "Volkodlak Tundra",
      "White Birch Snowgrave",
    ]);
  });
});
